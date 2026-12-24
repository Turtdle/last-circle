const island = require("./island")();
const W = island.size,
  H = island.size,
  TAU = Math.PI * 2;
const AMMO = {
  light: { label: "LIGHT · 9MM", color: "#f2bc55", reserve: 105, drop: 45 },
  medium: { label: "MEDIUM · 5.56", color: "#7ec975", reserve: 0, drop: 45 },
  heavy: { label: "HEAVY · 7.62", color: "#78a9d8", reserve: 0, drop: 40 },
  shotgun: { label: "SHOTGUN · 12G", color: "#dc7772", reserve: 0, drop: 18 },
};
const GUNS = {
  M9: {
    singlePress: true,
    ammo: "light",
    mag: 15,
    rate: 0.24,
    damage: 20,
    speed: 850,
    spread: 0.035,
    range: 800,
    reload: 1.15,
    kind: "pistol",
    rarity: 1,
  },
  G18C: {
    ammo: "light",
    mag: 17,
    rate: 0.08,
    damage: 10,
    speed: 780,
    spread: 0.12,
    range: 570,
    reload: 1.3,
    kind: "smg",
    rarity: 0.8,
  },
  MP5: {
    ammo: "light",
    mag: 30,
    rate: 0.095,
    damage: 12,
    speed: 850,
    spread: 0.075,
    range: 710,
    reload: 1.55,
    kind: "smg",
    rarity: 1,
  },
  "MAC-10": {
    ammo: "light",
    mag: 32,
    rate: 0.062,
    damage: 9,
    speed: 770,
    spread: 0.17,
    range: 510,
    reload: 1.7,
    kind: "smg",
    rarity: 0.8,
  },
  UMP9: {
    ammo: "light",
    mag: 30,
    rate: 0.12,
    damage: 16,
    speed: 900,
    spread: 0.065,
    range: 780,
    reload: 1.65,
    kind: "smg",
    rarity: 0.8,
  },
  Vector: {
    ammo: "light",
    mag: 33,
    rate: 0.052,
    damage: 9,
    speed: 850,
    spread: 0.105,
    range: 640,
    reload: 1.8,
    kind: "smg",
    rarity: 0.35,
  },
  M416: {
    ammo: "medium",
    mag: 30,
    rate: 0.095,
    damage: 17,
    speed: 1080,
    spread: 0.05,
    range: 1050,
    reload: 1.85,
    kind: "rifle",
    rarity: 1,
  },
  FAMAS: {
    ammo: "medium",
    mag: 25,
    rate: 0.17,
    damage: 22,
    speed: 1100,
    spread: 0.065,
    range: 1030,
    reload: 1.8,
    kind: "rifle",
    rarity: 0.8,
  },
  "Mk 12 SPR": {
    singlePress: true,
    ammo: "medium",
    mag: 20,
    rate: 0.23,
    damage: 31,
    speed: 1250,
    spread: 0.025,
    range: 1380,
    reload: 1.9,
    kind: "dmr",
    rarity: 0.5,
  },
  "Scout Elite": {
    singlePress: true,
    ammo: "medium",
    mag: 5,
    rate: 1.05,
    damage: 73,
    speed: 1450,
    spread: 0.009,
    range: 1650,
    reload: 2.1,
    kind: "sniper",
    rarity: 0.25,
  },
  M249: {
    ammo: "medium",
    mag: 100,
    rate: 0.078,
    damage: 16,
    speed: 1050,
    spread: 0.09,
    range: 1080,
    reload: 3.5,
    kind: "lmg",
    rarity: 0.13,
  },
  "AK-47": {
    ammo: "heavy",
    mag: 30,
    rate: 0.11,
    damage: 22,
    speed: 1050,
    spread: 0.08,
    range: 990,
    reload: 1.85,
    kind: "rifle",
    rarity: 1,
  },
  Groza: {
    ammo: "heavy",
    mag: 30,
    rate: 0.09,
    damage: 21,
    speed: 1000,
    spread: 0.1,
    range: 900,
    reload: 1.9,
    kind: "rifle",
    rarity: 0.55,
  },
  "SCAR-H": {
    ammo: "heavy",
    mag: 20,
    rate: 0.14,
    damage: 26,
    speed: 1130,
    spread: 0.045,
    range: 1150,
    reload: 2.0,
    kind: "rifle",
    rarity: 0.45,
  },
  "SVD-63": {
    singlePress: true,
    ammo: "heavy",
    mag: 10,
    rate: 0.31,
    damage: 40,
    speed: 1290,
    spread: 0.022,
    range: 1420,
    reload: 2.1,
    kind: "dmr",
    rarity: 0.3,
  },
  "Mosin-Nagant": {
    singlePress: true,
    ammo: "heavy",
    mag: 5,
    rate: 1.12,
    damage: 78,
    speed: 1470,
    spread: 0.009,
    range: 1680,
    reload: 2.3,
    kind: "sniper",
    rarity: 0.28,
  },
  "DP-28": {
    ammo: "heavy",
    mag: 60,
    rate: 0.105,
    damage: 19,
    speed: 1000,
    spread: 0.095,
    range: 990,
    reload: 3.0,
    kind: "lmg",
    rarity: 0.22,
  },
  M870: {
    singlePress: true,
    ammo: "shotgun",
    mag: 5,
    rate: 0.82,
    damage: 12,
    pellets: 9,
    speed: 810,
    spread: 0.29,
    range: 445,
    reload: 2.1,
    kind: "shotgun",
    rarity: 1,
  },
  MP220: {
    singlePress: true,
    ammo: "shotgun",
    mag: 2,
    rate: 0.55,
    damage: 13,
    pellets: 9,
    speed: 790,
    spread: 0.31,
    range: 410,
    reload: 2.0,
    kind: "shotgun",
    rarity: 0.65,
  },
  "SPAS-12": {
    singlePress: true,
    ammo: "shotgun",
    mag: 9,
    rate: 0.62,
    damage: 10,
    pellets: 9,
    speed: 820,
    spread: 0.25,
    range: 510,
    reload: 2.55,
    kind: "shotgun",
    rarity: 0.65,
  },
  "Saiga-12": {
    singlePress: true,
    ammo: "shotgun",
    mag: 10,
    rate: 0.24,
    damage: 10,
    pellets: 8,
    speed: 800,
    spread: 0.3,
    range: 460,
    reload: 2.45,
    kind: "shotgun",
    rarity: 0.3,
  },
  "USAS-12": {
    ammo: "shotgun",
    mag: 20,
    rate: 0.16,
    damage: 8,
    pellets: 8,
    speed: 780,
    spread: 0.31,
    range: 435,
    reload: 3.1,
    kind: "shotgun",
    rarity: 0.12,
  },
};
const rand = (a, b) => a + Math.random() * (b - a),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  pick = (a) => a[Math.floor(Math.random() * a.length)];

module.exports = function createArena() {
  let game;
  function gun(id) {
    return { id, mag: GUNS[id].mag, ready: 0, reload: 0 };
  }
  function person(x, y, bot = false, i = 0) {
    return {
      x,
      y,
      r: 18,
      hp: bot ? rand(58, 82) : 100,
      max: bot ? 80 : 100,
      bot,
      alive: true,
      angle: rand(0, TAU),
      color: bot
        ? pick(["#d47d58", "#deac65", "#99a5c1", "#ab8eb0", "#8caf83"])
        : "#f3d476",
      guns: bot
        ? [gun(pick(["M9", "MP5", "AK-47", "M416", "M870"]))]
        : [gun("M9"), null],
      slot: 0,
      ammo: bot
        ? { light: 999, medium: 999, heavy: 999, shotgun: 999 }
        : { light: 105, medium: 0, heavy: 0, shotgun: 0 },
      med: bot ? 0 : 2,
      aiTime: 0,
      strafe: Math.random() < 0.5 ? -1 : 1,
      target: null,
      flash: 0,
      hit: 0,
      walk: 0,
      kills: 0,
      reloadCall: 0,
    };
  }
  function obstructed(x, y, r = 22) {
    return !!island.nearby(x,y,r+4) || game.obstacles.some(
      (o) => Math.hypot(x - o.x, y - o.y) < r + o.r + 9,
    );
  }
  function randomSpot(avoid = 0) {
    let p,
      n = 0;
    do {
      p = { x: rand(130, W - 130), y: rand(130, H - 130) };
    } while (
      (obstructed(p.x, p.y, 24) ||
        Math.hypot(p.x - W / 2, p.y - H / 2) < avoid) &&
      ++n < 150
    );
    return p;
  }
  function weightedGun() {
    const a = Object.entries(GUNS),
      total = a.reduce((s, [, v]) => s + v.rarity, 0);
    let v = Math.random() * total;
    for (const [id, g] of a) {
      v -= g.rarity;
      if (v <= 0) return id;
    }
    return "M9";
  }
  function addLoot(x, y, type, id, amount) {
    game.loot.push({
      x,
      y,
      type,
      id,
      amount,
      spin: rand(0, TAU),
      taken: false,
    });
  }

  function populate() {
    game = {
      state: "playing",
      time: 0,
      phase: 0,
      obstacles: [],
      loot: [],
      bots: [],
      bullets: [],
      particles: [],
      decor: [],
      player: null,
      zone: {...island.zones[0]},
      zones: island.zones,
    };
    for (let i = 0; i < 470; i++) {
      const x = rand(80, W - 80),
        y = rand(80, H - 80),
        r = rand(16, 38);
      if (island.nearby(x,y,r+50) || Math.hypot(x - 2600, y - 2640) < 110) continue;
      game.obstacles.push({
        x,
        y,
        r,
        type: i % 5 === 0 ? "rock" : i % 7 === 0 ? "crate" : "tree",
        hp: i % 7 === 0 ? 60 : 999,
      });
    }
    for (let i = 0; i < 1450; i++)
      game.decor.push({
        x: rand(0, W),
        y: rand(0, H),
        r: rand(2, 7),
        type: Math.random() < 0.18 ? "flower" : "grass",
        v: Math.random(),
      });
    const spawn = { x: 2600 + rand(-20,20), y: 2640 + rand(-16,16) };
    game.player = person(spawn.x, spawn.y);
    for (let i = 0; i < 20; i++) {
      let p = randomSpot(390);
      let b = person(p.x, p.y, true, i);
      game.bots.push(b);
    }
    for (let i = 0; i < 155; i++) {
      const p = randomSpot();
      const q = Math.random();
      if (q < 0.55) {
        const id = weightedGun();
        addLoot(p.x, p.y, "gun", id);
      } else if (q < 0.9) {
        const id = pick(Object.keys(AMMO));
        addLoot(p.x, p.y, "ammo", id, AMMO[id].drop);
      } else addLoot(p.x, p.y, "med", "med", 1);
    }
    island.stock(addLoot,weightedGun,GUNS,AMMO);
    for (const id of ["M416", "M870", "AK-47", "MP5"]) {
      const a = rand(0, TAU),
        r = rand(130, 265);
      const x=spawn.x+Math.cos(a)*r,y=spawn.y+Math.sin(a)*r;
      if(!obstructed(x,y))addLoot(x,y,"gun",id);
    }
  }
  function activeGun(p) {
    return p.guns[p.slot] || p.guns[0];
  }
  function move(p, vx, vy, dt) {
    let len = Math.hypot(vx, vy);
    if (len > 1) {
      vx /= len;
      vy /= len;
    }
    const speed = p.bot ? 188 : 235,
      dx = vx * speed * dt,
      dy = vy * speed * dt;
    let nx = clamp(p.x + dx, 20, W - 20),
      ny = clamp(p.y + dy, 20, H - 20);
    for (const o of game.obstacles) {
      let d = Math.hypot(nx - o.x, ny - o.y),
        min = p.r + o.r;
      if (d < min) {
        let a = Math.atan2(ny - o.y, nx - o.x);
        nx = o.x + Math.cos(a) * min;
        ny = o.y + Math.sin(a) * min;
      }
    }
    [nx,ny]=island.slide(p,nx,ny);
    p.x = clamp(nx, 20, W - 20);
    p.y = clamp(ny, 20, H - 20);
    p.walk += len * dt * 10;
  }
  function fire(p) {
    const w = activeGun(p);
    if (!w || !p.alive || w.reload > 0 || w.ready > 0) return;
    const g = GUNS[w.id];
    if (w.mag <= 0) {
      reload(p);
      return;
    }
    w.mag--;
    w.ready = g.rate;
    p.flash = 0.08;
    const count = g.pellets || 1;
    for (let i = 0; i < count; i++) {
      let a = p.angle + rand(-g.spread, g.spread);
      if(island.crosses(p.x,p.y,p.x+Math.cos(a)*23,p.y+Math.sin(a)*23,2))continue;
      game.bullets.push({
        x: p.x + Math.cos(a) * 23,
        y: p.y + Math.sin(a) * 23,
        px: p.x,
        py: p.y,
        vx: Math.cos(a) * g.speed,
        vy: Math.sin(a) * g.speed,
        life: g.range / g.speed,
        damage: g.damage,
        owner: p,
        color: AMMO[g.ammo].color,
        r: g.pellets ? 2.2 : 3,
      });
    }
    if (!p.bot) {
      if (w.mag === 0 && p.ammo[g.ammo] > 0) reload(p);
    }
  }
  function reload(p) {
    const w = activeGun(p);
    if (!w) return;
    const g = GUNS[w.id];
    if (w.reload > 0 || w.mag >= g.mag || p.ammo[g.ammo] <= 0) return;
    w.reload = g.reload;
  }
  function updateGun(p, dt) {
    for (const w of p.guns) {
      if (!w) continue;
      w.ready = Math.max(0, w.ready - dt);
      if (w.reload > 0) {
        w.reload -= dt;
        if (w.reload <= 0) {
          const g = GUNS[w.id],
            n = Math.min(g.mag - w.mag, p.ammo[g.ammo]);
          w.mag += n;
          p.ammo[g.ammo] -= n;
        }
      }
    }
  }
  function hurt(p, n, attacker) {
    if (!p.alive) return;
    p.hp -= n;
    p.hit = 0.15;
    for (let i = 0; i < 4; i++)
      game.particles.push({
        x: p.x,
        y: p.y,
        vx: rand(-95, 95),
        vy: rand(-95, 95),
        life: rand(0.25, 0.5),
        color: "#e9a273",
        r: rand(2, 4),
      });
    if (p.hp <= 0) {
      p.hp = 0;
      p.alive = false;
      if (attacker && attacker !== p) {
        attacker.kills++;
      }
      {
        const w = activeGun(p),
          g = w && GUNS[w.id];
        if (w) addLoot(p.x + 18, p.y, "gun", w.id);
        if (g)
          addLoot(
            p.x - 18,
            p.y,
            "ammo",
            g.ammo,
            Math.round(AMMO[g.ammo].drop * 0.6),
          );
        if (Math.random() < 0.24) addLoot(p.x, p.y + 20, "med", "med", 1);
      }
    }
  }
  function useMed(p) {
    if (!p || !p.alive || p.med <= 0 || p.hp >= 100) return;
    p.med--;
    p.hp = Math.min(100, p.hp + 45);
  }
  function pickup(p) {
    if (!p || !p.alive) return;
    let near = game.loot
      .filter((l) => !l.taken && l.type === "gun" && dist(l, p) < 65 && !island.crosses(p.x,p.y,l.x,l.y))
      .sort((a, b) => dist(a, p) - dist(b, p))[0];
    if (!near) return;
    const slot = p.guns[1] ? p.slot : 1;
      const old = p.guns[slot];
      const incoming = gun(near.id);
      if (near.mag !== undefined) incoming.mag = near.mag;
      else {
        const family = GUNS[incoming.id].ammo;
        p.ammo[family] += Math.round(AMMO[family].drop * .7);
      }
      p.guns[slot] = incoming;
      p.slot = slot;
      if (old) Object.assign(near,{x:p.x,y:p.y,id:old.id,mag:old.mag});
      else near.taken = true;
      game.lootRevision = (game.lootRevision || 0) + 1;
  }
  function switchGun(p, slot) {
    if (!p || !p.guns[slot]) return;
    p.slot = slot;
  }
  function updateZone(dt) {
    const z = game.zones;
    let a = z[0],
      b = z[z.length - 1];
    if (game.time >= b.t) {
      a = b;
      game.phase = z.length - 1;
    } else
      for (let i = 0; i < z.length - 1; i++)
        if (game.time >= z[i].t && game.time < z[i + 1].t) {
          a = z[i];
          b = z[i + 1];
          game.phase = i;
          break;
        }
    let f = a === b ? 1 : clamp((game.time - a.t) / (b.t - a.t), 0, 1);
    f = f * f * (3 - 2 * f);
    game.zone.x = a.x + (b.x - a.x) * f;
    game.zone.y = a.y + (b.y - a.y) * f;
    game.zone.r = a.r + (b.r - a.r) * f;
  }
  function botBrain(b, dt) {
    if (!b.alive) return;
    b.aiTime -= dt;
    let enemies = [game.player, ...game.bots].filter((x) => x !== b && x.alive);
    let target = null,
      nearest = Infinity;
    for (const e of enemies) {
      let d = dist(b, e);
      if (d < nearest) {
        nearest = d;
        target = e;
      }
    }
    b.target = nearest < 650 ? target : null;
    let vx = 0,
      vy = 0;
    const z = game.zone,
      zd = Math.hypot(b.x - z.x, b.y - z.y);
    if (zd > z.r - 85) {
      vx = (z.x - b.x) / Math.max(1, zd);
      vy = (z.y - b.y) / Math.max(1, zd);
    } else if (b.target) {
      const t = b.target,
        a = Math.atan2(t.y - b.y, t.x - b.x);
      b.angle = a + rand(-0.075, 0.075);
      let ideal = GUNS[activeGun(b).id].kind === "shotgun" ? 175 : 290;
      if (nearest > ideal + 60) {
        vx = Math.cos(a);
        vy = Math.sin(a);
      } else if (nearest < ideal - 70) {
        vx = -Math.cos(a) * 0.7;
        vy = -Math.sin(a) * 0.7;
      }
      vx += Math.cos(a + Math.PI / 2) * b.strafe * 0.5;
      vy += Math.sin(a + Math.PI / 2) * b.strafe * 0.5;
      if (nearest < 450 && Math.random() < dt * 0.85) fire(b);
    } else {
      if (b.aiTime <= 0) {
        b.aiTime = rand(1, 3);
        b.angle = rand(0, TAU);
        b.strafe *= -1;
      }
      vx = Math.cos(b.angle) * 0.55;
      vy = Math.sin(b.angle) * 0.55;
    }
    // Bots can upgrade nearby weapons and pursue nearby loot when safe.
    const nearby = game.loot.find(
      (l) => !l.taken && l.type === "gun" && dist(l, b) < 130,
    );
    if (nearby && zd < z.r - 120) {
      const d = dist(nearby, b);
      if (d > 35) {
        vx = (nearby.x - b.x) / d;
        vy = (nearby.y - b.y) / d;
      } else if (
        GUNS[nearby.id].rarity < GUNS[activeGun(b).id].rarity ||
        activeGun(b).id === "M9"
      ) {
        b.guns[0] = gun(nearby.id);
        nearby.taken = true;
      }
    }
    if (b.target && b.hp < 35 && zd < z.r - 75) {
      const cover = game.obstacles
        .filter((o) => o.type !== "crate" && dist(o, b) < 145)
        .sort((a, c) => dist(a, b) - dist(c, b))[0];
      if (cover) {
        const a = Math.atan2(cover.y - b.target.y, cover.x - b.target.x),
          tx = cover.x + Math.cos(a) * (cover.r + b.r + 13),
          ty = cover.y + Math.sin(a) * (cover.r + b.r + 13),
          d = Math.hypot(tx - b.x, ty - b.y);
        if (d > 16) {
          vx = (tx - b.x) / d;
          vy = (ty - b.y) / d;
        }
      }
    }
    [vx,vy]=island.steer(b,vx,vy);
    move(b, vx, vy, dt);
    if (activeGun(b).mag === 0) reload(b);
  }

  populate();
  const actors = [game.player, ...game.bots];
  actors.forEach((p, i) => {
    p.id = i;
    p.bot = true;
  });
  function claim(id) {
    const old = actors[id],
      replacement = person(old.x, old.y);
    Object.assign(old, replacement, {
      id,
      color: id === 0 ? "#f3d476" : "#91d5f1",
    });
  }
  function release(id) {
    const p = actors[id];
    p.bot = true;
    p.color = "#af967d";
    p.aiTime = 0;
  }
  function tick(dt, controls) {
    game.time += dt;
    updateZone(dt);
    if (game.time > 330) game.zone.r = Math.max(0, 70 - (game.time - 330) * 2);
    for (const actor of actors) {
      if (!actor.alive) continue;
      if (actor.bot) {
        botBrain(actor, dt);
        continue;
      }
      const input = controls.get(actor.id);
      if (!input) continue;
      actor.angle = input.angle;
      move(actor, input.x, input.y, dt);
      if (input.tap || (input.fire && !GUNS[activeGun(actor).id].singlePress)) fire(actor);
      input.tap = false;
      for (const action of input.actions) {
        if (action === "loot") pickup(actor);
        if (action === "heal") useMed(actor);
        if (action === "reload") reload(actor);
        if (action === "one") switchGun(actor, 0);
        if (action === "two") switchGun(actor, 1);
      }
      input.actions.clear();
    }
    for (const e of actors) {
      if (!e.alive) continue;
      updateGun(e, dt);
      e.flash = Math.max(0, e.flash - dt);
      e.hit = Math.max(0, e.hit - dt);
      if (Math.hypot(e.x - game.zone.x, e.y - game.zone.y) > game.zone.r) {
        e.zoneTick = (e.zoneTick || 0) + dt;
        if (e.zoneTick > 0.55) {
          e.zoneTick = 0;
          hurt(e, game.phase < 2 ? 4 : 6, null);
        }
      } else e.zoneTick = 0;
    }
    for (let i = game.bullets.length - 1; i >= 0; i--) {
      const b = game.bullets[i];
      b.px = b.x;
      b.py = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      let hit = island.crosses(b.px,b.py,b.x,b.y,b.r) || b.life <= 0 || b.x < 0 || b.x > W || b.y < 0 || b.y > H;
      if (!hit)
        for (const o of game.obstacles) {
          if (Math.hypot(b.x - o.x, b.y - o.y) < o.r + 2) {
            hit = true;
            if (o.type === "crate") {
              o.hp -= b.damage;
              if (o.hp <= 0) {
                o.x = -999;
                const type = pick(["ammo", "gun", "med"]);
                const pos = { x: b.x, y: b.y };
                if (type === "gun") addLoot(pos.x, pos.y, "gun", weightedGun());
                else if (type === "ammo") {
                  const a = pick(Object.keys(AMMO));
                  addLoot(pos.x, pos.y, "ammo", a, AMMO[a].drop);
                } else addLoot(pos.x, pos.y, "med", "med", 1);
              }
            }
            break;
          }
        }
      if (!hit)
        for (const e of actors) {
          if (!e.alive || e === b.owner) continue;
          if (Math.hypot(b.x - e.x, b.y - e.y) < e.r + 2) {
            hurt(e, b.owner.bot ? b.damage * 0.58 : b.damage, b.owner);
            hit = true;
            break;
          }
        }
      if (hit) {
        for (let j = 0; j < 3; j++)
          game.particles.push({
            x: b.x,
            y: b.y,
            vx: rand(-65, 65),
            vy: rand(-65, 65),
            life: rand(0.13, 0.3),
            color: b.color,
            r: rand(1, 3),
          });
        game.bullets.splice(i, 1);
      }
    }
    for (let i = game.particles.length - 1; i >= 0; i--) {
      let q = game.particles[i];
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.life -= dt;
      if (q.life <= 0) game.particles.splice(i, 1);
    }
    for (const p of actors.filter((a) => a.alive && !a.bot))
      for (const l of game.loot) {
        if (l.taken || (dist(l, p) > 38 || island.crosses(p.x,p.y,l.x,l.y))) continue;
        if (l.type === "ammo") {
          p.ammo[l.id] += l.amount;
          l.taken = true;
        } else if (l.type === "med" && p.med < 5) {
          p.med += 1;
          l.taken = true;
        }
      }
  }
  return { game, actors, claim, release, tick };
};
