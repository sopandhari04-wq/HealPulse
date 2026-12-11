import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, QrCode, ShoppingBag, AlertTriangle, CheckCircle2, Clock, Activity, 
  ShieldAlert, Sparkles, Send, Download, RefreshCw, Plus, Heart, Thermometer, 
  Pill, Check, X, Smartphone, Monitor, PhoneCall, Shield, User, ArrowRight, ClipboardList, WifiOff, CreditCard, Cloud, Trash2
} from 'lucide-react';
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  limit,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError, clampStr, clampStrList } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { mockInitialPatient, mockMedicines } from '../../data/mockEcosystemData';
import { PatientOnboardingWizard } from './PatientOnboardingWizard';
import { MultilingualAITriageChat } from './MultilingualAITriageChat';
import { PatientProfile } from '../../types';

import { GeneralHealthChat } from './GeneralHealthChat';

interface PatientRoleViewProps {
  onTriggerSOS: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  type?: 'text' | 'red_alert' | 'cough_summary' | 'fever_summary';
}

interface PillReminder {
  id: string;
  medicine: string;
  dosage: string;
  time: string;
  status: 'taken' | 'pending' | 'upcoming';
}

export const PatientRoleView: React.FC<PatientRoleViewProps> = ({ onTriggerSOS }) => {
  const { user, authReady, openAuthModal } = useAuth();
  // Navigation & View Mode
  const [activeTab, setActiveTab] = useState<'dashboard' | 'triage' | 'qrid' | 'pharmacy' | 'diagnostics' | 'family' | 'insurance'>('dashboard');
  const [viewMode, setViewMode] = useState<'web' | 'mobile'>('web');
  const [isQRModalOpen, setIsQRModalOpen] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const notifyUser = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  // Patient Intake Onboarding Wizard State
  const [showWizard, setShowWizard] = useState<boolean>(() => {
    try {
      const onboarded = localStorage.getItem('healpulse_patient_onboarded');
      return onboarded !== 'true';
    } catch {
      return true;
    }
  });

  // Patient Profile (Loaded from localStorage or default mock, synced from Cloud Firestore when signed in)
  const [patientProfile, setPatientProfile] = useState<PatientProfile>(() => {
    try {
      const saved = localStorage.getItem('healpulse_patient_data');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse patient data:', e);
    }
    return mockInitialPatient;
  });

  useEffect(() => {
    if (!user) return;
    setPatientProfile((prev) => ({
      ...prev,
      id: user.id,
      name: user.full_name || prev.name,
      age: user.age ?? prev.age,
      gender: user.gender || prev.gender,
      phone: user.phone || prev.phone,
      preferredLanguage: user.preferred_language || prev.preferredLanguage,
      bloodGroup: user.blood_group || prev.bloodGroup,
      abhaId: user.abha_id || prev.abhaId,
      allergies: user.allergies && user.allergies.length > 0 ? user.allergies : prev.allergies,
      chronicConditions:
        user.chronic_conditions && user.chronic_conditions.length > 0
          ? user.chronic_conditions
          : prev.chronicConditions,
      emergencyContactName: user.emergency_contact_name || prev.emergencyContactName,
      emergencyContactPhone: user.emergency_contact_phone || prev.emergencyContactPhone,
      lastUpdated: 'Synced with Cloud Firestore',
    }));
  }, [user]);

  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // AI Chatbot State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: `Hello ${patientProfile.name ? patientProfile.name.split(' ')[0] : 'Rahul'}, what symptoms are you experiencing today? I am your HealPulse Clinical AI Assistant.`,
      timestamp: 'Just now',
      type: 'text'
    }
  ]);

  const handleWizardComplete = (updatedProfile: PatientProfile) => {
    setPatientProfile(updatedProfile);
    setShowWizard(false);
    setActiveTab('dashboard');
    setIsQRModalOpen(true);
    setChatMessages([
      {
        id: Date.now().toString(),
        sender: 'ai',
        text: `Hello ${updatedProfile.name.split(' ')[0]}, your clinical intake profile is verified and synced with ABHA ID (${updatedProfile.abhaId}). What symptoms are you experiencing today? I am your HealPulse Clinical AI Assistant (Language: ${updatedProfile.preferredLanguage || 'English'}).`,
        timestamp: 'Just now',
        type: 'text'
      }
    ]);
  };
  const [chatInput, setChatInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [connectedDoctorQueue, setConnectedDoctorQueue] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Smart Pill Reminders
  const [pillReminders, setPillReminders] = useState<PillReminder[]>([
    { id: '1', medicine: 'Amoxicillin 500mg', dosage: '1 tablet after food', time: '8:00 AM', status: 'taken' },
    { id: '2', medicine: 'Paracetamol 500mg', dosage: '1 tablet for mild fever', time: '2:00 PM', status: 'pending' },
    { id: '3', medicine: 'Cetirizine 10mg', dosage: '1 tablet before sleep', time: '9:00 PM', status: 'upcoming' }
  ]);
  const [isAddingPill, setIsAddingPill] = useState(false);
  const [newPillMed, setNewPillMed] = useState('');
  const [newPillDosage, setNewPillDosage] = useState('');
  const [newPillTime, setNewPillTime] = useState('08:00 PM');

  // Subscribe to Cloud Firestore pillReminders when authenticated
  const uid = user?.id;
  useEffect(() => {
    if (!authReady || !uid) return;
    const pillsPath = `users/${uid}/pillReminders`;
    const q = query(
      collection(db, 'users', uid, 'pillReminders'),
      where('userId', '==', uid),
      limit(30)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: PillReminder[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          const statusVal =
            d.status === 'taken' || d.status === 'pending' || d.status === 'upcoming'
              ? d.status
              : 'pending';
          items.push({
            id: docSnap.id,
            medicine: String(d.medicine || ''),
            dosage: String(d.dosage || ''),
            time: String(d.scheduledTime || ''),
            status: statusVal,
          });
        });
        if (items.length > 0) {
          setPillReminders(items);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, pillsPath);
      }
    );
    return unsubscribe;
  }, [authReady, uid]);

  // Vitals Graph State
  const [selectedVital, setSelectedVital] = useState<'hr' | 'spo2' | 'temp'>('hr');

  // Pharmacy State
  const [cart, setCart] = useState<{ [key: string]: number }>({});
  const [orderPlaced, setOrderPlaced] = useState<boolean>(false);

  const quickReplyChips = [
    'Chest Pain / Difficulty Breathing',
    'High Fever & Chills',
    'Mild Cough & Cold',
    'Severe Abdominal Pain'
  ];

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  // Handle Quick Reply or Manual Chat Submission
  const handleSendMessage = (messageText: string) => {
    if (!messageText.trim()) return;

    const userMsgId = Date.now().toString();
    const newUserMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'text'
    };

    setChatMessages((prev) => [...prev, newUserMsg]);
    setChatInput('');
    setIsTyping(true);

    // Simulate AI Response based on Prompt Requirements
    setTimeout(() => {
      setIsTyping(false);
      const lower = messageText.toLowerCase();

      if (lower.includes('chest pain') || lower.includes('breathing') || lower.includes('difficulty breathing')) {
        // REQUIREMENT: "Chest Pain" -> RED ALERT banner
        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: 'CRITICAL WARNING: Chest symptoms indicate potential cardiovascular or respiratory distress.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'red_alert'
        };
        setChatMessages((prev) => [...prev, aiMsg]);
      } else if (lower.includes('mild cough') || lower.includes('cough & cold') || lower.includes('cough')) {
        // REQUIREMENT: "Mild Cough" -> Display AI Summary: "Symptom: Mild Upper Respiratory Infection. Duration: 2 days." then show button "Connect to 24/7 On-Call Doctor"
        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: 'AI Assessment Complete: Symptom: Mild Upper Respiratory Infection. Duration: 2 days.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'cough_summary'
        };
        setChatMessages((prev) => [...prev, aiMsg]);
      } else if (lower.includes('fever') || lower.includes('chills')) {
        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: 'AI Assessment Complete: Symptom: Acute Febrile Illness / High Fever. Duration: 1 day.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'fever_summary'
        };
        setChatMessages((prev) => [...prev, aiMsg]);
      } else {
        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: `Thank you for sharing. I have recorded your symptom (${messageText}) into your ABHA health timeline. Our Doctor-in-the-Loop system is monitoring your vitals.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'cough_summary'
        };
        setChatMessages((prev) => [...prev, aiMsg]);
      }
    }, 1000);
  };

  const handleMarkPillTaken = async (id: string) => {
    if (authReady && uid) {
      const pillPath = `users/${uid}/pillReminders/${id}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'pillReminders', id), {
          status: 'taken',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, pillPath);
      }
    } else {
      setPillReminders((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: 'taken' as const } : p))
      );
    }
  };

  const handleAddPillReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPillMed.trim()) return;
    const medicine = clampStr(newPillMed, 120);
    const dosage = clampStr(newPillDosage, 120, '1 tablet');
    const scheduledTime = clampStr(newPillTime, 30, '08:00 PM');

    if (authReady && uid) {
      const pillRef = doc(collection(db, 'users', uid, 'pillReminders'));
      const pillPath = `users/${uid}/pillReminders/${pillRef.id}`;
      try {
        await setDoc(pillRef, {
          userId: uid,
          medicine,
          dosage,
          scheduledTime,
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, pillPath);
      }
    } else {
      setPillReminders((prev) => [
        ...prev,
        {
          id: `pill_${Date.now()}`,
          medicine,
          dosage,
          time: scheduledTime,
          status: 'pending',
        },
      ]);
    }
    setNewPillMed('');
    setNewPillDosage('');
    setIsAddingPill(false);
  };

  const handleDeletePillReminder = async (id: string) => {
    if (authReady && uid) {
      const pillPath = `users/${uid}/pillReminders/${id}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'pillReminders', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, pillPath);
      }
    } else {
      setPillReminders((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const addToCart = (medId: string) => {
    setCart((prev) => ({ ...prev, [medId]: (prev[medId] || 0) + 1 }));
  };

  const handleCheckoutPharmacy = async () => {
    const selectedItems = (Object.entries(cart) as [string, number][])
      .filter(([, qty]) => qty > 0)
      .map(([medId, qty]) => {
        const med = mockMedicines.find((m) => m.id === medId);
        return med ? `${med.name} x${qty}` : `${medId} x${qty}`;
      });

    if (authReady && uid && selectedItems.length > 0) {
      const orderRef = doc(collection(db, 'users', uid, 'pharmacyOrders'));
      const orderPath = `users/${uid}/pharmacyOrders/${orderRef.id}`;
      try {
        await setDoc(orderRef, {
          userId: uid,
          orderCode: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
          patientName: clampStr(patientProfile.name, 100, 'Patient'),
          deliveryAddress: 'Patient ABHA Home Address (Express Delivery)',
          items: clampStrList(selectedItems, 20, 120),
          status: 'Received',
          etaMinutes: 12,
          riderName: 'Vikram Singh (Rider #82)',
          riderPhone: '+91 98111 22334',
          temperatureControlled: true,
          sourceRole: 'patient',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, orderPath);
      }
    }

    setOrderPlaced(true);
    setTimeout(() => {
      setCart({});
    }, 3000);
  };

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-700/80 overflow-hidden shadow-2xl text-slate-100 relative">

      {statusNotice && (
        <div
          role="status"
          aria-live="polite"
          className="bg-emerald-950/95 border-b border-emerald-500/40 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 text-xs text-emerald-200 animate-fadeIn"
        >
          <span className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            {statusNotice}
          </span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="text-emerald-300 hover:text-white font-bold px-2 py-0.5 rounded transition-colors"
            aria-label="Dismiss notification"
          >
            Dismiss
          </button>
        </div>
      )}
      
      {/* 1. TOP HEADER & NAVIGATION */}
      <div className="bg-slate-800/90 px-4 sm:px-6 py-4 border-b border-slate-700 flex flex-wrap items-center justify-between gap-4">
        {/* User Profile Info */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#0284C7] flex items-center justify-center text-white font-extrabold text-lg shadow-md shrink-0">
            {patientProfile.name ? patientProfile.name.split(' ').map(n => n[0]).join('').substring(0, 2) : 'RS'}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-extrabold text-lg text-white">
                {patientProfile.name}
              </h3>
              <span className="bg-blue-500/20 text-[#0D9488] border border-[#0D9488]/40 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#0D9488]" /> ABHA Synced
              </span>
            </div>
            <p className="text-xs text-slate-300 flex items-center gap-2 mt-0.5">
              <span>Age: <strong className="text-white">{patientProfile.age} yrs</strong></span>
              <span>•</span>
              <span>Blood Group: <strong className="text-[#E11D48] font-bold">{patientProfile.bloodGroup}</strong></span>
              <span>•</span>
              <span className="font-mono text-slate-400">ID: {patientProfile.abhaId}</span>
              {patientProfile.preferredLanguage && (
                <>
                  <span>•</span>
                  <span className="text-cyan-300 font-semibold">{patientProfile.preferredLanguage}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Action Controls: Intake Wizard, QR Pass Button & Mobile View Switcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setShowWizard(!showWizard)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition-all ${
              showWizard 
                ? 'bg-emerald-600 text-white hover:bg-emerald-500' 
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
            title="Sleek Step-by-Step Intake Form Flow"
          >
            <ClipboardList className="w-4 h-4 text-[#0D9488]" />
            <span>{showWizard ? 'View Dashboard' : 'Intake Wizard'}</span>
          </button>

          <button
            onClick={() => setIsQRModalOpen(true)}
            className="bg-[#0284C7] hover:bg-blue-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs shadow-md shadow-blue-500/20 flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
          >
            <QrCode className="w-4 h-4 text-cyan-200" />
            <span>Health QR Pass</span>
          </button>

          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-700">
            <button
              onClick={() => setViewMode('web')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                viewMode === 'web' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
              title="Full Web View"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Web</span>
            </button>
            <button
              onClick={() => setViewMode('mobile')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                viewMode === 'mobile' ? 'bg-[#0284C7] text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
              title="Mobile Phone View"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Phone View</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation Row */}
      <div className="bg-slate-950 px-4 sm:px-6 py-2 border-b border-slate-800 flex items-center justify-between overflow-x-auto text-xs">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'dashboard'
                ? 'bg-[#0284C7] text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" /> Patient Dashboard
          </button>
          <button
            onClick={() => setActiveTab('triage')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'triage'
                ? 'bg-[#0284C7] text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Bot className="w-3.5 h-3.5" /> AI Symptom Intake Chat
          </button>
          <button
            onClick={() => setActiveTab('qrid')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'qrid'
                ? 'bg-[#0284C7] text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" /> ABHA Health Summary
          </button>
          <button
            onClick={() => setActiveTab('pharmacy')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'pharmacy'
                ? 'bg-[#0284C7] text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Express Pharmacy
          </button>
          <button
            onClick={() => setActiveTab('diagnostics')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'diagnostics'
                ? 'bg-[#0284C7] text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" /> At-Home Labs
          </button>
          <button
            onClick={() => setActiveTab('family')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'family'
                ? 'bg-[#0284C7] text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" /> Family Circle
          </button>
          <button
            onClick={() => setActiveTab('insurance')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'insurance'
                ? 'bg-[#0284C7] text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" /> Cashless Insurance
          </button>
        </div>

        <div className="hidden md:flex items-center gap-2 text-[11px] text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          ABHA Gateway: Active
        </div>
      </div>

      {/* MAIN CONTAINER CONTENT WITH MOBILE MOCKUP TOGGLE SUPPORT */}
      <div className={`p-4 sm:p-6 transition-all ${viewMode === 'mobile' ? 'flex justify-center bg-slate-950 py-8' : ''}`}>
        
        {/* PHONE FRAME WRAPPER IF MOBILE VIEW SELECTED */}
        <div className={viewMode === 'mobile' ? 'w-full max-w-sm bg-slate-900 rounded-[38px] border-4 border-slate-700 shadow-2xl overflow-hidden p-4 relative' : 'w-full'}>
          {viewMode === 'mobile' && (
            <div className="w-32 h-4 bg-slate-800 rounded-full mx-auto mb-4 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-slate-900 border border-slate-700"></div>
            </div>
          )}

          {/* SHOW ONBOARDING INTAKE WIZARD OR MAIN DASHBOARD TABS */}
          {showWizard ? (
            <PatientOnboardingWizard
              initialData={patientProfile}
              onComplete={handleWizardComplete}
              onSkip={() => setShowWizard(false)}
            />
          ) : (
            <>
              {/* DASHBOARD VIEW (GENERAL CHATBOT + VITALS + PILLS) */}
              {activeTab === 'dashboard' && (
            <div className="space-y-6">
            
            <div className="bg-slate-950/80 p-6 rounded-2xl border border-slate-800 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-4 gap-4">
                <div>
                  <h4 className="font-bold text-[#0D9488] text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
                    <Activity className="w-4 h-4" /> REQUIREMENT 1 • AI-POWERED PATIENT DASHBOARD
                  </h4>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-2">Health Command Center</h2>
                  <p className="text-sm text-slate-400">Real-time wearable vitals sync, smart medication adherence tracking, and AI health assistant.</p>
                </div>
                <button className="bg-[#0284C7] hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg transition-colors">
                  <Download className="w-4 h-4" /> Download Health Report
                </button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* LEFT COLUMN: GENERAL HEALTH AI CHATBOT */}
              <div className="lg:col-span-7">
                <GeneralHealthChat patientProfile={patientProfile} />
              </div>

              {/* RIGHT COLUMN: ACTIVE VITALS & RECOVERY GRAPH + PILL REMINDER TIMELINE */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* WIDGET 1: ACTIVE VITALS & RECOVERY GRAPH */}
                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-5">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-extrabold text-[#0D9488] uppercase tracking-wider block">
                        WEARABLE SYNC
                      </span>
                      <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                        <Activity className="w-4 h-4 text-emerald-400" /> Active Vitals & Recovery Graph
                      </h4>
                    </div>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                      Synced 2m ago
                    </span>
                  </div>

                  {/* Vitals Summary Metric Cards */}
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <button
                      onClick={() => setSelectedVital('hr')}
                      className={`p-2.5 rounded-xl border transition-all ${
                        selectedVital === 'hr'
                          ? 'bg-red-500/10 border-red-500 text-white font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <Heart className="w-3.5 h-3.5 text-[#E11D48] mx-auto mb-1" />
                      <span className="text-[9px] block text-slate-400">Heart Rate</span>
                      <span className="text-sm font-black text-[#E11D48]">76 BPM</span>
                    </button>

                    <button
                      onClick={() => setSelectedVital('spo2')}
                      className={`p-2.5 rounded-xl border transition-all ${
                        selectedVital === 'spo2'
                          ? 'bg-cyan-500/10 border-[#0D9488] text-white font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <Activity className="w-3.5 h-3.5 text-[#0D9488] mx-auto mb-1" />
                      <span className="text-[9px] block text-slate-400">SpO2 Level</span>
                      <span className="text-sm font-black text-[#0D9488]">98%</span>
                    </button>

                    <button
                      onClick={() => setSelectedVital('temp')}
                      className={`p-2.5 rounded-xl border transition-all ${
                        selectedVital === 'temp'
                          ? 'bg-amber-500/10 border-amber-500 text-white font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <Thermometer className="w-3.5 h-3.5 text-amber-400 mx-auto mb-1" />
                      <span className="text-[9px] block text-slate-400">Body Temp</span>
                      <span className="text-sm font-black text-amber-300">98.4°F</span>
                    </button>
                  </div>

                  {/* Visual SVG Vitals Graph Curve */}
                  <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                      <span>Daily Trend (Today)</span>
                      <span className="text-[#0D9488]">
                        {selectedVital === 'hr' && 'Range: 68 - 84 BPM'}
                        {selectedVital === 'spo2' && 'Range: 97 - 99%'}
                        {selectedVital === 'temp' && 'Range: 98.1 - 98.6°F'}
                      </span>
                    </div>

                    <div className="h-28 w-full relative flex items-end">
                      {/* SVG Wave */}
                      <svg className="w-full h-full overflow-visible" viewBox="0 0 300 80">
                        <defs>
                          <linearGradient id="vitalGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#0284C7" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M 0,50 Q 50,20 100,45 T 200,30 T 300,40 L 300,80 L 0,80 Z"
                          fill="url(#vitalGrad)"
                        />
                        <path
                          d="M 0,50 Q 50,20 100,45 T 200,30 T 300,40"
                          fill="none"
                          stroke={selectedVital === 'hr' ? '#E11D48' : selectedVital === 'spo2' ? '#0D9488' : '#f59e0b'}
                          strokeWidth="3"
                        />
                        {/* Data Points */}
                        <circle cx="50" cy="35" r="4" fill="#0284C7" />
                        <circle cx="100" cy="45" r="4" fill="#0D9488" />
                        <circle cx="200" cy="30" r="4" fill="#0D9488" />
                        <circle cx="280" cy="40" r="5" fill="#E11D48" className="animate-ping" />
                      </svg>
                    </div>

                    <div className="flex justify-between text-[9px] text-slate-500 font-mono pt-1">
                      <span>8 AM</span>
                      <span>11 AM</span>
                      <span>2 PM</span>
                      <span>5 PM</span>
                      <span>8 PM (Now)</span>
                    </div>
                  </div>
                </div>

                {/* WIDGET 2: SMART PILL REMINDER TIMELINE */}
                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-5">
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-1">
                    <h4 className="font-bold text-white text-base flex items-center gap-2">
                      <Pill className="w-5 h-5 text-[#0284C7]" /> Smart Pill Reminder Timeline
                    </h4>
                    <div className="flex items-center gap-2">
                      {user ? (
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Cloud className="w-3 h-3" /> Cloud Synced
                        </span>
                      ) : (
                        <button
                          onClick={openAuthModal}
                          className="text-[10px] font-bold text-cyan-300 hover:underline"
                        >
                          Sign in to save
                        </button>
                      )}
                      <button
                        onClick={() => setIsAddingPill(!isAddingPill)}
                        className="text-[11px] font-bold bg-[#0284C7] hover:bg-blue-600 text-white px-2.5 py-1 rounded-lg flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Dose
                      </button>
                    </div>
                  </div>

                  {isAddingPill && (
                    <form onSubmit={handleAddPillReminder} className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2.5 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          required
                          maxLength={120}
                          value={newPillMed}
                          onChange={(e) => setNewPillMed(e.target.value)}
                          placeholder="Medicine (e.g. Metformin 500mg)"
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-[#0284C7]"
                        />
                        <input
                          type="text"
                          maxLength={120}
                          value={newPillDosage}
                          onChange={(e) => setNewPillDosage(e.target.value)}
                          placeholder="Dosage (e.g. 1 tablet after dinner)"
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-[#0284C7]"
                        />
                        <input
                          type="text"
                          maxLength={30}
                          value={newPillTime}
                          onChange={(e) => setNewPillTime(e.target.value)}
                          placeholder="Time (e.g. 08:00 PM)"
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-[#0284C7]"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setIsAddingPill(false)}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 font-bold"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                        >
                          Save Reminder
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-3">
                    {pillReminders.map((pill) => (
                      <div
                        key={pill.id}
                        className={`p-4 rounded-xl border flex items-center justify-between text-xs transition-all ${
                          pill.status === 'taken'
                            ? 'bg-emerald-950/40 border-emerald-800/60'
                            : pill.status === 'pending'
                            ? 'bg-amber-950/30 border-amber-700/50'
                            : 'bg-slate-950/60 border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                            pill.status === 'taken' ? 'bg-emerald-500 text-slate-950' :
                            pill.status === 'pending' ? 'bg-amber-500 text-slate-950' :
                            'bg-slate-800 text-slate-400'
                          }`}>
                            <Pill className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-bold text-white text-sm mb-0.5">{pill.medicine}</div>
                            <div className="text-[11px] text-slate-400">{pill.dosage} • {pill.time}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {pill.status === 'pending' || pill.status === 'upcoming' ? (
                            <button
                              onClick={() => handleMarkPillTaken(pill.id)}
                              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-2 rounded-xl text-xs shadow flex items-center gap-1.5 transition-colors"
                            >
                              <Check className="w-4 h-4" /> Mark Taken
                            </button>
                          ) : (
                            <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5 border border-emerald-500/30 bg-emerald-950/50 px-3 py-1.5 rounded-xl">
                              <Check className="w-3.5 h-3.5" /> Taken ✓
                            </span>
                          )}
                          <button
                            onClick={() => handleDeletePillReminder(pill.id)}
                            title="Delete reminder"
                            className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            </div>
            
            {/* CHRONIC CONDITION MANAGEMENT & AI DIET PROTOCOLS */}
            <div className="bg-slate-950/80 p-6 rounded-2xl border border-slate-800 space-y-6 mt-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-4">
                <div>
                  <h4 className="font-bold text-[#0D9488] text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
                    <Heart className="w-4 h-4" /> REQUIREMENT 5 • CHRONIC CONDITION MANAGEMENT & AI DIET PROTOCOLS
                  </h4>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-2">Condition-Specific Care Pathways & Dietary Logging</h2>
                  <p className="text-sm text-slate-400">Structured long-term recovery pathways for Diabetes, Hypertension, and Post-Cardiac Care with wearable vital logging and AI diet adaptation.</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 text-sm">Active Program:</span>
                  <select className="bg-slate-900 border border-slate-700 text-white font-bold py-2 px-4 rounded-xl text-sm focus:outline-none focus:border-[#0284C7]">
                    <option>Type 2 Diabetes Control</option>
                    <option>Hypertension Management</option>
                    <option>Post-Cardiac Care</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left/Top Column (Pathway & Vitals) */}
                <div className="lg:col-span-12 space-y-6">
                  {/* Care Pathway Overview */}
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                      <div>
                        <span className="text-[10px] font-bold text-[#0D9488] uppercase tracking-wider block mb-1">Post-Care Long-Term Program</span>
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <Activity className="w-5 h-5 text-[#0D9488]" /> Type 2 Diabetes Control Care Pathway
                        </h3>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400 mb-1 font-bold">Program Progress</p>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-black text-emerald-400">65% Completed</span>
                          <div className="w-24 h-2.5 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: '65%' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Target Metrics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                      <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-xl">
                        <p className="text-[10px] text-slate-500 mb-1">Target Fasting Glucose</p>
                        <p className="text-sm font-bold text-emerald-400">80 - 110 mg/dL</p>
                      </div>
                      <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-xl">
                        <p className="text-[10px] text-slate-500 mb-1">Target Post-Prandial</p>
                        <p className="text-sm font-bold text-[#0D9488]">120 - 150 mg/dL</p>
                      </div>
                      <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-xl">
                        <p className="text-[10px] text-slate-500 mb-1">Target Blood Pressure</p>
                        <p className="text-sm font-bold text-slate-300">110 - 125 mmHg / 70 - 80 mmHg</p>
                      </div>
                      <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-xl">
                        <p className="text-[10px] text-slate-500 mb-1">Target Weight</p>
                        <p className="text-sm font-bold text-amber-400">72 kg</p>
                      </div>
                    </div>

                    {/* Milestones Roadmap */}
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Structured Weekly Milestones Roadmap</h4>
                      
                      <div className="bg-emerald-950/20 border border-emerald-500/30 p-4 rounded-xl flex items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="bg-emerald-500 text-emerald-950 p-1.5 rounded-lg">
                            <Check className="w-4 h-4" />
                          </div>
                          <div>
                            <h5 className="font-bold text-white text-sm">Basal Insulin & Fasting Glucose Stabilization</h5>
                            <p className="text-xs text-slate-400">Maintain fasting blood sugar &lt; 120 mg/dL for 7 consecutive days</p>
                          </div>
                        </div>
                        <div className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-md">Goal: Fasting Glucose &lt; 120</div>
                      </div>
                      
                      <div className="bg-emerald-950/20 border border-emerald-500/30 p-4 rounded-xl flex items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="bg-emerald-500 text-emerald-950 p-1.5 rounded-lg">
                            <Check className="w-4 h-4" />
                          </div>
                          <div>
                            <h5 className="font-bold text-white text-sm">Post-Prandial Glycemic Index Adjustment</h5>
                            <p className="text-xs text-slate-400">Monitor 2-hour post-meal blood sugar and adapt low-GI meals</p>
                          </div>
                        </div>
                        <div className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-md">Goal: PP Glucose &lt; 160</div>
                      </div>
                      
                      <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-xl flex items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="bg-slate-800 text-slate-400 p-1.5 rounded-lg font-bold text-xs px-2.5">
                            W3
                          </div>
                          <div>
                            <h5 className="font-bold text-white text-sm">Continuous Glucose Sensor Sync & HbA1c Check</h5>
                            <p className="text-xs text-slate-400">Active wearable monitoring and 90-day HbA1c target &lt; 7.0%</p>
                          </div>
                        </div>
                        <div className="text-[10px] font-bold text-slate-500 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">Goal: HbA1c &lt; 7.0%</div>
                      </div>
                      
                      <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-xl flex items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="bg-slate-800 text-slate-400 p-1.5 rounded-lg font-bold text-xs px-2.5">
                            W4
                          </div>
                          <div>
                            <h5 className="font-bold text-white text-sm">Long-Term Lifestyle Maintenance & Renal Shield</h5>
                            <p className="text-xs text-slate-400">Sustain target glycemic levels with routine microalbuminuria screening</p>
                          </div>
                        </div>
                        <div className="text-[10px] font-bold text-slate-500 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">Goal: Normal Microalbumin</div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Lower grid for Vitals Log and AI Diet Plan */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    
                    {/* Vital Logging Form */}
                    <div className="md:col-span-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-5 flex flex-col">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-bold text-white text-base flex items-center gap-2">
                          <Activity className="w-5 h-5 text-[#0284C7]" /> Daily Vital & Wearable Log
                        </h4>
                        <div className="text-[9px] text-[#0D9488] font-bold uppercase tracking-wider flex items-center gap-1">
                          Bluetooth Sync Ready
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Fasting Glucose (mg/dL)</label>
                          <input type="text" defaultValue="105" className="w-full bg-slate-950 border border-slate-800 text-white text-sm font-bold rounded-lg px-3 py-2 focus:outline-none" />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Post-Prandial (mg/dL)</label>
                          <input type="text" defaultValue="142" className="w-full bg-slate-950 border border-slate-800 text-white text-sm font-bold rounded-lg px-3 py-2 focus:outline-none" />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Systolic BP</label>
                          <input type="text" defaultValue="120" className="w-full bg-slate-950 border border-slate-800 text-white text-sm font-bold rounded-lg px-3 py-2 focus:outline-none" />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Diastolic BP</label>
                          <input type="text" defaultValue="80" className="w-full bg-slate-950 border border-slate-800 text-white text-sm font-bold rounded-lg px-3 py-2 focus:outline-none" />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Weight (kg)</label>
                          <input type="text" defaultValue="74.0" className="w-full bg-slate-950 border border-slate-800 text-white text-sm font-bold rounded-lg px-3 py-2 focus:outline-none" />
                        </div>
                      </div>
                      <button className="w-full bg-[#0284C7] hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-sm transition-colors mt-auto">
                        + Log Today's Vitals
                      </button>
                    </div>

                    {/* AI Diet Protocol */}
                    <div className="md:col-span-8 bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-4">
                        <div>
                          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">AI Clinical Nutrition Engine</span>
                          <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Heart className="w-5 h-5 text-emerald-400" /> Adaptive Dietary & Lifestyle Plan
                          </h3>
                        </div>
                        <div className="bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 px-3 py-1.5 rounded-lg text-xs font-bold">
                          Adapted for Glycemic & Anemia Markers
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        {/* Breakfast Protocol */}
                        <div className="bg-slate-950/50 border border-slate-800 p-5 rounded-xl">
                          <div className="flex justify-between items-center mb-3">
                            <h4 className="font-bold text-[#0D9488] text-xs uppercase tracking-wider">Breakfast Meal Protocol</h4>
                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/50 border border-emerald-500/20 px-2 py-0.5 rounded">Glycemic Load: Low</span>
                          </div>
                          <p className="text-xs text-slate-300 mb-2 leading-relaxed">
                            <strong className="text-emerald-400">Recommended Foods:</strong> Steel-Cut Oats with Chia & Flax Seeds • Boiled Egg Whites / Sprouted Moong Dal • Pomegranate & Spinach Smoothie
                          </p>
                          <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                            <strong className="text-red-400">Foods to Avoid:</strong> White Bread / Sweetened Cereals • Packaged Fruit Juices • Fried Refined Flour Items
                          </p>
                          <div className="bg-[#0284C7]/10 border border-[#0284C7]/30 p-3 rounded-lg flex items-start gap-2">
                            <Sparkles className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                              AI Recommendation: High Post-Prandial Blood Sugar (185 mg/dL) detected in recent lab report. Pair complex carbohydrates with healthy proteins and 1 tbsp cinnamon or fenugreek water.
                            </p>
                          </div>
                        </div>

                        {/* Lunch Protocol */}
                        <div className="bg-slate-950/50 border border-slate-800 p-5 rounded-xl">
                          <div className="flex justify-between items-center mb-3">
                            <h4 className="font-bold text-[#0D9488] text-xs uppercase tracking-wider">Lunch Meal Protocol</h4>
                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/50 border border-emerald-500/20 px-2 py-0.5 rounded">Glycemic Load: Low</span>
                          </div>
                          <p className="text-xs text-slate-300 mb-2 leading-relaxed">
                            <strong className="text-emerald-400">Recommended Foods:</strong> Multi-grain Roti (Jowar/Bajra) • Steamed Brown Rice with Dal & Palak Paneer • Cucumber & Tomato Salad with Lemon Dressing
                          </p>
                          <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                            <strong className="text-red-400">Foods to Avoid:</strong> Polished White Rice • Sweetened Yogurt • Creamy Gravies
                          </p>
                          <div className="bg-[#0284C7]/10 border border-[#0284C7]/30 p-3 rounded-lg flex items-start gap-2">
                            <Sparkles className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                              AI Recommendation: Lemon dressing enhances non-heme iron absorption from palak (spinach) to support Hemoglobin recovery.
                            </p>
                          </div>
                        </div>
                      </div>
                      
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            </div>
          )}

          {/* AI SYMPTOM INTAKE CHAT (TRIAGE) */}
          {activeTab === 'triage' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 lg:col-start-3">
                <MultilingualAITriageChat
                  patientProfile={patientProfile}
                  onTriggerSOS={onTriggerSOS}
                  connectedDoctorQueue={connectedDoctorQueue}
                  setConnectedDoctorQueue={setConnectedDoctorQueue}
                />
              </div>
            </div>
          )}

          {/* TAB 2: ABHA HEALTH SUMMARY & QR PASS */}
          {activeTab === 'qrid' && (
            <div className="bg-slate-950/80 p-6 rounded-2xl border border-slate-800 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                  <h4 className="font-bold text-white text-base flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-[#0D9488]" /> ABHA Health Summary & QR Pass
                  </h4>
                  <p className="text-xs text-slate-400">Linked to Ayushman Bharat Digital Mission (ABDM)</p>
                </div>
                <button
                  onClick={() => setIsEditingProfile(!isEditingProfile)}
                  className="text-xs text-[#0284C7] hover:underline font-bold"
                >
                  {isEditingProfile ? 'Save Profile' : 'Edit Info'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Full Name:</span>
                      <strong className="text-white">{patientProfile.name}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">ABHA Number:</span>
                      <strong className="font-mono text-[#0D9488]">{patientProfile.abhaId}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Blood Group:</span>
                      <strong className="text-[#E11D48] font-bold">{patientProfile.bloodGroup}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Known Allergies:</span>
                      <strong className="text-amber-300">{patientProfile.allergies.join(', ')}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Chronic Conditions:</span>
                      <strong className="text-slate-200">{patientProfile.chronicConditions.join(', ')}</strong>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setIsQRModalOpen(true)}
                      className="bg-[#0284C7] hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md"
                    >
                      <QrCode className="w-4 h-4" /> Open Fullscreen QR Modal
                    </button>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-900 to-blue-950 p-6 rounded-2xl border border-blue-500/30 text-center space-y-3">
                  <div className="bg-white p-4 rounded-xl inline-block shadow-inner">
                    <div className="w-36 h-36 bg-slate-950 p-2 rounded-lg flex flex-col justify-between items-center relative overflow-hidden">
                      <div className="w-full h-full border-2 border-dashed border-[#0D9488] rounded flex flex-wrap p-1 gap-1 justify-center items-center">
                        <div className="w-8 h-8 bg-[#0D9488] rounded-sm"></div>
                        <div className="w-8 h-8 bg-slate-100 rounded-sm"></div>
                        <div className="w-8 h-8 bg-[#0284C7] rounded-sm"></div>
                        <div className="w-12 h-6 bg-slate-100 rounded-sm"></div>
                        <div className="w-6 h-6 bg-[#0D9488] rounded-sm"></div>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs font-mono font-bold text-[#0D9488]">{patientProfile.abhaId}</p>
                  <p className="text-[11px] text-slate-400">Scan at any NABH hospital for &lt;0.2s ER check-in</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: EXPRESS PHARMACY STORE */}
          {activeTab === 'pharmacy' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-cyan-950/40 border border-[#0D9488]/30 p-4 rounded-xl">
                <div>
                  <h4 className="font-bold text-white text-sm flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#0D9488]" /> Hyperlocal 15-Minute Medicine Express
                  </h4>
                  <p className="text-xs text-slate-300">Cold-chain emergency medicines delivered directly to Rahul Sharma.</p>
                </div>

                {orderPlaced ? (
                  <div className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Rider #82 En Route (11m ETA)
                  </div>
                ) : (
                  <button
                    onClick={handleCheckoutPharmacy}
                    disabled={Object.keys(cart).length === 0}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-lg text-xs shadow-md disabled:opacity-40"
                  >
                    Checkout Express Cart ({Object.values(cart).reduce((a: number, b: number) => a + b, 0)} items)
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {mockMedicines.map((med) => (
                  <div key={med.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold text-[#0D9488] uppercase tracking-wider bg-blue-500/10 px-2 py-0.5 rounded border border-[#0D9488]/30">
                          {med.category}
                        </span>
                        <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {med.estDeliveryMins}m Express
                        </span>
                      </div>
                      <h5 className="font-bold text-white text-sm mb-1">{med.name}</h5>
                      <p className="text-xs text-slate-400 mb-3">{med.dosage}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-sm font-extrabold text-white">₹{med.price}</span>
                      <button
                        onClick={() => addToCart(med.id)}
                        className="bg-[#0284C7] hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded-lg font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add ({cart[med.id] || 0})
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: DIAGNOSTICS & LABS */}
          {activeTab === 'diagnostics' && (
            <div className="bg-slate-950/80 p-6 rounded-2xl border border-slate-800 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-4 gap-4">
                <div>
                  <h4 className="font-bold text-[#0D9488] text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
                    <Thermometer className="w-4 h-4" /> REQUIREMENT 1 • AT-HOME DIAGNOSTICS & AI LAB INGESTION
                  </h4>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-2">Home Sample Collection & Lab Report Parsing</h2>
                  <p className="text-sm text-slate-400">Schedule doorstep blood/urine collection and ingest PDF lab reports into structured EHR with AI critical alerts.</p>
                </div>
                <div className="flex gap-2">
                  <button className="bg-[#0284C7] hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg whitespace-nowrap transition-colors">
                    <Thermometer className="w-4 h-4" /> Book Sample Collection
                  </button>
                  <button className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 border border-slate-700 whitespace-nowrap transition-colors" onClick={() => notifyUser("PDF Analyzed! Hemoglobin is stable (13.8 g/dL). No critical AI alerts triggered.")}>
                    <Download className="w-4 h-4" /> Parse PDF Report & AI Alerts
                  </button>
                </div>
              </div>

              {/* Active Dispatch */}
              <div className="bg-emerald-950/20 border border-emerald-500/30 p-6 rounded-2xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                  <div className="flex items-start gap-3">
                    <div className="bg-emerald-500/20 p-2.5 rounded-lg text-emerald-400 mt-1">
                      <Thermometer className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-[#0D9488] uppercase tracking-wider mb-0.5">Active Phlebotomist Dispatch</p>
                      <h3 className="text-lg font-bold text-white">Full Body Comprehensive Health Panel</h3>
                    </div>
                  </div>
                  <div className="bg-emerald-950/50 border border-emerald-500/30 px-3 py-1.5 rounded-full flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span className="text-xs font-bold text-emerald-400">Status: Phlebotomist En Route</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-slate-950/50 border border-slate-800 p-3.5 rounded-xl">
                    <p className="text-[10px] text-slate-500 mb-1 text-center">Phlebotomist</p>
                    <p className="text-xs font-bold text-white text-center">Ramesh Patel (Cert. Phlebotomist ID #4092)</p>
                  </div>
                  <div className="bg-slate-950/50 border border-slate-800 p-3.5 rounded-xl">
                    <p className="text-[10px] text-slate-500 mb-1 text-center">Slot</p>
                    <p className="text-xs font-bold text-white text-center">07:00 AM - 08:00 AM</p>
                  </div>
                  <div className="bg-slate-950/50 border border-slate-800 p-3.5 rounded-xl">
                    <p className="text-[10px] text-slate-500 mb-1 text-center">Collection Address</p>
                    <p className="text-xs font-bold text-white text-center truncate">Flat 402, Sunrise Towers, HSR Layout Sector...</p>
                  </div>
                  <button className="bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/30 text-emerald-400 font-bold py-3.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2">
                    <PhoneCall className="w-3.5 h-3.5" /> Call Phlebotomist
                  </button>
                </div>
              </div>

              <h4 className="font-bold text-white text-base flex items-center gap-2 mt-8 mb-4">
                <Thermometer className="w-5 h-5 text-[#0D9488]" /> Select Diagnostic Test Package:
              </h4>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Test Packages */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Package 1 (Selected) */}
                  <div className="bg-slate-900 border-2 border-[#0284C7] p-5 rounded-xl space-y-4 cursor-pointer relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-[#0284C7]/10 rounded-bl-full -z-10"></div>
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="inline-block bg-[#0284C7]/20 text-[#0D9488] text-[10px] font-bold px-2.5 py-1 rounded-md mb-2 uppercase tracking-wider">Annual Preventive Health Checkup</span>
                        <h3 className="text-base font-bold text-white">Full Body Comprehensive Health Panel</h3>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-bold text-emerald-400">₹1499</span>
                        <span className="text-xs text-slate-500 line-through ml-2">₹3200</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">Complete Blood Count (CBC)</span>
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">Lipid Profile</span>
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">Liver Function (LFT)</span>
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">Kidney Function (KFT)</span>
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">Fasting Glucose & HbA1c</span>
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">Thyroid Profile (T3, T4, TSH)</span>
                    </div>
                    
                    <div className="flex justify-between items-center text-xs pt-2">
                      <span className="text-slate-400">Fasting: <strong className="text-amber-400">10 Hours Fasting Required</strong></span>
                      <span className="text-slate-400">Results in: <strong className="text-[#0D9488]">12 Hours</strong></span>
                    </div>
                  </div>

                  {/* Package 2 */}
                  <div className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-5 rounded-xl space-y-4 cursor-pointer transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="inline-block bg-[#0D9488]/10 text-[#0D9488] text-[10px] font-bold px-2.5 py-1 rounded-md mb-2 uppercase tracking-wider">Cardiovascular Risk Prevention</span>
                        <h3 className="text-base font-bold text-white">Advanced Cardiac & Lipid Shield</h3>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-bold text-emerald-400">₹1850</span>
                        <span className="text-xs text-slate-500 line-through ml-2">₹3800</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">ApoB / ApoA1 Ratio</span>
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">High-Sensitivity CRP (hs-CRP)</span>
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">Lipid Spectrum</span>
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">Homocysteine</span>
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">Troponin-T Screening</span>
                    </div>
                    
                    <div className="flex justify-between items-center text-xs pt-2">
                      <span className="text-slate-400">Fasting: <strong className="text-amber-400">12 Hours Fasting Required</strong></span>
                      <span className="text-slate-400">Results in: <strong className="text-[#0D9488]">8 Hours</strong></span>
                    </div>
                  </div>

                  {/* Package 3 */}
                  <div className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-5 rounded-xl space-y-4 cursor-pointer transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="inline-block bg-[#0D9488]/10 text-[#0D9488] text-[10px] font-bold px-2.5 py-1 rounded-md mb-2 uppercase tracking-wider">Quarterly Diabetic Progress Tracking</span>
                        <h3 className="text-base font-bold text-white">Diabetes & Metabolic Control Monitor</h3>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-bold text-emerald-400">₹699</span>
                        <span className="text-xs text-slate-500 line-through ml-2">₹1500</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">HbA1c (Glycated Hemoglobin)</span>
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">Fasting & Post-Prandial Blood Sugar</span>
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">Microalbuminuria Urine Test</span>
                      <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-md">Serum Insulin</span>
                    </div>
                    
                    <div className="flex justify-between items-center text-xs pt-2">
                      <span className="text-slate-400">Fasting: <strong className="text-amber-400">8 Hours Fasting Required</strong></span>
                      <span className="text-slate-400">Results in: <strong className="text-[#0D9488]">6 Hours</strong></span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Schedule Form */}
                <div className="lg:col-span-5">
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-5 sticky top-6">
                    <h4 className="font-bold text-white flex items-center gap-2 mb-2">
                      <Thermometer className="w-5 h-5 text-[#0D9488]" /> Schedule Doorstep Collection
                    </h4>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Patient Name</label>
                        <input type="text" readOnly value="Ananya Sharma (ABHA: 91-8820-1122-3004)" className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-lg px-4 py-2.5 focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Collection Date</label>
                        <input type="date" defaultValue="2026-07-27" className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-lg px-4 py-2.5 focus:outline-none [&::-webkit-calendar-picker-indicator]:invert" />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Time Slot Preference</label>
                        <select className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-lg px-4 py-2.5 focus:outline-none">
                          <option>06:30 AM - 07:30 AM (Fasting Early Bird)</option>
                          <option>07:30 AM - 08:30 AM</option>
                          <option>08:30 AM - 09:30 AM</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Home Collection Address</label>
                        <textarea rows={2} readOnly value="Flat 402, Sunrise Towers, HSR Layout Sector 1, Bengaluru" className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-lg px-4 py-2.5 focus:outline-none resize-none"></textarea>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Phlebotomist Preference</label>
                        <select className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-lg px-4 py-2.5 focus:outline-none">
                          <option>Any Certified Phlebotomist</option>
                          <option>Female Phlebotomist Required</option>
                        </select>
                      </div>
                      
                      <button className="w-full bg-[#0284C7] hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-sm transition-colors mt-2 flex justify-center items-center gap-2 shadow-lg">
                        <CheckCircle2 className="w-4 h-4" /> Confirm Doorstep Collection Booking (₹1499)
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: FAMILY PORTAL */}
          {activeTab === 'family' && (
            <div className="bg-slate-950/80 p-6 rounded-2xl border border-slate-800 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-4 gap-4">
                <div>
                  <h4 className="font-bold text-[#0D9488] text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
                    <User className="w-4 h-4" /> REQUIREMENT 2 • CAREGIVER & DEPENDENT CIRCLE (FAMILY PORTAL)
                  </h4>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-2">Proxy Management & Caregiver Pill Adherence</h2>
                  <p className="text-sm text-slate-400">Manage health profiles for elderly parents and minor children. Automatic caregiver alerts trigger when missed medication thresholds occur.</p>
                </div>
                <button className="bg-[#0284C7] hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg whitespace-nowrap transition-colors">
                  <Plus className="w-4 h-4" /> Add Family Dependent
                </button>
              </div>

              {/* Caregiver Alert */}
              <div className="bg-amber-950/20 border border-amber-500/50 p-6 rounded-2xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-500/20 pb-4">
                  <div className="flex items-center gap-2 text-amber-400 font-bold text-lg">
                    <AlertTriangle className="w-5 h-5" /> AUTOMATED CAREGIVER ALERT: 2 CONSECUTIVE MISSED DOSES
                  </div>
                  <div className="bg-amber-500 text-amber-950 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                    Emergency SMS & Push Triggered
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pt-2">
                  <div>
                    <h3 className="text-white font-bold text-base mb-1">Ramesh Sharma (Elderly Father - 68y)</h3>
                    <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                      Medication: <strong className="text-white">Metformin 500mg Extended Release (1 Tablet After Dinner)</strong> missed. Secondary notification automatically dispatched to primary caregiver phone (+91 98765 43210 (Rahul Sharma)).
                    </p>
                  </div>
                  <div className="text-amber-400 font-bold text-xs sm:text-right whitespace-nowrap">
                    8:30 PM & 8:30 AM (2 Consecutive Missed Doses)
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg text-xs flex items-center justify-center gap-2 transition-colors">
                    <PhoneCall className="w-4 h-4" /> Call Dependent Directly
                  </button>
                  <button className="bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 font-bold py-2 px-4 rounded-lg text-xs flex items-center justify-center gap-2 transition-colors">
                    <Check className="w-4 h-4 text-emerald-400" /> Acknowledge & Mark Dose Administered
                  </button>
                </div>
              </div>

              {/* Profiles */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                {/* Profile 1: Self */}
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between space-y-4">
                  <div>
                    <div className="bg-slate-800 text-[#0D9488] text-[10px] font-bold px-2 py-1 rounded w-fit mb-3 uppercase">Self</div>
                    <h3 className="text-lg font-bold text-white mb-1">Rahul Sharma</h3>
                    <p className="text-xs text-slate-400 mb-4">Age: <strong className="text-white">29y</strong> • Blood: <strong className="text-red-400">O+</strong> • <span className="text-[#0D9488]">91-4832-1092-4810</span></p>
                    
                    <div className="space-y-1.5 border-t border-slate-800 pt-3">
                      <p className="text-[10px] text-slate-400">Chronic: <strong className="text-white">Mild Asthma</strong></p>
                      <p className="text-[10px] text-slate-400">Allergies: <strong className="text-amber-400">Penicillin, Dust Mites</strong></p>
                      <p className="text-[10px] text-slate-400">Caregiver Contact: <strong className="text-white">+91 98765 43210</strong></p>
                    </div>
                  </div>
                  <button className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2.5 rounded-xl text-xs flex items-center justify-between px-4 transition-colors">
                    <span>Switch to Rahul Sharma's Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Profile 2: Elderly Parent */}
                <div className="bg-slate-900 border-2 border-[#0284C7] p-5 rounded-2xl flex flex-col justify-between space-y-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-[#0284C7]/10 rounded-bl-full -z-10"></div>
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div className="bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Elderly Parent</div>
                      <div className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> 2 Doses Missed!
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-white mb-1">Ramesh Sharma</h3>
                    <p className="text-xs text-slate-400 mb-4">Age: <strong className="text-white">68y</strong> • Blood: <strong className="text-red-400">B+</strong> • <span className="text-[#0D9488]">91-1029-7744-8902</span></p>
                    
                    <div className="space-y-1.5 border-t border-slate-800 pt-3">
                      <p className="text-[10px] text-slate-400">Chronic: <strong className="text-white">Type 2 Diabetes, Hypertension</strong></p>
                      <p className="text-[10px] text-slate-400">Allergies: <strong className="text-amber-400">Sulfa Drugs</strong></p>
                      <p className="text-[10px] text-slate-400">Caregiver Contact: <strong className="text-white">+91 98765 43210</strong></p>
                    </div>
                  </div>
                  <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-between px-4 transition-colors shadow-lg shadow-emerald-900/20">
                    <span>Active Proxy Terminal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Profile 3: Minor Child */}
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between space-y-4">
                  <div>
                    <div className="bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded w-fit mb-3 uppercase tracking-wider">Minor Child</div>
                    <h3 className="text-lg font-bold text-white mb-1">Ananya Sharma</h3>
                    <p className="text-xs text-slate-400 mb-4">Age: <strong className="text-white">7y</strong> • Blood: <strong className="text-red-400">O+</strong> • <span className="text-[#0D9488]">91-8820-1122-3004</span></p>
                    
                    <div className="space-y-1.5 border-t border-slate-800 pt-3">
                      <p className="text-[10px] text-slate-400">Chronic: <strong className="text-white">Pediatric Asthma Intake</strong></p>
                      <p className="text-[10px] text-slate-400">Allergies: <strong className="text-amber-400">Peanuts</strong></p>
                      <p className="text-[10px] text-slate-400">Caregiver Contact: <strong className="text-white">+91 98765 43210</strong></p>
                    </div>
                  </div>
                  <button className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2.5 rounded-xl text-xs flex items-center justify-between px-4 transition-colors">
                    <span>Switch to Ananya Sharma's Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Proxy Control Panel */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mt-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                  <div>
                    <h5 className="text-[10px] font-bold text-[#0D9488] uppercase tracking-wider mb-1">Proxy Control Panel</h5>
                    <h4 className="text-lg font-bold text-white">Managing Health Profile for: Ramesh Sharma (Elderly Parent)</h4>
                  </div>
                  <div className="bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
                    ABHA Vault ID: 91-1029-7744-8902
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5">
                    <p className="text-[10px] font-bold text-[#0D9488] mb-1">1. SMART PILL ADHERENCE HISTORY</p>
                    <p className="text-sm font-bold text-white mb-2">2 Missed Doses Flagged Today</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">Smart dispenser syncs every 15 minutes. Caregiver escalation triggered if 2 doses missed.</p>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5">
                    <p className="text-[10px] font-bold text-[#0D9488] mb-1">2. PROXY PRESCRIPTION ORDERS</p>
                    <p className="text-sm font-bold text-white mb-2">Direct Express Dispatch Enabled</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">Orders placed for Ramesh Sharma will auto-deliver to home address with SMS status to caregiver.</p>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5">
                    <p className="text-[10px] font-bold text-[#0D9488] mb-1">3. EMERGENCY HEALTH PASS</p>
                    <p className="text-sm font-bold text-white mb-2">Offline Lockscreen QR Generated</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">Emergency responders can scan Ramesh Sharma's QR to access blood group and allergies immediately.</p>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 6: CASHLESS INSURANCE */}
          {activeTab === 'insurance' && (
            <div className="bg-slate-950/80 p-6 rounded-2xl border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-4">
                <div>
                  <h4 className="font-bold text-[#0D9488] text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
                    <CreditCard className="w-4 h-4" /> REQUIREMENT 3 • INSTANT CASHLESS INSURANCE PRE-AUTHORIZATION
                  </h4>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-2">Policy Syncing & Hospital TPA Desk Pre-Auth</h2>
                  <p className="text-sm text-slate-400">Link health insurance policies alongside ABHA ID for instant cashless pre-authorization pushed automatically to hospital reception upon QR scan.</p>
                </div>
                <button
                  onClick={() => notifyUser("Hospital admission QR scan simulated — ABHA cashless TPA payload transmitted!")}
                  className="bg-[#0284C7] hover:bg-sky-700 text-white font-bold py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg whitespace-nowrap transition-colors"
                >
                  <RefreshCw className="w-4 h-4" /> Simulate QR Admission Pre-Auth
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Linked Policy Details */}
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-500/20 p-2 rounded-lg text-blue-400">
                          <Shield className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-[#0D9488] uppercase tracking-wider">Verified Health Insurance Policy</p>
                          <h3 className="text-lg font-bold text-white">{patientProfile.insuranceProvider || 'Care Health Insurance / Niva Bupa'}</h3>
                        </div>
                      </div>
                      <div className="bg-emerald-950/50 border border-emerald-500/30 px-3 py-1 rounded-full flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-[10px] font-bold text-emerald-400">ABHA ID Linked</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl">
                        <p className="text-[10px] text-slate-500 mb-1">Policy Number</p>
                        <p className="text-sm font-bold text-white">{patientProfile.insurancePolicyNumber || 'P/88902/02/2026/112'}</p>
                      </div>
                      <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl">
                        <p className="text-[10px] text-slate-500 mb-1">Total Sum Insured</p>
                        <p className="text-sm font-bold text-emerald-400">₹500,000</p>
                      </div>
                      <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl">
                        <p className="text-[10px] text-slate-500 mb-1">TPA Desk Contact</p>
                        <p className="text-sm font-bold text-[#0D9488] truncate">Medi Assist Insurance TPA</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                    <p className="text-xs text-slate-400">Primary Insured: <strong className="text-white">{patientProfile.name}</strong></p>
                    <button className="text-xs font-bold text-[#0D9488] hover:underline">+ Link Additional Policy / Scheme</button>
                  </div>
                </div>

                {/* Form Linker */}
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
                  <h4 className="font-bold text-white flex items-center gap-2 mb-2">
                    <ClipboardList className="w-5 h-5 text-[#0D9488]" /> Policy & Scheme Linker
                  </h4>
                  <p className="text-xs text-slate-400 mb-4">Sync Ayushman Bharat (PM-JAY) card or private cashless health insurance with your ABHA ID.</p>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Insurer / Scheme Name</label>
                      <input type="text" readOnly value={patientProfile.insuranceProvider || 'Care Health Insurance / Niva Bupa'} className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-lg px-4 py-2.5 focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Policy / PM-JAY Member ID</label>
                      <input type="text" readOnly value={patientProfile.insurancePolicyNumber || 'P/88902/02/2026/112'} className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-lg px-4 py-2.5 focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Sum Insured Amount (₹)</label>
                      <input type="text" readOnly value="500000" className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-lg px-4 py-2.5 focus:outline-none" />
                    </div>
                    <button className="w-full bg-[#0284C7] hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors mt-2">
                      Verify & Sync Policy with ABHA
                    </button>
                  </div>
                </div>
              </div>
              
              {/* TPA Pre-Auth Status Tracker */}
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl mt-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h5 className="text-[10px] font-bold text-[#0D9488] uppercase tracking-wider mb-1">Automated TPA Pre-Authorization Desk</h5>
                    <h4 className="text-lg font-bold text-white">Hospital Admission Pre-Auth Status (#PA-88201)</h4>
                  </div>
                  <div className="bg-emerald-950 border border-emerald-500/30 px-3 py-1 rounded-full flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-[11px] font-bold text-emerald-400">STATUS: APPROVED</span>
                  </div>
                </div>
                
                {/* Progress Steps */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-center">
                    <p className="text-[10px] font-bold text-emerald-500 mb-1">STEP 1</p>
                    <p className="text-sm font-bold text-white mb-1">QR Intake Scan</p>
                    <p className="text-[10px] text-slate-500">Clinical Summary Pushed</p>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-center">
                    <p className="text-[10px] font-bold text-emerald-500 mb-1">STEP 2</p>
                    <p className="text-sm font-bold text-white mb-1">TPA Desk Review</p>
                    <p className="text-[10px] text-slate-500">Paramount TPA Assigned</p>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-center">
                    <p className="text-[10px] font-bold text-emerald-500 mb-1">STEP 3</p>
                    <p className="text-sm font-bold text-white mb-1">Query Clearance</p>
                    <p className="text-[10px] text-slate-500">Zero Queries Pending</p>
                  </div>
                  <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-4 text-center shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                    <p className="text-[10px] font-bold text-emerald-400 mb-1">STEP 4 ✓</p>
                    <p className="text-sm font-bold text-emerald-400 mb-1">Pre-Auth Approved</p>
                    <p className="text-[10px] text-slate-400">Limit: ₹150,000</p>
                  </div>
                </div>
                
                {/* TPA Confirmation Details */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4 pb-4 border-b border-slate-800">
                    <div>
                      <p className="text-[10px] text-slate-500 mb-1">Admitting Hospital</p>
                      <p className="text-sm font-bold text-white">AIIMS Hospital ER & Trauma Center</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 mb-1">Clinical Diagnosis</p>
                      <p className="text-sm font-bold text-amber-400">Acute Coronary Syndrome / High-Risk Chest Pain Intake</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 mb-1">Sanctioned Cashless Amount</p>
                      <p className="text-sm font-bold text-emerald-400">₹150,000</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <p className="text-xs text-slate-300">
                      <strong className="text-emerald-400">TPA Confirmation:</strong> Pre-Authorization Approved for ₹1,50,000 cashless ER admission. Zero deposit mandatory upon arrival.
                    </p>
                    <button className="bg-[#0284C7] hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg text-xs flex items-center justify-center gap-2 whitespace-nowrap transition-colors">
                      <Download className="w-4 h-4" /> Download Cashless Pre-Auth Letter (PDF)
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}

          </>
          )}

        </div>
      </div>

      {/* HEALTH QR CODE MODAL DISPLAYING ABHA-LINKED CODE & OFFLINE SUMMARY */}
      {isQRModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-[#0284C7] rounded-3xl max-w-md w-full p-6 relative shadow-2xl text-white space-y-5 animate-fadeIn">
            
            <button
              onClick={() => setIsQRModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-800 p-2 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <span className="text-[10px] uppercase font-black text-[#0D9488] tracking-widest block">
                NATIONAL HEALTH STACK (ABDM)
              </span>
              <h3 className="text-xl font-extrabold text-white">Universal Health QR Pass</h3>
              <p className="text-xs text-slate-400">Offline Health Summary & Emergency Admission Token</p>
            </div>

            {/* Visual QR Pass Display */}
            <div className="bg-white p-5 rounded-2xl text-slate-950 text-center shadow-inner space-y-3">
              <div className="w-44 h-44 bg-slate-950 p-3 rounded-xl mx-auto flex flex-col justify-between items-center relative overflow-hidden">
                <div className="w-full h-full border-2 border-dashed border-[#0D9488] rounded-lg flex flex-wrap p-1.5 gap-1.5 justify-center items-center">
                  <div className="w-10 h-10 bg-[#0284C7] rounded-sm"></div>
                  <div className="w-10 h-10 bg-slate-100 rounded-sm"></div>
                  <div className="w-10 h-10 bg-[#0D9488] rounded-sm"></div>
                  <div className="w-14 h-8 bg-slate-100 rounded-sm"></div>
                  <div className="w-8 h-8 bg-[#0284C7] rounded-sm"></div>
                  <div className="w-12 h-12 bg-slate-100 rounded-sm"></div>
                </div>
                <span className="text-[9px] font-mono text-[#0D9488] z-10 bg-slate-900 px-1.5 py-0.5 rounded font-bold">
                  OFFLINE SUMMARY ENCRYPTED
                </span>
              </div>

              <div className="font-mono font-bold text-sm text-slate-800 tracking-wider">
                {patientProfile.abhaId}
              </div>
            </div>

            {/* Offline Health Summary Details & Vitals */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-3">
              <h4 className="font-bold text-[#0D9488] text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-400" /> Auto-Synced Live Vitals & Profile
              </h4>
              
              <div className="grid grid-cols-2 gap-3 text-slate-300">
                <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800/80">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Patient Name</span>
                  <strong className="text-white">{patientProfile.name} ({patientProfile.age}y)</strong>
                </div>
                <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800/80">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Blood Group</span>
                  <strong className="text-[#E11D48] font-bold">{patientProfile.bloodGroup}</strong>
                </div>
                <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800/80">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Emergency Phone</span>
                  <strong className="text-slate-200">{patientProfile.emergencyContactPhone}</strong>
                </div>
                <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800/80">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Allergies</span>
                  <strong className="text-amber-300 truncate block w-full">{patientProfile.allergies.join(', ') || 'None'}</strong>
                </div>
              </div>

              {/* Vitals */}
              <div className="pt-2 border-t border-slate-800 flex justify-between gap-2">
                <div className="flex-1 bg-red-950/30 p-2 rounded-lg border border-red-500/20 text-center">
                   <span className="text-[10px] text-red-400 font-bold block uppercase">HR</span>
                   <strong className="text-white text-sm">76 <span className="text-[9px] font-normal text-slate-400">bpm</span></strong>
                </div>
                <div className="flex-1 bg-cyan-950/30 p-2 rounded-lg border border-cyan-500/20 text-center">
                   <span className="text-[10px] text-cyan-400 font-bold block uppercase">SpO2</span>
                   <strong className="text-white text-sm">98 <span className="text-[9px] font-normal text-slate-400">%</span></strong>
                </div>
                <div className="flex-1 bg-amber-950/30 p-2 rounded-lg border border-amber-500/20 text-center">
                   <span className="text-[10px] text-amber-400 font-bold block uppercase">Temp</span>
                   <strong className="text-white text-sm">98.4 <span className="text-[9px] font-normal text-slate-400">°F</span></strong>
                </div>
              </div>
            </div>

            {/* Instant Cashless Insurance Pre-Authorization */}
            <div className="bg-emerald-950/40 p-3 rounded-xl border border-emerald-500/30 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-emerald-900/40 transition-colors"
                 onClick={() => notifyUser("Pre-Auth Submitted! Preliminary clinical summary and ABHA details pushed to Hospital TPA desk.")}>
              <div className="flex items-center gap-3">
                <div className="bg-emerald-500/20 p-2 rounded-lg text-emerald-400">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-white">Cashless Pre-Auth Ready</h5>
                  <p className="text-[10px] text-slate-400">Policy: AB-PMJAY (Ayushman Bharat)</p>
                </div>
              </div>
              <button className="text-[10px] bg-emerald-600 text-white px-2 py-1 rounded font-bold shadow-md">
                Push to TPA
              </button>
            </div>

            {/* Offline Emergency Protocol Action Buttons */}
            <div className="flex flex-col gap-2">
              <button
                onClick={() => {
                  notifyUser('Emergency Health QR saved to local device wallet for offline access.');
                  setIsQRModalOpen(false);
                }}
                className="w-full bg-[#0284C7] hover:bg-sky-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md transition-colors"
              >
                <Smartphone className="w-4 h-4" /> Save to Device Wallet (Offline)
              </button>
              
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    notifyUser('Encrypted Health Summary Card downloaded to your device.');
                  }}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 border border-slate-700"
                >
                  <Download className="w-4 h-4" /> PDF Card
                </button>
                <button
                  onClick={() => setIsQRModalOpen(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-6 py-2.5 rounded-xl text-xs border border-slate-700"
                >
                  Close
                </button>
              </div>
              
              <div className="text-[9px] text-center text-slate-500 flex items-center justify-center gap-1 mt-1">
                <WifiOff className="w-3 h-3 text-red-400" />
                No internet? SOS auto-falls back to structured SMS payload with GPS.
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
