import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { BaselineSeedService } from '../api/baseline/seed/baseline-seed.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  try {
    const baselineSeedService = app.get(BaselineSeedService);
    
    console.log('🧹 Iniciando limpieza de datos baseline...\n');
    await baselineSeedService.clearBaselineData();
    console.log('\n🎉 Proceso de limpieza completado exitosamente');
    
  } catch (error) {
    console.error('💥 Error durante la limpieza:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

void bootstrap();
