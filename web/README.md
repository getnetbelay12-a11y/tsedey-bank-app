# Web

React workspace for staff, manager, and admin dashboards covering workflow operations, governance, reporting, and audit visibility.

## Local Start

Point the web app to the running backend before starting Vite:

```bash
cd /Users/getnetbelay/Documents/tsedey_bank_app/web
cat > .env.local <<'EOF'
VITE_API_BASE_URL=http://127.0.0.1:7012
EOF
npm install
npm run dev -- --host 127.0.0.1 --port 7010
```

Open:

```text
http://127.0.0.1:7010/?preview=admin
```

For the reminder email flow to work locally, also keep the backend running on `http://127.0.0.1:7012` with:

```env
CLIENT_APP_ORIGIN=http://127.0.0.1:7010,http://localhost:7010
EMAIL_PROVIDER=log
EMAIL_FORCE_TEST_RECIPIENT=write2get@gmail.com
```
