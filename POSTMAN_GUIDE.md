# Guía de Uso - Colección Postman SASS Eventos

## Descripción General

Esta colección de Postman proporciona acceso completo a las APIs del sistema SASS Eventos Datasources, incluyendo:

- **Incidencias**: Gestión de incidencias operacionales
- **Métricas**: Simulación y análisis de métricas transaccionales  
- **Baseline**: Comportamiento operacional normal y análisis comparativo

## Estructura de la Colección

### 📁 Incidencias
Endpoints para la gestión completa de incidencias:
- CRUD básico (crear, leer, actualizar, eliminar)
- Filtros y paginación
- Búsqueda por diferentes criterios

### 📁 Métricas  
Endpoints para simulación y análisis de métricas:
- **CRUD Básico**: Gestión manual de métricas
- **Simulación**: Generación automática basada en incidencias
- **Análisis**: Series de tiempo y estadísticas
- **Mantenimiento**: Limpieza de datos

### 📁 Baseline
Endpoints para comportamiento operacional normal:
- **CRUD Básico**: Gestión manual de baseline
- **Generación de Datos**: Simulación masiva inteligente
- **Análisis Comparativo**: Comparación incidencias vs baseline
- **Estadísticas**: Métricas agregadas del sistema
- **Mantenimiento**: Limpieza por rangos de fecha

### 📁 Flujo Completo - Ejemplo
Workflow básico para probar métricas:
1. Obtener primera incidencia
2. Generar métricas simuladas
3. Consultar serie de tiempo
4. Ver estadísticas globales

### 📁 Flujo Completo con Baseline
Workflow avanzado para análisis comparativo:
1. Obtener primera incidencia
2. Generar métricas simuladas  
3. **Comparar con baseline histórico**
4. Consultar serie de tiempo de métricas
5. Ver estadísticas de baseline
6. Ver estadísticas de métricas

## Variables de Entorno

La colección utiliza las siguientes variables:

- **baseUrl**: `http://localhost:4000/api` - URL base de la API
- **incidenciaId**: ID de incidencia para operaciones específicas (se auto-completa en flujos)
- **metricId**: ID de métrica para operaciones específicas
- **baselineId**: ID de baseline para operaciones específicas

## Casos de Uso Principales

### 1. Análisis de Impacto de Incidencia

**Objetivo**: Determinar el impacto cuantificable de una incidencia

**Flujo**:
1. Ejecutar "Flujo Completo con Baseline"
2. Revisar resultado de "Comparar Incidencia con Baseline"
3. Analizar métricas como:
   - % incremento de errores vs baseline
   - % degradación de rendimiento
   - Desviación sigma (σ) para clasificar anomalía

**Ejemplo de resultado**:
```json
{
  "estadisticasBaseline": {
    "transaccionesExitosas": 1450.33,
    "porcentajeExito": 99.00
  },
  "desviacionesEstandar": {
    "transaccionesExitosas": 87.25
  }
}
```

### 2. Simulación de Comportamiento Operacional

**Objetivo**: Generar datos baseline para comparaciones

**Flujo**:
1. Usar "Baseline → Generación de Datos → Generar Baseline Masivo"
2. Configurar fechas, canales y sistemas específicos
3. Verificar con "Baseline → Estadísticas → Estadísticas Globales"

### 3. Análisis de Series de Tiempo

**Objetivo**: Visualizar métricas de incidencia a lo largo del tiempo

**Flujo**:
1. Generar métricas con "Métricas → Simulación → Simular Métricas"
2. Consultar con "Métricas → Análisis → Serie de Tiempo"
3. Ajustar parámetro `intervalos` para granularidad

## Endpoints Destacados

### Análisis Comparativo Automático
```http
POST /api/baseline/compare/incidencia/{incidenciaId}
```
Compara automáticamente una incidencia con su baseline histórico.

### Análisis Comparativo Manual
```http
POST /api/baseline/compare/analysis
```
Permite comparaciones personalizadas con parámetros específicos.

### Generación Inteligente de Baseline
```http
POST /api/baseline/generate
```
Genera datos baseline realistas para rangos de fechas específicos.

## Tipos de Comparación Baseline

### same_weekday
Compara con mismos días de semana en semanas anteriores.
**Uso**: Análisis más preciso considerando patrones semanales.

### previous_days
Compara con días consecutivos anteriores.
**Uso**: Análisis de tendencias inmediatas.

### all
Compara con todos los días en el rango especificado.
**Uso**: Análisis general con mayor volumen de datos.

## Tips de Uso

### 1. Orden de Generación de Datos
```bash
# En terminal (recomendado)
npm run seed:all

# O paso a paso
npm run seed:incidencias
npm run seed:baseline  
npm run seed:metrics
```

### 2. Variables Automáticas
Los flujos completos extraen automáticamente IDs y los guardan como variables de colección. Revisar la pestaña "Tests" en cada request.

### 3. Filtros Útiles
- **Por Canal**: `?canalId=1` para análisis específico de canal
- **Por Sistema**: `?sistemaAfectado=Core%20Banking` para sistema específico
- **Por Fecha**: `?fechaInicio=2025-08-01&fechaFin=2025-08-31` para rangos

### 4. Interpretación de Resultados

**Desviación Sigma (σ)**:
- 1-2σ: Variación normal
- 3σ: Anomalía moderada  
- 4-5σ: Anomalía significativa
- >5σ: Anomalía crítica

**Impacto Porcentual**:
```javascript
impacto = ((valorIncidencia - valorBaseline) / valorBaseline) * 100
```

## Troubleshooting

### Error: "No se encontraron incidencias"
**Solución**: Ejecutar `npm run seed:incidencias` primero.

### Error: "No se encontraron datos de baseline"
**Solución**: Ejecutar `npm run seed:baseline` o usar endpoint de generación.

### Variables no se actualizan
**Solución**: Verificar que los scripts de "Tests" se ejecuten correctamente.

### Datos inconsistentes
**Solución**: Limpiar y regenerar datos:
```bash
npm run seed:baseline:clear
npm run seed:metrics:clear
npm run seed:all
```

## Documentación Adicional

- **BASELINE_API.md**: Documentación técnica detallada del módulo baseline
- **BASELINE_EXAMPLES.md**: Ejemplos avanzados de uso
- **METRICS_API.md**: Documentación del módulo de métricas

Esta colección está diseñada para proporcionar análisis cuantitativos precisos del impacto de incidencias operacionales mediante comparación con comportamiento baseline.
