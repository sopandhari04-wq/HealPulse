const fs = require('fs');
const filePath = 'src/components/RoleSwitcher/GeneralHealthChat.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

const regex = /\{\/\* Input \*\/\}[\s\S]*?(?=\s*<\/div>\s*<\/div>\s*\);\s*\};)/;

const newBlock = `{/* Input */}
      <div className="pt-4 border-t border-slate-800 mt-auto">
        <div className="relative flex items-center bg-slate-950/80 border border-slate-700 focus-within:border-[#0052CC] focus-within:ring-1 focus-within:ring-[#0052CC]/50 rounded-2xl shadow-inner transition-all duration-200 p-1.5">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask a health question..."
            className="flex-1 bg-transparent px-4 py-2.5 text-sm text-white focus:outline-none placeholder:text-slate-500"
          />
          <button
            onClick={handleSendMessage}
            disabled={!chatInput.trim()}
            className={\`p-3 rounded-xl flex items-center justify-center transition-all duration-200 \${
              chatInput.trim()
                ? 'bg-[#0052CC] hover:bg-blue-600 text-white shadow-md hover:scale-105 active:scale-95'
                : 'bg-slate-800 text-slate-500'
            }\`}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>`;

content = content.replace(regex, newBlock);
fs.writeFileSync(filePath, content);
