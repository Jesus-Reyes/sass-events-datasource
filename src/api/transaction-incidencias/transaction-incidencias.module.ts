import { Module } from '@nestjs/common';
import { TransactionIncidenciasService } from './transaction-incidencias.service';
import { TransactionIncidenciasController } from './transaction-incidencias.controller';

@Module({
  controllers: [TransactionIncidenciasController],
  providers: [TransactionIncidenciasService],
})
export class TransactionIncidenciasModule {}
