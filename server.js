const http = require("node:http");
const { randomBytes } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { join: joinPath } = require("node:path");
const { WebSocketServer, WebSocket } = require("ws");
const createArena = require("./arena");

const rooms = new Map();
const token = (bytes) => randomBytes(bytes).toString("hex");
const page = readFileSync(joinPath(__dirname, "index.html"));
const server = http.createServer((req, res) => {
  const path = req.url.split("?")[0];
  if (path === "/" || path === "/index.html") {
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-cache",
    });
    return res.end(page);
  }
  res.writeHead(path === "/health" ? 200 : 404, {
    "Content-Type": "text/plain",
  });
  res.end(path === "/health" ? "ready" : "Not found");
});
const wss = new WebSocketServer({
  server,
  path: "/arena",
  maxPayload: 2048,
  perMessageDeflate: false,
});
const send = (ws, msg) => {
  if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
};
function controls() {
  return {
    x: 0,
    y: 0,
    angle: 0,
    fire: false,
    tap: false,
    actions: new Set(),
    updated: Date.now(),
  };
}
function newRoom() {
  const code = token(5);
  const room = {
    code,
    arena: createArena(),
    phase: "lobby",
    members: new Map(),
    inputs: new Map(),
    host: null,
    frames: 0,
  };
  rooms.set(code, room);
  return room;
}
function welcome(room, member) {
  const { obstacles, decor, zones } = room.arena.game;
  send(member.ws, {
    type: "welcome",
    code: room.code,
    id: member.id,
    token: member.token,
    obstacles,
    decor,
    zones,
  });
}
function join(ws, msg) {
  if (rooms.size >= 12 && !msg.code)
    return ws.close(1013, "Room limit reached");
  const room = msg.code ? rooms.get(msg.code) : newRoom();
  if (!room) return ws.close(1008, "Room expired. Create a new room.");
  let member = typeof msg.token === "string" && room.members.get(msg.token);
  if (!member) {
    if (room.phase === "over") return ws.close(1008, "This match has ended.");
    const slot = room.arena.actors.find((a) => a.bot && a.alive);
    if (!slot) return ws.close(1008, "No open spots in this match.");
    member = { id: slot.id, token: token(24) };
    room.members.set(member.token, member);
    room.arena.claim(member.id);
    if (room.host === null) room.host = member.id;
  }
  if (member.ws && member.ws !== ws) member.ws.close(1000, "Session moved");
  member.ws = ws;
  ws.room = room;
  ws.member = member;
  ws.compactState = msg.protocol === 2;
  room.inputs.set(member.id, controls());
  welcome(room, member);
  broadcast(room);
}
function restart(room) {
  room.arena = createArena();
  room.phase = "lobby";
  for (const m of room.members.values()) {
    room.arena.claim(m.id);
    room.inputs.set(m.id, controls());
    welcome(room, m);
  }
}
function broadcast(room) {
  const { game, actors } = room.arena;
  const players = actors.map(
    ({
      id,
      x,
      y,
      hp,
      max,
      bot,
      alive,
      angle,
      color,
      guns,
      slot,
      hit,
      flash,
      kills,
    }) => ({
      id,
      x: Math.round(x),
      y: Math.round(y),
      hp: Math.ceil(hp),
      max,
      bot,
      alive,
      angle: +angle.toFixed(3),
      color,
      guns: guns.map((w) =>
        w ? { id: w.id, mag: w.mag, reload: w.reload } : null,
      ),
      slot,
      hit,
      flash,
      kills,
    }),
  );
  // Compact actor rows share a fixed schema with protocol 2 browsers.
  const rows = players.map(p => [
    p.id, p.x, p.y, p.hp, p.max, +p.bot, +p.alive, p.angle, p.color,
    p.guns.map(w => w ? [w.id,w.mag, Math.round(w.reload * 1000) / 1000] : null),
    p.slot, +p.hit.toFixed(2), +p.flash.toFixed(2), p.kills
  ]);
  const loot = game.loot.filter((l) => !l.taken);
  const lootSignature = [game.loot.length, loot.length, game.lootRevision || 0].join(":");
  const state = {
    type: "state",
    phase: room.phase,
    host: room.host,
    humans: room.members.size,
    time: game.time,
    stage: game.phase,
    zone: game.zone,
    players,
    broken: game.obstacles.flatMap((o, i) => (o.x < 0 ? [i] : [])),
    bullets: game.bullets.map(({ x, y, px, py, r, color }) => ({
      x,
      y,
      px,
      py,
      r,
      color,
    })),
  };
  for (const m of room.members.values()) {
    if (!m.ws || m.ws.bufferedAmount > 65536) continue;
    const p = actors[m.id];
    const changed = m.lootSignature !== lootSignature;
    send(m.ws, {
      ...state,
      players: m.ws.compactState ? undefined : players,
      rows: m.ws.compactState ? rows : undefined,
      inputSeq: room.inputs.get(m.id)?.seq,
      inputAge: game.time - (room.inputs.get(m.id)?.since ?? game.time),
      loot: changed ? loot : undefined,
      ammo: p.ammo,
      med: p.med,
    });
    m.lootSignature = lootSignature;
  }
}
wss.on("connection", (ws) => {
  let requests = 0,
    windowStart = Date.now();
  ws.isAlive = true;
  ws.on("pong", () => (ws.isAlive = true));
  ws.on("error", () => {});
  if (wss.clients.size > 96) return ws.close(1013, "Server busy");
  const timeout = setTimeout(() => {
    if (!ws.member) ws.close(1008, "Join timed out");
  }, 6000);
  ws.on("message", (raw) => {
    if (Date.now() - windowStart >= 1000) {
      requests = 0;
      windowStart = Date.now();
    }
    if (++requests > 100) return ws.close(1008, "Too many messages");
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return ws.close(1008, "Invalid message");
    }
    if (!msg || typeof msg !== "object") return;
    if (!ws.member) {
      if (msg.type === "join") join(ws, msg);
      return;
    }
    const room = ws.room,
      m = ws.member;
    if (m.ws !== ws) return;
    if (msg.type === "start" && room.host === m.id && room.phase === "lobby")
      room.phase = "playing";
    if (msg.type === "rematch" && room.host === m.id && room.phase === "over") {
      for (const member of room.members.values()) member.lootSignature = null;
      restart(room);
    }
    if (msg.type !== "input" || room.phase !== "playing") return;
    if (![msg.x, msg.y, msg.angle].every(Number.isFinite)) return;
    const input = room.inputs.get(m.id);
    if (Number.isSafeInteger(msg.seq) && msg.seq > (input.seq || 0)) {
      input.seq = msg.seq;
      input.since = room.arena.game.time;
    }
    input.x = Math.max(-1, Math.min(1, msg.x));
    input.y = Math.max(-1, Math.min(1, msg.y));
    input.angle = msg.angle;
    input.tap ||= msg.fire === true && !input.fire;
    input.fire = msg.fire === true;
    input.updated = Date.now();
    if (Array.isArray(msg.actions))
      for (const action of msg.actions.slice(0, 5)) {
        if (["one", "two", "loot", "heal", "reload"].includes(action))
          input.actions.add(action);
      }
  });
  ws.on("close", () => {
    clearTimeout(timeout);
    if (ws.member?.ws !== ws) return;
    ws.member.ws = null;
    ws.member.disconnected = Date.now();
    ws.member.lootSignature = null;
    ws.room.inputs.set(ws.member.id, controls());
  });
});
setInterval(() => {
  for (const room of rooms.values()) {
    for (const m of room.members.values()) {
      if (!m.ws && Date.now() - m.disconnected > 12000) {
        room.members.delete(m.token);
        room.inputs.delete(m.id);
        room.arena.release(m.id);
        if (room.host === m.id)
          room.host = room.members.values().next().value?.id ?? null;
      }
    }
    if (!room.members.size) {
      rooms.delete(room.code);
      continue;
    }
    if (room.phase === "playing") {
      for (const input of room.inputs.values())
        if (Date.now() - input.updated > 600) {
          input.x = 0;
          input.y = 0;
          input.fire = false;
        }
      room.arena.tick(1 / 30, room.inputs);
      const alive = room.arena.actors.filter((a) => a.alive);
      if (alive.length <= 1 || alive.every((a) => a.bot)) room.phase = "over";
    }
    if (++room.frames % (room.phase === "playing" ? 2 : 10) === 0)
      broadcast(room);
  }
}, 1000 / 30);
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, 20000);
server.listen(process.env.PORT || 8080, process.env.HOST || "0.0.0.0");
