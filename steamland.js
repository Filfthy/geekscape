'use strict';
// Steampunk: its landmarks, its giant, the avenues through it, and the things going on: steam puffing from chimneys and vents,
// gears turning, the clocktower, the observatory and its orrery, airships drifting over and the iron walker striding across.
// It adds to the tables in route.js, stage.js and night.js, so it comes after them.
Object.assign(LANDMARK, { clockTown: [1, 64, 84, 'B'], millStreet: [1, 58, 76, 'R'], observatoryHill: [1, 34, 52, 'B'], mooring: [1, 40, 62, 'B'] });
Object.assign(TITANS, { brass: ['diffEngine', 3.8, 62, 100], works: ['diffEngine', 3.8, 62, 100] });
const STEAM = [.88, .9, .86];
{ const put = (L, m, a, d, s, yaw, ink, up = 0) => ({ m, x: L.x + Math.cos(a) * d, z: L.z + Math.sin(a) * d, y: L.y - .25 + up, yaw, s, ink }), any3 = (r, list) => list[Math.floor(r() * list.length)];
    const ring = (L, r, d, n, make) => { const a0 = r() * Math.PI * 2, out = []; for (let i = 0; i < n; i++) if (r() > .15) out.push(make(a0 + (i + (r() - .5) * .4) / n * Math.PI * 2, d + (r() - .5) * 4)); return out; };
    Object.assign(VILLAGES, {
        // the clock town: the clock tower in a square, the town hall on one side, rows of shops on two more and a terrace on the fourth, all facing in; lamp posts round the square, terraces further out, then trees
        clockTown: (L, r) => { const a0 = L.yaw, inn = a => a - Math.PI / 2, BR = [1, .42, .32], out = [put(L, 'clocktower', 0, 0, 1.15, L.yaw, [1, .8, .52]), put(L, 'clockHall', 0, 0, 1.15, L.yaw, [1, .8, .52]), put(L, 'townHall', a0 + Math.PI, 30, 1, inn(a0 + Math.PI), [.95, .88, .72]), put(L, 'shopRow', a0 + Math.PI / 2, 42, 1, inn(a0 + Math.PI / 2), INK.R), put(L, 'shopRow', a0 - Math.PI / 2, 42, 1, inn(a0 - Math.PI / 2), [1, .55, .3])];
            for (let i = 0; i < 8; i++) { const a = a0 + (i + .5) / 8 * Math.PI * 2; out.push(put(L, 'lampPost', a, 14, 1.2, a, INK.B)); }
            for (let i = 0; i < 6; i++) { const a = a0 + (i + .5) / 6 * Math.PI * 2 + (r() - .5) * .3; out.push(put(L, r() < .7 ? 'terrace' : 'shopRow', a, 50 + r() * 6, 1, inn(a), r() < .5 ? BR : INK.R)); }
            return [...out, ...ring(L, r, 70, 10, (a, d) => put(L, 'oak', a, d, .9 + r() * .4, a, INK.g))]; },
        // a mill street: two terraces facing each other across a lamp-lit street, the mill at the end puffing away
        millStreet: (L, r) => { const a0 = L.yaw, BR = [1, .42, .32], out = []; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const ax = a0 + s * Math.PI / 2; out.push(put(L, 'terrace', a0 + Math.atan2(s * 11, k * 24), Math.hypot(11, k * 24), 1, a0 + (s > 0 ? Math.PI : 0), BR)); }
            for (const k of [-2, -1, 0, 1, 2]) out.push(put(L, 'lampPost', a0 + Math.atan2(6, k * 14), Math.hypot(6, k * 14), 1.2, 0, INK.B), put(L, 'lampPost', a0 + Math.atan2(-6, k * 14), Math.hypot(6, k * 14), 1.2, 0, INK.B));
            out.push(put(L, 'mill', a0, 52, 1, a0 + Math.PI / 2, INK.R)); { const t = put(L, ['gearTower', 'windingGear', 'escapement', 'flyball'][Math.floor(rand() * 4)], a0 + Math.PI, 50, 1.15, 0, GEAR_INKS[Math.floor(rand() * GEAR_INKS.length)]); t.yaw = Math.atan2(-(L.x - t.x), L.z - t.z); out.push(t); } return out; },
        observatoryHill: (L, r) => [put(L, 'observatory', 0, 0, 1.3, L.yaw, INK.B), put(L, 'orrery', L.yaw + 2.4, 17, 1.7, L.yaw, INK.B), ...ring(L, r, 26, 9, (a, d) => put(L, any3(r, ['oak', 'lampPost', 'oak']), a, d, 1 + r() * .3, r() * 6, INK.g))],
        mooring: (L, r) => { const a = r() * Math.PI * 2, d = 15.5 * 1.25; return [put(L, 'mast', 0, 0, 1.1, 0, INK.C), put(L, 'airship', a, d, 1.25, Math.atan2(-Math.cos(a), Math.sin(a)), [[1, .22, .16], [1, .82, .15], [1, .5, .1], [.25, .55, 1]][Math.floor(r() * 4)], 33 - 9 * 1.25),
            put(L, 'boiler', a + 2, 16, 1.1, a, INK.R), put(L, 'pipeArch0', a + 2.8, 20, 1, a + 1.3, INK.C), ...ring(L, r, 34, 7, (b, e) => put(L, any3(r, ['oak', 'lampPost', 'oak']), b, e, 1 + r() * .3, r() * 6, INK.g))]; }
    });
}
PASSAGES.cogAve = { m: ['cogStand0', 'cogStand2', 'cogStand1', 'cogStand2'], size: [1, .25], rows: [10, 17], gap: 13, ink: 'B' };
PASSAGES.chimneyAve = { m: ['chimney'], size: [.85, .2], rows: [14], gap: 30, ink: 'R' };
PASSAGES.clockTrees = { m: ['clockTree0', 'clockTree1'], size: [1.4, .3], rows: [9, 17], gap: 14, ink: 'C' };
PASSAGES.millRow = { m: ['mill'], size: [1, .15], rows: [36], gap: 52, ink: 'R' }; Object.assign(THROUGH, { brass: ['oaks', 'millRow', 'oaks'], works: ['millRow', 'oaks', 'millRow'] }); for (const [k, K] of Object.entries(COUNTRY)) K.through = THROUGH[k];

// Steam: wispy wire puffs that rise, swell and fade, drifting a little with the wind.
function puffs(x, y, z, t, k, { n = 5, rate = .22, rise = 11, size = 3.2, q = 0 } = {}) {
    for (let j = 0; j < n; j++) { const a = (t * rate + j / n + q) % 1, cy = y + a * rise, cx = x + a * a * 4, cz = z + a * a * 1.5, r = .5 + a * size, f = k * (1 - a) * smooth(0, .12, a) * .8; if (f < .02) continue;
        for (let o = 0; o < 3; o++) { const P = i => { const b = i / 7 * Math.PI * 2 + j; return o === 0 ? [cx + Math.cos(b) * r, cy + Math.sin(b * 2) * r * .12, cz + Math.sin(b) * r] : o === 1 ? [cx + Math.cos(b) * r, cy + Math.sin(b) * r * .8, cz] : [cx, cy + Math.sin(b) * r * .8, cz + Math.cos(b) * r]; };
            for (let i = 0; i < 7; i++) loose.line(P(i), P(i + 1), STEAM, f, 1); } }
}

// Every mill along the way puffs smoke from its chimney, not only the ones that come as sights.
const clockNow = () => { const d = new Date(); return ((d.getHours() % 12) + d.getMinutes() / 60 + d.getSeconds() / 3600) / 12; };      // the clocks keep the real time
FRAME.push(() => { const u = clockNow(); for (const [, L] of flight.world.landmarks) if (L?.kind === 'clockTown' && L.items) for (const q of L.items) if (q.m === 'clocktower') q.step = u; for (const p of stage.props) if (p.items) for (const q of p.items) if (q.m === 'railStation') q.step = u; });
FRAME.push((dt, light) => { if (!light) return; const f = flight, puff = (q, i) => puffs(...onModel(q, 20.5, 26.3, 0), f.time, light * .9, { q: (i * .37) % 1, rise: 14, size: 3.6 }); for (const q of way.items) if (q.m === 'mill' && q.y !== undefined && q.dry && Math.hypot(q.x - f.x, q.z - f.z) < 700) puff(q, q.n);
    for (const [, L] of f.world.landmarks) if (L?.items && Math.hypot(L.x - f.x, L.z - f.z) < 900) L.items.forEach((q, i) => { if (q.m === 'mill' && q.y !== undefined && Math.hypot(q.x - f.x, q.z - f.z) < 700) puff(q, i + 3); }); });      // every mill smokes: along the way and in the mill streets
// The steamworks: a chimney stack, a boiler and a run of pipe, steam puffing from both, and now and then a valve lets go with a great gush.
QUIET.steamworks = { off: [24, 46], r: 13, tall: 24, sight: 560, slope: .5, again: 160,
    make(p) { p.items = about(p, [['mill', 0, 0, 1, p.h + Math.PI / 2 + (rand() - .5) * .5, INK.R]]); p.q = rand(); },
    tick(p, k) { puffs(...onModel(p.items[0], 20.5, 26.3, 0), p.t, k, { q: p.q, rise: 14, size: 3.6 }); } };
// A beam engine nodding, its flywheel turning, a little steam from the engine house.
QUIET.beamEngine = { off: [26, 48], r: 14, tall: 16, sight: 520, slope: .5, again: 150, make(p) { p.items = about(p, [['beamEngine', 0, 0, 1.2, p.h + Math.PI / 2 * Math.sign(p.off || 1), INK.B]]); }, tick(p, k, dt) { const q = p.items[0]; q.step = (q.step + dt * .22) % 1; puffs(...onModel(q, -3, 13.5, 2), p.t, k * .6, { n: 3, rate: .3, rise: 7, size: 1.8 }); } };
// A waterwheel turning, water pouring onto it, beside its mill house.
QUIET.waterMill = { off: [26, 48], r: 18, tall: 16, sight: 520, slope: .4, again: 150, make(p) { p.items = about(p, [['waterwheel', 0, 0, 1.1, p.h + Math.PI / 2 * Math.sign(p.off || 1), INK.C]]); if (p.items[0]) p.items[0].step = -rand(); } };      // a negative step turns it on the renderer's own clock: smooth, whatever the frame rate
// Gasworks: two or three gasometers, their drums slowly rising and sinking, out of step.
QUIET.gasworks = { off: [30, 56], r: 22, tall: 22, sight: 600, slope: .4, again: 170, make(p) { const n = 2 + Math.floor(rand() * 2); p.items = about(p, Array.from({ length: n }, (_, i) => ['gasometer', (i - (n - 1) / 2) * 21, (rand() - .5) * 6, .9 + rand() * .25, 0, INK.C])); for (const q of p.items) q.step = rand(); }, tick(p, k, dt) { for (const q of p.items) q.step = (q.step + dt * .015) % 1; } };

// Two great gears turning on their frame, a pipe puffing beside them.
const GEAR_INKS = [[1, .78, .28], [1, .62, .26], [1, .9, .4]];
const gearSight = (m, r, tall, s) => ({ off: [30, 54], r, tall, sight: 620, slope: .4, again: 70, make(p) { p.items = about(p, [[m, 0, 0, s * (.9 + rand() * .2), p.h + Math.PI / 2 * Math.sign(p.off || 1) + (rand() - .5) * .5, GEAR_INKS[Math.floor(rand() * GEAR_INKS.length)]]]); if (p.items[0]) p.items[0].step = -(rand() + .01); } });
QUIET.gearTower = gearSight('gearTower', 10, 34, 1.25); QUIET.gearWall = gearSight('gearWall', 20, 14, 1.1); QUIET.windingGear = gearSight('windingGear', 10, 32, 1.25); QUIET.escapement = gearSight('escapement', 9, 26, 1.4); QUIET.flyball = gearSight('flyball', 8, 26, 1.5); QUIET.bigWheel = gearSight('bigWheel', 18, 40, 1.3);
QUIET.gearworks = { off: [16, 32], r: 9, tall: 13, sight: 440, slope: .5, again: 60,
    make(p) { p.items = about(p, [['cogPair', 0, 0, 1.8, Math.PI + (rand() - .5) * .8, INK.B], ['pipeVent', 0, -9, .9, rand() * 6, INK.C]]); p.q = rand(); },
    tick(p, k) { p.items[0].step = (p.t * .045) % 1; puffs(...onModel(p.items[1], 0, 8.4, 0), p.t, k * .8, { n: 4, rate: .26, rise: 7, size: 2, q: p.q }); } };

// The orrery in a field: the planets going round the brass sun.
QUIET.orrery = { off: [16, 30], r: 8, tall: 10, sight: 400, slope: .4, again: 70,
    make(p) { p.items = about(p, [['orrery', 0, 0, 1.9, rand() * 6, INK.B]]); }, tick(p) { p.items[0].step = (p.t * .025) % 1; } };

// The clocktower up on the high ground, seen from far off: its minute hand goes round once a minute.
QUIET.clocktower = { off: [70, 130], r: 5, tall: 48, sight: 950, slope: 99, blind: true, again: 80,
    make(p) { const W = flight.world; let bx = p.x, bz = p.z, bh = -1e9; for (let i = 0; i < 30; i++) { const a = rand() * TAU, d = rand() * 45, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, h = W.surface(x, z); if (W.depth(x, z) <= 0 && h > bh) { bh = h; bx = x; bz = z; } }
        if (bh < -1e8) return false; p.x = bx; p.z = bz; const yaw = p.face + Math.PI + (rand() - .5) * .8, y = footY(W, 'clockHall', bx, bz, 1.5, yaw); p.items = [{ m: 'clocktower', x: bx, z: bz, y: y - .3, s: 1.5, bright: 1.2, yaw, ink: [1, .8, .52], step: rand() }, { m: 'clockHall', x: bx, z: bz, y, s: 1.5, yaw, ink: [1, .8, .52], step: 0 }]; },
    tick(p, k, dt) { p.items[0].step = clockNow(); } };

// The observatory, its dome turning slowly to follow some star.
QUIET.observatory = { off: [36, 70], r: 10, tall: 22, sight: 620, slope: .4, again: 90,
    make(p) { p.items = about(p, [['observatory', 0, 0, 1.4, rand() * 6, INK.B]]); p.yaw0 = p.items[0].yaw; p.q = rand() * 9; }, tick(p) { p.items[0].yaw = p.yaw0 + Math.sin(p.t * .09 + p.q) * 1.1; } };

// An airship drifting across our way, high up, propellers turning.
QUIET.airship = { air: true, off: [0, 8], r: 2, tall: 2, sight: 1000, slope: 99, blind: true, again: 100, weight: .8,
    make(p) { const W = flight.world, [ax, az] = ahead(p.h), dir = side(), tilt = (rand() - .5) * .8, c = Math.cos(tilt), s = Math.sin(tilt), dx = -az * dir * c + ax * s, dz = ax * dir * c + az * s; const low = W.surface(p.x, p.z); Object.assign(p, { dx, dz, sky: skyway(d => [p.x + dx * d, p.z + dz * d, dx, dz], -300, 150, 16, 16), hy: low + 20 + skyHeight(), to: p.s + 140 }); p.items = [{ m: 'airship', x: p.x, y: p.hy, z: p.z, s: 1.6, yaw: Math.atan2(dx, -dz), ink: [[1, .22, .16], [1, .82, .15], [1, .5, .1], [.25, .55, 1]][Math.floor(rand() * 4)], step: 0, show: false }]; },      // red, yellow, orange or blue, with white trim
    tick(p, k, dt) { const gap = p.s - way.at, L = (180 - gap) * .3, a = p.items[0]; const x = p.x + p.dx * L, z = p.z + p.dz * L; Object.assign(a, { x, z, y: aloft(p.hy, p.sky(L)) + Math.sin(p.t * .3) * 1.2, step: (a.step + dt * 1.4) % 1, show: true, fade: smooth(0, 3, p.t) }); } };

// Ornithopters: a patrol of two or three crossing low and fast, dipping and banking, their wings a shimmer.
QUIET.thopters = { air: true, off: [0, 8], r: 2, tall: 2, sight: 900, slope: 99, blind: true, again: 90,
    make(p) { const W = flight.world, [ax, az] = ahead(p.h), dir = side(), tilt = (rand() - .5) * .9, c = Math.cos(tilt), s = Math.sin(tilt), dx = -az * dir * c + ax * s, dz = ax * dir * c + az * s; const top = W.surface(p.x, p.z);
        const n = 2 + Math.floor(rand() * 2), body = [[1, .95, .15], [1, .5, .08], [1, .12, .08], [.1, .95, 1]][Math.floor(rand() * 4)]; Object.assign(p, { dx, dz, sky: skyway(d => [p.x + dx * d, p.z + dz * d, dx, dz], -470, 240, 20, 8), hy: top + 10 + skyHeight() * .7, to: p.s + 160 }); p.items = Array.from({ length: n }, (_, i) => ({ m: 'thopter', x: p.x, y: p.hy, z: p.z, s: 1.15, yaw: Math.atan2(dx, -dz), ink: body, step: rand(), show: false, lag: i * 14 + rand() * 4, wide: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 9, ph: rand() * 6 })); },
    tick(p, k, dt) { const gap = p.s - way.at; for (const a of p.items) { const L = (190 - gap) * .55 - a.lag, dip = Math.sin(p.t * .5 + a.ph), ox = -p.dz * a.wide, oz = p.dx * a.wide; const x = p.x + p.dx * L + ox, z = p.z + p.dz * L + oz; Object.assign(a, { x, z, y: aloft(p.hy + dip * 4, p.sky(L)) + Math.sin(p.t * 2.3 + a.ph) * .4, tip: -Math.cos(p.t * .5 + a.ph) * .25, step: (a.step + dt * 1.1) % 1, show: true, fade: smooth(0, 2, p.t) }); } } };
// One ornithopter hanging in the air off to the side, wings blurring, drifting a little; then it darts away sideways.
QUIET.thopterHover = { off: [26, 48], r: 3, tall: 3, sight: 420, slope: 99, blind: true, again: 120,
    make(p) { const W = flight.world, [ax, az] = ahead(p.h), out = Math.sign(p.off || 1); const gx = -az * out, gz = ax * out; Object.assign(p, { sky: skyway(d => [p.x + gx * d, p.z + gz * d, gx, gz], -30, 420, 12, 8), hy: W.surface(p.x, p.z) + 8 + skyHeight() * .6, gx, gz, go: 0 }); p.items = [{ m: 'thopter', x: p.x, y: p.hy, z: p.z, s: 1.15, yaw: p.h + Math.PI * (rand() < .5 ? .5 : -.5) + (rand() - .5) * .8, ink: [[1, .95, .15], [1, .5, .08], [1, .12, .08], [.1, .95, 1]][Math.floor(rand() * 4)], step: 0, show: false }]; },
    tick(p, k, dt) { const a = p.items[0], gap = p.s - way.at; if (gap < 60) p.go += dt; const v = p.go * p.go * 9; const x = p.x + p.gx * v + Math.sin(p.t * .7) * 1.5, z = p.z + p.gz * v + Math.cos(p.t * .5) * 1.5; Object.assign(a, { x, z, y: aloft(p.hy + p.go * 3, p.sky(v)) + Math.sin(p.t * 1.6) * .6, tip: p.go > 0 ? -.2 : Math.sin(p.t * .9) * .05, step: (a.step + dt * 1.3) % 1, show: true, fade: smooth(0, 2, p.t) }); if (p.go > 0) a.yaw += (Math.atan2(p.gx, -p.gz) - a.yaw) * Math.min(1, dt * 2); } };

// The iron walker: a great spider of a machine striding across the land on its six legs, smoke from its stack.
QUIET.walker = { off: [58, 86], r: 6, tall: 4, sight: 700, slope: .6, again: 140, weight: .8,
    make(p) { const W = flight.world, [ax, az] = ahead(p.h), out = Math.sign(p.off) || 1, back = rand() < .5 ? -1 : 1, tilt = out * .3 * back, c = Math.cos(tilt), s = Math.sin(tilt), dx = (ax * c - az * s) * back, dz = (az * c + ax * s) * back, path = [];
        for (let d = -60; d <= 140; d += 5) { const x = p.x + dx * d, z = p.z + dz * d; if (W.depth(x, z) > 0) return false; path.push([x, z, W.surface(x, z)]); }
        for (let i = 1; i < path.length; i++) if (Math.abs(path[i][2] - path[i - 1][2]) > 4) return false;
        for (let n = 0; n < 3; n++) for (let i = 1; i < path.length - 1; i++) path[i][2] = (path[i - 1][2] + path[i][2] + path[i + 1][2]) / 3;
        Object.assign(p, { path, trail: path.map(q => [q[0], q[1]]), to: p.s + 120 });
        p.items = [{ m: 'walker', x: p.x, y: p.y, z: p.z, s: 3.6, yaw: Math.atan2(dx, -dz), ink: [.85, .78, .7], step: 0, show: false }]; },
    tick(p, k, dt) { const P = p.path, L = Math.min(195, p.t * 5.6), i = Math.min(P.length - 2, Math.floor(L / 5)), t = L / 5 - i, A = P[i], B = P[i + 1], w = p.items[0];
        Object.assign(w, { x: mix(A[0], B[0], t), z: mix(A[1], B[1], t), y: mix(A[2], B[2], t) - .2, step: (L / (6.8 * 3.6)) % 1, show: true, fade: smooth(0, 2, p.t) });
        puffs(...onModel(w, 0, 14.5, 1.4), p.t, k * .7, { n: 4, rate: .35, rise: 7, size: 1.8 }); } };

// Penny-farthing riders: two or three in top hats, pedalling along in a line across the valley.
QUIET.riders = { off: [0, 12], r: 4, tall: 5, sight: 420, slope: .8, again: 60,
    make(p) { const W = flight.world, [ax, az] = ahead(p.h), dir = side(), tilt = (rand() - .5) * .6, c = Math.cos(tilt), s = Math.sin(tilt), dx = -az * dir * c + ax * s, dz = ax * dir * c + az * s, path = [];
        for (let d = -130; d <= 130; d += 5) { const x = p.x + dx * d, z = p.z + dz * d; if (W.depth(x, z) > 0) return false; path.push([x, z, W.surface(x, z)]); }
        for (let i = 1; i < path.length; i++) if (Math.abs(path[i][2] - path[i - 1][2]) > 6) return false;
        for (let n = 0; n < 3; n++) for (let i = 1; i < path.length - 1; i++) path[i][2] = Math.max(W.surface(path[i][0], path[i][1]) - .2, (path[i - 1][2] + path[i][2] + path[i + 1][2]) / 3);
        const inks = [[1, .86, .2], [.15, .95, 1], [1, .3, .2], [.3, 1, .35]]; Object.assign(p, { path, trail: path.map(q => [q[0], q[1]]), to: p.s + 160 });
        p.items = Array.from({ length: 2 + Math.floor(rand() * 2) }, (_, i) => ({ m: 'pennyFarthing', x: p.x, y: p.y, z: p.z, s: .75, yaw: 0, ink: inks[(i + Math.floor(rand() * 4)) % 4], step: rand(), show: false, back: i * 7 + rand(), q: rand() * 6 })); },
    tick(p, k, dt) { const P = p.path, gap = p.s - way.at;
        for (const b of p.items) { const L = clamp((125 - gap) * .26 + 130 - b.back, 6, 254), i = Math.min(P.length - 2, Math.floor(L / 5)), t = L / 5 - i, A = P[i], B = P[i + 1], fx = B[0] - A[0], fz = B[1] - A[1], l = Math.hypot(fx, fz) || 1;
            Object.assign(b, { x: mix(A[0], B[0], t), z: mix(A[1], B[1], t), y: mix(A[2], B[2], t) - .05, yaw: Math.atan2(fx / l, -fz / l) + Math.sin(p.t * 1.7 + b.q) * .04, tip: Math.atan2(B[2] - A[2], 5), step: (L / (TAU * 1.6 * 1.05)) % 1, show: true, fade: smooth(0, 1.2, p.t) }); } } };

// The steam hammer: rising slowly, falling hard, a ring of steam and a spray of sparks at each blow.
QUIET.hammer = { off: [22, 42], r: 8, tall: 26, sight: 520, slope: .4, again: 60,
    make(p) { p.items = about(p, [['steamHammer', 0, 0, 1.5, Math.PI / 2 * side() + (rand() - .5) * .6, INK.R]]); p.last = 0; p.hit = -9; p.q = rand(); },
    tick(p, k) { const h = p.items[0], st = (p.t * .23 + p.q) % 1; if (st < p.last) p.hit = p.t; p.last = st; h.step = st;
        puffs(...onModel(h, 0, 16.6, 7.6), p.t, k * .7, { n: 4, rate: .3, rise: 7, size: 1.8 });
        const g = p.t - p.hit; if (g < .9) { const [x, y, z] = onModel(h, 0, 3.1, -7.6), f = k * (1 - g / .9), r = 1.5 + g * 9;
            for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, b = (i + 1) / 14 * TAU; loose.line([x + Math.cos(a) * r, y + .2, z + Math.sin(a) * r], [x + Math.cos(b) * r, y + .2, z + Math.sin(b) * r], STEAM, f * .9, 1.2); }
            for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + p.hit, d0 = 1 + g * 6, d1 = d0 + 1.2, up = g * 5 - g * g * 6; loose.line([x + Math.cos(a) * d0, y + up + .5, z + Math.sin(a) * d0], [x + Math.cos(a) * d1, y + up + .9, z + Math.sin(a) * d1], [1, .85, .3], f, 1.3); } } } };

// A bank of big pressure gauges on a run of pipe, their red needles trembling and swinging.
QUIET.gauges = { off: [14, 26], r: 7, tall: 7, sight: 340, slope: .4, again: 60,
    make(p) { const face = Math.PI + (rand() - .5) * .5; p.items = about(p, [['bigGaugeBare', -4, 0, 1.2, face, INK.B], ['bigGaugeBare', 0, .5, 1.45, face, INK.B], ['bigGaugeBare', 4.2, 0, 1.1, face, INK.B], ['pipeArch1', 0, 4, 1, face + Math.PI / 2, INK.C]]); p.q = [rand() * 9, rand() * 9, rand() * 9]; },
    tick(p, k) { for (let i = 0; i < 3; i++) { const g = p.items[i], q = p.q[i], v = clamp(.5 + .32 * Math.sin(p.t * (.3 + i * .17) + q) + .05 * Math.sin(p.t * 9 + q) + (Math.sin(p.t * .11 + q) > .8 ? .2 : 0), 0, 1), a = Math.PI * 1.25 - v * Math.PI * 1.5;
            loose.line(onModel(g, 0, 4.7, -.4), onModel(g, Math.cos(a) * 1.15, 4.7 + Math.sin(a) * 1.15, -.4), [1, .25, .2], k, 1.5); loose.line(onModel(g, 0, 4.7, -.4), onModel(g, -Math.cos(a) * .3, 4.7 - Math.sin(a) * .3, -.4), [1, .25, .2], k, 1.5);
            if (v > .93) puffs(...onModel(g, 0, 3.4, .1), p.t * 3, k * .6, { n: 3, rate: .5, rise: 3, size: 1 }); } } };

Object.assign(LANDS, { brass: 'riders riders clocktower hammer orrery steamworks beamEngine waterMill gasworks airship walker observatory gearworks gearTower gearWall windingGear escapement flyball bigWheel gearTower escapement flyball windmill train lone lone wing biplane', works: 'hammer steamworks steamworks beamEngine beamEngine gasworks waterMill riders clocktower airship walker observatory orrery gearWall windingGear gearTower escapement flyball bigWheel gearWall flyball windingGear train lone wing biplane' });

// Over Steampunk an ornithopter flaps along where other lands have a dragon.
GIANTS.ornithopter = { lasts: 44, escort: 88, off: [40, 54], start: 460, size: 2.3, speed: 15, rate: .9, high: 34, ink: 'B' };
COUNTRY.brass.bat = COUNTRY.works.bat = 'ornithopter';
