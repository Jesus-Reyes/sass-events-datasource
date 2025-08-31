import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { MetricsSeedService } from '../api/metrics/seed/metrics-seed.service';

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const metricsSeedService = app.get(MetricsSeedService);
  
  try {
    await metricsSeedService.clear();
    console.log('🎉 Limpieza de métricas completada exitosamente');
  } catch (error) {
    console.error('❌ Error ejecutando limpieza de métricas:', error);
  } finally {
    await app.close();
  }
}

main().catch((error) => {
  console.error('❌ Error fatal:', error);
  process.exit(1);
});
