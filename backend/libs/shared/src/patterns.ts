// ============================================================================
// MESSAGE PATTERNS — the "vocabulary" microservices use to talk over TCP
// ============================================================================
// In NestJS TCP microservices, one service SENDS a pattern string + payload.
// The receiving service has @MessagePattern('pattern.here') handlers.
// Think of patterns like function names over the network.
// ============================================================================

/** User Service + Auth patterns */
export const USER_PATTERNS = {
  FIND_ALL: 'user.findAll',
  FIND_ONE: 'user.findOne',
  CREATE: 'user.create',
  UPDATE: 'user.update',
  REMOVE: 'user.remove',
  VALIDATE: 'user.validate',
  REGISTER: 'user.register',
  LOGIN: 'user.login',
  LOGOUT: 'user.logout',
  REFRESH: 'user.refresh',
  FORGOT_PASSWORD: 'user.forgotPassword',
  RESET_PASSWORD: 'user.resetPassword',
  FIND_BY_EMAIL: 'user.findByEmail',
} as const;

/** Fire Extinguisher Service patterns */
export const EXTINGUISHER_PATTERNS = {
  FIND_ALL: 'extinguisher.findAll',
  FIND_ONE: 'extinguisher.findOne',
  CREATE: 'extinguisher.create',
  UPDATE: 'extinguisher.update',
  REMOVE: 'extinguisher.remove',
  STATS: 'extinguisher.stats',
  CHECK_EXPIRED: 'extinguisher.checkExpired',
  MARK_EXPIRED: 'extinguisher.markExpired',
} as const;

/** Inspection Service patterns */
export const INSPECTION_PATTERNS = {
  FIND_ALL: 'inspection.findAll',
  FIND_ONE: 'inspection.findOne',
  SCHEDULE: 'inspection.schedule',
  UPDATE: 'inspection.update',
  CANCEL: 'inspection.cancel',
} as const;

/** Maintenance Service patterns */
export const MAINTENANCE_PATTERNS = {
  FIND_ALL: 'maintenance.findAll',
  FIND_ONE: 'maintenance.findOne',
  CREATE: 'maintenance.create',
  UPDATE: 'maintenance.update',
} as const;

/** Notification Service patterns */
export const NOTIFICATION_PATTERNS = {
  SEND_EMAIL: 'notification.sendEmail',
  SEND_PASSWORD_RESET: 'notification.sendPasswordReset',
  SEND_INSPECTION: 'notification.sendInspection',
  SEND_MAINTENANCE: 'notification.sendMaintenance',
  SEND_REMINDER: 'notification.sendReminder',
  SEND_TEST: 'notification.sendTest',
} as const;

/** Report Service patterns */
export const REPORT_PATTERNS = {
  DASHBOARD: 'report.dashboard',
  DAILY: 'report.daily',
  MONTHLY: 'report.monthly',
  YEARLY: 'report.yearly',
  INSPECTION_STATUS: 'report.inspectionStatus',
  EXPIRED: 'report.expired',
  MAINTENANCE_HISTORY: 'report.maintenanceHistory',
  BETWEEN: 'report.between',
  EXPORT_PDF: 'report.exportPdf',
  EXPORT_CSV: 'report.exportCsv',
} as const;
