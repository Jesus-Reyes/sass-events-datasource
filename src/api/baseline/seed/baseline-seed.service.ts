import { Injectable } from '@nestjs/common';
import { BaselineService } from '../baseline.service';

@Injectable()
export class BaselineSeedService {
  constructor(private readonly baselineService: BaselineService) {}

  async seedBaselineData(): Promise<void> {
    console.log('🌱 Iniciando generación de datos baseline...');

    // Configuración de canales, sistemas y BUs basada en el proyecto existente
    const canales = [1, 2, 3, 4, 5]; // Web, Móvil, ATM, Sucursal, API
    const sistemas = [
      'Core Banking',
      'Payment Gateway', 
      'Customer Service',
      'ATM Network',
      'Mobile Banking'
    ];
    const busIds = [1, 2, 3]; // Diferentes business units

    // Generar datos para los últimos 30 días
    const fechaFin = new Date();
    const fechaInicio = new Date();
    fechaInicio.setDate(fechaFin.getDate() - 30);

    try {
      const generatedBaselines = await this.baselineService.generateBaselineData(
        fechaInicio,
        fechaFin,
        canales,
        sistemas,
        busIds
      );

      console.log(`✅ Generados ${generatedBaselines.length} registros de baseline`);
      console.log(`📅 Período: ${fechaInicio.toDateString()} a ${fechaFin.toDateString()}`);
      console.log(`🏦 Canales: ${canales.join(', ')}`);
      console.log(`💻 Sistemas: ${sistemas.join(', ')}`);
      console.log(`🏢 BUs: ${busIds.join(', ')}`);

      // Mostrar estadísticas
      const stats = await this.baselineService.getGlobalBaselineStats();
      console.log('\n📊 Estadísticas globales de baseline:');
      console.log(`- Total registros: ${stats.totalRegistros}`);
      console.log(`- Días únicos: ${stats.diasUnicos}`);
      console.log(`- Canales únicos: ${stats.canalesUnicos}`);
      console.log(`- Sistemas únicos: ${stats.sistemasUnicos}`);
      console.log(`- Promedio transacciones: ${stats.promedioTransacciones.toFixed(2)}`);
      console.log(`- Promedio tiempo respuesta: ${stats.promedioTiempoRespuesta.toFixed(3)}s`);
      console.log(`- Promedio éxito: ${stats.promedioExito.toFixed(2)}%`);

    } catch (error) {
      console.error('❌ Error generando datos baseline:', error);
      throw error;
    }
  }

  async clearBaselineData(): Promise<void> {
    console.log('🧹 Limpiando datos baseline...');

    const fechaFin = new Date();
    const fechaInicio = new Date();
    fechaInicio.setDate(fechaFin.getDate() - 60); // Limpiar últimos 60 días

    try {
      await this.baselineService.clearBaselineData(fechaInicio, fechaFin);
      console.log('✅ Datos baseline limpiados correctamente');
    } catch (error) {
      console.error('❌ Error limpiando datos baseline:', error);
      throw error;
    }
  }
}
