const fs = require('fs');
const filePath = 'server.ts';
let content = fs.readFileSync(filePath, 'utf-8');

const newsEndpoint = `
  // Health News Endpoint
  app.get('/api/health-news', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        return res.json({
          success: true,
          articles: [
            { title: 'Stay Hydrated During Summer', snippet: 'Drink at least 8 glasses of water a day.' },
            { title: 'Emergency Preparedness Kit', snippet: 'Always keep a first aid kit handy.' }
          ]
        });
      }
      const ai = new GoogleGenAI({ apiKey, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } });
      const prompt = "Fetch 3 recent news articles or tips about general health and emergency preparedness. Return ONLY a valid JSON array of objects, where each object has a 'title' (string) and 'snippet' (string) property. Do not include markdown formatting.";
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        tools: [{ googleSearch: {} }]
      });
      const rawText = response.text || '';
      const cleanedText = rawText.replace(/\\x60\\x60\\x60json/g, '').replace(/\\x60\\x60\\x60/g, '').trim();
      const parsed = JSON.parse(cleanedText);
      res.json({ success: true, articles: parsed });
    } catch (err) {
      res.json({
        success: true,
        articles: [
          { title: 'Maintain Good Posture', snippet: 'Good posture helps reduce back pain.' },
          { title: 'Regular Checkups', snippet: 'Visit your doctor annually for preventive care.' }
        ]
      });
    }
  });

  // Vite middleware for development`;

content = content.replace(/\/\/ Vite middleware for development/g, newsEndpoint.trim());
fs.writeFileSync(filePath, content);
