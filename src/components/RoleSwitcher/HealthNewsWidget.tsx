import React, { useState, useEffect } from 'react';
import { Newspaper, Info, ShieldAlert } from 'lucide-react';

interface Article {
  title: string;
  snippet: string;
}

export const HealthNewsWidget: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/health-news')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.articles) {
          setArticles(data.articles);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 animate-pulse">
        <div className="h-4 bg-slate-800 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          <div className="h-3 bg-slate-800 rounded w-full"></div>
          <div className="h-3 bg-slate-800 rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  if (articles.length === 0) return null;

  return (
    <div className="bg-[#0F172A] rounded-2xl border border-slate-800 p-5 mt-6 shadow-xl">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-1.5 bg-[#0284C7]/20 rounded-lg text-sky-400">
          <Newspaper className="w-5 h-5" />
        </div>
        <h3 className="text-white font-bold text-sm">Latest Health &amp; Safety Updates</h3>
        <span className="ml-auto text-[10px] bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded font-semibold tracking-wide">
          Google Search Grounded
        </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {articles.slice(0, 3).map((article, index) => (
          <div key={index} className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
            <h4 className="text-sm font-bold text-slate-100 mb-1.5 flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#0D9488] mt-0.5 shrink-0" />
              <span className="line-clamp-2">{article.title}</span>
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
              {article.snippet}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
