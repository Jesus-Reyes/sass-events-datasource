import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { MigrationOrchestratorService } from '../common/migration-orchestrator';

/**
 * Script para ejecutar migración completa (limpiar + ejecutar)
 * Uso: npm run migrate:all
 */
async function runAllMigrations() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const migrationService = app.get(MigrationOrchestratorService);

  try {
    console.log('🚀 Ejecutando migración completa (limpiar + ejecutar)...');
    
    // Primero limpiar
    await migrationService.clearAllData();
    
    // Luego ejecutar
    await migrationService.runMigrations();
    
    console.log('✅ Migración completa terminada exitosamente');
  } catch (error) {
    console.error('❌ Error en migración completa:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

void runAllMigrations();
