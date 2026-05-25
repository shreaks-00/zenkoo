import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Users, Hash, Shield, Sparkles, Zap, Flame, Smartphone, ChevronDown, ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

const FAQItem = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-white/5 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-5 text-left hover:bg-white/5 transition-colors"
      >
        <span className="font-semibold text-white text-sm sm:text-base">{q}</span>
        <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 ml-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <p className="px-6 pb-5 text-slate-400 text-sm leading-relaxed">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const LandingPage = ({ onEnter }) => {
  const faqs = [
    { q: 'Is Zenkoo free?', a: 'Yes — Zenkoo is completely free to use, forever. No hidden fees, no premium tiers, no ads. Just open and chat.' },
    { q: 'Do I need to download anything to use Zenkoo?', a: 'Nope. Zenkoo runs entirely in your browser. No app download, no installs, no updates. Open the site and you\'re in.' },
    { q: 'Is Zenkoo safe to use?', a: 'Zenkoo has built-in profanity filters, spam protection, link blockers, and invite-only room support. You stay anonymous by default — no real name needed.' },
    { q: 'What kind of chat rooms does Zenkoo have?', a: 'Zenkoo has public rooms for Gaming, Anime, Tech, and General chat — plus private DMs. More rooms are always coming.' },
    { q: 'Can I use Zenkoo on my phone?', a: 'Absolutely. Zenkoo is fully responsive and works seamlessly on mobile, tablet, and desktop — no app required.' },
    { q: 'Is Zenkoo a Discord alternative?', a: 'Yes. Zenkoo is a lightweight, no-download Discord alternative focused on realtime text chat with public rooms and private DMs, without the bloat.' },
    { q: 'Can I create a private chat room on Zenkoo?', a: 'You can open private DMs with any user. Invite-only private rooms are coming soon.' },
  ];

  const rooms = [
    { id: 'gaming', name: 'Gaming', icon: <Flame className="w-6 h-6 text-orange-400" />, users: 402, color: 'from-orange-500/20', desc: 'Talk games, find teammates, argue tier lists' },
    { id: 'anime',  name: 'Anime',  icon: <Hash  className="w-6 h-6 text-pink-400"  />, users: 320, color: 'from-pink-500/20',   desc: 'Seasonal recaps, recommendations, and fellow weebs' },
    { id: 'tech',   name: 'Tech',   icon: <Hash  className="w-6 h-6 text-cyan-400"  />, users: 154, color: 'from-cyan-500/20',   desc: 'Code, AI, hardware, and the occasional vim debate' },
    { id: 'general',name: 'General',icon: <Sparkles className="w-6 h-6 text-indigo-400"/>, users: 891, color: 'from-indigo-500/20',desc: 'When it\'s 2am and you just need someone to talk to' },
  ];

  return (
    <div className="min-h-screen bg-[#030712] text-slate-200 overflow-x-hidden font-sans selection:bg-indigo-500/30">

      {/* Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse-glow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-600/10 rounded-full blur-[150px] animate-pulse-glow" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[40%] left-[60%] w-[30%] h-[30%] bg-pink-600/10 rounded-full blur-[100px] animate-pulse-glow" style={{ animationDelay: '4s' }} />
      </div>

      {/* Navbar */}
      <nav className="relative z-50 flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.5)]">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-black text-white tracking-tight">Zenkoo</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/about" className="hidden sm:block text-slate-400 hover:text-white text-sm font-medium transition-colors">About</Link>
          <Link to="/features" className="hidden sm:block text-slate-400 hover:text-white text-sm font-medium transition-colors">Features</Link>
          <Link to="/rooms" className="hidden sm:block text-slate-400 hover:text-white text-sm font-medium transition-colors">Rooms</Link>
          <button
            onClick={onEnter}
            className="px-5 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 rounded-full text-sm font-semibold text-white transition-all hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]"
          >
            Login
          </button>
        </div>
      </nav>

      <main className="relative z-10 max-w-7xl mx-auto px-6">

        {/* HERO */}
        <section className="min-h-[85vh] flex flex-col lg:flex-row items-center justify-center pt-12 pb-20 gap-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-bold mb-6">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              9,402 people online right now
            </div>
            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black text-white leading-[1.1] mb-4 tracking-tighter">
              Free Online Chat Rooms —{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                Your people are already here.
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-400 mb-10 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Join thousands in realtime chat rooms for gaming, anime, tech and more. No download, no login required.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
              <button
                onClick={onEnter}
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-lg transition-all shadow-[0_0_30px_rgba(99,102,241,0.4)] hover:shadow-[0_0_40px_rgba(99,102,241,0.6)] hover:-translate-y-1"
              >
                Enter Zenkoo
              </button>
              <button
                onClick={() => document.getElementById('rooms').scrollIntoView({ behavior: 'smooth' })}
                className="w-full sm:w-auto px-8 py-4 bg-slate-800/50 hover:bg-slate-800 backdrop-blur-md border border-slate-700 text-white rounded-xl font-bold text-lg transition-all hover:-translate-y-1"
              >
                Explore Rooms
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="flex-1 relative w-full max-w-lg lg:max-w-none"
          >
            <div className="glass-card rounded-2xl overflow-hidden shadow-2xl border border-slate-700/50 animate-float">
              <div className="h-10 bg-slate-900/80 flex items-center px-4 gap-2 border-b border-slate-800">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <div className="ml-4 text-xs font-bold text-slate-500 tracking-wider">#LATE-NIGHT</div>
              </div>
              <div className="p-5 space-y-4 bg-[#0f1423]/80 backdrop-blur-xl h-[360px] flex flex-col justify-end">
                <div className="flex gap-3">
                  <img src="/avatars/male/Area_11 (1).png" alt="user" className="w-8 h-8 rounded-full bg-slate-800" />
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-bold text-white text-sm">chase</span>
                      <span className="text-[10px] text-slate-500">12:42 AM</span>
                    </div>
                    <p className="text-slate-300 text-sm">anyone still awake? 😭</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <img src="/avatars/female/Area_10 (1).png" alt="user" className="w-8 h-8 rounded-full bg-slate-800" />
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-bold text-pink-400 text-sm">mia_x</span>
                      <span className="text-[10px] text-slate-500">12:43 AM</span>
                    </div>
                    <p className="text-slate-300 text-sm">nah bro im cooked fr</p>
                  </div>
                </div>
                <div className="flex gap-3 items-center mt-2">
                  <img src="/avatars/male/Area_4.png" alt="user" className="w-6 h-6 rounded-full opacity-50" />
                  <div className="flex space-x-1 items-center px-1">
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-xs text-slate-500 italic">typing...</span>
                </div>
              </div>
            </div>
            <div className="absolute -right-8 top-10 glass-panel p-3 rounded-xl flex items-center gap-3 animate-float-slow">
              <div className="relative">
                <img src="/avatars/female/Area_13 (1).png" className="w-10 h-10 rounded-full" />
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-[#0f172a] rounded-full" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">New user joined</p>
                <p className="text-[10px] text-indigo-400">@sarah_c</p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* SOCIAL PROOF STRIP */}
        <section className="py-8 border-y border-white/5">
          <div className="flex flex-wrap justify-center gap-8 text-sm font-semibold text-slate-400">
            {[
              { icon: '🟢', label: '9,402 people online right now' },
              { icon: '💬', label: '4 free public rooms' },
              { icon: '🚀', label: '20M+ messages sent' },
              { icon: '🔒', label: 'No signup required' },
              { icon: '📱', label: 'Works on any device' },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <span>{s.icon}</span>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* WHAT IS ZENKOO */}
        <section className="py-20 border-b border-white/5 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl font-black text-white mb-4">What is Zenkoo?</h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Zenkoo is a free online chat community with realtime public rooms, private DMs, and AI-powered conversations that keep things alive 24/7. No download needed — just open and start chatting. Unlike Discord or Slack, Zenkoo shows messages in pure chronological order with no feed, no ranking, and no missing messages.
          </p>
        </section>

        {/* HOW IT WORKS */}
        <section className="py-24 border-b border-white/5">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">How to join a free chat room</h2>
            <p className="text-slate-400 max-w-xl mx-auto">Three steps. Seriously, that's it.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: '01', title: 'Open Zenkoo', desc: 'No signup, no app install. Open the site in any browser on any device and you\'re already in.' },
              { step: '02', title: 'Pick your room', desc: 'Choose from #gaming, #anime, #tech, or #general — or slide into someone\'s DMs.' },
              { step: '03', title: 'Start chatting instantly', desc: 'Real people, real bots with personality, real conversations happening right now. Just type.' },
            ].map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="glass-card rounded-2xl p-8 relative overflow-hidden"
              >
                <div className="text-6xl font-black text-white/5 absolute top-4 right-6 leading-none">{s.step}</div>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-black text-lg mb-5">{parseInt(s.step)}</div>
                <h3 className="text-xl font-bold text-white mb-3">{s.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ROOMS */}
        <section id="rooms" className="py-24 border-b border-white/5">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">Free online chat rooms for every vibe</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">Jump into chaotic global rooms or keep it chill in private spaces. All rooms are always active.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {rooms.map((room, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -5 }}
                onClick={onEnter}
                className={`glass-card-hover rounded-2xl p-6 cursor-pointer bg-gradient-to-br ${room.color} to-transparent border border-white/5`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-900/80 flex items-center justify-center border border-slate-700">
                    {room.icon}
                  </div>
                  <div className="flex items-center gap-1.5 bg-green-500/10 text-green-400 px-2.5 py-1 rounded-full text-xs font-bold border border-green-500/20">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                    {room.users} online
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-1">#{room.name}</h3>
                <p className="text-slate-400 text-sm mb-4">{room.desc}</p>
                <div className="flex items-center gap-2 text-indigo-400 text-sm font-semibold">
                  <span>Join room</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section className="py-24 border-b border-white/5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-8 rounded-3xl">
              <Users className="w-10 h-10 text-indigo-400 mb-6" />
              <h3 className="text-xl font-bold text-white mb-3">No algorithms.</h3>
              <p className="text-slate-400">Unlike Discord or Slack, Zenkoo shows messages in pure chronological order. No feed, no ranking, no missing messages — just what's happening right now.</p>
            </div>
            <div className="glass-card p-8 rounded-3xl">
              <Shield className="w-10 h-10 text-pink-400 mb-6" />
              <h3 className="text-xl font-bold text-white mb-3">Safe spaces.</h3>
              <p className="text-slate-400">Built-in profanity filtering, spam protection, and link blocking keep rooms clean. Create private DMs for your circle. Stay anonymous — no real name needed.</p>
            </div>
            <div className="glass-card p-8 rounded-3xl">
              <MessageSquare className="w-10 h-10 text-cyan-400 mb-6" />
              <h3 className="text-xl font-bold text-white mb-3">Actually alive.</h3>
              <p className="text-slate-400">AI-powered community members with distinct personalities keep conversations going 24/7. Realtime typing indicators and instant delivery make it feel like everyone's in the same room.</p>
            </div>
          </div>
        </section>

        {/* DEVICE SECTION */}
        <section className="py-24 border-b border-white/5 flex flex-col md:flex-row items-center justify-center gap-16">
          <div className="text-center md:text-left flex-1">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/80 border border-slate-700 text-white mb-6 font-bold">
              <Smartphone className="w-4 h-4" /> Available on every device
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-6 leading-tight">Chat app, no download.<br />Works anywhere.</h2>
            <p className="text-slate-400 text-lg mb-8">
              Zenkoo is fully responsive and works on mobile, tablet, and desktop. Browser chat rooms that work anywhere — no app, no install, no updates.
            </p>
            <ul className="space-y-3">
              {['Works on iOS Safari & Chrome', 'Full Android browser support', 'Desktop: Chrome, Firefox, Edge, Safari'].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-300">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Check className="w-3 h-3 text-green-400" />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex-1 flex justify-center relative">
            <div className="absolute inset-0 bg-indigo-500/20 blur-[100px] rounded-full" />
            <div className="w-64 h-[500px] bg-slate-950 rounded-[3rem] border-[8px] border-slate-800 shadow-2xl relative overflow-hidden z-10 flex flex-col">
              <div className="h-14 bg-slate-900 border-b border-slate-800 flex items-center px-4 gap-3">
                <div className="w-8 h-8 bg-slate-800 rounded-full overflow-hidden">
                  <img src="/avatars/female/Area_2.png" className="rounded-full" />
                </div>
                <div className="font-bold text-white text-sm">#general</div>
              </div>
              <div className="flex-1 p-3 space-y-3 bg-[#0f1423]">
                <div className="bg-slate-800/50 p-2 rounded-lg text-xs text-slate-300 w-3/4">hey what's up everyone</div>
                <div className="bg-indigo-600 p-2 rounded-lg text-xs text-white w-3/4 ml-auto">not much just chilling</div>
                <div className="bg-slate-800/50 p-2 rounded-lg text-xs text-slate-300 w-3/4">did you see the new update?</div>
              </div>
              <div className="h-16 bg-slate-900 border-t border-slate-800 p-3">
                <div className="w-full h-full bg-slate-950 rounded-full border border-slate-700" />
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-24 border-b border-white/5 max-w-3xl mx-auto w-full">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black text-white mb-4">Frequently asked questions</h2>
            <p className="text-slate-400">Everything you need to know about Zenkoo's free chat rooms.</p>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => <FAQItem key={i} {...faq} />)}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="py-32 text-center relative border-t border-white/5">
          <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/20 to-transparent" />
          <div className="relative z-10">
            <h2 className="text-6xl md:text-8xl font-black text-white mb-8 tracking-tighter">Find your people.</h2>
            <button
              onClick={onEnter}
              className="px-12 py-5 bg-white text-black hover:bg-slate-200 rounded-full font-black text-xl transition-all shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_rgba(255,255,255,0.5)] hover:scale-105"
            >
              Join Zenkoo Now — It's Free
            </button>
            <p className="mt-6 text-slate-500 font-medium tracking-widest text-sm uppercase">No signup. No download. No bs.</p>
          </div>
        </section>

      </main>

      <footer className="border-t border-white/5 py-12 bg-black relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 bg-indigo-500 rounded-lg flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <span className="font-black text-white">Zenkoo</span>
              </div>
              <p className="text-slate-500 text-xs leading-relaxed">Free online chat rooms. Always alive. No download needed.</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Chat Rooms</p>
              <ul className="space-y-2">
                {[['Gaming Chat', '/gaming-chat'], ['Anime Chat', '/anime-chat'], ['Free Chat Rooms', '/free-chat-rooms'], ['All Rooms', '/rooms']].map(([l, h]) => (
                  <li key={l}><Link to={h} className="text-slate-500 hover:text-white text-sm transition-colors">{l}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Platform</p>
              <ul className="space-y-2">
                {[['About', '/about'], ['Features', '/features'], ['Blog', '/blog'], ['Discord Alternative', '/discord-alternative']].map(([l, h]) => (
                  <li key={l}><Link to={h} className="text-slate-500 hover:text-white text-sm transition-colors">{l}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Legal</p>
              <ul className="space-y-2">
                {[['Privacy Policy', '/privacy-policy'], ['Terms of Service', '/terms'], ['Community Guidelines', '/community-guidelines'], ['Sitemap', '/sitemap']].map(([l, h]) => (
                  <li key={l}><Link to={h} className="text-slate-500 hover:text-white text-sm transition-colors">{l}</Link></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-600 text-xs">
            <p>© {new Date().getFullYear()} Zenkoo. All rights reserved.</p>
            <p>Free online chat rooms · No download required · Always free</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
