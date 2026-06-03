// ============================================================================
// API GATEWAY — HTTP entry point (port 3000)
// All frontend requests come here. Gateway authenticates and forwards to TCP services.
// ============================================================================
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import passport from 'passport';
import { ApiGatewayModule } from './api-gateway.module';
import { AllExceptionsFilter } from '../../../src/common/all-exceptions.filter';
import { SERVICE_PORTS } from '../../../libs/shared/src/ports';

async function bootstrap() {
  const app = await NestFactory.create(ApiGatewayModule, { cors: false });

  app.use(helmet());
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3005',
    credentials: true,
  });

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));
  app.useGlobalFilters(new AllExceptionsFilter());
  app.use(passport.initialize());

  const config = new DocumentBuilder()
    .setTitle('FEMS Microservices API')
    .setDescription('Fire Extinguisher Management System — API Gateway')
    .setVersion('2.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));

  const port = SERVICE_PORTS.API_GATEWAY;
  await app.listen(port);
  console.log(`\nAPI Gateway ready on http://localhost:${port}`);
  console.log(`Swagger docs at http://localhost:${port}/api/docs\n`);
}
bootstrap();
