# Exam Template Guide — Reuse FEMS for Any RCA Exam

This project is designed as a **reusable template**. Follow this guide to convert it into any management system for your RCA practical exam.

---

## Template Architecture (Always the Same)

```
API Gateway (HTTP) → Microservices (TCP) → PostgreSQL
```

The **structure never changes**. Only names and fields change.

---

## Conversion Checklist

For ANY new exam domain, follow these steps in order:

### Step 1 — Rename the Domain Entity (Core Resource)

| FEMS (this project) | Hospital | Student | Library | Inventory | School | Banking |
|---------------------|----------|---------|---------|-----------|--------|---------|
| Fire Extinguisher | Patient | Student | Book | Product | Pupil | Account |
| Inspection | Appointment | Enrollment | Borrowing | Stock Check | Exam | Transaction |
| Maintenance | Treatment | Grade | Return | Restock | Assignment | Transfer |
| ExtinguisherStatus | PatientStatus | StudentStatus | BookStatus | StockStatus | PupilStatus | AccountStatus |

### Step 2 — Prisma Models (`backend/prisma/schema.prisma`)

| Rename | From | To (Hospital example) |
|--------|------|----------------------|
| Model | `Extinguisher` | `Patient` |
| Model | `Inspection` | `Appointment` |
| Model | `Maintenance` | `Treatment` |
| Enum | `ExtinguisherStatus` | `PatientStatus` |
| Fields | `serialNumber, location, type, size` | `patientId, ward, bloodType, age` |

**Example — Hospital Patient model:**
```prisma
model Patient {
  id           Int            @id @default(autoincrement())
  patientId    String         @unique    // was serialNumber
  ward         String                    // was location
  bloodType    String                    // was type
  age          Int                       // was size
  admissionDate DateTime?                 // was installationDate
  status       PatientStatus  @default(ACTIVE)
  // ... keep createdAt, updatedAt
}
```

### Step 3 — Microservice Names

| FEMS Service | Hospital | Student | Library |
|--------------|----------|---------|---------|
| `fire-extinguisher-service` | `patient-service` | `student-service` | `book-service` |
| `inspection-service` | `appointment-service` | `enrollment-service` | `borrowing-service` |
| `maintenance-service` | `treatment-service` | `grade-service` | `return-service` |

**Files to rename:**
```
apps/fire-extinguisher-service/  →  apps/patient-service/
apps/inspection-service/         →  apps/appointment-service/
apps/maintenance-service/        →  apps/treatment-service/
```

Update `nest-cli.json`, `package.json` scripts, and `libs/shared/src/ports.ts`.

### Step 4 — Message Patterns (`libs/shared/src/patterns.ts`)

```typescript
// FEMS:
EXTINGUISHER_PATTERNS = { FIND_ALL: 'extinguisher.findAll', ... }

// Hospital:
PATIENT_PATTERNS = { FIND_ALL: 'patient.findAll', ... }
```

### Step 5 — Business Logic (`backend/src/`)

| FEMS folder | Hospital | Action |
|-------------|----------|--------|
| `src/extinguisher/` | `src/patient/` | Rename folder + update Prisma calls |
| `src/inspection/` | `src/appointment/` | Rename + update relations |
| `src/maintenance/` | `src/treatment/` | Rename + update fields |
| `src/user/` | `src/user/` | Usually stays the same |
| `src/auth/` | `src/auth/` | Usually stays the same |
| `src/reports/` | `src/reports/` | Update queries for new models |
| `src/notifications/` | `src/notifications/` | Update email templates |

### Step 6 — DTOs

| FEMS DTO | Hospital DTO |
|----------|-------------|
| `CreateExtinguisherDto` | `CreatePatientDto` |
| `CreateInspectionDto` | `CreateAppointmentDto` |
| `CreateMaintenanceDto` | `CreateTreatmentDto` |

Update field names inside each DTO file.

### Step 7 — API Gateway Controllers (`apps/api-gateway/src/`)

| FEMS controller | Hospital controller | Route |
|-----------------|---------------------|-------|
| `extinguishers.gateway.controller.ts` | `patients.gateway.controller.ts` | `/patients` |
| `inspections.gateway.controller.ts` | `appointments.gateway.controller.ts` | `/appointments` |
| `maintenance.gateway.controller.ts` | `treatments.gateway.controller.ts` | `/treatments` |

### Step 8 — Frontend Pages (`frontend/app/dashboard/`)

| FEMS page | Hospital page | Route |
|-----------|---------------|-------|
| `extinguishers/page.tsx` | `patients/page.tsx` | `/dashboard/patients` |
| `inspections/page.tsx` | `appointments/page.tsx` | `/dashboard/appointments` |
| `maintenance/page.tsx` | `treatments/page.tsx` | `/dashboard/treatments` |

Update `Sidebar.tsx` navigation links.

### Step 9 — Roles (usually stay similar)

| FEMS | Hospital | Library |
|------|----------|---------|
| ADMIN | ADMIN / Doctor | ADMIN / Librarian |
| INSPECTOR | Nurse | Librarian |
| USER | Patient | Member |

---

## Quick Reference — All 6 Exam Domains

### Hospital Management System
- **Core entity:** Patient (ward, bloodType, age, admissionDate)
- **Scheduling:** Appointment (patient + doctor + date + time)
- **Logging:** Treatment (patient + nurse + diagnosis + medication)
- **Reports:** Admissions, discharges, appointments by department

### Student Management System
- **Core entity:** Student (studentId, faculty, program, year)
- **Scheduling:** Enrollment (student + course + semester)
- **Logging:** Grade (student + course + score + examiner)
- **Reports:** Enrollments, grades, graduation rates

### Library Management System
- **Core entity:** Book (isbn, title, author, category)
- **Scheduling:** Borrowing (book + member + borrowDate + returnDate)
- **Logging:** Return (book + condition + fine)
- **Reports:** Overdue books, popular titles, member activity

### Inventory System
- **Core entity:** Product (sku, name, category, quantity)
- **Scheduling:** Stock Check (product + warehouse + date)
- **Logging:** Restock (product + quantity + supplier)
- **Reports:** Low stock, restock history, warehouse summary

### School Management System
- **Core entity:** Pupil (pupilId, class, grade, parentContact)
- **Scheduling:** Exam (pupil + subject + date + room)
- **Logging:** Assignment (pupil + subject + score + teacher)
- **Reports:** Exam results, attendance, class performance

### Banking System
- **Core entity:** Account (accountNumber, type, balance, branch)
- **Scheduling:** Transaction (account + type + amount + date)
- **Logging:** Transfer (fromAccount + toAccount + amount)
- **Reports:** Daily transactions, account summaries, fraud alerts

---

## What NEVER Changes

These files/patterns work for **every** exam:

| Component | Location |
|-----------|----------|
| API Gateway pattern | `apps/api-gateway/` |
| User Service + Auth | `apps/user-service/`, `src/auth/` |
| Notification Service | `apps/notification-service/` |
| TCP communication | `libs/shared/src/patterns.ts` |
| JWT authentication | `src/auth/jwt.strategy.ts` |
| Pagination pattern | `{ data, meta: { total, page, limit, totalPages } }` |
| Frontend CRUD template | Copy `extinguishers/page.tsx` |
| PDF/CSV export | `src/reports/reports.service.ts` |
| Cron jobs | `src/notifications/notifications.service.ts` |
| Mail sending | `src/mail/mail.service.ts` |

---

## Exam Day Workflow

1. **Read the exam question** — identify the core entity and 3-4 operations
2. **Rename Prisma models** — run `npx prisma migrate dev`
3. **Rename service folders** — update nest-cli.json
4. **Update message patterns** — find/replace in patterns.ts
5. **Update DTOs** — change field names
6. **Update gateway routes** — change HTTP paths
7. **Copy frontend page** — rename extinguishers → your entity
8. **Update Sidebar** — change navigation labels
9. **Run `npm run start:all`** — test everything
10. **Run `npm run seed`** — create test accounts

**Time estimate:** 2-3 hours if you know this template well.

---

## Files Changed Per Exam (Summary)

| Layer | Files to modify |
|-------|----------------|
| Database | `prisma/schema.prisma`, migration |
| Shared | `libs/shared/src/patterns.ts`, `ports.ts` |
| Business logic | `src/{entity}/`, `src/inspection/`, `src/maintenance/` |
| Microservices | `apps/{entity}-service/` |
| Gateway | `apps/api-gateway/src/{entity}.gateway.controller.ts` |
| Frontend | `frontend/app/dashboard/{entity}/page.tsx`, `Sidebar.tsx` |
| Docs | Update entity names in guides |

Good luck with your RCA exam!
