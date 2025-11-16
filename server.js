// server.js
const express = require('express');
const app = express();
const http = require('http');
const server = http.createServer(app);
const { Server } = require("socket.io");
// Attach Socket.IO to the HTTP server
const io = new Server(server);
const path = require('path');

app.use(express.static('public'));

// --- Express Routing ---
// Serve the index.html file when the user visits the root URL
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// --- Socket.IO Chat Logic ---
const users = {}; // Stores connected users by socket.id

io.on('connection', socket => {
    console.log('A user connected:', socket.id);

    // 1. New User Joined
    socket.on('new-user', name => {
        users[socket.id] = name;
        console.log(`${name} joined.`);
        // Notify all OTHER clients
        socket.broadcast.emit('user-connected', name);
    });

    // 2. Receiving a Chat Message
    socket.on('send-chat-message', message => {
        console.log(`Message from ${users[socket.id]}: ${message}`);
        // Send the message to all OTHER clients
        socket.broadcast.emit('chat-message', {
            message: message,
            name: users[socket.id]
        });
    });

    // 3. User Disconnected
    socket.on('disconnect', () => {
        const name = users[socket.id];
        if (name) {
            console.log(`${name} disconnected.`);
            // Notify all OTHER clients
            socket.broadcast.emit('user-disconnected', name);
            delete users[socket.id];
        } else {
            console.log('An unknown user disconnected.');
        }
    });
});

// --- Server Start ---
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});