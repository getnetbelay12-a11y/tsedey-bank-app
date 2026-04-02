# Backend

NestJS API workspace for the Tsedey Bank PoC.

## Implemented Modules
- `auth`
- `members`
- `payments`
- `loans`
- `loan-workflow`
- `notifications`
- `voting`
- `staff-activity`
- `dashboard`
- `reports`
- `audit`

## Commands
```bash
npm install
npm run build
npm test -- --runInBand
npm run seed:demo
npm run start:dev
```

## Seeded Data
`npm run seed:demo` populates a usable local dataset for:
- member logins: `0911000001` and `0911000002`
- staff logins: `admin.head-office@tsedeybank.com`, `bahirdar.district.manager`, and `bahirdar.branch.manager`
- savings accounts, transactions, school payments, loans, notifications, and an active shareholder vote

## Local Reminder Email Flow

Use these backend settings for the real admin reminder send flow in local mode:

```env
HOST=0.0.0.0
PORT=7012
CLIENT_APP_ORIGIN=http://127.0.0.1:7010,http://localhost:7010
EMAIL_PROVIDER=log
EMAIL_FORCE_TEST_RECIPIENT=write2get@gmail.com
```

Then run:

```bash
cd /Users/getnetbelay/Documents/tsedey_bank_app/backend
npm install
npm run seed:demo
npm run start:dev
```

Quick config/health check:

```bash
cd /Users/getnetbelay/Documents/tsedey_bank_app/backend
npm run doctor:local
```

Terminal verification script:

```bash
cd /Users/getnetbelay/Documents/tsedey_bank_app/backend
npm run verify:reminder
```

Customer-specific loan + insurance reminder verification:

```bash
cd /Users/getnetbelay/Documents/tsedey_bank_app/backend
npm run verify:customer-reminders
```

Optional overrides:

```bash
REMINDER_CUSTOMER_ID=TSEDEY-100001 \
REMINDER_TEST_RECIPIENT=write2get@gmail.com \
npm run verify:customer-reminders
```

Wait for backend health, then verify in one step:

```bash
cd /Users/getnetbelay/Documents/tsedey_bank_app/backend
npm run verify:reminder:wait
```

Start backend + web admin locally, then run the verifier:

```bash
cd /Users/getnetbelay/Documents/tsedey_bank_app/backend
npm run verify:reminder:stack
```

Start backend + web admin + customer app, then run the verifier:

```bash
cd /Users/getnetbelay/Documents/tsedey_bank_app/backend
npm run verify:full-stack
```

Optional overrides:

```bash
REMINDER_API_BASE_URL=http://127.0.0.1:7012 \
REMINDER_STAFF_IDENTIFIER=admin.head-office@tsedeybank.com \
REMINDER_STAFF_PASSWORD=demo-pass \
REMINDER_TEST_RECIPIENT=write2get@gmail.com \
npm run verify:reminder
```

Additional stack overrides:

```bash
REMINDER_WEB_HOST=127.0.0.1 \
REMINDER_WEB_PORT=7010 \
REMINDER_MOBILE_PORT=7011 \
REMINDER_HEALTH_RETRIES=30 \
REMINDER_HEALTH_SLEEP_SECONDS=2 \
npm run verify:full-stack
```

Expected behavior:
- the admin console can `POST /manager/notifications/campaigns/:campaignId/send`
- reminder emails are sent from the backend only
- local email delivery succeeds in log mode and uses `write2get@gmail.com` as the forced test recipient
- backend logs show the resolved recipient and send status

## Environment
See [backend/.env.example](/Users/getnetbelay/Documents/tsedey_bank_app/backend/.env.example).

## Notes
- Uses MongoDB via Mongoose for the PoC
- Keeps workflow history, audit logs, vote responses, and notifications in separate append-friendly collections
- Designed to stay migration-friendly for a future PostgreSQL move
