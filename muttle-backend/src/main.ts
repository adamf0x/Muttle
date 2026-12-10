import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import * as express from 'express';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    instrument: ObserveInstrument,
  });
  app.enableCors({
    origin: [
      'http://localhost:5173',  
      'http://127.0.0.1:5173', 
      'https://muttle.adam-fox.com'
    ],
    credentials: true
  });
  app.use(helmet());
  app.use(cookieParser());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));
  await app.listen(process.env.PORT ?? 3000, process.env.IP ?? '127.0.0.1');
}
await bootstrap();
