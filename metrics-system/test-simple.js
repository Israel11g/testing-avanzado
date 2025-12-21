// Archivo de prueba simple para verificar el sistema de métricas
const AdvancedMetricsSystem = require('./advanced-metrics');

async function testSimple() {
    console.log('🧪 TEST SIMPLE DEL SISTEMA DE MÉTRICAS');
    console.log('======================================\n');
    
    const metricsSystem = new AdvancedMetricsSystem();
    
    // 1. Probar cálculo de complejidad ciclomática
    console.log('1. 🔍 Probando cálculo de complejidad:');
    
    const testCode = `
        it('debe sumar dos números correctamente', () => {
            const a = 1;
            const b = 2;
            const result = a + b;
            expect(result).toBe(3);
        });
        
        it('debe manejar casos edge', () => {
            if (input === null) {
                return 0;
            } else if (input < 0) {
                return -1;
            } else {
                return input * 2;
            }
        });
    `;
    
    const complexity = metricsSystem.calculateCyclomaticComplexity(testCode);
    console.log(`   ✅ Complejidad calculada: ${complexity.complexity}`);
    console.log(`   📊 Puntos de decisión: ${complexity.decisionPoints}`);
    console.log(`   🏗️  Nivel de anidamiento: ${complexity.nestingLevel}\n`);
    
    // 2. Probar análisis de archivo
    console.log('2. 📁 Probando análisis de archivo:');
    
    // Crear archivo de prueba temporal
    const fs = require('fs');
    const path = require('path');
    
    const testFile = path.join(__dirname, 'test-temp.spec.js');
    const testContent = `
        describe('Calculator', () => {
            it('suma correctamente', () => {
                expect(1 + 1).toBe(2);
            });
            
            it('resta correctamente', () => {
                expect(5 - 3).toBe(2);
            });
            
            it('maneja división por cero', () => {
                const value = 10;
                const divisor = 0;
                if (divisor === 0) {
                    throw new Error('División por cero');
                }
                return value / divisor;
            });
        });
    `;
    
    fs.writeFileSync(testFile, testContent);
    
    const tests = metricsSystem.analyzeTestFile(testFile);
    console.log(`   ✅ Tests analizados: ${tests.length}`);
    
    tests.forEach((test, i) => {
        console.log(`   ${i + 1}. ${test.name}: V(G) = ${test.metrics.complexity}`);
    });
    
    // Limpiar
    fs.unlinkSync(testFile);
    
    // 3. Probar detección de tests flaky
    console.log('\n3. 🎭 Probando detección de tests flaky:');
    
    const flakyTestRunner = () => {
        return new Promise(resolve => {
            setTimeout(() => {
                // Simular test que falla el 30% del tiempo
                const passed = Math.random() > 0.3;
                resolve({
                    passed,
                    error: passed ? null : 'Error aleatorio simulado'
                });
            }, 50);
        });
    };
    
    const flakyAnalysis = await metricsSystem.detectFlakyTests(
        flakyTestRunner, 
        'test-flaky-simulado', 
        { runs: 5 }
    );
    
    console.log(`   ✅ Análisis completado: ${flakyAnalysis.testName}`);
    console.log(`   📈 Tasa de éxito: ${flakyAnalysis.passRate.toFixed(1)}%`);
    console.log(`   🎯 ¿Es flaky?: ${flakyAnalysis.isFlaky ? 'SÍ' : 'NO'}\n`);
    
    // 4. Probar análisis de tiempos
    console.log('4. ⏱️  Probando análisis de tiempos:');
    
    const testResults = [
        { name: 'test-rápido', duration: 45, file: 'test.spec.js' },
        { name: 'test-medio', duration: 250, file: 'test.spec.js' },
        { name: 'test-lento', duration: 1200, file: 'test.spec.js' },
        { name: 'test-muy-lento', duration: 3500, file: 'test.spec.js' }
    ];
    
    const timeAnalysis = metricsSystem.analyzeExecutionTimes(testResults);
    console.log(`   ✅ Tiempo total: ${timeAnalysis.summary.totalTime}ms`);
    console.log(`   📊 Tests lentos detectados: ${timeAnalysis.slowTests.length}`);
    console.log(`   🎪 Outliers: ${timeAnalysis.outliers.length}\n`);
    
    // 5. Generar reporte simple
    console.log('5. 📄 Generando reporte simple:');
    
    // Simular datos para el reporte
    metricsSystem.metrics.complexity.set('test-func-1', { complexity: 8 });
    metricsSystem.metrics.complexity.set('test-func-2', { complexity: 12 });
    
    const report = {
        complejidadPromedio: metricsSystem._calculateAverageComplexity(),
        testsFlaky: Array.from(metricsSystem.metrics.flakyTests.values())
            .filter(f => f.isFlaky).length,
        tiempoTotal: metricsSystem._calculateTotalExecutionTime()
    };
    
    console.log(`   📈 Complejidad promedio: ${report.complejidadPromedio.toFixed(1)}`);
    console.log(`   🎭 Tests flaky: ${report.testsFlaky}`);
    console.log(`   ⏱️  Tiempo total: ${report.tiempoTotal}ms`);
    
    console.log('\n✅ TEST COMPLETADO EXITOSAMENTE');
    console.log('======================================');
}

// Ejecutar test
testSimple().catch(error => {
    console.error('❌ Error en test:', error);
    process.exit(1);
});