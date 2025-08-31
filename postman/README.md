# 📡 Colección de Postman - SASS Eventos API

Esta colección de Postman contiene todos los endpoints para probar las APIs de **Incidencias** y **Métricas** del sistema SASS Eventos.

## 🚀 Configuración Inicial

### Variables de Entorno
La colección incluye las siguientes variables pre-configuradas:

- `baseUrl`: `http://localhost:4000/api` - URL base del servidor
- `incidenciaId`: ID de ejemplo para testing de métricas
- `metricId`: ID de métrica para operaciones específicas

### Importar la Colección
1. Abrir Postman
2. Click en "Import"
3. Seleccionar el archivo `Incidencias-API.postman_collection.json`
4. Importar también el archivo de environment `Development.postman_environment.json`

## 📁 Estructura de la Colección

### 1. 📋 Incidencias
Carpeta con todos los endpoints relacionados con la gestión de incidencias:

- **Crear Incidencia**: `POST /incidencias`
- **Obtener Todas las Incidencias**: `GET /incidencias`
- **Obtener Incidencias con Paginación**: `GET /incidencias?page=1&limit=10`
- **Crear Incidencia - Ejemplo 2**: Otro ejemplo de creación
- **Paginación - Segunda Página**: Ejemplo de navegación

### 2. 📊 Métricas
Carpeta con todos los endpoints de la API de métricas transaccionales:

#### Consultas Básicas
- **Obtener Todas las Métricas**: `GET /metrics` con filtros opcionales
- **Obtener Estadísticas Globales**: `GET /metrics/stats`
- **Obtener Métrica por ID**: `GET /metrics/{id}`

#### Simulación y Series de Tiempo
- **Simular Métricas para Incidencia**: `POST /metrics/simulate/{incidenciaId}`
- **Obtener Serie de Tiempo**: `GET /metrics/time-series/{incidenciaId}`

#### Gestión Manual
- **Crear Métrica Manual**: `POST /metrics`
- **Actualizar Métrica**: `PATCH /metrics/{id}`
- **Eliminar Métrica**: `DELETE /metrics/{id}`
- **Limpiar Métricas de Incidencia**: `DELETE /metrics/incidencia/{incidenciaId}`

### 3. 🔄 Flujo Completo - Ejemplo
Secuencia automatizada que demuestra el flujo completo:

1. **Obtener Primera Incidencia** - Extrae automáticamente el ID
2. **Generar Métricas para la Incidencia** - Usa el ID extraído
3. **Consultar Serie de Tiempo** - Visualiza las métricas generadas
4. **Ver Estadísticas Globales** - Resumen del sistema
- **GET /incidencias** - Obtener todas las incidencias
- **GET /incidencias?page=1&limit=10** - Obtener incidencias con paginación

### 2. `Development.postman_environment.json`
Environment de desarrollo con variables:
- `baseUrl`: http://localhost:3000
- `apiVersion`: v1

## Cómo usar:

### Importar en Postman:
1. Abrir Postman
2. Click en "Import"
3. Seleccionar ambos archivos JSON
4. La colección y el environment se importarán automáticamente

### Configurar el Environment:
1. Seleccionar "Development" en el dropdown de environments
2. Verificar que `baseUrl` apunte a tu servidor local

## Endpoints disponibles:

### 1. Crear Incidencia
- **Método**: POST
- **URL**: `{{baseUrl}}/incidencias`
- **Body**: JSON con la estructura completa de la incidencia
- **Respuesta**: Incidencia creada con ID

### 2. Obtener Todas las Incidencias
- **Método**: GET
- **URL**: `{{baseUrl}}/incidencias`
- **Respuesta**: Array de todas las incidencias

### 3. Obtener Incidencias con Paginación
- **Método**: GET
- **URL**: `{{baseUrl}}/incidencias?page=1&limit=10`
- **Query Parameters**:
  - `page`: Número de página (por defecto: 1)
  - `limit`: Elementos por página (por defecto: 10, máximo: 100)
- **Respuesta**: Objeto con datos paginados y metadatos

## Ejemplos de datos incluidos:

La colección incluye ejemplos reales de incidencias con:
- IDs UUID válidos
- Folios únicos
- Datos de canal, BU, impacto y fuente
- Fechas en formato ISO

## Estructura de respuesta paginada:

```json
{
  "data": [...],
  "total": 50,
  "page": 1,
  "limit": 10,
  "totalPages": 5,
  "hasNext": true,
  "hasPrev": false
}
```

## Validaciones incluidas:

- UUIDs válidos para IDs
- Folios únicos
- Fechas en formato ISO
- Campos requeridos validados
- Límites de paginación respetados
