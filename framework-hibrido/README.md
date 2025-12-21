# 🧪 FRAMEWORK HÍBRIDO - JASMINE EXTENDIDO

## 🎯 SEPARACIÓN EXPLÍCITA DE CAPAS

| Componente | Origen | Función | ¿Nuestro Aporte? |
|------------|--------|---------|------------------|
| **Jasmine Core** | Framework base oficial | Ejecución de tests, matchers básicos, reporters | NO - Usamos directamente |
| **Mock Engine** | **Extensión propia** | Mocking avanzado con espías personalizados, tracking de llamadas | **SÍ - 100% nuestro** |
| **Auto Generator** | **Extensión propia** | Generación automática de casos basada en tipos y contratos | **SÍ - 100% nuestro** |
| **Integration Tester** | **Extensión propia** | Pruebas de integración automática entre módulos | **SÍ - 100% nuestro** |
| **Metrics Exporter** | **Extensión propia** | Exportación de métricas a dashboard y CI/CD | **SÍ - 100% nuestro** |

## 🧠 JUSTIFICACIÓN TÉCNICA

> **"Jasmine fue extendido en lugar de ser reemplazado para demostrar cómo un framework base puede evolucionar hacia un sistema avanzado sin perder simplicidad ni control."**

### Arquitectura de Extensión (Composición > Herencia)
```javascript
// NO modificamos Jasmine internamente
// Aplicamos principio de composición sobre herencia
const Jasmine = require('jasmine');  // Core intacto
const jasmine = new Jasmine();       // Instancia pura

class NuestrasExtensiones {
    constructor(jasmineInstance) {
        this.jasmine = jasmineInstance;  // Composición, no herencia
        this.initializeOurFeatures();
    }
    
    initializeOurFeatures() {
        // Nuestras extensiones se añaden SIN tocar Jasmine
        this.addCustomMatchers();     // Extensión 1
        this.addMockEngine();         // Extensión 2
        this.addAutoGenerator();      // Extensión 3
    }
}