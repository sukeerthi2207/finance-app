<<<<<<< HEAD
# Narayana Engineering College Finance Management System

Production-style AI-powered finance automation ERP for **Narayana Engineering College (Autonomous) — Nellore**.

**Stack:** React + Vite · Node.js + Express · MongoDB · JWT · Nodemailer · Twilio · Socket.io

## Features

- **AI reminder automation** — Detects pending fees, generates personalized messages, sends email/SMS/in-app alerts
- **Generate All** — `POST /api/reminders/generate-all` with duplicate prevention and live UI sync
- **Dynamic student management** — Add, edit, delete; syncs across dashboard, payments, scholarships, reports
- **Real-time dashboard** — WebSocket + polling; revenue, overdue, notifications sent, activity logs
- **JWT authentication** — Login/register, bcrypt, role-based admin/student routes
- **Reports** — PDF, Excel, CSV downloads from backend
- **Dark/light mode** — Theme toggle in header and settings

## Quick start

```bash
npm install
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
npm run seed --workspace backend
npm run dev
```

See **[SETUP.md](./SETUP.md)** for Gmail SMTP, Twilio SMS, and full API reference.

## Demo logins

- **Admin:** `admin@necfinance.edu` / `Admin@123`
- **Student:** `student@necfinance.edu` / `Student@123`

## Project structure

```
backend/
  server.js              # HTTP + Socket.io
  src/
    controllers/         # finance, reminders, reports, auth
    models/              # Mongoose schemas
    routes/              # /api/auth, /api/finance, /api/reminders
    utils/               # reminder engine, mailer, SMS, scheduler
frontend/
  src/
    App.jsx              # Admin UI
    services/            # Axios API layer
    hooks/               # WebSocket real-time sync
```

## AI forecasting (Python)

```bash
pip install pandas scikit-learn
python ai/budget_forecasting.py
```
=======
# finance-app
A web-based application for managing student finances and tracking expenses.
>>>>>>> 306a55d88e0aadb9b7d82580fed666e5918991ce
