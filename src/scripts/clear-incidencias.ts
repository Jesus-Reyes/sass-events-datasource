import { NestFactory } from '@nestjs/core';
import { IncidenciaSeed } from '../api/incidencias/seeds/incidencias-seed.service';
import { AppModule } from '../app.module';


async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const incidenciaSeed = app.get(IncidenciaSeed);

  try {
    await incidenciaSeed.clear();
    console.log('🎉 Limpieza completada!');
  } catch (error) {
    console.error('❌ Error durante la limpieza:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

bootstrap().catch(console.error);