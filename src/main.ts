import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  // Allow the Angular dev server (and any local origin) to call this API.
  app.enableCors();
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
