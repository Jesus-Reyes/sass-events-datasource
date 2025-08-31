import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { IncidenciasService } from './incidencias.service';
import { CreateIncidenciaDto } from './dto/create-incidencia.dto';

@Controller('incidencias')
export class IncidenciasController {
  constructor(private readonly incidenciasService: IncidenciasService) {}

  @Post()
  async create(@Body() createIncidenciaDto: CreateIncidenciaDto) {
    return await this.incidenciasService.create(createIncidenciaDto);
  }

  @Get()
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10'
  ) {
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    
    // Validar que sean números válidos
    if (isNaN(pageNumber) || pageNumber < 1) {
      return this.incidenciasService.findAll();
    }
    
    if (isNaN(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      return this.incidenciasService.findAllPaginated({ page: pageNumber, limit: 10 });
    }
    
    return this.incidenciasService.findAllPaginated({ page: pageNumber, limit: limitNumber });
  }
}
