# Last Circle

A small battle royale that runs in the browser. Up to 21 players drop onto the same island, loot, and try to outlast
the closing circle. Bots fill every empty spot, so it works solo or with friends.

- **Solo**: runs entirely in the page.
- **With friends**: "Play with friends" opens a room and gives you an invite link. Anyone who joins takes over a bot.
  If someone drops out, a bot takes their place, and they can reconnect to it.

## Run it

```
npm install
npm start
```

Open http://localhost:8080. Set `PORT` to change the port and `HOST=127.0.0.1` to listen on this machine only.

`npm test` (with the server running) plays through a match with several clients: lobby, shared map, movement,
shooting, reconnecting, and bots taking over mid-match. To test another server, pass its address:
`node check-match.js wss://example.com/arena`.

## How it works

- `index.html` is the whole client: canvas rendering, input, sound, and the solo game.
- `server.js` serves that page and runs the rooms over WebSockets. The server owns the simulation; browsers only send
  inputs.
- `arena.js` is the game simulation, and `island.js` builds the map.

One Node process holds every room in memory, so a restart ends matches in progress. It allows up to 12 rooms and 96
connections, and limits how fast a client can send messages. Put it behind an HTTPS reverse proxy that supports
WebSockets to host it.

To host the page somewhere else, set `window.MATCH_ENDPOINT` to the server's `wss://…/arena` address before the game's
script runs.
