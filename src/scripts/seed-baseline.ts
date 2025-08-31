import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { BaselineSeedService } from '../api/baseline/seed/baseline-seed.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  try {
    const baselineSeedService = app.get(BaselineSeedService);
    
    console.log('🚀 Iniciando generación de datos baseline...\n');
    await baselineSeedService.seedBaselineData();
    console.log('\n🎉 Proceso de seeding completado exitosamente');
    
  } catch (error) {
    console.error('💥 Error durante el seeding:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

void bootstrap();
