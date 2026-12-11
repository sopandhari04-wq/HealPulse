import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, RefreshCw, AlertCircle, Cloud } from 'lucide-react';
import { collection, doc, getDocs, limit, query, setDoc, serverTimestamp, where } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError, clampStr } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { PatientProfile } from '../../types';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
}

interface GeneralHealthChatProps {
  patientProfile: PatientProfile;
}

export const GeneralHealthChat: React.FC<GeneralHealthChatProps> = ({ patientProfile }) => {
  const { user, authReady } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init-1',
      sender: 'ai',
      text: `Hello ${patientProfile.name ? patientProfile.name.split(' ')[0] : 'there'}! I'm your HealPulse General Health Assistant. How can I help you today? You can ask me general health queries or questions about your wellness.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Load persisted chat history from Firestore when signed in
  useEffect(() => {
    if (!authReady || !user?.id) return;
    const uid = user.id;
    const messagesPath = `users/${uid}/chatMessages`;

    const loadHistory = async () => {
      try {
        const q = query(
          collection(db, 'users', uid, 'chatMessages'),
          where('userId', '==', uid),
          limit(30)
        );
        const snap = await getDocs(q);
        const loaded: { msg: Message; ms: number }[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          if (d.channel === 'general') {
            const ms = d.createdAt?.toMillis ? d.createdAt.toMillis() : 0;
            loaded.push({
              ms,
              msg: {
                id: docSnap.id,
                sender: d.sender === 'user' ? 'user' : 'ai',
                text: String(d.text || ''),
                timestamp: ms ? new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Saved',
              },
            });
          }
        });
        if (loaded.length > 0) {
          loaded.sort((a, b) => a.ms - b.ms);
          setMessages(loaded.map((x) => x.msg));
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, messagesPath);
      }
    };

    loadHistory();
  }, [authReady, user?.id]);

  const persistChatMessage = async (sender: 'user' | 'ai', text: string) => {
    if (!authReady || !user?.id || !text.trim()) return;
    const msgPath = `users/${user.id}/chatMessages`;
    const msgRef = doc(collection(db, 'users', user.id, 'chatMessages'));
    try {
      await setDoc(msgRef, {
        userId: user.id,
        sender,
        text: clampStr(text, 4000, ''),
        channel: 'general',
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `${msgPath}/${msgRef.id}`);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userText = chatInput.trim();
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      timestamp: timeNow
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setChatInput('');
    setIsTyping(true);

    persistChatMessage('user', userText);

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
          language: 'English',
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
        setMessages(prev => [...prev, aiMsg]);
        persistChatMessage('ai', data.text);
      } else {
        throw new Error(data.error || 'Unknown error');
      }
    } catch (err) {
      console.error("Chat error:", err);
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: "I am having trouble connecting to the server right now. Please try again.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  };

  return (
    <div className="flex flex-col bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-5 h-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0D9488] flex items-center justify-center text-white shadow-md">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
              General Health Assistant
              <Sparkles className="w-3.5 h-3.5 text-[#0D9488]" />
            </h4>
            <p className="text-[10px] text-slate-400">Powered by Gemini AI</p>
          </div>
        </div>
        {user && (
          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full flex items-center gap-1">
            <Cloud className="w-3 h-3" /> Cloud Saved
          </span>
        )}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 min-h-[320px] overflow-y-auto space-y-3.5 pr-2 custom-scrollbar text-xs">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} animate-fadeIn`}
          >
            <div
              className={`max-w-[88%] rounded-2xl p-3.5 shadow-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-[#0284C7] text-white rounded-br-none'
                  : 'bg-slate-950/80 border border-slate-800 text-slate-100 rounded-bl-none'
              }`}
            >
              <p className="font-medium text-xs whitespace-pre-line">{msg.text}</p>
            </div>
            <span className="text-[9px] text-slate-500 mt-1 px-1">{msg.timestamp}</span>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-slate-400 text-xs bg-slate-950/80 p-2.5 rounded-xl w-fit border border-slate-800">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-400" />
            <span>AI is thinking...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Mandatory Clinical Disclaimer */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 flex items-center gap-2 text-[10px] text-amber-300">
        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
        <span>AI assistant, not a licensed doctor. In an emergency, dial local emergency services or trigger SOS.</span>
      </div>

      {/* Input */}
      <div className="flex gap-3 pt-2 border-t border-slate-800">
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Ask a health question..."
          className="flex-1 bg-slate-950/80 border border-slate-800 rounded-2xl px-5 py-3 text-sm text-white focus:outline-none focus:border-[#0284C7] transition-colors"
        />
        <button
          onClick={handleSendMessage}
          disabled={!chatInput.trim()}
          className={`font-bold px-5 py-3 rounded-2xl flex items-center justify-center shadow-lg transition-colors ${
            chatInput.trim()
              ? 'bg-[#0284C7] hover:bg-sky-600 text-white'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
