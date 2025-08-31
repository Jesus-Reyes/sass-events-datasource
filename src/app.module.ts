import { Module } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';
import { envs } from './environment/environment.dev';
import { IncidenciasModule } from './api/incidencias/incidencias.module';
import { TransactionIncidenciasModule } from './api/transaction-incidencias/transaction-incidencias.module';
import { MetricsModule } from './api/metrics/metrics.module';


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

    TransactionIncidenciasModule,

    MetricsModule,


  ],
})
export class AppModule { }
