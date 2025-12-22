# Sistema Integral de Testing Avanzado e Investigación de Técnicas de Vanguardia

**Autor:** Josué Gallo  
**Institución:** Universidad Internacional del Ecuador  
**Fecha:** Diciembre 2025  
**Repositorio oficial:** https://github.com/Israel11g/testing-avanzado

---

##  Tabla de Contenidos

- [Descripción del Proyecto](#-descripción-del-proyecto)
- [Objetivos](#-objetivos)
- [Arquitectura del Sistema](#️-arquitectura-del-sistema)
- [Módulos del Sistema](#-módulos-del-sistema)
- [Instalación y Configuración](#-instalación-y-configuración)
- [Resultados y Hallazgos](#-resultados-y-hallazgos)
- [Investigación y Análisis](#-investigación-y-análisis)
- [Dashboard Interactivo](#-dashboard-interactivo)
- [Pipeline CI/CD](#-pipeline-cicd)
- [Referencias Académicas](#-referencias-académicas)
- [Licencia](#-licencia)

---

##  Descripción del Proyecto

Este repositorio documenta la investigación, diseño e implementación de un **Sistema Integral de Testing Avanzado**, desarrollado como trabajo final académico en la Universidad Internacional del Ecuador. El proyecto responde a los desafíos actuales del aseguramiento de la calidad del software en entornos ágiles, DevOps y arquitecturas complejas.

###  Innovación

El sistema integra técnicas modernas de testing con aprendizaje automático y análisis predictivo, yendo más allá de las pruebas tradicionales para ofrecer una visión holística de la calidad del software.

###  Características Principales

- Framework híbrido que extiende Jasmine sin modificar su núcleo
- Validación algorítmica multidimensional con Property-Based Testing, Mutation Testing y Contract Testing
- Sistema de métricas avanzadas con análisis de complejidad, pruebas inestables y correlaciones
- Dashboard interactivo para visualización de métricas y resultados
- Orquestador combinatorio inteligente con reducción del 94% en casos de prueba
- Pipeline CI/CD integrado con GitHub Actions
- Investigación comparativa de enfoques codeless vs. tradicionales
- Modelo predictivo de confiabilidad basado en SMERFS y aprendizaje automático

---

##  Objetivos

### Objetivo General

Diseñar e implementar un sistema modular de testing avanzado que integre técnicas modernas de validación, métricas, optimización combinatoria e investigación predictiva.

### Objetivos Específicos

1. Desarrollar un framework híbrido que extienda Jasmine mediante composición
2. Aplicar técnicas avanzadas de validación a un algoritmo clásico (búsqueda binaria)
3. Implementar un sistema de métricas avanzadas con visualización interactiva
4. Diseñar un orquestador de pruebas combinatorias con reducción inteligente de casos
5. Investigar comparativamente enfoques de testing (codeless, tradicional, híbrido)
6. Proponer un modelo predictivo de confiabilidad del software



---

## Módulos del Sistema

### Módulo 1: Framework Híbrido (Extensión de Jasmine)

**Ruta:** `/framework-hibrido/extensions/`

Extensión de Jasmine mediante composición (no herencia), manteniendo la compatibilidad con el núcleo original.

| Componente | Descripción | Características Clave |
|------------|-------------|----------------------|
| **Mock Engine Avanzado** | Ampliación de spyOn de Jasmine | Historial temporal, contexto de ejecución, análisis de patrones asíncronos |
| **Generador Automático** | Generación de suites a partir de especificaciones | Reducción de sesgo del tester, cobertura de edge cases |
| **Integration Tester** | Pruebas de sistemas como redes de componentes | Reportes de salud del sistema, análisis de dependencias |

### Módulo 2: Validación Algorítmica Avanzada

**Ruta:** `/binary-search-extended/`

Validación multidimensional del algoritmo de búsqueda binaria.

| Técnica | Propósito | Resultados Obtenidos |
|---------|-----------|---------------------|
| **Property-Based Testing** | Verificación de invariantes matemáticas | 5 propiedades validadas con 1000+ casos cada una |
| **Mutation Testing** | Medición de efectividad real de pruebas | Mutation Score: 80% (alta efectividad) |
| **Contract Testing** | Formalización de pre/post condiciones | Contratos verificados automáticamente |

### Módulo 3: Sistema de Métricas Avanzadas

**Ruta:** `/metrics-system/`

Evaluación de la calidad del proceso de testing, no solo del código.

| Métrica | Descripción | Hallazgo Clave |
|---------|-------------|---------------|
| **Complejidad ciclomática de pruebas** | Mide la complejidad estructural de las pruebas | Identifica pruebas sobrediseñadas |
| **Detección de pruebas inestables** | Identifica pruebas con comportamiento no determinista | Reduce falsos positivos en CI/CD |
| **Correlación cobertura vs. defectos** | Relación entre cobertura y densidad de defectos | Correlación: -0.65 (alta cobertura ≠ baja densidad) |
| **Análisis de tiempos de ejecución** | Percentiles y distribución de tiempos | Identifica cuellos de botella |

### Módulo 4: Orquestador Combinatorio con ML

**Ruta:** `/orchestration/`

Aborda la explosión combinatoria en sistemas complejos mediante técnicas inteligentes.

| Característica | Implementación | Resultado |
|----------------|----------------|-----------|
| **Generación de casos** | Algoritmo IPO (pairwise testing) | 972 → 84 combinaciones (94% de reducción) |
| **Priorización por riesgo** | Modelo Random Forest | Casos críticos ejecutados primero |
| **Aprendizaje continuo** | Actualización con ejecuciones previas | Mejora progresiva de la priorización |

---

## 🚀 Instalación y Configuración

### Prerrequisitos

- Node.js 14+ y npm
- Python 3.9+
- Navegador web moderno
- Git

### Instalación Paso a Paso

**1. Clonar el repositorio:**

```bash
git clone https://github.com/Israel11g/testing-avanzado.git
cd testing-avanzado
```

**2. Instalar dependencias JavaScript:**

```bash
cd binary-search-extended
npm install
```

**3. Configurar entorno Python:**

```bash
cd orchestration
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**4. Ejecutar pruebas de validación:**

```bash
# Pruebas del algoritmo de búsqueda binaria
cd binary-search-extended
npm test

# Sistema de métricas
cd ../metrics-system
node advanced-metrics.js

# Dashboard interactivo
cd ../dashboard
open index.html  # O abrir manualmente en navegador
```

---

## Resultados y Hallazgos

### Métricas de Rendimiento

| Métrica | Valor | Interpretación |
|---------|-------|----------------|
| Reducción de casos combinatorios | 94% | De 972 a 84 combinaciones |
| Mutation Score | 80% | Alta efectividad de las pruebas |
| Correlación cobertura-defectos | -0.65 | Relación moderada-negativa |
| Tiempo de ejecución optimizado | 76% menos | Priorización inteligente |

###  Hallazgos Clave de la Investigación

- **Property-Based Testing** reveló casos límite no considerados en pruebas unitarias tradicionales
- **Mutation Testing** demostró que alta cobertura ≠ pruebas efectivas
- El **orquestador combinatorio con ML** redujo significativamente el tiempo de ejecución
- Las **métricas avanzadas** proporcionaron insights no disponibles en herramientas estándar
- El **enfoque híbrido** (codeless + tradicional) mostró el mejor balance en el estudio comparativo

---

## Investigación y Análisis

### Estudio Comparativo: Codeless vs. Tradicional vs. Híbrido

El proyecto incluye una investigación metodológica rigurosa que compara:

| Enfoque | Ventajas | Desventajas | Caso de Uso Ideal |
|---------|----------|-------------|-------------------|
| **Codeless** (TestCraft) | Rápido desarrollo, accesible | Mantenimiento costoso, inflexible | Prototipos, equipos sin expertise técnico |
| **Tradicional** (Jasmine) | Máximo control, mantenible | Curva de aprendizaje, desarrollo lento | Sistemas complejos, equipos técnicos |
| **Híbrido** (Selenium + Scripts) | Balance ideal, adaptable | Configuración inicial compleja | La mayoría de proyectos empresariales |

### Modelo Predictivo de Confiabilidad

Propuesta de modelo que integra:

- Datos históricos de defectos y ejecuciones
- Métricas de complejidad (ciclomática, acoplamiento)
- Patrones de uso del sistema
- Enfoques logarítmicos (SMERFS) y estocásticos (Frestimate)

---

##  Dashboard Interactivo

El dashboard permite visualizar métricas clave para la toma de decisiones informada:

### Características Principales

- Visualización en tiempo real de métricas de testing
- Gráficos interactivos de correlaciones y tendencias
- Reportes ejecutivos para comunicación con stakeholders
- Análisis comparativo entre diferentes versiones

### Acceso al Dashboard

```bash
cd dashboard
# Abrir index.html en cualquier navegador web
```

---

##  Pipeline CI/CD

El sistema incluye un pipeline automatizado con GitHub Actions que integra:

### Flujo de Trabajo Automatizado

1. Análisis estático de código
2. Ejecución de pruebas unitarias y de mutación
3. Cálculo de métricas avanzadas
4. Generación de reportes automatizados
5. Actualización del dashboard

---

##  Referencias Académicas

Este trabajo se fundamenta en investigación académica sólida:

- Kuhn, D. R., Kacker, R. N., & Lei, Y. (2010). *Practical Combinatorial Testing*. NIST Special Publication. https://www.nist.gov/publications/practical-combinatorial-testing 
- Bertolino, A. (2020). *Software Testing in the Era of AI*. Journal of Systems and Software.https://www.sciencedirect.com/browse/journals-and-books
- Musa, J. D. (2004). *Software Reliability Engineering*. AuthorHouse.https://openlibrary.org/books/OL8468941M/Software_Reliability_Engineering
- Ricca, F., & Marchetto, A. (2021). *Test Automation: A Systematic Mapping Study*.https://www.semanticscholar.org/paper/AI-based-Test-Automation:-A-Grey-Literature-Ricca-Marchetto/a971a4e34f4b93ecd3aff1a8fca018b1fa03b8fa


---

##  Agradecimientos

Este trabajo fue desarrollado como proyecto académico en la **Universidad Internacional del Ecuador**.
