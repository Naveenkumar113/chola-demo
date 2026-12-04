# Chola Finance Capital

Mobile-first full-stack web application for **Chola Finance Capital** — private property-backed finance exclusively across **Tamil Nadu** (`₹50 Lakhs` to `₹150 Crores`, up to `50%` of property value, no CIBIL check).

## Architecture

- **Public Client Landing & Inquiry Page (`/`)**: React + TypeScript + Tailwind CSS (`src/`). No admin links anywhere in the public UI. Submitting an inquiry sends `POST /api/inquiries` to the backend without opening the applicant's WhatsApp app.
- **Separate Password-Protected Admin Portal (`/admin`)**: JWT-gated login, summary KPIs, instant search & status filters (`New`, `Checked`, `Contacted`), mobile lead cards + desktop table with one-tap `tel:` and `wa.me` actions, and **Enable Mobile Notifications** (`public/sw.js` + `public/manifest.webmanifest`).
- **FastAPI Backend (`backend/`)**:
  - `POST /api/inquiries` — stores inquiry in SQLite (`backend/data/chola_finance.db`), dispatches outbound Meta WhatsApp Cloud API alert to `ADMIN_WHATSAPP_NUMBER` (`919344896035`) with `<FRONTEND_URL>/admin`, and sends Web Push alerts (`pywebpush`) that open `/admin` on tap.
  - `POST /api/admin/login` — verifies `ADMIN_PASSWORD` and issues JWT.
  - `GET /api/admin/inquiries` & `PATCH /api/admin/inquiries/{id}` — JWT-protected inquiry management.
  - `GET /api/push/vapid-public-key`, `POST /api/push/subscribe`, `POST /api/push/test` — Web Push VAPID key & subscription management.

## Local Development

### 1. Start the FastAPI Backend
```powershell
python -m venv backend\.venv
.\backend\.venv\Scripts\pip.exe install -r backend\requirements.txt
copy backend\.env.example backend\.env
.\backend\.venv\Scripts\uvicorn.exe backend.app.main:app --reload --port 8000
```

### 2. Start the Vite Frontend
```powershell
npm install
npm run dev
```

- Public Client Page: `http://localhost:5173/`
- Admin Portal: `http://localhost:5173/admin` (default password in `backend/.env`: `chola@2026`)

## Production Configuration

1. **Backend (`backend/.env` or hosting env vars)**:
   - Set `ADMIN_PASSWORD`, a strong `JWT_SECRET`, and `FRONTEND_URL` (e.g., `https://chola-demo.vercel.app`) + `CORS_ORIGINS`.
   - Add Meta WhatsApp Cloud API credentials: `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and `ADMIN_WHATSAPP_NUMBER=919344896035`.
   - Set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` for persistent Web Push keys across restarts.
2. **Frontend (`.env` / Vercel env vars)**:
   - Set `VITE_API_BASE_URL` to your deployed FastAPI backend URL.
