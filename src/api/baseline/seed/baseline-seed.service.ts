import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaselineService } from '../baseline.service';
import { Incidencia } from '../../incidencias/entities/incidencia.entity';

@Injectable()
export class BaselineSeedService {
  constructor(
    @InjectRepository(Incidencia)
    private incidenciaRepository: Repository<Incidencia>,
    private readonly baselineService: BaselineService,
  ) {}

  async run(): Promise<void> {
    console.log('🚀 Iniciando seed de baseline...');

    // Obtener todas las incidencias para determinar el rango de fechas
    const incidencias = await this.incidenciaRepository.find({
      order: { impactoInicio: 'ASC' }
    });
    
    if (incidencias.length === 0) {
      console.log('⚠️  No se encontraron incidencias. Ejecute primero el seed de incidencias.');
      return;
    }

    console.log(`📊 Encontradas ${incidencias.length} incidencias para calcular rango de baseline`);

    // Calcular rango de fechas basado en las incidencias
    const fechaInicioMin = new Date(incidencias[0].impactoInicio);
    const fechaFinMax = new Date(incidencias[incidencias.length - 1].impactoFin);
    
    // Extender el rango para incluir días anteriores y posteriores para comparación
    const fechaInicio = new Date(fechaInicioMin);
    fechaInicio.setDate(fechaInicio.getDate() - 14); // 14 días antes
    
    const fechaFin = new Date(fechaFinMax);
    fechaFin.setDate(fechaFin.getDate() + 7); // 7 días después

    // Configuración de canales, sistemas y BUs basada en las incidencias existentes
    const canalesUnicos = [...new Set(incidencias.map(inc => inc.canalCfsId))];
    const sistemasUnicos = [...new Set(incidencias.map(inc => inc.fuenteSistema))];
    const busUnicos = [...new Set(incidencias.map(inc => inc.buId))];

    console.log(`📅 Rango calculado: ${fechaInicio.toDateString()} a ${fechaFin.toDateString()}`);
    console.log(`🏦 Canales encontrados: ${canalesUnicos.join(', ')}`);
    console.log(`💻 Sistemas encontrados: ${sistemasUnicos.join(', ')}`);
    console.log(`🏢 BUs encontradas: ${busUnicos.join(', ')}`);

    // Calcular estimación de registros
    const totalDias = this.getDaysBetween(fechaInicio, fechaFin);
    const registrosPorDia = 24 * canalesUnicos.length * sistemasUnicos.length * busUnicos.length;
    const totalEstimado = totalDias * registrosPorDia;
    
    console.log(`📊 Estimación: ${totalDias} días × ${registrosPorDia} registros/día = ${totalEstimado} registros totales`);
    
    if (totalEstimado > 50000) {
      console.log(`⚠️  ADVERTENCIA: Se generarán ${totalEstimado} registros. Esto puede tomar varios minutos.`);
      console.log(`💡 Considere reducir el rango de fechas si experimenta problemas de memoria.`);
    }
    try {
      console.log(`⏳ Iniciando generación de baseline. Esto puede tomar varios minutos...`);
      const startTime = Date.now();
      
      const generatedBaselines = await this.baselineService.generateBaselineData(
        fechaInicio,
        fechaFin,
        canalesUnicos,
        sistemasUnicos,
        busUnicos
      );

      const endTime = Date.now();
      const duration = Math.round((endTime - startTime) / 1000);

      console.log(`✅ Generados ${generatedBaselines.length} registros de baseline en ${duration} segundos`);
      console.log(`📈 Promedio de registros por día: ${Math.round(generatedBaselines.length / this.getDaysBetween(fechaInicio, fechaFin))}`);
      console.log(`⚡ Velocidad promedio: ${Math.round(generatedBaselines.length / duration)} registros/segundo`);

      // Mostrar estadísticas
      await this.showStatistics();

    } catch (error) {
      console.error('❌ Error generando datos baseline:', error instanceof Error ? error.message : String(error));
      
      if (error instanceof Error && error.message.includes('heap')) {
        console.log('💡 Sugerencias para resolver problemas de memoria:');
        console.log('   • Reducir el rango de fechas');
        console.log('   • Ejecutar: node --max-old-space-size=8192 dist/scripts/seed-baseline.js');
        console.log('   • Dividir la generación en múltiples ejecuciones');
      }
      
      throw error;
    }
  }

  async clear(): Promise<void> {
    console.log('🧹 Limpiando todos los datos baseline...');

    // Obtener rango completo de fechas de incidencias para limpiar baseline relacionado
    const incidencias = await this.incidenciaRepository.find({
      order: { impactoInicio: 'ASC' }
    });

    if (incidencias.length > 0) {
      const fechaInicioMin = new Date(incidencias[0].impactoInicio);
      const fechaFinMax = new Date(incidencias[incidencias.length - 1].impactoFin);
      
      // Extender el rango para limpiar completamente
      fechaInicioMin.setDate(fechaInicioMin.getDate() - 30);
      fechaFinMax.setDate(fechaFinMax.getDate() + 30);

      try {
        await this.baselineService.clearBaselineData(fechaInicioMin, fechaFinMax);
        console.log('✅ Todos los datos baseline han sido eliminados');
      } catch (error) {
        console.error('❌ Error limpiando datos baseline:', error);
        throw error;
      }
    } else {
      console.log('⚠️  No se encontraron incidencias para determinar rango de limpieza');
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
