import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Incidencia } from './entities/incidencia.entity';
import { CreateIncidenciaDto } from './dto/create-incidencia.dto';
import { PaginationDto, PaginatedResult } from './dto/pagination.dto';

@Injectable()
export class IncidenciasService {
	constructor(
		@InjectRepository(Incidencia)
		private readonly incidenciaRepository: Repository<Incidencia>,
	) {}

	async create(createIncidenciaDto: CreateIncidenciaDto): Promise<Incidencia> {
		const incidencia = this.incidenciaRepository.create({
			folio: createIncidenciaDto.folio,
			titulo: createIncidenciaDto.titulo,
			descripcion: createIncidenciaDto.descripcion,
			severidadExterna: createIncidenciaDto.severidadExterna,
			canalCfsId: createIncidenciaDto.canal.cfsId,
			
			buId: createIncidenciaDto.bu.buId,
			
			impactoInicio: new Date(createIncidenciaDto.impacto.inicioImpacto),
			impactoFin: new Date(createIncidenciaDto.impacto.finImpacto),
			fuenteSistema: createIncidenciaDto.fuente.sistema,
			fuenteVersion: createIncidenciaDto.fuente.version,
			fuenteUltimaActualizacion: createIncidenciaDto.fuente.ultima_actualizacion,
		});
    return await this.incidenciaRepository.save(incidencia);
  }

  async findAll(): Promise<Incidencia[]> {
    return await this.incidenciaRepository.find();
  }

  async findAllPaginated(paginationDto: PaginationDto): Promise<PaginatedResult<Incidencia>> {
    const page = paginationDto.page || 1;
    const limit = paginationDto.limit || 10;
    const skip = (page - 1) * limit;
    
    const [data, total] = await this.incidenciaRepository.findAndCount({
      skip,
      take: limit,
      order: {
        folio: 'DESC'
      }
    });

    const totalPages = Math.ceil(total / limit);
    
    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    };
  }
}