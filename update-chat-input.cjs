const fs = require('fs');
const filePath = 'src/components/RoleSwitcher/GeneralHealthChat.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Replace the Input section
const inputRegex = /\{\/\* Input \*\/\}[\s\S]*?(?=<\/div>\s*<\/div>\s*\);\s*\};)/;

const newInputSection = `{/* Input */}
      <div className="flex gap-3 pt-4 border-t border-slate-800">
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Ask a health question..."
          className="flex-1 bg-slate-950/80 border border-slate-800 rounded-2xl px-5 py-3 text-sm text-white focus:outline-none focus:border-[#0052CC] transition-colors"
        />
        <button
          onClick={handleSendMessage}
          className="bg-[#0052CC] hover:bg-blue-700 text-white font-bold px-5 py-3 rounded-2xl flex items-center justify-center shadow-lg transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>`;

content = content.replace(inputRegex, newInputSection + '\n    ');
fs.writeFileSync(filePath, content);
