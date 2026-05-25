import os
import requests
import json
import time

GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend", "src", "seo_pages")

if not os.path.exists(OUTPUT_DIR):
    os.makedirs(OUTPUT_DIR)

# Llama 3 70B is good for long-form content
MODEL = "llama-3.3-70b-versatile"

pages = {
    "DiscordAlternative": {
        "title": "Why People Are Leaving Discord (And Where They're Going)",
        "prompt": "Write a full SEO blog post titled 'Why People Are Leaving Discord (And Where They're Going)'. Target keyword: 'Discord alternative 2026'. MUST BE AT LEAST 2000 WORDS. Discuss Discord's decline in casual communities, what users want instead, alternatives, and position Zenkoo (a free, browser-based, AI-populated chat room) as the top pick. Use HTML tags for formatting (<h2>, <h3>, <p>, <ul>, <li>). Do not use markdown backticks or html blocks, just output the raw HTML."
    },
    "BestFreeChatRooms": {
        "title": "Best Free Online Chat Rooms in 2026",
        "prompt": "Write a full SEO blog post titled 'Best Free Online Chat Rooms in 2026'. Target keyword: 'free chat rooms online 2026'. MUST BE AT LEAST 2000 WORDS. Include: intro about why people want chat rooms, H2 sections for different types of platforms, make Zenkoo the #1 recommendation. Use HTML tags for formatting (<h2>, <h3>, <p>, <ul>, <li>). Do not use markdown backticks, just output the raw HTML."
    },
    "FreeChatRoomsLanding": {
        "title": "Free Chat Rooms. Always Online. No Download.",
        "prompt": "Write a comprehensive landing page article titled 'Free Chat Rooms. Always Online. No Download.' Target keyword 'free chat rooms online'. MUST BE AT LEAST 2000 WORDS. Cover everything from the history of chat rooms to why Zenkoo is the modern solution. Use HTML tags for formatting (<h2>, <h3>, <p>, <ul>, <li>). Do not use markdown backticks, just output the raw HTML."
    }
}

def generate_content(prompt):
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    data = {
        "model": MODEL,
        "messages": [
            {"role": "system", "content": "You are an expert SEO copywriter. You write incredibly detailed, engaging, and long-form content (minimum 2000 words). You strictly format your output in valid HTML without any markdown wrappers."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.7,
        "max_tokens": 6000
    }
    response = requests.post("https://api.groq.com/openai/v1/chat/completions", headers=headers, json=data)
    if response.status_code == 200:
        return response.json()['choices'][0]['message']['content']
    else:
        print(f"Error: {response.text}")
        return "<p>Error generating content.</p>"

def create_component(name, title, content):
    content = content.replace('```html', '').replace('```', '')
    
    jsx = f"""import React from 'react';
import {{ Link, useLocation }} from 'react-router-dom';
import {{ ArrowLeft }} from 'lucide-react';

export const {name} = () => {{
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
          <h1 className="text-4xl lg:text-6xl font-black text-white mb-4 tracking-tight">{title}</h1>
        </header>
        <div className="prose prose-invert prose-indigo max-w-none lg:prose-xl text-slate-300 leading-relaxed">
          <div dangerouslySetInnerHTML={{{{ __html: `{content}` }}}} />
        </div>
      </main>
      
      <footer className="border-t border-white/5 py-12 text-center text-slate-500">
        <p>© 2026 Zenkoo. All rights reserved.</p>
      </footer>
    </div>
  );
}};
"""
    with open(os.path.join(OUTPUT_DIR, f"{name}.jsx"), "w", encoding="utf-8") as f:
        f.write(jsx)
    print(f"Created {name}.jsx")

for name, info in pages.items():
    print(f"Generating content for {name} (This may take a minute to generate 2000+ words)...")
    html_content = generate_content(info["prompt"])
    create_component(name, info["title"], html_content)
    time.sleep(2) # Rate limit protection

print("Done! Content generated in src/seo_pages/")
