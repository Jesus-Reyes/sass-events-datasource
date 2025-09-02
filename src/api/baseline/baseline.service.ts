import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { BaselineMetric } from './entities/baseline.entity';
import { Incidencia } from '../incidencias/entities/incidencia.entity';
import { CreateBaselineDto } from './dtos/create-baseline.dto';
import { UpdateBaselineDto } from './dtos/update-baseline.dto';
import { BaselineQueryDto, ComparisonQueryDto } from './dtos/baseline-query.dto';

@Injectable()
export class BaselineService {
  constructor(
    @InjectRepository(BaselineMetric)
    private baselineRepository: Repository<BaselineMetric>,
    @InjectRepository(Incidencia)
    private incidenciaRepository: Repository<Incidencia>,
  ) {}

  async create(createBaselineDto: CreateBaselineDto): Promise<BaselineMetric> {
    // Calcular campos derivados
    const transaccionesTotal = createBaselineDto.transaccionesExitosas + createBaselineDto.transaccionesConError;
    const porcentajeExito = transaccionesTotal > 0 ? (createBaselineDto.transaccionesExitosas / transaccionesTotal) * 100 : 0;
    const porcentajeError = transaccionesTotal > 0 ? (createBaselineDto.transaccionesConError / transaccionesTotal) * 100 : 0;

    const baseline = this.baselineRepository.create({
      ...createBaselineDto,
      transaccionesTotal,
      porcentajeExito,
      porcentajeError,
      // Valores por defecto si no se proporcionan
      tiempoRespuestaP95: createBaselineDto.tiempoRespuestaP95 || createBaselineDto.tiempoRespuestaPromedio * 1.5,
      tiempoRespuestaP99: createBaselineDto.tiempoRespuestaP99 || createBaselineDto.tiempoRespuestaPromedio * 2.0,
      cpuUtilization: createBaselineDto.cpuUtilization || this.generateRandomUtilization(40, 60),
      memoryUtilization: createBaselineDto.memoryUtilization || this.generateRandomUtilization(50, 70),
      diskUtilization: createBaselineDto.diskUtilization || this.generateRandomUtilization(20, 40),
      tipoDia: createBaselineDto.tipoDia || this.determineTipoDia(new Date(createBaselineDto.fecha)),
      cargaOperacional: createBaselineDto.cargaOperacional || this.determineCargaOperacional(createBaselineDto.hora),
    });

    return await this.baselineRepository.save(baseline);
  }

  async findAll(query: BaselineQueryDto) {
    const { page = 1, limit = 10, fechaInicio, fechaFin, canalId, sistemaAfectado, tipoDia, cargaOperacional, buId } = query;
    
    const queryBuilder = this.baselineRepository
      .createQueryBuilder('baseline')
      .orderBy('baseline.fecha', 'DESC')
      .addOrderBy('baseline.hora', 'ASC');

    if (fechaInicio && fechaFin) {
      queryBuilder.andWhere('baseline.fecha BETWEEN :fechaInicio AND :fechaFin', {
        fechaInicio,
        fechaFin
      });
    }

    if (canalId) {
      queryBuilder.andWhere('baseline.canalId = :canalId', { canalId });
    }

    if (sistemaAfectado) {
      queryBuilder.andWhere('baseline.sistemaAfectado = :sistemaAfectado', { sistemaAfectado });
    }

    if (tipoDia) {
      queryBuilder.andWhere('baseline.tipoDia = :tipoDia', { tipoDia });
    }

    if (cargaOperacional) {
      queryBuilder.andWhere('baseline.cargaOperacional = :cargaOperacional', { cargaOperacional });
    }

    if (buId) {
      queryBuilder.andWhere('baseline.buId = :buId', { buId });
    }

    const [baselines, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: baselines,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async findOne(id: string): Promise<BaselineMetric> {
    const baseline = await this.baselineRepository.findOne({
      where: { id }
    });

    if (!baseline) {
      throw new NotFoundException(`Baseline con ID ${id} no encontrado`);
    }

    return baseline;
  }

  async update(id: string, updateBaselineDto: UpdateBaselineDto): Promise<BaselineMetric> {
    const baseline = await this.findOne(id);
    Object.assign(baseline, updateBaselineDto);

    // Recalcular campos derivados si es necesario
    if (updateBaselineDto.transaccionesExitosas !== undefined || updateBaselineDto.transaccionesConError !== undefined) {
      const transaccionesTotal = baseline.transaccionesExitosas + baseline.transaccionesConError;
      baseline.transaccionesTotal = transaccionesTotal;
      baseline.porcentajeExito = transaccionesTotal > 0 ? (baseline.transaccionesExitosas / transaccionesTotal) * 100 : 0;
      baseline.porcentajeError = transaccionesTotal > 0 ? (baseline.transaccionesConError / transaccionesTotal) * 100 : 0;
    }

    return await this.baselineRepository.save(baseline);
  }

  async remove(id: string): Promise<void> {
    const baseline = await this.findOne(id);
    await this.baselineRepository.remove(baseline);
  }

  /**
   * Genera datos de baseline simulados para un rango de fechas
   * Optimizado para procesar en lotes y evitar desbordamiento de memoria
   */
  async generateBaselineData(
    fechaInicio: Date,
    fechaFin: Date,
    canales: number[],
    sistemas: string[],
    busIds: number[]
  ): Promise<BaselineMetric[]> {
    // Limpiar datos existentes para el rango de fechas primero
    await this.baselineRepository.delete({
      fecha: Between(fechaInicio, fechaFin)
    });

    const BATCH_SIZE = 1000; // Procesar en lotes de 1000 registros
    const allSavedBaselines: BaselineMetric[] = [];
    const currentDate = new Date(fechaInicio);
    let batch: BaselineMetric[] = [];
    let totalProcessed = 0;

    console.log(`📊 Iniciando generación de baseline en lotes de ${BATCH_SIZE} registros...`);

    while (currentDate <= fechaFin) {
      console.log(`📅 Procesando fecha: ${currentDate.toDateString()}`);
      
      // Generar datos cada hora para cada combinación
      for (let hour = 0; hour < 24; hour++) {
        for (const canalId of canales) {
          for (const sistema of sistemas) {
            for (const buId of busIds) {
              const hora = `${hour.toString().padStart(2, '0')}:00`;
              const tipoDia = this.determineTipoDia(currentDate);
              const cargaOperacional = this.determineCargaOperacional(hora);
              
              const baselineData = this.generateNaturalMetrics(tipoDia, cargaOperacional, hora, canalId, sistema);
              
              const baseline = this.baselineRepository.create({
                fecha: new Date(currentDate),
                hora,
                canalId,
                sistemaAfectado: sistema,
                buId,
                tipoDia,
                cargaOperacional,
                ...baselineData
              });

              batch.push(baseline);

              // Guardar lote cuando alcance el tamaño deseado
              if (batch.length >= BATCH_SIZE) {
                const savedBatch = await this.baselineRepository.save(batch);
                allSavedBaselines.push(...savedBatch);
                totalProcessed += batch.length;
                console.log(`💾 Guardado lote: ${totalProcessed} registros procesados`);
                
                // Limpiar memoria
                batch = [];
                
                // Pequeña pausa para liberar memoria
                await new Promise(resolve => setTimeout(resolve, 10));
              }
            }
          }
        }
      }

      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Guardar el último lote si no está vacío
    if (batch.length > 0) {
      const savedBatch = await this.baselineRepository.save(batch);
      allSavedBaselines.push(...savedBatch);
      totalProcessed += batch.length;
      console.log(`💾 Guardado lote final: ${totalProcessed} registros totales`);
    }

    console.log(`✅ Generación completada: ${totalProcessed} registros de baseline guardados`);
    return allSavedBaselines;
  }

  /**
   * Compara una incidencia con el comportamiento baseline
   */
  async compareWithBaseline(incidenciaId: string, comparisonQuery?: Partial<ComparisonQueryDto>) {
    const incidencia = await this.incidenciaRepository.findOne({
      where: { id: incidenciaId }
    });

    if (!incidencia) {
      throw new NotFoundException(`Incidencia con ID ${incidenciaId} no encontrada`);
    }

    const fechaIncidencia = new Date(incidencia.impactoInicio);
    const horaInicio = incidencia.impactoInicio.toTimeString().slice(0, 5);
    const horaFin = incidencia.impactoFin.toTimeString().slice(0, 5);

    const query: ComparisonQueryDto = {
      fechaIncidencia: fechaIncidencia.toISOString().split('T')[0],
      horaInicioIncidencia: horaInicio,
      horaFinIncidencia: horaFin,
      canalId: incidencia.canalCfsId,
      sistemaAfectado: incidencia.fuenteSistema,
      diasComparacion: comparisonQuery?.diasComparacion || 7,
      tipoComparacion: comparisonQuery?.tipoComparacion || 'same_weekday'
    };

    return await this.getComparisonAnalysis(query);
  }

  /**
   * Realiza análisis de comparación detallado
   */
  async getComparisonAnalysis(query: ComparisonQueryDto) {
    const fechaIncidencia = new Date(query.fechaIncidencia);
    const fechasComparacion = this.getFechasComparacion(fechaIncidencia, query.diasComparacion || 7, query.tipoComparacion || 'same_weekday');

    // Obtener baseline para las fechas de comparación
    const baselineData = await this.baselineRepository
      .createQueryBuilder('baseline')
      .where('baseline.fecha IN (:...fechas)', { fechas: fechasComparacion })
      .andWhere('baseline.hora BETWEEN :horaInicio AND :horaFin', {
        horaInicio: query.horaInicioIncidencia,
        horaFin: query.horaFinIncidencia
      })
      .andWhere('baseline.canalId = :canalId', { canalId: query.canalId })
      .andWhere('baseline.sistemaAfectado = :sistemaAfectado', { sistemaAfectado: query.sistemaAfectado })
      .orderBy('baseline.fecha', 'ASC')
      .addOrderBy('baseline.hora', 'ASC')
      .getMany();

    if (baselineData.length === 0) {
      throw new NotFoundException('No se encontraron datos de baseline para la comparación');
    }

    // Calcular estadísticas
    const promedios = this.calculateStatistics(baselineData);
    const desviaciones = this.calculateDeviations(baselineData, promedios);

    return {
      configuracionComparacion: {
        fechaIncidencia: query.fechaIncidencia,
        rangoHorario: `${query.horaInicioIncidencia} - ${query.horaFinIncidencia}`,
        fechasComparadas: fechasComparacion,
        tipoComparacion: query.tipoComparacion,
        totalPuntosBaseline: baselineData.length
      },
      estadisticasBaseline: promedios,
      desviacionesEstandar: desviaciones,
      datosBaseline: baselineData.map(baseline => ({
        fecha: baseline.fecha,
        hora: baseline.hora,
        transaccionesTotal: parseFloat(baseline.transaccionesTotal.toString()),
        transaccionesExitosas: parseFloat(baseline.transaccionesExitosas.toString()),
        transaccionesConError: parseFloat(baseline.transaccionesConError.toString()),
        tiempoRespuestaPromedio: parseFloat(baseline.tiempoRespuestaPromedio.toString()),
        porcentajeExito: parseFloat(baseline.porcentajeExito.toString()),
        porcentajeError: parseFloat(baseline.porcentajeError.toString()),
        tipoDia: baseline.tipoDia,
        cargaOperacional: baseline.cargaOperacional
      }))
    };
  }

  /**
   * Limpia datos de baseline para un rango de fechas
   */
  async clearBaselineData(fechaInicio: Date, fechaFin: Date): Promise<void> {
    await this.baselineRepository.delete({
      fecha: Between(fechaInicio, fechaFin)
    });
  }

  /**
   * Obtiene estadísticas globales del baseline
   */
  async getGlobalBaselineStats() {
    const stats = await this.baselineRepository
      .createQueryBuilder('baseline')
      .select([
        'COUNT(*) as totalRegistros',
        'COUNT(DISTINCT baseline.fecha) as diasUnicos',
        'COUNT(DISTINCT baseline.canalId) as canalesUnicos',
        'COUNT(DISTINCT baseline.sistemaAfectado) as sistemasUnicos',
        'AVG(baseline.transaccionesTotal) as promedioTransacciones',
        'AVG(baseline.tiempoRespuestaPromedio) as promedioTiempoRespuesta',
        'AVG(baseline.porcentajeExito) as promedioExito'
      ])
      .getRawOne() as {
        totalRegistros: string;
        diasUnicos: string;
        canalesUnicos: string;
        sistemasUnicos: string;
        promedioTransacciones: string;
        promedioTiempoRespuesta: string;
        promedioExito: string;
      };

    return {
      totalRegistros: parseInt(stats.totalRegistros || '0'),
      diasUnicos: parseInt(stats.diasUnicos || '0'),
      canalesUnicos: parseInt(stats.canalesUnicos || '0'),
      sistemasUnicos: parseInt(stats.sistemasUnicos || '0'),
      promedioTransacciones: parseFloat(stats.promedioTransacciones || '0'),
      promedioTiempoRespuesta: parseFloat(stats.promedioTiempoRespuesta || '0'),
      promedioExito: parseFloat(stats.promedioExito || '0'),
    };
  }

  /**
   * Genera datos de baseline para una incidencia específica
   * Genera 21 registros por cada uno de los 4 lotes de fechas:
   * - 2 fechas hacia el pasado
   * - 2 fechas hacia el futuro
   * - Distribuidos durante el horario específico de la incidencia
   */
  async generateBaselineDataForIncidencia(
    incidenciaId: string,
    fechaInicio: Date,
    fechaFin: Date,
    canales: number[],
    sistemas: string[],
    busIds: number[]
  ): Promise<BaselineMetric[]> {
    const allSavedBaselines: BaselineMetric[] = [];
    
    // Calcular la duración de la incidencia en minutos
    const duracionMinutos = (fechaFin.getTime() - fechaInicio.getTime()) / (1000 * 60);
    console.log(`⏱️  Duración de incidencia: ${duracionMinutos} minutos`);
    
    // Obtener la fecha base de la incidencia (fecha de inicio)
    const fechaBaseIncidencia = new Date(fechaInicio);
    fechaBaseIncidencia.setHours(0, 0, 0, 0); // Resetear a medianoche
    
    // Definir las 4 fechas de lotes: 2 pasado + 2 futuro
    const fechasLotes = [
      new Date(fechaBaseIncidencia.getTime() - 2 * 24 * 60 * 60 * 1000), // -2 días
      new Date(fechaBaseIncidencia.getTime() - 1 * 24 * 60 * 60 * 1000), // -1 día
      new Date(fechaBaseIncidencia.getTime() + 1 * 24 * 60 * 60 * 1000), // +1 día
      new Date(fechaBaseIncidencia.getTime() + 2 * 24 * 60 * 60 * 1000), // +2 días
    ];

    // 21 registros por cada lote de fecha
    const registrosPorLote = 21;
    const totalRegistrosEstimados = fechasLotes.length * registrosPorLote;

    console.log(`📊 Generando ${registrosPorLote} registros por cada uno de los 4 lotes (Total: ${totalRegistrosEstimados}) para incidencia ${incidenciaId}`);
    console.log(`🕒 Horario de incidencia: ${fechaInicio.toISOString()} a ${fechaFin.toISOString()}`);
    
    for (let loteIndex = 0; loteIndex < fechasLotes.length; loteIndex++) {
      const fechaLote = fechasLotes[loteIndex];
      
      console.log(`📅 Lote ${loteIndex + 1}: ${fechaLote.toISOString().split('T')[0]} - ${registrosPorLote} registros`);
      
      // Generar 21 registros para este lote distribuidos durante la duración de la incidencia
      for (let i = 0; i < registrosPorLote; i++) {
        // Calcular el momento específico dentro de la duración de la incidencia
        // Asegurar que cada registro tenga un tiempo único distribuyendo uniformemente
        const intervaloPorcentaje = i / Math.max(1, (registrosPorLote - 1)); // 0 a 1, evitar división por 0
        const tiempoEnMinutos = Math.floor(duracionMinutos * intervaloPorcentaje);
        
        // Agregar segundos adicionales para evitar colisiones de tiempo
        const segundosAdicionales = i * 2; // 2 segundos entre cada registro
        
        // Crear el timestamp específico para este registro
        const timestampRegistro = new Date(fechaInicio.getTime() + (tiempoEnMinutos * 60 * 1000) + (segundosAdicionales * 1000));
        
        // Aplicar la fecha del lote pero mantener la hora de la incidencia
        const fechaFinalRegistro = new Date(fechaLote);
        fechaFinalRegistro.setHours(timestampRegistro.getHours(), timestampRegistro.getMinutes(), timestampRegistro.getSeconds());
        
        const horaFormateada = `${timestampRegistro.getHours().toString().padStart(2, '0')}:${timestampRegistro.getMinutes().toString().padStart(2, '0')}:${timestampRegistro.getSeconds().toString().padStart(2, '0')}`;
        
        // Usar el primer canal, sistema y BU disponible
        const canalId = canales[0];
        const sistema = sistemas[0];
        const buId = busIds[0];
        
        const tipoDia = this.determineTipoDia(fechaLote);
        const cargaOperacional = this.determineCargaOperacional(horaFormateada);
        
        // Generar métricas naturales
        const metrics = this.generateNaturalMetrics(tipoDia, cargaOperacional, horaFormateada, canalId, sistema);
        
        const baseline = this.baselineRepository.create({
          incidenciaId,
          fecha: fechaLote.toISOString().split('T')[0],
          hora: horaFormateada,
          canalId,
          sistemaAfectado: sistema,
          buId,
          tipoDia,
          cargaOperacional,
          ...metrics,
        });

        allSavedBaselines.push(baseline);
      }
    }

    // Guardar todos los registros de una vez
    const savedBaselines = await this.baselineRepository.save(allSavedBaselines);
    
    console.log(`✅ ${savedBaselines.length} registros baseline guardados para incidencia ${incidenciaId}`);
    console.log(`📈 Distribución por fecha:`);
    
    // Mostrar distribución final
    const distribucion: Record<string, number> = {};
    savedBaselines.forEach(baseline => {
      const fechaStr = typeof baseline.fecha === 'string' 
        ? baseline.fecha 
        : baseline.fecha.toISOString().split('T')[0];
      distribucion[fechaStr] = (distribucion[fechaStr] || 0) + 1;
    });
    
    Object.entries(distribucion).forEach(([fecha, cantidad]) => {
      console.log(`   ${fecha}: ${cantidad} registros`);
    });

    // Mostrar rango horario de los registros generados
    const horas = savedBaselines.map(b => b.hora).sort();
    console.log(`🕒 Rango horario generado: ${horas[0]} a ${horas[horas.length - 1]}`);

    return savedBaselines;
  }

  /**
   * Limpia datos de baseline para una incidencia específica
   */
  async clearBaselineForIncidencia(incidenciaId: string): Promise<void> {
    await this.baselineRepository.delete({
      incidenciaId
    });
  }

  /**
   * Limpia todos los datos de baseline
   */
  async clearAllBaselineData(): Promise<void> {
    await this.baselineRepository.clear();
  }

  /**
   * Obtiene todos los registros baseline para una incidencia específica
   */
  async findByIncidenciaId(incidenciaId: string, query?: Partial<BaselineQueryDto>): Promise<{
    data: BaselineMetric[];
    registrosEnPagina: number;
    incidenciaInfo: {
      incidenciaId: string;
      rangoFechas: {
        fechaInicio: string;
        fechaFin: string;
      };
      uniqueDates: string[];
      configuracion: {
        canalId: number;
        sistemaAfectado: string;
        buId: number;
      };
    };
    estadisticas: {
      totalRegistros: number;
      diasUnicos: number;
      horasUnicas: number;
      promedioTransacciones: number;
      promedioTiempoRespuesta: number;
      promedioExito: number;
    };
  }> {
    const { page = 1, limit = 100 } = query || {};

    // Verificar que la incidencia existe
    const incidencia = await this.incidenciaRepository.findOne({
      where: { id: incidenciaId }
    });

    if (!incidencia) {
      throw new NotFoundException(`Incidencia con ID ${incidenciaId} no encontrada`);
    }

    // Construir query builder
    const queryBuilder = this.baselineRepository
      .createQueryBuilder('baseline')
      .where('baseline.incidenciaId = :incidenciaId', { incidenciaId })
      .orderBy('baseline.fecha', 'ASC')
      .addOrderBy('baseline.hora', 'ASC');

    // Aplicar filtros adicionales si se proporcionan
    if (query?.fechaInicio && query?.fechaFin) {
      queryBuilder.andWhere('baseline.fecha BETWEEN :fechaInicio AND :fechaFin', {
        fechaInicio: query.fechaInicio,
        fechaFin: query.fechaFin
      });
    }

    if (query?.tipoDia) {
      queryBuilder.andWhere('baseline.tipoDia = :tipoDia', { tipoDia: query.tipoDia });
    }

    if (query?.cargaOperacional) {
      queryBuilder.andWhere('baseline.cargaOperacional = :cargaOperacional', { 
        cargaOperacional: query.cargaOperacional 
      });
    }

    // Obtener todos los datos para estadísticas
    const allBaselines = await queryBuilder.getMany();

    // Obtener datos paginados
    const baselines = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    // Calcular estadísticas
    const estadisticas = this.calculateBaselineStatistics(allBaselines);

    // Determinar rango de fechas de los baselines
    const fechas = allBaselines.map(b => {
      const fecha = b.fecha instanceof Date ? b.fecha : new Date(b.fecha);
      return fecha;
    }).sort();
    const rangoFechas = fechas.length > 0 ? {
      fechaInicio: fechas[0].toISOString().split('T')[0],
      fechaFin: fechas[fechas.length - 1].toISOString().split('T')[0]
    } : {
      fechaInicio: '',
      fechaFin: ''
    };

    // Obtener fechas únicas ordenadas para auxiliar al frontend
    const uniqueDates = [...new Set(allBaselines.map(b => {
      const fecha = b.fecha instanceof Date ? b.fecha : new Date(b.fecha);
      return fecha.toISOString().split('T')[0];
    }))].sort();

    return {
      data: baselines,
      registrosEnPagina: baselines.length,
      incidenciaInfo: {
        incidenciaId,
        rangoFechas,
        uniqueDates,
        configuracion: {
          canalId: incidencia.canalCfsId,
          sistemaAfectado: incidencia.fuenteSistema,
          buId: incidencia.buId
        }
      },
      estadisticas
    };
  }

  /**
   * Calcula estadísticas específicas para baselines de una incidencia
   */
  private calculateBaselineStatistics(baselines: BaselineMetric[]) {
    if (baselines.length === 0) {
      return {
        totalRegistros: 0,
        diasUnicos: 0,
        horasUnicas: 0,
        promedioTransacciones: 0,
        promedioTiempoRespuesta: 0,
        promedioExito: 0
      };
    }

    const fechasUnicas = new Set(baselines.map(b => {
      const fecha = b.fecha instanceof Date ? b.fecha : new Date(b.fecha);
      return fecha.toISOString().split('T')[0];
    }));
    const horasUnicas = new Set(baselines.map(b => b.hora));

    const totalTransacciones = baselines.reduce((acc, b) => 
      acc + parseFloat(b.transaccionesTotal.toString()), 0);
    const totalTiempoRespuesta = baselines.reduce((acc, b) => 
      acc + parseFloat(b.tiempoRespuestaPromedio.toString()), 0);
    const totalExito = baselines.reduce((acc, b) => 
      acc + parseFloat(b.porcentajeExito.toString()), 0);

    return {
      totalRegistros: baselines.length,
      diasUnicos: fechasUnicas.size,
      horasUnicas: horasUnicas.size,
      promedioTransacciones: Math.round(totalTransacciones / baselines.length),
      promedioTiempoRespuesta: Math.round((totalTiempoRespuesta / baselines.length) * 1000) / 1000,
      promedioExito: Math.round((totalExito / baselines.length) * 100) / 100
    };
  }

  // Métodos privados para cálculos y generación de datos

  private generateRandomUtilization(min: number, max: number): number {
    return Math.round((Math.random() * (max - min) + min) * 100) / 100;
  }

  private determineTipoDia(fecha: Date): string {
    const dayOfWeek = fecha.getDay();
    // Simplificado: weekend = sábado y domingo
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return 'weekend';
    }
    // Aquí podrías agregar lógica para holidays
    return 'weekday';
  }

  private determineCargaOperacional(hora: string): string {
    const hour = parseInt(hora.split(':')[0]);
    
    // Horas pico: 8-11 AM y 2-5 PM
    if ((hour >= 8 && hour <= 11) || (hour >= 14 && hour <= 17)) {
      return 'peak';
    }
    
    // Horas bajas: 10 PM - 6 AM
    if (hour >= 22 || hour <= 6) {
      return 'low';
    }
    
    return 'normal';
  }

  private generateNaturalMetrics(tipoDia: string, cargaOperacional: string, hora: string, canalId: number, sistema: string) {
    // Factores base según tipo de día y carga
    const factorTipoDia = tipoDia === 'weekend' ? 0.3 : tipoDia === 'holiday' ? 0.1 : 1.0;
    const factorCarga = cargaOperacional === 'peak' ? 1.8 : cargaOperacional === 'low' ? 0.4 : 1.0;
    
    // Base de transacciones según el canal y sistema
    const baseTransacciones = this.getBaseTransaccionesPorCanal(canalId) * factorTipoDia * factorCarga;
    
    // Agregar variabilidad natural
    const variabilidad = 0.8 + Math.random() * 0.4; // ±20% de variación
    const transaccionesExitosas = Math.round(baseTransacciones * variabilidad * 0.99); // 99% éxito normal
    const transaccionesConError = Math.round(baseTransacciones * variabilidad * 0.01); // 1% error normal
    const transaccionesTotal = transaccionesExitosas + transaccionesConError;
    
    // Tiempo de respuesta base
    const tiempoRespuestaBase = this.getTiempoRespuestaBase(sistema, cargaOperacional);
    const tiempoRespuestaPromedio = tiempoRespuestaBase * (0.9 + Math.random() * 0.2);
    
    return {
      transaccionesExitosas,
      transaccionesConError,
      transaccionesTotal,
      tiempoRespuestaPromedio,
      tiempoRespuestaP95: tiempoRespuestaPromedio * 1.5,
      tiempoRespuestaP99: tiempoRespuestaPromedio * 2.0,
      porcentajeExito: (transaccionesExitosas / transaccionesTotal) * 100,
      porcentajeError: (transaccionesConError / transaccionesTotal) * 100,
      cpuUtilization: this.generateRandomUtilization(30, 70),
      memoryUtilization: this.generateRandomUtilization(40, 80),
      diskUtilization: this.generateRandomUtilization(15, 35)
    };
  }

  private getBaseTransaccionesPorCanal(canalId: number): number {
    // Configuración base por canal (estos valores podrían venir de configuración)
    const basesPorCanal: Record<number, number> = {
      1: 2000, // Canal web
      2: 1500, // Canal móvil
      3: 800,  // Canal ATM
      4: 1200, // Canal sucursal
      5: 3000  // Canal API
    };
    
    return basesPorCanal[canalId] || 1000;
  }

  private getTiempoRespuestaBase(sistema: string, cargaOperacional: string): number {
    // Tiempo base según sistema
    const tiemposBase: Record<string, number> = {
      'Core Banking': 0.8,
      'Payment Gateway': 0.5,
      'Customer Service': 1.2,
      'ATM Network': 1.0,
      'Mobile Banking': 0.6
    };
    
    const tiempoBase = tiemposBase[sistema] || 1.0;
    const factorCarga = cargaOperacional === 'peak' ? 1.3 : cargaOperacional === 'low' ? 0.8 : 1.0;
    
    return tiempoBase * factorCarga;
  }

  private getFechasComparacion(fechaIncidencia: Date, diasComparacion: number, tipoComparacion: string): Date[] {
    const fechas: Date[] = [];
    
    if (tipoComparacion === 'same_weekday') {
      // Mismos días de la semana hacia atrás
      for (let i = 1; i <= diasComparacion; i++) {
        const fecha = new Date(fechaIncidencia);
        fecha.setDate(fecha.getDate() - (7 * i));
        fechas.push(fecha);
      }
    } else if (tipoComparacion === 'previous_days') {
      // Días consecutivos hacia atrás
      for (let i = 1; i <= diasComparacion; i++) {
        const fecha = new Date(fechaIncidencia);
        fecha.setDate(fecha.getDate() - i);
        fechas.push(fecha);
      }
    } else {
      // Todos los días en el rango
      for (let i = 1; i <= diasComparacion; i++) {
        const fecha = new Date(fechaIncidencia);
        fecha.setDate(fecha.getDate() - i);
        fechas.push(fecha);
      }
    }
    
    return fechas;
  }

  private calculateStatistics(data: BaselineMetric[]) {
    const total = data.length;
    if (total === 0) return {
      transaccionesExitosas: 0,
      transaccionesConError: 0,
      transaccionesTotal: 0,
      tiempoRespuestaPromedio: 0,
      porcentajeExito: 0,
      porcentajeError: 0,
      cpuUtilization: 0,
      memoryUtilization: 0,
      diskUtilization: 0
    };

    return {
      transaccionesExitosas: data.reduce((acc, item) => acc + parseFloat(item.transaccionesExitosas.toString()), 0) / total,
      transaccionesConError: data.reduce((acc, item) => acc + parseFloat(item.transaccionesConError.toString()), 0) / total,
      transaccionesTotal: data.reduce((acc, item) => acc + parseFloat(item.transaccionesTotal.toString()), 0) / total,
      tiempoRespuestaPromedio: data.reduce((acc, item) => acc + parseFloat(item.tiempoRespuestaPromedio.toString()), 0) / total,
      porcentajeExito: data.reduce((acc, item) => acc + parseFloat(item.porcentajeExito.toString()), 0) / total,
      porcentajeError: data.reduce((acc, item) => acc + parseFloat(item.porcentajeError.toString()), 0) / total,
      cpuUtilization: data.reduce((acc, item) => acc + parseFloat(item.cpuUtilization.toString()), 0) / total,
      memoryUtilization: data.reduce((acc, item) => acc + parseFloat(item.memoryUtilization.toString()), 0) / total,
      diskUtilization: data.reduce((acc, item) => acc + parseFloat(item.diskUtilization.toString()), 0) / total
    };
  }

  private calculateDeviations(data: BaselineMetric[], promedios: ReturnType<typeof this.calculateStatistics>) {
    const total = data.length;
    if (total === 0) return {
      transaccionesExitosas: 0,
      transaccionesConError: 0,
      transaccionesTotal: 0,
      tiempoRespuestaPromedio: 0,
      porcentajeExito: 0,
      porcentajeError: 0,
      cpuUtilization: 0,
      memoryUtilization: 0,
      diskUtilization: 0
    };

    const calcularDesviacion = (getData: (item: BaselineMetric) => number, promedio: number) => {
      const sumaCuadrados = data.reduce((acc, item) => {
        const valor = getData(item);
        return acc + Math.pow(valor - promedio, 2);
      }, 0);
      return Math.sqrt(sumaCuadrados / total);
    };

    return {
      transaccionesExitosas: calcularDesviacion(item => parseFloat(item.transaccionesExitosas.toString()), promedios.transaccionesExitosas),
      transaccionesConError: calcularDesviacion(item => parseFloat(item.transaccionesConError.toString()), promedios.transaccionesConError),
      transaccionesTotal: calcularDesviacion(item => parseFloat(item.transaccionesTotal.toString()), promedios.transaccionesTotal),
      tiempoRespuestaPromedio: calcularDesviacion(item => parseFloat(item.tiempoRespuestaPromedio.toString()), promedios.tiempoRespuestaPromedio),
      porcentajeExito: calcularDesviacion(item => parseFloat(item.porcentajeExito.toString()), promedios.porcentajeExito),
      porcentajeError: calcularDesviacion(item => parseFloat(item.porcentajeError.toString()), promedios.porcentajeError),
      cpuUtilization: calcularDesviacion(item => parseFloat(item.cpuUtilization.toString()), promedios.cpuUtilization),
      memoryUtilization: calcularDesviacion(item => parseFloat(item.memoryUtilization.toString()), promedios.memoryUtilization),
      diskUtilization: calcularDesviacion(item => parseFloat(item.diskUtilization.toString()), promedios.diskUtilization)
    };
  }
}
