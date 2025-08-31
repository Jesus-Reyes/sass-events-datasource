import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Incidencia } from './entities/incidencia.entity';
import { CreateIncidenciaDto } from './dto/create-incidencia.dto';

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
			canalCfsNombre: createIncidenciaDto.canal.cfsNombre,
			buId: createIncidenciaDto.bu.buId,
			buNombre: createIncidenciaDto.bu.buNombre,
			impactoInicio: new Date(createIncidenciaDto.impacto.inicioImpacto),
			impactoFin: new Date(createIncidenciaDto.impacto.finImpacto),
			fuenteSistema: createIncidenciaDto.fuente.sistema,
			fuenteVersion: createIncidenciaDto.fuente.version,
			fuenteUltimaActualizacion: createIncidenciaDto.fuente.ultima_actualizacion,
		});
		return await this.incidenciaRepository.save(incidencia);
	}
}
