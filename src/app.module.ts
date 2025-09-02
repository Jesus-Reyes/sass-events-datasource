import { Module } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';
import { envs } from './environment/environment.dev';
import { IncidenciasModule } from './api/incidencias/incidencias.module';

import { MetricsModule } from './api/metrics/metrics.module';
import { BaselineModule } from './api/baseline/baseline.module';
import { MigrationOrchestratorModule } from './common/migration-orchestrator';


@Module({
  controllers: [],
  providers: [],
  imports: [

    TypeOrmModule.forRoot({
      type: 'postgres',
      username: envs.dbUser,
      password: envs.dbPassword,
      database: envs.dbName,
      host: envs.dbHost,
      port: + (envs.dbPort),
      autoLoadEntities: true,
      synchronize: true, // Set to false in production
    }),

    IncidenciasModule,

    

    MetricsModule,

    BaselineModule,

    // Módulo orquestador que ejecutará las migraciones al inicializar
    MigrationOrchestratorModule,


  ],
})
export class AppModule { }
