import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, ArrowLeft } from 'lucide-react';

const PageLayout = ({ title, subtitle, children }) => {
  const location = useLocation();
  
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
          {subtitle && <p className="text-lg lg:text-xl text-slate-400 leading-relaxed">{subtitle}</p>}
        </header>
        <div className="prose prose-invert prose-indigo max-w-none">
          {children}
        </div>
      </main>
      
      <footer className="border-t border-white/5 py-12 text-center text-slate-500">
        <p>© {new Date().getFullYear()} Zenkoo. All rights reserved.</p>
      </footer>
    </div>
  );
};

export const About = () => (
  <PageLayout 
    title="About Zenkoo" 
    subtitle="Make the internet feel alive again."
  >
    <div className="space-y-8">
      <p>We built Zenkoo because online communities felt dead. Discord servers were full of silent lurkers, and group chats were stressful. We wanted a place where you could just drop in and feel the energy of a room without any expectations.</p>
      <h2 className="text-2xl font-bold text-white mt-8 mb-4">Our Mission</h2>
      <p>Our mission is to bring back the chaotic, fun, and alive feeling of the early internet. No corporate vibes, no algorithms pushing content, just real-time chronological chat.</p>
      <h2 className="text-2xl font-bold text-white mt-8 mb-4">Our Values</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li><strong>No Ads:</strong> We will never run traditional ads.</li>
        <li><strong>No Algorithms:</strong> Chronological feeds only. What happens now, stays now.</li>
        <li><strong>No Corporate Feel:</strong> Designed for gamers, weebs, and night owls.</li>
      </ul>
      <div className="mt-12 p-8 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-center">
        <h3 className="text-xl font-bold text-white mb-4">Ready to jump in?</h3>
        <Link to="/" className="inline-block px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-transform hover:-translate-y-1">Join the Chat</Link>
      </div>
    </div>
  </PageLayout>
);

export const Features = () => (
  <PageLayout title="Features" subtitle="Everything you need, nothing you don't.">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[
        { title: 'Realtime Chat Rooms', desc: 'Instant message delivery with typing indicators.' },
        { title: 'Private DMs', desc: 'Secure, 1-on-1 conversations.' },
        { title: 'Chronological Feed', desc: 'No algorithms deciding what you see.' },
        { title: 'Custom Avatars', desc: 'Unique styles and badges to stand out.' },
        { title: 'Sticker Reactions', desc: 'Sometimes words aren\'t enough.' },
        { title: 'Profanity Filter', desc: 'Keep the chat clean (optional).' }
      ].map(f => (
        <div key={f.title} className="p-6 bg-white/5 border border-white/10 rounded-2xl">
          <h3 className="text-xl font-bold text-white mb-2">{f.title}</h3>
          <p className="text-slate-400">{f.desc}</p>
        </div>
      ))}
    </div>
  </PageLayout>
);

export const RoomsDir = () => (
  <PageLayout title="Chat Rooms" subtitle="Find your vibe.">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[
        { id: 'gaming', name: 'Gaming', desc: 'Talk games, find teammates, argue tier lists', users: 402 },
        { id: 'anime', name: 'Anime', desc: 'Seasonal recaps, recommendations, and fellow weebs', users: 320 },
        { id: 'tech', name: 'Tech', desc: 'Code, AI, hardware, and the occasional vim debate', users: 154 },
        { id: 'general', name: 'General', desc: 'When it\'s 2am and you just need someone to talk to', users: 891 }
      ].map(room => (
        <Link to="/" key={room.id} className="block p-6 bg-white/5 border border-white/10 hover:border-indigo-500/50 rounded-2xl transition-all hover:-translate-y-1">
          <div className="flex justify-between items-start mb-4">
             <h3 className="text-2xl font-bold text-white">#{room.name}</h3>
             <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs font-bold rounded-full">{room.users} online</span>
          </div>
          <p className="text-slate-400">{room.desc}</p>
        </Link>
      ))}
    </div>
  </PageLayout>
);

export const Blog = () => (
  <PageLayout title="Stories from the community" subtitle="News, updates, and deep dives.">
    <div className="space-y-6">
      <Link to="/blog/best-free-chat-rooms-2026" className="block p-8 bg-white/5 border border-white/10 hover:border-indigo-500/50 rounded-2xl transition-all">
        <span className="text-indigo-400 text-sm font-bold uppercase tracking-wider mb-2 block">Community</span>
        <h2 className="text-2xl font-bold text-white mb-3">Best Free Online Chat Rooms in 2026</h2>
        <p className="text-slate-400">Looking for a place to chat without the hassle? Here are the top free online chat rooms this year.</p>
      </Link>
      <Link to="/blog/discord-alternative" className="block p-8 bg-white/5 border border-white/10 hover:border-indigo-500/50 rounded-2xl transition-all">
        <span className="text-indigo-400 text-sm font-bold uppercase tracking-wider mb-2 block">Tech</span>
        <h2 className="text-2xl font-bold text-white mb-3">Why People Are Leaving Discord (And Where They're Going)</h2>
        <p className="text-slate-400">The rise of lightweight, no-download Discord alternatives like Zenkoo.</p>
      </Link>
      {/* Additional blog posts omitted for brevity */}
    </div>
  </PageLayout>
);

export const DiscordAlternative = () => (
  <PageLayout title="The Discord Alternative That's Always Alive" subtitle="No downloads. No algorithms. Just pure chat.">
    <div className="space-y-8">
       <p>Looking for a Discord alternative in 2026? You're not alone. Casual communities are moving away from bloated apps that require downloads and complex permissions.</p>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-12">
          <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl">
            <h3 className="text-xl font-bold text-white mb-4 text-red-400">Discord</h3>
            <ul className="space-y-2 text-slate-400">
              <li>Requires download</li>
              <li>Heavy and resource intensive</li>
              <li>Dead servers with silent lurkers</li>
            </ul>
          </div>
          <div className="p-6 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl">
            <h3 className="text-xl font-bold text-white mb-4 text-indigo-400">Zenkoo</h3>
            <ul className="space-y-2 text-slate-400">
              <li>Browser-based, no download</li>
              <li>Lightweight and instant</li>
              <li>Always alive with AI & active users</li>
            </ul>
          </div>
       </div>
    </div>
  </PageLayout>
);

export const PrivacyPolicy = () => (
  <PageLayout title="Privacy Policy">
    <div className="space-y-6 text-slate-400">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      <h2 className="text-2xl font-bold text-white">1. Data Collection</h2>
      <p>We collect minimal data. Zenkoo allows you to chat anonymously. We only store your username and the messages you send.</p>
      <h2 className="text-2xl font-bold text-white">2. Data Usage</h2>
      <p>Your data is only used to provide the chat service. We do not sell your data to third parties.</p>
      <h2 className="text-2xl font-bold text-white">3. Cookies</h2>
      <p>We use essential cookies to maintain your session and preferences.</p>
    </div>
  </PageLayout>
);

export const Terms = () => (
  <PageLayout title="Terms of Service">
    <div className="space-y-6 text-slate-400">
      <p>By using Zenkoo, you agree to these terms.</p>
      <h2 className="text-2xl font-bold text-white">1. Acceptable Use</h2>
      <p>You agree not to use Zenkoo for illegal activities, spam, or harassment.</p>
      <h2 className="text-2xl font-bold text-white">2. Moderation</h2>
      <p>We reserve the right to ban users who violate our community guidelines.</p>
    </div>
  </PageLayout>
);

export const Sitemap = () => (
  <PageLayout title="Sitemap">
    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
       <div>
         <h3 className="font-bold text-white mb-4">Main Pages</h3>
         <ul className="space-y-2 text-slate-400">
           <li><Link to="/">Home</Link></li>
           <li><Link to="/about">About</Link></li>
           <li><Link to="/features">Features</Link></li>
         </ul>
       </div>
       <div>
         <h3 className="font-bold text-white mb-4">Rooms</h3>
         <ul className="space-y-2 text-slate-400">
           <li><Link to="/rooms">All Rooms</Link></li>
           <li><Link to="/free-chat-rooms">Free Chat Rooms</Link></li>
           <li><Link to="/gaming-chat">Gaming Chat</Link></li>
           <li><Link to="/anime-chat">Anime Chat</Link></li>
         </ul>
       </div>
       <div>
         <h3 className="font-bold text-white mb-4">Legal</h3>
         <ul className="space-y-2 text-slate-400">
           <li><Link to="/privacy-policy">Privacy Policy</Link></li>
           <li><Link to="/terms">Terms of Service</Link></li>
           <li><Link to="/community-guidelines">Community Guidelines</Link></li>
         </ul>
       </div>
    </div>
  </PageLayout>
);

export const GenericSEOPage = ({ title, keyword }) => (
  <PageLayout title={title} subtitle={`The best place for ${keyword} in 2026.`}>
    <div className="space-y-6 text-slate-400">
      <p>Welcome to Zenkoo's dedicated hub for {keyword}. Our platform offers instant, real-time connectivity without any downloads or mandatory sign-ups.</p>
      <h2 className="text-2xl font-bold text-white">Why Zenkoo for {keyword}?</h2>
      <p>We built Zenkoo specifically to solve the problem of dead online communities. By utilizing intelligent activity routing and chronological feeds, we ensure that every room feels alive.</p>
      <div className="mt-8">
        <Link to="/" className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg font-bold">Start Chatting Now</Link>
      </div>
    </div>
  </PageLayout>
);
