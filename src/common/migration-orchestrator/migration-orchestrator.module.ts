import { Module } from '@nestjs/common';
import { MigrationOrchestratorService } from './migration-orchestrator.service';
import { MigrationOrchestratorController } from './migration-orchestrator.controller';
import { IncidenciasModule } from '../../api/incidencias/incidencias.module';
import { BaselineModule } from '../../api/baseline/baseline.module';
import { MetricsModule } from '../../api/metrics/metrics.module';

@Module({
  imports: [
    IncidenciasModule,
    BaselineModule,
    MetricsModule,
  ],
  controllers: [MigrationOrchestratorController],
  providers: [MigrationOrchestratorService],
  exports: [MigrationOrchestratorService],
})
export class MigrationOrchestratorModule {}
