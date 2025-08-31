import { Controller } from '@nestjs/common';
import { TransactionIncidenciasService } from './transaction-incidencias.service';

@Controller('transaction-incidencias')
export class TransactionIncidenciasController {
  constructor(private readonly transactionIncidenciasService: TransactionIncidenciasService) {}
}
