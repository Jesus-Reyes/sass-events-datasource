import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { MigrationOrchestratorService } from '../common/migration-orchestrator';

/**
 * Script para ejecutar todas las migraciones manualmente
 * Uso: npm run migrate:run
 */
async function runMigrations() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const migrationService = app.get(MigrationOrchestratorService);

  try {
    console.log('🚀 Ejecutando migraciones...');
    await migrationService.runMigrations();
    console.log('✅ Migraciones completadas exitosamente');
  } catch (error) {
    console.error('❌ Error ejecutando migraciones:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

void runMigrations();
