import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from './src/db/database';

const JWT_SECRET = process.env.JWT_SECRET || 'healpulse_secret_key_portfolio_2026';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize SQLite database
  const db = await getDb();

  app.use(express.json());
  app.use(cookieParser());

  // Auth Helper Middleware
  const getUserFromReq = async (req: express.Request) => {
    try {
      const token = req.cookies?.hp_token || req.headers.authorization?.replace('Bearer ', '');
      if (!token) return null;
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; role: string; email: string };
      const user = await db.get(
        'SELECT id, email, full_name, role, age, gender, blood_group, allergies, emergency_contact_name, emergency_contact_phone, created_at FROM users WHERE id = ?',
        [decoded.userId]
      );
      if (!user) return null;
      // Parse allergies
      if (user.allergies) {
        try { user.allergies = JSON.parse(user.allergies); } catch { user.allergies = []; }
      } else {
        user.allergies = [];
      }
      return user;
    } catch {
      return null;
    }
  };

  const requireAuth = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = await getUserFromReq(req);
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized: Please log in to perform this action' });
    }
    (req as any).user = user;
    next();
  };

  // Health API
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'HealPulse Core Gateway',
      networkStatus: 'OPERATIONAL',
      activeAmbulances: 1482,
      averageDispatchTimeSecs: 174,
      systemTime: new Date().toISOString()
    });
  });

  // ================= AUTH ENDPOINTS =================
  app.post('/api/auth/register', async (req, res) => {
    try {
      const {
        email,
        password,
        fullName,
        role = 'patient',
        age = 30,
        gender = 'Not Specified',
        bloodGroup = 'O+',
        allergies = [],
        emergencyContactName = 'Primary Contact',
        emergencyContactPhone = '+1 555-0199'
      } = req.body;

      if (!email || !password || !fullName) {
        return res.status(400).json({ error: 'Email, password, and full name are required' });
      }

      const existing = await db.get('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
      if (existing) {
        return res.status(400).json({ error: 'An account with this email already exists' });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const userId = 'usr_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
      const allergiesStr = JSON.stringify(Array.isArray(allergies) ? allergies : [allergies]);

      await db.run(
        `INSERT INTO users (id, email, password_hash, full_name, role, age, gender, blood_group, allergies, emergency_contact_name, emergency_contact_phone)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, email.toLowerCase().trim(), passwordHash, fullName, role, age, gender, bloodGroup, allergiesStr, emergencyContactName, emergencyContactPhone]
      );

      // Default seed pills for new patient
      if (role === 'patient') {
        const initialPills = [
          { id: 'pill_1_' + userId, medicine: 'Amoxicillin 500mg', dosage: '1 tablet after breakfast', time: '08:00' },
          { id: 'pill_2_' + userId, medicine: 'Paracetamol 650mg', dosage: '1 tablet as needed', time: '14:00' },
          { id: 'pill_3_' + userId, medicine: 'Multivitamin Complex', dosage: '1 capsule with dinner', time: '20:00' }
        ];
        for (const p of initialPills) {
          await db.run(
            `INSERT INTO pill_reminders (id, user_id, medicine, dosage, scheduled_time, status) VALUES (?, ?, ?, ?, ?, 'upcoming')`,
            [p.id, userId, p.medicine, p.dosage, p.time]
          );
        }
      }

      const token = jwt.sign({ userId, role, email }, JWT_SECRET, { expiresIn: '7d' });
      res.cookie('hp_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });

      const newUser = {
        id: userId,
        email: email.toLowerCase().trim(),
        full_name: fullName,
        role,
        age,
        gender,
        blood_group: bloodGroup,
        allergies: Array.isArray(allergies) ? allergies : [],
        emergency_contact_name: emergencyContactName,
        emergency_contact_phone: emergencyContactPhone
      };

      res.json({ success: true, token, user: newUser });
    } catch (err) {
      console.error('Register error:', err);
      res.status(500).json({ error: 'Failed to create account' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      const user = await db.get('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const token = jwt.sign({ userId: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
      res.cookie('hp_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });

      let allergiesArr = [];
      try { allergiesArr = JSON.parse(user.allergies || '[]'); } catch { allergiesArr = []; }

      const userRes = {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        age: user.age,
        gender: user.gender,
        blood_group: user.blood_group,
        allergies: allergiesArr,
        emergency_contact_name: user.emergency_contact_name,
        emergency_contact_phone: user.emergency_contact_phone
      };

      res.json({ success: true, token, user: userRes });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Failed to log in' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('hp_token');
    res.json({ success: true, message: 'Logged out successfully' });
  });

  app.get('/api/auth/me', async (req, res) => {
    const user = await getUserFromReq(req);
    if (!user) {
      return res.json({ success: false, user: null });
    }
    res.json({ success: true, user });
  });

  app.patch('/api/auth/profile', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const { fullName, age, gender, bloodGroup, allergies, emergencyContactName, emergencyContactPhone } = req.body;

      const allergiesStr = JSON.stringify(Array.isArray(allergies) ? allergies : []);

      await db.run(
        `UPDATE users SET full_name = ?, age = ?, gender = ?, blood_group = ?, allergies = ?, emergency_contact_name = ?, emergency_contact_phone = ?
         WHERE id = ?`,
        [
          fullName || user.full_name,
          age ?? user.age,
          gender || user.gender,
          bloodGroup || user.blood_group,
          allergiesStr,
          emergencyContactName || user.emergency_contact_name,
          emergencyContactPhone || user.emergency_contact_phone,
          user.id
        ]
      );

      const updatedUser = await db.get('SELECT id, email, full_name, role, age, gender, blood_group, allergies, emergency_contact_name, emergency_contact_phone FROM users WHERE id = ?', [user.id]);
      try { updatedUser.allergies = JSON.parse(updatedUser.allergies); } catch { updatedUser.allergies = []; }

      res.json({ success: true, user: updatedUser });
    } catch (err) {
      console.error('Update profile error:', err);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  });

  // ================= AI TRIAGE ENDPOINT =================
  app.post('/api/triage', async (req, res) => {
    try {
      const { symptoms = [], duration = '1 hour', painLevel = 5, age = 35, gender = 'Unspecified', details = '' } = req.body;
      const currentUser = await getUserFromReq(req);

      let triageResult: any = null;
      let source = 'clinical-rule-engine';

      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
        try {
          const ai = new GoogleGenAI({
            apiKey,
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
          });
          const prompt = `You are the HealPulse AI Clinical Triage System (Doctor-in-the-loop helper).
Analyze the following patient report carefully:
- Symptoms: ${symptoms.join(', ')}
- Symptom Duration: ${duration}
- Pain Level (1-10): ${painLevel}
- Patient Age: ${age}, Gender: ${gender}
- Additional Details: ${details}

Provide a structured clinical triage assessment in valid JSON format ONLY without markdown formatting:
{
  "severity": "RED" | "YELLOW" | "GREEN",
  "urgencyTitle": "string",
  "recommendedAction": "string",
  "possibleConditions": ["string", "string"],
  "recommendedSpecialist": "string",
  "vitalAlerts": ["string"],
  "clinicalNotes": "string",
  "emergencyDispatchSuggested": boolean
}`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: prompt,
          });

          const rawText = response.text || '';
          const cleanedText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
          triageResult = JSON.parse(cleanedText);
          source = 'gemini-ai';
        } catch (aiError) {
          console.warn('Gemini API call failed, falling back to clinical rule engine:', aiError);
        }
      }

      if (!triageResult) {
        const isCritical = symptoms.some((s: string) => 
          /chest pain|shortness of breath|unconscious|stroke|severe bleeding|paralysis|heart/i.test(s)
        ) || Number(painLevel) >= 8;

        const isUrgent = symptoms.some((s: string) => 
          /fever|fracture|abdominal|vomiting|asthma|migraine|dizziness/i.test(s)
        ) || Number(painLevel) >= 5;

        let severity: 'RED' | 'YELLOW' | 'GREEN' = 'GREEN';
        let urgencyTitle = 'Routine / Non-Emergency Care';
        let recommendedAction = 'Schedule an online consultation or visit a nearby outpatient clinic within 24 hours.';
        let recommendedSpecialist = 'General Physician / Internal Medicine';
        let emergencyDispatchSuggested = false;
        let possibleConditions = ['Mild Viral Illness', 'Muscle Strain', 'General Fatigue'];
        let vitalAlerts = ['Vitals stable, monitor body temperature'];

        if (isCritical) {
          severity = 'RED';
          urgencyTitle = 'CRITICAL EMERGENCY - Immediate Medical Intervention Required';
          recommendedAction = 'Immediate dispatch of Advanced Life Support (ALS) Ambulance and ER notification triggered.';
          recommendedSpecialist = 'Emergency Medicine & Cardiology Specialist';
          emergencyDispatchSuggested = true;
          possibleConditions = ['Acute Coronary Syndrome', 'Severe Respiratory Distress', 'Emergency Cardiovascular Event'];
          vitalAlerts = ['High Risk Factor: Immediate ECG & SpO2 monitoring mandatory', 'Notify Level-1 Trauma Center'];
        } else if (isUrgent) {
          severity = 'YELLOW';
          urgencyTitle = 'URGENT CARE NEEDED - Priority Doctor Queue Assigned';
          recommendedAction = 'Assigned priority 15-minute slot with on-duty physician. Prepare ABHA QR ID for check-in.';
          recommendedSpecialist = 'Acute Care / General Physician';
          emergencyDispatchSuggested = false;
          possibleConditions = ['Acute Gastroenteritis', 'Severe Migraine Episode', 'Moderate Respiratory Infection'];
          vitalAlerts = ['Monitor Hydration & Pain levels', 'Re-evaluate if symptoms worsen'];
        }

        triageResult = {
          severity,
          urgencyTitle,
          recommendedAction,
          possibleConditions,
          recommendedSpecialist,
          vitalAlerts,
          clinicalNotes: `Patient presents with ${symptoms.join(', ') || 'reported symptoms'}. Pain intensity rated at ${painLevel}/10. Duration: ${duration}.`,
          emergencyDispatchSuggested
        };
      }

      // Save to SQLite DB if user is logged in
      let reportId = null;
      if (currentUser) {
        reportId = 'trg_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
        await db.run(
          `INSERT INTO triage_reports (id, user_id, symptoms, duration, pain_level, severity, urgency_title, recommended_action, possible_conditions, recommended_specialist, vital_alerts, clinical_notes, source)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            reportId,
            currentUser.id,
            JSON.stringify(symptoms),
            duration,
            painLevel,
            triageResult.severity,
            triageResult.urgencyTitle,
            triageResult.recommendedAction,
            JSON.stringify(triageResult.possibleConditions || []),
            triageResult.recommendedSpecialist,
            JSON.stringify(triageResult.vitalAlerts || []),
            triageResult.clinicalNotes,
            source
          ]
        );
      }

      return res.json({ success: true, source, triage: triageResult, reportId });
    } catch (err) {
      console.error('Triage endpoint error:', err);
      res.status(500).json({ error: 'Failed to process triage request' });
    }
  });

  app.get('/api/triage/history', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const rows = await db.all('SELECT * FROM triage_reports WHERE user_id = ? ORDER BY created_at DESC', [user.id]);
      const reports = rows.map(r => ({
        ...r,
        symptoms: JSON.parse(r.symptoms || '[]'),
        possible_conditions: JSON.parse(r.possible_conditions || '[]'),
        vital_alerts: JSON.parse(r.vital_alerts || '[]')
      }));
      res.json({ success: true, reports });
    } catch (err) {
      console.error('Triage history error:', err);
      res.status(500).json({ error: 'Failed to fetch triage history' });
    }
  });

  // ================= CONVERSATIONAL CHAT ENDPOINTS =================
  app.post('/api/chat', async (req, res) => {
    try {
      const { messages, language = 'English', patientDetails } = req.body;
      const currentUser = await getUserFromReq(req);
      const apiKey = process.env.GEMINI_API_KEY;

      const userText = messages[messages.length - 1]?.parts?.[0]?.text || messages[messages.length - 1]?.text || '';

      // Save user message if logged in
      if (currentUser && userText) {
        const userMsgId = 'msg_' + Math.random().toString(36).substring(2, 9);
        await db.run('INSERT INTO chat_messages (id, user_id, role, content) VALUES (?, ?, ?, ?)', [userMsgId, currentUser.id, 'user', userText]);
      }

      let replyText = '';

      if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
        try {
          const ai = new GoogleGenAI({
            apiKey,
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
          });
          const systemInstruction = `You are HealPulse AI, a conversational triage and health assistant.
You MUST communicate in ${language}.
Patient Details: ${JSON.stringify(patientDetails || currentUser || {})}
Your goal is to politely and professionally assess symptoms, ask relevant follow-up questions, and provide general health advice. 
IMPORTANT RULES:
- Never diagnose definitively. Always include "AI assistant, not a licensed doctor".
- Recommend seeking a human doctor if symptoms are severe.
- Keep your responses short, empathetic, clear, and scannable.`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: [
              { role: 'user', parts: [{ text: `[System]: ${systemInstruction}` }] },
              ...messages
            ],
          });
          replyText = response.text || 'I am here to assist you with health questions.';
        } catch (chatAiError) {
          replyText = `Hello! I am HealPulse AI. Based on your input regarding "${userText.slice(0, 40)}...", please monitor your vitals closely. Remember I am an AI assistant, not a licensed doctor. If you experience severe pain, chest tightness, or shortness of breath, please trigger SOS immediately.`;
        }
      } else {
        replyText = `Hello! I am HealPulse AI. Based on your input regarding "${userText.slice(0, 40)}...", please monitor your vitals closely. Remember I am an AI assistant, not a licensed doctor. If you experience severe pain, chest tightness, or shortness of breath, please trigger SOS immediately.`;
      }

      // Save AI reply if logged in
      if (currentUser && replyText) {
        const aiMsgId = 'msg_' + Math.random().toString(36).substring(2, 9);
        await db.run('INSERT INTO chat_messages (id, user_id, role, content) VALUES (?, ?, ?, ?)', [aiMsgId, currentUser.id, 'assistant', replyText]);
      }

      return res.json({ success: true, text: replyText });
    } catch (err) {
      console.error('Chat endpoint error:', err);
      res.status(500).json({ error: 'Failed to process chat request' });
    }
  });

  app.get('/api/chat/history', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const rows = await db.all('SELECT * FROM chat_messages WHERE user_id = ? ORDER BY created_at ASC', [user.id]);
      res.json({ success: true, messages: rows });
    } catch (err) {
      console.error('Chat history error:', err);
      res.status(500).json({ error: 'Failed to fetch chat history' });
    }
  });

  // ================= PILL REMINDERS CRUD =================
  app.get('/api/pills', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const pills = await db.all('SELECT * FROM pill_reminders WHERE user_id = ? ORDER BY scheduled_time ASC', [user.id]);
      res.json({ success: true, pills });
    } catch (err) {
      console.error('Get pills error:', err);
      res.status(500).json({ error: 'Failed to fetch pill reminders' });
    }
  });

  app.post('/api/pills', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const { medicine, dosage, scheduledTime } = req.body;
      if (!medicine || !scheduledTime) {
        return res.status(400).json({ error: 'Medicine name and time are required' });
      }
      const pillId = 'pill_' + Math.random().toString(36).substring(2, 9);
      await db.run(
        `INSERT INTO pill_reminders (id, user_id, medicine, dosage, scheduled_time, status) VALUES (?, ?, ?, ?, ?, 'upcoming')`,
        [pillId, user.id, medicine, dosage || '1 tablet', scheduledTime]
      );
      const newPill = await db.get('SELECT * FROM pill_reminders WHERE id = ?', [pillId]);
      res.json({ success: true, pill: newPill });
    } catch (err) {
      console.error('Add pill error:', err);
      res.status(500).json({ error: 'Failed to add pill reminder' });
    }
  });

  app.patch('/api/pills/:id', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const { id } = req.params;
      const { status } = req.body; // 'taken' | 'pending' | 'upcoming' | 'missed'
      
      const takenAt = status === 'taken' ? new Date().toISOString() : null;

      await db.run(
        `UPDATE pill_reminders SET status = ?, taken_at = ? WHERE id = ? AND user_id = ?`,
        [status, takenAt, id, user.id]
      );
      const updated = await db.get('SELECT * FROM pill_reminders WHERE id = ?', [id]);
      res.json({ success: true, pill: updated });
    } catch (err) {
      console.error('Update pill error:', err);
      res.status(500).json({ error: 'Failed to update pill status' });
    }
  });

  app.delete('/api/pills/:id', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const { id } = req.params;
      await db.run('DELETE FROM pill_reminders WHERE id = ? AND user_id = ?', [id, user.id]);
      res.json({ success: true, message: 'Pill reminder deleted' });
    } catch (err) {
      console.error('Delete pill error:', err);
      res.status(500).json({ error: 'Failed to delete pill reminder' });
    }
  });

  // ================= MEDICAL RECORDS CRUD =================
  app.get('/api/records', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const records = await db.all('SELECT * FROM medical_records WHERE user_id = ? ORDER BY created_at DESC', [user.id]);
      res.json({ success: true, records });
    } catch (err) {
      console.error('Get records error:', err);
      res.status(500).json({ error: 'Failed to fetch medical records' });
    }
  });

  app.post('/api/records', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const { recordType, title, content, filePath } = req.body;
      if (!title || !recordType) {
        return res.status(400).json({ error: 'Title and record type are required' });
      }
      const recordId = 'rec_' + Math.random().toString(36).substring(2, 9);
      await db.run(
        `INSERT INTO medical_records (id, user_id, record_type, title, content, file_path) VALUES (?, ?, ?, ?, ?, ?)`,
        [recordId, user.id, recordType, title, content || '', filePath || '']
      );
      const newRecord = await db.get('SELECT * FROM medical_records WHERE id = ?', [recordId]);
      res.json({ success: true, record: newRecord });
    } catch (err) {
      console.error('Add record error:', err);
      res.status(500).json({ error: 'Failed to add medical record' });
    }
  });

  app.delete('/api/records/:id', requireAuth, async (req, res) => {
    try {
      const user = (req as any).user;
      const { id } = req.params;
      await db.run('DELETE FROM medical_records WHERE id = ? AND user_id = ?', [id, user.id]);
      res.json({ success: true, message: 'Medical record deleted' });
    } catch (err) {
      console.error('Delete record error:', err);
      res.status(500).json({ error: 'Failed to delete medical record' });
    }
  });

  // ================= MOCK / SIMULATED ENDPOINTS =================
  app.get('/api/mock/hospitals', async (req, res) => {
    try {
      const rows = await db.all('SELECT * FROM mock_hospitals');
      const hospitals = rows.map(h => ({
        ...h,
        specialties: JSON.parse(h.specialties || '[]')
      }));
      res.json({ success: true, hospitals, isDemoData: true });
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch mock hospitals' });
    }
  });

  app.post('/api/mock/sos', async (req, res) => {
    try {
      const currentUser = await getUserFromReq(req);
      const { hospitalId, emergencyNote } = req.body;
      
      const hospitals = await db.all('SELECT * FROM mock_hospitals');
      const targetHospital = hospitals.find(h => h.id === hospitalId) || hospitals[0];
      
      const sosId = 'sos_' + Math.random().toString(36).substring(2, 9);
      const userId = currentUser ? currentUser.id : 'guest_user';

      if (currentUser) {
        await db.run(
          `INSERT INTO mock_sos_events (id, user_id, status, hospital_id, ambulance_eta_mins) VALUES (?, ?, 'dispatched', ?, ?)`,
          [sosId, userId, targetHospital ? targetHospital.id : 'hosp_1', 8]
        );
      }

      res.json({
        success: true,
        sosId,
        isDemoData: true,
        hospital: targetHospital,
        ambulanceEtaMins: 8,
        status: 'dispatched',
        driverName: 'Ramesh Singh (ALS-Certified)',
        ambulanceNumber: 'KA-01-EQ-9110',
        message: 'Advanced Life Support Ambulance dispatched. Hospital emergency ward pre-alerted.'
      });
    } catch (err) {
      res.status(500).json({ error: 'Failed to dispatch SOS' });
    }
  });

  app.get('/api/mock/sos/:id', async (req, res) => {
    const { id } = req.params;
    res.json({
      success: true,
      sosId: id,
      status: 'en_route',
      ambulanceEtaMins: 5,
      driverName: 'Ramesh Singh (ALS-Certified)',
      liveGps: { lat: 28.4612, lng: 77.0289 },
      isDemoData: true
    });
  });

  // Drug Interaction Check Endpoint
  app.post('/api/drug-check', (req, res) => {
    const { drugs = [] } = req.body;
    const drugList = drugs.map((d: string) => d.toLowerCase());
    const interactions = [];

    if (drugList.some((d: string) => d.includes('warfarin')) && drugList.some((d: string) => d.includes('aspirin'))) {
      interactions.push({
        severity: 'HIGH',
        warning: 'High Risk: Combined Warfarin + Aspirin significantly increases gastrointestinal bleeding risk.',
        action: 'Consider alternative antiplatelet or adjust INR monitoring protocol.'
      });
    }

    if (drugList.some((d: string) => d.includes('amoxicillin')) && drugList.some((d: string) => d.includes('methotrexate'))) {
      interactions.push({
        severity: 'MEDIUM',
        warning: 'Moderate Risk: Amoxicillin may reduce renal clearance of Methotrexate.',
        action: 'Monitor serum methotrexate levels closely.'
      });
    }

    res.json({
      success: true,
      safe: interactions.length === 0,
      interactions
    });
  });

  // Partner Request Endpoint
  app.post('/api/partner-request', (req, res) => {
    const { organization, category, contactPerson, email, phone, notes } = req.body;
    res.json({
      success: true,
      message: `Partner application received for ${organization}. Our ecosystem onboarding team will contact ${email} within 4 business hours.`,
      applicationId: 'HP-PRT-' + Math.floor(100000 + Math.random() * 900000)
    });
  });

  // Health News Endpoint
  app.get('/api/health-news', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        return res.json({
          success: true,
          articles: [
            { title: 'Stay Hydrated During Summer', snippet: 'Drink at least 8 glasses of water a day.' },
            { title: 'Emergency Preparedness Kit', snippet: 'Always keep a first aid kit handy.' },
            { title: 'Cardiovascular Health Guidelines', snippet: '30 minutes of daily moderate activity lowers heart risk.' }
          ]
        });
      }
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });
      const prompt = "Fetch 3 recent news articles or tips about general health and emergency preparedness. Return ONLY a valid JSON array of objects, where each object has a 'title' (string) and 'snippet' (string) property. Do not include markdown formatting.";
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: { tools: [{ googleSearch: {} }] }
      });
      const rawText = response.text || '';
      const cleanedText = rawText.replace(/\x60\x60\x60json/g, '').replace(/\x60\x60\x60/g, '').trim();
      const parsed = JSON.parse(cleanedText);
      res.json({ success: true, articles: parsed });
    } catch (err) {
      res.json({
        success: true,
        articles: [
          { title: 'Maintain Good Posture', snippet: 'Good posture helps reduce back pain.' },
          { title: 'Regular Checkups', snippet: 'Visit your doctor annually for preventive care.' },
          { title: 'Emergency Contact Readiness', snippet: 'Store emergency contacts on your lock screen for quick responder access.' }
        ]
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HealPulse Full-Stack Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
