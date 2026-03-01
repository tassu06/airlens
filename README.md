# AirLens 🌿

**India's first campus-scale AI platform for air quality accountability and enforcement.**

> Built for AMD Slingshot 2025 · RNS Institute of Technology, Bengaluru

---

## The Problem

India has air quality data. India has clean air policies. What India doesn't have is an accountability layer between the two — a system that detects behaviour-linked pollution patterns and enforces consequences at the scale where pollution actually happens: campuses, institutions, and local communities.

## The Solution

AirLens connects real-time AQI data with institutional behaviour logs, uses Claude AI to detect pollution patterns, and enforces accountability through a dual penalty + reward system — compliance alerts for polluters, Green Credits for good behaviour.

---

## Features

- 📊 **Live AQI Dashboard** — Real-time data from OpenAQ/CPCB for campus zones
- 🤖 **AI Pattern Detection** — Claude AI correlates behaviour logs with AQI spikes
- ⚠️ **Compliance Alert System** — AI-generated notices, human-approved enforcement
- 🌿 **Green Credits** — Dual earning system (active logs + passive performance)
- 🏆 **Public Leaderboard** — Departments ranked by AQI contribution and credits
- 📑 **Policy Effectiveness Scorer** — RAG-powered PDF analysis of govt policies

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, React Router, Recharts, Axios |
| Backend | Node.js, Express.js, Multer, dotenv |
| AI | Claude API (Anthropic), claude-haiku-4-5, pdf-parse |
| Data | OpenAQ API, CPCB Open Data |
| Deployment | Vercel (frontend), Railway (backend) |
| Phase 2 (Roadmap) | AMD Ryzen AI Embedded P100, XDNA 2 NPU |

---

## Setup

### Prerequisites
- Node.js 18+
- Claude API key from [console.anthropic.com](https://console.anthropic.com)

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/airlens.git
cd airlens
```

### 2. Set up the backend
```bash
cd server
npm install
cp .env.example .env
# Add your ANTHROPIC_API_KEY to .env
npm run dev
```

### 3. Set up the frontend
```bash
cd ../client
npm install
npm run dev
```

### 4. Open the app
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

---

## Architecture

```
Data Sources (OpenAQ, CPCB, Behaviour Logs, Policy PDFs)
        ↓
Node.js + Express (API Gateway)
        ↓
Claude AI Core
   ├── Pattern Detection Engine (AQI × behaviour correlation)
   └── RAG Policy Analyser (PDF → effectiveness score)
        ↓
React Frontend
   ├── Live Dashboard
   ├── Leaderboard
   ├── Violation Card (admin approval flow)
   └── Policy Scorer
        ↓
Phase 2: AMD Ryzen AI Embedded P100 (edge inference, no cloud)
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/aqi/live | Live AQI stations near RNSIT |
| GET | /api/aqi/measurements | Latest measurements |
| POST | /api/ai/analyze | AI pattern detection |
| POST | /api/ai/generate-alert | Generate formal compliance notice |
| GET | /api/credits/leaderboard | Campus leaderboard |
| POST | /api/credits/log | Submit behaviour log |
| POST | /api/credits/award | Award green credits |
| POST | /api/credits/deduct | Deduct credits for violation |
| POST | /api/policy/analyze | Analyse policy PDF |
| POST | /api/policy/analyze-text | Analyse policy text |

---

## AMD Integration Roadmap

- **Phase 1 (Current):** Claude API for cloud-based AI inference
- **Phase 2:** AMD Ryzen AI Embedded P100 (50 TOPS XDNA 2 NPU) for on-device inference at each campus sensor node — no cloud dependency, real-time attribution
- **Phase 3:** AMD Instinct GPU clusters for municipal-scale deployment (BBMP/KSPCB)

---

## License

MIT
