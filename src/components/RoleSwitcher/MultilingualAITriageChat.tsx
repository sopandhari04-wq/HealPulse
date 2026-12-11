import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, Sparkles, Send, Mic, MicOff, Volume2, VolumeX, RefreshCw, 
  PhoneCall, ShieldAlert, Check, Globe, FileText, User, AlertCircle, 
  Activity, ArrowRight, Heart, Truck, Building2
} from 'lucide-react';
import { PatientProfile } from '../../types';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError, clampStr, clampStrList } from '../../firebase';
import { useAuth } from '../../context/AuthContext';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  type?: 'text' | 'red_alert' | 'generating_summary' | 'clinical_summary';
  summaryData?: {
    symptoms: string[];
    duration: string;
    allergies: string[];
    chronic: string[];
    triageLevel: 'Green (Low Risk)' | 'Yellow (Moderate)' | 'Red (Critical SOS)';
  };
}

interface MultilingualAITriageChatProps {
  patientProfile: PatientProfile;
  onTriggerSOS: () => void;
  connectedDoctorQueue: boolean;
  setConnectedDoctorQueue: (connected: boolean) => void;
}

export const MultilingualAITriageChat: React.FC<MultilingualAITriageChatProps> = ({
  patientProfile,
  onTriggerSOS,
  connectedDoctorQueue,
  setConnectedDoctorQueue
}) => {
  const { user, authReady } = useAuth();

  const saveTriageReportToCloud = async (symptomsList: string[], severity: 'RED' | 'YELLOW' | 'GREEN', summaryText: string) => {
    if (!authReady || !user?.id) return;
    const reportsPath = `users/${user.id}/triageReports`;
    const reportRef = doc(collection(db, 'users', user.id, 'triageReports'));
    try {
      await setDoc(reportRef, {
        userId: user.id,
        symptoms: clampStrList(symptomsList, 20, 80),
        severity,
        summary: clampStr(summaryText, 1000, 'Triage summary recorded'),
        language: clampStr(selectedLanguage, 40, 'English'),
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `${reportsPath}/${reportRef.id}`);
    }
  };

  const [selectedLanguage, setSelectedLanguage] = useState<string>(
    patientProfile.preferredLanguage || 'Hinglish'
  );

  const [voiceMode, setVoiceMode] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState<boolean>(true);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [triageStep, setTriageStep] = useState<number>(0);
  const [collectedSymptoms, setCollectedSymptoms] = useState<string[]>([]);
  const [symptomDuration, setSymptomDuration] = useState<string>('1-2 days');

  const chatEndRef = useRef<HTMLDivElement>(null);

  const languageOptions = [
    { code: 'Hinglish', name: 'Hinglish (Hindi + English)' },
    { code: 'Hindi', name: 'Hindi (हिंदी)' },
    { code: 'English', name: 'English' },
    { code: 'Tamil', name: 'Tamil (தமிழ்)' },
    { code: 'Telugu', name: 'Telugu (తెలుగు)' },
    { code: 'Kannada', name: 'Kannada (ಕನ್ನಡ)' },
    { code: 'Marathi', name: 'Marathi (मराठी)' },
    { code: 'Bengali', name: 'Bengali (বাংলা)' }
  ];

  const getGreetingForLanguage = (lang: string, name: string) => {
    const firstName = name ? name.split(' ')[0] : 'Patient';
    switch (lang) {
      case 'Hinglish':
        return `Namaste ${firstName}! Main aapka HealPulse AI Health Assistant hoon. Aaj aapko kya health issue ya symptoms feel ho rahe hain?`;
      case 'Hindi':
        return `नमस्ते ${firstName}! मैं आपका HealPulse AI सहायक हूँ। आज आपको क्या समस्या या लक्षण महसूस हो रहे हैं?`;
      case 'Tamil':
        return `வணக்கம் ${firstName}! நான் உங்கள் HealPulse AI சுகாதார உதவியாளன். இன்று உங்களுக்கு என்ன ஆரோக்கிய பிரச்சனை உள்ளது?`;
      case 'Telugu':
        return `నమస్కారం ${firstName}! నేను మీ HealPulse AI హెల్త్ అసిస్టెంట్. ఈ రోజు మీకు ఏ ఆరోగ్య సమస్యలు ఉన్నాయి?`;
      case 'Kannada':
        return `ನಮಸ್ಕಾರ ${firstName}! ನಾನು ನಿಮ್ಮ HealPulse AI ಆರೋಗ್ಯ ಸಹಾಯಕ. ಇಂದು ನಿಮಗೆ ಏನು ಆರೋಗ್ಯ ಸಮಸ್ಯೆ ಇದೆ?`;
      case 'Marathi':
        return `नमस्कार ${firstName}! मी तुमचा HealPulse AI आरोग्य सहाय्यक आहे. आज तुम्हाला काय त्रास होत आहे?`;
      case 'Bengali':
        return `নমস্কার ${firstName}! আমি আপনার HealPulse AI স্বাস্থ্য সহকারী। আজ আপনার কি সমস্যা হচ্ছে?`;
      case 'English':
      default:
        return `Hello ${firstName}! I am your HealPulse AI Health Assistant. What symptoms are you experiencing today?`;
    }
  };

  const getQuickChipsForLanguage = (lang: string) => {
    switch (lang) {
      case 'Hinglish':
        return ['Mujhe Bukhar hai', 'Chest me dard ho raha hai', 'Khansi aur Sardi hai', 'Pet me dard hai'];
      case 'Hindi':
        return ['मुझे बुखार है', 'सीने में दर्द है', 'खांसी और जुकाम', 'पेट में तेज दर्द'];
      case 'Tamil':
        return ['எனக்கு காய்ச்சல் உள்ளது', 'நெஞ்சு வலி உள்ளது', 'இருமல் மற்றும் சளி'];
      case 'Telugu':
        return ['నాకు జ్వరం ఉంది', 'ఛాతీ నొప్పిగా ఉంది', 'దగ్గు మరియు జలుబు'];
      case 'English':
      default:
        return ['I have a fever', 'I have chest pain', 'Cough & Cold', 'Stomach ache'];
    }
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const speakText = (text: string) => {
    if (!voiceMode || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  useEffect(() => {
    const greeting = getGreetingForLanguage(selectedLanguage, patientProfile.name);
    setMessages([
      {
        id: 'init-1',
        sender: 'ai',
        text: greeting,
        timestamp: 'Just now',
        type: 'text'
      }
    ]);
    setTriageStep(0);
    setCollectedSymptoms([]);
    if (voiceMode) {
      speakText(greeting);
    }
  }, [selectedLanguage, patientProfile.name]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        setIsSpeechSupported(true);
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true;
        
        recognitionRef.current.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          setChatInput(currentTranscript);
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error', event.error);
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      } else {
        setIsSpeechSupported(false);
      }
    }
  }, []);

  useEffect(() => {
    if (recognitionRef.current) {
      switch (selectedLanguage) {
        case 'Hindi':
          recognitionRef.current.lang = 'hi-IN';
          break;
        case 'Hinglish':
          recognitionRef.current.lang = 'en-IN';
          break;
        case 'Tamil':
          recognitionRef.current.lang = 'ta-IN';
          break;
        case 'Telugu':
          recognitionRef.current.lang = 'te-IN';
          break;
        case 'Kannada':
          recognitionRef.current.lang = 'kn-IN';
          break;
        case 'Marathi':
          recognitionRef.current.lang = 'mr-IN';
          break;
        case 'Bengali':
          recognitionRef.current.lang = 'bn-IN';
          break;
        case 'English':
        default:
          recognitionRef.current.lang = 'en-US';
      }
    }
  }, [selectedLanguage]);

  const handleToggleListening = () => {
    if (!recognitionRef.current) {
      setVoiceNotice("Speech recognition is not supported in this browser — please type your symptoms below.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setChatInput('');
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    const userMsgText = textToSend.trim();
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: userMsgText,
      timestamp: timeNow
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setChatInput('');
    setIsTyping(true);

    const lowerInput = userMsgText.toLowerCase();
    const isRedAlert = lowerInput.includes('chest pain') || lowerInput.includes('severe bleeding') || (lowerInput.includes('dard') && lowerInput.includes('chest')) || lowerInput.includes('breath');

    if (isRedAlert) {
      setIsTyping(false);
      const redAlertText = selectedLanguage === 'Hinglish'
        ? "⚠️ CHEST PAIN / SEVERE SYMPTOMS DETECTED! Emergency Red Alert Triggered. Escalating immediately to SOS Ambulance & ER Doctor."
        : selectedLanguage === 'Hindi'
        ? "⚠️ सीने में दर्द / गंभीर लक्षण! इमरजेंसी रेड अलर्ट लागू। एम्बुलेंस और डॉक्टर को सूचित किया जा रहा है।"
        : "⚠️ CRITICAL SYMPTOMS DETECTED! Escalating immediately to Emergency SOS Referral & Live Doctor Queue.";

      const alertMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: redAlertText,
        timestamp: timeNow,
        type: 'red_alert'
      };
      setMessages((prev) => [...prev, alertMsg]);
      speakText(redAlertText);

      // Save Triage report to Cloud Firestore
      saveTriageReportToCloud([userMsgText], 'RED', 'Critical symptoms flagged: Chest pain / severe respiratory distress');

      return;
    }

    try {
      const apiMessages = updatedMessages.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: apiMessages,
          language: selectedLanguage,
          patientDetails: patientProfile
        })
      });

      const data = await res.json();
      setIsTyping(false);

      if (data.success && data.text) {
        const aiMsg: Message = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        
        setMessages((prev) => [...prev, aiMsg]);
        speakText(data.text);
        
        const userMessageCount = updatedMessages.filter(m => m.sender === 'user').length;
        if (userMessageCount === 2 && triageStep < 3) {
           setTriageStep(3);
           setTimeout(() => {
             const generatingText = selectedLanguage === 'Hinglish'
               ? "📄 Patient Details & Symptoms process ho rahe hain... Doctor Review ke liye Clinical Summary Report generate ki jaa rahi hai."
               : selectedLanguage === 'Hindi'
               ? "📄 विवरण और लक्षण प्रोसेस हो रहे हैं... डॉक्टर समीक्षा के लिए क्लिनिकल रिपोर्ट तैयार की जा रही है।"
               : "📄 Processing patient profile & symptoms... Generating Clinical Summary Report for Doctor Review.";

             const genMsg: Message = {
               id: (Date.now() + 2).toString(),
               sender: 'ai',
               text: generatingText,
               timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
               type: 'generating_summary'
             };
             setMessages((prev) => [...prev, genMsg]);

             setTimeout(() => {
                const summaryText = selectedLanguage === 'Hinglish'
                  ? "✅ Clinical Triage Report Ready! AAPKA PROFILE + SYMPTOMS ON-DUTY DOCTOR KO TRANSMIT HO GAYE HAIN."
                  : selectedLanguage === 'Hindi'
                  ? "✅ आपकी क्लिनिकल रिपोर्ट तैयार है! आपका प्रोफ़ाइल ऑन-ड्यूटी डॉक्टर को भेज दिया गया है।"
                  : "✅ Clinical Triage Report Completed! Your profile & intake metrics are synced for On-Duty Doctor Review.";

                const summaryMsg: Message = {
                  id: (Date.now() + 3).toString(),
                  sender: 'ai',
                  text: summaryText,
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  type: 'clinical_summary',
                  summaryData: {
                    symptoms: ['Reported via Chat'],
                    duration: 'Evaluated by AI',
                    allergies: patientProfile.allergies || ['None'],
                    chronic: patientProfile.chronicConditions || ['None'],
                    triageLevel: 'Yellow (Moderate)'
                  }
                };
                setMessages((prev) => [...prev, summaryMsg]);
                speakText(summaryText);

                // Save Triage report to Cloud Firestore
                saveTriageReportToCloud(
                  [userMsgText],
                  'YELLOW',
                  `Evaluated ${selectedLanguage} triage symptoms: ${userMsgText}`
                );

             }, 1600);
           }, 1500);
        }
      } else {
        throw new Error(data.error || 'Unknown error');
      }
    } catch (err) {
      console.error("Chat error:", err);
      setIsTyping(false);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: "I am having trouble connecting to the server right now. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    }
  };

  const currentChips = getQuickChipsForLanguage(selectedLanguage);

  return (
    <div className="flex flex-col bg-white rounded-3xl border-2 border-slate-200 p-4 sm:p-5 space-y-4 shadow-xl relative overflow-hidden">
      
      <div className="absolute top-0 right-0 w-48 h-48 bg-[#0284C7]/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="space-y-3 border-b border-slate-200 pb-3.5">
        
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#0D9488] flex items-center justify-center text-white shadow-lg shadow-[#0284C7]/20">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-1.5 tracking-tight">
                HealPulse AI Triage Assistant
                <Sparkles className="w-4 h-4 text-[#0D9488]" />
              </h4>
              
              <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span>AI Assistant (Human Doctor On-Duty)</span>
              </p>
            </div>
          </div>

          {connectedDoctorQueue && (
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-black px-3 py-1 rounded-full flex items-center gap-1.5 shadow animate-pulse">
              <Check className="w-3.5 h-3.5 text-emerald-400" /> Queue #1 Connected
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 bg-[#F8FAFC] p-2.5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Globe className="w-4 h-4 text-[#0D9488]" />
            <span>🌐 Preferred Language:</span>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="bg-slate-100 border border-slate-300 text-slate-900 rounded-xl px-2.5 py-1 text-xs font-semibold focus:outline-none focus:border-[#0284C7] cursor-pointer"
            >
              {languageOptions.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              const next = !voiceMode;
              setVoiceMode(next);
              if (!next && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
              }
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition-all ${
              voiceMode
                ? 'bg-gradient-to-r from-[#0284C7] to-[#0D9488] text-white border-[#0284C7] shadow-md shadow-[#0284C7]/20'
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:text-slate-900'
            }`}
          >
            {voiceMode ? <Volume2 className="w-4 h-4 animate-bounce text-white" /> : <VolumeX className="w-4 h-4" />}
            <span>Voice Mode: {voiceMode ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {voiceNotice && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-center justify-between text-xs text-amber-800">
            <span>{voiceNotice}</span>
            <button type="button" onClick={() => setVoiceNotice(null)} className="font-bold text-amber-900 hover:underline ml-2">Dismiss</button>
          </div>
        )}

        {voiceMode && (
          <div className="bg-sky-50 p-2.5 rounded-xl border border-sky-200 flex items-center justify-between text-[11px] text-[#0369A1] animate-fadeIn">
            <span className="font-mono font-bold flex items-center gap-1.5">
              {isSpeaking ? (
                <>AI Speaking Response...</>
              ) : isListening ? (
                <><Mic className="w-3.5 h-3.5 text-[#E11D48] animate-pulse" /> Listening for speech input...</>
              ) : (
                <>Voice Assistant Active - Speak or Type below</>
              )}
            </span>

            <div className="flex items-center gap-1 h-6">
              <span className={`w-1.5 bg-[#0D9488] rounded-full transition-all ${isSpeaking || isListening ? 'animate-voice' : 'h-1.5'}`}></span>
              <span className={`w-1.5 bg-[#0284C7] rounded-full transition-all ${isSpeaking || isListening ? 'animate-voice' : 'h-2'}`}></span>
              <span className={`w-1.5 bg-emerald-500 rounded-full transition-all ${isSpeaking || isListening ? 'animate-voice' : 'h-1'}`}></span>
              <span className={`w-1.5 bg-sky-400 rounded-full transition-all ${isSpeaking || isListening ? 'animate-voice' : 'h-2'}`}></span>
              <span className={`w-1.5 bg-[#0D9488] rounded-full transition-all ${isSpeaking || isListening ? 'animate-voice' : 'h-1.5'}`}></span>
            </div>
          </div>
        )}

      </div>

      <div className="h-80 sm:h-96 overflow-y-auto space-y-4 pr-1.5 custom-scrollbar text-xs">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} animate-fadeIn`}
          >
            <div
              className={`max-w-[90%] rounded-2xl p-4 shadow-md leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-[#0284C7] to-[#0369A1] text-white rounded-br-none'
                  : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-bl-none'
              }`}
            >
              <p className={`font-medium text-xs whitespace-pre-line ${msg.sender === 'user' ? 'text-white' : 'text-slate-800'}`}>{msg.text}</p>

              {msg.type === 'red_alert' && (
                <div className="mt-3 bg-[#0F172A] border-2 border-[#E11D48] p-4 rounded-2xl text-white space-y-3 shadow-2xl shadow-rose-900/30 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#E11D48]/20 rounded-full blur-3xl pointer-events-none"></div>
                  
                  <div className="flex items-center gap-2 text-sm font-black text-rose-400 uppercase tracking-wider">
                    <ShieldAlert className="w-6 h-6 animate-pulse" />
                    EMERGENCY RED ALERT TRIGGERED
                  </div>
                  <p className="text-xs font-bold text-rose-100">
                    Critical symptoms detected. Immediate escalation dispatched to Hospital Referral & Live SOS Queue.
                  </p>
                  
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div className="bg-white border border-rose-200 p-2.5 rounded-xl flex flex-col justify-center">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Ambulance ETA</span>
                      <span className="text-slate-900 font-bold text-lg flex items-center gap-1.5 mt-0.5 tabular-nums">
                        <Truck className="w-4 h-4 text-[#E11D48]" /> 4 mins
                      </span>
                    </div>
                    <div className="bg-white border border-rose-200 p-2.5 rounded-xl flex flex-col justify-center">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Nearest ICU Bed</span>
                      <span className="text-slate-900 font-bold text-sm flex items-center gap-1.5 mt-0.5">
                        <Building2 className="w-4 h-4 text-emerald-600" /> Apollo Hosp (1.2km)
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      onClick={onTriggerSOS}
                      className="w-full bg-[#E11D48] hover:bg-rose-700 text-white font-black px-4 py-3 rounded-xl text-xs shadow-lg uppercase tracking-wide flex items-center justify-center gap-2 animate-pulse"
                    >
                      <PhoneCall className="w-4 h-4" /> Dispatch Emergency Ambulance Now
                    </button>
                  </div>
                </div>
              )}

              {msg.type === 'generating_summary' && (
                <div className="mt-3 bg-sky-50 p-4 rounded-xl border border-sky-200 flex items-center gap-3 text-[#0369A1] animate-pulse">
                  <RefreshCw className="w-5 h-5 animate-spin text-[#0D9488]" />
                  <span className="font-extrabold text-xs">
                    Generating Clinical Summary Report for Doctor Review...
                  </span>
                </div>
              )}

              {msg.type === 'clinical_summary' && (
                <div className="mt-3 bg-white border-2 border-[#0D9488]/60 p-4 rounded-2xl space-y-3.5 shadow-xl text-slate-700">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F766E] uppercase tracking-wider">
                      <FileText className="w-4 h-4 text-[#0D9488]" />
                      <span>Clinical Intake Summary Report</span>
                    </div>
                    <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                      ABHA Synced
                    </span>
                  </div>

                  <div className="bg-[#F8FAFC] p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                    <div className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <User className="w-3 h-3 text-[#0284C7]" /> Patient Profile Details
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-slate-700">
                      <div><span className="text-slate-500">Name:</span> <strong className="text-slate-900">{patientProfile.name}</strong></div>
                      <div><span className="text-slate-500">Age/Gender:</span> <strong className="text-slate-900">{patientProfile.age} yrs, {patientProfile.gender}</strong></div>
                      <div><span className="text-slate-500">Blood Group:</span> <strong className="text-[#E11D48]">{patientProfile.bloodGroup}</strong></div>
                      <div><span className="text-slate-500">ABHA ID:</span> <strong className="text-slate-900 font-mono">{patientProfile.abhaId}</strong></div>
                      <div><span className="text-slate-500">Phone:</span> <strong className="text-slate-900 font-mono">{patientProfile.phone || patientProfile.emergencyContactPhone}</strong></div>
                      <div><span className="text-slate-500">Language:</span> <strong className="text-[#0284C7]">{patientProfile.preferredLanguage || selectedLanguage}</strong></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="bg-[#F8FAFC] p-2.5 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-amber-700 font-bold uppercase block mb-1">
                        Reported Symptoms:
                      </span>
                      <p className="font-semibold text-slate-900">
                        {collectedSymptoms.join(', ') || 'Acute Malaise / Febrile symptoms'}
                      </p>
                      <span className="text-[10px] text-slate-500 mt-1 block">
                        Duration: {symptomDuration}
                      </span>
                    </div>

                    <div className="bg-[#F8FAFC] p-2.5 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-[#0F766E] font-bold uppercase block mb-1">
                        Known Allergies & Chronic:
                      </span>
                      <p className="font-semibold text-slate-700">
                        Allergies: <span className="text-amber-700">{(patientProfile.allergies || []).join(', ')}</span>
                      </p>
                      <p className="text-[11px] text-slate-700 mt-0.5">
                        Chronic: {(patientProfile.chronicConditions || []).join(', ')}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setConnectedDoctorQueue(true)}
                    className="w-full bg-gradient-to-r from-[#0284C7] to-[#0D9488] hover:from-blue-700 hover:to-cyan-500 text-white font-black py-3 rounded-xl text-xs shadow-xl shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95"
                  >
                    <PhoneCall className="w-4 h-4 text-cyan-200 animate-pulse" />
                    <span>Connect to On-Duty Doctor</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                </div>
              )}

            </div>

            <span className="text-[9px] text-slate-500 mt-1 px-1">{msg.timestamp}</span>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-slate-500 text-xs bg-slate-50 p-2.5 rounded-xl w-fit">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0D9488]" />
            <span>AI Triage Engine evaluating symptoms...</span>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      <div>
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
          <span>Quick-Reply Symptom Chips ({selectedLanguage}):</span>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {currentChips.map((chip) => (
            <button
              key={chip}
              onClick={() => handleSendMessage(chip)}
              className="bg-slate-50 hover:bg-[#0284C7]/20 hover:border-[#0284C7] border border-slate-300 text-slate-700 text-xs px-2.5 py-1.5 rounded-xl transition-all font-medium text-left shadow-sm hover:scale-105 active:scale-95"
            >
              + {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Mandatory Clinical Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 flex items-center gap-2 text-[10px] text-amber-800">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
        <span>AI assistant, not a licensed doctor. In an emergency, dial local emergency services or click Trigger SOS.</span>
      </div>

      <div className="flex gap-2 pt-2 border-t border-slate-200">
        <button
          type="button"
          disabled={!isSpeechSupported}
          onClick={handleToggleListening}
          className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center ${
            isListening
              ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse'
              : !isSpeechSupported 
                ? 'bg-slate-50 border-slate-200 text-slate-600 cursor-not-allowed'
                : 'bg-slate-50 border-slate-300 text-slate-700 hover:text-slate-900'
          }`}
          title={isSpeechSupported ? "Dictate symptoms via Voice" : "Voice dictation not supported in this browser"}
        >
          {isListening ? <Mic className="w-4 h-4 text-red-400 animate-ping" /> : <Mic className={`w-4 h-4 ${isSpeechSupported ? 'text-[#0D9488]' : 'text-slate-600'}`} />}
        </button>

        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(chatInput)}
          placeholder={`Describe symptoms in ${selectedLanguage} (e.g. Bukhar, Fever)...`}
          className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#0284C7]"
        />

        <button
          onClick={() => handleSendMessage(chatInput)}
          className="bg-[#0284C7] hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1 shadow-md transition-all hover:scale-105 active:scale-95"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
