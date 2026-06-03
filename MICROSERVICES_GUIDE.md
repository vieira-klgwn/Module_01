# Microservices Guide — Fire Extinguisher Management System (FEMS)

> **For beginners.** This guide explains microservices using *this project* as the example.

---

## What is a Monolith?

A **monolith** is one big application that does everything:

```
Browser → ONE NestJS App → ONE Database
              ├── Auth
              ├── Users
              ├── Extinguishers
              ├── Reports
              └── Email
```

**Before this migration**, our backend was a monolith: one `main.ts`, one `app.module.ts`, all features in `backend/src/`.

**Pros:** Simple to build and debug.  
**Cons:** Hard to scale one part independently. One bug can affect everything.

---

## What is a Microservice?

A **microservice** is a small, focused application that does **one job well**.

```
Browser → API Gateway (HTTP :3000)
              ├── User Service         (TCP :4001)
              ├── Fire Extinguisher    (TCP :4002)
              ├── Inspection           (TCP :4003)
              ├── Maintenance          (TCP :4004)
              ├── Notification         (TCP :4005)
              └── Report               (TCP :4006)
                        ↓
                   PostgreSQL (shared)
```

Each service runs in its **own process** with its **own port**.

---

## Why This Project Uses Microservices

The TWZ LTD exam requires:
- Scalable architecture
- Separate concerns (auth, extinguishers, inspections, email, reports)
- RESTful API via an **API Gateway**
- Real email notifications
- Cron jobs for reminders

Microservices satisfy these requirements while teaching you industry patterns.

---

## Our 7 Services

| Service | Port | Responsibility |
|---------|------|----------------|
| **API Gateway** | 3000 (HTTP) | Auth, routing, forwards requests |
| **User Service** | 4001 (TCP) | User CRUD + login/register/JWT support |
| **Fire Extinguisher Service** | 4002 (TCP) | Extinguisher CRUD + status tracking |
| **Inspection Service** | 4003 (TCP) | Schedule/update/cancel inspections |
| **Maintenance Service** | 4004 (TCP) | Log maintenance records |
| **Notification Service** | 4005 (TCP) | Send emails + cron jobs |
| **Report Service** | 4006 (TCP) | Generate reports, PDF, CSV |

---

## How Services Communicate — TCP Transport

We use **NestJS TCP microservices** (beginner-friendly, no Kafka/RabbitMQ).

### Message Patterns

Services don't call URLs. They send a **pattern string** + **payload**:

```typescript
// API Gateway sends to User Service:
this.userClient.send('user.login', { email, password });

// User Service receives:
@MessagePattern('user.login')
login(@Payload() user) { ... }
```

All patterns are defined in `backend/libs/shared/src/patterns.ts`.

### Request Flow (Login Example)

```mermaid
sequenceDiagram
    participant Browser
    participant Gateway as API Gateway :3000
    participant User as User Service :4001

    Browser->>Gateway: POST /auth/login {email, password}
    Gateway->>User: TCP 'user.validate' {email, password}
    User-->>Gateway: user object (or null)
    Gateway->>User: TCP 'user.login' {id, email, role}
    User-->>Gateway: {accessToken, refreshToken}
    Gateway-->>Browser: JWT tokens
```

### Request Flow (Schedule Inspection + Email)

```mermaid
sequenceDiagram
    participant Browser
    participant Gateway as API Gateway
    participant Inspection as Inspection Service
    participant Notification as Notification Service

    Browser->>Gateway: POST /inspections
    Gateway->>Inspection: TCP 'inspection.schedule'
    Inspection-->>Gateway: inspection record
    Gateway->>Notification: TCP 'notification.sendInspection'
    Notification-->>Gateway: {sent: true}
    Gateway-->>Browser: inspection + email sent
```

---

## Project Structure

```
backend/
├── apps/
│   ├── api-gateway/          ← HTTP entry point
│   ├── user-service/         ← TCP microservice
│   ├── fire-extinguisher-service/
│   ├── inspection-service/
│   ├── maintenance-service/
│   ├── notification-service/
│   └── report-service/
├── libs/
│   └── shared/               ← Message patterns + port constants
├── src/                      ← Shared business logic (reused!)
│   ├── auth/
│   ├── user/
│   ├── extinguisher/
│   ├── inspection/
│   ├── maintenance/
│   ├── notifications/
│   ├── reports/
│   └── mail/
└── prisma/                   ← Database schema
```

**Key idea:** Business logic stays in `src/`. Each microservice **imports** it and exposes it via `@MessagePattern`.

---

## How to Start Everything

```bash
cd backend
npm run start:all
```

Or start individually:
```bash
npm run start:gateway
npm run start:user
npm run start:extinguisher
# ... etc
```

Frontend:
```bash
cd frontend
npm run dev    # http://localhost:3005
```

---

## API Gateway Endpoints

| Method | Path | Service |
|--------|------|---------|
| POST | /auth/login | User |
| GET | /extinguishers | Fire Extinguisher |
| POST | /inspections | Inspection + Notification |
| POST | /maintenance | Maintenance + Notification |
| GET | /reports/pdf | Report |
| GET | /reports/csv | Report |
| GET | /mail/test | Notification |

Full docs: http://localhost:3000/api/docs

---

## How to Add a New Microservice (Exam Tip)

1. Create `apps/my-service/src/main.ts` (TCP bootstrap)
2. Create `@MessagePattern` controller
3. Add patterns to `libs/shared/src/patterns.ts`
4. Add port to `libs/shared/src/ports.ts`
5. Register client in `apps/api-gateway/src/microservice-clients.module.ts`
6. Create gateway HTTP controller
7. Add to `nest-cli.json` and `package.json` scripts

---

## Common Issues

| Problem | Fix |
|---------|-----|
| `ECONNREFUSED` on API call | Start the TCP service first |
| `addRpcTarget is not a function` | Run `npm install @nestjs/core@^11.1.24` |
| Email not sending | Check `.env` SMTP_* variables |
| 401 Unauthorized | Login first, pass Bearer token |

---

## Test Accounts (after `npm run seed`)

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | Admin@12345 | ADMIN |
| user@example.com | User@12345 | USER |
| inspector@example.com | Inspector@12345 | INSPECTOR |

---

## Additional Exam Features

For stock reports, extinguisher assignment, role-based access, phone validation, inspection workflow, and UI upgrades, see **[ADDITIONAL_FEATURES.md](./ADDITIONAL_FEATURES.md)**.
