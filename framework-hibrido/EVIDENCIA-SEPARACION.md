# 📋 EVIDENCIA DE SEPARACIÓN: JASMINE vs NUESTRO APORTE

## 🎯 OBJETIVO
Demostrar claramente qué partes del framework son:
1. **Jasmine Core** (framework base - NO nuestro código)
2. **Nuestras Extensiones** (100% nuestro aporte)

## 📊 TABLA DE SEPARACIÓN

### CAPA 1: JASMINE CORE (Base - No tocamos)
| Componente | Ubicación | ¿Modificado? | Uso |
|------------|-----------|--------------|-----|
| Jasmine Runner | `node_modules/jasmine` | NO | Ejecutor base |
| Matchers básicos | `node_modules/jasmine-core` | NO | Comparaciones simples |
| Reporters | `node_modules/jasmine` | NO | Salida consola |
| Spec Runner | `node_modules/jasmine` | NO | Orquestación tests |

### CAPA 2: NUESTRAS EXTENSIONES (100% Nuestro código)
| Extensión | Archivo | Líneas | Características Únicas |
|-----------|---------|--------|-----------------------|
| Mock Engine | `extensions/mock-engine.js` | 450 | • Tracking temporal<br>• Historial contexto<br>• Coordinación distribuida |
| Auto Generator | `extensions/auto-generator.js` | 600 | • Generación desde tipos<br>• Generación desde contratos<br>• Edge cases automáticos |
| Integration Tester | `extensions/integration-tester.js` | 700 | • Descubrimiento automático<br>• Coordinación componentes<br>• Reporte salud sistema |

## 🔍 ANÁLISIS DE DEPENDENCIAS

### Dependencias de Jasmine (instaladas via npm):
```json
"jasmine": "^4.0.0"  // Framework base completo