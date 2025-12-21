/**
 * Contract Testing para búsqueda binaria
 * Verificación de precondiciones, postcondiciones e invariantes
 */

const binarySearch = require('./binary-search');

class BinarySearchContract {
    constructor() {
        this.preconditions = [];
        this.postconditions = [];
        this.invariants = [];
        this.violations = [];
        
        this._setupContracts();
    }
    
    _setupContracts() {
        // Precondiciones
        this.preconditions.push({
            name: 'Array debe estar ordenado',
            check: (arr) => {
                for (let i = 1; i < arr.length; i++) {
                    if (arr[i] < arr[i - 1]) {
                        return false;
                    }
                }
                return true;
            },
            error: 'Array no está ordenado ascendentemente'
        });
        
        this.preconditions.push({
            name: 'Array debe ser de números',
            check: (arr) => {
                return arr.every(item => typeof item === 'number');
            },
            error: 'Array contiene elementos no numéricos'
        });
        
        // Postcondiciones
        this.postconditions.push({
            name: 'Índice válido o -1',
            check: (arr, target, result) => {
                return result === -1 || (result >= 0 && result < arr.length);
            },
            error: 'Resultado fuera de rango válido'
        });
        
        this.postconditions.push({
            name: 'Coherencia con resultado esperado',
            check: (arr, target, result) => {
                if (result !== -1) {
                    return arr[result] === target;
                } else {
                    return !arr.includes(target);
                }
            },
            error: 'Resultado inconsistente con contenido del array'
        });
        
        this.postconditions.push({
            name: 'Idempotencia',
            check: (arr, target, result) => {
                const secondResult = binarySearch(arr, target);
                return result === secondResult;
            },
            error: 'La función no es idempotente'
        });
        
        // Invariantes
        this.invariants.push({
            name: 'Invariante de búsqueda binaria',
            check: (arr, target, left, right) => {
                // Durante la ejecución, left y right deben definir un rango válido
                return left >= 0 && 
                       right < arr.length && 
                       left <= right + 1;
            },
            error: 'Invariante de rango violado'
        });
        
        this.invariants.push({
            name: 'Elemento buscado no eliminado del rango',
            check: (arr, target, left, right, mid) => {
                // Si el elemento existe, debe permanecer en el rango [left, right]
                if (arr.includes(target)) {
                    const targetIndex = arr.indexOf(target);
                    return targetIndex >= left && targetIndex <= right;
                }
                return true;
            },
            error: 'Elemento buscado eliminado del rango de búsqueda'
        });
    }
    
    /**
     * Verifica todos los contratos para una llamada
     */
    verify(arr, target, result, executionTrace = null) {
        this.violations = [];
        
        // Verificar precondiciones
        this.preconditions.forEach(contract => {
            if (!contract.check(arr)) {
                this.violations.push({
                    type: 'PRECONDITION',
                    contract: contract.name,
                    error: contract.error,
                    context: { arr, target }
                });
            }
        });
        
        // Verificar postcondiciones
        this.postconditions.forEach(contract => {
            if (!contract.check(arr, target, result)) {
                this.violations.push({
                    type: 'POSTCONDITION',
                    contract: contract.name,
                    error: contract.error,
                    context: { arr, target, result }
                });
            }
        });
        
        // Verificar invariantes si hay traza de ejecución
        if (executionTrace) {
            executionTrace.forEach((state, index) => {
                this.invariants.forEach(contract => {
                    if (!contract.check(arr, target, ...state)) {
                        this.violations.push({
                            type: 'INVARIANT',
                            contract: contract.name,
                            error: contract.error,
                            context: { 
                                arr, 
                                target, 
                                step: index + 1,
                                state 
                            }
                        });
                    }
                });
            });
        }
        
        return {
            passed: this.violations.length === 0,
            violations: this.violations
        };
    }
    
    /**
     * Ejecuta binarySearch con verificación de contratos
     */
    binarySearchWithContracts(arr, target) {
        // Verificar precondiciones antes de ejecutar
        const preCheck = this.preconditions.every(contract => contract.check(arr));
        if (!preCheck) {
            throw new Error('Precondiciones violadas. No se puede ejecutar.');
        }
        
        // Ejecutar con trazabilidad para invariantes
        const executionTrace = [];
        let left = 0;
        let right = arr.length - 1;
        
        while (left <= right) {
            const mid = Math.floor((left + right) / 2);
            
            // Registrar estado para verificación de invariantes
            executionTrace.push([left, right, mid]);
            
            if (arr[mid] === target) {
                // Verificar todos los contratos antes de retornar
                const result = this.verify(arr, target, mid, executionTrace);
                return {
                    result: mid,
                    contracts: result,
                    executionTrace
                };
            }
            
            if (arr[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        
        // Elemento no encontrado
        const result = this.verify(arr, target, -1, executionTrace);
        return {
            result: -1,
            contracts: result,
            executionTrace
        };
    }
    
    /**
     * Genera reporte de verificación de contratos
     */
    generateReport(testCases) {
        console.log('📜 CONTRACT TESTING REPORT');
        console.log('==========================\n');
        
        let totalTests = 0;
        let passedTests = 0;
        let contractViolations = 0;
        
        testCases.forEach((testCase, index) => {
            console.log(`\nTest ${index + 1}: ${testCase.name}`);
            console.log(`  Array: [${testCase.arr.slice(0, 10).join(', ')}${testCase.arr.length > 10 ? '...' : ''}]`);
            console.log(`  Target: ${testCase.target}`);
            console.log(`  Expected: ${testCase.expected}`);
            
            try {
                const result = this.binarySearchWithContracts(testCase.arr, testCase.target);
                
                console.log(`  Result: ${result.result}`);
                
                if (result.contracts.passed) {
                    console.log(`  ✅ Contratos: TODOS CUMPLIDOS`);
                    passedTests++;
                } else {
                    console.log(`  ❌ Contratos: ${result.contracts.violations.length} VIOLACIONES`);
                    result.contracts.violations.forEach(violation => {
                        console.log(`     - ${violation.type}: ${violation.contract}`);
                        console.log(`       ${violation.error}`);
                    });
                    contractViolations++;
                }
                
                if (result.result === testCase.expected) {
                    console.log(`  ✅ Resultado: CORRECTO`);
                } else {
                    console.log(`  ❌ Resultado: INCORRECTO (esperado ${testCase.expected})`);
                }
                
            } catch (error) {
                console.log(`  💥 ERROR: ${error.message}`);
                contractViolations++;
            }
            
            totalTests++;
        });
        
        console.log('\n' + '='.repeat(40));
        console.log('📊 RESUMEN DE CONTRACT TESTING');
        console.log('='.repeat(40));
        console.log(`   Tests ejecutados: ${totalTests}`);
        console.log(`   Tests pasados: ${passedTests}`);
        console.log(`   Violaciones de contrato: ${contractViolations}`);
        console.log(`   Tasa de cumplimiento: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
        console.log('='.repeat(40));
        
        return {
            totalTests,
            passedTests,
            contractViolations,
            complianceRate: (passedTests / totalTests) * 100
        };
    }
}

// Casos de prueba
const testCases = [
    {
        name: 'Array ordenado - elemento presente',
        arr: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        target: 7,
        expected: 6
    },
    {
        name: 'Array ordenado - elemento ausente',
        arr: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        target: 11,
        expected: -1
    },
    {
        name: 'Array vacío',
        arr: [],
        target: 5,
        expected: -1
    },
    {
        name: 'Array con un elemento - presente',
        arr: [42],
        target: 42,
        expected: 0
    },
    {
        name: 'Array con un elemento - ausente',
        arr: [42],
        target: 100,
        expected: -1
    },
    {
        name: 'Array desordenado (debería violar precondición)',
        arr: [5, 3, 8, 1, 2],
        target: 3,
        expected: 1
    },
    {
        name: 'Array con elementos no numéricos',
        arr: [1, 2, '3', 4, 5],
        target: 3,
        expected: -1
    },
    {
        name: 'Array grande',
        arr: Array.from({ length: 1000 }, (_, i) => i),
        target: 499,
        expected: 499
    },
    {
        name: 'Elementos duplicados',
        arr: [1, 2, 2, 2, 3, 4, 5],
        target: 2,
        expected: 3 // Puede variar, búsqueda binaria no garantiza cuál duplicado encuentra
    }
];

// Ejecutar contract testing
if (require.main === module) {
    console.log('🔍 INICIANDO CONTRACT TESTING');
    console.log('==============================\n');
    
    const contractTester = new BinarySearchContract();
    const report = contractTester.generateReport(testCases);
    
    console.log('\n💡 LECCIONES APRENDIDAS:');
    console.log('   1. Las precondiciones son críticas para algoritmos como búsqueda binaria');
    console.log('   2. Los contratos ayudan a detectar errores de uso incorrecto');
    console.log('   3. Los invariantes ayudan a verificar la corrección durante la ejecución');
    console.log('   4. Contract testing complementa unit testing y property testing');
}

module.exports = {
    BinarySearchContract,
    testCases
};