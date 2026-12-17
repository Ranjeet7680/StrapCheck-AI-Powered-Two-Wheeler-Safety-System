# StrapCheck AI — Deployment Guide

## 1. Local Development

### Backend (FastAPI + SQLite/PostgreSQL)
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
OpenAPI/Swagger documentation is available at `http://localhost:8000/docs`.

### Frontend (React + TypeScript + Vite)
```bash
cd frontend
npm install
npm run dev
```
The web app runs on `http://localhost:5173` and proxies `/api` and `/ws` to `http://127.0.0.1:8000`.

## 2. Docker Compose (Full Stack + PostgreSQL)
```bash
cp .env.example .env
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`
- PostgreSQL: `localhost:5432` (initialized with `database/migrations/001_initial_schema.sql` and `database/seed.sql`)

## 3. Production Cloud Deployment

### Frontend on Vercel
1. Connect the repository to Vercel with Root Directory set to `frontend`.
2. `frontend/vercel.json` configures SPA rewrites and build settings.
3. Set `VITE_API_BASE_URL` to your Cloud Run backend HTTPS URL.

### Backend on Google Cloud Run
```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/strapcheck-backend ./backend
gcloud run deploy strapcheck-backend \
  --image gcr.io/PROJECT_ID/strapcheck-backend \
  --platform managed \
  --region asia-south1 \
  --set-env-vars "DATABASE_URL=postgresql+asyncpg://...,SECRET_KEY=...,AI_MODEL_MODE=demo"
```
