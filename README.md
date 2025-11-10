# AquaSentinel — Smart IoT + AI Water Management (Local Demo)

Save every drop through intelligence and automation.

This repo is a complete, locally runnable demo of the AquaSentinel concept:
- IoT sensors (simulated + sample ESP32 firmware)
- AI anomaly detection (FastAPI, Python)
- Realtime backend (Express + SQLite + Socket.IO)
- Reactive dashboard (Vite + React + TypeScript + Tailwind, neon dark theme)

## Features
- Realtime monitoring: tank level, flow rate, zone status
- AI leakage detection: anomaly score -> alerts -> auto shutoff
- Auto actions: software solenoid control state
- Weather-aware irrigation (OpenWeather optional; falls back to demo)
- Zones and devices management
- Alerts center with acknowledgements
- Settings: thresholds, schedules, API keys

## Quick Start

### Prereqs
- Node.js 18+
- Python 3.10+

### 1) Install
```bash
# from repo root
npm run setup
```

### 2) Run all services (backend, AI, frontend)
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:4000
- AI Service: http://localhost:8000

The simulator auto-generates readings and alerts.

### 3) Environment
Copy `.env.example` to `.env` in root and customize:
```ini
# Server
PORT=4000
DATABASE_URL=./server/data/aquasentinel.db
OPENWEATHER_API_KEY=
# AI Service
AI_URL=http://localhost:8000
# Frontend
VITE_API_URL=http://localhost:4000
```

## Structure
```
server/    # Express + SQLite + Socket.IO + simulator
client/    # Vite + React + TS + Tailwind + Recharts + Leaflet
ai/        # FastAPI anomaly detection (z-score)
firmware/  # ESP32 example (HTTP)
```

## Notes
- This is a demo: replace simulator with real device posts.
- Swap SQLite with Firebase/Firestore by implementing `server/src/db/firebaseRepo.ts` (stub).

## Scripts
```bash
npm run setup     # install all
npm run dev       # start AI, backend, and frontend concurrently
npm run dev:api   # backend only
npm run dev:ai    # AI only
npm run dev:ui    # frontend only
npm run simulate  # run data simulator explicitly
```

## License
MIT


