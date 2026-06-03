// ============================================================================
// SERVICE PORTS — each microservice listens on its own TCP port
// ============================================================================
// The API Gateway (HTTP port 3000) connects to these TCP ports.
// Only change these if a port is already in use on your machine.
// ============================================================================

export const SERVICE_HOST = process.env.MICROSERVICE_HOST || '127.0.0.1';

export const SERVICE_PORTS = {
  /** HTTP entry point — not TCP */
  API_GATEWAY: Number(process.env.PORT) || 3000,
  USER: Number(process.env.USER_SERVICE_PORT) || 4001,
  FIRE_EXTINGUISHER: Number(process.env.EXTINGUISHER_SERVICE_PORT) || 4002,
  INSPECTION: Number(process.env.INSPECTION_SERVICE_PORT) || 4003,
  MAINTENANCE: Number(process.env.MAINTENANCE_SERVICE_PORT) || 4004,
  NOTIFICATION: Number(process.env.NOTIFICATION_SERVICE_PORT) || 4005,
  REPORT: Number(process.env.REPORT_SERVICE_PORT) || 4006,
} as const;

/** Client registration tokens used in ClientsModule.register() */
export const SERVICE_TOKENS = {
  USER: 'USER_SERVICE',
  FIRE_EXTINGUISHER: 'EXTINGUISHER_SERVICE',
  INSPECTION: 'INSPECTION_SERVICE',
  MAINTENANCE: 'MAINTENANCE_SERVICE',
  NOTIFICATION: 'NOTIFICATION_SERVICE',
  REPORT: 'REPORT_SERVICE',
} as const;
