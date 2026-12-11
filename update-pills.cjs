const fs = require('fs');
const filePath = 'src/components/RoleSwitcher/PatientRoleView.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Replace the WIDGET 2: SMART PILL REMINDER TIMELINE section
const pillTimelineRegex = /\{\/\* WIDGET 2: SMART PILL REMINDER TIMELINE \*\/\}[\s\S]*?(?=<\/div>\s*<\/div>\s*<\/div>\s*\{\/\* CHRONIC CONDITION MANAGEMENT & AI DIET PROTOCOLS \*\/})/g;

const newPillTimeline = `{/* WIDGET 2: SMART PILL REMINDER TIMELINE */}
                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-5">
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="font-bold text-white text-base flex items-center gap-2">
                      <Pill className="w-5 h-5 text-[#0052CC]" /> Smart Pill Reminder Timeline
                    </h4>
                    <span className="text-[11px] text-slate-400 font-medium">3 Doses Today</span>
                  </div>
                  <div className="space-y-3">
                    {pillReminders.map((pill) => (
                      <div
                        key={pill.id}
                        className={\`p-4 rounded-xl border flex items-center justify-between text-xs transition-all \${
                          pill.status === 'taken'
                            ? 'bg-emerald-950/40 border-emerald-800/60'
                            : pill.status === 'pending'
                            ? 'bg-amber-950/30 border-amber-700/50'
                            : 'bg-slate-950/60 border-slate-800'
                        }\`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={\`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm \${
                            pill.status === 'taken' ? 'bg-emerald-500 text-slate-950' :
                            pill.status === 'pending' ? 'bg-amber-500 text-slate-950' :
                            'bg-slate-800 text-slate-400'
                          }\`}>
                            <Pill className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-bold text-white text-sm mb-0.5">{pill.medicine}</div>
                            <div className="text-[11px] text-slate-400">{pill.dosage} • {pill.time}</div>
                          </div>
                        </div>
                        {pill.status === 'pending' ? (
                          <button
                            onClick={() => handleMarkPillTaken(pill.id)}
                            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs shadow flex items-center gap-1.5 transition-colors"
                          >
                            <Check className="w-4 h-4" /> Mark Taken
                          </button>
                        ) : pill.status === 'taken' ? (
                          <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5 border border-emerald-500/30 bg-emerald-950/50 px-3 py-1.5 rounded-xl">
                            <Check className="w-3.5 h-3.5" /> Taken ✓
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-slate-500 pr-2">Upcoming</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>`;

content = content.replace(pillTimelineRegex, newPillTimeline + '\n              </div>\n            </div>\n            </div>\n            ');
fs.writeFileSync(filePath, content);
