#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
===========================================================
🎯 SISTEMA DE ORQUESTACIÓN DE PRUEBAS COMBINATORIAS
===========================================================

OBJETIVOS ACADÉMICOS:
1. Generar casos de prueba combinatorios automáticamente
2. Priorizar casos según nivel de riesgo
3. Aprender de ejecuciones previas usando ML
"""

import numpy as np
import pandas as pd
from itertools import product, combinations
import json
import os
from datetime import datetime
from collections import defaultdict
import random
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
import matplotlib.pyplot as plt
import seaborn as sns
from tqdm import tqdm
import warnings
warnings.filterwarnings('ignore')

class CombinatorialOrchestrator:
    """
    Sistema avanzado de orquestación combinatoria que:
    1. Genera casos de prueba automáticamente
    2. Prioriza por riesgo usando heurísticas y ML
    3. Aprende de ejecuciones previas
    4. Optimiza cobertura con mínimo esfuerzo
    """
    
    def __init__(self, config=None):
        # CONFIGURACIÓN CENTRAL - CONTRATO DEFINIDO
        self.config = {
            'pairwise_strength': 2,
            'max_cases': 50,
            
            # 🔹 RUTAS DEL SISTEMA
            'reports_dir': 'reports',
            'model_path': 'models/orchestrator_model.pkl'
        }
        
        # Si se pasa configuración adicional, hacer merge manteniendo el contrato base
        if config:
            self.config.update(config)
        
        # GARANTIZAR INFRAESTRUCTURA - Crear carpetas necesarias
        os.makedirs(self.config['reports_dir'], exist_ok=True)
        model_dir = os.path.dirname(self.config['model_path'])
        if model_dir:  # Solo crear si hay directorio en la ruta
            os.makedirs(model_dir, exist_ok=True)
        
        # Inicializar componentes
        self.parameters = {}
        self.test_cases = []
        self.execution_history = []
        self.risk_scores = {}
        self.coverage_matrix = None
        self.priority_queue = []
        
        # Componentes de ML
        self.model = None
        self.label_encoders = {}
        self.feature_importances = {}
        
        # Métricas
        self.metrics = {
            'generated_cases': 0,
            'executed_cases': 0,
            'failed_cases': 0,
            'coverage': 0.0,
            'efficiency': 0.0,
            'risk_coverage': 0.0
        }
        
        print("🎯 Sistema de Orquestación Combinatoria INICIADO")
        print("=" * 60)
        
    def define_parameters(self, parameter_definitions):
        """
        Define los parámetros para generación combinatoria
        
        Args:
            parameter_definitions: Diccionario con definiciones de parámetros
                Ejemplo: {
                    'browser': ['chrome', 'firefox', 'edge'],
                    'os': ['windows', 'mac', 'linux'],
                    'user_role': ['admin', 'user', 'guest']
                }
        """
        self.parameters = parameter_definitions
        print(f"📋 Parámetros definidos: {len(self.parameters)} categorías")
        
        # Calcular espacio combinatorio total
        total_combinations = 1
        for param_name, values in self.parameters.items():
            total_combinations *= len(values)
            print(f"   • {param_name}: {len(values)} valores")
        
        print(f"📊 Espacio combinatorio total: {total_combinations:,} combinaciones")
        return total_combinations
    
    def generate_pairwise_test_cases(self):
        """
        Genera casos de prueba usando técnica Pairwise (2-way)
        Cubre todas las combinaciones de pares de parámetros
        """
        print("\n🔧 GENERANDO CASOS PAIRWISE (2-WAY)")
        print("-" * 40)
        
        # Extraer nombres de parámetros y valores
        param_names = list(self.parameters.keys())
        param_values = list(self.parameters.values())
        
        # Generar todas las combinaciones de pares
        pairwise_cases = []
        
        # Para cada par de parámetros
        for i in range(len(param_names)):
            for j in range(i + 1, len(param_names)):
                param1 = param_names[i]
                param2 = param_names[j]
                
                # Combinar valores de estos dos parámetros
                for val1 in self.parameters[param1]:
                    for val2 in self.parameters[param2]:
                        # Crear caso de prueba base
                        test_case = {p: None for p in param_names}
                        test_case[param1] = val1
                        test_case[param2] = val2
                        
                        # Completar otros parámetros con valores por defecto
                        for p in param_names:
                            if p not in [param1, param2]:
                                test_case[p] = self.parameters[p][0]
                        
                        pairwise_cases.append(test_case)
        
        # Eliminar duplicados
        unique_cases = []
        seen = set()
        
        for case in pairwise_cases:
            # Convertir a tupla para poder comparar
            case_tuple = tuple(sorted(case.items()))
            if case_tuple not in seen:
                seen.add(case_tuple)
                unique_cases.append(case)
        
        self.test_cases = unique_cases
        self.metrics['generated_cases'] = len(unique_cases)
        
        print(f"✅ Casos generados: {len(unique_cases)}")
        print(f"📈 Reducción vs. completo: {len(unique_cases):,} vs {np.prod([len(v) for v in param_values]):,}")
        print(f"🎯 Eficiencia: {(1 - len(unique_cases)/np.prod([len(v) for v in param_values]))*100:.1f}%")
        
        return unique_cases
    
    def generate_n_wise_test_cases(self, n=3):
        """
        Genera casos de prueba usando técnica N-Wise
        """
        print(f"\n🔧 GENERANDO CASOS {n}-WISE")
        print("-" * 40)
        
        param_names = list(self.parameters.keys())
        
        # Usar algoritmo IPO (In-Parameter-Order) simplificado
        test_cases = []
        
        # Inicializar con el primer parámetro
        for value in self.parameters[param_names[0]]:
            test_cases.append({param_names[0]: value})
        
        # Expandir para cada parámetro adicional
        for i in range(1, len(param_names)):
            param_name = param_names[i]
            new_test_cases = []
            
            for test_case in test_cases:
                for value in self.parameters[param_name]:
                    new_case = test_case.copy()
                    new_case[param_name] = value
                    new_test_cases.append(new_case)
            
            # Reducir manteniendo cobertura N-Wise
            test_cases = self._reduce_n_wise(new_test_cases, param_names[:i+1], n)
        
        self.test_cases = test_cases
        self.metrics['generated_cases'] = len(test_cases)
        
        print(f"✅ Casos {n}-wise generados: {len(test_cases)}")
        return test_cases
    
    def _reduce_n_wise(self, test_cases, param_names, n):
        """Reduce casos manteniendo cobertura n-wise"""
        if len(test_cases) <= 1:
            return test_cases
        
        # Calcular cobertura de combinaciones
        covered_combinations = set()
        selected_cases = []
        
        for case in test_cases:
            # Generar todas las combinaciones n-wise de este caso
            case_combinations = set()
            
            # Obtener todas las combinaciones de n parámetros
            for combo in combinations(param_names, min(n, len(param_names))):
                combo_values = tuple((p, case[p]) for p in combo)
                case_combinations.add(combo_values)
            
            # Verificar si este caso añade cobertura nueva
            new_combinations = case_combinations - covered_combinations
            
            if new_combinations:
                selected_cases.append(case)
                covered_combinations.update(new_combinations)
        
        return selected_cases
    
    def calculate_risk_scores(self):
        """
        Calcula puntuaciones de riesgo para cada caso de prueba
        Basado en heurísticas y datos históricos
        """
        print("\n⚠️  CALCULANDO PUNTUACIONES DE RIESGO")
        print("-" * 40)
        
        self.risk_scores = {}
        
        for i, test_case in enumerate(self.test_cases):
            risk_score = 0.0
            
            # Heurística 1: Combinaciones inusuales
            unusual_combination_risk = self._calculate_unusual_combination_risk(test_case)
            risk_score += unusual_combination_risk * 0.4
            
            # Heurística 2: Parámetros críticos
            critical_parameter_risk = self._calculate_critical_parameter_risk(test_case)
            risk_score += critical_parameter_risk * 0.3
            
            # Heurística 3: Historia de fallos
            historical_risk = self._calculate_historical_risk(test_case)
            risk_score += historical_risk * 0.3
            
            # Normalizar a 0-1
            risk_score = min(1.0, max(0.0, risk_score))
            
            self.risk_scores[i] = {
                'score': risk_score,
                'components': {
                    'unusual_combination': unusual_combination_risk,
                    'critical_parameters': critical_parameter_risk,
                    'historical': historical_risk
                },
                'risk_level': self._get_risk_level(risk_score)
            }
        
        # Ordenar por riesgo
        high_risk_cases = [(i, score['score']) for i, score in self.risk_scores.items()]
        high_risk_cases.sort(key=lambda x: x[1], reverse=True)
        
        print(f"📊 Casos de alto riesgo (>0.7): {len([s for s in high_risk_cases if s[1] > 0.7])}")
        print(f"📊 Casos de medio riesgo (0.3-0.7): {len([s for s in high_risk_cases if 0.3 <= s[1] <= 0.7])}")
        print(f"📊 Casos de bajo riesgo (<0.3): {len([s for s in high_risk_cases if s[1] < 0.3])}")
        
        return self.risk_scores
    
    def _calculate_unusual_combination_risk(self, test_case):
        """Calcula riesgo basado en combinaciones inusuales"""
        risk = 0.0
        
        # Definir combinaciones conocidas como riesgosas
        risky_combinations = [
            # Ejemplo: navegador viejo + SO nuevo
            (('browser', 'ie11'), ('os', 'windows11')),
            # Ejemplo: resolución extrema
            (('resolution', '800x600'), ('device', 'mobile')),
        ]
        
        # Verificar si el caso contiene combinaciones riesgosas
        case_items = set(test_case.items())
        for combo in risky_combinations:
            if set(combo).issubset(case_items):
                risk += 0.5
        
        return min(1.0, risk)
    
    def _calculate_critical_parameter_risk(self, test_case):
        """Calcula riesgo basado en parámetros críticos"""
        critical_params = {
            'payment_method': 0.8,
            'user_role': 0.6,
            'browser': 0.4,
            'os': 0.3
        }
        
        risk = 0.0
        for param, weight in critical_params.items():
            if param in test_case:
                # Valores específicos pueden tener riesgo adicional
                if param == 'payment_method' and test_case[param] == 'credit_card':
                    risk += weight * 1.2
                elif param == 'user_role' and test_case[param] == 'admin':
                    risk += weight * 1.5
                else:
                    risk += weight
        
        return min(1.0, risk / len(critical_params))
    
    def _calculate_historical_risk(self, test_case):
        """Calcula riesgo basado en historia de ejecuciones"""
        if not self.execution_history:
            return 0.3  # Riesgo base si no hay historia
        
        # Buscar casos similares en el historial
        similar_cases = []
        for history in self.execution_history:
            similarity = self._calculate_case_similarity(test_case, history['test_case'])
            if similarity > 0.7:  # Umbral de similitud
                similar_cases.append(history)
        
        if not similar_cases:
            return 0.4  # Riesgo moderado para casos no vistos
        
        # Calcular tasa de fallos de casos similares
        failures = sum(1 for h in similar_cases if not h.get('passed', True))
        total = len(similar_cases)
        
        failure_rate = failures / total if total > 0 else 0.0
        
        return min(1.0, failure_rate * 1.2)  # Amplificar riesgo por historia
    
    def _calculate_case_similarity(self, case1, case2):
        """Calcula similitud entre dos casos de prueba"""
        if not case1 or not case2:
            return 0.0
        
        common_params = set(case1.keys()) & set(case2.keys())
        if not common_params:
            return 0.0
        
        matches = 0
        for param in common_params:
            if case1[param] == case2[param]:
                matches += 1
        
        return matches / len(common_params)
    
    def _get_risk_level(self, score):
        """Clasifica el nivel de riesgo"""
        if score >= 0.7:
            return 'HIGH'
        elif score >= 0.4:
            return 'MEDIUM'
        else:
            return 'LOW'
    
    def prioritize_test_cases(self):
        """
        Prioriza casos de prueba usando algoritmo de priorización multi-criterio
        """
        print("\n🎯 PRIORIZANDO CASOS DE PRUEBA")
        print("-" * 40)
        
        if not self.risk_scores:
            self.calculate_risk_scores()
        
        # Combinar riesgo con otros factores
        prioritized = []
        
        for i, test_case in enumerate(self.test_cases):
            risk_data = self.risk_scores[i]
            
            # Calcular puntuación de prioridad
            priority_score = risk_data['score'] * 0.6  # Riesgo: 60%
            
            # Factor de cobertura (si está disponible)
            if self.coverage_matrix is not None:
                coverage_value = self._calculate_coverage_value(i)
                priority_score += coverage_value * 0.3  # Cobertura: 30%
            
            # Factor de costo de ejecución estimado
            execution_cost = self._estimate_execution_cost(test_case)
            cost_factor = max(0, 1 - execution_cost)  # Invertir: menor costo = mayor prioridad
            priority_score += cost_factor * 0.1  # Costo: 10%
            
            prioritized.append({
                'index': i,
                'test_case': test_case,
                'priority_score': priority_score,
                'risk_score': risk_data['score'],
                'risk_level': risk_data['risk_level'],
                'execution_cost': execution_cost
            })
        
        # Ordenar por prioridad (descendente)
        prioritized.sort(key=lambda x: x['priority_score'], reverse=True)
        
        # Crear cola de prioridad
        self.priority_queue = prioritized
        
        print(f"📋 Casos en cola de prioridad: {len(self.priority_queue)}")
        print(f"🎖️  Top 5 casos prioritarios:")
        
        for i, item in enumerate(self.priority_queue[:5]):
            print(f"   {i+1}. Caso {item['index']}: Prioridad={item['priority_score']:.3f}, "
                  f"Riesgo={item['risk_score']:.3f} ({item['risk_level']})")
        
        return self.priority_queue
    
    def _calculate_coverage_value(self, case_index):
        """Calcula valor de cobertura para un caso"""
        if self.coverage_matrix is None:
            return 0.5  # Valor por defecto
        
        # Simular matriz de cobertura (en un sistema real, sería la cobertura de código)
        # Aquí usamos una heurística basada en la singularidad del caso
        similar_cases = 0
        current_case = self.test_cases[case_index]
        
        for i, other_case in enumerate(self.test_cases):
            if i != case_index:
                similarity = self._calculate_case_similarity(current_case, other_case)
                if similarity > 0.8:
                    similar_cases += 1
        
        # Menos casos similares = mayor valor de cobertura
        coverage_value = 1.0 / (1 + similar_cases)
        return min(1.0, coverage_value)
    
    def _estimate_execution_cost(self, test_case):
        """Estima costo de ejecución basado en parámetros"""
        cost = 0.0
        
        # Costos basados en parámetros
        cost_factors = {
            'browser': {'chrome': 1.0, 'firefox': 1.2, 'edge': 1.1, 'safari': 1.5, 'ie11': 2.0},
            'os': {'windows': 1.0, 'mac': 1.3, 'linux': 1.2, 'android': 1.4, 'ios': 1.5},
            'device': {'desktop': 1.0, 'mobile': 1.8, 'tablet': 1.5},
            'network': {'wifi': 1.0, '4g': 1.3, '3g': 1.8, '2g': 2.5}
        }
        
        for param, value in test_case.items():
            if param in cost_factors and value in cost_factors[param]:
                cost += cost_factors[param][value]
        
        # Normalizar a 0-1
        max_possible_cost = sum(max(v.values()) for v in cost_factors.values())
        return min(1.0, cost / max_possible_cost)
    
    def execute_test_suite(self, executor_function, max_cases=None):
        """
        Ejecuta la suite de pruebas usando la cola de prioridad
        
        Args:
            executor_function: Función que ejecuta un caso y devuelve resultado
            max_cases: Máximo número de casos a ejecutar (None = todos)
        """
        print("\n🚀 EJECUTANDO SUITE DE PRUEBAS PRIORIZADA")
        print("=" * 60)
        
        if not self.priority_queue:
            self.prioritize_test_cases()
        
        # Usar max_cases de configuración si no se especifica
        if max_cases is None:
            max_cases = self.config.get('max_cases', 50)
        
        cases_to_execute = self.priority_queue[:max_cases]
        
        results = []
        passed = 0
        failed = 0
        
        print(f"📊 Ejecutando {len(cases_to_execute)} casos (priorizados)")
        print("-" * 60)
        
        for i, item in enumerate(tqdm(cases_to_execute, desc="Ejecutando pruebas")):
            case_index = item['index']
            test_case = item['test_case']
            
            # Ejecutar caso
            try:
                execution_result = executor_function(test_case)
                
                result = {
                    'case_index': case_index,
                    'test_case': test_case,
                    'priority_score': item['priority_score'],
                    'risk_score': item['risk_score'],
                    'risk_level': item['risk_level'],
                    'execution_time': execution_result.get('execution_time', 0),
                    'passed': execution_result.get('passed', False),
                    'error': execution_result.get('error'),
                    'timestamp': datetime.now().isoformat()
                }
                
                if result['passed']:
                    passed += 1
                else:
                    failed += 1
                
                results.append(result)
                
                # Actualizar historial
                self.execution_history.append(result)
                
                # Log de progreso
                if i % max(1, len(cases_to_execute) // 10) == 0:
                    print(f"   📍 Progreso: {i+1}/{len(cases_to_execute)} - "
                          f"Pasados: {passed}, Fallados: {failed}")
                    
            except Exception as e:
                print(f"   ⚠️  Error ejecutando caso {case_index}: {str(e)}")
                failed += 1
        
        # Actualizar métricas
        self.metrics['executed_cases'] = len(results)
        self.metrics['failed_cases'] = failed
        self.metrics['coverage'] = self._calculate_coverage_metrics(results)
        
        print("\n" + "=" * 60)
        print("📊 RESULTADOS DE EJECUCIÓN")
        print("=" * 60)
        print(f"✅ Casos ejecutados: {len(results)}")
        print(f"🎯 Casos exitosos: {passed}")
        print(f"❌ Casos fallidos: {failed}")
        print(f"📈 Tasa de éxito: {(passed/len(results)*100):.1f}%")
        print(f"🎯 Cobertura estimada: {self.metrics['coverage']*100:.1f}%")
        
        # Aprendizaje automático (activado por defecto)
        self.learn_from_execution(results)
        
        self.generate_execution_report(results)
        
        return results
    
    def _calculate_coverage_metrics(self, results):
        """Calcula métricas de cobertura basadas en resultados"""
        if not results:
            return 0.0
        
        # Heurística simple: porcentaje de combinaciones únicas probadas
        unique_combinations = set()
        
        for result in results:
            case = result['test_case']
            # Crear hash de combinaciones de pares
            params = list(case.keys())
            for i in range(len(params)):
                for j in range(i + 1, len(params)):
                    combo = (params[i], case[params[i]], params[j], case[params[j]])
                    unique_combinations.add(combo)
        
        # Calcular cobertura teórica máxima
        total_pairs = 0
        param_names = list(self.parameters.keys())
        
        for i in range(len(param_names)):
            for j in range(i + 1, len(param_names)):
                param1 = param_names[i]
                param2 = param_names[j]
                total_pairs += len(self.parameters[param1]) * len(self.parameters[param2])
        
        coverage = len(unique_combinations) / total_pairs if total_pairs > 0 else 0.0
        return coverage
    
    def learn_from_execution(self, execution_results):
        """
        Aprende de los resultados de ejecución usando Machine Learning
        """
        print("\n🧠 APRENDIENDO DE EJECUCIONES PREVIAS")
        print("-" * 40)
        
        if len(execution_results) < 10:
            print("   ⏭️  Muy pocos datos para aprendizaje, se requiere al menos 10 ejecuciones")
            return
        
        try:
            # Preparar datos para ML
            X, y = self._prepare_ml_data(execution_results)
            
            if len(X) < 2 or len(y) < 2:
                print("   ⏭️  Datos insuficientes para entrenamiento")
                return
            
            # Dividir datos
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
            
            # Entrenar modelo
            self.model = RandomForestClassifier(
                n_estimators=100,
                max_depth=5,
                random_state=42
            )
            
            self.model.fit(X_train, y_train)
            
            # Evaluar modelo
            train_score = self.model.score(X_train, y_train)
            test_score = self.model.score(X_test, y_test)
            
            # Calcular importancia de características
            self.feature_importances = {
                'feature': [f'feature_{i}' for i in range(X.shape[1])],
                'importance': self.model.feature_importances_
            }
            
            print(f"   📊 Accuracy entrenamiento: {train_score:.3f}")
            print(f"   📊 Accuracy prueba: {test_score:.3f}")
            print(f"   🎯 Modelo entrenado con {len(X)} muestras")
            
            # Guardar modelo
            self._save_ml_model()
            
        except Exception as e:
            print(f"   ⚠️  Error en aprendizaje: {str(e)}")
    
    def _prepare_ml_data(self, execution_results):
        """Prepara datos para entrenamiento de ML"""
        X = []
        y = []
        
        for result in execution_results:
            # Convertir caso de prueba a características numéricas
            features = self._case_to_features(result['test_case'])
            
            if features:
                X.append(features)
                y.append(1 if result['passed'] else 0)
        
        return np.array(X), np.array(y)
    
    def _case_to_features(self, test_case):
        """Convierte un caso de prueba a vector de características"""
        features = []
        
        # Codificar cada parámetro-valor
        for param_name, values in self.parameters.items():
            value = test_case.get(param_name)
            
            if value in values:
                # One-hot encoding simplificado
                idx = values.index(value)
                # Agregar índice normalizado
                features.append(idx / max(1, len(values) - 1))
            else:
                features.append(-1)  # Valor faltante
        
        return features
    
    def _save_ml_model(self):
        """Guarda el modelo entrenado"""
        import joblib
        
        # Usar la ruta definida en la configuración
        model_path = self.config['model_path']
        model_dir = os.path.dirname(model_path)
        
        if model_dir:
            os.makedirs(model_dir, exist_ok=True)
        
        save_data = {
            'model': self.model,
            'feature_importances': self.feature_importances,
            'label_encoders': self.label_encoders,
            'parameters': self.parameters
        }
        
        joblib.dump(save_data, model_path)
        print(f"   💾 Modelo guardado en: {model_path}")
    
    def predict_failure_risk(self, test_case):
        """
        Predice riesgo de fallo para un caso de prueba usando ML
        """
        if self.model is None:
            return 0.5  # Predicción por defecto
        
        try:
            features = self._case_to_features(test_case)
            if len(features) == 0:
                return 0.5
            
            # Probabilidad de fallo (clase 0)
            prob_failure = self.model.predict_proba([features])[0][0]
            return prob_failure
            
        except Exception as e:
            print(f"   ⚠️  Error en predicción: {str(e)}")
            return 0.5
    
    def generate_execution_report(self, results):
        """
        Genera reporte detallado de ejecución
        """
        print("\n📄 GENERANDO REPORTE DE EJECUCIÓN")
        print("-" * 40)
        
        report = {
            'metadata': {
                'generated_at': datetime.now().isoformat(),
                'total_cases': len(results),
                'passed_cases': sum(1 for r in results if r['passed']),
                'failed_cases': sum(1 for r in results if not r['passed']),
                'coverage': self.metrics['coverage'],
                'execution_time_total': sum(r.get('execution_time', 0) for r in results)
            },
            'summary': {
                'success_rate': self.metrics['executed_cases'] and 
                               (sum(1 for r in results if r['passed']) / self.metrics['executed_cases']),
                'risk_distribution': self._analyze_risk_distribution(results),
                'failure_patterns': self._analyze_failure_patterns(results)
            },
            'detailed_results': results[:100],  # Limitar para no hacer el reporte muy grande
            'recommendations': self._generate_recommendations(results)
        }
        
        # Guardar reporte en la ruta configurada
        reports_dir = self.config['reports_dir']
        report_filename = f"execution_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        report_path = os.path.join(reports_dir, report_filename)
        
        with open(report_path, 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
        
        print(f"   📄 Reporte guardado en: {report_path}")
        
        # Generar visualizaciones
        self._generate_visualizations(results, report_path.replace('.json', ''))
        
        return report
    
    def _analyze_risk_distribution(self, results):
        """Analiza distribución de riesgo en resultados"""
        distribution = {
            'HIGH': {'total': 0, 'passed': 0, 'failed': 0},
            'MEDIUM': {'total': 0, 'passed': 0, 'failed': 0},
            'LOW': {'total': 0, 'passed': 0, 'failed': 0}
        }
        
        for result in results:
            risk_level = result.get('risk_level', 'LOW')
            if risk_level in distribution:
                distribution[risk_level]['total'] += 1
                if result['passed']:
                    distribution[risk_level]['passed'] += 1
                else:
                    distribution[risk_level]['failed'] += 1
        
        return distribution
    
    def _analyze_failure_patterns(self, results):
        """Analiza patrones de fallo"""
        failed_cases = [r for r in results if not r['passed']]
        
        if not failed_cases:
            return {"message": "No se encontraron fallos"}
        
        patterns = {
            'common_parameters': defaultdict(int),
            'parameter_combinations': defaultdict(int),
            'risk_levels': defaultdict(int)
        }
        
        for failure in failed_cases:
            case = failure['test_case']
            
            # Parámetros individuales
            for param, value in case.items():
                patterns['common_parameters'][(param, value)] += 1
            
            # Combinaciones de parámetros (pares)
            params = list(case.keys())
            for i in range(len(params)):
                for j in range(i + 1, len(params)):
                    key = (params[i], case[params[i]], params[j], case[params[j]])
                    patterns['parameter_combinations'][key] += 1
            
            # Niveles de riesgo
            risk_level = failure.get('risk_level', 'LOW')
            patterns['risk_levels'][risk_level] += 1
        
        # Encontrar los más comunes
        top_parameters = sorted(
            patterns['common_parameters'].items(),
            key=lambda x: x[1],
            reverse=True
        )[:5]
        
        top_combinations = sorted(
            patterns['parameter_combinations'].items(),
            key=lambda x: x[1],
            reverse=True
        )[:5]
        
        return {
            'total_failures': len(failed_cases),
            'top_parameters': top_parameters,
            'top_combinations': top_combinations,
            'risk_distribution': dict(patterns['risk_levels'])
        }
    
    def _generate_recommendations(self, results):
        """Genera recomendaciones basadas en resultados"""
        recommendations = []
        
        failed_cases = [r for r in results if not r['passed']]
        
        if failed_cases:
            # Recomendación 1: Investigar fallos comunes
            common_failures = self._analyze_failure_patterns(results)
            
            if common_failures['top_parameters']:
                rec1 = {
                    'priority': 'HIGH',
                    'type': 'FAILURE_ANALYSIS',
                    'title': 'Investigar parámetros con mayor tasa de fallo',
                    'description': f"Parámetros más comunes en fallos: {common_failures['top_parameters'][:3]}",
                    'action': 'Revisar implementación para estos valores de parámetros'
                }
                recommendations.append(rec1)
        
        # Recomendación 2: Ajustar priorización
        success_by_risk = {}
        for risk in ['HIGH', 'MEDIUM', 'LOW']:
            risk_cases = [r for r in results if r.get('risk_level') == risk]
            if risk_cases:
                success_rate = sum(1 for r in risk_cases if r['passed']) / len(risk_cases)
                success_by_risk[risk] = success_rate
        
        if success_by_risk.get('HIGH', 1.0) < 0.5:
            rec2 = {
                'priority': 'MEDIUM',
                'type': 'PRIORITIZATION',
                'title': 'Revisar criterios de riesgo alto',
                'description': f"Solo {success_by_risk['HIGH']*100:.1f}% de casos de alto riesgo fallaron",
                'action': 'Ajustar heurísticas de riesgo para mejorar detección'
            }
            recommendations.append(rec2)
        
        # Recomendación 3: Optimizar cobertura
        if self.metrics['coverage'] < 0.8:
            rec3 = {
                'priority': 'MEDIUM',
                'type': 'COVERAGE',
                'title': 'Aumentar cobertura de pruebas',
                'description': f"Cobertura actual: {self.metrics['coverage']*100:.1f}%, objetivo: 80%",
                'action': 'Generar casos adicionales para combinaciones no probadas'
            }
            recommendations.append(rec3)
        
        return recommendations
    
    def _generate_visualizations(self, results, base_path):
        """Genera visualizaciones de los resultados"""
        try:
            # Configurar estilo
            plt.style.use('seaborn-v0_8-darkgrid')
            
            # 1. Gráfico de distribución de riesgo vs resultado
            fig1, ax1 = plt.subplots(figsize=(10, 6))
            
            risk_levels = ['LOW', 'MEDIUM', 'HIGH']
            success_rates = []
            
            for level in risk_levels:
                level_cases = [r for r in results if r.get('risk_level') == level]
                if level_cases:
                    success_rate = sum(1 for r in level_cases if r['passed']) / len(level_cases)
                    success_rates.append(success_rate)
                else:
                    success_rates.append(0)
            
            bars = ax1.bar(risk_levels, success_rates, color=['green', 'orange', 'red'])
            ax1.set_ylabel('Tasa de Éxito')
            ax1.set_xlabel('Nivel de Riesgo')
            ax1.set_title('Tasa de Éxito por Nivel de Riesgo')
            ax1.set_ylim(0, 1)
            
            # Añadir valores en las barras
            for bar, rate in zip(bars, success_rates):
                height = bar.get_height()
                ax1.text(bar.get_x() + bar.get_width()/2., height + 0.02,
                        f'{rate:.1%}', ha='center', va='bottom')
            
            plt.tight_layout()
            plt.savefig(f'{base_path}_risk_success.png', dpi=150, bbox_inches='tight')
            plt.close()
            
            # 2. Gráfico de parámetros más problemáticos
            if len(results) > 0:
                fig2, ax2 = plt.subplots(figsize=(12, 6))
                
                # Contar fallos por parámetro
                param_failures = defaultdict(int)
                for result in results:
                    if not result['passed']:
                        for param, value in result['test_case'].items():
                            param_failures[f'{param}={value}'] += 1
                
                if param_failures:
                    top_params = sorted(param_failures.items(), key=lambda x: x[1], reverse=True)[:10]
                    params, counts = zip(*top_params) if top_params else ([], [])
                    
                    y_pos = np.arange(len(params))
                    ax2.barh(y_pos, counts, color='salmon')
                    ax2.set_yticks(y_pos)
                    ax2.set_yticklabels(params)
                    ax2.set_xlabel('Número de Fallos')
                    ax2.set_title('Top 10 Parámetros/Valores con Más Fallos')
                    
                    plt.tight_layout()
                    plt.savefig(f'{base_path}_param_failures.png', dpi=150, bbox_inches='tight')
                    plt.close()
            
            print(f"   📊 Visualizaciones guardadas en: {base_path}_*.png")
            
        except Exception as e:
            print(f"   ⚠️  Error generando visualizaciones: {str(e)}")
    
    def export_test_cases(self, format='json'):
        """
        Exporta casos de prueba generados
        
        Args:
            format: Formato de exportación ('json', 'csv', 'yaml')
        """
        # Usar reports_dir como directorio por defecto para casos de prueba
        export_dir = self.config['reports_dir']
        os.makedirs(export_dir, exist_ok=True)
        
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        
        if format == 'json':
            filename = f"test_cases_{timestamp}.json"
            filepath = os.path.join(export_dir, filename)
            
            export_data = {
                'metadata': {
                    'generated_at': timestamp,
                    'total_cases': len(self.test_cases),
                    'parameters': self.parameters,
                    'risk_scores': self.risk_scores
                },
                'test_cases': self.test_cases,
                'priority_queue': self.priority_queue[:100] if self.priority_queue else []
            }
            
            with open(filepath, 'w', encoding='utf-8') as f:
                json.dump(export_data, f, indent=2, ensure_ascii=False)
            
            print(f"📤 Casos exportados en JSON: {filepath}")
            
        elif format == 'csv':
            # Crear DataFrame
            df_data = []
            for i, case in enumerate(self.test_cases):
                row = {'case_id': i}
                row.update(case)
                
                if i in self.risk_scores:
                    row['risk_score'] = self.risk_scores[i]['score']
                    row['risk_level'] = self.risk_scores[i]['risk_level']
                
                df_data.append(row)
            
            df = pd.DataFrame(df_data)
            filename = f"test_cases_{timestamp}.csv"
            filepath = os.path.join(export_dir, filename)
            df.to_csv(filepath, index=False, encoding='utf-8')
            
            print(f"📤 Casos exportados en CSV: {filepath}")
        
        return filepath


# ====================================================
# 📚 EJEMPLO DE USO Y DEMOSTRACIÓN
# ====================================================

def demo_executor(test_case):
    """
    Ejecutor de demostración que simula resultados de prueba
    
    En un sistema real, esta función ejecutaría el caso de prueba
    en el sistema bajo prueba y devolvería resultados reales.
    """
    # Simular tiempo de ejecución
    execution_time = random.uniform(0.1, 5.0)
    
    # Simular fallo basado en ciertas condiciones
    passed = True
    
    # Reglas de fallo de demostración
    if test_case.get('browser') == 'ie11' and test_case.get('os') == 'windows11':
        passed = False  # IE11 no soportado en Windows 11
    elif test_case.get('user_role') == 'admin' and test_case.get('payment_method') == 'credit_card':
        # 30% de probabilidad de fallo en transacciones admin con tarjeta
        passed = random.random() > 0.3
    elif test_case.get('network') == '2g':
        # 50% de probabilidad de timeout en red 2g
        passed = random.random() > 0.5
    
    return {
        'passed': passed,
        'execution_time': execution_time,
        'error': None if passed else 'Error simulado en caso de demostración'
    }


def run_demo():
    """
    Ejecuta demostración completa del sistema de orquestación
    """
    print("🚀 DEMOSTRACIÓN: SISTEMA DE ORQUESTACIÓN COMBINATORIA")
    print("=" * 60)
    
    # 1. Inicializar orquestador
    orchestrator = CombinatorialOrchestrator({
        # Puedes pasar configuraciones adicionales si las necesitas
        'max_cases': 50,  # Ya está en la configuración base, pero se puede sobrescribir
    })
    
    # 2. Definir parámetros del sistema bajo prueba
    parameters = {
        'browser': ['chrome', 'firefox', 'edge', 'safari', 'ie11'],
        'os': ['windows10', 'windows11', 'mac', 'linux', 'android', 'ios'],
        'user_role': ['admin', 'user', 'guest'],
        'payment_method': ['credit_card', 'paypal', 'bank_transfer', 'cash'],
        'network': ['wifi', '4g', '3g', '2g'],
        'device': ['desktop', 'mobile', 'tablet']
    }
    
    total_combinations = orchestrator.define_parameters(parameters)
    
    # 3. Generar casos de prueba (pairwise)
    print("\n" + "=" * 60)
    test_cases = orchestrator.generate_pairwise_test_cases()
    
    # 4. Calcular puntuaciones de riesgo
    print("\n" + "=" * 60)
    risk_scores = orchestrator.calculate_risk_scores()
    
    # 5. Priorizar casos
    print("\n" + "=" * 60)
    priority_queue = orchestrator.prioritize_test_cases()
    
    # 6. Ejecutar suite priorizada
    print("\n" + "=" * 60)
    results = orchestrator.execute_test_suite(demo_executor)
    
    # 7. Exportar casos generados
    print("\n" + "=" * 60)
    orchestrator.export_test_cases(format='json')
    orchestrator.export_test_cases(format='csv')
    
    # 8. Mostrar resumen final
    print("\n" + "=" * 60)
    print("📊 RESUMEN FINAL DE LA DEMOSTRACIÓN")
    print("=" * 60)
    
    print(f"\n🎯 EFICIENCIA ALCANZADA:")
    print(f"   • Combinaciones totales posibles: {total_combinations:,}")
    print(f"   • Casos generados (pairwise): {orchestrator.metrics['generated_cases']}")
    print(f"   • Casos ejecutados (priorizados): {orchestrator.metrics['executed_cases']}")
    print(f"   • Reducción vs. exhaustivo: {(1 - orchestrator.metrics['executed_cases']/total_combinations)*100:.1f}%")
    
    print(f"\n📈 MÉTRICAS DE CALIDAD:")
    print(f"   • Cobertura estimada: {orchestrator.metrics['coverage']*100:.1f}%")
    if results:
        success_rate = sum(1 for r in results if r['passed']) / len(results)
        print(f"   • Tasa de éxito: {success_rate*100:.1f}%")
    
    print(f"\n🎓 PUNTOS ACADÉMICOS DEMOSTRADOS:")
    print(f"   1. ✅ Generación automática de casos combinatorios")
    print(f"   2. ✅ Priorización por riesgo multi-criterio")
    print(f"   3. ✅ Aprendizaje automático de ejecuciones previas")
    print(f"   4. ✅ Optimización de cobertura con mínimo esfuerzo")
    
    print("\n" + "=" * 60)
    print("✅ DEMOSTRACIÓN COMPLETADA")
    print("=" * 60)
    
    return orchestrator


if __name__ == "__main__":
    # Ejecutar demostración
    orchestrator = run_demo()
    
    # Instrucciones para el usuario
    print("\n📋 INSTRUCCIONES PARA USO EN PRODUCCIÓN:")
    print("   1. Modifica los parámetros en la función run_demo()")
    print("   2. Implementa tu propio executor_function()")
    print("   3. Ajusta configuraciones según tus necesidades")
    print("   4. Revisa los reportes en la carpeta 'reports/'")
    print("   5. Usa los casos exportados en 'reports/'")
