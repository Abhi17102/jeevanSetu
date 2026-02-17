# JeevanSetu – Real-Time Bed & Blood Availability Dashboard

A single-city healthcare resource tracking system for emergencies. Built for hackathons.

## Tech Stack

- **Frontend:** React (functional components + hooks), Leaflet, Chart.js
- **Backend:** Node.js + Express.js
- **Database:** PostgreSQL (Supabase-compatible)
- **Real-time:** Polling every 5 seconds

## Quick Start

### 1. Database Setup

1. Create a PostgreSQL database (e.g. on [Supabase](https://supabase.com)).
2. Run the schema:

```bash
psql $DATABASE_URL -f database/schema.sql
```

3. Seed the admin user:

```bash
cd backend
npm install
# Create .env with DATABASE_URL and JWT_SECRET
node scripts/seed-admin.js
```

**Default admin:** username `admin`, password `admin123`

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env: DATABASE_URL, JWT_SECRET
npm run dev
```

API runs at `http://localhost:5000`.

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

App runs at `http://localhost:3000`. Uses proxy to backend in dev.

## Deployment

- **Frontend:** Deploy to Vercel. Set `REACT_APP_API_URL` to your backend URL.
- **Backend:** Deploy to Render/Railway. Set `DATABASE_URL`, `JWT_SECRET`, `PORT`.
- **Database:** Use Supabase PostgreSQL.

## Features

- Hospital list with ICU & general bed availability
- Live blood inventory (A+, A-, B+, B-, O+, O-, AB+, AB-)
- Auto-refresh every 5 seconds
- Smart ranking (ICU, blood, distance)
- Leaflet map with color-coded markers
- ICU bed reservation (15 min lock)
- Disaster mode (auto when ICU < 20%)
- Rule-based prediction badge
- Admin panel (JWT auth) for CRUD and analytics

## Project Structure

```
├── backend/          # Express API
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   └── server.js
├── frontend/         # React app
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
├── database/
│   └── schema.sql
```
