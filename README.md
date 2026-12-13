# LIFEBridge AI

**AI-Powered Emergency Incident Analysis and Response Planning**

LIFEBridge AI is a prototype platform designed to help emergency coordinators organize incident reports, understand potential risks, plan safer responses, and manage emergency resources.

It accepts incident information in English or Hindi, including text, images, and audio, and uses Google Gemini to produce structured analysis.

## Features

- Incident reporting and management
- AI-powered analysis of text, images, and audio
- English and Hindi language support
- Structured urgency and hazard assessment
- AI-assisted action planning
- Emergency resource management and verification workflow
- Firebase Authentication and role-based access
- Incident reports and analytics
- JSON and PDF report exports
- Interactive maps using Leaflet and OpenStreetMap
- Responsive desktop and mobile interface

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, TypeScript, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| AI | Google Gemini API |
| Database | Firebase Cloud Firestore |
| Authentication | Firebase Authentication |
| Evidence Uploads | Filestack |
| Maps | Leaflet, OpenStreetMap |
| Validation | Zod |
| Charts | Recharts |

## Project Structure

```text
LIFEBridge-AI/
├── backend/ 
├── frontend/
├── firestore.rules
├── firestore.indexes.json
├── storage.rules
├── render.yaml
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- Firebase project
- Google Gemini API key
- Filestack credentials

### 1. Clone the repository

```bash
git clone https://github.com/sillajayaprakash/LIFEBridge-AI.git
cd LIFEBridge-AI
```

### 2. Configure the backend

```powershell
Copy-Item backend/.env.example backend/.env
```

Configure the required backend environment variables locally.

### 3. Configure the frontend

```powershell
Copy-Item frontend/.env.example frontend/.env
```

Configure Firebase web settings and the backend API URL.

### 4. Start the backend

```powershell
cd backend
npm install
npm run dev
```

### 5. Start the frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite.

## Build Verification

Backend:

```powershell
cd backend
npm run build
```

Frontend:

```powershell
cd frontend
npm run build
```

## Demo Workflow

1. Sign in using an authorized account.
2. Submit an incident using text or supporting evidence.
3. Run AI analysis.
4. Review urgency, hazards, and missing information.
5. Open the Action Planner to review response tasks.
6. Visit Resource Finder to review resource verification status.
7. Explore Reports & Analytics and export reports.

## Firebase Configuration

The repository includes:

- `firestore.rules` — Firestore security rules.
- `firestore.indexes.json` — Firestore index definitions.
- `storage.rules` — Firebase Storage security rules for use if Storage is configured.

The current evidence-upload workflow uses Filestack rather than Firebase Storage.

## Safety and Limitations

- AI-generated analysis is advisory and may contain errors.
- Human review is required before taking action.
- Resource verification requires checking the original source.
- The application does not automatically dispatch responders or contact emergency services.
- Do not upload sensitive personal information or confidential evidence into a demonstration environment.
- Never commit API keys, passwords, `.env` files, or Firebase service-account credentials.
- This is a prototype and has not been certified or operationally validated for real-world emergency response.

## Repository

[GitHub – LIFEBridge AI](https://github.com/sillajayaprakash/LIFEBridge-AI)
