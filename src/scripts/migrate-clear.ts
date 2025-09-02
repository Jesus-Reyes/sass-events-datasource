import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { MigrationOrchestratorService } from '../common/migration-orchestrator';

/**
 * Script para limpiar todos los datos de las migraciones
 * Uso: npm run migrate:clear
 */
async function clearMigrations() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const migrationService = app.get(MigrationOrchestratorService);

  try {
    console.log('🧹 Limpiando datos de migraciones...');
    await migrationService.clearAllData();
    console.log('✅ Limpieza completada exitosamente');
  } catch (error) {
    console.error('❌ Error limpiando datos:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

void clearMigrations();
