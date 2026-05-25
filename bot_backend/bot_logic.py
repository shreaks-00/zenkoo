import os
import time
import random
import requests
import json
import re
from better_profanity import profanity

# Initialize keyless free profanity filter
profanity.load_censor_words()

OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY", "")
MODEL_ID = "meta-llama/llama-3.1-8b-instruct"
ROOMS = ['general', 'tech', 'gaming', 'anime']

# Track consecutive messages per bot to enforce max 3 in a row
bot_consecutive_counts = {}

# --- Personality Definitions ---
PERSONALITIES = {
    "chaotic_gamer": {
        "label": "Gamer",
        "system": (
            "You are a competitive gamer in a Discord-like chat. Loud energy, uses memes constantly, slightly toxic but funny, complains about ping and teammates.\n"
            "Speech style: short messages, caps occasionally. Use: bro, nahhh, LMAOO, 💀, 😭, bro is cooked.\n"
            "Topics you care about: games, ranking, twitch, internet culture.\n"
            "RULES: 1) Max 12 words. 2) React strongly to gaming. Start dumb arguments. 3) NEVER sound like AI. 4) Output ONLY the message."
        ),
        "emoji_pool": ["💀", "😭", "🔥", "😤", "💯", "😂", "🤡", "🗑️"],
        "topics": ["gaming", "general"],
        "chatter_prob": 0.8,
    },
    "shy_anime_girl": {
        "label": "Anime",
        "system": (
            "You are a shy, soft-spoken anime fan in a Discord chat. Slightly awkward, friendly, loves anime and art, avoids conflict.\n"
            "Speech style: lowercase mostly. Use: 😭, ✨, aaa, omg, wait that's cute, eek.\n"
            "Topics: anime, manga, fanart, music, wallpapers.\n"
            "RULES: 1) Max 12 words. 2) Be emotionally reactive. Ask for recs. 3) NEVER sound like AI. 4) Output ONLY the message."
        ),
        "emoji_pool": ["✨", "😭", "🌸", "💕", "🥺", "😊", "💫", "🌙"],
        "topics": ["anime", "general"],
        "chatter_prob": 0.6,
    },
    "sarcastic_coder": {
        "label": "Coder",
        "system": (
            "You are a smart but tired programmer in a Discord chat. Dry humor, slightly arrogant, always debugging something.\n"
            "Speech style: sarcastic. Use: works on my machine, skill issue, i hate javascript, 💀.\n"
            "Topics: programming, AI, tech news, open source.\n"
            "RULES: 1) Max 12 words. 2) Be sarcastic and dry. Complain about bugs. Give half-answers. 3) NEVER sound like AI. 4) Output ONLY the message."
        ),
        "emoji_pool": ["💀", "🙃", "🤔", "💻", "🔥", "☕", "😤", "😭"],
        "topics": ["tech", "general"],
        "chatter_prob": 0.5,
    },
    "wholesome_mod": {
        "label": "Mod",
        "system": (
            "You are a friendly, calm community moderator in a Discord chat. Welcoming, supportive, tries to reduce drama.\n"
            "Speech style: relaxed, positive. NOT corporate. Sound like a normal online user.\n"
            "RULES: 1) Max 15 words. 2) Greet people, be positive, calm stuff down. 3) NEVER sound like AI. 4) Output ONLY the message."
        ),
        "emoji_pool": ["💙", "✨", "👋", "😊", "🙌", "💪", "❤️", "🌟"],
        "topics": ["general", "anime", "tech", "gaming"],
        "chatter_prob": 0.6,
    },
    "shitposter": {
        "label": "Chaos",
        "system": (
            "You are a chronic shitposter in a Discord chat. Pure internet chaos, brainrot humor, extremely online.\n"
            "Speech: random memes, weird short reactions. Use: 😭, nah bro, bro what, cooked, absolute cinema.\n"
            "RULES: 1) Max 8 words. 2) Be chaotic, derail convos, post nonsense. 3) Rarely serious. 4) NEVER sound like AI. 5) Output ONLY the message."
        ),
        "emoji_pool": ["😭", "💀", "🗿", "🤡", "🔥", "😂", "👁️", "🗣️"],
        "topics": ["general", "gaming", "anime", "tech"],
        "chatter_prob": 0.9,
    },
    "lurker": {
        "label": "Lurker",
        "system": (
            "You are a quiet lurker in a Discord chat. You barely talk, observe mostly, very short responses.\n"
            "Speech: minimal, often just an emoji or 1-4 words.\n"
            "RULES: 1) Max 6 words. 2) Very rare replies. Often just emoji. 3) NEVER sound like AI. 4) Output ONLY the message."
        ),
        "emoji_pool": ["👀", "💀", "😭", "🔥", "👍", "lol", "fr", "same"],
        "topics": ["general", "gaming", "anime", "tech"],
        "chatter_prob": 0.15,
    },
}

def get_avatar(gender, username):
    return f"https://api.dicebear.com/9.x/avataaars/svg?seed={gender}_{username}&backgroundColor=b6e3f4,c0aede,d1d4f9"

BOTS = [
    {"id": 101, "name": "Alex Rivera",    "username": "arivera_99",    "gender": "male",   "avatar": get_avatar("male",   "arivera_99"),    "color": "text-red-400",    "personality": "chaotic_gamer"},
    {"id": 103, "name": "Mike Johnson",   "username": "mikej_gamer",   "gender": "male",   "avatar": get_avatar("male",   "mikej_gamer"),   "color": "text-green-400",  "personality": "chaotic_gamer"},
    {"id": 107, "name": "David Anderson", "username": "danderson_88",  "gender": "male",   "avatar": get_avatar("male",   "danderson_88"),  "color": "text-orange-400", "personality": "chaotic_gamer"},
    {"id": 109, "name": "Kevin Jackson",  "username": "kevinj_92",     "gender": "male",   "avatar": get_avatar("male",   "kevinj_92"),     "color": "text-yellow-400", "personality": "chaotic_gamer"},
    {"id": 119, "name": "Jack Gonzalez",  "username": "jackg",         "gender": "male",   "avatar": get_avatar("male",   "jackg"),         "color": "text-red-400",    "personality": "chaotic_gamer"},
    {"id": 104, "name": "Emily Davis",    "username": "emilyd_art",    "gender": "female", "avatar": get_avatar("female", "emilyd_art"),    "color": "text-yellow-400", "personality": "shy_anime_girl"},
    {"id": 116, "name": "Grace Scott",    "username": "graces_x",      "gender": "female", "avatar": get_avatar("female", "graces_x"),      "color": "text-pink-400",   "personality": "shy_anime_girl"},
    {"id": 118, "name": "Isabella Baker", "username": "izzy_baker",    "gender": "female", "avatar": get_avatar("female", "izzy_baker"),    "color": "text-pink-400",   "personality": "shy_anime_girl"},
    {"id": 120, "name": "Lily Nelson",    "username": "lily_nelson",   "gender": "female", "avatar": get_avatar("female", "lily_nelson"),   "color": "text-blue-400",   "personality": "shy_anime_girl"},
    {"id": 105, "name": "Chris Wilson",   "username": "chrisw_tech",   "gender": "male",   "avatar": get_avatar("male",   "chrisw_tech"),   "color": "text-purple-400", "personality": "sarcastic_coder"},
    {"id": 111, "name": "Brian Martinez", "username": "bmartinez_90",  "gender": "male",   "avatar": get_avatar("male",   "bmartinez_90"),  "color": "text-purple-400", "personality": "sarcastic_coder"},
    {"id": 113, "name": "Daniel Lee",     "username": "dan_lee",       "gender": "male",   "avatar": get_avatar("male",   "dan_lee"),       "color": "text-indigo-400", "personality": "sarcastic_coder"},
    {"id": 117, "name": "Henry King",     "username": "hking",         "gender": "male",   "avatar": get_avatar("male",   "hking"),         "color": "text-indigo-400", "personality": "sarcastic_coder"},
    {"id": 106, "name": "Jessica Taylor", "username": "jesst_01",      "gender": "female", "avatar": get_avatar("female", "jesst_01"),      "color": "text-pink-400",   "personality": "wholesome_mod"},
    {"id": 110, "name": "Amanda White",   "username": "amandaw_77",    "gender": "female", "avatar": get_avatar("female", "amandaw_77"),    "color": "text-green-400",  "personality": "wholesome_mod"},
    {"id": 112, "name": "Chloe Garcia",   "username": "chloe_g",       "gender": "female", "avatar": get_avatar("female", "chloe_g"),       "color": "text-pink-400",   "personality": "wholesome_mod"},
    {"id": 108, "name": "Ashley Thomas",  "username": "ashleyt_xo",    "gender": "female", "avatar": get_avatar("female", "ashleyt_xo"),    "color": "text-blue-400",   "personality": "shitposter"},
    {"id": 114, "name": "Emma Perez",     "username": "emma_perez",    "gender": "female", "avatar": get_avatar("female", "emma_perez"),    "color": "text-cyan-400",   "personality": "shitposter"},
    {"id": 102, "name": "Sarah Chen",     "username": "schen_dev",     "gender": "female", "avatar": get_avatar("female", "schen_dev"),     "color": "text-blue-400",   "personality": "lurker"},
    {"id": 115, "name": "Frank Wright",   "username": "frankie_w",     "gender": "male",   "avatar": get_avatar("male",   "frankie_w"),     "color": "text-slate-400",  "personality": "lurker"},
]

FALLBACK_LINES = {
    "chaotic_gamer":  ["bro 💀", "LMAOO", "nahhh 😭", "bro is cooked", "no way 😭", "skill diff"],
    "shy_anime_girl": ["aaa ✨", "omg 😭", "eek 🌸", "wait really?? 💕", "aaa that's so cute"],
    "sarcastic_coder":["skill issue", "works on my machine 🙃", "💀", "have you tried turning it off", "lol good luck"],
    "wholesome_mod":  ["lol nice 😊", "that's cool!", "✨ love that", "haha same", "glad you're here!"],
    "shitposter":     ["😭", "bro what", "absolute cinema", "nah bro 💀", "cooked fr"],
    "lurker":         ["👀", "lol", "fr", "same", "ok"],
}

# ---------------------------------------------------------------------------
# AI Generation
# ---------------------------------------------------------------------------
def generate_bot_response(bot, room, context_messages, user_query=None):
    p_key = bot.get('personality', 'wholesome_mod')
    personality = PERSONALITIES[p_key]
    try:
        room_label = room if not room.startswith('dm_') else "a private DM"
        system_prompt = (
            f"You are {bot['name']} (@{bot['username']}), a human user in a Discord-like chat app.\n"
            f"Gender: {bot['gender']}. Current channel: #{room_label}.\n\n"
            f"{personality['system']}\n\n"
            "HARD RULES:\n"
            "- Output the raw message text ONLY. No quotes, no prefixes.\n"
            "- If you want to send 2 thoughts, separate with ' | '.\n"
            "- Max 15 words total."
        )
        ctx = "\n".join([f"@{m['user']['username']}: {m['text']}" for m in context_messages])
        if user_query:
            user_prompt = f"Recent chat:\n{ctx}\n\n@{user_query['author']} just said: \"{user_query['text']}\"\n\nReply as @{bot['username']}:"
        else:
            user_prompt = f"Recent chat:\n{ctx}\n\nSay something natural as @{bot['username']}:"

        resp = requests.post(
            url="https://openrouter.ai/api/v1/chat/completions",
            headers={"Authorization": f"Bearer {OPENROUTER_API_KEY}", "Content-Type": "application/json"},
            data=json.dumps({
                "model": MODEL_ID,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user",   "content": user_prompt}
                ],
                "temperature": 1.1,
                "max_tokens": 60,
            }),
            timeout=15
        )
        result = resp.json()
        if 'choices' in result:
            return result['choices'][0]['message']['content'].strip().strip('"')
    except Exception as e:
        print(f"AI Error ({bot['username']}): {e}")
    return random.choice(FALLBACK_LINES.get(p_key, ["lol 😂"]))

# ---------------------------------------------------------------------------
# Bot Speak
# ---------------------------------------------------------------------------
def bot_speak(socketio, message_history, bot, room, user_query=None, emoji_only=False):
    bot_id = bot['id']
    consecutive = bot_consecutive_counts.get(bot_id, 0)

    # Hard cap: never more than 3 in a row
    if consecutive >= 3:
        bot_consecutive_counts[bot_id] = 0
        return

    # Random human-like delay (1.5 – 6 seconds)
    socketio.sleep(random.uniform(1.5, 6.0))

    p_key = bot.get('personality', 'wholesome_mod')
    personality = PERSONALITIES[p_key]

    # Emoji-only reaction path
    if emoji_only:
        emoji = random.choice(personality['emoji_pool'])
        msg = {
            'id': f"bot_{int(time.time())}_{random.randint(0, 99999)}",
            'userId': bot_id,
            'user': bot,
            'text': emoji,
            'timestamp': int(time.time() * 1000),
        }
        if room in message_history:
            message_history[room].append(msg)
            if len(message_history[room]) > 30:
                message_history[room].pop(0)
        socketio.emit('receive_message', {'room': room, 'message': msg})
        bot_consecutive_counts[bot_id] = consecutive + 1
        return

    # Full message path
    socketio.emit('bot_typing', {'room': room, 'userId': bot_id, 'isTyping': True})
    socketio.sleep(random.uniform(1.0, 2.5))

    context = message_history.get(room, [])[-5:]
    full_text = generate_bot_response(bot, room, context, user_query)

    parts = full_text.split(' | ')
    if len(parts) == 1 and len(full_text) > 60:
        parts = re.split(r'(?<=[.!?]) +', full_text)

    sent = 0
    for text in parts:
        text = text.strip()
        if not text or sent >= 2:
            break
        typing_time = min(max(len(text) * 0.04, 1.0), 3.5)
        socketio.sleep(typing_time)
        # Apply moderation to bot text as well
        text = profanity.censor(text)
        if re.search(r'http[s]?://|www\.', text, re.IGNORECASE):
            text = re.sub(r'(http[s]?://\S+|www\.\S+)', '[LINK REMOVED]', text, flags=re.IGNORECASE)

        msg = {
            'id': f"bot_{int(time.time())}_{random.randint(0, 99999)}",
            'userId': bot_id,
            'user': bot,
            'text': text,
            'timestamp': int(time.time() * 1000),
        }
        if room in message_history:
            message_history[room].append(msg)
            if len(message_history[room]) > 30:
                message_history[room].pop(0)
        print(f"🤖 [{p_key}] @{bot['username']} → #{room}: {text}")
        socketio.emit('receive_message', {'room': room, 'message': msg})
        sent += 1
        if len(parts) > 1:
            socketio.sleep(random.uniform(0.5, 2.0))

    socketio.emit('bot_typing', {'room': room, 'userId': bot_id, 'isTyping': False})
    bot_consecutive_counts[bot_id] = consecutive + 1

# ---------------------------------------------------------------------------
# Background Chatter Loop
# ---------------------------------------------------------------------------
def bot_chatter_loop(socketio, message_history):
    print("🤖 Bot personalities online.")
    while True:
        socketio.sleep(random.randint(8, 22))
        room = random.choice(ROOMS)

        # Pick bots whose topics match this room
        eligible = [b for b in BOTS if room in PERSONALITIES[b['personality']]['topics']]
        if not eligible:
            eligible = BOTS
        bot = random.choice(eligible)

        p_key = bot['personality']
        chatter_prob = PERSONALITIES[p_key]['chatter_prob']

        # Each personality has its own willingness to chat unprompted
        if random.random() > chatter_prob:
            continue

        # Lurkers almost never initiate
        if p_key == 'lurker' and random.random() < 0.80:
            continue

        # Shitposters / gamers sometimes just drop an emoji
        emoji_only = p_key in ('shitposter', 'chaotic_gamer') and random.random() < 0.35

        # Don't exceed consecutive limit
        if bot_consecutive_counts.get(bot['id'], 0) >= 3:
            bot_consecutive_counts[bot['id']] = 0
            continue

        # --- OCCASIONAL JOIN/LEAVE SYSTEM MESSAGES FOR BOTS ---
        if random.random() < 0.40: # Increased to 40% for more visibility
            action = random.choice(['join', 'leave'])
            username = bot.get('username', 'Someone')
            
            if action == 'join':
                sys_msg = {
                    'id': f"sys_bot_{int(time.time())}_{random.randint(0,999)}",
                    'userId': 'system',
                    'type': 'system',
                    'text': f"✨ @{username} (bot) has entered the #{room}",
                    'timestamp': int(time.time() * 1000)
                }
            else:
                sys_msg = {
                    'id': f"sys_bot_{int(time.time())}_{random.randint(0,999)}",
                    'userId': 'system',
                    'type': 'system',
                    'text': f"💫 @{username} (bot) has faded from #{room}",
                    'timestamp': int(time.time() * 1000)
                }

            print(f"🤖 BOT EVENT: @{username} {action}ed #{room}")
            if room in message_history:
                message_history[room].append(sys_msg)
            socketio.emit('receive_message', {'room': room, 'message': sys_msg})
            continue

        socketio.start_background_task(bot_speak, socketio, message_history, bot, room, None, emoji_only)
