# Sistema de Orquestación de Migraciones

Este sistema permite ejecutar las migraciones de los módulos de la aplicación de manera ordenada y controlada.

## ¿Qué hace?

El `MigrationOrchestratorService` gestiona la ejecución de las migraciones de los siguientes módulos en el orden correcto:

1. **Incidencias** (base de datos principal)
2. **Baseline** (depende de Incidencias)
3. **Metrics** (depende de Incidencias)

## Ejecución Automática

Por defecto, las migraciones se ejecutan automáticamente al iniciar la aplicación en modo desarrollo. Esto se puede controlar con la variable de entorno `AUTO_MIGRATE_ON_START`.

### Variables de Entorno

```bash
# Ejecutar migraciones automáticamente al inicio (por defecto: true en desarrollo)
AUTO_MIGRATE_ON_START=true

# En producción, las migraciones automáticas están deshabilitadas por defecto
NODE_ENV=production
```

## Scripts Disponibles

### Ejecutar todas las migraciones
```bash
npm run migrate:run
```

### Limpiar todos los datos
```bash
npm run migrate:clear
```

### Migración completa (limpiar + ejecutar)
```bash
npm run migrate:all
```

## Endpoints de API

También puedes ejecutar las migraciones a través de endpoints HTTP:

### Ejecutar todas las migraciones
```bash
POST /api/migrations/run
```

### Limpiar todos los datos
```bash
DELETE /api/migrations/clear
```

### Migración completa (limpiar + ejecutar)
```bash
POST /api/migrations/full
```

### Ejecutar migración específica
```bash
POST /api/migrations/run/incidencias
POST /api/migrations/run/baseline
POST /api/migrations/run/metrics
```

### Scripts de módulos específicos (legacy)
```bash
# Incidencias
npm run seed:incidencias
npm run seed:incidencias:clear

# Baseline
npm run seed:baseline
npm run seed:baseline:clear

# Metrics
npm run seed:metrics
npm run seed:metrics:clear
```

## Uso Programático

También puedes usar el servicio directamente en tu código:

```typescript
import { MigrationOrchestratorService } from './common/migration-orchestrator';

// Inyectar el servicio
constructor(
  private readonly migrationOrchestrator: MigrationOrchestratorService
) {}

// Ejecutar todas las migraciones
await this.migrationOrchestrator.runMigrations();

// Limpiar todos los datos
await this.migrationOrchestrator.clearAllData();

// Ejecutar migración específica
await this.migrationOrchestrator.runSpecificMigration('incidencias');
```

## Orden de Ejecución

Las migraciones se ejecutan en el siguiente orden:

1. **Incidencias**: Genera los datos base de incidencias
2. **Baseline**: Genera métricas baseline basadas en las incidencias
3. **Metrics**: Genera métricas de rendimiento basadas en las incidencias

Este orden es importante porque los módulos Baseline y Metrics dependen de los datos de Incidencias.

## Logging

El sistema incluye logging detallado que muestra:
- El progreso de cada migración
- Tiempo total de ejecución
- Errores detallados si ocurren

## Consideraciones de Producción

- En producción, las migraciones automáticas están deshabilitadas por defecto
- Use los scripts manuales para controlar cuándo ejecutar las migraciones
- Siempre haga backup de la base de datos antes de ejecutar migraciones en producción
