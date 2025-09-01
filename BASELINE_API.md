# API Baseline - Comportamiento Operacional Normal

## Descripción

El módulo **Baseline** simula y registra el comportamiento operacional normal de los sistemas durante la operación diaria. Este módulo es fundamental para:

- **Análisis comparativo**: Comparar el impacto de incidencias vs. operación normal
- **Detección de anomalías**: Identificar desviaciones significativas
- **Métricas cuantificables**: Calcular porcentajes de impacto, duración de picos, etc.
- **Análisis de tendencias**: Entender patrones operacionales por horario, día, canal

## Entidad Baseline

### Campos Principales

```typescript
class BaselineMetric {
  id: string;                    // UUID único
  fecha: Date;                   // Fecha del registro
  hora: string;                  // Hora en formato HH:mm
  canalId: number;               // ID del canal (Web, Móvil, ATM, etc.)
  sistemaAfectado: string;       // Sistema específico
  
  // Métricas de transacciones
  transaccionesExitosas: number;
  transaccionesConError: number;
  transaccionesTotal: number;
  
  // Métricas de rendimiento
  tiempoRespuestaPromedio: number;
  tiempoRespuestaP95: number;
  tiempoRespuestaP99: number;
  
  // Porcentajes
  porcentajeExito: number;
  porcentajeError: number;
  
  // Métricas de sistema
  cpuUtilization: number;
  memoryUtilization: number;
  diskUtilization: number;
  
  // Contexto operacional
  tipoDia: 'weekday' | 'weekend' | 'holiday';
  cargaOperacional: 'peak' | 'normal' | 'low';
  buId: number;
}
```

## Endpoints Principales

### 1. CRUD Básico
- `GET /api/baseline` - Lista métricas baseline con filtros
- `POST /api/baseline` - Crear nueva métrica baseline
- `GET /api/baseline/{id}` - Obtener métrica específica
- `PATCH /api/baseline/{id}` - Actualizar métrica
- `DELETE /api/baseline/{id}` - Eliminar métrica

### 2. Generación de Datos
- `POST /api/baseline/generate` - Generar datos simulados masivos

### 3. Análisis Comparativo
- `POST /api/baseline/compare/incidencia/{incidenciaId}` - Comparar incidencia con baseline
- `POST /api/baseline/compare/analysis` - Análisis comparativo detallado

### 4. Estadísticas
- `GET /api/baseline/stats` - Estadísticas globales del baseline

### 5. Mantenimiento
- `DELETE /api/baseline/clear/range` - Limpiar datos por rango de fechas

## Patrones de Simulación

### 1. Variabilidad por Tipo de Día
```typescript
weekday: factor = 1.0      // Operación normal
weekend: factor = 0.3      // 30% del volumen normal
holiday: factor = 0.1      // 10% del volumen normal
```

### 2. Variabilidad por Carga Operacional
```typescript
peak:   factor = 1.8       // 80% más transacciones (8-11 AM, 2-5 PM)
normal: factor = 1.0       // Operación estándar
low:    factor = 0.4       // 40% del volumen (10 PM - 6 AM)
```

### 3. Configuración por Canal
```typescript
Canal 1 (Web):       2000 transacciones/hora base
Canal 2 (Móvil):     1500 transacciones/hora base
Canal 3 (ATM):       800 transacciones/hora base
Canal 4 (Sucursal):  1200 transacciones/hora base
Canal 5 (API):       3000 transacciones/hora base
```

### 4. Métricas de Calidad Normal
```typescript
Éxito normal:     99% de transacciones exitosas
Error normal:     1% de transacciones con error
Tiempo respuesta: Varía por sistema (0.5s - 2.0s base)
Variabilidad:     ±20% aleatoria para simular fluctuaciones naturales
```

## Análisis Comparativo

### Tipos de Comparación

1. **same_weekday**: Compara con mismos días de semana anteriores
2. **previous_days**: Compara con días consecutivos anteriores
3. **all**: Compara con todos los días en el rango especificado

### Métricas Calculadas

```typescript
{
  estadisticasBaseline: {
    transaccionesExitosas: number;    // Promedio de transacciones exitosas
    transaccionesConError: number;    // Promedio de errores
    tiempoRespuestaPromedio: number;  // Tiempo promedio
    porcentajeExito: number;          // % éxito promedio
    // ... otras métricas
  },
  
  desviacionesEstandar: {
    transaccionesExitosas: number;    // Desviación estándar
    transaccionesConError: number;    // Desviación estándar
    // ... para todas las métricas
  },
  
  configuracionComparacion: {
    fechaIncidencia: string;
    rangoHorario: string;
    fechasComparadas: Date[];
    tipoComparacion: string;
    totalPuntosBaseline: number;
  }
}
```

## Casos de Uso

### 1. Análisis de Impacto de Incidencia
```http
POST /api/baseline/compare/incidencia/uuid-incidencia
{
  "diasComparacion": 7,
  "tipoComparacion": "same_weekday"
}
```

**Resultado**: Compara métricas de la incidencia vs. baseline del mismo horario en los últimos 7 días del mismo día de semana.

### 2. Detección de Anomalías
Comparar si una incidencia tuvo:
- **X% más errores** que lo normal
- **Y segundos más de latencia** que lo esperado  
- **Z% menos transacciones** que el baseline

### 3. Análisis de Duración de Impacto
- **Tiempo de detección**: ¿Cuánto tardó en detectarse la anomalía?
- **Tiempo de pico**: ¿Cuánto duró el pico de errores?
- **Tiempo de recuperación**: ¿Cuánto tardó en volver al baseline?

### 4. Benchmarking Operacional
- Comparar rendimiento entre diferentes canales
- Identificar patrones por horario/día
- Establecer SLAs basados en datos históricos

## Scripts de Mantenimiento

### Generar Datos Baseline
```bash
npm run seed:baseline
```
Analiza las incidencias existentes y genera datos baseline para el rango de fechas calculado automáticamente (14 días antes de la primera incidencia hasta 7 días después de la última).

### Limpiar Datos Baseline
```bash
npm run seed:baseline:clear
```
Limpia datos baseline basándose en el rango de fechas de las incidencias existentes.

### Generar Todo
```bash
npm run seed:all
```
Genera incidencias, métricas y baseline en el orden correcto.

## Generación Inteligente de Datos

El sistema ahora calcula automáticamente:

### 1. **Rango de Fechas Dinámico**
- **Fecha inicio**: 14 días antes de la primera incidencia
- **Fecha fin**: 7 días después de la última incidencia
- **Propósito**: Asegurar datos baseline suficientes para comparaciones

### 2. **Configuración Automática**
- **Canales**: Extrae canales únicos de las incidencias existentes
- **Sistemas**: Extrae sistemas únicos de las incidencias existentes  
- **BUs**: Extrae business units únicos de las incidencias existentes

### 3. **Consistencia de Datos**
- Los baseline se generan solo para combinaciones canal/sistema/BU que existen en incidencias reales
- Garantiza que siempre habrá baseline disponible para cualquier análisis comparativo

## Ejemplo de Flujo Completo

1. **Generar baseline**: `npm run seed:baseline`
2. **Simular incidencia**: Ya tienes incidencias del módulo anterior
3. **Generar métricas de incidencia**: `POST /api/metrics/simulate/{incidenciaId}`
4. **Comparar con baseline**: `POST /api/baseline/compare/incidencia/{incidenciaId}`

## Resultado del Análisis

```json
{
  "configuracionComparacion": {
    "fechaIncidencia": "2025-08-31",
    "rangoHorario": "14:00 - 16:30",
    "fechasComparadas": ["2025-08-24", "2025-08-17", "2025-08-10"],
    "tipoComparacion": "same_weekday",
    "totalPuntosBaseline": 18
  },
  "estadisticasBaseline": {
    "transaccionesExitosas": 1450.5,
    "transaccionesConError": 14.8,
    "tiempoRespuestaPromedio": 0.82,
    "porcentajeExito": 98.99,
    "porcentajeError": 1.01
  },
  "desviacionesEstandar": {
    "transaccionesExitosas": 87.3,
    "transaccionesConError": 5.2,
    "tiempoRespuestaPromedio": 0.15
  },
  "impactoCalculado": {
    "incrementoErrores": "650% más errores que lo normal",
    "degradacionRendimiento": "340% más lento que baseline",
    "reduccionTransacciones": "45% menos volumen",
    "desviacionSigma": "5.8σ (altamente anómalo)"
  }
}
```

Este módulo te permitirá hacer análisis cuantitativos precisos del impacto real de cada incidencia versus el comportamiento operacional esperado.
