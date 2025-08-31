# API de Métricas - Detalle Transaccional de Incidencias

Esta API permite simular y consultar el comportamiento transaccional de las incidencias durante su duración, generando métricas que reflejan el impacto real en el sistema.

## 🎯 Funcionalidades Principales

### 1. Simulación de Métricas Transaccionales
- Genera métricas que simulan el comportamiento mostrado en el gráfico adjunto
- Patrón de pico de errores durante la incidencia con degradación gradual
- Métricas de transacciones exitosas, con error y tiempo de respuesta
- Configuración automática basada en la severidad de la incidencia

### 2. Consulta de Series de Tiempo
- Endpoints para obtener métricas agrupadas por tiempo
- Filtros por incidencia, canal, fechas
- Paginación y ordenamiento

### 3. Estadísticas Globales
- Resúmenes agregados de todas las métricas
- Análisis de rendimiento por canal y sistema

## 🔗 Endpoints Disponibles

### Métricas Básicas

#### `GET /api/metrics`
Obtiene todas las métricas con filtros opcionales.

**Query Parameters:**
- `incidenciaId` (UUID): Filtrar por incidencia específica
- `fechaInicio` (ISO Date): Fecha de inicio del rango
- `fechaFin` (ISO Date): Fecha fin del rango
- `canalId` (number): Filtrar por canal específico
- `page` (number): Número de página (default: 1)
- `limit` (number): Elementos por página (default: 10)

**Ejemplo:**
```bash
curl "http://localhost:4000/api/metrics?page=1&limit=50"
```

#### `GET /api/metrics/stats`
Obtiene estadísticas globales de todas las métricas.

**Respuesta:**
```json
{
  "totalMetrics": 63000,
  "incidenciasConMetricas": 500,
  "promedioTransacciones": 2847.52,
  "promedioTiempoRespuesta": 1.847,
  "promedioExito": 84.23
}
```

#### `GET /api/metrics/:id`
Obtiene una métrica específica por ID.

### Simulación de Métricas

#### `POST /api/metrics/simulate/:incidenciaId`
Genera métricas simuladas para una incidencia específica.

**Body (opcional):**
```json
{
  "intervalos": 50
}
```

**Ejemplo:**
```bash
curl -X POST "http://localhost:4000/api/metrics/simulate/INCIDENCIA_UUID" \
  -H "Content-Type: application/json" \
  -d '{"intervalos": 75}'
```

**Respuesta:**
```json
{
  "message": "Se generaron 75 puntos de métricas para la incidencia",
  "incidenciaId": "uuid-incidencia",
  "totalMetrics": 75,
  "data": [...]
}
```

### Series de Tiempo

#### `GET /api/metrics/time-series/:incidenciaId`
Obtiene las métricas organizadas como serie de tiempo para visualización.

**Query Parameters:**
- `intervalos` (number): Número de puntos de datos (opcional)

**Ejemplo:**
```bash
curl "http://localhost:4000/api/metrics/time-series/INCIDENCIA_UUID"
```

**Respuesta:**
```json
{
  "incidencia": {
    "id": "uuid",
    "folio": "INC-2025-123456",
    "titulo": "Error de conectividad en Sistema Core Bancario",
    "severidadExterna": "Alta",
    "impactoInicio": "2024-12-15T09:00:00Z",
    "impactoFin": "2024-12-15T11:30:00Z"
  },
  "timeSeries": [
    {
      "timestamp": "2024-12-15T09:00:00Z",
      "transaccionesExitosas": 2850.45,
      "transaccionesConError": 149.55,
      "transaccionesTotal": 3000.00,
      "tiempoRespuestaPromedio": 0.85,
      "porcentajeExito": 95.02,
      "porcentajeError": 4.98
    }
  ],
  "resumen": {
    "duracionTotal": 9000000,
    "puntosDeMetricas": 50,
    "transaccionesPorHora": 180000,
    "tiempoRespuestaPromedio": 1.247
  }
}
```

### Gestión de Métricas

#### `DELETE /api/metrics/incidencia/:incidenciaId`
Elimina todas las métricas asociadas a una incidencia.

#### `POST /api/metrics`
Crea una métrica manual (para casos específicos).

#### `PATCH /api/metrics/:id`
Actualiza una métrica específica.

#### `DELETE /api/metrics/:id`
Elimina una métrica específica.

## 🏗️ Modelo de Datos

### Entidad Metric

```typescript
{
  id: string (UUID)
  incidenciaId: string (UUID)
  timestamp: Date
  transaccionesExitosas: number (decimal)
  transaccionesConError: number (decimal)
  transaccionesTotal: number (decimal)
  tiempoRespuestaPromedio: number (segundos)
  porcentajeExito: number (0-100)
  porcentajeError: number (0-100)
  canalId: number
  sistemaAfectado: string
  fechaCreacion: Date
}
```

## 🎨 Patrón de Simulación

Las métricas simuladas siguen el patrón del gráfico adjunto:

1. **Inicio (0-30% del tiempo)**: Degradación gradual con errores bajos
2. **Pico de Incidencia (30-60% del tiempo)**: Máximo impacto con picos de errores
3. **Resolución (60-100% del tiempo)**: Mejora gradual hasta la normalización

### Configuración por Severidad

| Severidad | Transacciones Base | Tiempo Respuesta Base |
|-----------|-------------------|----------------------|
| Crítica   | 5,000            | 0.5s                 |
| Alta      | 3,500            | 0.8s                 |
| Media     | 2,500            | 1.2s                 |
| Baja      | 1,500            | 1.5s                 |
| Informativa | 800            | 2.0s                 |

## 🚀 Scripts Disponibles

```bash
# Generar métricas para todas las incidencias
npm run seed:metrics

# Limpiar todas las métricas
npm run seed:metrics:clear

# Generar incidencias y métricas
npm run seed:all
```

## 📊 Ejemplo de Uso Completo

```bash
# 1. Obtener una incidencia existente
curl "http://localhost:4000/api/incidencias?page=1&limit=1"

# 2. Generar métricas para esa incidencia
curl -X POST "http://localhost:4000/api/metrics/simulate/INCIDENCIA_UUID"

# 3. Consultar las métricas como serie de tiempo
curl "http://localhost:4000/api/metrics/time-series/INCIDENCIA_UUID"

# 4. Ver estadísticas globales
curl "http://localhost:4000/api/metrics/stats"
```

## 🔍 Casos de Uso

1. **Análisis de Impacto**: Visualizar cómo una incidencia afecta las transacciones
2. **Reportes de Rendimiento**: Generar métricas para dashboards
3. **Simulación de Escenarios**: Probar diferentes patrones de incidencias
4. **Análisis Temporal**: Entender la evolución de problemas en el tiempo

## 🛠️ Tecnologías Utilizadas

- **NestJS**: Framework para APIs
- **TypeORM**: ORM para base de datos
- **PostgreSQL**: Base de datos principal
- **Faker.js**: Generación de datos sintéticos realistas
- **Class Validator**: Validación de DTOs
