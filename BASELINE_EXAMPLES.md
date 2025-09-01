# Ejemplos de Uso - API Baseline

## 1. Generar Datos Baseline

### Generar datos automáticamente (recomendado)
```bash
npm run seed:baseline
```

### Generar datos específicos
```http
POST /api/baseline/generate
Content-Type: application/json

{
  "fechaInicio": "2025-08-01",
  "fechaFin": "2025-08-31",
  "canales": [1, 2, 3, 4, 5],
  "sistemas": ["Core Banking", "Payment Gateway", "Customer Service"],
  "busIds": [1, 2, 3]
}
```

## 2. Consultar Datos Baseline

### Listar todos los datos baseline
```http
GET /api/baseline?page=1&limit=20
```

### Filtrar por canal y fecha
```http
GET /api/baseline?canalId=1&fechaInicio=2025-08-01&fechaFin=2025-08-31
```

### Filtrar por sistema y tipo de día
```http
GET /api/baseline?sistemaAfectado=Core%20Banking&tipoDia=weekday
```

### Estadísticas globales
```http
GET /api/baseline/stats
```

**Respuesta esperada:**
```json
{
  "totalRegistros": 10800,
  "diasUnicos": 30,
  "canalesUnicos": 5,
  "sistemasUnicos": 5,
  "promedioTransacciones": 1247.89,
  "promedioTiempoRespuesta": 0.895,
  "promedioExito": 98.97
}
```

## 3. Análisis Comparativo con Incidencias

### Comparar incidencia específica
```http
POST /api/baseline/compare/incidencia/550e8400-e29b-41d4-a716-446655440001
Content-Type: application/json

{
  "diasComparacion": 7,
  "tipoComparacion": "same_weekday"
}
```

### Análisis manual detallado
```http
POST /api/baseline/compare/analysis
Content-Type: application/json

{
  "fechaIncidencia": "2025-08-31",
  "horaInicioIncidencia": "14:00",
  "horaFinIncidencia": "16:30",
  "canalId": 1,
  "sistemaAfectado": "Core Banking",
  "diasComparacion": 14,
  "tipoComparacion": "same_weekday"
}
```

**Respuesta esperada:**
```json
{
  "configuracionComparacion": {
    "fechaIncidencia": "2025-08-31",
    "rangoHorario": "14:00 - 16:30",
    "fechasComparadas": [
      "2025-08-24T00:00:00.000Z",
      "2025-08-17T00:00:00.000Z"
    ],
    "tipoComparacion": "same_weekday",
    "totalPuntosBaseline": 6
  },
  "estadisticasBaseline": {
    "transaccionesExitosas": 1450.33,
    "transaccionesConError": 14.67,
    "transaccionesTotal": 1465.00,
    "tiempoRespuestaPromedio": 0.82,
    "porcentajeExito": 99.00,
    "porcentajeError": 1.00,
    "cpuUtilization": 55.12,
    "memoryUtilization": 62.45,
    "diskUtilization": 28.33
  },
  "desviacionesEstandar": {
    "transaccionesExitosas": 87.25,
    "transaccionesConError": 5.18,
    "transaccionesTotal": 89.14,
    "tiempoRespuestaPromedio": 0.15,
    "porcentajeExito": 0.35,
    "porcentajeError": 0.35,
    "cpuUtilization": 8.77,
    "memoryUtilization": 12.33,
    "diskUtilization": 5.89
  },
  "datosBaseline": [
    {
      "fecha": "2025-08-24T00:00:00.000Z",
      "hora": "14:00",
      "transaccionesTotal": 1534.28,
      "transaccionesExitosas": 1519.34,
      "transaccionesConError": 14.94,
      "tiempoRespuestaPromedio": 0.89,
      "porcentajeExito": 99.03,
      "porcentajeError": 0.97,
      "tipoDia": "weekday",
      "cargaOperacional": "peak"
    }
    // ... más datos
  ]
}
```

## 4. Flujo Completo de Análisis

### Paso 1: Preparar datos (orden correcto)
```bash
# 1. Generar incidencias primero
npm run seed:incidencias

# 2. Generar baseline basado en fechas de incidencias
npm run seed:baseline

# 3. Generar métricas para incidencias
npm run seed:metrics

# O usar el comando completo
npm run seed:all
```

**Nota**: El orden es importante porque baseline ahora se basa en las fechas de las incidencias existentes.

### Paso 2: Obtener ID de incidencia
```http
GET /api/incidencias?page=1&limit=1
```

### Paso 3: Generar métricas simuladas para la incidencia
```http
POST /api/metrics/simulate/550e8400-e29b-41d4-a716-446655440001
```

### Paso 4: Comparar con baseline
```http
POST /api/baseline/compare/incidencia/550e8400-e29b-41d4-a716-446655440001
```

## 5. Casos de Uso Avanzados

### Análisis de impacto por horario pico
```http
POST /api/baseline/compare/analysis
{
  "fechaIncidencia": "2025-08-31",
  "horaInicioIncidencia": "09:00",
  "horaFinIncidencia": "11:00",
  "canalId": 1,
  "sistemaAfectado": "Core Banking",
  "diasComparacion": 21,
  "tipoComparacion": "same_weekday"
}
```

### Análisis de fin de semana
```http
GET /api/baseline?tipoDia=weekend&cargaOperacional=low&limit=100
```

### Comparación multi-canal
```http
GET /api/baseline?fechaInicio=2025-08-31&fechaFin=2025-08-31&hora=14:00
```

## 6. Interpretación de Resultados

### Métricas Clave para Análisis

1. **Desviación Sigma**: 
   - 1-2σ: Variación normal
   - 3σ: Anomalía moderada  
   - 4-5σ: Anomalía significativa
   - >5σ: Anomalía crítica

2. **Impacto Porcentual**:
   ```javascript
   // Calcular impacto de errores
   const impactoErrores = ((erroresIncidencia - erroresBaseline) / erroresBaseline) * 100;
   
   // Calcular degradación de rendimiento
   const degradacionRendimiento = ((tiempoIncidencia - tiempoBaseline) / tiempoBaseline) * 100;
   ```

3. **Duración del Impacto**:
   - Tiempo hasta detección
   - Duración del pico
   - Tiempo de recuperación

### Ejemplo de Cálculo Manual

```javascript
// Datos de ejemplo
const baselinePromedio = 1450.33;
const baselineDesviacion = 87.25;
const metricasIncidencia = 2847.56;

// Calcular sigma
const sigma = (metricasIncidencia - baselinePromedio) / baselineDesviacion;
console.log(`Desviación: ${sigma.toFixed(2)}σ`);

// Calcular impacto porcentual
const impacto = ((metricasIncidencia - baselinePromedio) / baselinePromedio) * 100;
console.log(`Impacto: ${impacto.toFixed(1)}%`);
```

## 7. Mantenimiento de Datos

### Limpiar datos antiguos
```http
DELETE /api/baseline/clear/range
Content-Type: application/json

{
  "fechaInicio": "2025-07-01",
  "fechaFin": "2025-07-31"
}
```

### Regenerar datos baseline
```bash
npm run seed:baseline:clear
npm run seed:baseline
```

Este módulo baseline te permite realizar análisis cuantitativos precisos para determinar el impacto real de las incidencias en comparación con el comportamiento operacional normal esperado.
