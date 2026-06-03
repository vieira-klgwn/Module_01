# Additional Features Guide — FEMS

> Beginner-friendly documentation for the exam requirements added after the microservices migration.

---

## 1. Stock Reports (Daily / Monthly / Yearly)

### What it means

**"Extinguishers in stock"** is implemented as a **snapshot**: how many extinguishers existed on or before a given date, grouped by their **current status**.

This is practical because the database tracks when each extinguisher was registered (`createdAt`) and its live status (`ACTIVE`, `EXPIRED`, etc.).

### Logic

```
Stock count = extinguishers WHERE createdAt <= end_of_period
Grouped by status: Active, Expired, Under Inspection, Maintenance Required, Serviced
```

| Report   | Period end                         | Extra field              |
|----------|------------------------------------|--------------------------|
| Daily    | End of selected day (23:59:59)     | `registeredToday`        |
| Monthly  | Last day of selected month         | `registeredInMonth`      |
| Yearly   | Dec 31 of selected year            | `registeredInYear`       |

### API endpoints (Admin only)

- `GET /reports/stock/daily?date=2026-06-03`
- `GET /reports/stock/monthly?year=2026&month=6`
- `GET /reports/stock/yearly?year=2026`
- `GET /reports/pdf?from=...&to=...` — PDF export with stock summary
- `GET /reports/csv?from=...&to=...` — CSV export with stock summary

### Example daily response

```json
{
  "date": "2026-06-03",
  "total": 42,
  "active": 30,
  "expired": 3,
  "underInspection": 4,
  "maintenanceRequired": 2,
  "serviced": 3,
  "registeredToday": 1
}
```

---

## 2. Extinguisher Assignment

Admins can assign one user to each extinguisher. A user may have zero, one, or many extinguishers.

### Rules

- One extinguisher → at most one user
- One user → zero or many extinguishers
- Only **ADMIN** can assign, reassign, or remove

### API endpoints

| Method | Endpoint                          | Description        |
|--------|-----------------------------------|--------------------|
| POST   | `/extinguishers/:id/assign-user`  | Assign user        |
| PATCH  | `/extinguishers/:id/assign-user`  | Reassign user      |
| DELETE | `/extinguishers/:id/assign-user`  | Remove assignment  |
| GET    | `/extinguishers/:id/assignee`     | View assignee      |
| GET    | `/users/:id/extinguishers`        | User's extinguishers |

### Example

```bash
POST /extinguishers/5/assign-user
{ "userId": 12 }
```

---

## 3. User Data Isolation

**USER** role sees only data linked to extinguishers assigned to them.

| Area          | USER sees                         | Others see              |
|---------------|-----------------------------------|-------------------------|
| Dashboard     | Own extinguishers + inspections   | Role-appropriate stats  |
| Extinguishers | Assigned only                     | All (Admin/Inspector)   |
| Inspections   | For assigned extinguishers        | Filtered by role        |

Unauthorized access returns **403 Forbidden** (enforced in backend, not just UI).

---

## 4. Role-Based Access Control

| Page            | ADMIN | INSPECTOR | USER |
|-----------------|-------|-----------|------|
| Dashboard       | ✅    | ✅        | ✅   |
| Extinguishers   | ✅    | ✅        | ✅   |
| Inspections     | ✅    | ✅        | ✅   |
| Maintenance     | ✅    | ✅        | ❌   |
| Reports         | ✅    | ❌        | ❌   |
| Notifications   | ✅    | ❌        | ❌   |
| Users           | ✅    | ❌        | ❌   |
| Profile         | ✅    | ✅        | ✅   |

Protected at:
- Frontend: sidebar, mobile menu, route guard (`canAccess()`)
- Backend: `@Roles()` guards on gateway controllers

---

## 5. Inspection Workflow & Permissions

### Statuses

`SCHEDULED` → `IN_PROGRESS` → `COMPLETED`  
`SCHEDULED` → `MISSED`  
`SCHEDULED` → `CANCELLED`

Invalid transitions are rejected with **400 Bad Request**.

### Who can do what

| Action              | ADMIN | INSPECTOR | USER |
|---------------------|-------|-----------|------|
| View inspections    | ✅    | ✅        | ✅ (own) |
| Schedule inspection | ✅    | ✅        | ✅ (assigned extinguishers) |
| Update status       | ❌    | ✅        | ❌   |
| Edit notes/date     | ✅    | ✅        | ❌   |

Status updates use `PATCH /inspections/:id/status` — **INSPECTOR only**.

---

## 6. Rwanda Phone Validation

### Format

```
+250 + (78|79|72|73) + 7 digits
```

### Valid examples

- `+250788600099`
- `+250796852943`
- `+250728123456`
- `+250739999999`

### Invalid examples

- `0788600099` (missing +250)
- `250788600099` (missing +)
- `+250711111111` (wrong prefix)
- `+25078012345` (too short)

### Where validated

- **Backend**: `@IsRwandaPhone()` decorator on DTOs (`register`, `create-user`, `update-user`)
- **Frontend**: `PhoneInput` component + `isValidRwandaPhone()` helper
- Letters and special characters are blocked in the input

Regex: `/^\+250(78|79|72|73)\d{7}$/`

---

## 7. Password Visibility Toggle

All password fields use the shared `PasswordInput` component:

- Login, Register, Reset Password, Change Password (Profile), User forms (Admin)

Features:
- Eye icon toggles show/hide
- Accessible `aria-label` ("Show password" / "Hide password")
- Works on desktop and mobile

---

## 8. Extinguisher Details Page

Route: `/dashboard/extinguishers/[id]`

Shows serial number, location, type, size, dates, status, assigned user, inspection history, maintenance history, and compliance status.

Role actions:
- **Admin**: Edit, Delete, Assign User
- **Inspector**: Schedule Inspection, Log Maintenance
- **User**: View only (assigned extinguishers)

---

## 9. Dashboard Charts

Uses **Recharts**. Charts vary by role:

- **Admin**: Status pie chart, inspection trends, maintenance activity
- **Inspector**: Assigned / completed / pending inspections
- **User**: Only assigned extinguisher stats — never system-wide numbers

---

## Test Accounts

After `npm run seed`:

| Email                  | Password       | Role      |
|------------------------|----------------|-----------|
| admin@example.com      | Admin@12345    | ADMIN     |
| inspector@example.com  | Inspector@12345| INSPECTOR |
| user@example.com       | User@12345     | USER      |

---

## Applying the MISSED Status Migration

```bash
cd backend
npx prisma migrate deploy
npx prisma generate
```

Or run manually:

```sql
ALTER TYPE "InspectionStatus" ADD VALUE IF NOT EXISTS 'MISSED';
```
