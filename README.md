# HealPulse

End-to-End Emergency & AI Healthcare Ecosystem featuring interactive role switchers for **Patients**, **Doctors**, **Hospitals**, and **Pharmacies**, powered by **React**, **Express**, **Gemini AI**, **Firebase Authentication**, and **Cloud Firestore**.

## Core Capabilities

- **Patient Terminal:** Step-by-step clinical intake & ABHA QR health pass, multilingual AI symptom triage (English, Hindi, Hinglish, and regional languages with voice support), persistent smart pill reminders, and chronic care vitals logging.
- **Doctor Workstation:** Priority triage queue, SOAP clinical summary view, drug safety checks, and e-prescription tools.
- **Hospital & ER Terminal:** QR check-in simulation, ICU/ER bed tracker, and live SOS dispatch telemetry.
- **Hyperlocal Pharmacy Terminal:** Digital prescription verification and 15-minute cold-chain dispatch tracking.
- **Cloud Persistence & Auth:** Google Sign-In via Firebase Auth and owner-isolated Cloud Firestore persistence (`firebase-blueprint.json` & `firestore.rules`).

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, Lucide Icons, Motion
- **Backend Gateway:** Node.js, Express, `@google/genai` (Gemini API + Google Search grounding)
- **Cloud Database & Auth:** Firebase Authentication (Google Sign-In) & Cloud Firestore

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and set:
   ```env
   GEMINI_API_KEY="your_gemini_api_key"
   ```
   *(Ensure `firebase-applet-config.json` is present for Firebase Auth & Cloud Firestore connectivity.)*

3. **Run in development:**
   ```bash
   npm run dev
   ```
   The app and API gateway run together on `http://localhost:3000`.

4. **Build and run in production:**
   ```bash
   npm run build
   npm start
   ```

5. **Typecheck & lint security rules:**
   ```bash
   npm run lint
   npx eslint firestore.rules
   ```
