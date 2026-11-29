# GenZ Career Wing Platform

Full-stack EdTech platform separated into `frontend` and `backend` directories.

## Project Structure

- `frontend/` — React + TypeScript + Vite web application (Public Landing, Student, Faculty, and Admin portals)
- `backend/` — Node.js + Express + MongoDB + Socket.IO REST & realtime API server

## Setup & Running Locally

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # configure MONGO_URI, JWT_SECRET, CLIENT_ORIGINS, PORT
npm run dev            # or npm start
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env   # set VITE_API_URL=http://localhost:5000
npm run dev
```
