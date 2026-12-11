const fs = require('fs');
const filePath = 'src/components/RoleSwitcher/RoleSwitcherSection.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Add import
const importRegex = /import \{ PharmacyRoleView \} from '\.\/PharmacyRoleView';/;
content = content.replace(importRegex, "import { PharmacyRoleView } from './PharmacyRoleView';\nimport { HealthNewsWidget } from './HealthNewsWidget';");

// Add component
const renderRegex = /<\/div>\s*<\/div>\s*<\/section>/;
content = content.replace(renderRegex, "        </div>\n        <HealthNewsWidget />\n      </div>\n    </section>");

fs.writeFileSync(filePath, content);
