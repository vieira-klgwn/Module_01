import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { ReportServiceModule } from './report-service.module';
import { SERVICE_HOST, SERVICE_PORTS } from '../../../libs/shared/src/ports';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    ReportServiceModule,
    { transport: Transport.TCP, options: { host: SERVICE_HOST, port: SERVICE_PORTS.REPORT } },
  );
  await app.listen();
  console.log(`Report Service (TCP) on ${SERVICE_HOST}:${SERVICE_PORTS.REPORT}`);
}
bootstrap();
