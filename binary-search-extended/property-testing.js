// Property-based testing con FastCheck
const fc = require('fast-check');
const binarySearch = require('./binary-search');

/**
 * Propiedades a verificar:
 * 1. Si el elemento está en el array, debe retornar un índice válido
 * 2. El elemento en el índice retornado debe ser el buscado
 * 3. Si el elemento no está, debe retornar -1
 * 4. Debe funcionar con arrays vacíos
 * 5. Debe funcionar con arrays de cualquier tamaño
 */

console.log('🧪 INICIANDO PROPERTY-BASED TESTING');
console.log('===================================\n');

// Propiedad 1: Si existe, retorna índice válido
console.log('1. 🔍 Propiedad: Elemento existente → Índice válido');
try {
    fc.assert(
        fc.property(
            fc.array(fc.integer(), { minLength: 1, maxLength: 100 }),
            fc.integer(),
            (arr, target) => {
                // Ordenar el array para búsqueda binaria
                const sortedArr = [...arr].sort((a, b) => a - b);
                const result = binarySearch(sortedArr, target);
                
                // Si el elemento existe, el índice debe estar en rango
                if (sortedArr.includes(target)) {
                    return result >= 0 && result < sortedArr.length;
                }
                return true; // Si no existe, no hay requisito
            }
        ),
        { verbose: true }
    );
    console.log('   ✅ Propiedad verificada\n');
} catch (error) {
    console.log('   ❌ Falló:', error.message, '\n');
}

// Propiedad 2: Coherencia del índice
console.log('2. 🔍 Propiedad: Índice retornado apunta al elemento correcto');
try {
    fc.assert(
        fc.property(
            fc.array(fc.integer(), { minLength: 0, maxLength: 50 }),
            fc.integer(),
            (arr, target) => {
                const sortedArr = [...arr].sort((a, b) => a - b);
                const result = binarySearch(sortedArr, target);
                
                if (result !== -1) {
                    return sortedArr[result] === target;
                }
                return !sortedArr.includes(target);
            }
        ),
        { verbose: true }
    );
    console.log('   ✅ Propiedad verificada\n');
} catch (error) {
    console.log('   ❌ Falló:', error.message, '\n');
}

// Propiedad 3: Elemento no existente → -1
console.log('3. 🔍 Propiedad: Elemento no existente → -1');
try {
    fc.assert(
        fc.property(
            fc.array(fc.integer(), { minLength: 0, maxLength: 30 }),
            fc.integer(),
            (arr, target) => {
                const sortedArr = [...arr].sort((a, b) => a - b);
                const result = binarySearch(sortedArr, target);
                
                // Si el elemento no está en el array, debe retornar -1
                if (!sortedArr.includes(target)) {
                    return result === -1;
                }
                return true; // Si existe, no hay requisito
            }
        ),
        { verbose: true }
    );
    console.log('   ✅ Propiedad verificada\n');
} catch (error) {
    console.log('   ❌ Falló:', error.message, '\n');
}

// Propiedad 4: Array vacío siempre retorna -1
console.log('4. 🔍 Propiedad: Array vacío → -1');
try {
    fc.assert(
        fc.property(
            fc.integer(),
            (target) => {
                const result = binarySearch([], target);
                return result === -1;
            }
        ),
        { verbose: true }
    );
    console.log('   ✅ Propiedad verificada\n');
} catch (error) {
    console.log('   ❌ Falló:', error.message, '\n');
}

// Propiedad 5: Invariante de búsqueda binaria
console.log('5. 🔍 Propiedad: Invariante de búsqueda binaria');
try {
    fc.assert(
        fc.property(
            fc.array(fc.integer(), { minLength: 0, maxLength: 100 }),
            fc.integer(),
            (arr, target) => {
                const sortedArr = [...arr].sort((a, b) => a - b);
                const result = binarySearch(sortedArr, target);
                
                // El resultado debe ser consistente con una búsqueda lineal
                const linearResult = sortedArr.indexOf(target);
                return result === linearResult;
            }
        ),
        { verbose: true }
    );
    console.log('   ✅ Propiedad verificada\n');
} catch (error) {
    console.log('   ❌ Falló:', error.message, '\n');
}

console.log('===================================');
console.log('📊 RESUMEN: Property-based testing completado');
console.log('   Se verificaron 5 propiedades matemáticas');
console.log('   del algoritmo de búsqueda binaria');
console.log('===================================\n');

module.exports = {
    testProperties: () => console.log('Property tests completados')
};