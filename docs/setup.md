# Setup

## Backend

```bash
cd backend
npm install
cp .env.development.example .env
npm run build
npm run seed:demo
npm run start:dev
```

Default backend URL:
- `http://127.0.0.1:7012`

Default MongoDB:
- `mongodb://localhost:27017/tsedey_bank_app`

Default allowed web origins:
- `http://127.0.0.1:7010`
- `http://localhost:7010`
- `http://127.0.0.1:7011`
- `http://localhost:7011`

## Web

```bash
cd web
npm install
VITE_API_BASE_URL=http://127.0.0.1:7012 npm run dev -- --host 127.0.0.1 --port 7010
```

Browser E2E acceptance URL:
- `http://127.0.0.1:7010`

Run the live web acceptance spec:

```bash
cd web
npm run test:e2e -- tests/e2e/kyc-approval.spec.ts
```

## Mobile

```bash
cd mobile
flutter pub get
flutter run --dart-define=API_BASE_URL=http://127.0.0.1:7012
```

## Local Helper

To start backend and web together:

```bash
./infrastructure/start-local-stack.sh --seed
```

To print the equivalent manual commands:

```bash
./infrastructure/run-local-demo.sh
```

## Atlas

Update `backend/.env` with:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/tsedey_bank_app
```

Do not commit Atlas credentials.
