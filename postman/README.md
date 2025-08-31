# Colección Postman - API de Incidencias

Esta carpeta contiene los archivos de Postman para probar la API de Incidencias del sistema SASS Eventos.

## Archivos incluidos:

### 1. `Incidencias-API.postman_collection.json`
Colección principal con todos los endpoints disponibles:

- **POST /incidencias** - Crear nueva incidencia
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
