import React, { useState } from 'react';
import { HeartPulse, Activity, Utensils, Apple, Droplets, Target, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';

export const ChronicCareRoleView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pathway' | 'logging'>('pathway');
  const [bloodSugar, setBloodSugar] = useState('');
  const [bloodPressure, setBloodPressure] = useState('');
  const [aiRecommendation, setAiRecommendation] = useState<string | null>(null);

  const handleLogVitals = (e: React.FormEvent) => {
    e.preventDefault();
    if (bloodSugar || bloodPressure) {
      setAiRecommendation("Based on your recent logs, consider reducing sodium intake today and ensuring a 15-minute walk post-dinner. Your blood sugar is trending stable.");
    }
  };

  return (
    <div className="bg-slate-50 rounded-xl p-4 sm:p-6 min-h-[600px] animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <HeartPulse className="w-6 h-6 text-emerald-600" />
            Chronic Care Management
          </h2>
          <p className="text-sm font-semibold text-slate-500 mt-1">
            Personalized recovery pathways & lifestyle tracking
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-slate-200 pb-px overflow-x-auto custom-scrollbar">
        <button
          onClick={() => setActiveTab('pathway')}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'pathway' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          Care Pathways
        </button>
        <button
          onClick={() => setActiveTab('logging')}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'logging' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          Diet & Vitals Logging
        </button>
      </div>

      {/* Content */}
      {activeTab === 'pathway' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                <Droplets className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900">Type 2 Diabetes Reversal Program</h3>
                <p className="text-xs font-semibold text-slate-500">Week 4 of 12 • 85% Adherence</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Morning Fasting Check</h4>
                  <p className="text-xs text-slate-500">Completed at 7:30 AM</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                <Target className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Post-Meal Walk (15 mins)</h4>
                  <p className="text-xs text-slate-500">Pending after lunch</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                <Calendar className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Endocrinologist Follow-up</h4>
                  <p className="text-xs text-slate-500">Scheduled for Friday, 10:00 AM</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'logging' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-extrabold text-slate-900 mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-500" /> Log Daily Vitals
            </h3>
            <form onSubmit={handleLogVitals} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Blood Sugar (mg/dL)</label>
                <input
                  type="number"
                  value={bloodSugar}
                  onChange={(e) => setBloodSugar(e.target.value)}
                  placeholder="e.g. 110"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Blood Pressure (mmHg)</label>
                <input
                  type="text"
                  value={bloodPressure}
                  onChange={(e) => setBloodPressure(e.target.value)}
                  placeholder="e.g. 120/80"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
              >
                Save Vitals & Get AI Feedback
              </button>
            </form>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
            <h3 className="font-extrabold text-slate-900 mb-4 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-amber-500" /> AI Dietary Recommendations
            </h3>
            {aiRecommendation ? (
              <div className="flex-1 bg-emerald-50 rounded-xl border border-emerald-100 p-4">
                <div className="flex gap-3">
                  <Apple className="w-5 h-5 text-emerald-600 shrink-0" />
                  <p className="text-sm text-emerald-900 font-medium leading-relaxed">
                    {aiRecommendation}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 rounded-xl">
                <AlertCircle className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-sm font-semibold text-slate-500">Log your vitals to receive personalized dietary adjustments.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
