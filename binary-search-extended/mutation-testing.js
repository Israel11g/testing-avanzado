/**
 * Mutation Testing para búsqueda binaria
 * Simulamos mutaciones comunes y verificamos si los tests las detectan
 */

const binarySearch = require('./binary-search');

// Tests unitarios para búsqueda binaria
function runTests() {
    const tests = [
        {
            name: 'Array vacío',
            arr: [],
            target: 5,
            expected: -1
        },
        {
            name: 'Elemento presente en medio',
            arr: [1, 3, 5, 7, 9],
            target: 5,
            expected: 2
        },
        {
            name: 'Elemento al inicio',
            arr: [1, 3, 5, 7, 9],
            target: 1,
            expected: 0
        },
        {
            name: 'Elemento al final',
            arr: [1, 3, 5, 7, 9],
            target: 9,
            expected: 4
        },
        {
            name: 'Elemento no presente',
            arr: [1, 3, 5, 7, 9],
            target: 4,
            expected: -1
        },
        {
            name: 'Array grande',
            arr: Array.from({ length: 1000 }, (_, i) => i * 2), // Pares 0-1998
            target: 1000,
            expected: 500
        }
    ];
    
    let passed = 0;
    let failed = 0;
    
    tests.forEach(test => {
        const result = binarySearch(test.arr, test.target);
        if (result === test.expected) {
            console.log(`✅ ${test.name}: ${result} === ${test.expected}`);
            passed++;
        } else {
            console.log(`❌ ${test.name}: ${result} !== ${test.expected}`);
            failed++;
        }
    });
    
    return { passed, failed, total: tests.length };
}

// Versiones mutadas del algoritmo
const mutations = {
    // Mutación 1: Error en condición del while
    binarySearchWrongWhile: function(arr, target) {
        let left = 0;
        let right = arr.length - 1;
        
        while (left < right) { // ERROR: Debería ser <=
            const mid = Math.floor((left + right) / 2);
            
            if (arr[mid] === target) {
                return mid;
            }
            
            if (arr[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        
        return -1;
    },
    
    // Mutación 2: Error en cálculo del mid
binarySearchWrongMid: function(arr, target) {
    let left = 0;
    let right = arr.length - 1;
    let iterations = 0;
    const maxIterations = arr.length + 1;

    while (left <= right) {
        if (++iterations > maxIterations) {
            return Symbol.for('NON_TERMINATING');
        }

        const mid = Math.floor((left + right) / 3);

        if (arr[mid] === target) {
            return mid;
        }

        if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return -1;
},
    // Mutación 3: Error en actualización de left
    binarySearchWrongLeft: function(arr, target) {
        let left = 0;
        let right = arr.length - 1;
        
        while (left <= right) {
            const mid = Math.floor((left + right) / 2);
            
            if (arr[mid] === target) {
                return mid;
            }
            
            if (arr[mid] < target) {
                left = mid + 2; // ERROR: Debería ser +1
            } else {
                right = mid - 1;
            }
        }
        
        return -1;
    },
    
    // Mutación 4: Error en retorno de -1
    binarySearchWrongReturn: function(arr, target) {
        let left = 0;
        let right = arr.length - 1;
        
        while (left <= right) {
            const mid = Math.floor((left + right) / 2);
            
            if (arr[mid] === target) {
                return mid;
            }
            
            if (arr[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        
        return 0; // ERROR: Debería ser -1
    },
    
    // Mutación 5: Array no ordenado (simulación)
    binarySearchUnsorted: function(arr, target) {
        // Esta mutación asume que el array está ordenado,
        // pero no lo verifica
        let left = 0;
        let right = arr.length - 1;
        
        while (left <= right) {
            const mid = Math.floor((left + right) / 2);
            
            if (arr[mid] === target) {
                return mid;
            }
            
            if (arr[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        
        return -1;
    }
};

// Testear cada mutación
function testMutations() {
    console.log('\n🧬 EJECUTANDO MUTATION TESTING');
    console.log('===============================\n');
    
    const testCases = [
        { arr: [], target: 5, expected: -1 },
        { arr: [1, 3, 5, 7, 9], target: 5, expected: 2 },
        { arr: [1, 3, 5, 7, 9], target: 2, expected: -1 },
        { arr: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], target: 7, expected: 6 },
        { arr: [1, 2, 3, 4, 5], target: 6, expected: -1 }
    ];
    
    let mutationScore = 0;
    const totalMutations = Object.keys(mutations).length;
    
    Object.entries(mutations).forEach(([name, mutFn]) => {
        console.log(`\n🔬 Probando mutación: ${name}`);
        
        let killed = false;
        testCases.forEach((testCase, i) => {
            const result = mutFn(testCase.arr, testCase.target);
            const originalResult = binarySearch(testCase.arr, testCase.target);
            
            if (result !== originalResult) {
                console.log(`   ✅ Mutación DETECTADA por test ${i + 1}:`);
                console.log(`      Resultado mutado: ${result}`);
                console.log(`      Resultado original: ${originalResult}`);
                killed = true;
            }
        });
        
        if (killed) {
            mutationScore++;
            console.log(`   🎯 MUTACIÓN ELIMINADA`);
        } else {
            console.log(`   ⚠️  Mutación SOBREVIVIÓ a todos los tests`);
            console.log(`   💡 Recomendación: Añadir más tests para detectar esta mutación`);
        }
    });
    
    const score = (mutationScore / totalMutations) * 100;
    console.log('\n' + '='.repeat(40));
    console.log('📊 REPORTE DE MUTATION TESTING');
    console.log('='.repeat(40));
    console.log(`   Mutaciones totales: ${totalMutations}`);
    console.log(`   Mutaciones eliminadas: ${mutationScore}`);
    console.log(`   Mutaciones sobrevivientes: ${totalMutations - mutationScore}`);
    console.log(`   Mutation Score: ${score.toFixed(1)}%`);
    console.log('='.repeat(40));
    
    return { score, mutationScore, totalMutations };
}

// Ejecutar tests originales y mutation testing
console.log('🧪 TESTS UNITARIOS ORIGINALES');
console.log('=============================\n');

const originalResults = runTests();

// Ejecutar mutation testing
const mutationResults = testMutations();

// Generar recomendaciones
console.log('\n💡 RECOMENDACIONES BASADAS EN MUTATION TESTING:');
if (mutationResults.score < 80) {
    console.log('   1. Añadir tests para casos límite (boundary cases)');
    console.log('   2. Probar con arrays de tamaño 1 y 2');
    console.log('   3. Verificar comportamiento con valores duplicados');
    console.log('   4. Probar con arrays no ordenados (debería fallar)');
} else {
    console.log('   ✅ Los tests actuales tienen buena cobertura de mutaciones');
}

module.exports = {
    runTests,
    testMutations,
    mutations
};
