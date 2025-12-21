class AdvancedMetricsSystem {
    constructor() {
        this.testHistory = [];
        this.coverageData = [];
        this.defectData = [];
        this.metricsCache = new Map();
        
        console.log('📊 Sistema de Métricas Avanzadas INICIADO');
    }
    
    /**
     * 1. Calcula complejidad ciclomática para una función de prueba
     * Fórmula: V(G) = E - N + 2P
     * donde E = aristas, N = nodos, P = componentes conectados
     */
    calculateCyclomaticComplexity(testFunction) {
        const functionString = testFunction.toString();
        
        // Método simplificado: contar puntos de decisión + 1
        const decisionPoints = [
            'if', 'else', 'case', 'default', '&&', '||', '?', 'catch',
            'while', 'for', 'do', 'throw', 'return.*[^;]$'
        ];
        
        let complexity = 1; // Base complexity
        
        const decisionKeywords = [
    'if\\s*\\(', 'else\\s*', 'for\\s*\\(', 'while\\s*\\(',
    'catch\\s*\\(', 'switch\\s*\\(', 'case\\s*:', '\\?\\s*:'  // ← CORREGIDO
];
        
        // Contar operadores lógicos que añaden complejidad
        const logicalOperators = functionString.match(/&&|\|\|/g);
        if (logicalOperators) {
            complexity += logicalOperators.length;
        }
        
        return {
            value: complexity,
            category: this._getComplexityCategory(complexity),
            functionName: testFunction.name || 'anonymous',
            timestamp: new Date().toISOString()
        };
    }
    
    /**
     * 2. Detecta pruebas inestables (flaky tests)
     * Basado en historial de ejecuciones
     */
    detectFlakyTests(testRuns, threshold = 0.1) {
        const testStats = new Map();
        
        // Agrupar ejecuciones por test
        testRuns.forEach(run => {
            run.tests.forEach(test => {
                if (!testStats.has(test.id)) {
                    testStats.set(test.id, {
                        name: test.name,
                        totalRuns: 0,
                        passed: 0,
                        failed: 0,
                        durations: []
                    });
                }
                
                const stats = testStats.get(test.id);
                stats.totalRuns++;
                
                if (test.passed) {
                    stats.passed++;
                } else {
                    stats.failed++;
                }
                
                if (test.duration) {
                    stats.durations.push(test.duration);
                }
            });
        });
        
        // Identificar flaky tests
        const flakyTests = [];
        
        testStats.forEach((stats, testId) => {
            const passRate = stats.passed / stats.totalRuns;
            const failRate = stats.failed / stats.totalRuns;
            
            // Test es flaky si pasa y falla en diferentes ejecuciones
            // y la tasa de fallo está entre umbrales
            if (stats.passed > 0 && stats.failed > 0) {
                const flakinessScore = Math.min(passRate, failRate);
                
                if (flakinessScore >= threshold) {
                    // Calcular variabilidad en tiempo de ejecución
                    const avgDuration = stats.durations.reduce((a, b) => a + b, 0) / stats.durations.length;
                    const variance = stats.durations.reduce((sum, duration) => {
                        return sum + Math.pow(duration - avgDuration, 2);
                    }, 0) / stats.durations.length;
                    
                    flakyTests.push({
                        id: testId,
                        name: stats.name,
                        flakinessScore: flakinessScore.toFixed(3),
                        passRate: (passRate * 100).toFixed(1) + '%',
                        failRate: (failRate * 100).toFixed(1) + '%',
                        totalRuns: stats.totalRuns,
                        avgDuration: avgDuration.toFixed(2) + 'ms',
                        durationVariance: variance.toFixed(2),
                        confidence: this._calculateFlakyConfidence(stats)
                    });
                }
            }
        });
        
        // Ordenar por nivel de flakiness
        flakyTests.sort((a, b) => b.flakinessScore - a.flakinessScore);
        
        return {
            totalTests: testStats.size,
            flakyTests: flakyTests.length,
            flakinessRate: (flakyTests.length / testStats.size * 100).toFixed(1) + '%',
            details: flakyTests,
            generatedAt: new Date().toISOString()
        };
    }
    
    /**
     * 3. Analiza tiempos de ejecución de pruebas
     */
    analyzeExecutionTimes(testRuns) {
        const timeMetrics = {
            totalDuration: 0,
            fastestTest: { name: '', duration: Infinity },
            slowestTest: { name: '', duration: 0 },
            averageDuration: 0,
            percentiles: {},
            trends: []
        };
        
        // Recolectar todos los tiempos
        const allDurations = [];
        const testDurations = new Map();
        
        testRuns.forEach((run, runIndex) => {
            let runTotal = 0;
            
            run.tests.forEach(test => {
                if (test.duration) {
                    allDurations.push(test.duration);
                    runTotal += test.duration;
                    
                    // Track por test
                    if (!testDurations.has(test.id)) {
                        testDurations.set(test.id, {
                            name: test.name,
                            durations: []
                        });
                    }
                    testDurations.get(test.id).durations.push(test.duration);
                }
            });
            
            timeMetrics.trends.push({
                run: runIndex + 1,
                totalDuration: runTotal,
                avgDuration: runTotal / run.tests.length,
                timestamp: run.timestamp || new Date().toISOString()
            });
            
            timeMetrics.totalDuration += runTotal;
        });
        
        // Calcular métricas
        if (allDurations.length > 0) {
            allDurations.sort((a, b) => a - b);
            
            timeMetrics.averageDuration = allDurations.reduce((a, b) => a + b, 0) / allDurations.length;
            timeMetrics.fastestTest.duration = Math.min(...allDurations);
            timeMetrics.slowestTest.duration = Math.max(...allDurations);
            
            // Calcular percentiles
            [10, 25, 50, 75, 90, 95, 99].forEach(percentile => {
                const index = Math.ceil(percentile / 100 * allDurations.length) - 1;
                timeMetrics.percentiles[`p${percentile}`] = allDurations[index];
            });
            
            // Identificar tests más rápidos y lentos
            testDurations.forEach((stats, testId) => {
                const avgTestDuration = stats.durations.reduce((a, b) => a + b, 0) / stats.durations.length;
                
                if (avgTestDuration < timeMetrics.fastestTest.duration) {
                    timeMetrics.fastestTest = { name: stats.name, duration: avgTestDuration };
                }
                
                if (avgTestDuration > timeMetrics.slowestTest.duration) {
                    timeMetrics.slowestTest = { name: stats.name, duration: avgTestDuration };
                }
            });
        }
        
        // Detectar anomalías en tiempos
        const anomalies = this._detectTimeAnomalies(testDurations);
        
        return {
            ...timeMetrics,
            totalTestExecutions: allDurations.length,
            testCount: testDurations.size,
            anomalies,
            recommendations: this._generateTimeRecommendations(timeMetrics, anomalies)
        };
    }
    
    /**
     * 4. Analiza relación entre cobertura y defectos detectados
     */
    analyzeCoverageDefectRelationship(coverageData, defectData) {
        if (!coverageData || !defectData || coverageData.length === 0 || defectData.length === 0) {
            return { error: 'Datos insuficientes para análisis' };
        }
        
        const analysis = {
            modules: [],
            overallCoverage: 0,
            overallDefectDensity: 0,
            correlation: 0,
            insights: []
        };
        
        // Agrupar por módulo
        const moduleMap = new Map();
        
        coverageData.forEach(cov => {
            if (!moduleMap.has(cov.module)) {
                moduleMap.set(cov.module, {
                    module: cov.module,
                    coverage: 0,
                    lines: 0,
                    defects: 0,
                    defectDensity: 0
                });
            }
            
            const module = moduleMap.get(cov.module);
            module.coverage = cov.percentage;
            module.lines = cov.lines;
        });
        
        // Contar defectos por módulo
        defectData.forEach(defect => {
            if (moduleMap.has(defect.module)) {
                const module = moduleMap.get(defect.module);
                module.defects++;
            }
        });
        
        // Calcular métricas por módulo
        let totalLines = 0;
        let totalDefects = 0;
        const coverages = [];
        const defectDensities = [];
        
        moduleMap.forEach(module => {
            module.defectDensity = module.defects / Math.max(module.lines, 1) * 1000; // Defectos por 1000 líneas
            
            analysis.modules.push(module);
            
            totalLines += module.lines;
            totalDefects += module.defects;
            coverages.push(module.coverage);
            defectDensities.push(module.defectDensity);
        });
        
        // Cálculos globales
        analysis.overallCoverage = coverages.reduce((a, b) => a + b, 0) / coverages.length;
        analysis.overallDefectDensity = totalDefects / totalLines * 1000;
        
        // Calcular correlación entre cobertura y densidad de defectos
        if (coverages.length > 1) {
            analysis.correlation = this._calculateCorrelation(coverages, defectDensities);
        }
        
        // Generar insights
        analysis.insights = this._generateCoverageInsights(analysis.modules, analysis.correlation);
        
        return analysis;
    }
    
    /**
     * Genera reporte completo de métricas
     */
    generateCompleteReport(testData) {
        console.log('📈 REPORTE COMPLETO DE MÉTRICAS AVANZADAS');
        console.log('='.repeat(50));
        
        const report = {
            generatedAt: new Date().toISOString(),
            summary: {},
            cyclomaticComplexity: {},
            flakyTests: {},
            executionTimes: {},
            coverageDefectAnalysis: {},
            recommendations: []
        };
        
        // 1. Complejidad ciclomática
        if (testData.testFunctions) {
            console.log('\n1. 📊 COMPLEJIDAD CICLOMÁTICA POR PRUEBA:');
            const complexityResults = testData.testFunctions.map(fn => 
                this.calculateCyclomaticComplexity(fn)
            );
            
            report.cyclomaticComplexity = {
                average: complexityResults.reduce((sum, c) => sum + c.value, 0) / complexityResults.length,
                max: Math.max(...complexityResults.map(c => c.value)),
                min: Math.min(...complexityResults.map(c => c.value)),
                distribution: this._categorizeComplexities(complexityResults),
                details: complexityResults
            };
            
            console.log(`   • Promedio: ${report.cyclomaticComplexity.average.toFixed(2)}`);
            console.log(`   • Rango: ${report.cyclomaticComplexity.min} - ${report.cyclomaticComplexity.max}`);
            console.log(`   • Distribución:`);
            Object.entries(report.cyclomaticComplexity.distribution).forEach(([category, count]) => {
                console.log(`     - ${category}: ${count} pruebas`);
            });
        }
        
        // 2. Pruebas inestables
        if (testData.testRuns) {
            console.log('\n2. 🎭 DETECCIÓN DE PRUEBAS INESTABLES (FLAKY TESTS):');
            const flakyReport = this.detectFlakyTests(testData.testRuns);
            report.flakyTests = flakyReport;
            
            console.log(`   • Total pruebas: ${flakyReport.totalTests}`);
            console.log(`   • Pruebas inestables: ${flakyReport.flakyTests}`);
            console.log(`   • Tasa de inestabilidad: ${flakyReport.flakinessRate}`);
            
            if (flakyReport.details.length > 0) {
                console.log(`   • Top 3 pruebas más inestables:`);
                flakyReport.details.slice(0, 3).forEach((test, i) => {
                    console.log(`     ${i + 1}. ${test.name} (score: ${test.flakinessScore})`);
                });
            }
        }
        
        // 3. Tiempos de ejecución
        if (testData.testRuns) {
            console.log('\n3. ⏱️  ANÁLISIS DE TIEMPO DE EJECUCIÓN:');
            const timeAnalysis = this.analyzeExecutionTimes(testData.testRuns);
            report.executionTimes = timeAnalysis;
            
            console.log(`   • Duración total: ${timeAnalysis.totalDuration.toFixed(2)}ms`);
            console.log(`   • Duración promedio: ${timeAnalysis.averageDuration.toFixed(2)}ms`);
            console.log(`   • Test más rápido: ${timeAnalysis.fastestTest.name} (${timeAnalysis.fastestTest.duration.toFixed(2)}ms)`);
            console.log(`   • Test más lento: ${timeAnalysis.slowestTest.name} (${timeAnalysis.slowestTest.duration.toFixed(2)}ms)`);
            console.log(`   • Percentil 95: ${timeAnalysis.percentiles.p95?.toFixed(2) || 'N/A'}ms`);
            
            if (timeAnalysis.anomalies.length > 0) {
                console.log(`   • Anomalías detectadas: ${timeAnalysis.anomalies.length}`);
            }
        }
        
        // 4. Relación cobertura-defectos
        if (testData.coverageData && testData.defectData) {
            console.log('\n4. 🔗 RELACIÓN ENTRE COBERTURA Y DEFECTOS DETECTADOS:');
            const coverageAnalysis = this.analyzeCoverageDefectRelationship(
                testData.coverageData,
                testData.defectData
            );
            report.coverageDefectAnalysis = coverageAnalysis;
            
            if (!coverageAnalysis.error) {
                console.log(`   • Cobertura promedio: ${coverageAnalysis.overallCoverage.toFixed(1)}%`);
                console.log(`   • Densidad de defectos: ${coverageAnalysis.overallDefectDensity.toFixed(2)} por 1000 líneas`);
                console.log(`   • Correlación: ${coverageAnalysis.correlation.toFixed(3)}`);
                
                if (Math.abs(coverageAnalysis.correlation) > 0.5) {
                    const direction = coverageAnalysis.correlation > 0 ? 'positiva' : 'negativa';
                    console.log(`   • Insight: Correlación ${direction} significativa`);
                }
                
                if (coverageAnalysis.insights.length > 0) {
                    console.log(`   • Insights clave:`);
                    coverageAnalysis.insights.slice(0, 2).forEach(insight => {
                        console.log(`     - ${insight}`);
                    });
                }
            }
        }
        
        // Resumen y recomendaciones
        console.log('\n' + '='.repeat(50));
        console.log('🎯 RESUMEN Y RECOMENDACIONES');
        console.log('='.repeat(50));
        
        report.recommendations = this._generateOverallRecommendations(report);
        report.recommendations.forEach((rec, i) => {
            console.log(`${i + 1}. ${rec}`);
        });
        
        console.log('='.repeat(50));
        
        return report;
    }
    
    // ========== MÉTODOS PRIVADOS ==========
    
    _getComplexityCategory(complexity) {
        if (complexity <= 5) return 'Simple';
        if (complexity <= 10) return 'Moderada';
        if (complexity <= 20) return 'Compleja';
        return 'Muy Compleja';
    }
    
    _calculateFlakyConfidence(stats) {
        const total = stats.totalRuns;
        const passes = stats.passed;
        
        // Intervalo de confianza binomial (simplificado)
        const p = passes / total;
        const z = 1.96; // 95% confidence
        const interval = z * Math.sqrt((p * (1 - p)) / total);
        
        return {
            lower: Math.max(0, p - interval).toFixed(3),
            upper: Math.min(1, p + interval).toFixed(3),
            width: (interval * 2).toFixed(3)
        };
    }
    
    _detectTimeAnomalies(testDurations) {
        const anomalies = [];
        
        testDurations.forEach((stats, testId) => {
            if (stats.durations.length < 3) return;
            
            const avg = stats.durations.reduce((a, b) => a + b, 0) / stats.durations.length;
            const stdDev = Math.sqrt(
                stats.durations.reduce((sum, d) => sum + Math.pow(d - avg, 2), 0) / stats.durations.length
            );
            
            // Detectar outliers (más de 3 desviaciones estándar)
            stats.durations.forEach((duration, index) => {
                if (Math.abs(duration - avg) > 3 * stdDev) {
                    anomalies.push({
                        testId,
                        testName: stats.name,
                        duration,
                        average: avg,
                        deviation: ((duration - avg) / stdDev).toFixed(2),
                        run: index + 1
                    });
                }
            });
        });
        
        return anomalies;
    }
    
    _generateTimeRecommendations(timeMetrics, anomalies) {
        const recommendations = [];
        
        // Recomendación basada en percentil 95
        if (timeMetrics.percentiles.p95 > timeMetrics.averageDuration * 2) {
            recommendations.push(
                'Algunas pruebas son significativamente más lentas que el promedio. ' +
                'Considere optimizar las pruebas en el percentil 95.'
            );
        }
        
        // Recomendación basada en anomalías
        if (anomalies.length > 0) {
            recommendations.push(
                `Se detectaron ${anomalies.length} ejecuciones anómalas. ` +
                'Revise estas pruebas para posibles problemas de rendimiento.'
            );
        }
        
        // Recomendación general
        if (timeMetrics.slowestTest.duration > 1000) {
            recommendations.push(
                `La prueba más lenta (${timeMetrics.slowestTest.name}) toma más de 1 segundo. ` +
                'Considere dividirla o optimizarla.'
            );
        }
        
        return recommendations;
    }
    
    _calculateCorrelation(x, y) {
        const n = x.length;
        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
        const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
        const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);
        
        const numerator = n * sumXY - sumX * sumY;
        const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
        
        return denominator === 0 ? 0 : numerator / denominator;
    }
    
    _generateCoverageInsights(modules, correlation) {
        const insights = [];
        
        // Ordenar módulos por cobertura
        const sortedByCoverage = [...modules].sort((a, b) => b.coverage - a.coverage);
        const sortedByDefectDensity = [...modules].sort((a, b) => b.defectDensity - a.defectDensity);
        
        // Insight 1: Módulos con alta cobertura pero alta densidad de defectos
        const highCoverageHighDefects = modules.filter(m => 
            m.coverage > 80 && m.defectDensity > 10
        );
        
        if (highCoverageHighDefects.length > 0) {
            insights.push(
                `${highCoverageHighDefects.length} módulos tienen alta cobertura (>80%) ` +
                `pero también alta densidad de defectos (>10/1000 líneas). ` +
                'La cobertura no garantiza calidad en estos módulos.'
            );
        }
        
        // Insight 2: Correlación
        if (Math.abs(correlation) > 0.7) {
            const direction = correlation > 0 ? 'positiva' : 'negativa';
            insights.push(
                `Correlación ${direction} fuerte (${correlation.toFixed(3)}) entre cobertura y densidad de defectos. ` +
                `Esto sugiere que ${correlation > 0 ? 'mayor cobertura se asocia con más defectos' : 'mayor cobertura se asocia con menos defectos'}.`
            );
        }
        
        // Insight 3: Mejores y peores módulos
        if (sortedByCoverage.length >= 3) {
            const bestModule = sortedByCoverage[0];
            const worstModule = sortedByCoverage[sortedByCoverage.length - 1];
            
            insights.push(
                `Mejor cobertura: ${bestModule.module} (${bestModule.coverage.toFixed(1)}%), ` +
                `Peor cobertura: ${worstModule.module} (${worstModule.coverage.toFixed(1)}%)`
            );
        }
        
        if (sortedByDefectDensity.length >= 3) {
            const worstDefectModule = sortedByDefectDensity[0];
            
            insights.push(
                `Módulo con mayor densidad de defectos: ${worstDefectModule.module} ` +
                `(${worstDefectModule.defectDensity.toFixed(2)} defectos/1000 líneas)`
            );
        }
        
        return insights;
    }
    
    _categorizeComplexities(complexityResults) {
        const categories = {
            'Simple (1-5)': 0,
            'Moderada (6-10)': 0,
            'Compleja (11-20)': 0,
            'Muy Compleja (21+)': 0
        };
        
        complexityResults.forEach(c => {
            if (c.value <= 5) categories['Simple (1-5)']++;
            else if (c.value <= 10) categories['Moderada (6-10)']++;
            else if (c.value <= 20) categories['Compleja (11-20)']++;
            else categories['Muy Compleja (21+)']++;
        });
        
        return categories;
    }
    
    _generateOverallRecommendations(report) {
        const recommendations = [];
        
        // Recomendaciones basadas en complejidad ciclomática
        if (report.cyclomaticComplexity) {
            const avgComplexity = report.cyclomaticComplexity.average;
            if (avgComplexity > 10) {
                recommendations.push(
                    `La complejidad ciclomática promedio es alta (${avgComplexity.toFixed(2)}). ` +
                    'Considere simplificar las pruebas dividiéndolas en pruebas más pequeñas.'
                );
            }
        }
        
        // Recomendaciones basadas en pruebas inestables
        if (report.flakyTests && report.flakyTests.flakyTests > 0) {
            recommendations.push(
                `Se detectaron ${report.flakyTests.flakyTests} pruebas inestables. ` +
                'Revise estas pruebas para eliminar dependencias externas o timing issues.'
            );
        }
        
        // Recomendaciones basadas en tiempos
        if (report.executionTimes) {
            const slowTestCount = report.executionTimes.anomalies?.length || 0;
            if (slowTestCount > 0) {
                recommendations.push(
                    `Hay ${slowTestCount} pruebas con tiempos de ejecución anómalos. ` +
                    'Optimice estas pruebas para mejorar el tiempo total de ejecución.'
                );
            }
        }
        
        // Recomendaciones basadas en cobertura
        if (report.coverageDefectAnalysis && !report.coverageDefectAnalysis.error) {
            if (report.coverageDefectAnalysis.overallCoverage < 70) {
                recommendations.push(
                    `La cobertura general es baja (${report.coverageDefectAnalysis.overallCoverage.toFixed(1)}%). ` +
                    'Aumente la cobertura de pruebas, especialmente en módulos críticos.'
                );
            }
        }
        
        // Recomendación general
        recommendations.push(
            'Monitoree estas métricas regularmente para identificar tendencias ' +
            'y mejorar continuamente la calidad de las pruebas.'
        );
        
        return recommendations;
    }
}

// Datos de ejemplo para demostración
const exampleTestData = {
    testFunctions: [
        function simpleTest() { return true; },
        function complexTest() { 
            if (Math.random() > 0.5) {
                return 'A';
            } else if (Math.random() > 0.3) {
                return 'B';
            } else {
                return 'C';
            }
        },
        function veryComplexTest() {
            try {
                for (let i = 0; i < 10; i++) {
                    if (i % 2 === 0 && i < 5) {
                        console.log(i);
                    }
                }
                return 'Done';
            } catch (error) {
                throw error;
            }
        }
    ],
    
    testRuns: [
        {
            timestamp: new Date().toISOString(),
            tests: [
                { id: 'test1', name: 'Login Test', passed: true, duration: 120 },
                { id: 'test2', name: 'Payment Test', passed: false, duration: 450 },
                { id: 'test3', name: 'API Test', passed: true, duration: 80 },
                { id: 'test4', name: 'UI Test', passed: true, duration: 1200 }
            ]
        },
        {
            timestamp: new Date(Date.now() - 86400000).toISOString(),
            tests: [
                { id: 'test1', name: 'Login Test', passed: true, duration: 110 },
                { id: 'test2', name: 'Payment Test', passed: true, duration: 460 },
                { id: 'test3', name: 'API Test', passed: false, duration: 85 },
                { id: 'test4', name: 'UI Test', passed: true, duration: 1150 }
            ]
        },
        {
            timestamp: new Date(Date.now() - 172800000).toISOString(),
            tests: [
                { id: 'test1', name: 'Login Test', passed: false, duration: 130 },
                { id: 'test2', name: 'Payment Test', passed: true, duration: 440 },
                { id: 'test3', name: 'API Test', passed: true, duration: 90 },
                { id: 'test4', name: 'UI Test', passed: false, duration: 1250 }
            ]
        }
    ],
    
    coverageData: [
        { module: 'auth', percentage: 85, lines: 1000 },
        { module: 'payment', percentage: 92, lines: 1500 },
        { module: 'user', percentage: 65, lines: 800 },
        { module: 'api', percentage: 78, lines: 1200 }
    ],
    
    defectData: [
        { module: 'auth', severity: 'high', description: 'Security vulnerability' },
        { module: 'payment', severity: 'critical', description: 'Transaction failure' },
        { module: 'payment', severity: 'medium', description: 'UI issue' },
        { module: 'user', severity: 'low', description: 'Typo in message' },
        { module: 'user', severity: 'medium', description: 'Validation missing' },
        { module: 'api', severity: 'high', description: 'Rate limiting bug' }
    ]
};

// Ejecutar demostración
if (require.main === module) {
    console.log('🚀 DEMOSTRACIÓN DEL SISTEMA DE MÉTRICAS AVANZADAS');
    console.log('='.repeat(60));
    
    const metricsSystem = new AdvancedMetricsSystem();
    const report = metricsSystem.generateCompleteReport(exampleTestData);
    
    console.log('\n✅ Demostración completada');
    console.log('='.repeat(60));
    console.log('📋 El sistema calcula automáticamente:');
    console.log('   1. Complejidad ciclomática por prueba');
    console.log('   2. Detección de pruebas inestables (flaky tests)');
    console.log('   3. Análisis de tiempo de ejecución');
    console.log('   4. Relación entre cobertura y defectos');
    console.log('='.repeat(60));
}

module.exports = AdvancedMetricsSystem;