const fs = require('fs');
const filePath = 'src/components/RoleSwitcher/RoleSwitcherSection.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Add import
const importRegex = /import \{ HealthNewsWidget \} from '\.\/HealthNewsWidget';/;
content = content.replace(importRegex, "import { HealthNewsWidget } from './HealthNewsWidget';\nimport { QuickTourTooltip } from './QuickTourTooltip';");

// Add component
const renderRegex = /<div className="bg-white border border-slate-200 rounded-2xl p-2 sm:p-6 shadow-xl">/;
content = content.replace(renderRegex, "<div className=\"bg-white border border-slate-200 rounded-2xl p-2 sm:p-6 shadow-xl\">\n          <QuickTourTooltip role={activeRole} />");

fs.writeFileSync(filePath, content);
