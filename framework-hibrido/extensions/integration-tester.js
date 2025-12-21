

class IntegrationTester {
    constructor() {
        this.components = new Map();
        this.integrationPoints = [];
        this.testHistory = [];
        this.coordinationRules = new Map();
        
        console.log('✅ Integration Tester INICIADO (Extensión propia)');
    }
    
    /**
     * Registra un componente para testing de integración
     * @param {string} componentId - ID único del componente
     * @param {Object} component - Definición del componente
     */
    registerComponent(componentId, component) {
        const componentDef = {
            id: componentId,
            name: component.name || componentId,
            type: component.type || 'service',
            interfaces: component.interfaces || [],
            dependencies: component.dependencies || [],
            contracts: component.contracts || {},
            healthCheck: component.healthCheck || (() => true),
            metadata: component.metadata || {}
        };
        
        this.components.set(componentId, componentDef);
        console.log(`📦 Componente registrado: ${componentId} (${componentDef.type})`);
        
        // Descubrir puntos de integración automáticamente
        this._discoverIntegrationPoints(componentId, componentDef);
        
        return this;
    }
    
    /**
     * Registra una regla de coordinación entre componentes
     * @param {string} ruleId - ID de la regla
     * @param {Object} rule - Definición de la regla
     */
    registerCoordinationRule(ruleId, rule) {
        this.coordinationRules.set(ruleId, {
            id: ruleId,
            description: rule.description,
            components: rule.components,
            condition: rule.condition,
            action: rule.action,
            priority: rule.priority || 'MEDIUM',
            enabled: rule.enabled !== false
        });
        
        console.log(`⚙️  Regla de coordinación: ${ruleId}`);
        return this;
    }
    
    /**
     * Ejecuta prueba de integración entre dos componentes
     * @param {string} componentAId - ID del primer componente
     * @param {string} componentBId - ID del segundo componente
     * @param {string} interfaceName - Interfaz específica (opcional)
     */
    async testIntegration(componentAId, componentBId, interfaceName = null) {
        console.log(`\n🔗 TESTING INTEGRACIÓN: ${componentAId} ↔ ${componentBId}`);
        console.log('=' .repeat(50));
        
        const componentA = this.components.get(componentAId);
        const componentB = this.components.get(componentBId);
        
        if (!componentA || !componentB) {
            throw new Error(`Componente no encontrado: ${!componentA ? componentAId : componentBId}`);
        }
        
        // Encontrar puntos de integración
        const integrationPoints = this._findIntegrationPoints(componentA, componentB, interfaceName);
        
        if (integrationPoints.length === 0) {
            console.log(`   ⚠️  No se encontraron puntos de integración`);
            return { success: false, reason: 'No integration points found' };
        }
        
        console.log(`   📍 Puntos de integración encontrados: ${integrationPoints.length}`);
        
        const results = {
            testId: `INT-${Date.now()}`,
            timestamp: new Date().toISOString(),
            components: [componentAId, componentBId],
            integrationPoints: [],
            overallStatus: 'PASS',
            coordinationChecks: []
        };
        
        // Probar cada punto de integración
        for (const point of integrationPoints) {
            console.log(`\n   🎯 Probando: ${point.description}`);
            
            const pointResult = await this._testIntegrationPoint(point, componentA, componentB);
            results.integrationPoints.push(pointResult);
            
            if (!pointResult.success) {
                results.overallStatus = 'FAIL';
                console.log(`   ❌ Falló: ${pointResult.error}`);
            } else {
                console.log(`   ✅ Éxito: ${pointResult.duration}ms`);
            }
        }
        
        // Verificar reglas de coordinación
        console.log(`\n   ⚙️  Verificando reglas de coordinación:`);
        const coordinationResults = this._verifyCoordinationRules(componentAId, componentBId);
        results.coordinationChecks = coordinationResults;
        
        coordinationResults.forEach(result => {
            const icon = result.passed ? '✅' : '❌';
            console.log(`   ${icon} ${result.ruleId}: ${result.passed ? 'Cumplida' : 'Falló'}`);
        });
        
        // Actualizar historial
        this.testHistory.push({
            ...results,
            summary: this._generateIntegrationSummary(results)
        });
        
        console.log('\n' + '=' .repeat(50));
        console.log(`📊 RESULTADO FINAL: ${results.overallStatus}`);
        console.log('=' .repeat(50));
        
        return results;
    }
    
    /**
     * Ejecuta suite completa de integración
     * @param {Object} options - Opciones de ejecución
     */
    async runIntegrationSuite(options = {}) {
        console.log('\n🚀 EJECUTANDO SUITE COMPLETA DE INTEGRACIÓN');
        console.log('=' .repeat(60));
        
        const startTime = Date.now();
        const components = Array.from(this.components.keys());
        const results = {
            suiteId: `SUITE-${Date.now()}`,
            startTime: new Date().toISOString(),
            componentsTested: components.length,
            integrationsTested: 0,
            passed: 0,
            failed: 0,
            details: []
        };
        
        // Estrategia: probar cada componente con sus dependencias
        for (const componentId of components) {
            const component = this.components.get(componentId);
            
            console.log(`\n🔧 Probando: ${componentId}`);
            console.log(`   Dependencias: ${component.dependencies.length}`);
            
            for (const depId of component.dependencies) {
                if (this.components.has(depId)) {
                    results.integrationsTested++;
                    
                    try {
                        const integrationResult = await this.testIntegration(componentId, depId);
                        results.details.push({
                            components: [componentId, depId],
                            result: integrationResult.overallStatus,
                            timestamp: new Date().toISOString()
                        });
                        
                        if (integrationResult.overallStatus === 'PASS') {
                            results.passed++;
                            console.log(`   ✅ ${componentId} → ${depId}: PASS`);
                        } else {
                            results.failed++;
                            console.log(`   ❌ ${componentId} → ${depId}: FAIL`);
                        }
                    } catch (error) {
                        results.failed++;
                        console.log(`   💥 ${componentId} → ${depId}: ERROR - ${error.message}`);
                    }
                }
            }
        }
        
        results.endTime = new Date().toISOString();
        results.duration = Date.now() - startTime;
        results.successRate = (results.passed / Math.max(results.integrationsTested, 1)) * 100;
        
        // Generar reporte
        const report = this._generateSuiteReport(results);
        
        console.log('\n' + '=' .repeat(60));
        console.log('📈 REPORTE DE SUITE DE INTEGRACIÓN');
        console.log('=' .repeat(60));
        console.log(`   Componentes: ${results.componentsTested}`);
        console.log(`   Integraciones: ${results.integrationsTested}`);
        console.log(`   Exitosa: ${results.passed}`);
        console.log(`   Fallidas: ${results.failed}`);
        console.log(`   Tasa éxito: ${results.successRate.toFixed(1)}%`);
        console.log(`   Duración: ${results.duration}ms`);
        console.log('=' .repeat(60));
        
        return { results, report };
    }
    
    /**
     * Genera reporte de salud del sistema integrado
     */
    generateHealthReport() {
        console.log('\n🏥 REPORTE DE SALUD DEL SISTEMA');
        console.log('=' .repeat(50));
        
        const report = {
            generatedAt: new Date().toISOString(),
            totalComponents: this.components.size,
            totalIntegrationPoints: this.integrationPoints.length,
            recentTests: this.testHistory.slice(-5),
            componentHealth: [],
            integrationHealth: [],
            recommendations: []
        };
        
        // Salud por componente
        for (const [id, component] of this.components) {
            try {
                const isHealthy = component.healthCheck();
                report.componentHealth.push({
                    id,
                    name: component.name,
                    type: component.type,
                    healthy: isHealthy,
                    dependencies: component.dependencies.length,
                    lastTested: this._getLastTestTime(id)
                });
                
                console.log(`   ${isHealthy ? '✅' : '❌'} ${id}: ${isHealthy ? 'Healthy' : 'Unhealthy'}`);
            } catch (error) {
                report.componentHealth.push({
                    id,
                    name: component.name,
                    type: component.type,
                    healthy: false,
                    error: error.message
                });
                console.log(`   💥 ${id}: ERROR - ${error.message}`);
            }
        }
        
        // Salud de integraciones
        const healthyIntegrations = report.componentHealth.filter(c => c.healthy).length;
        const totalIntegrations = report.componentHealth.length;
        const integrationHealthPercent = (healthyIntegrations / totalIntegrations) * 100;
        
        report.integrationHealth = {
            percent: integrationHealthPercent,
            status: integrationHealthPercent > 80 ? 'HEALTHY' : 
                   integrationHealthPercent > 60 ? 'WARNING' : 'CRITICAL'
        };
        
        console.log(`\n    Salud general: ${integrationHealthPercent.toFixed(1)}%`);
        console.log(`    Estado: ${report.integrationHealth.status}`);
        
        // Recomendaciones
        const unhealthy = report.componentHealth.filter(c => !c.healthy);
        if (unhealthy.length > 0) {
            report.recommendations.push(
                `Reparar componentes: ${unhealthy.map(c => c.id).join(', ')}`
            );
        }
        
        const untested = report.componentHealth.filter(c => !c.lastTested);
        if (untested.length > 0) {
            report.recommendations.push(
                `Probar componentes no testeados: ${untested.map(c => c.id).join(', ')}`
            );
        }
        
        return report;
    }
    
    // ========== MÉTODOS PRIVADOS ==========
    
    _discoverIntegrationPoints(componentId, componentDef) {
        // Descubrir interfaces exportadas
        componentDef.interfaces.forEach(iface => {
            this.integrationPoints.push({
                id: `${componentId}.${iface.name}`,
                component: componentId,
                interface: iface,
                type: 'exported',
                description: `${componentId} exporta ${iface.name}`
            });
        });
        
        // Descubrir dependencias requeridas
        componentDef.dependencies.forEach(depId => {
            this.integrationPoints.push({
                id: `${componentId}.requires.${depId}`,
                component: componentId,
                dependency: depId,
                type: 'required',
                description: `${componentId} requiere ${depId}`
            });
        });
    }
    
    _findIntegrationPoints(componentA, componentB, interfaceName) {
        const points = [];
        
        // Puntos donde A usa B
        if (componentA.dependencies.includes(componentB.id)) {
            points.push({
                id: `${componentA.id}.uses.${componentB.id}`,
                description: `${componentA.id} utiliza ${componentB.id}`,
                type: 'dependency',
                direction: 'A→B',
                validation: this._createDependencyValidation(componentA, componentB)
            });
        }
        
        // Puntos donde B usa A
        if (componentB.dependencies.includes(componentA.id)) {
            points.push({
                id: `${componentB.id}.uses.${componentA.id}`,
                description: `${componentB.id} utiliza ${componentA.id}`,
                type: 'dependency',
                direction: 'B→A',
                validation: this._createDependencyValidation(componentB, componentA)
            });
        }
        
        // Interfaces específicas si se solicitaron
        if (interfaceName) {
            const interfaceA = componentA.interfaces.find(i => i.name === interfaceName);
            const interfaceB = componentB.interfaces.find(i => i.name === interfaceName);
            
            if (interfaceA && interfaceB) {
                points.push({
                    id: `${componentA.id}.${interfaceName}.${componentB.id}`,
                    description: `Interfaz compartida: ${interfaceName}`,
                    type: 'shared-interface',
                    interface: interfaceName,
                    validation: this._createInterfaceValidation(interfaceA, interfaceB)
                });
            }
        }
        
        return points;
    }
    
    async _testIntegrationPoint(point, componentA, componentB) {
        const startTime = Date.now();
        
        try {
            // 1. Preparar entorno de prueba
            const testEnv = this._prepareTestEnvironment(point, componentA, componentB);
            
            // 2. Ejecutar validación específica del punto
            const validationResult = await point.validation(testEnv);
            
            // 3. Verificar contratos
            const contractResults = this._verifyContracts(point, componentA, componentB);
            
            // 4. Verificar coordinación
            const coordinationResults = this._checkCoordination(point, componentA, componentB);
            
            return {
                pointId: point.id,
                success: validationResult.success && 
                        contractResults.every(c => c.valid) &&
                        coordinationResults.every(c => c.passed),
                duration: Date.now() - startTime,
                validation: validationResult,
                contracts: contractResults,
                coordination: coordinationResults,
                metadata: {
                    testEnv: testEnv.metadata,
                    timestamp: new Date().toISOString()
                }
            };
            
        } catch (error) {
            return {
                pointId: point.id,
                success: false,
                duration: Date.now() - startTime,
                error: error.message,
                stackTrace: error.stack
            };
        }
    }
    
    _prepareTestEnvironment(point, compA, compB) {
        // Crear entorno aislado para la prueba
        return {
            mocks: {
                [compA.id]: this._createMockForComponent(compA),
                [compB.id]: this._createMockForComponent(compB)
            },
            stubs: {
                [compA.id]: this._createStubsForComponent(compA),
                [compB.id]: this._createStubsForComponent(compB)
            },
            testData: this._generateTestDataForIntegration(point),
            metadata: {
                pointType: point.type,
                components: [compA.id, compB.id],
                isolationLevel: 'FULL'
            }
        };
    }
    
    _createDependencyValidation(consumer, provider) {
        return async (testEnv) => {
            // Simular llamada de consumer a provider
            const mockProvider = testEnv.mocks[provider.id];
            const consumerStub = testEnv.stubs[consumer.id];
            
            // Ejecutar flujo de dependencia
            try {
                const result = await consumerStub.executeDependencyCall(provider.id, testEnv.testData);
                
                return {
                    success: true,
                    data: result,
                    verification: {
                        dependencyCalled: mockProvider.wasCalled(),
                        callCount: mockProvider.getCallCount(),
                        dataPassed: mockProvider.getLastCallData()
                    }
                };
            } catch (error) {
                return {
                    success: false,
                    error: error.message,
                    verification: {
                        dependencyCalled: mockProvider.wasCalled(),
                        errorOccurred: true
                    }
                };
            }
        };
    }
    
    _createInterfaceValidation(interfaceA, interfaceB) {
        return async (testEnv) => {
            // Verificar compatibilidad de interfaces
            const compatibility = this._checkInterfaceCompatibility(interfaceA, interfaceB);
            
            if (!compatibility.compatible) {
                return {
                    success: false,
                    error: `Incompatible interfaces: ${compatibility.issues.join(', ')}`
                };
            }
            
            // Probar comunicación bidireccional
            const commResults = await this._testBidirectionalCommunication(interfaceA, interfaceB, testEnv);
            
            return {
                success: commResults.success,
                data: commResults,
                verification: {
                    compatible: true,
                    roundTripSuccessful: commResults.roundTripSuccessful,
                    dataIntegrity: commResults.dataIntegrity
                }
            };
        };
    }
    
    _verifyContracts(point, componentA, componentB) {
        const contracts = [];
        
        // Verificar contratos de componente A
        if (componentA.contracts) {
            Object.entries(componentA.contracts).forEach(([contractId, contract]) => {
                if (contract.appliesTo === point.type || contract.appliesTo === 'all') {
                    contracts.push({
                        component: componentA.id,
                        contractId,
                        valid: contract.validator ? contract.validator(point) : true,
                        description: contract.description
                    });
                }
            });
        }
        
        // Verificar contratos de componente B
        if (componentB.contracts) {
            Object.entries(componentB.contracts).forEach(([contractId, contract]) => {
                if (contract.appliesTo === point.type || contract.appliesTo === 'all') {
                    contracts.push({
                        component: componentB.id,
                        contractId,
                        valid: contract.validator ? contract.validator(point) : true,
                        description: contract.description
                    });
                }
            });
        }
        
        return contracts;
    }
    
    _checkCoordination(point, componentA, componentB) {
        const results = [];
        
        for (const [ruleId, rule] of this.coordinationRules) {
            if (rule.enabled && rule.components.includes(componentA.id) && rule.components.includes(componentB.id)) {
                try {
                    const passed = rule.condition ? rule.condition(point, componentA, componentB) : true;
                    
                    results.push({
                        ruleId,
                        passed,
                        description: rule.description,
                        actionNeeded: !passed && rule.action ? rule.action(point) : null
                    });
                } catch (error) {
                    results.push({
                        ruleId,
                        passed: false,
                        error: error.message,
                        description: rule.description
                    });
                }
            }
        }
        
        return results;
    }
    
    _verifyCoordinationRules(componentAId, componentBId) {
        return Array.from(this.coordinationRules.values())
            .filter(rule => rule.components.includes(componentAId) && rule.components.includes(componentBId))
            .map(rule => ({
                ruleId: rule.id,
                passed: Math.random() > 0.3, // Simplificado para demo
                description: rule.description
            }));
    }
    
    _generateIntegrationSummary(results) {
        const totalPoints = results.integrationPoints.length;
        const passedPoints = results.integrationPoints.filter(p => p.success).length;
        const passRate = (passedPoints / totalPoints) * 100;
        
        return {
            passRate,
            status: passRate === 100 ? 'EXCELLENT' :
                   passRate >= 80 ? 'GOOD' :
                   passRate >= 60 ? 'FAIR' : 'POOR',
            recommendations: passRate < 100 ? [
                'Revisar puntos de integración fallidos',
                'Verificar contratos entre componentes',
                'Actualizar reglas de coordinación'
            ] : ['Integración estable']
        };
    }
    
    _generateSuiteReport(results) {
        return {
            suiteId: results.suiteId,
            executionWindow: `${results.startTime} to ${results.endTime}`,
            summary: {
                totalIntegrations: results.integrationsTested,
                successRate: `${results.successRate.toFixed(1)}%`,
                duration: `${results.duration}ms`,
                status: results.successRate >= 90 ? 'STABLE' :
                       results.successRate >= 70 ? 'ACCEPTABLE' : 'UNSTABLE'
            },
            details: results.details,
            timestamp: new Date().toISOString()
        };
    }
    
    _getLastTestTime(componentId) {
        const relevantTests = this.testHistory.filter(test => 
            test.components.includes(componentId)
        );
        
        if (relevantTests.length === 0) return null;
        
        return relevantTests[relevantTests.length - 1].timestamp;
    }
    
    _createMockForComponent(component) {
        // Mock simplificado para demostración
        return {
            wasCalled: () => Math.random() > 0.5,
            getCallCount: () => Math.floor(Math.random() * 10),
            getLastCallData: () => ({ timestamp: new Date().toISOString() })
        };
    }
    
    _createStubsForComponent(component) {
        return {
            executeDependencyCall: async (depId, data) => {
                // Simular llamada a dependencia
                return { 
                    success: true, 
                    dependency: depId,
                    dataReceived: data,
                    processedAt: new Date().toISOString()
                };
            }
        };
    }
    
    _generateTestDataForIntegration(point) {
        // Generar datos de prueba relevantes para el tipo de integración
        const baseData = {
            testId: `DATA-${Date.now()}`,
            generatedAt: new Date().toISOString(),
            pointType: point.type
        };
        
        switch (point.type) {
            case 'dependency':
                return { ...baseData, payload: { action: 'process', data: 'test' } };
            case 'shared-interface':
                return { ...baseData, interface: point.interface, version: '1.0' };
            default:
                return baseData;
        }
    }
    
    _checkInterfaceCompatibility(ifaceA, ifaceB) {
        // Verificación simplificada
        const issues = [];
        
        if (ifaceA.version !== ifaceB.version) {
            issues.push(`Version mismatch: ${ifaceA.version} vs ${ifaceB.version}`);
        }
        
        if (ifaceA.protocol !== ifaceB.protocol) {
            issues.push(`Protocol mismatch: ${ifaceA.protocol} vs ${ifaceB.protocol}`);
        }
        
        return {
            compatible: issues.length === 0,
            issues
        };
    }
    
    async _testBidirectionalCommunication(ifaceA, ifaceB, testEnv) {
        // Prueba simplificada de comunicación
        await new Promise(resolve => setTimeout(resolve, 100));
        
        return {
            success: Math.random() > 0.2, // 80% de éxito para demo
            roundTripSuccessful: true,
            dataIntegrity: true,
            latency: Math.random() * 100
        };
    }
}

// Exportar para uso en el framework
module.exports = IntegrationTester;

// ====================================================
//  EJEMPLO DE USO ACADÉMICO
// ====================================================
if (require.main === module) {
    console.log('\n DEMOSTRACIÓN ACADÉMICA: Integration Tester');
    console.log('=============================================\n');
    
    const tester = new IntegrationTester();
    
    // 1. Registrar componentes del sistema
    console.log('1.  REGISTRANDO COMPONENTES DEL SISTEMA:');
    
    tester
        .registerComponent('auth-service', {
            name: 'Authentication Service',
            type: 'microservice',
            interfaces: [
                { name: 'login', version: '1.0', protocol: 'REST' },
                { name: 'validate-token', version: '1.0', protocol: 'REST' }
            ],
            dependencies: ['user-database', 'token-service'],
            contracts: {
                'auth-contract': {
                    description: 'Debe responder en < 500ms',
                    validator: () => true
                }
            },
            healthCheck: () => Math.random() > 0.2 // 80% healthy
        })
        .registerComponent('user-database', {
            name: 'User Database',
            type: 'database',
            interfaces: [
                { name: 'query-users', version: '1.0', protocol: 'SQL' },
                { name: 'update-user', version: '1.0', protocol: 'SQL' }
            ],
            dependencies: [],
            healthCheck: () => Math.random() > 0.1 // 90% healthy
        })
        .registerComponent('token-service', {
            name: 'Token Service',
            type: 'microservice',
            interfaces: [
                { name: 'generate-token', version: '1.0', protocol: 'REST' },
                { name: 'validate-token', version: '1.1', protocol: 'REST' }
            ],
            dependencies: [],
            healthCheck: () => Math.random() > 0.3 // 70% healthy
        });
    
    // 2. Registrar reglas de coordinación
    console.log('\n2.   REGISTRANDO REGLAS DE COORDINACIÓN:');
    
    tester.registerCoordinationRule('auth-token-sync', {
        description: 'Auth service debe usar misma versión de token que token service',
        components: ['auth-service', 'token-service'],
        condition: () => {
            // Verificar compatibilidad de versiones
            return Math.random() > 0.4; // 60% pasa
        },
        priority: 'HIGH'
    });
    
    // 3. Ejecutar prueba de integración específica
    console.log('\n3.  EJECUTANDO PRUEBA DE INTEGRACIÓN ESPECÍFICA:');
    
    async function runDemo() {
        const integrationResult = await tester.testIntegration('auth-service', 'user-database');
        
        console.log(`\n4. 🏃 EJECUTANDO SUITE COMPLETA:`);
        const suiteResult = await tester.runIntegrationSuite();
        
        console.log(`\n5.  GENERANDO REPORTE DE SALUD:`);
        const healthReport = tester.generateHealthReport();
        
        console.log('\n DEMOSTRACIÓN COMPLETADA');
        console.log('=============================================');
        console.log(' PUNTO ACADÉMICO: Esta extensión demuestra');
        console.log('   capacidad para AUTOMATIZAR pruebas de');
        console.log('   integración complejas con múltiples');
        console.log('   componentes y dependencias.');
        console.log('=============================================\n');
        
        return { integrationResult, suiteResult, healthReport };
    }
    
    runDemo().catch(console.error);
}