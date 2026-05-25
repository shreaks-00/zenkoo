import React, { useState, useEffect, useRef } from 'react';
import { Hash, Users, Send, Menu, X, Circle, Info, MessageSquare, AtSign, ShieldAlert, User, Calendar, Shield, Image as ImageIcon, Sticker, ChevronDown } from 'lucide-react';
import { io } from 'socket.io-client';
import LandingPage from './LandingPage';
import { Routes, Route } from 'react-router-dom';
import { About, Features, RoomsDir, Blog, PrivacyPolicy, Terms, Sitemap, GenericSEOPage } from './Pages';
import { DiscordAlternative } from './seo_pages/DiscordAlternative';
import { BestFreeChatRooms } from './seo_pages/BestFreeChatRooms';
// --- Configuration & Fake Data ---
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "";
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5001";

const ROOMS = [
  { id: 'general', name: 'General Chat', desc: 'Talk about anything and everything!' },
  { id: 'tech', name: 'Tech Talk', desc: 'Programming, hardware, and software.' },
  { id: 'gaming', name: 'Gaming Lounge', desc: 'LFG, game news, and discussions.' },
  { id: 'anime', name: 'Anime Club', desc: 'Share SFW art, manga recommendations, and watchalongs!' },
];

// Added lots of emojis to the background chatter
const PRE_DEFINED_MESSAGES = {
  general: [
    "Hey everyone! How's it going? 👋", "Did anyone watch that new movie? 👀", 
    "I need way more coffee today ☕😭", "Good morning chat! ✨", "Anyone doing anything fun this weekend? 🍻",
    "Just got back from lunch, what did I miss? 🍔", "This weather is absolutely crazy right now 🌩️",
    "Hellooooo 👽", "brb going to get a snack 🏃♂️💨", "Who here likes pizza with pineapple? 🍍🍕",
    "I can't believe it's almost Friday 🙏", "Anyone want to join voice later? 🎤"
  ],
  tech: [
    "Has anyone tried the new React compiler? 🔥", "I've been debugging this CORS issue for 3 hours... 💀",
    "Vim or VS Code? Go. 💻", "Just deployed my first full-stack app! 🚀", "Tailwind CSS is honestly a lifesaver 💅",
    "Does anyone know how to exit vim? 🆘", "My code works on my machine 🤷♂️✨", 
    "Python is too slow, rewrite it in Rust 🦀", "Is AI going to take our jobs? 🤖😰",
    "Can someone review my PR? 👀", "I accidentally dropped my production database today. RIP 🪦"
  ],
  gaming: [
    "Anyone up for some Valorant? 🔫", "The new patch notes just dropped. Rip to my main 📉😭",
    "GGs to the guys I just played with 🤝", "I need a healer for my party, anyone free? 💊",
    "Steam sale is draining my wallet right now... 💸", "Is the new Call of Duty worth it? 🤔",
    "My ping is 999ms right now, unplayable 😡", "Just hit Diamond rank let's goooo! 💎🔥",
    "Who is watching the tournament stream? 🍿"
  ],
  anime: [
    "What is everyone watching this season? 📺", "The animation in the newest episode was insane 🤯✨",
    "Manga is always better than the anime tbh 📖😤", "Who is your favorite character? 💕",
    "Just finished a 24-episode binge... my eyes hurt 😵💫", "Need some new slice of life recommendations! 🌸",
    "The opening theme for this show is a banger 🎧🔥", "No spoilers please, I'm only on episode 3! 🛑",
    "Does anyone have a good wallpaper of this? 🖼️", "Look at this art I found! 😍"
  ]
};

const IMAGE_CAPTIONS = ["Look at this! ✨", "Found this online today 👀", "New wallpaper? 🌸", "How cute is this? 🥺"];
const SPONTANEOUS_DMS = ["Hey, I saw you in general, what's up? 👋", "bored. how are you? 🥱", "hello from the other side 👽✨", "Yo! 🔥"];

// --- Local avatar pools (served from /public/avatars/) ---
const FEMALE_AVATARS = [
  '/avatars/female/Area_1 (1).png', '/avatars/female/Area_10 (1).png', '/avatars/female/Area_13 (1).png',
  '/avatars/female/Area_14 (1).png', '/avatars/female/Area_15 (1).png', '/avatars/female/Area_17 (1).png',
  '/avatars/female/Area_19 (1).png', '/avatars/female/Area_2.png', '/avatars/female/Area_6.png',
  '/avatars/female/Area_8 (1).png', '/avatars/female/Area_9 (1).png', '/avatars/female/Grid_1_2.png',
  '/avatars/female/Grid_1_4.png', '/avatars/female/Grid_1_5.png', '/avatars/female/Grid_2_4.png',
  '/avatars/female/Grid_2_5.png', '/avatars/female/Grid_3_1.png', '/avatars/female/Grid_3_3.png',
  '/avatars/female/Grid_4_1.png', '/avatars/female/Grid_4_3.png', '/avatars/female/Grid_4_4.png',
  '/avatars/female/Grid_4_5.png', '/avatars/female/Grid_5_1.png', '/avatars/female/Grid_5_2.png',
];
const MALE_AVATARS = [
  '/avatars/male/Area_11 (1).png', '/avatars/male/Area_12 (1).png', '/avatars/male/Area_16 (1).png',
  '/avatars/male/Area_18 (1).png', '/avatars/male/Area_3.png', '/avatars/male/Area_4.png',
  '/avatars/male/Area_5.png', '/avatars/male/Area_7 (1).png', '/avatars/male/Grid_1_1.png',
  '/avatars/male/Grid_1_3.png', '/avatars/male/Grid_2_1.png', '/avatars/male/Grid_2_2.png',
  '/avatars/male/Grid_2_3.png', '/avatars/male/Grid_3_2.png', '/avatars/male/Grid_3_4.png',
  '/avatars/male/Grid_3_5.png', '/avatars/male/Grid_4_2.png', '/avatars/male/Grid_5_3.png',
  '/avatars/male/Grid_5_4.png', '/avatars/male/Grid_5_5.png',
];

const STICKERS = [
  '/stickers/Grid_1_1.png', '/stickers/Grid_1_2.png', '/stickers/Grid_1_3.png', '/stickers/Grid_1_4.png', '/stickers/Grid_1_5.png',
  '/stickers/Grid_2_1.png', '/stickers/Grid_2_2.png', '/stickers/Grid_2_3.png', '/stickers/Grid_2_4.png', '/stickers/Grid_2_5.png',
  '/stickers/Grid_3_1.png', '/stickers/Grid_3_2.png', '/stickers/Grid_3_3.png', '/stickers/Grid_3_4.png', '/stickers/Grid_3_5.png',
  '/stickers/Grid_4_1.png', '/stickers/Grid_4_2.png', '/stickers/Grid_4_3.png', '/stickers/Grid_4_4.png', '/stickers/Grid_4_5.png',
  '/stickers/Grid_5_1.png', '/stickers/Grid_5_2.png', '/stickers/Grid_5_3.png', '/stickers/Grid_5_4.png', '/stickers/Grid_5_5.png'
];

const getRandomAvatar = (gender) => {
  const pool = gender === 'female' ? FEMALE_AVATARS : MALE_AVATARS;
  return pool[Math.floor(Math.random() * pool.length)];
};

const FALLBACK_USERS = [
  { id: 101, firstName: 'Alex',     lastName: 'Rivera',   username: 'arivera_99',   gender: 'male',   personality: 'chaotic_gamer',  color: 'text-red-400'    },
  { id: 102, firstName: 'Sarah',    lastName: 'Chen',     username: 'schen_dev',    gender: 'female', personality: 'lurker',         color: 'text-blue-400'   },
  { id: 103, firstName: 'Mike',     lastName: 'Johnson',  username: 'mikej_gamer',  gender: 'male',   personality: 'chaotic_gamer',  color: 'text-green-400'  },
  { id: 104, firstName: 'Emily',    lastName: 'Davis',    username: 'emilyd_art',   gender: 'female', personality: 'shy_anime_girl', color: 'text-yellow-400' },
  { id: 105, firstName: 'Chris',    lastName: 'Wilson',   username: 'chrisw_tech',  gender: 'male',   personality: 'sarcastic_coder',color: 'text-purple-400' },
  { id: 106, firstName: 'Jessica',  lastName: 'Taylor',   username: 'jesst_01',     gender: 'female', personality: 'wholesome_mod',  color: 'text-pink-400'   },
  { id: 107, firstName: 'David',    lastName: 'Anderson', username: 'danderson_88', gender: 'male',   personality: 'chaotic_gamer',  color: 'text-orange-400' },
  { id: 108, firstName: 'Ashley',   lastName: 'Thomas',   username: 'ashleyt_xo',   gender: 'female', personality: 'shitposter',     color: 'text-blue-400'   },
  { id: 109, firstName: 'Kevin',    lastName: 'Jackson',  username: 'kevinj_92',    gender: 'male',   personality: 'chaotic_gamer',  color: 'text-yellow-400' },
  { id: 110, firstName: 'Amanda',   lastName: 'White',    username: 'amandaw_77',   gender: 'female', personality: 'wholesome_mod',  color: 'text-green-400'  },
  { id: 111, firstName: 'Brian',    lastName: 'Martinez', username: 'bmartinez_90', gender: 'male',   personality: 'sarcastic_coder',color: 'text-purple-400' },
  { id: 112, firstName: 'Chloe',    lastName: 'Garcia',   username: 'chloe_g',      gender: 'female', personality: 'wholesome_mod',  color: 'text-pink-400'   },
  { id: 113, firstName: 'Daniel',   lastName: 'Lee',      username: 'dan_lee',      gender: 'male',   personality: 'sarcastic_coder',color: 'text-indigo-400' },
  { id: 114, firstName: 'Emma',     lastName: 'Perez',    username: 'emma_perez',   gender: 'female', personality: 'shitposter',     color: 'text-cyan-400'   },
  { id: 115, firstName: 'Frank',    lastName: 'Wright',   username: 'frankie_w',    gender: 'male',   personality: 'lurker',         color: 'text-slate-400'  },
  { id: 116, firstName: 'Grace',    lastName: 'Scott',    username: 'graces_x',     gender: 'female', personality: 'shy_anime_girl', color: 'text-pink-400'   },
  { id: 117, firstName: 'Henry',    lastName: 'King',     username: 'hking',        gender: 'male',   personality: 'sarcastic_coder',color: 'text-indigo-400' },
  { id: 118, firstName: 'Isabella', lastName: 'Baker',    username: 'izzy_baker',   gender: 'female', personality: 'shy_anime_girl', color: 'text-pink-400'   },
  { id: 119, firstName: 'Jack',     lastName: 'Gonzalez', username: 'jackg',        gender: 'male',   personality: 'chaotic_gamer',  color: 'text-red-400'    },
  { id: 120, firstName: 'Lily',     lastName: 'Nelson',   username: 'lily_nelson',  gender: 'female', personality: 'shy_anime_girl', color: 'text-blue-400'   },
];

const PERSONALITY_BADGES = {
  chaotic_gamer:  { label: '🎮 Gamer',   bg: 'bg-red-500/20',    text: 'text-red-300'    },
  shy_anime_girl: { label: '🌸 Anime',   bg: 'bg-pink-500/20',   text: 'text-pink-300'   },
  sarcastic_coder:{ label: '💻 Coder',   bg: 'bg-purple-500/20', text: 'text-purple-300' },
  wholesome_mod:  { label: '💙 Mod',     bg: 'bg-blue-500/20',   text: 'text-blue-300'   },
  shitposter:     { label: '🗿 Chaos',   bg: 'bg-orange-500/20', text: 'text-orange-300' },
  lurker:         { label: '👀 Lurker',  bg: 'bg-slate-500/20',  text: 'text-slate-400'  },
};

const getPersonalityBadge = (p) => PERSONALITY_BADGES[p] || { label: '❔', bg: 'bg-slate-700', text: 'text-slate-400' };

// --- Helper Components ---
const GenderIcon = ({ gender }) => {
  if (gender === 'male') return <span className="text-blue-400 font-bold ml-1 select-none text-xs">♂</span>;
  if (gender === 'female') return <span className="text-pink-400 font-bold ml-1 select-none text-xs">♀</span>;
  if (gender === 'other') return <span className="text-purple-400 font-bold ml-1 select-none text-[10px]">⚧</span>;
  return null;
};

const TypingIndicator = () => (
  <div className="flex space-x-1 items-center px-1">
    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
  </div>
);

// --- Main Application Component ---
export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentView, setCurrentView] = useState('landing'); // 'landing', 'login', 'app'
  const [loginForm, setLoginForm] = useState({ name: '', gender: '', dob: '' });
  const [previewAvatar, setPreviewAvatar] = useState('');
  
  const [fakeUsers, setFakeUsers] = useState([]);
  const [onlineHumans, setOnlineHumans] = useState([]); // Real people online
  const [currentUser, setCurrentUser] = useState(null);
  const [activeRoom, setActiveRoom] = useState('general');
  const [messages, setMessages] = useState({});
  const [activeDms, setActiveDms] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});
  const [typingState, setTypingState] = useState({}); 
  
  const [inputText, setInputText] = useState('');
  const [showStickers, setShowStickers] = useState(false);
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMemberListOpen, setIsMemberListOpen] = useState(window.innerWidth > 1024); // Default open on large screens
  const [appLoading, setAppLoading] = useState(true);
  
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const lastMessageTimeRef = useRef(0);
  const chatContainerRef = useRef(null);
  const inputRef = useRef(null);
  
  const activeRoomRef = useRef(activeRoom);
  const isLoggedInRef = useRef(isLoggedIn);
  const fakeUsersRef = useRef(fakeUsers);
  const currentUserRef = useRef(currentUser);

  useEffect(() => { activeRoomRef.current = activeRoom; }, [activeRoom]);
  useEffect(() => { isLoggedInRef.current = isLoggedIn; }, [isLoggedIn]);
  useEffect(() => { fakeUsersRef.current = fakeUsers; }, [fakeUsers]);
  useEffect(() => { currentUserRef.current = currentUser; }, [currentUser]);

  // --- App Initialization ---
  useEffect(() => {
    const initializeBots = () => {
      const users = FALLBACK_USERS.map(u => ({
        id: u.id,
        name: `${u.firstName} ${u.lastName}`,
        username: u.username,
        gender: u.gender,
        personality: u.personality,
        color: u.color,
        avatar: getRandomAvatar(u.gender),
      }));
      setFakeUsers(users);

      // Initialize empty rooms; they will be filled by 'history_init' from the socket
      const emptyMessages = {};
      ROOMS.forEach(room => { emptyMessages[room.id] = []; });
      setMessages(emptyMessages);
      setAppLoading(false);
    };
    
    initializeBots();
  }, []);


  // --- Socket Initialization ---
  useEffect(() => {
    socketRef.current = io(SOCKET_URL, {
      transports: ['websocket', 'polling']
    });

    socketRef.current.on('connect', () => {
      console.log('✅ Connected to socket server:', socketRef.current.id);
    });

    socketRef.current.on('connect_error', (err) => {
      console.error('❌ Socket connection error:', err.message);
    });

    socketRef.current.on('update_human_list', (users) => {
      // Filter out myself from the "Online Humans" list
      setOnlineHumans(users.filter(u => u.id !== currentUserRef.current?.id));
    });

    socketRef.current.on('bot_typing', ({ room, userId, isTyping }) => {
      setTypingState(prev => {
        const currentTypers = prev[room] || [];
        if (isTyping) {
          if (currentTypers.includes(userId)) return prev;
          return { ...prev, [room]: [...currentTypers, userId] };
        } else {
          return { ...prev, [room]: currentTypers.filter(id => id !== userId) };
        }
      });
    });

    socketRef.current.on('history_init', (history) => {
      console.log('📜 History received from server');
      setMessages(prev => ({
        ...prev,
        ...history
      }));
    });

    socketRef.current.on('receive_message', ({ room, message }) => {
      console.log('📩 Message received from socket:', room, message.text);
      // Don't add if it's from me (already added locally)
      // We check against the current user's unique ID using a ref to avoid closure issues
      if (currentUserRef.current && message.userId === currentUserRef.current.id) {
        console.log('🚫 Skipping own message');
        return;
      }

      setMessages(prev => ({
        ...prev,
        [room]: [...(prev[room] || []), message]
      }));

      if (activeRoomRef.current !== room) {
        setUnreadCounts(prev => ({ ...prev, [room]: (prev[room] || 0) + 1 }));
      }
    });

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginForm.name.trim()) return;

    const uniqueId = `human_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const user = {
      id: uniqueId,
      name: loginForm.name,
      username: loginForm.name.replace(/\s+/g, '_').toLowerCase(),
      gender: loginForm.gender,
      dob: loginForm.dob,
      avatar: previewAvatar || getRandomAvatar(loginForm.gender),
      color: 'text-indigo-400'
    };
    
    setCurrentUser(user);
    setIsLoggedIn(true);
    setCurrentView('app');

    // Notify socket server with full profile info
    if (socketRef.current) {
      socketRef.current.emit('join', { 
        id: user.id, 
        name: user.name, 
        username: user.username, 
        avatar: user.avatar,
        gender: user.gender,
        color: user.color,
        room: activeRoom
      });
    }
  };


  useEffect(() => {
    setUnreadCounts(prev => ({ ...prev, [activeRoom]: 0 }));
  }, [activeRoom]);

  // --- User Message Handling ---
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !currentUser) return;

    // 1. Client-side Rate Limiting (Spam Check)
    const now = Date.now();
    if (now - lastMessageTimeRef.current < 800) {
      console.warn("🚫 Spam blocked locally");
      return;
    }
    lastMessageTimeRef.current = now;

    let sentText = inputText;

    // 2. Client-side Link Scrubbing
    if (/https?:\/\/|www\./i.test(sentText)) {
      sentText = sentText.replace(/(https?:\/\/\S+|www\.\S+)/gi, '[LINK REMOVED]');
    }

    // 3. Client-side Profanity (Basic for instant feedback)
    const commonBadWords = ['shit', 'fuck', 'ass', 'bitch', 'damn', 'hell']; 
    commonBadWords.forEach(word => {
      const reg = new RegExp(`\\b${word}\\b`, 'gi');
      sentText = sentText.replace(reg, '****');
    });

    const myMessage = {
      id: `msg_me_${Date.now()}`,
      userId: currentUser.id,
      user: currentUser,
      text: sentText,
      timestamp: Date.now()
    };

    setMessages(prev => ({
      ...prev,
      [activeRoom]: [...(prev[activeRoom] || []), myMessage]
    }));

    // Broadcast to server
    if (socketRef.current) {
      socketRef.current.emit('send_message', { room: activeRoom, message: myMessage });
    }

    setInputText('');
  };

  const sendSticker = (stickerUrl) => {
    if (!currentUser) return;

    // Sticker Rate Limiting
    const now = Date.now();
    if (now - lastMessageTimeRef.current < 800) return;
    lastMessageTimeRef.current = now;
    
    const myMessage = {
      id: `msg_me_${Date.now()}`,
      userId: currentUser.id,
      user: currentUser,
      text: '',
      imageUrl: stickerUrl,
      timestamp: Date.now()
    };

    setMessages(prev => ({
      ...prev,
      [activeRoom]: [...(prev[activeRoom] || []), myMessage]
    }));

    if (socketRef.current) {
      socketRef.current.emit('send_message', { room: activeRoom, message: myMessage });
    }
    setShowStickers(false);
    
    setTimeout(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages[activeRoom], typingState[activeRoom]]);

  const startDM = (user) => {
    if (user.id === currentUser?.id) return;
    
    let dmRoomId;
    if (user.id.toString().startsWith('human_')) {
      // Human DM: Sort IDs alphabetically to ensure both users end up in the same room ID
      const ids = [currentUser.id, user.id].sort();
      dmRoomId = `dm_${ids[0]}_${ids[1]}`;
    } else {
      // Bot DM
      dmRoomId = `dm_${user.id}`;
    }

    setActiveDms(prev => {
      if (!prev.find(u => u.id === user.id)) return [...prev, user];
      return prev;
    });
    setActiveRoom(dmRoomId);
    setIsSidebarOpen(false);
  };

  const appendMention = (username) => {
    setInputText(prev => {
      const pad = prev.endsWith(' ') || prev === '' ? '' : ' ';
      return prev + pad + `@${username} `;
    });
    if (inputRef.current) inputRef.current.focus();
  };

  const formatTime = (ts) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getActiveRoomInfo = () => {
    if (activeRoom.startsWith('dm_')) {
      const parts = activeRoom.split('_');
      if (parts.length === 3) {
        // Human DM (dm_id1_id2)
        const otherId = parts[1] === currentUser?.id ? parts[2] : parts[1];
        // Look in activeDms or onlineHumans for user info
        const humanUser = activeDms.find(u => u.id === otherId) || onlineHumans.find(u => u.id === otherId);
        return { type: 'dm', name: humanUser?.username || 'Human User', user: humanUser };
      } else {
        // Bot DM (dm_id)
        const botId = parseInt(parts[1]);
        const botUser = fakeUsers.find(u => u.id === botId);
        return { type: 'dm', name: botUser?.username || 'Unknown', user: botUser };
      }
    }
    const publicRoom = ROOMS.find(r => r.id === activeRoom);
    return { type: 'public', name: publicRoom?.name, desc: publicRoom?.desc };
  };

  const renderTextWithMentions = (text) => {
    if (!text) return null;
    const parts = text.split(/(@[\w_]+)/g);
    
    return parts.map((part, i) => {
      if (part.startsWith('@')) {
         const username = part.substring(1);
         const isMe = currentUser && username === currentUser.username;
         const isValidUser = isMe || fakeUsers.some(u => u.username === username);
         
         if (isValidUser) {
           return (
             <span 
                key={i} 
                onClick={() => !isMe ? appendMention(username) : null}
                className={`font-semibold px-1.5 py-0.5 rounded-md cursor-pointer transition-colors ${
                  isMe ? 'bg-indigo-500/40 text-indigo-200 hover:bg-indigo-500/60' 
                       : 'bg-slate-700 text-blue-300 hover:bg-slate-600'
                }`}
             >
               {part}
             </span>
           );
         }
      }
      return <span key={i}>{part}</span>;
    });
  };

  // --- RENDER: Landing / Login Screen ---
  if (currentView === 'landing') {
    return (
      <Routes>
        <Route path="/" element={<LandingPage onEnter={() => setCurrentView('login')} />} />
        <Route path="/about" element={<About />} />
        <Route path="/features" element={<Features />} />
        <Route path="/rooms" element={<RoomsDir />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/discord-alternative" element={<DiscordAlternative />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/sitemap" element={<Sitemap />} />
        
        <Route path="/free-chat-rooms" element={<GenericSEOPage title="Free Chat Rooms" keyword="free chat rooms online" />} />
        <Route path="/anonymous-chat" element={<GenericSEOPage title="Anonymous Chat Online" keyword="anonymous chat online" />} />
        <Route path="/anime-chat" element={<GenericSEOPage title="Anime Chat Rooms" keyword="anime chat room" />} />
        <Route path="/gaming-chat" element={<GenericSEOPage title="Gaming Chat Community" keyword="gaming chat community" />} />
        <Route path="/community-guidelines" element={<GenericSEOPage title="Community Guidelines" keyword="safe and friendly chat" />} />
        
        
        <Route path="/blog/best-free-chat-rooms-2026" element={<BestFreeChatRooms />} />
        <Route path="/blog/:slug" element={<GenericSEOPage title="Blog Post" keyword="chat community topics" />} />
      </Routes>
    );
  }

  if (!isLoggedIn || currentView === 'login') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden text-slate-200 font-sans">
        {/* Background Atmosphere */}
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] pointer-events-none"></div>
        
        <div className="w-full max-w-lg bg-slate-900/60 backdrop-blur-2xl border border-slate-800/50 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden z-10">
          
          {/* Header Section */}
          <div className="px-10 pt-10 pb-6 text-center">
            <div className="relative inline-block mb-6">
              <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse"></div>
              <div className="relative w-20 h-20 bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-700 rounded-3xl mx-auto flex items-center justify-center shadow-[0_10px_25px_rgba(79,70,229,0.4)] transform hover:scale-110 transition-transform duration-500 rotate-3 group">
                <Hash className="w-10 h-10 text-white group-hover:rotate-12 transition-transform" />
              </div>
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter mb-2">Zenkoo</h1>
            <p className="text-xs text-indigo-400 font-bold uppercase tracking-[0.3em] opacity-80">Late-Night Universe</p>
          </div>

          <form onSubmit={handleLogin} className="px-10 pb-10 space-y-8">
            
            {/* Security Notice */}
            <div className="bg-slate-950/60 border border-amber-500/20 rounded-2xl p-4 flex gap-4 items-center relative overflow-hidden transition-all hover:border-amber-500/40 shadow-inner">
              <div className="p-2.5 bg-amber-500/10 rounded-xl">
                <ShieldAlert className="w-5 h-5 text-amber-500" />
              </div>
              <div className="text-[11px] text-slate-400 leading-relaxed font-medium">
                <span className="text-amber-500 font-black uppercase tracking-widest block mb-0.5">Safety Protocol Active</span>
                Zenkoo is an anonymous space. <span className="text-white font-bold underline decoration-amber-500/50 underline-offset-2">Avoid real names</span> or identifying details.
              </div>
            </div>

            {/* Avatar Central Preview */}
            <div className="flex flex-col items-center justify-center py-2">
              <div className="relative group">
                {/* Glow ring */}
                <div className={`absolute -inset-4 rounded-full blur-xl opacity-20 transition-all duration-500 ${loginForm.gender === 'female' ? 'bg-pink-500 group-hover:opacity-40' : 'bg-indigo-500 group-hover:opacity-40'}`}></div>
                
                <div className={`relative w-32 h-32 rounded-full p-1 transition-all duration-500 shadow-2xl ${loginForm.gender ? (loginForm.gender === 'male' ? 'bg-gradient-to-tr from-blue-500 to-indigo-600' : 'bg-gradient-to-tr from-pink-500 to-purple-600') : 'bg-slate-700'}`}>
                  <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 border-2 border-slate-900/50">
                    {previewAvatar ? (
                      <img
                        src={previewAvatar}
                        alt="Avatar"
                        className="w-full h-full object-cover scale-[1.35] group-hover:scale-[1.45] transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-600">
                        <User className="w-12 h-12 opacity-20" />
                      </div>
                    )}
                  </div>

                  {/* Shuffle Button Overlay */}
                  {loginForm.gender && (
                    <button
                      type="button"
                      onClick={() => setPreviewAvatar(getRandomAvatar(loginForm.gender))}
                      className="absolute -right-2 top-0 bg-slate-800 hover:bg-indigo-600 text-white p-2.5 rounded-2xl shadow-xl border border-slate-700 hover:border-indigo-400 transition-all duration-300 transform hover:rotate-180 group/shuffle"
                      title="Shuffle Avatar"
                    >
                      <Circle className="w-4 h-4 group-hover/shuffle:hidden" />
                      <AtSign className="w-4 h-4 hidden group-hover/shuffle:block" />
                    </button>
                  )}

                  {/* Status Indicator */}
                  <div className="absolute bottom-1 right-3 w-7 h-7 bg-green-500 border-4 border-slate-900 rounded-full shadow-lg"></div>
                </div>

                <div className="mt-6 text-center">
                   <p className={`text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${loginForm.gender ? (loginForm.gender === 'male' ? 'text-blue-400' : 'text-pink-400') : 'text-slate-500'}`}>
                    {loginForm.gender ? `${loginForm.gender} alias initialized` : 'identity pending'}
                   </p>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              {/* Nickname Input */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Alias Handle</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-500 transition-colors">
                    <AtSign className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={20}
                    value={loginForm.name}
                    onChange={(e) => setLoginForm({...loginForm, name: e.target.value})}
                    placeholder="CyberNinja99"
                    className="w-full bg-slate-950/40 border border-slate-800 rounded-2xl pl-11 pr-4 py-4 text-white placeholder-slate-700 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium text-sm"
                  />
                </div>
              </div>

              {/* Grid: Gender & Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Gender Sync</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowGenderDropdown(!showGenderDropdown)}
                      className={`w-full bg-slate-950/40 border rounded-2xl px-4 py-4 text-left transition-all flex items-center justify-between group ${
                        loginForm.gender ? 'text-white border-slate-800' : 'text-slate-500 border-slate-800'
                      } focus:outline-none focus:ring-4 focus:ring-indigo-500/10`}
                    >
                      <span className="flex items-center gap-3 font-medium text-sm">
                        {loginForm.gender === 'male' && <div className="w-5 h-5 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 text-xs">♂</div>}
                        {loginForm.gender === 'female' && <div className="w-5 h-5 rounded-lg bg-pink-500/20 flex items-center justify-center text-pink-400 text-xs">♀</div>}
                        {loginForm.gender ? (loginForm.gender === 'male' ? 'Male' : 'Female') : 'Select...'}
                      </span>
                      <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showGenderDropdown ? 'rotate-180 text-indigo-400' : 'text-slate-600'}`} />
                    </button>

                    {showGenderDropdown && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setShowGenderDropdown(false)} />
                        <div className="absolute top-full left-0 right-0 mt-3 bg-slate-900 border border-slate-800 rounded-[2rem] shadow-[0_15px_40px_rgba(0,0,0,0.6)] overflow-hidden z-50 p-2 space-y-1 animate-fade-in-up">
                          <button
                            type="button"
                            onClick={() => {
                              setLoginForm({...loginForm, gender: 'male'});
                              setPreviewAvatar(getRandomAvatar('male'));
                              setShowGenderDropdown(false);
                            }}
                            className={`w-full px-4 py-3 text-left rounded-2xl flex items-center justify-between group transition-all ${loginForm.gender === 'male' ? 'bg-indigo-500/20' : 'hover:bg-slate-800'}`}
                          >
                            <span className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">♂</div>
                              <span className="text-slate-200 group-hover:text-white font-bold text-sm tracking-wide">MALE</span>
                            </span>
                            {loginForm.gender === 'male' && <div className="w-2 h-2 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.8)]" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setLoginForm({...loginForm, gender: 'female'});
                              setPreviewAvatar(getRandomAvatar('female'));
                              setShowGenderDropdown(false);
                            }}
                            className={`w-full px-4 py-3 text-left rounded-2xl flex items-center justify-between group transition-all ${loginForm.gender === 'female' ? 'bg-indigo-500/20' : 'hover:bg-slate-800'}`}
                          >
                            <span className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-xl bg-pink-500/20 flex items-center justify-center text-pink-400 font-bold">♀</div>
                              <span className="text-slate-200 group-hover:text-white font-bold text-sm tracking-wide">FEMALE</span>
                            </span>
                            {loginForm.gender === 'female' && <div className="w-2 h-2 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.8)]" />}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Birth Cycle</label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-500 transition-colors pointer-events-none">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <input
                      type="date"
                      value={loginForm.dob}
                      onChange={(e) => setLoginForm({...loginForm, dob: e.target.value})}
                      className="w-full bg-slate-950/40 border border-slate-800 rounded-2xl pl-11 pr-4 py-4 text-white focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all cursor-pointer font-medium text-sm [color-scheme:dark]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Section */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={!loginForm.name.trim() || !loginForm.gender || appLoading}
                className="w-full relative group overflow-hidden bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-800 hover:from-indigo-500 hover:via-indigo-600 hover:to-purple-700 text-white font-black py-5 px-6 rounded-2xl flex flex-col items-center justify-center transition-all disabled:opacity-10 disabled:grayscale disabled:cursor-not-allowed shadow-[0_10px_30px_rgba(79,70,229,0.3)] hover:shadow-[0_15px_40px_rgba(79,70,229,0.5)] active:scale-[0.98]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />
                <span className="relative z-10 text-xs tracking-[0.4em] uppercase">
                  {appLoading ? 'Syncing Network...' : 'Initiate Session'}
                </span>
              </button>
              
              <div className="mt-6 flex items-center justify-center gap-4 text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                <div className="flex items-center gap-1.5 hover:text-indigo-400 transition-colors cursor-default">
                  <Shield className="w-3 h-3" /> Anonymous
                </div>
                <div className="w-1 h-1 bg-slate-800 rounded-full" />
                <div className="flex items-center gap-1.5 hover:text-indigo-400 transition-colors cursor-default">
                  <Circle className="w-2 h-2 bg-green-500/50 rounded-full animate-pulse" /> Encrypted
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Footer Meta */}
        <p className="mt-8 text-slate-600 text-[10px] font-bold uppercase tracking-[0.5em] opacity-50">
          Zenkoo OS v2.0 // Node-Beta
        </p>
      </div>
    );
  }

  // --- RENDER: Main Chat Layout ---
  const activeRoomInfo = getActiveRoomInfo();
  const currentMessages = messages[activeRoom] || [];
  const currentTypers = typingState[activeRoom] || [];

  return (
    <div className="flex h-screen bg-slate-800 text-slate-100 font-sans overflow-hidden selection:bg-indigo-500/30">
      
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:relative z-30 h-full w-64 bg-slate-900 flex flex-col transition-transform duration-300 ease-in-out border-r border-slate-800
        ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="h-16 flex items-center px-4 border-b border-slate-800 shadow-sm shrink-0 bg-slate-950/50">
          <h1 className="text-xl font-bold flex items-center gap-2 text-white">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Hash className="w-5 h-5 text-white" />
            </div>
            Zenkoo
          </h1>
          <button className="ml-auto md:hidden text-slate-400 hover:text-white bg-slate-800 p-1 rounded-md" onClick={() => setIsSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-2 custom-scrollbar">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-2 flex justify-between">
            <span>Public Channels</span>
          </div>
          
          {ROOMS.map(room => (
            <button
              key={room.id}
              onClick={() => {
                setActiveRoom(room.id);
                setIsSidebarOpen(false);
                if (socketRef.current && currentUser) {
                  socketRef.current.emit('join_room', { room: room.id });
                }
              }}
              className={`w-full flex items-center justify-between px-2 py-2 mb-1 rounded-md transition-all text-left group
                ${activeRoom === room.id ? 'bg-indigo-500/10 text-indigo-400 font-semibold' : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'}
              `}
            >
              <div className="flex items-center gap-2 truncate">
                <Hash className="w-5 h-5 shrink-0 opacity-70" />
                <span className="truncate">{room.name}</span>
              </div>
              {unreadCounts[room.id] > 0 && activeRoom !== room.id && (
                <div className="w-2 h-2 bg-red-500 rounded-full mr-1 shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>
              )}
            </button>
          ))}

          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-6 mb-2 px-2 flex justify-between">
            <span>Direct Messages</span>
          </div>

          {activeDms.length === 0 && (
            <div className="px-4 text-xs text-slate-600 italic">No open messages. Click an avatar to chat.</div>
          )}

          {activeDms.map(dmUser => {
            const isHuman = dmUser.id.toString().startsWith('human_');
            let roomId;
            if (isHuman) {
              const ids = [currentUser.id, dmUser.id].sort();
              roomId = `dm_${ids[0]}_${ids[1]}`;
            } else {
              roomId = `dm_${dmUser.id}`;
            }
            
            const isUnread = unreadCounts[roomId] > 0 && activeRoom !== roomId;
            return (
              <button
                key={dmUser.id}
                onClick={() => {
                  setActiveRoom(roomId);
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2 py-2 mb-1 rounded-md transition-all text-left group
                  ${activeRoom === roomId ? 'bg-indigo-500/10 text-white font-medium' : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'}
                `}
              >
                <div className="flex items-center gap-2 truncate">
                  <div className="relative">
                    <img src={dmUser.avatar} alt="avatar" className="w-6 h-6 rounded-full bg-slate-800 shrink-0 object-cover" />
                    <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-500 border border-slate-900 rounded-full"></div>
                  </div>
                  <span className={`truncate ${isUnread ? 'text-white font-bold' : ''}`}>
                    {dmUser.username} {isHuman && <span className="text-[9px] bg-indigo-500/20 text-indigo-300 px-1 rounded ml-1">Human</span>}
                  </span>
                </div>
                {isUnread && (
                  <div className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.5)]">
                    {unreadCounts[roomId]}
                  </div>
                )}
              </button>
            )
          })}

          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-6 mb-2 px-2 flex justify-between">
            <span>Online Humans ({onlineHumans.length})</span>
          </div>

          {onlineHumans.length === 0 && (
            <div className="px-4 text-[10px] text-slate-600 italic">No other humans online.</div>
          )}

          {onlineHumans.map(human => (
            <button
              key={human.id}
              onClick={() => startDM(human)}
              className="w-full flex items-center gap-2 px-2 py-2 mb-1 rounded-md text-slate-400 hover:bg-slate-800/80 hover:text-slate-200 transition-all group"
            >
              <div className="relative">
                <img src={human.avatar} alt="avatar" className="w-6 h-6 rounded-full bg-slate-800 shrink-0 object-cover" />
                <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-500 border border-slate-900 rounded-full"></div>
              </div>
              <span className="truncate text-sm">{human.username}</span>
              <Circle className="w-1.5 h-1.5 fill-indigo-500 text-indigo-500 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
        </div>

        <div className="h-16 bg-slate-950 flex items-center px-4 shrink-0 gap-3 border-t border-slate-800 shadow-[0_-4px_10px_rgba(0,0,0,0.2)]">
          <div className="relative">
            <img src={currentUser.avatar} alt="Me" className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700" />
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-slate-950 rounded-full shadow-sm"></div>
          </div>
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-sm font-bold truncate text-white flex items-center">
              {currentUser.name}
              <GenderIcon gender={currentUser.gender} />
            </span>
            <span className="text-xs text-indigo-400 truncate">@{currentUser.username}</span>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col h-full bg-[#1e2330] min-w-0 relative">
        <header className="h-16 flex items-center px-4 border-b border-slate-700 bg-slate-800/80 backdrop-blur-md shrink-0 shadow-sm z-10 sticky top-0">
          <button className="mr-3 md:hidden text-slate-400 hover:text-white" onClick={() => setIsSidebarOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
          
          {activeRoomInfo.type === 'public' ? (
            <Hash className="w-6 h-6 text-slate-400 mr-2" />
          ) : (
            <AtSign className="w-6 h-6 text-slate-400 mr-2" />
          )}

          <div>
            <h2 className="text-lg font-bold text-white leading-tight flex items-center gap-2">
              {activeRoomInfo.name}
              {activeRoomInfo.type === 'dm' && <GenderIcon gender={activeRoomInfo.user?.gender} />}
            </h2>
            <p className="text-xs text-slate-400 hidden sm:block">
              {activeRoomInfo.type === 'public' ? activeRoomInfo.desc : 'Direct Message Conversation'}
            </p>
          </div>
          
          {activeRoomInfo.type === 'public' && (
            <div className="ml-auto flex items-center gap-4 text-slate-400">
              <div className="flex items-center gap-2 hidden sm:flex bg-slate-900/80 px-3 py-1 rounded-full border border-slate-700/50 shadow-inner">
                <Circle className="w-2 h-2 fill-green-500 text-green-500" />
                <span className="text-xs font-medium">{fakeUsers.length + onlineHumans.length + 1} Online</span>
              </div>
              <Users 
                className={`w-5 h-5 cursor-pointer transition-colors ${isMemberListOpen ? 'text-indigo-400' : 'hover:text-white'}`} 
                onClick={() => setIsMemberListOpen(!isMemberListOpen)}
              />
            </div>
          )}
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar scroll-smooth" ref={chatContainerRef}>
          <div className="mt-8 mb-10 text-center">
            {activeRoomInfo.type === 'public' ? (
              <>
                <div className="w-20 h-20 bg-indigo-500/20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(79,70,229,0.2)]">
                  <Hash className="w-10 h-10 text-indigo-400" />
                </div>
                <h1 className="text-3xl font-extrabold text-white mb-2">Welcome to #{activeRoomInfo.name}!</h1>
                <p className="text-slate-400">This is the start of the #{activeRoomInfo.name} channel.</p>
              </>
            ) : (
              <>
                <img src={activeRoomInfo.user?.avatar} alt="Avatar" className="w-24 h-24 bg-slate-900 rounded-full mx-auto mb-4 object-cover border-4 border-slate-800 shadow-xl" />
                <h1 className="text-3xl font-extrabold text-white mb-2 flex items-center justify-center gap-2">
                  {activeRoomInfo.user?.name}
                  <GenderIcon gender={activeRoomInfo.user?.gender} />
                </h1>
                <p className="text-slate-400">This is the beginning of your direct message history with @{activeRoomInfo.user?.username}.</p>
              </>
            )}
            <div className="w-full max-w-md mx-auto h-px bg-gradient-to-r from-transparent via-slate-600 to-transparent mt-8"></div>
          </div>

          {currentMessages.map((msg, index) => {
            if (msg.type === 'system') {
              return (
                <div key={msg.id} className="flex flex-col items-center justify-center my-6 py-2 px-4 animate-fade-in text-center">
                  <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-700/50 rounded-full px-5 py-1.5 shadow-sm">
                    <span className="text-[11px] font-bold text-indigo-400 tracking-wider">
                      {msg.text}
                    </span>
                  </div>
                </div>
              );
            }

            const prevMsg = currentMessages[index - 1];
            const isConsecutive = !msg.imageUrl && prevMsg && !prevMsg.imageUrl &&
                                  prevMsg.userId === msg.userId && 
                                  prevMsg.type !== 'system' &&
                                  (msg.timestamp - prevMsg.timestamp) < 60000;

            const amIMentioned = msg.text && msg.text.includes(`@${currentUser.username}`);
            const rowHighlightClass = amIMentioned ? 'bg-indigo-500/10 border-l-4 border-indigo-500' : 'hover:bg-slate-700/20 border-l-4 border-transparent';

            if (isConsecutive) {
              return (
                <div key={msg.id} className={`group flex pl-[4rem] pr-4 py-0.5 -mt-4 transition-colors ${rowHighlightClass}`}>
                  <div className="hidden group-hover:block w-11 absolute left-2 text-[10px] text-slate-500 text-right pt-1 select-none">
                    {formatTime(msg.timestamp)}
                  </div>
                  <div className="text-slate-200 break-words leading-relaxed">
                    {renderTextWithMentions(msg.text)}
                  </div>
                </div>
              );
            }

            const displayUser = msg.user.id === currentUser?.id ? currentUser 
              : fakeUsers.find(u => u.id === msg.user.id) 
              || onlineHumans.find(u => u.id === msg.user.id) 
              || msg.user;

            return (
              <div key={msg.id} className={`group flex gap-3 pr-4 py-1.5 rounded-r relative animate-fade-in-up transition-colors ${rowHighlightClass}`}>
                <div className="relative group/avatar mt-0.5 ml-1 shrink-0 cursor-pointer" onClick={() => startDM(displayUser)} title={`Message @${displayUser.username}`}>
                  <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-700 shadow-sm overflow-hidden flex items-center justify-center">
                    <img 
                      src={displayUser.avatar} 
                      alt={displayUser.username} 
                      className="w-full h-full object-cover scale-[1.35] hover:opacity-80 transition-opacity"
                      loading="lazy"
                    />
                  </div>
                  {displayUser.id !== currentUser?.id && (
                    <div className="absolute top-11 left-0 z-20 hidden group-hover/avatar:flex bg-slate-900 text-xs text-white px-2 py-1 rounded whitespace-nowrap shadow-xl border border-slate-700 items-center gap-1">
                      <MessageSquare className="w-3 h-3" /> Message
                    </div>
                  )}
                </div>

                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-baseline gap-2 mb-0.5">
                    <span 
                      onClick={() => appendMention(displayUser.username)}
                      className={`font-semibold cursor-pointer hover:underline flex items-center ${displayUser.id === currentUser?.id ? 'text-indigo-400' : displayUser.color}`}
                      title={`Mention @${displayUser.username}`}
                    >
                      {displayUser.name}
                      <GenderIcon gender={displayUser.gender} />
                    </span>
                    <span className="text-[10px] font-medium text-slate-500 select-none">
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>
                  <div className="text-slate-200 break-words leading-relaxed text-[15px] flex flex-col">
                    {msg.text && <div>{renderTextWithMentions(msg.text)}</div>}
                    {msg.imageUrl && (
                      <div className="mt-2 mb-1 rounded-lg overflow-hidden border border-slate-600 shadow-md inline-block max-w-xs sm:max-w-sm bg-slate-900 relative">
                        <img 
                          src={msg.imageUrl} 
                          alt="Attachment" 
                          className="w-full h-auto object-cover max-h-80"
                          loading="lazy"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {/* Typing Indicator */}
          {currentTypers.length > 0 && (
            <div className="flex gap-3 pr-4 py-1.5 rounded-r animate-fade-in-up">
              <div className="w-12 h-12 ml-1 shrink-0 flex items-center justify-center"></div>
              <div className="flex items-center gap-2 text-xs text-slate-400 italic bg-slate-800/50 px-4 py-2 rounded-2xl w-max">
                <TypingIndicator />
                {currentTypers.map(id => {
                  const u = fakeUsers.find(user => user.id === id) || onlineHumans.find(user => user.id === id);
                  return u ? `${u.name}` : 'Someone';
                }).join(', ')} {currentTypers.length > 1 ? 'are' : 'is'} typing...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} className="pb-8" />
        </div>

        <div className="p-4 bg-slate-800 shrink-0 z-30 border-t border-slate-700 shadow-[0_-10px_30px_rgba(0,0,0,0.1)] relative">
          
          {showStickers && (
            <div className="absolute bottom-full left-4 mb-2 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-4 w-80 sm:w-96 max-h-[22rem] overflow-y-auto custom-scrollbar z-50 animate-fade-in-up">
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Stickers</span>
                <button type="button" onClick={() => setShowStickers(false)} className="text-slate-500 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-4">
                {STICKERS.map((s, i) => (
                  <button 
                    key={i}
                    type="button"
                    onClick={() => sendSticker(s)}
                    className="p-2 hover:bg-slate-800 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 overflow-hidden flex items-center justify-center h-20"
                  >
                    <img src={s} alt="Sticker" className="w-full h-full object-contain drop-shadow-md transition-transform scale-[1.4] hover:scale-[1.6]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSendMessage} className="relative flex items-center gap-2">
            
            <button 
              type="button" 
              onClick={() => setShowStickers(!showStickers)}
              className={`p-3 rounded-xl transition-colors border ${showStickers ? 'bg-indigo-500 text-white border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.4)]' : 'bg-slate-700 hover:bg-slate-600 text-slate-400 hover:text-white border-slate-600'}`}
            >
              <Sticker className="w-5 h-5" />
            </button>

            <div className="relative flex-1">
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Message ${activeRoomInfo.type === 'public' ? '#' : '@'}${activeRoomInfo.name}`}
                className="w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-xl pl-4 pr-12 py-3.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 placeholder-slate-500 shadow-inner"
                autoComplete="off"
              />
              <button 
                type="submit" 
                disabled={!inputText.trim()}
                className="absolute right-2 top-2 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-slate-400 transition-all"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </form>
          <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[10px] text-slate-500 font-medium">
            <Shield className="w-3 h-3" />
            <span>AI Processing Active. Talk to anyone!</span>
          </div>
        </div>
      </main>

      {/* Member List Right Sidebar */}
      {isMemberListOpen && activeRoomInfo.type === 'public' && (
        <aside className="w-60 bg-slate-900 flex flex-col shrink-0 border-l border-slate-800 hidden lg:flex overflow-hidden">
          <div className="h-16 flex items-center px-4 border-b border-slate-800 shrink-0">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Online — {fakeUsers.length + onlineHumans.filter(h => h.room === activeRoom).length + 1}
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar py-3 px-1">

            {/* Me */}
            <div className="flex items-center gap-2.5 px-3 py-1.5 mb-2 rounded-lg hover:bg-slate-800/50 transition-colors cursor-default">
              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-full bg-slate-800 overflow-hidden flex items-center justify-center">
                  <img src={currentUser.avatar} alt="me" className="w-full h-full object-cover scale-[1.35]" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-slate-900 rounded-full" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white truncate flex items-center gap-1">
                  {currentUser.name} <span className="text-[9px] bg-indigo-500/30 text-indigo-300 px-1 py-0.5 rounded font-bold">YOU</span>
                </div>
                <div className="text-[10px] text-slate-500 truncate">@{currentUser.username}</div>
              </div>
            </div>

            {/* All Users in Room */}
            {[...onlineHumans.filter(h => h.room === activeRoom), ...fakeUsers].sort((a, b) => a.name.localeCompare(b.name)).map(user => (
              <div
                key={user.id}
                onClick={() => startDM(user)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg hover:bg-slate-800/60 transition-colors cursor-pointer group"
              >
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-full bg-slate-800 overflow-hidden flex items-center justify-center">
                    <img src={user.avatar} alt={user.username} className="w-full h-full object-cover scale-[1.35]" />
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-slate-900 rounded-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-sm font-medium text-slate-200 group-hover:text-white truncate flex items-center ${user.color || ''}`}>
                    {user.name}
                    <GenderIcon gender={user.gender} />
                  </div>
                  <div className="text-[10px] text-indigo-400 truncate">@{user.username}</div>
                </div>
              </div>
            ))}
          </div>
        </aside>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #334155; border-radius: 10px; }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb { background-color: #475569; }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in-up { animation: fadeInUp 0.15s ease-out forwards; }
      `}} />
    </div>
  );
}
