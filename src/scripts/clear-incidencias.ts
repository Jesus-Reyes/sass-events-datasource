import { NestFactory } from '@nestjs/core';
import { IncidenciaSeed } from 'src/api/incidencias/seeds/incidencias-seed.service';
import { AppModule } from 'src/app.module';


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

bootstrap();