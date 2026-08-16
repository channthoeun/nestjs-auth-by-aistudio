// src/main.ts (NestJS)
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({ origin: true, credentials: true });

  // Add '0.0.0.0' as the second parameter:
  await app.listen(3000, '0.0.0.0');
  console.log('🚀 Server running on http://0.0.0.0:3000');
}
bootstrap();
