import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaselineService } from '../baseline.service';
import { Incidencia } from '../../incidencias/entities/incidencia.entity';

@Injectable()
export class BaselineSeedNewService {
  constructor(
    @InjectRepository(Incidencia)
    private incidenciaRepository: Repository<Incidencia>,
    private readonly baselineService: BaselineService,
  ) {}

  async run(): Promise<void> {
    console.log('🚀 Iniciando seed de baseline POR INCIDENCIA...');

    // Obtener todas las incidencias para generar baseline específico para cada una
    const incidencias = await this.incidenciaRepository.find({
      order: { impactoInicio: 'ASC' }
    });
    
    if (incidencias.length === 0) {
      console.log('⚠️  No se encontraron incidencias. Ejecute primero el seed de incidencias.');
      return;
    }

    console.log(`📊 Encontradas ${incidencias.length} incidencias para generar baseline específico`);

    // Calcular estimación más precisa
    let totalEstimado = 0;
    for (const incidencia of incidencias) {
      const diasIncidencia = this.getDaysBetween(
        new Date(incidencia.impactoInicio.getTime() - 24 * 60 * 60 * 1000), // -1 día
        new Date(incidencia.impactoFin.getTime() + 24 * 60 * 60 * 1000)     // +1 día
      );
      totalEstimado += diasIncidencia * 24; // 24 horas por día, 1 registro por hora
    }

    console.log(`📊 Estimación: ~${totalEstimado} registros baseline total`);
    console.log(`📈 Promedio estimado: ${Math.round(totalEstimado / incidencias.length)} registros por incidencia`);

    let totalBaselinesGenerados = 0;
    
    try {
      console.log(`⏳ Iniciando generación de baseline por incidencia...`);
      const startTime = Date.now();
      
      for (let i = 0; i < incidencias.length; i++) {
        const incidencia = incidencias[i];
        console.log(`\n📋 [${i + 1}/${incidencias.length}] Procesando incidencia: ${incidencia.folio}`);
        
        // Generar baseline para esta incidencia específica
        const baselineCount = await this.generateBaselineForIncidencia(incidencia);
        totalBaselinesGenerados += baselineCount;
        
        console.log(`  ✅ ${baselineCount} registros baseline generados para ${incidencia.folio}`);
      }

      const endTime = Date.now();
      const duration = Math.round((endTime - startTime) / 1000);

      console.log(`\n✅ Completado! ${totalBaselinesGenerados} registros baseline generados en ${duration} segundos`);
      console.log(`📈 Promedio: ${Math.round(totalBaselinesGenerados / incidencias.length)} registros por incidencia`);
      console.log(`⚡ Velocidad promedio: ${Math.round(totalBaselinesGenerados / duration)} registros/segundo`);

      // Mostrar estadísticas
      await this.showStatistics();

    } catch (error) {
      console.error('❌ Error generando datos baseline:', error instanceof Error ? error.message : String(error));
      throw error;
    }
  }

  /**
   * Genera baseline específico para una incidencia
   * Rango: ±1 día del período de impacto de la incidencia
   */
  private async generateBaselineForIncidencia(incidencia: Incidencia): Promise<number> {
    // Calcular rango de fechas: 1 día antes del impacto hasta 1 día después del fin
    const fechaInicio = new Date(incidencia.impactoInicio);
    fechaInicio.setDate(fechaInicio.getDate() - 1); // 1 día antes
    
    const fechaFin = new Date(incidencia.impactoFin);
    fechaFin.setDate(fechaFin.getDate() + 1); // 1 día después

    // Solo generar para el canal, sistema y BU de esta incidencia específica
    const canales = [incidencia.canalCfsId];
    const sistemas = [incidencia.fuenteSistema];
    const busIds = [incidencia.buId];

    const totalDias = this.getDaysBetween(fechaInicio, fechaFin);
    console.log(`  📅 Rango: ${fechaInicio.toDateString()} a ${fechaFin.toDateString()} (${totalDias} días)`);
    console.log(`  🏦 Canal: ${incidencia.canalCfsId}, Sistema: ${incidencia.fuenteSistema}, BU: ${incidencia.buId}`);
    console.log(`  📊 Estimado: ${totalDias * 24} registros (24 horas/día)`);

    // Limpiar baseline existente para esta incidencia
    await this.baselineService.clearBaselineForIncidencia(incidencia.id);

    // Generar nuevos datos baseline
    const baselines = await this.baselineService.generateBaselineDataForIncidencia(
      incidencia.id,
      fechaInicio,
      fechaFin,
      canales,
      sistemas,
      busIds
    );

    return baselines.length;
  }

  async clear(): Promise<void> {
    console.log('🧹 Limpiando todos los datos baseline...');

    try {
      await this.baselineService.clearAllBaselineData();
      console.log('✅ Todos los datos baseline han sido eliminados');
    } catch (error) {
      console.error('❌ Error limpiando datos baseline:', error);
      throw error;
    }
  }

  private async showStatistics() {
    const stats = await this.baselineService.getGlobalBaselineStats();
    
    console.log('\n📈 Estadísticas de baseline generadas:');
    console.log(`Total registros: ${stats.totalRegistros}`);
    console.log(`Días únicos: ${stats.diasUnicos}`);
    console.log(`Canales únicos: ${stats.canalesUnicos}`);
    console.log(`Sistemas únicos: ${stats.sistemasUnicos}`);
    console.log(`Promedio transacciones: ${stats.promedioTransacciones.toFixed(2)}`);
    console.log(`Tiempo respuesta promedio: ${stats.promedioTiempoRespuesta.toFixed(3)}s`);
    console.log(`Porcentaje éxito promedio: ${stats.promedioExito.toFixed(2)}%`);
  }

  private getDaysBetween(startDate: Date, endDate: Date): number {
    const timeDiff = endDate.getTime() - startDate.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }
}
