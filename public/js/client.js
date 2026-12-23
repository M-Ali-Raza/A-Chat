const socket = io();

const joinScreen = document.getElementById('join');
const joinForm = document.getElementById('join-form');
const joinName = document.getElementById('join-name');
const joinError = document.getElementById('join-error');
const app = document.getElementById('app');
const messages = document.getElementById('messages');
const userList = document.getElementById('user-list');
const userCount = document.getElementById('user-count');
const form = document.getElementById('send-container');
const messageInput = document.getElementById('messageInp');
const muteBtn = document.getElementById('mute');
const tabChat = document.getElementById('tab-chat');
const tabUsers = document.getElementById('tab-users');

let myName = null;
let muted = false;
const ping = new Audio('juntos.mp3');

// Mobile tabs
function setView(view) {
    app.dataset.view = view;
    tabChat.setAttribute('aria-pressed', view === 'chat');
    tabUsers.setAttribute('aria-pressed', view === 'users');
}
tabChat.addEventListener('click', () => setView('chat'));
tabUsers.addEventListener('click', () => setView('users'));

// Sound toggle
muteBtn.addEventListener('click', () => {
    muted = !muted;
    muteBtn.textContent = muted ? 'Sound off' : 'Sound on';
    muteBtn.setAttribute('aria-pressed', muted);
});

function playPing() {
    if (muted) return;
    ping.currentTime = 0;
    ping.play().catch(() => {}); // browsers may block autoplay
}

// Rendering
function scrollToBottom() {
    messages.scrollTop = messages.scrollHeight;
}

function formatTime(time) {
    return new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function addSystem(text) {
    const el = document.createElement('div');
    el.className = 'message system';
    el.textContent = text;
    messages.append(el);
    scrollToBottom();
}

function addMessage({ name, message, time }, mine) {
    const el = document.createElement('div');
    el.className = 'message ' + (mine ? 'mine' : 'theirs');

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = (mine ? 'You' : name) + ' · ' + formatTime(time);

    const body = document.createElement('p');
    body.textContent = message; // textContent keeps user input safe from HTML injection

    el.append(meta, body);
    messages.append(el);
    scrollToBottom();
}

// Joining (also re-runs after a reconnect so the user is not silently dropped)
function join(name) {
    socket.emit('join', name, res => {
        if (res && res.ok) {
            myName = res.name;
            joinScreen.hidden = true;
            app.hidden = false;
            messageInput.focus();
        } else {
            myName = null;
            joinScreen.hidden = false;
            app.hidden = true;
            joinError.textContent = (res && res.error) || 'Could not join. Try again.';
            joinName.focus();
        }
    });
}

joinForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = joinName.value.trim();
    if (!name) {
        joinError.textContent = 'Enter a name to join.';
        joinName.focus();
        return;
    }
    joinError.textContent = '';
    join(name);
});

socket.on('connect', () => {
    if (myName) {
        join(myName);
    }
});

// Server events
socket.on('user-list', names => {
    userList.replaceChildren();
    names.forEach(n => {
        const li = document.createElement('li');
        li.textContent = n === myName ? n + ' (you)' : n;
        userList.append(li);
    });
    userCount.textContent = names.length;
});

socket.on('user-joined', name => addSystem(name + ' joined the chat'));
socket.on('left', name => addSystem(name + ' left the chat'));

socket.on('receive', data => {
    addMessage(data, false);
    playPing();
});

// Sending
form.addEventListener('submit', e => {
    e.preventDefault();
    const message = messageInput.value.trim();
    if (!message) return;
    addMessage({ name: myName, message, time: Date.now() }, true);
    socket.emit('send', message);
    messageInput.value = '';
    messageInput.focus();
});