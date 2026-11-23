import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.enableCors({
    origin: 'http://192.168.4.27:5173',
    credentials: true
  });
  app.use([helmet(), cookieParser()]);
  await app.listen(process.env.PORT ?? 3000, process.env.IP ?? '192.168.4.27');
}
await bootstrap();
