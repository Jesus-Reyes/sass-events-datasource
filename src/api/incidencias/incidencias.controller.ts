import { Controller, Post, Body } from '@nestjs/common';
import { IncidenciasService } from './incidencias.service';
import { CreateIncidenciaDto } from './dto/create-incidencia.dto';

@Controller('incidencias')
export class IncidenciasController {
  constructor(private readonly incidenciasService: IncidenciasService) {}

  @Post()
  async create(@Body() createIncidenciaDto: CreateIncidenciaDto) {
    return await this.incidenciasService.create(createIncidenciaDto);
  }
}
