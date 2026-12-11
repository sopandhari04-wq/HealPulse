const fs = require('fs');
const filePath = 'src/components/RoleSwitcher/GeneralHealthChat.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Replace the end of the file correctly
content = content.replace(/<\/div>\s*<\/div>\s*<\/div>\s*\);\s*\};/g, '</div>\n    </div>\n  );\n};\n');
fs.writeFileSync(filePath, content);
