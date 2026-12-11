const fs = require('fs');
const filePath = 'src/components/RoleSwitcher/PatientRoleView.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

const targetStr = `              {/* DASHBOARD VIEW (GENERAL CHATBOT + VITALS + PILLS) */}
              {activeTab === 'dashboard' && (
            <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">`;
            
const replacementStr = `              {/* DASHBOARD VIEW (GENERAL CHATBOT + VITALS + PILLS) */}
              {activeTab === 'dashboard' && (
            <div className="space-y-6">
            
            <div className="bg-slate-950/80 p-6 rounded-2xl border border-slate-800 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-4 gap-4">
                <div>
                  <h4 className="font-bold text-[#00B8D9] text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
                    <Activity className="w-4 h-4" /> REQUIREMENT 1 • AI-POWERED PATIENT DASHBOARD
                  </h4>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-2">Health Command Center</h2>
                  <p className="text-sm text-slate-400">Real-time wearable vitals sync, smart medication adherence tracking, and AI health assistant.</p>
                </div>
                <button className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors border border-slate-700">
                  <Download className="w-4 h-4" /> Download Health Report
                </button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">`;

const endTargetStr = `                    ))}
                  </div>
                </div>

              </div>

            </div>`;

const newEndStr = `                    ))}
                  </div>
                </div>

              </div>

            </div>
            </div>`;

content = content.replace(targetStr, replacementStr);
content = content.replace(endTargetStr, newEndStr);
fs.writeFileSync(filePath, content);
