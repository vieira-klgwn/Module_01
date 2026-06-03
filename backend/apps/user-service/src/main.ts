// ============================================================================
// USER SERVICE — TCP microservice entry point (port 4001)
// ============================================================================
import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { UserServiceModule } from './user-service.module';
import { SERVICE_HOST, SERVICE_PORTS } from '../../../libs/shared/src/ports';
import { RpcAllExceptionsFilter } from '../../../src/common/rpc-all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    UserServiceModule,
    {
      transport: Transport.TCP,
      options: { host: SERVICE_HOST, port: SERVICE_PORTS.USER },
    },
  );
  app.useGlobalFilters(new RpcAllExceptionsFilter());
  await app.listen();
  console.log(`User Service (TCP) listening on ${SERVICE_HOST}:${SERVICE_PORTS.USER}`);
}
bootstrap();
