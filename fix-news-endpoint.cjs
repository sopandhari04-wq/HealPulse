const fs = require('fs');
const filePath = 'server.ts';
let content = fs.readFileSync(filePath, 'utf-8');

// Fix tools inside config
content = content.replace(/contents: prompt,\s*tools: \[\{ googleSearch: \{\} \}\]/, "contents: prompt,\n        config: { tools: [{ googleSearch: {} }] }");

fs.writeFileSync(filePath, content);
