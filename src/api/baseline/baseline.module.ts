import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BaselineService } from './baseline.service';
import { BaselineController } from './baseline.controller';
import { BaselineSeedService } from './seed/baseline-seed.service';
import { BaselineMetric } from './entities/baseline.entity';
import { Incidencia } from '../incidencias/entities/incidencia.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([BaselineMetric, Incidencia])
  ],
  controllers: [BaselineController],
  providers: [BaselineService, BaselineSeedService],
  exports: [BaselineService, BaselineSeedService, TypeOrmModule]
})
export class BaselineModule {}
