import { Controller, Post, Delete, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { MigrationOrchestratorService } from './migration-orchestrator.service';

@Controller('migrations')
export class MigrationOrchestratorController {
  constructor(
    private readonly migrationOrchestrator: MigrationOrchestratorService,
  ) {}

  @Post('run')
  @HttpCode(HttpStatus.OK)
  async runAllMigrations() {
    await this.migrationOrchestrator.runMigrations();
    return {
      message: 'Todas las migraciones ejecutadas exitosamente',
      timestamp: new Date().toISOString(),
    };
  }

  @Delete('clear')
  @HttpCode(HttpStatus.OK)
  async clearAllData() {
    await this.migrationOrchestrator.clearAllData();
    return {
      message: 'Todos los datos limpiados exitosamente',
      timestamp: new Date().toISOString(),
    };
  }

  @Post('run/:migration')
  @HttpCode(HttpStatus.OK)
  async runSpecificMigration(@Param('migration') migration: 'incidencias' | 'baseline' | 'metrics') {
    await this.migrationOrchestrator.runSpecificMigration(migration);
    return {
      message: `Migración ${migration} ejecutada exitosamente`,
      timestamp: new Date().toISOString(),
    };
  }

  @Post('full')
  @HttpCode(HttpStatus.OK)
  async runFullMigration() {
    // Limpiar primero, luego ejecutar
    await this.migrationOrchestrator.clearAllData();
    await this.migrationOrchestrator.runMigrations();
    return {
      message: 'Migración completa (limpiar + ejecutar) completada exitosamente',
      timestamp: new Date().toISOString(),
    };
  }
}
