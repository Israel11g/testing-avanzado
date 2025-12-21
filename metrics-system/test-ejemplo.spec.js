// Archivo de prueba para verificar métricas
describe('Pruebas de Ejemplo', () => {
    it('debe sumar correctamente', () => {
        expect(1 + 1).toBe(2);
    });
    
    it('debe manejar casos complejos', () => {
        const input = 5;
        let output;
        
        if (input > 10) {
            output = input * 2;
        } else if (input < 0) {
            output = 0;
        } else {
            output = input + 5;
        }
        
        expect(output).toBe(10);
    });
    
    it('debe usar operador ternario', () => {
        const value = true;
        const result = value ? 'verdadero' : 'falso';
        expect(result).toBe('verdadero');
    });
});
