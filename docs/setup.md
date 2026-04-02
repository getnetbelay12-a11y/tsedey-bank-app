# Setup

## Backend

```bash
cd backend
npm install
cp .env.development.example .env
npm run build
npm run seed
npm run start:dev
```

Default backend URL:
- `http://localhost:7012`

Default MongoDB:
- `mongodb://localhost:27017/cbe_bank_app`

## Web

```bash
cd web
npm install
VITE_API_BASE_URL=http://localhost:7012 npm run dev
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
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/cbe_bank_app
```

Do not commit Atlas credentials.
