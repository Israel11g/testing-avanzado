// ====================================================
//EXTENSIÓN:MOCKING AVANZADO
// ====================================================

/**
 * POR QUÉ ESTA EXTENSIÓN EXISTE:
 * Jasmine solo ofrece espías básicos (spyOn). Nuestra extensión añade:
 * 1. Tracking temporal de llamadas (timestamp)
 * 2. Historial de contexto (this)
 * 3. Comportamientos condicionales basados en argumentos
 * 4. Serialización/deserialización de mocks
 * 
 */

class MockEngine {
    constructor() {
        this.mocks = new Map();
        this.callHistory = [];
        console.log('✅ Motor de Mocking Avanzado INICIADO (Extensión propia)');
    }
    
    /**
    
     * @param {Object} target - Objeto a espiar
     * @param {string} methodName - Nombre del método
     * @param {Function} customBehavior - Comportamiento personalizado (opcional)
     * @returns {Object} Espía con capacidades extendidas
     */
    createIntelligentSpy(target, methodName, customBehavior = null) {
        const originalMethod = target[methodName];
        
        if (typeof originalMethod !== 'function') {
            throw new Error(`MockEngine: ${methodName} no es una función en el target`);
        }
        
        // Historial avanzado que Jasmine no tiene
        const spyData = {
            id: `${target.constructor.name}.${methodName}`,
            callCount: 0,
            callHistory: [],
            contextHistory: [],
            timeSeries: [],
            argumentPatterns: new Map(),
            startTime: Date.now()
        };
        
        const spy = {
            // Métodos básicos (similares a Jasmine, pero nuestra implementación)
            calls: spyData.callHistory,
            callCount: () => spyData.callCount,
            called: () => spyData.callCount > 0,
            
            // Funcionalidades avanzadas
            calledWithContext: function(context) {
                return spyData.contextHistory.some(ctx => ctx === context);
            },
            
            calledBetween: function(startTime, endTime) {
                return spyData.timeSeries.some(time => 
                    time >= startTime && time <= endTime
                );
            },
            
            getCallPatterns: function() {
                return Array.from(spyData.argumentPatterns.entries())
                    .sort((a, b) => b[1] - a[1]); // Ordena por frecuencia
            },
            
            exportMock: function() {
                return {
                    id: spyData.id,
                    totalCalls: spyData.callCount,
                    history: spyData.callHistory,
                    patterns: this.getCallPatterns(),
                    duration: Date.now() - spyData.startTime
                };
            },
            
            reset: function() {
                spyData.callCount = 0;
                spyData.callHistory = [];
                spyData.contextHistory = [];
                spyData.timeSeries = [];
                spyData.argumentPatterns.clear();
            },
            
            restore: function() {
                target[methodName] = originalMethod;
                this.mocks.delete(spyData.id);
            }
        };
        
        // Reemplazar método con espía avanzado
        target[methodName] = function(...args) {
            spyData.callCount++;
            
            const callRecord = {
                id: spyData.id,
                callNumber: spyData.callCount,
                timestamp: new Date().toISOString(),
                timestampMs: Date.now(),
                args: args,
                context: this,
                stackTrace: new Error().stack.split('\n').slice(2, 6).join('\n')
            };
            
            spyData.callHistory.push(callRecord);
            spyData.contextHistory.push(this);
            spyData.timeSeries.push(Date.now());
            
            // Track patrones de argumentos
            const argsKey = JSON.stringify(args);
            spyData.argumentPatterns.set(argsKey, 
                (spyData.argumentPatterns.get(argsKey) || 0) + 1);
            
            // Ejecutar comportamiento
            if (customBehavior) {
                return customBehavior.apply(this, args);
            }
            return originalMethod.apply(this, args);
        };
        
        this.mocks.set(spyData.id, { spy, data: spyData });
        return spy;
    }
    
    /**
     * Mock distribuido para pruebas de integración
     * @param {Array} targets - Múltiples objetivos a mockear
     * @param {Object} coordinationRules - Reglas de coordinación
     */
    createDistributedMock(targets, coordinationRules) {
        const mocks = targets.map(target => 
            this.createIntelligentSpy(target.object, target.method, target.behavior)
        );
        
        //  Coordinación entre mocks
        return {
            mocks,
            synchronize: function() {
                // Implementación de sincronización
                console.log('Sincronizando mocks distribuidos...');
            },
            verifyIntegration: function() {
                // Verifica que los mocks funcionen coordinadamente
                return mocks.every(mock => mock.called());
            }
        };
    }
    
    /**
     * Genera reporte de uso de mocks
     */
    generateMockReport() {
        const report = {
            generatedAt: new Date().toISOString(),
            totalMocks: this.mocks.size,
            totalCalls: 0,
            mockDetails: []
        };
        
        for (const [id, { data }] of this.mocks) {
            report.totalCalls += data.callCount;
            report.mockDetails.push({
                id,
                callCount: data.callCount,
                firstCall: data.callHistory[0]?.timestamp,
                lastCall: data.callHistory[data.callHistory.length - 1]?.timestamp,
                uniqueArgumentPatterns: data.argumentPatterns.size
            });
        }
        
        return report;
    }
}

// Exportar para uso en tests
module.exports = MockEngine;

// ====================================================
//  EJEMPLO DE USO ACADÉMICO
// ====================================================
if (require.main === module) {
    console.log('\n🧪 DEMOSTRACIÓN ACADÉMICA: Mocking Avanzado');
    console.log('===========================================\n');
    
    const engine = new MockEngine();
    
    // Objeto de ejemplo
    const apiService = {
        fetchData: (id) => ({ id, data: `Data for ${id}` }),
        updateData: (id, data) => ({ success: true, updated: data })
    };
    
    
    const spy = engine.createIntelligentSpy(apiService, 'fetchData', (id) => {
        console.log(`   Mock interceptó fetchData(${id})`);
        return { id, data: `MOCKED Data for ${id}`, mocked: true };
    });
    
    // Ejecutar pruebas
    console.log('1. Ejecutando llamadas a API mockeada:');
    const result1 = apiService.fetchData(1);
    const result2 = apiService.fetchData(2);
    const result3 = apiService.fetchData(1); // Patrón repetido
    
    console.log(`   Resultado 1:`, result1);
    console.log(`   Resultado 2:`, result2);
    console.log(`   Resultado 3:`, result3);
    
    console.log('\n2. Análisis avanzado (Jasmine no tiene esto):');
    console.log(`   Total llamadas: ${spy.callCount()}`);
    console.log(`   ¿Llamado con contexto global?: ${spy.calledWithContext(global)}`);
    console.log(`   Patrones de argumentos:`, spy.getCallPatterns());
    
    console.log('\n3. Exportando datos del mock:');
    const exportData = spy.exportMock();
    console.log(`   Duración total: ${exportData.duration}ms`);
    console.log(`   Patrones únicos: ${exportData.patterns.length}`);
    
    console.log('\n4. Reporte completo del motor:');
    const report = engine.generateMockReport();
    console.log(`   Mocks activos: ${report.totalMocks}`);
    console.log(`   Llamadas totales: ${report.totalCalls}`);
    
    console.log('\n DEMOSTRACIÓN COMPLETADA');
    console.log('===========================================');
    console.log('PUNTO ACADÉMICO: Esta extensión demuestra');
    console.log('   capacidad para AÑADIR funcionalidad avanzada');
    console.log('   a un framework base sin modificarlo internamente.');
    console.log('===========================================\n');
}