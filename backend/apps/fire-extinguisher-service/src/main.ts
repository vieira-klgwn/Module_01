import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { FireExtinguisherServiceModule } from './fire-extinguisher-service.module';
import { SERVICE_HOST, SERVICE_PORTS } from '../../../libs/shared/src/ports';
import { RpcAllExceptionsFilter } from '../../../src/common/rpc-all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    FireExtinguisherServiceModule,
    { transport: Transport.TCP, options: { host: SERVICE_HOST, port: SERVICE_PORTS.FIRE_EXTINGUISHER } },
  );
  app.useGlobalFilters(new RpcAllExceptionsFilter());
  await app.listen();
  console.log(`Fire Extinguisher Service (TCP) on ${SERVICE_HOST}:${SERVICE_PORTS.FIRE_EXTINGUISHER}`);
}
bootstrap();
