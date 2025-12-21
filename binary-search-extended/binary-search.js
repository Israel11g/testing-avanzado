/**
 * Implementación del algoritmo de búsqueda binaria
 * @param {Array} arr - Array ordenado
 * @param {Number} target - Elemento a buscar
 * @returns {Number} Índice del elemento o -1 si no se encuentra
 */
function binarySearch(arr, target) {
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

// Exportar para testing
module.exports = binarySearch;

// Ejemplo de uso
if (require.main === module) {
    const arr = [1, 3, 5, 7, 9, 11, 13, 15];
    console.log('Array:', arr);
    console.log('Buscar 7:', binarySearch(arr, 7)); // 3
    console.log('Buscar 2:', binarySearch(arr, 2)); // -1
    