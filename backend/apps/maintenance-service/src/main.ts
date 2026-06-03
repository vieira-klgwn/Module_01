import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { MaintenanceServiceModule } from './maintenance-service.module';
import { SERVICE_HOST, SERVICE_PORTS } from '../../../libs/shared/src/ports';
import { RpcAllExceptionsFilter } from '../../../src/common/rpc-all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    MaintenanceServiceModule,
    { transport: Transport.TCP, options: { host: SERVICE_HOST, port: SERVICE_PORTS.MAINTENANCE } },
  );
  app.useGlobalFilters(new RpcAllExceptionsFilter());
  await app.listen();
  console.log(`Maintenance Service (TCP) on ${SERVICE_HOST}:${SERVICE_PORTS.MAINTENANCE}`);
}
bootstrap();
