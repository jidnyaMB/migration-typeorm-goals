import 'reflect-metadata';
import { useContainer } from 'typeorm';
import { Container } from 'typedi';

// fallbackOnErrors: true → when TypeDI throws ServiceNotFoundError for unregistered classes
// (migration classes, entities, etc.), TypeORM falls back to plain 'new ClassName()'
useContainer(Container, { fallback: true, fallbackOnErrors: true });

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(process.env.PORT ?? 3000);
  console.log(`Billing POC running on port ${process.env.PORT ?? 3000}`);
}
bootstrap();
