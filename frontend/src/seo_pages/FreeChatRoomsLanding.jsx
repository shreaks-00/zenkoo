import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const FreeChatRoomsLanding = () => {
  return (
    <div className="min-h-screen bg-[#030712] text-slate-200 font-sans">
      <nav className="border-b border-white/5 py-4 px-6 sticky top-0 bg-[#030712]/80 backdrop-blur-md z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-white font-black text-xl hover:text-indigo-400 transition-colors">
            Zenkoo
          </Link>
          <Link to="/" className="text-sm font-semibold text-slate-400 hover:text-white flex items-center gap-2 transition-colors">
             <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
        </div>
      </nav>
      
      <main className="max-w-4xl mx-auto px-6 py-16 lg:py-24">
        <header className="mb-12 lg:mb-16">
          <h1 className="text-4xl lg:text-6xl font-black text-white mb-4 tracking-tight">Free Chat Rooms. Always Online. No Download.</h1>
        </header>
        <div className="prose prose-invert prose-indigo max-w-none lg:prose-xl text-slate-300 leading-relaxed">
          <div dangerouslySetInnerHTML={{ __html: `<p>Error generating content.</p>` }} />
        </div>
      </main>
      
      <footer className="border-t border-white/5 py-12 text-center text-slate-500">
        <p>© 2026 Zenkoo. All rights reserved.</p>
      </footer>
    </div>
  );
};
