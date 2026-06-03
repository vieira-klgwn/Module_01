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
  CHANGE_PASSWORD: 'user.changePassword',
  FIND_BY_EMAIL: 'user.findByEmail',
  FIND_EXTINGUISHERS: 'user.findExtinguishers',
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
  ASSIGN_USER: 'extinguisher.assignUser',
  REMOVE_ASSIGNMENT: 'extinguisher.removeAssignment',
  GET_ASSIGNEE: 'extinguisher.getAssignee',
  FIND_BY_USER: 'extinguisher.findByUser',
  FIND_ONE_DETAILED: 'extinguisher.findOneDetailed',
} as const;

/** Inspection Service patterns */
export const INSPECTION_PATTERNS = {
  FIND_ALL: 'inspection.findAll',
  FIND_ONE: 'inspection.findOne',
  SCHEDULE: 'inspection.schedule',
  UPDATE: 'inspection.update',
  UPDATE_STATUS: 'inspection.updateStatus',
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
  SEND_POLICE_EXPIRED: 'notification.sendPoliceExpired',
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
  DASHBOARD_CHARTS: 'report.dashboardCharts',
  STOCK_DAILY: 'report.stockDaily',
  STOCK_MONTHLY: 'report.stockMonthly',
  STOCK_YEARLY: 'report.stockYearly',
} as const;
