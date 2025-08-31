import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Metric } from './entities/metric.entity';
import { Incidencia } from '../incidencias/entities/incidencia.entity';
import { CreateMetricDto } from './dtos/create-metric.dto';
import { UpdateMetricDto } from './dtos/update-metric.dto';
import { MetricQueryDto } from './dtos/metric-query.dto';

@Injectable()
export class MetricsService {
  constructor(
    @InjectRepository(Metric)
    private metricRepository: Repository<Metric>,
    @InjectRepository(Incidencia)
    private incidenciaRepository: Repository<Incidencia>,
  ) {}

  async create(createMetricDto: CreateMetricDto): Promise<Metric> {
    // Verificar que la incidencia existe
    const incidencia = await this.incidenciaRepository.findOne({
      where: { id: createMetricDto.incidenciaId }
    });

    if (!incidencia) {
      throw new NotFoundException(`Incidencia con ID ${createMetricDto.incidenciaId} no encontrada`);
    }

    const metric = this.metricRepository.create(createMetricDto);
    return await this.metricRepository.save(metric);
  }

  async findAll(query: MetricQueryDto) {
    const { page = 1, limit = 10, incidenciaId, fechaInicio, fechaFin, canalId } = query;
    
    const queryBuilder = this.metricRepository
      .createQueryBuilder('metric')
      .leftJoinAndSelect('metric.incidencia', 'incidencia')
      .orderBy('metric.timestamp', 'ASC');

    if (incidenciaId) {
      queryBuilder.andWhere('metric.incidenciaId = :incidenciaId', { incidenciaId });
    }

    if (fechaInicio && fechaFin) {
      queryBuilder.andWhere('metric.timestamp BETWEEN :fechaInicio AND :fechaFin', {
        fechaInicio,
        fechaFin
      });
    }

    if (canalId) {
      queryBuilder.andWhere('metric.canalId = :canalId', { canalId });
    }

    const [metrics, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: metrics,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async findOne(id: string): Promise<Metric> {
    const metric = await this.metricRepository.findOne({
      where: { id },
      relations: ['incidencia']
    });

    if (!metric) {
      throw new NotFoundException(`Métrica con ID ${id} no encontrada`);
    }

    return metric;
  }

  async update(id: string, updateMetricDto: UpdateMetricDto): Promise<Metric> {
    const metric = await this.findOne(id);
    Object.assign(metric, updateMetricDto);
    return await this.metricRepository.save(metric);
  }

  async remove(id: string): Promise<void> {
    const metric = await this.findOne(id);
    await this.metricRepository.remove(metric);
  }

  /**
   * Genera métricas simuladas para una incidencia específica
   * Simula el comportamiento mostrado en el gráfico adjunto
   */
  async generateSimulatedMetrics(incidenciaId: string, intervalos: number = 50): Promise<Metric[]> {
    const incidencia = await this.incidenciaRepository.findOne({
      where: { id: incidenciaId }
    });

    if (!incidencia) {
      throw new NotFoundException(`Incidencia con ID ${incidenciaId} no encontrada`);
    }

    // Limpiar métricas existentes para esta incidencia
    await this.metricRepository.delete({ incidenciaId });

    const metrics: Metric[] = [];
    const inicio = new Date(incidencia.impactoInicio);
    const fin = new Date(incidencia.impactoFin);
    const duracionTotal = fin.getTime() - inicio.getTime();
    const intervaloTiempo = duracionTotal / intervalos;

    // Configuración base según severidad
    const baseConfig = this.getConfigBySeverity(incidencia.severidadExterna);
    
    for (let i = 0; i <= intervalos; i++) {
      const timestamp = new Date(inicio.getTime() + (i * intervaloTiempo));
      const progress = i / intervalos; // 0 a 1
      
      // Simular el patrón del gráfico: pico de errores en el medio, degradación gradual
      const errorMultiplier = this.calculateErrorPattern(progress);
      const performanceMultiplier = this.calculatePerformancePattern(progress);
      
      const transaccionesBase = baseConfig.transaccionesBase * (0.8 + Math.random() * 0.4);
      const transaccionesConError = transaccionesBase * errorMultiplier * (0.05 + Math.random() * 0.1);
      const transaccionesExitosas = Math.max(0, transaccionesBase - transaccionesConError);
      
      const metric = this.metricRepository.create({
        incidenciaId,
        timestamp,
        transaccionesExitosas,
        transaccionesConError,
        transaccionesTotal: transaccionesExitosas + transaccionesConError,
        tiempoRespuestaPromedio: baseConfig.tiempoRespuestaBase * performanceMultiplier,
        porcentajeExito: (transaccionesExitosas / (transaccionesExitosas + transaccionesConError)) * 100,
        porcentajeError: (transaccionesConError / (transaccionesExitosas + transaccionesConError)) * 100,
        canalId: incidencia.canalCfsId,
        sistemaAfectado: incidencia.fuenteSistema,
      });

      metrics.push(metric);
    }

    return await this.metricRepository.save(metrics);
  }

  /**
   * Obtiene métricas agrupadas por intervalos de tiempo
   */
  async getMetricsTimeSeries(incidenciaId: string, intervalos: number = 50) {
    const metrics = await this.metricRepository.find({
      where: { incidenciaId },
      order: { timestamp: 'ASC' },
      relations: ['incidencia']
    });

    if (metrics.length === 0) {
      throw new NotFoundException(`No se encontraron métricas para la incidencia ${incidenciaId}`);
    }

    // Si hay menos métricas que intervalos solicitados, devolver todas
    if (metrics.length <= intervalos) {
      return {
        incidencia: metrics[0].incidencia,
        timeSeries: metrics.map(metric => ({
          timestamp: metric.timestamp,
          transaccionesExitosas: parseFloat(metric.transaccionesExitosas.toString()),
          transaccionesConError: parseFloat(metric.transaccionesConError.toString()),
          transaccionesTotal: parseFloat(metric.transaccionesTotal.toString()),
          tiempoRespuestaPromedio: parseFloat(metric.tiempoRespuestaPromedio.toString()),
          porcentajeExito: parseFloat(metric.porcentajeExito.toString()),
          porcentajeError: parseFloat(metric.porcentajeError.toString()),
        })),
        resumen: {
          duracionTotal: metrics[0].incidencia.impactoFin.getTime() - metrics[0].incidencia.impactoInicio.getTime(),
          puntosDeMetricas: metrics.length,
          transaccionesPorHora: metrics.reduce((acc, m) => acc + parseFloat(m.transaccionesTotal.toString()), 0) / (metrics.length / 60),
          tiempoRespuestaPromedio: metrics.reduce((acc, m) => acc + parseFloat(m.tiempoRespuestaPromedio.toString()), 0) / metrics.length,
        }
      };
    }

    // Agrupar métricas en el número de intervalos especificado
    const groupSize = Math.ceil(metrics.length / intervalos);
    const groupedMetrics: Array<{
      timestamp: Date;
      transaccionesExitosas: number;
      transaccionesConError: number;
      transaccionesTotal: number;
      tiempoRespuestaPromedio: number;
      porcentajeExito: number;
      porcentajeError: number;
    }> = [];

    for (let i = 0; i < intervalos; i++) {
      const startIndex = i * groupSize;
      const endIndex = Math.min((i + 1) * groupSize, metrics.length);
      const group = metrics.slice(startIndex, endIndex);

      if (group.length === 0) break;

      // Calcular promedios para el grupo
      const avgMetric = {
        timestamp: group[Math.floor(group.length / 2)].timestamp, // Timestamp del medio del grupo
        transaccionesExitosas: group.reduce((acc, m) => acc + parseFloat(m.transaccionesExitosas.toString()), 0) / group.length,
        transaccionesConError: group.reduce((acc, m) => acc + parseFloat(m.transaccionesConError.toString()), 0) / group.length,
        transaccionesTotal: group.reduce((acc, m) => acc + parseFloat(m.transaccionesTotal.toString()), 0) / group.length,
        tiempoRespuestaPromedio: group.reduce((acc, m) => acc + parseFloat(m.tiempoRespuestaPromedio.toString()), 0) / group.length,
        porcentajeExito: group.reduce((acc, m) => acc + parseFloat(m.porcentajeExito.toString()), 0) / group.length,
        porcentajeError: group.reduce((acc, m) => acc + parseFloat(m.porcentajeError.toString()), 0) / group.length,
      };

      groupedMetrics.push(avgMetric);
    }

    return {
      incidencia: metrics[0].incidencia,
      timeSeries: groupedMetrics,
      resumen: {
        duracionTotal: metrics[0].incidencia.impactoFin.getTime() - metrics[0].incidencia.impactoInicio.getTime(),
        puntosDeMetricas: groupedMetrics.length,
        intervalosOriginales: metrics.length,
        intervalosAgrupados: groupedMetrics.length,
        transaccionesPorHora: metrics.reduce((acc, m) => acc + parseFloat(m.transaccionesTotal.toString()), 0) / (metrics.length / 60),
        tiempoRespuestaPromedio: metrics.reduce((acc, m) => acc + parseFloat(m.tiempoRespuestaPromedio.toString()), 0) / metrics.length,
      }
    };
  }

  private getConfigBySeverity(severidad: string): { transaccionesBase: number; tiempoRespuestaBase: number } {
    const configs: Record<string, { transaccionesBase: number; tiempoRespuestaBase: number }> = {
      'Critica': { transaccionesBase: 5000, tiempoRespuestaBase: 0.5 },
      'Alta': { transaccionesBase: 3500, tiempoRespuestaBase: 0.8 },
      'Media': { transaccionesBase: 2500, tiempoRespuestaBase: 1.2 },
      'Baja': { transaccionesBase: 1500, tiempoRespuestaBase: 1.5 },
      'Informativa': { transaccionesBase: 800, tiempoRespuestaBase: 2.0 },
    };

    return configs[severidad] || configs['Media'];
  }

  /**
   * Calcula el patrón de errores basado en el gráfico
   * Pico alto en el medio (around 0.4-0.6), luego decrece
   */
  private calculateErrorPattern(progress: number): number {
    if (progress < 0.3) {
      // Inicio: bajo nivel de errores
      return 0.2 + (progress * 2); // 0.2 a 0.8
    } else if (progress < 0.6) {
      // Pico de la incidencia
      return 2 + Math.sin((progress - 0.3) * Math.PI * 3) * 5; // Pico de hasta 7x
    } else {
      // Resolución gradual
      return Math.max(0.1, 2 * (1 - progress)); // Decrece gradualmente
    }
  }

  /**
   * Calcula el impacto en el rendimiento
   */
  private calculatePerformancePattern(progress: number): number {
    if (progress < 0.3) {
      return 1 + (progress * 2); // Degradación gradual
    } else if (progress < 0.6) {
      return 2 + Math.sin((progress - 0.3) * Math.PI * 3) * 3; // Pico de lentitud
    } else {
      return Math.max(1, 2 * (1.5 - progress)); // Mejora gradual
    }
  }

  /**
   * Limpia todas las métricas de una incidencia
   */
  async clearMetricsForIncidencia(incidenciaId: string): Promise<void> {
    await this.metricRepository.delete({ incidenciaId });
  }

  /**
   * Obtiene estadísticas agregadas para todas las incidencias
   */
  async getGlobalStats() {
    const stats = await this.metricRepository
      .createQueryBuilder('metric')
      .select([
        'COUNT(*) as totalMetrics',
        'COUNT(DISTINCT metric.incidenciaId) as incidenciasConMetricas',
        'AVG(metric.transaccionesTotal) as promedioTransacciones',
        'AVG(metric.tiempoRespuestaPromedio) as promedioTiempoRespuesta',
        'AVG(metric.porcentajeExito) as promedioExito'
      ])
      .getRawOne() as {
        totalMetrics: string;
        incidenciasConMetricas: string;
        promedioTransacciones: string;
        promedioTiempoRespuesta: string;
        promedioExito: string;
      };

    return {
      totalMetrics: parseInt(stats.totalMetrics || '0'),
      incidenciasConMetricas: parseInt(stats.incidenciasConMetricas || '0'),
      promedioTransacciones: parseFloat(stats.promedioTransacciones || '0'),
      promedioTiempoRespuesta: parseFloat(stats.promedioTiempoRespuesta || '0'),
      promedioExito: parseFloat(stats.promedioExito || '0'),
    };
  }
}
