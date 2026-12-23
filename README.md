# A-Chat

A realtime multi-user chat room built with **Node.js, Express and Socket.IO**. Pick a name, join the room, and talk with everyone online.

**Live demo:** TODO add link (free hosts may take about a minute to wake up)

<!-- TODO: add a screenshot or GIF, e.g. docs/demo.gif -->

## Features

- Join screen with server-side name validation: required, up to 20 characters, no duplicate names (case-insensitive)
- Live user list and "joined" / "left" notices
- Messages with timestamps; your messages on the right, others on the left
- Server protections: messages capped at 500 characters, empty messages dropped, messages from sockets that have not joined are ignored, small per-connection rate limit
- Automatic re-join with the same name after a dropped connection
- Optional sound on incoming messages with an on/off toggle
- Accessible message log (`role="log"`), labelled input, visible focus styles
- Responsive: sidebar plus chat on desktop, Chat and Users tabs on phones
- User text is inserted with `textContent`, so it cannot inject HTML

## Tech

Node.js 18+, Express 4, Socket.IO 4, vanilla JavaScript on the client.

## Run it

```bash
git clone TODO-your-repo-url
cd a-chat
npm install
npm start          # http://localhost:3000
npm run dev        # restarts on changes (needs nodemon: npm i -D nodemon)
```

Open the page in two browser tabs with different names to test it. Put an optional `juntos.mp3` (or any short sound) in `public/` for the message ping; the app works without it.

## How it works

| Event | Direction | Purpose |
| --- | --- | --- |
| `join` (name, ack) | client to server | register a name; the ack says `{ ok, name }` or `{ ok: false, error }` |
| `send` (text) | client to server | send a message |
| `receive` ({ name, message, time }) | server to others | deliver a message |
| `user-joined` / `left` (name) | server to others | notices |
| `user-list` (names) | server to all | refresh the online list |

State lives in memory on the server (`Map` of socket id to name).

## Project structure

```
server.js              Express + Socket.IO server and validation
public/index.html      join screen and chat UI
public/js/client.js    socket handling and rendering
public/css/style.css   responsive layout
```

## Deploy

Works on any Node host. On Render, use build command `npm install` and start command `npm start`. The server reads `PORT` from the environment.

## Limitations and next steps

- State is in memory: restarting the server clears users, and it cannot run on several instances without a shared adapter (Socket.IO Redis adapter)
- No message history, rooms, private messages or real authentication; anyone can claim a free name
- Next steps: persist messages in a database, add rooms, add accounts, add tests for the socket events

## What I learned

- Never trusting client input on the server, even in a small app
- Acknowledgement callbacks for request-and-response style flows over sockets
- Handling reconnection so users are not silently dropped

## License

MIT (see `LICENSE`). Optional sound files keep their own license.
