// ============================================================================
// MICROSERVICE CLIENTS — registers TCP connections to all backend services
// ============================================================================
import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { SERVICE_HOST, SERVICE_PORTS, SERVICE_TOKENS } from '../../../libs/shared/src/ports';

const tcpClient = (name: string, port: number) => ({
  name,
  transport: Transport.TCP as const,
  options: { host: SERVICE_HOST, port },
});

@Module({
  imports: [
    ClientsModule.register([
      tcpClient(SERVICE_TOKENS.USER, SERVICE_PORTS.USER),
      tcpClient(SERVICE_TOKENS.FIRE_EXTINGUISHER, SERVICE_PORTS.FIRE_EXTINGUISHER),
      tcpClient(SERVICE_TOKENS.INSPECTION, SERVICE_PORTS.INSPECTION),
      tcpClient(SERVICE_TOKENS.MAINTENANCE, SERVICE_PORTS.MAINTENANCE),
      tcpClient(SERVICE_TOKENS.NOTIFICATION, SERVICE_PORTS.NOTIFICATION),
      tcpClient(SERVICE_TOKENS.REPORT, SERVICE_PORTS.REPORT),
    ]),
  ],
  exports: [ClientsModule],
})
export class MicroserviceClientsModule {}
