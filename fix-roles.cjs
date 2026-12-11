const fs = require('fs');
const filePath = 'src/components/RoleSwitcher/RoleSwitcherSection.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Remove Chronic Care and Offline Emergency roles from the array
const rolesRegex = /\{\s*id: 'chronic'[\s\S]*?\{\s*id: 'offline'[\s\S]*?\}\s*\];/;
content = content.replace(rolesRegex, '];');

// Update header text
content = content.replace(/6 Connected Scenarios/g, '4 Connected Scenarios');
content = content.replace(/Patient, Doctor, Hospital, Pharmacy, Chronic Care, and Offline Emergency/g, 'Patient, Doctor, Hospital, and Pharmacy');

// Update grid columns from lg:grid-cols-3 to maybe lg:grid-cols-4 since there are 4 roles
content = content.replace(/grid-cols-1 sm:grid-cols-2 lg:grid-cols-3/g, 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4');

// Remove rendering of chronic and offline views
content = content.replace(/\{activeRole === 'chronic' && <ChronicCareRoleView \/>\}\s*\{activeRole === 'offline' && <OfflineEmergencyRoleView \/>\}/g, '');

// Remove unused imports
content = content.replace(/import \{ ChronicCareRoleView \} from '\.\/ChronicCareRoleView';\n/, '');
content = content.replace(/import \{ OfflineEmergencyRoleView \} from '\.\/OfflineEmergencyRoleView';\n/, '');

// Fix Lucide imports if unused
content = content.replace(/HeartPulse, WifiOff /g, '');

fs.writeFileSync(filePath, content);
