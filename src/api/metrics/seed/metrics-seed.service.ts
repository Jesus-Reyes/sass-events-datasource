import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MetricsService } from '../metrics.service';
import { Incidencia } from '../../incidencias/entities/incidencia.entity';

@Injectable()
export class MetricsSeedService {
  constructor(
    @InjectRepository(Incidencia)
    private incidenciaRepository: Repository<Incidencia>,
    private metricsService: MetricsService,
  ) {}

  async run() {
    console.log('🚀 Iniciando seed de métricas...');

    // Obtener todas las incidencias
    const incidencias = await this.incidenciaRepository.find();
    
    if (incidencias.length === 0) {
      console.log('⚠️  No se encontraron incidencias. Ejecute primero el seed de incidencias.');
      return;
    }

    console.log(`📊 Encontradas ${incidencias.length} incidencias para generar métricas`);

    let totalMetricsGenerated = 0;

    for (const incidencia of incidencias) {
      try {
        console.log(`📈 Generando métricas para incidencia: ${incidencia.folio}`);
        
        // Calcular intervalos basados en la duración de la incidencia
        const duracion = incidencia.impactoFin.getTime() - incidencia.impactoInicio.getTime();
        const horas = duracion / (1000 * 60 * 60);
        
        // Más intervalos para incidencias más largas (mínimo 20, máximo 100)
        const intervalos = Math.min(100, Math.max(20, Math.floor(horas * 10)));
        
        const metrics = await this.metricsService.generateSimulatedMetrics(
          incidencia.id, 
          intervalos
        );
        
        totalMetricsGenerated += metrics.length;
        console.log(`  ✅ ${metrics.length} métricas generadas`);
        
      } catch (error) {
        console.error(`  ❌ Error generando métricas para ${incidencia.folio}:`, error instanceof Error ? error.message : String(error));
      }
    }

    console.log(`✅ Seed de métricas completado:`);
    console.log(`   • Total de incidencias procesadas: ${incidencias.length}`);
    console.log(`   • Total de métricas generadas: ${totalMetricsGenerated}`);
    console.log(`   • Promedio de métricas por incidencia: ${Math.round(totalMetricsGenerated / incidencias.length)}`);

    // Mostrar estadísticas
    await this.showStatistics();
  }

  async clear() {
    console.log('🧹 Limpiando todas las métricas...');
    
    const incidencias = await this.incidenciaRepository.find();
    
    for (const incidencia of incidencias) {
      await this.metricsService.clearMetricsForIncidencia(incidencia.id);
    }
    
    console.log('✅ Todas las métricas han sido eliminadas');
  }

  private async showStatistics() {
    const stats = await this.metricsService.getGlobalStats();
    
    console.log('\n📈 Estadísticas de métricas generadas:');
    console.log(`Total de métricas: ${stats.totalMetrics}`);
    console.log(`Incidencias con métricas: ${stats.incidenciasConMetricas}`);
    console.log(`Promedio de transacciones: ${stats.promedioTransacciones.toFixed(2)}`);
    console.log(`Tiempo de respuesta promedio: ${stats.promedioTiempoRespuesta.toFixed(3)}s`);
    console.log(`Porcentaje de éxito promedio: ${stats.promedioExito.toFixed(2)}%`);
  }
}
