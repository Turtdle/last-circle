const { WebSocket } = require("ws");
const assert = require("node:assert/strict");
const url = process.argv[2] || "ws://127.0.0.1:8080/arena";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function wait(check, label, ms = 12000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (check()) return;
    await sleep(40);
  }
  throw Error("Timed out waiting for " + label);
}
const sockets = [];
async function client(code, token) {
  const c = { ws: new WebSocket(url) };
  sockets.push(c.ws);
  c.ws.on("message", (raw) => {
    const m = JSON.parse(raw);
    if(m.type==='state' && m.rows){
      m.players=m.rows.map(row=>({id:row[0],x:row[1],bot:!!row[5],guns:row[9].map(w=>w?{mag:w[1]}:null)}));
    }
    c[m.type] = m;
  });
  c.ws.on("error", (e) => console.error(e.message));
  c.ws.on("open", () =>
    c.ws.send(JSON.stringify({ type: "join", code, token, protocol: 2 })),
  );
  await wait(() => c.state, "initial state");
  return c;
}
(async () => {
  const a = await client(),
    b = await client(a.welcome.code);
  await wait(() => a.state.humans === 2, "second human");
  assert.equal(a.state.players.filter((x) => x.bot).length, 19);
  assert.deepEqual(a.welcome.obstacles, b.welcome.obstacles);
  const p = b.state.players.find((x) => x.id === b.welcome.id);
  a.ws.send(JSON.stringify({ type: "start" }));
  await wait(() => b.state.phase === "playing", "match start");
  b.ws.send(
    JSON.stringify({
      type: "input",
      seq: 7,
      x: 1,
      y: 0,
      angle: 0,
      fire: true,
      actions: [],
    }),
  );
  await wait(
    () =>
      a.state.players.some(
        (x) => x.id === p.id && x.x !== p.x && x.guns[0].mag < p.guns[0].mag,
      ),
    "remote movement and fire",
  );
  await wait(()=>b.state.inputSeq===7 && b.state.inputAge>=0, "server input acknowledgement");
  b.ws.close();
  await sleep(200);
  const c = await client(a.welcome.code, b.welcome.token);
  assert.equal(c.welcome.id, p.id);
  assert.equal(c.state.humans, 2);
  const d = await client(a.welcome.code);
  assert.equal(d.state.humans, 3);
  assert.equal(d.state.players.filter((x) => x.bot).length, 18);
  console.log(
    "Passed lobby, common map, 2 humans + 19 bots, shared movement and shooting, reconnect, mid-match bot replacement",
  );
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => {
    for (const s of sockets) s.terminate();
  });
