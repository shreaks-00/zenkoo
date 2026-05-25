import sys
import io
import time
import random
import requests
import json
import re
import os
from flask import Flask, request
from flask_socketio import SocketIO, emit
from flask_cors import CORS
from better_profanity import profanity

# Add root directory to sys.path to allow importing from bot_backend
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from bot_backend.bot_logic import (
    ROOMS, BOTS, bot_consecutive_counts, 
    bot_speak, bot_chatter_loop, bot_consecutive_counts
)

# Initialize keyless free profanity filter
profanity.load_censor_words()

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except:
        pass

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')

# Track user message timestamps for spam/rate limit moderation
user_message_timestamps = {}

message_history = {room: [] for room in ROOMS}
online_users = {}

def get_public_user_list():
    return list(online_users.values())

# ---------------------------------------------------------------------------
# Socket Handlers
# ---------------------------------------------------------------------------
@app.route('/')
def index():
    return "Zenkoo Socket Server is running."

@socketio.on('connect')
def handle_connect():
    emit('history_init', message_history)

@socketio.on('join')
def handle_join(data):
    online_users[request.sid] = data
    username = data.get('username', 'Someone')
    room = data.get('room', 'general')
    
    # Broadcast system message
    sys_msg = {
        'id': f"sys_{int(time.time())}",
        'userId': 'system',
        'type': 'system',
        'text': f"✨ @{username} has entered the Zenkoo Universe",
        'timestamp': int(time.time() * 1000)
    }
    if room in message_history:
        message_history[room].append(sys_msg)
    
    emit('receive_message', {'room': room, 'message': sys_msg}, broadcast=True)
    emit('update_human_list', get_public_user_list(), broadcast=True)
    emit('history_init', message_history)

@socketio.on('join_room')
def handle_join_room(data):
    if request.sid in online_users:
        online_users[request.sid]['room'] = data.get('room')
        emit('update_human_list', get_public_user_list(), broadcast=True)

@socketio.on('disconnect')
def handle_disconnect():
    if request.sid in online_users:
        user = online_users[request.sid]
        username = user.get('username', 'Someone')
        room = user.get('room', 'general')
        
        # Broadcast system message
        sys_msg = {
            'id': f"sys_{int(time.time())}",
            'userId': 'system',
            'type': 'system',
            'text': f"💫 @{username} has faded from the Universe",
            'timestamp': int(time.time() * 1000)
        }
        if room in message_history:
            message_history[room].append(sys_msg)
        
        emit('receive_message', {'room': room, 'message': sys_msg}, broadcast=True)
        del online_users[request.sid]
        emit('update_human_list', get_public_user_list(), broadcast=True)

@socketio.on('send_message')
def handle_send_message(data):
    room = data.get('room')
    message = data.get('message')
    
    user_id = message.get('userId') or (message.get('user', {}).get('id') if 'user' in message else None)
    text = message.get('text', '')

    # --- 1. SPAM / RAPID MESSAGE LIMITER ---
    if user_id and not str(user_id).startswith('bot_'):
        current_time = time.time()
        last_time = user_message_timestamps.get(user_id, 0)
        if current_time - last_time < 0.8: # Block if faster than 800ms
            print(f"🚫 SPAM BLOCKED from {message.get('user', {}).get('username', user_id)}")
            return
        user_message_timestamps[user_id] = current_time

    # --- 2. LINK / URL BLOCKER ---
    if re.search(r'http[s]?://|www\.', text, re.IGNORECASE):
        text = re.sub(r'(http[s]?://\S+|www\.\S+)', '[LINK REMOVED]', text, flags=re.IGNORECASE)
        message['text'] = text

    # --- 3. BAD WORDS / PROFANITY FILTER ---
    if text:
        censored = profanity.censor(text)
        if censored != text:
            print(f"🔞 PROFANITY CENSORED: {text} -> {censored}")
            text = censored
        message['text'] = text

    print(f"📩 Final moderated message to broadcast: {text}")

    if room in message_history:
        message_history[room].append(message)
    emit('receive_message', {'room': room, 'message': message}, broadcast=True, include_self=False)

    if not room.startswith('dm_'):
        # --- Check for @mentions first ---
        mentions = re.findall(r'@([\w_]+)', text)
        for m_username in mentions:
            target_bot = next((b for b in BOTS if b['username'] == m_username), None)
            if target_bot:
                # 95% chance to respond to a direct mention
                if random.random() < 0.95:
                    socketio.start_background_task(
                        bot_speak, socketio, message_history, target_bot, room,
                        {'author': message['user']['username'], 'text': text}
                    )
                return

        # --- 70% chance to ignore, 30% to respond ---
        if random.random() < 0.30:
            eligible = [b for b in BOTS if bot_consecutive_counts.get(b['id'], 0) < 3]
            if eligible:
                responder = random.choice(eligible)
                # Of those who respond: 30% do emoji only
                emoji_only = random.random() < 0.30
                socketio.start_background_task(
                    bot_speak, socketio, message_history, responder, room,
                    {'author': message['user']['username'], 'text': text},
                    emoji_only
                )

    elif room.startswith('dm_'):
        parts = room.split('_')
        if len(parts) == 2:
            bot_id = int(parts[1])
            target_bot = next((b for b in BOTS if b['id'] == bot_id), None)
            if target_bot:
                socketio.start_background_task(
                    bot_speak, socketio, message_history, target_bot, room,
                    {'author': message['user']['username'], 'text': text}
                )

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    socketio.start_background_task(bot_chatter_loop, socketio, message_history)
    socketio.run(app, host='0.0.0.0', port=port, debug=False, allow_unsafe_werkzeug=True)
