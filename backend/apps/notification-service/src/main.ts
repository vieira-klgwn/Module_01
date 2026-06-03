import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { NotificationServiceModule } from './notification-service.module';
import { SERVICE_HOST, SERVICE_PORTS } from '../../../libs/shared/src/ports';
import { RpcAllExceptionsFilter } from '../../../src/common/rpc-all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    NotificationServiceModule,
    { transport: Transport.TCP, options: { host: SERVICE_HOST, port: SERVICE_PORTS.NOTIFICATION } },
  );
  app.useGlobalFilters(new RpcAllExceptionsFilter());
  await app.listen();
  console.log(`Notification Service (TCP) on ${SERVICE_HOST}:${SERVICE_PORTS.NOTIFICATION}`);
}
bootstrap();
