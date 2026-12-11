import React, { useState, useEffect } from 'react';
import { Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface QuickTourTooltipProps {
  role: string;
}

const tourData: Record<string, { title: string; description: string }> = {
  patient: {
    title: 'Patient Terminal',
    description: 'Use the AI triage chatbot, view your universal ABHA QR ID, and track live vitals from wearables.',
  },
  doctor: {
    title: 'Doctor Terminal',
    description: 'Manage the priority triage queue, review AI clinical summaries, and issue smart E-prescriptions.',
  },
  hospital: {
    title: 'Hospital Terminal',
    description: 'Scan patient QR codes for instant admission and monitor real-time ICU bed availability.',
  },
  pharmacy: {
    title: 'Pharmacy Terminal',
    description: 'Verify digital prescriptions and dispatch medicines with 15-minute hyperlocal tracking.',
  }
};

export const QuickTourTooltip: React.FC<QuickTourTooltipProps> = ({ role }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 6000); // Auto-hide after 6 seconds
    
    return () => clearTimeout(timer);
  }, [role]);

  const data = tourData[role];
  if (!data) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -10, height: 0, marginBottom: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto', marginBottom: 16 }}
          exit={{ opacity: 0, y: -10, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-start gap-3 shadow-sm relative overflow-hidden"
        >
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500" />
          <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-lg shrink-0 mt-0.5">
            <Info className="w-5 h-5" />
          </div>
          <div className="flex-1 pr-6">
            <h4 className="text-sm font-bold text-indigo-900 mb-0.5">Quick Tour: {data.title}</h4>
            <p className="text-xs text-indigo-800/80 leading-relaxed">{data.description}</p>
          </div>
          <button 
            onClick={() => setIsVisible(false)}
            className="absolute top-4 right-4 text-indigo-400 hover:text-indigo-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
