# HealPulse — End-to-End Emergency & AI Healthcare Ecosystem

HealPulse is a unified, role-aware clinical web platform connecting **Patients**, **Doctors**, **Hospital Emergency Rooms**, and **Hyperlocal Pharmacies** inside one real-time workflow. Powered by **React 19**, **Tailwind CSS v4**, an **Express + Gemini AI API gateway**, **Firebase Authentication**, and **Cloud Firestore**, it bridges AI symptom triage, multilingual voice intake, ABHA QR health passes, doctor-in-the-loop verification, cashless ER bed reservation, and 15-minute cold-chain medication dispatch.

---

## Table of Contents

- [Key Capabilities by Role](#key-capabilities-by-role)
- [Clinical Design System & Color Architecture](#clinical-design-system--color-architecture)
- [System Architecture](#system-architecture)
- [Cloud Firestore Data Model & Security Rules](#cloud-firestore-data-model--security-rules)
- [Express REST API Reference](#express-rest-api-reference)
- [Project Directory Structure](#project-directory-structure)
- [Getting Started & Scripts](#getting-started--scripts)
- [Clinical Disclaimer](#clinical-disclaimer)

---

## Key Capabilities by Role

### 1. Patient Terminal (`PatientRoleView.tsx`)
- **3-Step Patient Intake & ABHA QR Pass (`PatientOnboardingWizard.tsx`)**: Captures demographics, blood group, allergies, chronic conditions, emergency contacts, insurance policy, and generates an offline-ready ABHA QR Health Pass (`#91-4832-1092-4810`). Supports **Web View** and **Phone View** previews.
- **Multilingual AI Triage & Voice Intake (`MultilingualAITriageChat.tsx`)**: Interactive symptom triage powered by Gemini AI in **English, Hindi, Hinglish, Tamil, Telugu, Kannada, Marathi, and Bengali** with browser Speech Recognition & Text-to-Speech synthesis, automated structured clinical summaries, and immediate Red Alert SOS escalation triggers.
- **General Health Assistant (`GeneralHealthChat.tsx`)**: Persistent conversational wellness Q&A backed by `/api/chat` and Cloud Firestore (`chatMessages`).
- **Smart Pill Reminders & Chronic Vitals**: Create, mark taken, or remove medication reminders synced to `users/{userId}/pillReminders`; log Blood Sugar / Blood Pressure telemetry to `users/{userId}/vitalLogs`.
- **Diagnostics, Family Care, & Insurance TPA Simulation**: Includes non-blocking inline status notifications for lab PDF analysis, hospital admission QR pre-authorization pushes, and offline wallet exports.
- **Express Pharmacy Cart**: Add prescribed or OTC medicines and dispatch orders directly to Cloud Firestore (`users/{userId}/pharmacyOrders`).
- **Chronic Care & Offline Emergency Modes (`ChronicCareRoleView.tsx`, `OfflineEmergencyRoleView.tsx`)**: Dedicated remote patient monitoring views and structured SMS GPS SOS payload fallbacks for zero-connectivity zones.

### 2. Doctor Workstation (`DoctorRoleView.tsx`)
- **Priority Triage Queue**: Color-coded RED / YELLOW / GREEN patient queue with real-time status progression (`Upcoming` → `In Progress` → `Completed`) persisted per clinician account in `users/{userId}/doctorQueue`.
- **Clinical SOAP Intake & Diagnostic Review**: Structured Subjective, Objective, Assessment, and Plan summary synchronized with patient triage data and live vitals.
- **Contraindication & Allergy Guardrails**: Real-time allergy warnings and `/api/drug-check` prescription safety verification before signature.
- **Digitally Signed e-Prescriptions**: Generates tamper-evident prescription records (`users/{userId}/prescriptions`) with MD registration stamps and one-click pharmacy fulfillment dispatch (`users/{userId}/pharmacyOrders`).
- **Clinical News Briefing (`HealthNewsWidget.tsx`)**: Real-time public health & medical policy updates fetched via Gemini Search Grounding (`/api/health-news`).

### 3. Hospital & ER Terminal (`HospitalRoleView.tsx`)
- **Live Ambulance Telemetry & Green Corridor**: Simulated GPS arrival countdown, pre-hospital vitals (SpO2, heart rate, blood pressure, ECG ST-segment status), and EMS notes.
- **Optical ABHA QR Intake Scanner**: Simulates instant bedside QR decryption showing insurance coverage (e.g., Ayushman Bharat PM-JAY), blood group, emergency contacts, and severe allergy alerts.
- **Real-Time Bed Grid & One-Click Cashless Admission**: Filterable ICU, Emergency ER, and General Ward capacity tracker that commits live reservations & releases to Cloud Firestore (`users/{userId}/hospitalAdmissions`).

### 4. Hyperlocal Pharmacy Terminal (`PharmacyRoleView.tsx`)
- **Verified e-Prescription Verification**: Inspect doctor-signed prescriptions, drug-check clearance, and patient delivery metadata.
- **15-Minute Cold-Chain Express Dispatch**: Manage live queue states (`Received` → `Packed` → `Out for Express Dispatch` → `Delivered`) persisted directly in `users/{userId}/pharmacyOrders`, alongside rider assignment and insulated cold-chain telemetry.

---

## Clinical Design System & Color Architecture

HealPulse uses a **Modern Clinical Clean + Emergency Command Slate** visual system defined via CSS custom properties in `src/index.css`:

| Semantic Token | Hex Value | Usage |
| :--- | :--- | :--- |
| **Primary Clinical Blue** (`--hp-primary`) | `#0284C7` | Primary CTAs, active terminal tabs, clinical links, ABHA verification accents |
| **Secondary Hospital Teal** (`--hp-secondary`) | `#0D9488` | AI triage highlights, diagnostic scanners, cold-chain telemetry, live sync badges |
| **Emergency SOS Rose** (`--hp-alert`) | `#E11D48` | Critical Red Alert triage banners, emergency SOS dispatch buttons, allergy flags |
| **Clean Canvas Background** (`--hp-bg-light`) | `#F8FAFC` | Primary landing page background, clinical feature cards, patient intake wizard |
| **Deep Medical Slate** (`--hp-bg-dark`) | `#0F172A` | Top navigation bar, role switcher consoles, clinical command cards, footer |
| **Surface Elevation** (`--hp-surface-elevated`) | `#FFFFFF` / `#1E293B` | High-contrast cards with crisp `1px` borders (`#E2E8F0` light / `#334155` dark) |
| **Clinical Emerald** (`--hp-success`) | `#059669` | Verified prescriptions, approved insurance pre-auth, available ER beds |
| **Triage Amber** (`--hp-warning`) | `#D97706` | Moderate urgency flags, allergy cautions, mandatory AI medical disclaimers |

### Typography & UX Standards
- **Display & UI Sans**: `Plus Jakarta Sans` with `text-wrap: balance` on primary headings (`h1`, `h2`).
- **Clinical Identifiers & Telemetry**: `JetBrains Mono` paired with `font-variant-numeric: tabular-nums` (`.tabular-nums`) for ABHA IDs, vitals, bed counts, ETAs, and timestamps.
- **Accessibility & Motion**: High-contrast WCAG AA foreground/background pairs across light and dark role consoles, keyboard `:focus-visible` outlines, `@media (prefers-reduced-motion: reduce)` fallbacks, and **zero native `window.alert` / `window.open` calls** inside the AI Studio iframe (all confirmations render via inline status notices).

---

## System Architecture

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         React 19 + Vite SPA (Port 3000)                   │
│  Navbar • Hero • Features • Workflow • RoleSwitcher (4 Terminals) • SOS   │
└───────────────┬───────────────────────────────────────┬───────────────────┘
                │ HTTP (/api/* JSON)                    │ Firebase Web SDK v13
                ▼                                       ▼
┌───────────────────────────────────────┐   ┌───────────────────────────────┐
│   Express Server Gateway (server.ts)  │   │  Firebase Auth + Firestore     │
│  • Gemini AI Triage & Chat            │   │  • Google Sign-In + AuthCtx   │
│  • Gemini Google Search Health News   │   │  • 10 User Subcollections     │
│  • Drug Safety / SOS / Hospital Mocks │   │  • Partner Applications       │
│  • SQLite Fallback Store (src/db)     │   │  • Owner-Isolated Rules       │
└───────────────────────────────────────┘   └───────────────────────────────┘
```

---

## Cloud Firestore Data Model & Security Rules

Cloud persistence is schema-driven (`firebase-blueprint.json`), documented (`security_spec.md`), and enforced in `firestore.rules` (linted cleanly with `@firebase/eslint-plugin-security-rules`):

| Collection Path | Entity Schema | Purpose |
| :--- | :--- | :--- |
| `/users/{userId}` | `UserProfile` | Owner-only patient profile, ABHA ID, allergies, chronic conditions, emergency contact |
| `/users/{userId}/pillReminders/{pillId}` | `PillReminder` | Scheduled medication doses and adherence states (`upcoming`, `pending`, `taken`, `missed`) |
| `/users/{userId}/triageReports/{reportId}` | `TriageReport` | Structured multilingual AI triage severity (`RED`, `YELLOW`, `GREEN`) and summaries |
| `/users/{userId}/chatMessages/{messageId}` | `ChatMessage` | Persistent Patient–AI chat history (`general` / `triage`) |
| `/users/{userId}/vitalLogs/{logId}` | `VitalLog` | Chronic care blood sugar, blood pressure, and clinical guidance logs |
| `/users/{userId}/sosEvents/{sosId}` | `SosEvent` | Ambulance dispatch audit trail and live ETA tracking |
| `/users/{userId}/doctorQueue/{queueId}` | `DoctorQueueEntry` | Doctor triage queue priorities and consultation statuses |
| `/users/{userId}/prescriptions/{rxId}` | `PrescriptionRecord` | Digitally signed e-prescriptions with MD registration and signature hash |
| `/users/{userId}/hospitalAdmissions/{admissionId}` | `HospitalAdmission` | Hospital ER/ICU/General Ward bed reservations and TPA pre-authorization records |
| `/users/{userId}/pharmacyOrders/{orderId}` | `PharmacyOrder` | Hyperlocal cold-chain medicine orders synced between Patient, Doctor, and Pharmacy |
| `/partnerApplications/{applicationId}` | `PartnerApplication` | Ecosystem onboarding requests submitted by signed-in hospital/doctor/pharmacy/insurer leads |

### Security Enforcement (`firestore.rules`)
- Default-deny root rule (`match /{document=**} { allow read, write: if false; }`).
- Owner-isolated PII access (`isOwner(userId)`), immutable ownership fields (`uid` / `userId`), server timestamp enforcement (`request.time`), role escalation prevention (`role == 'patient'` on self-create), bounded arrays & clamped string lengths, and collection-group denial unless explicitly listed.

---

## Express REST API Reference

All backend routes are served from `server.ts` on port `3000`:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check returning server & database status (`{ status: "ok" }`) |
| `POST` | `/api/auth/register` | Local SQLite account registration (fallback/dev auth alongside Firebase) |
| `POST` | `/api/auth/login` | Session cookie sign-in (`healpulse_token`) |
| `POST` | `/api/auth/logout` | Clears HTTP-only session cookie |
| `GET` | `/api/auth/me` | Returns authenticated local user profile |
| `PATCH` | `/api/auth/profile` | Updates patient intake fields in local session DB |
| `POST` | `/api/triage` | Gemini-powered multilingual symptom evaluation, SOAP summary, and triage severity |
| `GET` | `/api/triage/history` | Fetches saved triage reports for authenticated local user |
| `POST` | `/api/chat` | Conversational Gemini clinical assistant with patient context |
| `GET` | `/api/chat/history` | Fetches general health chat history |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/pills`, `/api/pills/:id` | CRUD operations for medication reminders |
| `GET` / `POST` / `DELETE` | `/api/records`, `/api/records/:id` | CRUD operations for chronic vitals / medical records |
| `GET` | `/api/mock/hospitals` | Nearby hospitals with real-time ICU, trauma, and ambulance telemetry |
| `POST` / `GET` | `/api/mock/sos`, `/api/mock/sos/:id` | Simulates ambulance dispatch creation & live ETA polling |
| `POST` | `/api/drug-check` | Checks proposed prescriptions for allergy conflicts & drug-drug interactions |
| `POST` | `/api/partner-request` | Records ecosystem partner inquiry payloads |
| `GET` | `/api/health-news` | Curated Indian & global healthcare alerts grounded via Gemini Search |

---

## Project Directory Structure

```text
├── .env.example                 # Required runtime environment variables template
├── eslint.config.js             # Security-rules ESLint flat configuration
├── firebase-applet-config.json  # Firebase project & Firestore database binding
├── firebase-blueprint.json      # Canonical Firestore entity & collection schemas
├── firestore.rules              # Production Cloud Firestore security rules
├── security_spec.md             # Security posture & access control specification
├── index.html                   # App shell with synced title, meta, & OpenGraph tags
├── metadata.json                # Applet name, description, and capabilities
├── package.json                 # Dependencies and build/dev/lint scripts
├── server.ts                    # Express server + Vite dev middleware + Gemini API gateway
├── public/favicon.ico           # Brand favicon asset
└── src/
    ├── App.tsx                  # Root layout, SOS modal trigger, & AuthProvider wrapper
    ├── main.tsx                 # React 19 entry point
    ├── index.css                # Tailwind v4 + HealPulse semantic tokens & motion utilities
    ├── types.ts                 # Shared TypeScript interfaces across all roles
    ├── firebase.ts              # Firebase initialization, validation helpers & error handler
    ├── context/
    │   └── AuthContext.tsx      # Firebase Auth state + automatic Firestore profile sync
    ├── data/
    │   └── mockEcosystemData.ts # Realistic seed patients, hospitals, medicines, & ER beds
    ├── db/
    │   └── database.ts          # sql.js SQLite fallback persistence for offline/dev API routes
    └── components/
        ├── AuthModal.tsx            # Google Sign-In modal dialog
        ├── EcosystemWorkflow.tsx    # 4-stage patient-to-pharmacy lifecycle showcase
        ├── EmergencyAlertBar.tsx    # Persistent emergency SOS quick-trigger banner
        ├── ErrorBoundary.tsx        # Top-level React error boundary
        ├── FeatureHighlights.tsx    # Core clinical platform capability grid
        ├── Footer.tsx               # Clinical footer with Partner Onboarding trigger
        ├── HeroSection.tsx          # Hero banner + live emergency workflow card
        ├── Navbar.tsx               # Unified 3-zone header (Brand, Links, SOS + Auth)
        ├── PartnerModal.tsx         # Partner onboarding form synced to Firestore
        ├── SOSModal.tsx             # Interactive Emergency SOS dispatch & ambulance tracker
        └── RoleSwitcher/
            ├── RoleSwitcherSection.tsx      # Unified 4-terminal interactive switcher
            ├── PatientRoleView.tsx          # Patient portal, ABHA QR pass, pills, & pharmacy cart
            ├── PatientOnboardingWizard.tsx  # 3-step patient intake wizard
            ├── MultilingualAITriageChat.tsx # 8-language voice/text AI symptom triage
            ├── GeneralHealthChat.tsx        # Persistent Gemini wellness chat
            ├── DoctorRoleView.tsx           # Doctor queue, SOAP, drug-check & e-Rx signing
            ├── HospitalRoleView.tsx         # ER ambulance radar, QR scan, & bed admission
            ├── PharmacyRoleView.tsx         # Prescription verification & cold-chain dispatch
            ├── ChronicCareRoleView.tsx      # Chronic vitals monitoring terminal
            ├── OfflineEmergencyRoleView.tsx # Zero-connectivity SMS SOS & offline wallet fallback
            ├── HealthNewsWidget.tsx         # Gemini search-grounded medical alerts feed
            └── QuickTourTooltip.tsx         # Guided terminal exploration helper
```

---

## Getting Started & Scripts

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and supply your server-side Gemini API key:
```env
GEMINI_API_KEY="your_gemini_api_key"
APP_URL="http://localhost:3000"
```
> Ensure `firebase-applet-config.json` is present in the project root so Firebase Authentication and Cloud Firestore initialize cleanly. Never expose `GEMINI_API_KEY` in client code—all Gemini calls run server-side through `server.ts`.

### 3. Available NPM & Validation Scripts
| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Starts Express API gateway + Vite dev server together on `http://localhost:3000` |
| `npm run lint` | Runs TypeScript static typechecking (`tsc --noEmit`) |
| `npx eslint firestore.rules` | Validates Firestore security rules against Firebase's security linter |
| `npm run build` | Builds client bundle (`dist/`) and bundles `server.ts` to `dist/server.cjs` |
| `npm start` | Runs the production Node server (`node dist/server.cjs`) on port `3000` |
| `npm run clean` | Removes build artifacts (`dist/`) |

---

## Clinical Disclaimer

HealPulse is an AI-assisted healthcare coordination and triage prototype. Automated symptom assessments, drug interaction checks, and wellness suggestions do **not** replace diagnosis or treatment by a licensed physician. In any life-threatening emergency, contact local emergency medical services (`112` / `108` / `911`) immediately.
