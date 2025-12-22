#!/usr/bin/env python3
<<<<<<< HEAD
"""
Script simple para ejecutar el orquestador combinatorio
=======
# -*- coding: utf-8 -*-
"""
===========================================
🎯 RUNNER DEL ORQUESTADOR COMBINATORIO
===========================================
Script principal para ejecutar el sistema de orquestación
de pruebas combinatorias.
>>>>>>> 13fac9f (Add README and final documentation for advanced testing system)
"""

import sys
import os
<<<<<<< HEAD
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from combinatorial_orchestrator import run_demo

if __name__ == "__main__":
    print("🎯 Ejecutando Orquestador Combinatorio")
    print("=" * 50)
    
    try:
        run_demo()
        print("\n✅ Orquestador ejecutado exitosamente")
    except Exception as e:
        print(f"\n❌ Error ejecutando orquestador: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
=======
import argparse
import json
from datetime import datetime
from pathlib import Path

# Agregar directorio actual al path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from combinatorial_orchestrator import CombinatorialOrchestrator, demo_executor

def main():
    """Función principal del runner"""
    parser = argparse.ArgumentParser(
        description='🎯 Orquestador de Pruebas Combinatorias',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Ejemplos de uso:
  python run-orchestrator.py demo              # Ejecutar demostración
  python run-orchestrator.py generate          # Generar casos de prueba
  python run-orchestrator.py prioritize        # Priorizar casos por riesgo
  python run-orchestrator.py run --max 50      # Ejecutar 50 casos
  python run-orchestrator.py full              # Ejecutar pipeline completo
        """
    )
    
    parser.add_argument(
        'command',
        choices=['demo', 'generate', 'prioritize', 'run', 'full', 'export', 'serve'],
        help='Comando a ejecutar'
    )
    
    parser.add_argument(
        '--max-cases',
        type=int,
        default=100,
        help='Máximo número de casos a ejecutar (default: 100)'
    )
    
    parser.add_argument(
        '--format',
        choices=['json', 'csv', 'yaml', 'all'],
        default='json',
        help='Formato de exportación (default: json)'
    )
    
    parser.add_argument(
        '--output-dir',
        default='./orchestration-output',
        help='Directorio de salida (default: ./orchestration-output)'
    )
    
    parser.add_argument(
        '--config',
        default=None,
        help='Archivo de configuración JSON'
    )
    
    parser.add_argument(
        '--port',
        type=int,
        default=8080,
        help='Puerto para servidor web (default: 8080)'
    )
    
    args = parser.parse_args()
    
    # Crear directorio de salida
    Path(args.output_dir).mkdir(parents=True, exist_ok=True)
    
    print(f"""
    🎯 ORQUESTADOR DE PRUEBAS COMBINATORIAS
    {'=' * 50}
    Comando: {args.command}
    Directorio salida: {args.output_dir}
    Fecha: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
    {'=' * 50}
    """)
    
    # Cargar configuración si se proporciona
    config = {
        'outputDir': args.output_dir,
        'reports_dir': os.path.join(args.output_dir, 'reports'),
        'test_cases_dir': os.path.join(args.output_dir, 'test-cases'),
        'models_dir': os.path.join(args.output_dir, 'models')
    }
    
    if args.config and os.path.exists(args.config):
        with open(args.config, 'r') as f:
            user_config = json.load(f)
            config.update(user_config)
    
    # Crear directorios necesarios
    for dir_path in [config['reports_dir'], config['test_cases_dir'], config['models_dir']]:
        Path(dir_path).mkdir(parents=True, exist_ok=True)
    
    # Inicializar orquestador
    orchestrator = CombinatorialOrchestrator(config)
    
    # Definir parámetros de ejemplo
    parameters = {
        'browser': ['chrome', 'firefox', 'edge', 'safari'],
        'os': ['windows', 'mac', 'linux'],
        'user_role': ['admin', 'user', 'guest'],
        'payment_method': ['credit_card', 'paypal', 'bank_transfer'],
        'network': ['wifi', '4g', '3g'],
        'device': ['desktop', 'mobile', 'tablet']
    }
    
    orchestrator.define_parameters(parameters)
    
    # Ejecutar comando solicitado
    try:
        if args.command == 'demo':
            run_demo_mode(orchestrator)
            
        elif args.command == 'generate':
            run_generation_mode(orchestrator, args)
            
        elif args.command == 'prioritize':
            run_prioritization_mode(orchestrator)
            
        elif args.command == 'run':
            run_execution_mode(orchestrator, args)
            
        elif args.command == 'full':
            run_full_pipeline(orchestrator, args)
            
        elif args.command == 'export':
            run_export_mode(orchestrator, args)
            
        elif args.command == 'serve':
            run_server_mode(orchestrator, args)
            
    except Exception as e:
        print(f"\n❌ Error ejecutando comando '{args.command}': {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
    
    print(f"\n✅ Comando '{args.command}' ejecutado exitosamente")
    print(f"📁 Resultados en: {os.path.abspath(args.output_dir)}")

def run_demo_mode(orchestrator):
    """Ejecutar modo demostración"""
    print("\n🚀 EJECUTANDO MODO DEMOSTRACIÓN")
    print("=" * 60)
    
    # Ejecutar demostración completa
    from combinatorial_orchestrator import run_demo
    run_demo()

def run_generation_mode(orchestrator, args):
    """Generar casos de prueba"""
    print("\n🔧 GENERANDO CASOS DE PRUEBA")
    print("=" * 60)
    
    # Generar casos pairwise
    test_cases = orchestrator.generate_pairwise_test_cases()
    
    # Generar casos n-wise (3-wise)
    nwise_cases = orchestrator.generate_n_wise_test_cases(n=3)
    
    print(f"\n📊 COMPARACIÓN DE GENERACIÓN:")
    print(f"   • Pairwise: {len(test_cases)} casos")
    print(f"   • 3-Wise: {len(nwise_cases)} casos")
    print(f"   • Eficiencia Pairwise: {(1 - len(test_cases)/orchestrator.parameters_space)*100:.1f}%")
    print(f"   • Eficiencia 3-Wise: {(1 - len(nwise_cases)/orchestrator.parameters_space)*100:.1f}%")
    
    # Exportar casos
    if args.format == 'all':
        formats = ['json', 'csv']
    else:
        formats = [args.format]
    
    for fmt in formats:
        orchestrator.export_test_cases(format=fmt)

def run_prioritization_mode(orchestrator):
    """Priorizar casos por riesgo"""
    print("\n🎯 PRIORIZANDO CASOS POR RIESGO")
    print("=" * 60)
    
    # Generar casos primero
    orchestrator.generate_pairwise_test_cases()
    
    # Calcular riesgos
    risk_scores = orchestrator.calculate_risk_scores()
    
    # Priorizar
    priority_queue = orchestrator.prioritize_test_cases()
    
    # Mostrar top 10
    print("\n🏆 TOP 10 CASOS PRIORITARIOS:")
    print("-" * 60)
    
    for i, item in enumerate(priority_queue[:10]):
        print(f"{i+1:2d}. [RISK: {item['risk_level']}] {item['test_case']}")
        print(f"     Score: {item['priority_score']:.3f}, Costo: {item['execution_cost']:.2f}")
    
    # Exportar cola de prioridad
    export_path = os.path.join(orchestrator.config['outputDir'], 'priority_queue.json')
    with open(export_path, 'w') as f:
        json.dump(priority_queue[:50], f, indent=2, default=str)
    
    print(f"\n💾 Cola de prioridad exportada: {export_path}")

def run_execution_mode(orchestrator, args):
    """Ejecutar casos de prueba"""
    print("\n🚀 EJECUTANDO CASOS DE PRUEBA")
    print("=" * 60)
    
    # Configurar ejecutor personalizado si existe
    def custom_executor(test_case):
        # Este es un ejecutor de ejemplo
        # En un sistema real, aquí se integraría con el framework de testing
        
        print(f"   Ejecutando: {test_case}")
        
        # Simular ejecución
        import time
        import random
        
        start_time = time.time()
        time.sleep(random.uniform(0.1, 0.5))
        duration = time.time() - start_time
        
        # Simular resultado basado en ciertas condiciones
        passed = True
        
        # Reglas de fallo de ejemplo
        if test_case.get('browser') == 'safari' and test_case.get('os') == 'windows':
            passed = False  # Safari no corre en Windows
        elif test_case.get('network') == '3g' and test_case.get('device') == 'desktop':
            passed = random.random() > 0.7  # 30% de fallo
        
        return {
            'passed': passed,
            'execution_time': duration * 1000,
            'error': None if passed else f"Error simulado en {test_case}"
        }
    
    # Ejecutar suite
    results = orchestrator.execute_test_suite(
        executor_function=custom_executor,
        max_cases=args.max_cases
    )
    
    # Mostrar resumen
    print(f"\n📊 RESUMEN DE EJECUCIÓN:")
    print(f"   • Casos ejecutados: {len(results)}")
    print(f"   • Casos exitosos: {sum(1 for r in results if r['passed'])}")
    print(f"   • Casos fallidos: {sum(1 for r in results if not r['passed'])}")
    print(f"   • Tasa de éxito: {(sum(1 for r in results if r['passed'])/len(results))*100:.1f}%")

def run_full_pipeline(orchestrator, args):
    """Ejecutar pipeline completo"""
    print("\n🏗️  EJECUTANDO PIPELINE COMPLETO")
    print("=" * 60)
    
    # 1. Generación
    print("\n1. 🔧 GENERACIÓN DE CASOS")
    test_cases = orchestrator.generate_pairwise_test_cases()
    print(f"   ✅ {len(test_cases)} casos generados")
    
    # 2. Cálculo de riesgo
    print("\n2. ⚠️  CÁLCULO DE RIESGO")
    risk_scores = orchestrator.calculate_risk_scores()
    high_risk = sum(1 for score in risk_scores.values() if score['risk_level'] == 'HIGH')
    print(f"   ✅ {high_risk} casos de alto riesgo identificados")
    
    # 3. Priorización
    print("\n3. 🎯 PRIORIZACIÓN")
    priority_queue = orchestrator.prioritize_test_cases()
    print(f"   ✅ {len(priority_queue)} casos priorizados")
    
    # 4. Ejecución
    print("\n4. 🚀 EJECUCIÓN")
    results = orchestrator.execute_test_suite(
        executor_function=demo_executor,
        max_cases=args.max_cases
    )
    
    # 5. Exportación
    print("\n5. 📤 EXPORTACIÓN")
    orchestrator.export_test_cases(format='json')
    orchestrator.export_test_cases(format='csv')
    
    # Resumen final
    print("\n" + "=" * 60)
    print("🏁 PIPELINE COMPLETADO")
    print("=" * 60)
    
    total_cases = len(results)
    passed_cases = sum(1 for r in results if r['passed'])
    
    print(f"""
    📊 MÉTRICAS FINALES:
      • Casos totales: {total_cases}
      • Casos exitosos: {passed_cases}
      • Tasa de éxito: {(passed_cases/total_cases)*100:.1f}%
      • Cobertura estimada: {orchestrator.metrics['coverage']*100:.1f}%
      • Eficiencia: {(1 - total_cases/orchestrator.parameters_space)*100:.1f}%
    """)

def run_export_mode(orchestrator, args):
    """Exportar datos"""
    print("\n📤 EXPORTANDO DATOS")
    print("=" * 60)
    
    # Asegurarse de tener datos
    if not orchestrator.test_cases:
        orchestrator.generate_pairwise_test_cases()
        orchestrator.calculate_risk_scores()
        orchestrator.prioritize_test_cases()
    
    # Exportar en múltiples formatos
    formats = ['json', 'csv'] if args.format == 'all' else [args.format]
    
    for fmt in formats:
        output_path = orchestrator.export_test_cases(format=fmt)
        print(f"   ✅ {fmt.upper()}: {output_path}")
    
    # Exportar reporte ejecutivo
    report = {
        'metadata': {
            'exported_at': datetime.now().isoformat(),
            'total_cases': len(orchestrator.test_cases),
            'parameters': orchestrator.parameters,
            'parameters_space': orchestrator.parameters_space
        },
        'summary': {
            'pairwise_cases': len(orchestrator.test_cases),
            'high_risk_cases': sum(1 for s in orchestrator.risk_scores.values() 
                                  if s['risk_level'] == 'HIGH'),
            'coverage_estimate': orchestrator.metrics.get('coverage', 0)
        }
    }
    
    report_path = os.path.join(orchestrator.config['outputDir'], 'executive_report.json')
    with open(report_path, 'w') as f:
        json.dump(report, f, indent=2)
    
    print(f"\n📄 Reporte ejecutivo: {report_path}")

def run_server_mode(orchestrator, args):
    """Iniciar servidor web"""
    print("\n🌐 INICIANDO SERVIDOR WEB")
    print("=" * 60)
    
    try:
        from flask import Flask, jsonify, render_template_string
    except ImportError:
        print("❌ Flask no está instalado. Instalar con: pip install flask")
        sys.exit(1)
    
    # Asegurarse de tener datos
    if not orchestrator.test_cases:
        orchestrator.generate_pairwise_test_cases()
        orchestrator.calculate_risk_scores()
    
    app = Flask(__name__)
    
    @app.route('/')
    def index():
        return render_template_string('''
        <!DOCTYPE html>
        <html>
        <head>
            <title>🎯 Orquestador Combinatorio</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; }
                .header { background: #2c3e50; color: white; padding: 20px; border-radius: 5px; }
                .endpoint { background: #f8f9fa; padding: 15px; margin: 10px 0; border-left: 4px solid #3498db; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🎯 Orquestador de Pruebas Combinatorias</h1>
                <p>API REST para gestión de pruebas combinatorias</p>
            </div>
            
            <h2>📡 Endpoints disponibles:</h2>
            
            <div class="endpoint">
                <h3>GET /api/cases</h3>
                <p>Obtener todos los casos de prueba generados</p>
            </div>
            
            <div class="endpoint">
                <h3>GET /api/risks</h3>
                <p>Obtener análisis de riesgo</p>
            </div>
            
            <div class="endpoint">
                <h3>GET /api/priority</h3>
                <p>Obtener cola de prioridad</p>
            </div>
            
            <div class="endpoint">
                <h3>GET /api/metrics</h3>
                <p>Obtener métricas del sistema</p>
            </div>
            
            <div class="endpoint">
                <h3>POST /api/execute</h3>
                <p>Ejecutar casos de prueba</p>
            </div>
            
            <p><strong>Total casos:</strong> {{ total_cases }}</p>
            <p><strong>Espacio paramétrico:</strong> {{ parameters_space }}</p>
        </body>
        </html>
        ''', 
        total_cases=len(orchestrator.test_cases),
        parameters_space=orchestrator.parameters_space)
    
    @app.route('/api/cases')
    def get_cases():
        return jsonify({
            'total': len(orchestrator.test_cases),
            'cases': orchestrator.test_cases[:100]  # Limitar para respuesta
        })
    
    @app.route('/api/risks')
    def get_risks():
        return jsonify(orchestrator.risk_scores)
    
    @app.route('/api/priority')
    def get_priority():
        if not orchestrator.priority_queue:
            orchestrator.prioritize_test_cases()
        return jsonify(orchestrator.priority_queue[:50])
    
    @app.route('/api/metrics')
    def get_metrics():
        return jsonify({
            'metrics': orchestrator.metrics,
            'execution_history': len(orchestrator.execution_history)
        })
    
    @app.route('/health')
    def health():
        return jsonify({
            'status': 'healthy',
            'timestamp': datetime.now().isoformat(),
            'version': '1.0.0'
        })
    
    print(f"✅ Servidor iniciado en: http://localhost:{args.port}")
    print("📡 Endpoints disponibles:")
    print("   • /              - Dashboard web")
    print("   • /api/cases     - Casos de prueba")
    print("   • /api/risks     - Análisis de riesgo")
    print("   • /api/priority  - Cola de prioridad")
    print("   • /api/metrics   - Métricas del sistema")
    print("   • /health        - Estado del servicio")
    print("\n🛑 Presiona Ctrl+C para detener el servidor")
    
    app.run(host='0.0.0.0', port=args.port, debug=False)

if __name__ == '__main__':
    main()
>>>>>>> 13fac9f (Add README and final documentation for advanced testing system)
