# NEC Finance ERP — Production Setup Guide

**Narayana Engineering College Finance Management System**  
Autonomous Institution — Nellore

## Prerequisites

- Node.js 18+
- MongoDB 6+ (local or Atlas)
- Gmail App Password (for email)
- Twilio account (optional, for SMS)

## 1. Install dependencies

```bash
npm install
```

## 2. Backend environment

Copy `backend/.env.example` to `backend/.env`:

```env
MONGO_DB_NAME=nec_finance_erp
EMAIL_FROM=NEC Finance ERP <you@gmail.com>
```

## 3. Seed database

```bash
npm run seed --workspace backend
```

## 4. Start the application

```bash
npm run dev
```

- Frontend: http://localhost:5173  
- API: http://localhost:4000/api/health

## Demo logins

| Role    | Email                    | Password    |
|---------|--------------------------|-------------|
| Admin   | admin@necfinance.edu     | Admin@123   |
| Student | student@necfinance.edu   | Student@123 |
