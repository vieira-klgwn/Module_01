# Cron Jobs Guide — FEMS Microservices

---

## What Are Cron Jobs?

A **cron job** is a task that runs **automatically on a schedule**.

Think of it like an alarm clock for your code:
- "Every day at 8 AM, check for expired extinguishers"
- "Every Monday at 9 AM, email the admin a weekly summary"

You don't click a button — the server runs these tasks by itself.

---

## Why Are Cron Jobs Used?

In FEMS, cron jobs handle:

1. **Expiry reminders** — email users 7 days before their extinguisher expires
2. **Mark expired** — update status to EXPIRED when past expiry date
3. **Weekly summary** — email admin with inspection/maintenance counts

Without cron jobs, you'd have to manually check every day. That's not scalable.

---

## Cron Schedule Syntax

NestJS uses standard cron syntax via `@nestjs/schedule`:

```
* * * * *
│ │ │ │ │
│ │ │ │ └── Day of week (0-7, 0 and 7 = Sunday)
│ │ │ └──── Month (1-12)
│ │ └────── Day of month (1-31)
│ └──────── Hour (0-23)
└────────── Minute (0-59)
```

### Examples

| Expression | Meaning |
|------------|---------|
| `0 8 * * *` | Every day at 8:00 AM |
| `0 9 * * 1` | Every Monday at 9:00 AM |
| `*/15 * * * *` | Every 15 minutes |
| `0 0 1 * *` | First day of every month at midnight |

---

## Our Cron Jobs

Located in: `backend/src/notifications/notifications.service.ts`

### 1. Expiry Check — `@Cron('0 8 * * *')`

```typescript
@Cron('0 8 * * *')  // Every day at 8 AM
async checkExpirations() {
  // 1. Find all extinguishers with expiry dates
  // 2. If 7 days left → send reminder email
  // 3. If past expiry → mark as EXPIRED + alert admin
}
```

### 2. Weekly Summary — `@Cron('0 9 * * 1')`

```typescript
@Cron('0 9 * * 1')  // Every Monday at 9 AM
async weeklySummary() {
  // Count inspections, maintenance, expired extinguishers from last 7 days
  // Email summary to admin
}
```

---

## How Cron Jobs Work in This Project

```mermaid
flowchart TD
    A[Notification Service starts] --> B[ScheduleModule.forRoot]
    B --> C[Cron scheduler runs in background]
    C --> D{Time matches cron?}
    D -->|Yes| E[checkExpirations or weeklySummary]
    E --> F[Query PostgreSQL via Prisma]
    F --> G[Send email via MailService]
    D -->|No| C
```

The cron runs inside the **Notification Service** because that service owns email sending.

---

## How to Create a New Cron Job

### Step 1 — Add to NotificationsService (or any @Injectable in a module with ScheduleModule)

```typescript
import { Cron } from '@nestjs/schedule';

@Injectable()
export class NotificationsService {
  @Cron('0 6 * * *')  // Every day at 6 AM
  async myNewJob() {
    console.log('Running my new cron job...');
    // Your logic here
  }
}
```

### Step 2 — Ensure ScheduleModule is imported

In `apps/notification-service/src/notification-service.module.ts`:

```typescript
imports: [
  ScheduleModule.forRoot(),  // ← Required!
  // ...
],
```

### Step 3 — Restart the Notification Service

```bash
npm run start:notification
```

---

## How to Modify Cron Jobs

| Want to... | Do this |
|------------|---------|
| Change time | Edit the cron string: `@Cron('0 10 * * *')` = 10 AM |
| Disable temporarily | Comment out `@Cron(...)` decorator |
| Test quickly | Use `@Cron('* * * * *')` (every minute) — **remove before exam!** |
| Add new job | Copy an existing `@Cron` method pattern |

---

## Testing Cron Jobs Manually

You can't easily "trigger" a cron from the browser. Options:

1. **Temporarily set to every minute:** `@Cron('* * * * *')`
2. **Call the method directly** in a test script
3. **Check logs** — the service logs `"Running expiry check cron job..."`

---

## Important Notes for the Exam

- Cron jobs run only while the **Notification Service** is running
- Emails use real SMTP from `.env` (SMTP_HOST, SMTP_USER, SMTP_PASSWORD)
- Don't use `@Cron('* * * * *')` in production — it spams emails every minute!
- Document your cron jobs in your exam report
