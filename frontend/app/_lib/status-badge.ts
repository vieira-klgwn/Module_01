export function statusBadgeClass(status: string): string {
  switch (status) {
    case "ACTIVE":
    case "COMPLETED":
    case "SERVICED":
      return "badge badge-green";
    case "EXPIRED":
    case "MISSED":
      return "badge badge-red";
    case "UNDER_INSPECTION":
    case "IN_PROGRESS":
    case "SCHEDULED":
      return "badge badge-blue";
    case "MAINTENANCE_REQUIRED":
      return "badge badge-amber";
    default:
      return "badge badge-slate";
  }
}
