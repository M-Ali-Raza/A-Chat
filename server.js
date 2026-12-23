const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

const MAX_NAME = 20;
const MAX_MESSAGE = 500;
const MIN_SEND_GAP_MS = 200;

app.use(express.static(path.join(__dirname, 'public')));

const users = new Map(); // socket.id -> name

const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const nameTaken = name =>
    [...users.values()].some(u => u.toLowerCase() === name.toLowerCase());
const broadcastUsers = () => io.emit('user-list', [...users.values()]);

io.on('connection', socket => {
    let lastSent = 0;

    socket.on('join', (rawName, ack) => {
        const reply = typeof ack === 'function' ? ack : () => {};
        const name = clean(rawName, MAX_NAME);

        if (users.has(socket.id)) return reply({ ok: true, name: users.get(socket.id) });
        if (!name) return reply({ ok: false, error: 'Enter a name to join.' });
        if (nameTaken(name)) return reply({ ok: false, error: 'That name is already taken.' });

        users.set(socket.id, name);
        socket.broadcast.emit('user-joined', name);
        broadcastUsers();
        reply({ ok: true, name });
    });

    socket.on('send', rawMessage => {
        const name = users.get(socket.id);
        const message = clean(rawMessage, MAX_MESSAGE);
        const now = Date.now();
        if (!name || !message || now - lastSent < MIN_SEND_GAP_MS) return;
        lastSent = now;
        socket.broadcast.emit('receive', { name, message, time: now });
    });

    socket.on('disconnect', () => {
        const name = users.get(socket.id);
        if (!name) return; // never joined, nothing to announce
        users.delete(socket.id);
        socket.broadcast.emit('left', name);
        broadcastUsers();
    });
});

server.listen(PORT, () => {
    console.log(`Server started at http://localhost:${PORT}`);
});