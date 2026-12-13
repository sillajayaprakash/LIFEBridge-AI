# LIFEBridge AI — Emergency Intelligence & Response Coordination

LIFEBridge AI is an AI-powered emergency intelligence and response coordination platform that helps coordinators triage unstructured multimodal emergency reports (text in English/Hindi, photos, and audio), classify urgency, generate safety-first action plans, discover verified emergency resources, and export structured reports.

## Architecture

```
React + Vite + TypeScript (Vercel)
   │  Firebase Auth ID Token (Bearer)
   ▼
Node.js + Express + TypeScript (Render)
   ├── /api/incidents  ──► Zod Validation ──► Firestore / Storage
   ├── /api/incidents/:id/analyze ──► @google/genai (Gemini Multimodal)
   ├── /api/resources  ──► Firestore (Verified vs Unverified)
   └── /api/reports    ──► Analytics & JSON/PDF Export
```

## Technology Stack
- **Frontend**: React, Vite, TypeScript, Tailwind CSS v4, React Router, Recharts, Lucide React
- **Backend**: Node.js, Express, TypeScript, Zod, Multer
- **AI**: Google Gemini API (`@google/genai`) with strict Zod output validation
- **Cloud**: Firebase Authentication, Cloud Firestore, Firebase Storage
- **Maps**: Google Maps Platform (with graceful fallback when unconfigured)

## Setup & Environment Variables
1. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`.
2. Configure `GEMINI_API_KEY`, `GEMINI_MODEL`, and Firebase Admin credentials in `backend/.env`.
3. Configure `VITE_API_BASE_URL`, `VITE_FIREBASE_*`, and optional `VITE_GOOGLE_MAPS_API_KEY` in `frontend/.env`.
4. Deploy `firestore.rules`, `storage.rules`, and `firestore.indexes.json` to Firebase.

## Running Locally
```powershell
# Backend
cd backend; npm install; npm run dev

# Frontend
cd frontend; npm install; npm run dev
```

## Three-Minute Demo Script (Fictional Demo Incident)
1. **Problem**: During floods or disasters, coordinators receive fragmented text, photos, and voice notes in multiple languages.
2. **Submit Incident**: Open **Report an Incident**, click **Load Flood Scenario**, and click **Analyze with Gemini AI**.
3. **Structured Triage**: View **AI Incident Analysis** showing `CRITICAL` urgency, confidence, hazards, missing information, and the AI-generated disclaimer.
4. **Action Plan**: Open **AI Action Planner** to track immediate actions, next steps, and actions to avoid.
5. **Resource Finder**: Open **Resource Finder** to see `VERIFIED OFFICIAL` agencies separated from `UNVERIFIED LISTING` community entries, with source URLs and timestamps.
6. **Analytics & Export**: Open **Reports & Analytics** to view aggregated metrics and export JSON/PDF reports.

## Known Limitations
- Live Gemini, Firebase, and Google Maps integrations require valid API keys/credentials in `.env`.
- In `NODE_ENV=development` without Firebase credentials, the backend uses an in-memory repository; `NODE_ENV=production` strictly requires Firebase credentials.
