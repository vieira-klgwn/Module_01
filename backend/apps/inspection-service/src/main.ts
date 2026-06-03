import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { InspectionServiceModule } from './inspection-service.module';
import { SERVICE_HOST, SERVICE_PORTS } from '../../../libs/shared/src/ports';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    InspectionServiceModule,
    { transport: Transport.TCP, options: { host: SERVICE_HOST, port: SERVICE_PORTS.INSPECTION } },
  );
  await app.listen();
  console.log(`Inspection Service (TCP) on ${SERVICE_HOST}:${SERVICE_PORTS.INSPECTION}`);
}
bootstrap();
