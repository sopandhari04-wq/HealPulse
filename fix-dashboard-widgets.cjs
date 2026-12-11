const fs = require('fs');
const filePath = 'src/components/RoleSwitcher/PatientRoleView.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

content = content.replace(
  '                {/* WIDGET 2: SMART PILL REMINDER TIMELINE */}\n                <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 space-y-3">',
  '                {/* WIDGET 2: SMART PILL REMINDER TIMELINE */}\n                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">'
);

// We should also replace the Active Vitals widget wrapper just in case the sed command failed or had a different number of spaces.
content = content.replace(
  '                {/* WIDGET 1: ACTIVE VITALS & RECOVERY GRAPH */}\n                <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 space-y-4">',
  '                {/* WIDGET 1: ACTIVE VITALS & RECOVERY GRAPH */}\n                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-5">'
);

// We need to also check the inner div for "Visual SVG Vitals Graph Curve"
// Currently it is `<div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2">`
// Since the wrapper is now bg-slate-900, we can make the inner one bg-slate-950/50.
content = content.replace(
  '                  {/* Visual SVG Vitals Graph Curve */}\n                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2">',
  '                  {/* Visual SVG Vitals Graph Curve */}\n                  <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800 space-y-2">'
);

// Also Vitals Summary Metric Cards background buttons.
// `bg-slate-900 border-slate-800` to `bg-slate-950 border-slate-800`
content = content.replace(/bg-slate-900 border-slate-800 text-slate-400/g, 'bg-slate-950 border-slate-800 text-slate-400');

// And Pill Reminder rows
content = content.replace(
  `                            : 'bg-slate-900 border-slate-800 text-slate-400'`,
  `                            : 'bg-slate-950/80 border-slate-800 text-slate-400'`
);


fs.writeFileSync(filePath, content);
