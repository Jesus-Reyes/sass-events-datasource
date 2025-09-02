import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { IncidenciaSeed } from '../../api/incidencias/seeds/incidencias-seed.service';
import { BaselineSeedService } from '../../api/baseline/seed/baseline-seed.service';
import { MetricsSeedService } from '../../api/metrics/seed/metrics-seed.service';

@Injectable()
export class MigrationOrchestratorService implements OnApplicationBootstrap {
  private readonly logger = new Logger(MigrationOrchestratorService.name);

  constructor(
    private readonly incidenciasSeed: IncidenciaSeed,
    private readonly baselineSeed: BaselineSeedService,
    private readonly metricsSeed: MetricsSeedService,
  ) {}

  async onApplicationBootstrap() {
    // Solo ejecutar migraciones automáticamente si está habilitado
    const autoMigrate = process.env.AUTO_MIGRATE_ON_START === 'true' || process.env.NODE_ENV === 'development';
    
    if (autoMigrate) {
      this.logger.log('🔄 Auto-migración habilitada. Ejecutando migraciones...');
      await this.runMigrations();
    } else {
      this.logger.log('⏸️  Auto-migración deshabilitada. Use los scripts de migración manual si es necesario.');
    }
  }

  async runMigrations(): Promise<void> {
    this.logger.log('🚀 Iniciando orquestación de migraciones...');
    
    try {
      const startTime = Date.now();
      
      // Paso 1: Migración de Incidencias (base para los demás)
      this.logger.log('📋 [1/3] Ejecutando migración de Incidencias...');
      await this.incidenciasSeed.run();
      this.logger.log('✅ [1/3] Migración de Incidencias completada');

      // Paso 2: Migración de Baseline (depende de Incidencias)
      this.logger.log('📊 [2/3] Ejecutando migración de Baseline...');
      await this.baselineSeed.run();
      this.logger.log('✅ [2/3] Migración de Baseline completada');

      // Paso 3: Migración de Metrics (depende de Incidencias)
      this.logger.log('📈 [3/3] Ejecutando migración de Metrics...');
      await this.metricsSeed.run();
      this.logger.log('✅ [3/3] Migración de Metrics completada');

      const endTime = Date.now();
      const duration = (endTime - startTime) / 1000;
      
      this.logger.log(`🎉 Todas las migraciones completadas exitosamente en ${duration.toFixed(2)} segundos`);
      
    } catch (error) {
      this.logger.error('❌ Error durante la ejecución de migraciones:', error);
      throw error;
    }
  }

  async clearAllData(): Promise<void> {
    this.logger.log('🧹 Iniciando limpieza de todos los datos...');
    
    try {
      // Limpiar en orden inverso para evitar problemas de dependencias
      this.logger.log('🧹 [1/3] Limpiando Metrics...');
      await this.metricsSeed.clear();
      
      this.logger.log('🧹 [2/3] Limpiando Baseline...');
      await this.baselineSeed.clear();
      
      this.logger.log('🧹 [3/3] Limpiando Incidencias...');
      await this.incidenciasSeed.clear();
      
      this.logger.log('✅ Limpieza completada exitosamente');
      
    } catch (error) {
      this.logger.error('❌ Error durante la limpieza de datos:', error);
      throw error;
    }
  }

  async runSpecificMigration(migrationName: 'incidencias' | 'baseline' | 'metrics'): Promise<void> {
    this.logger.log(`🎯 Ejecutando migración específica: ${migrationName}`);
    
    try {
      switch (migrationName) {
        case 'incidencias':
          await this.incidenciasSeed.run();
          break;
        case 'baseline':
          await this.baselineSeed.run();
          break;
        case 'metrics':
          await this.metricsSeed.run();
          break;
        default:
          throw new Error(`Migración desconocida: ${migrationName as string}`);
      }
      
      this.logger.log(`✅ Migración ${migrationName} completada`);
      
    } catch (error) {
      this.logger.error(`❌ Error en migración ${migrationName}:`, error);
      throw error;
    }
  }
}
