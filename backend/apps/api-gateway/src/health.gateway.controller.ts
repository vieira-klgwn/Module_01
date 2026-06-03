import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Health')
@Controller()
export class HealthGatewayController {
  @Get()
  health() {
    return {
      status: 'ok',
      service: 'API Gateway',
      message: 'Fire Extinguisher Management System — Microservices Architecture',
      docs: '/api/docs',
    };
  }
}
