import React, { useState } from 'react';
import { Activity, Building2, Menu, X, User, LogOut, QrCode, ShieldAlert, Cloud, LayoutGrid } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  onScrollToSimulator: () => void;
  onOpenPartnerModal: () => void;
  onTriggerSOS: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onScrollToSimulator,
  onOpenPartnerModal,
  onTriggerSOS
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, openAuthModal, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-40 bg-[#0F172A] border-b border-slate-800 text-slate-100 shadow-lg">
      {/* Top Clinical Disclaimer Strip */}
      <div className="bg-amber-500/10 border-b border-amber-500/20 py-1.5 px-4 text-center">
        <p className="text-[11px] font-semibold text-amber-200 tracking-wide flex items-center justify-center gap-2">
          <span className="text-amber-400 font-bold" aria-hidden="true">!</span>
          AI Assistant is for preliminary triage only. Final assessment requires certified doctor sign-off.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 h-18 py-3">
          {/* Zone 1: Brand Identity */}
          <a href="#ecosystem" className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <div className="w-10 h-10 rounded-xl bg-[#0284C7] flex items-center justify-center text-white shadow-md shadow-[#0284C7]/25">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-white leading-none">
                Heal<span className="text-[#0D9488]">Pulse</span>
              </span>
              <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase mt-1">
                Clinical Ecosystem
              </span>
            </div>
          </a>

          {/* Zone 2: Primary Navigation Links */}
          <div className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-300">
            <button
              onClick={onScrollToSimulator}
              className="hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LayoutGrid className="w-4 h-4 text-[#0D9488]" /> Simulator
            </button>
            <a
              href="#highlights"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
            <button
              onClick={onOpenPartnerModal}
              className="hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Building2 className="w-4 h-4 text-[#0284C7]" /> Partner Network
            </button>
          </div>

          {/* Zone 3: Account Status & SOS Action */}
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <button
              onClick={onTriggerSOS}
              className="bg-[#E11D48] hover:bg-[#BE123C] text-white font-bold px-3.5 py-2.5 rounded-xl text-xs shadow-md shadow-[#E11D48]/25 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ShieldAlert className="w-3.5 h-3.5" /> SOS Demo
            </button>

            {user ? (
              <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 p-1.5 rounded-xl pr-2.5">
                <button
                  onClick={() => openAuthModal()}
                  className="flex items-center gap-2 text-left hover:opacity-90 transition-opacity"
                  title="Edit Cloud Medical Profile"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#0284C7] text-white flex items-center justify-center font-bold text-xs shadow">
                    {user.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col mr-1">
                    <span className="text-xs font-bold text-white max-w-[110px] truncate">{user.full_name}</span>
                    <span className="text-[10px] text-slate-400 tabular-nums flex items-center gap-1">
                      <span>{user.age ?? 32}{(user.gender || 'U').charAt(0).toUpperCase()}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-rose-400 font-bold">{user.blood_group || 'O+'}</span>
                    </span>
                  </div>
                </button>
                <button
                  onClick={() => openAuthModal()}
                  title="View Cloud Medical Profile"
                  className="p-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors border border-slate-600"
                >
                  <QrCode className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={logout}
                  title="Sign Out"
                  className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-700/50 rounded-lg transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => openAuthModal()}
                className="bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5 text-teal-200" /> Sign In with Google
              </button>
            )}
          </div>

          {/* Mobile menu toggle button */}
          <div className="lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="p-2.5 text-slate-300 hover:text-white rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-800 py-4 px-2 space-y-3 bg-[#0F172A]">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800/70 border border-slate-700 text-teal-300 text-xs font-semibold">
              <Cloud className="w-3.5 h-3.5" />
              {user ? 'Cloud Firestore Synced' : 'Cloud Firestore Ready'}
            </div>

            {user ? (
              <div className="p-3 bg-slate-800 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#0284C7] text-white flex items-center justify-center font-bold shadow">
                    {user.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{user.full_name}</div>
                    <div className="text-[11px] text-slate-400 tabular-nums flex items-center gap-1.5">
                      <span>{user.age ?? 32}{(user.gender || 'U').charAt(0).toUpperCase()}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-rose-400 font-bold">{user.blood_group || 'O+'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { openAuthModal(); setMobileMenuOpen(false); }}
                    aria-label="Open ABHA QR Profile"
                    className="p-2 bg-slate-700 text-white rounded-lg"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>
                  <button
                    onClick={logout}
                    aria-label="Sign Out"
                    className="p-2 text-rose-400 bg-rose-500/10 rounded-lg border border-rose-500/20"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => { openAuthModal(); setMobileMenuOpen(false); }}
                className="w-full bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-2"
              >
                <User className="w-4 h-4 text-teal-200" /> Sign In with Google
              </button>
            )}

            <button
              onClick={() => { onScrollToSimulator(); setMobileMenuOpen(false); }}
              className="w-full text-left py-2.5 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800 rounded-xl flex items-center gap-2"
            >
              <LayoutGrid className="w-4 h-4 text-[#0D9488]" /> Interactive 4-Role Simulator
            </button>
            <button
              onClick={() => { onOpenPartnerModal(); setMobileMenuOpen(false); }}
              className="w-full text-left py-2.5 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800 rounded-xl flex items-center gap-2"
            >
              <Building2 className="w-4 h-4 text-[#0284C7]" /> Partner Network
            </button>
            <button
              onClick={() => { onTriggerSOS(); setMobileMenuOpen(false); }}
              className="w-full bg-[#E11D48] hover:bg-[#BE123C] text-white font-bold py-3 px-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md uppercase tracking-wider"
            >
              <ShieldAlert className="w-4 h-4" /> Trigger SOS Emergency Demo
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};
