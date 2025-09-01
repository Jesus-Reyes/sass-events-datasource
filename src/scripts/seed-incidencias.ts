import { NestFactory } from '@nestjs/core';
import { IncidenciaSeed } from '../api/incidencias/seeds/incidencias-seed.service';
import { AppModule } from '../app.module';



async function bootstrap() {
  console.log('🌱 Iniciando aplicación para seed...');
  
  const app = await NestFactory.createApplicationContext(AppModule);
  const incidenciaSeed = app.get(IncidenciaSeed);

  try {
    // Obtener cantidad desde argumentos de línea de comandos
    const count = parseInt(process.argv[2]) || 1000;
    
    console.log(`📦 Generando ${count} incidencias...`);
    await incidenciaSeed.run(count);
    
    console.log('🎉 Seed de incidencias completado exitosamente!');
    
  } catch (error) {
    console.error('❌ Error durante el seed:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

bootstrap().catch(console.error);
