import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MetricsService } from './metrics.service';
import { MetricsController } from './metrics.controller';
import { Metric } from './entities/metric.entity';
import { Incidencia } from '../incidencias/entities/incidencia.entity';
import { MetricsSeedService } from './seed/metrics-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([Metric, Incidencia])],
  controllers: [MetricsController],
  providers: [MetricsService, MetricsSeedService],
  exports: [MetricsService, MetricsSeedService],
})
export class MetricsModule {}
