
class MetricsDashboard {
    constructor() {
        this.charts = {};
        this.data = null;
        this.initialized = false;
        
        // Inicializar cuando el DOM esté listo
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initialize());
        } else {
            this.initialize();
        }
    }
    
    async initialize() {
        console.log('📊 Inicializando Dashboard de Métricas...');
        
        // Configurar botón de actualización
        document.getElementById('refresh-btn').addEventListener('click', () => this.loadData());
        
        // Cargar datos iniciales
        await this.loadData();
        
        // Configurar actualización automática cada 5 minutos
        setInterval(() => this.loadData(), 5 * 60 * 1000);
        
        this.initialized = true;
        console.log('✅ Dashboard inicializado');
    }
    
    async loadData() {
        try {
            this.showLoadingState();
            
            // En un sistema real, aquí se haría una llamada a una API
            // Por ahora, usamos datos de ejemplo
            this.data = await this.fetchMockData();
            
            // Actualizar la interfaz
            this.updateSummaryCards();
            this.updateCharts();
            this.updateTables();
            this.updateInsights();
            
            // Actualizar timestamp
            this.updateLastUpdateTime();
            
        } catch (error) {
            console.error('Error cargando datos:', error);
            this.showErrorState(error);
        }
    }
    
    async fetchMockData() {
        // Simular delay de red
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Generar datos de ejemplo realistas
        return {
            cyclomaticComplexity: {
                average: 8.7,
                max: 24,
                min: 1,
                distribution: {
                    'Simple (1-5)': 42,
                    'Moderada (6-10)': 35,
                    'Compleja (11-20)': 18,
                    'Muy Compleja (21+)': 5
                },
                details: [
                    { functionName: 'testLogin', value: 3, category: 'Simple' },
                    { functionName: 'testPaymentFlow', value: 15, category: 'Compleja' },
                    { functionName: 'testAPIIntegration', value: 22, category: 'Muy Compleja' },
                    { functionName: 'testValidation', value: 7, category: 'Moderada' }
                ]
            },
            
            flakyTests: {
                totalTests: 156,
                flakyTests: 12,
                flakinessRate: '7.7%',
                details: [
                    {
                        id: 'test-001',
                        name: 'testExternalAPI',
                        flakinessScore: '0.42',
                        passRate: '58%',
                        failRate: '42%',
                        totalRuns: 24,
                        avgDuration: '345ms',
                        durationVariance: '125.3',
                        confidence: { lower: '0.36', upper: '0.48', width: '0.12' }
                    },
                    {
                        id: 'test-002',
                        name: 'testDatabaseConnection',
                        flakinessScore: '0.38',
                        passRate: '62%',
                        failRate: '38%',
                        totalRuns: 18,
                        avgDuration: '210ms',
                        durationVariance: '89.7',
                        confidence: { lower: '0.32', upper: '0.44', width: '0.12' }
                    },
                    {
                        id: 'test-003',
                        name: 'testFileUpload',
                        flakinessScore: '0.35',
                        passRate: '65%',
                        failRate: '35%',
                        totalRuns: 32,
                        avgDuration: '890ms',
                        durationVariance: '310.2',
                        confidence: { lower: '0.28', upper: '0.42', width: '0.14' }
                    },
                    {
                        id: 'test-004',
                        name: 'testEmailService',
                        flakinessScore: '0.31',
                        passRate: '69%',
                        failRate: '31%',
                        totalRuns: 16,
                        avgDuration: '120ms',
                        durationVariance: '45.6',
                        confidence: { lower: '0.25', upper: '0.37', width: '0.12' }
                    }
                ]
            },
            
            executionTimes: {
                totalDuration: 45600,
                fastestTest: { name: 'testValidation', duration: 15 },
                slowestTest: { name: 'testPerformance', duration: 2450 },
                averageDuration: 285,
                percentiles: {
                    p10: 45,
                    p25: 89,
                    p50: 165,
                    p75: 420,
                    p90: 890,
                    p95: 1250,
                    p99: 2100
                },
                trends: [
                    { run: 1, totalDuration: 45000, avgDuration: 281, timestamp: '2025-01-10T10:00:00Z' },
                    { run: 2, totalDuration: 44500, avgDuration: 278, timestamp: '2025-01-10T14:00:00Z' },
                    { run: 3, totalDuration: 46200, avgDuration: 289, timestamp: '2025-01-11T10:00:00Z' },
                    { run: 4, totalDuration: 46700, avgDuration: 292, timestamp: '2025-01-11T14:00:00Z' },
                    { run: 5, totalDuration: 45300, avgDuration: 283, timestamp: '2025-01-12T10:00:00Z' },
                    { run: 6, totalDuration: 45900, avgDuration: 287, timestamp: '2025-01-12T14:00:00Z' }
                ],
                totalTestExecutions: 160,
                testCount: 156,
                anomalies: [
                    { testName: 'testPerformance', duration: 3100, average: 2450, deviation: '2.65', run: 3 },
                    { testName: 'testFileUpload', duration: 1500, average: 890, deviation: '3.12', run: 4 }
                ],
                recommendations: [
                    'Optimizar testPerformance (2.4s promedio)',
                    'Revisar testFileUpload por anomalías de tiempo'
                ]
            },
            
            coverageDefectAnalysis: {
                modules: [
                    { module: 'auth', coverage: 85, lines: 1000, defects: 1, defectDensity: 1.0 },
                    { module: 'payment', coverage: 92, lines: 1500, defects: 3, defectDensity: 2.0 },
                    { module: 'user', coverage: 65, lines: 800, defects: 2, defectDensity: 2.5 },
                    { module: 'api', coverage: 78, lines: 1200, defects: 1, defectDensity: 0.83 },
                    { module: 'reports', coverage: 88, lines: 900, defects: 0, defectDensity: 0 },
                    { module: 'admin', coverage: 70, lines: 600, defects: 2, defectDensity: 3.33 }
                ],
                overallCoverage: 79.7,
                overallDefectDensity: 1.61,
                correlation: -0.45,
                insights: [
                    'Módulo "admin" tiene baja cobertura (70%) y alta densidad de defectos (3.33)',
                    'Correlación negativa moderada: Mayor cobertura tiende a menor densidad de defectos',
                    'Módulo "reports" tiene buena cobertura (88%) y 0 defectos - buen ejemplo a seguir'
                ]
            },
            
            recommendations: [
                'Reducir complejidad de 5 pruebas "Muy Complejas"',
                'Investigar y corregir 12 pruebas inestables',
                'Optimizar tiempos de ejecución de pruebas lentas',
                'Aumentar cobertura en módulos con alta densidad de defectos'
            ]
        };
    }
    
    updateSummaryCards() {
        if (!this.data) return;
        
        const d = this.data;
        
        // Card 1: Complejidad ciclomática
        document.getElementById('avg-complexity').textContent = d.cyclomaticComplexity.average.toFixed(1);
        document.getElementById('complexity-distribution').innerHTML = `
            <div>Simple: ${d.cyclomaticComplexity.distribution['Simple (1-5)']}</div>
            <div>Compleja+: ${d.cyclomaticComplexity.distribution['Muy Compleja (21+)']}</div>
        `;
        
        // Card 2: Pruebas inestables
        document.getElementById('flaky-count').textContent = d.flakyTests.flakyTests;
        document.getElementById('flaky-rate').textContent = `Tasa: ${d.flakyTests.flakinessRate}`;
        
        // Card 3: Tiempo de ejecución
        document.getElementById('avg-duration').textContent = d.executionTimes.averageDuration.toFixed(0);
        document.getElementById('slowest-test').innerHTML = `
            <div>Más lento: ${d.executionTimes.slowestTest.name}</div>
            <div>${d.executionTimes.slowestTest.duration}ms</div>
        `;
        
        // Card 4: Cobertura vs defectos
        document.getElementById('coverage-rate').textContent = d.coverageDefectAnalysis.overallCoverage.toFixed(1) + '%';
        document.getElementById('defect-density').innerHTML = `
            <div>Densidad: ${d.coverageDefectAnalysis.overallDefectDensity.toFixed(2)}</div>
            <div>Correlación: ${d.coverageDefectAnalysis.correlation.toFixed(2)}</div>
        `;
    }
    
    updateCharts() {
        if (!this.data) return;
        
        this.updateComplexityChart();
        this.updateExecutionTrendChart();
        this.updateCoverageDefectChart();
        this.updateModuleMetricsChart();
    }
    
    updateComplexityChart() {
        const ctx = document.getElementById('complexity-chart').getContext('2d');
        
        // Destruir chart anterior si existe
        if (this.charts.complexity) {
            this.charts.complexity.destroy();
        }
        
        const data = this.data.cyclomaticComplexity.distribution;
        
        this.charts.complexity = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(data),
                datasets: [{
                    data: Object.values(data),
                    backgroundColor: [
                        '#2ecc71', // Simple - verde
                        '#3498db', // Moderada - azul
                        '#f39c12', // Compleja - naranja
                        '#e74c3c'  // Muy compleja - rojo
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${value} pruebas (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }
    
    updateExecutionTrendChart() {
        const ctx = document.getElementById('execution-trend-chart').getContext('2d');
        
        if (this.charts.executionTrend) {
            this.charts.executionTrend.destroy();
        }
        
        const trends = this.data.executionTimes.trends;
        
        this.charts.executionTrend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: trends.map(t => `Ejecución ${t.run}`),
                datasets: [
                    {
                        label: 'Duración Total (s)',
                        data: trends.map(t => t.totalDuration / 1000),
                        borderColor: '#3498db',
                        backgroundColor: 'rgba(52, 152, 219, 0.1)',
                        fill: true,
                        tension: 0.4,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Promedio por Test (ms)',
                        data: trends.map(t => t.avgDuration),
                        borderColor: '#2ecc71',
                        backgroundColor: 'rgba(46, 204, 113, 0.1)',
                        fill: true,
                        tension: 0.4,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                scales: {
                    x: {
                        grid: {
                            display: true,
                            color: 'rgba(0,0,0,0.05)'
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Duración Total (s)'
                        },
                        grid: {
                            color: 'rgba(0,0,0,0.05)'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Promedio por Test (ms)'
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.datasetIndex === 0) {
                                    label += context.parsed.y.toFixed(2) + 's';
                                } else {
                                    label += context.parsed.y.toFixed(0) + 'ms';
                                }
                                return label;
                            }
                        }
                    }
                }
            }
        });
    }
    
    updateCoverageDefectChart() {
        const ctx = document.getElementById('coverage-defect-chart').getContext('2d');
        
        if (this.charts.coverageDefect) {
            this.charts.coverageDefect.destroy();
        }
        
        const modules = this.data.coverageDefectAnalysis.modules;
        
        this.charts.coverageDefect = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Módulos',
                    data: modules.map(m => ({
                        x: m.coverage,
                        y: m.defectDensity,
                        module: m.module
                    })),
                    backgroundColor: modules.map(m => {
                        // Color basado en relación cobertura/defectos
                        const ratio = m.coverage / (m.defectDensity + 1);
                        if (ratio > 60) return '#2ecc71'; // Bueno - verde
                        if (ratio > 30) return '#f39c12'; // Regular - naranja
                        return '#e74c3c'; // Malo - rojo
                    }),
                    pointRadius: 8,
                    pointHoverRadius: 12
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Cobertura (%)'
                        },
                        min: 50,
                        max: 100
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Densidad de Defectos (por 1000 líneas)'
                        },
                        beginAtZero: true
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const point = context.raw;
                                return [
                                    `Módulo: ${point.module}`,
                                    `Cobertura: ${point.x}%`,
                                    `Densidad de defectos: ${point.y.toFixed(2)}`
                                ];
                            }
                        }
                    },
                    legend: {
                        display: false
                    }
                }
            }
        });
    }
    
    updateModuleMetricsChart() {
        const ctx = document.getElementById('module-metrics-chart').getContext('2d');
        
        if (this.charts.moduleMetrics) {
            this.charts.moduleMetrics.destroy();
        }
        
        const modules = this.data.coverageDefectAnalysis.modules.slice(0, 6); // Tomar primeros 6
        
        this.charts.moduleMetrics = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: modules.map(m => m.module),
                datasets: [
                    {
                        label: 'Cobertura (%)',
                        data: modules.map(m => m.coverage),
                        backgroundColor: 'rgba(52, 152, 219, 0.7)',
                        borderColor: '#3498db',
                        borderWidth: 1,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Defectos',
                        data: modules.map(m => m.defects),
                        backgroundColor: 'rgba(231, 76, 60, 0.7)',
                        borderColor: '#e74c3c',
                        borderWidth: 1,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    x: {
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Cobertura (%)'
                        },
                        min: 0,
                        max: 100,
                        grid: {
                            color: 'rgba(0,0,0,0.05)'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Defectos'
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            afterLabel: function(context) {
                                const module = modules[context.dataIndex];
                                return [
                                    `Líneas: ${module.lines}`,
                                    `Densidad: ${module.defectDensity.toFixed(2)}/1000 líneas`
                                ];
                            }
                        }
                    }
                }
            }
        });
    }
    
    updateTables() {
        if (!this.data) return;
        
        // Tabla de pruebas inestables
        const tbody = document.getElementById('flaky-tests-body');
        tbody.innerHTML = '';
        
        this.data.flakyTests.details.forEach(test => {
            const row = document.createElement('tr');
            
            // Determinar color basado en score de inestabilidad
            let statusClass = '';
            let statusText = '';
            const score = parseFloat(test.flakinessScore);
            
            if (score > 0.4) {
                statusClass = 'status-critical';
                statusText = 'Crítico';
            } else if (score > 0.3) {
                statusClass = 'status-warning';
                statusText = 'Alto';
            } else {
                statusClass = 'status-good';
                statusText = 'Moderado';
            }
            
            row.innerHTML = `
                <td>
                    <span class="status-indicator ${statusClass}"></span>
                    ${test.name}
                </td>
                <td>${test.passRate}</td>
                <td>${test.failRate}</td>
                <td>
                    <div>${test.flakinessScore}</div>
                    <small class="priority ${statusText.toLowerCase()}">${statusText}</small>
                </td>
                <td>${test.avgDuration}</td>
                <td>${test.confidence.lower}-${test.confidence.upper}</td>
            `;
            
            tbody.appendChild(row);
        });
    }
    
    updateInsights() {
        if (!this.data) return;
        
        const container = document.getElementById('insights-list');
        container.innerHTML = '';
        
        // Insights de complejidad
        if (this.data.cyclomaticComplexity.distribution['Muy Compleja (21+)'] > 0) {
            this.addInsight(
                'Complejidad Alarmante',
                `Hay ${this.data.cyclomaticComplexity.distribution['Muy Compleja (21+)']} pruebas con complejidad ciclomática muy alta (>21). Considere refactorizar.`,
                'high',
                'critical'
            );
        }
        
        // Insights de pruebas inestables
        if (this.data.flakyTests.flakyTests > 10) {
            this.addInsight(
                'Alta Inestabilidad',
                `${this.data.flakyTests.flakyTests} pruebas son inestables (${this.data.flakyTests.flakinessRate} tasa). Esto afecta la confiabilidad del testing.`,
                'high',
                'warning'
            );
        }
        
        // Insights de tiempo
        if (this.data.executionTimes.slowestTest.duration > 2000) {
            this.addInsight(
                'Pruebas Lentas',
                `La prueba más lenta (${this.data.executionTimes.slowestTest.name}) toma ${this.data.executionTimes.slowestTest.duration}ms. Considere optimizar o dividir.`,
                'medium',
                'warning'
            );
        }
        
        // Insights de cobertura
        const lowCoverageModules = this.data.coverageDefectAnalysis.modules
            .filter(m => m.coverage < 70 && m.defectDensity > 2);
            
        if (lowCoverageModules.length > 0) {
            this.addInsight(
                'Módulos de Alto Riesgo',
                `${lowCoverageModules.length} módulos tienen baja cobertura (<70%) y alta densidad de defectos (>2). Priorice aumentar cobertura aquí.`,
                'high',
                'critical'
            );
        }
        
        // Insight de correlación
        if (Math.abs(this.data.coverageDefectAnalysis.correlation) > 0.5) {
            const direction = this.data.coverageDefectAnalysis.correlation > 0 ? 'positiva' : 'negativa';
            this.addInsight(
                'Correlación Significativa',
                `Correlación ${direction} fuerte entre cobertura y defectos (${this.data.coverageDefectAnalysis.correlation.toFixed(2)}).`,
                'medium',
                this.data.coverageDefectAnalysis.correlation < 0 ? 'success' : 'warning'
            );
        }
        
        // Insight positivo
        const goodModules = this.data.coverageDefectAnalysis.modules
            .filter(m => m.coverage > 85 && m.defectDensity < 1);
            
        if (goodModules.length > 0) {
            this.addInsight(
                'Módulos Ejemplares',
                `${goodModules.length} módulos tienen excelente cobertura (>85%) y baja densidad de defectos (<1). Son buenos ejemplos a seguir.`,
                'low',
                'success'
            );
        }
    }
    
    addInsight(title, content, priority, type) {
        const container = document.getElementById('insights-list');
        
        const insightDiv = document.createElement('div');
        insightDiv.className = `insight-item ${type}`;
        
        insightDiv.innerHTML = `
            <div class="insight-header">
                <div class="insight-title">${title}</div>
                <span class="insight-priority ${priority}">${priority === 'high' ? 'Alta' : priority === 'medium' ? 'Media' : 'Baja'}</span>
            </div>
            <div class="insight-content">${content}</div>
        `;
        
        container.appendChild(insightDiv);
    }
    
    updateLastUpdateTime() {
        const now = new Date();
        const formatted = now.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        document.getElementById('last-update').textContent = 
            `Última actualización: ${formatted}`;
    }
    
    showLoadingState() {
        // Mostrar estados de carga
        const elements = [
            'avg-complexity',
            'flaky-count',
            'avg-duration',
            'coverage-rate'
        ];
        
        elements.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.innerHTML = '<span class="loading"></span>';
            }
        });
        
        document.getElementById('last-update').textContent = 
            'Actualizando datos...';
    }
    
    showErrorState(error) {
        // Mostrar estado de error
        document.getElementById('last-update').textContent = 
            `Error: ${error.message}`;
            
        // Mostrar mensaje de error en insights
        const container = document.getElementById('insights-list');
        container.innerHTML = `
            <div class="insight-item critical">
                <div class="insight-header">
                    <div class="insight-title">Error Cargando Datos</div>
                    <span class="insight-priority high">Alta</span>
                </div>
                <div class="insight-content">
                    No se pudieron cargar los datos del sistema de métricas.
                    Error: ${error.message}
                </div>
            </div>
        `;
    }
}

// Inicializar dashboard cuando la página cargue
window.addEventListener('DOMContentLoaded', () => {
    window.metricsDashboard = new MetricsDashboard();
});

// Exportar para pruebas
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MetricsDashboard;
}