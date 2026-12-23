'use strict';
// The Board: copper traces laid over the ground with light running along them, the places on the board, and what goes on there.
// It adds to the tables in route.js and stage.js, so it comes after them.
Object.assign(BEASTS, { roboBug: [.9, [3, 7], 4.5], drone: [1.1, [1, 3], 8, 6, 7] });
Object.assign(COAT, { roboBug: [.75, .85, 1], drone: [.9, .9, .9] });
Object.assign(LANDMARK, { cpu: [1, 56, 74, 'w'], coinCell: [1, 30, 46, 'w'], ramBank: [1, 34, 52, 'e'], chipCity: [1, 50, 70, 'u'] });
Object.assign(TITANS, { board: ['chipGiant', 4.6, 52, 74], chipset: ['chipGiant', 4.6, 52, 74] });
INK.x = [.07, .42, .22];      // the board's own green, darker than any field
for (const K of [COUNTRY.board, COUNTRY.chipset]) for (const q of K.scenery) if (/^(cap|resistor|smd|chip|crystal|choke|toroid|header|heatsink)/.test(q[0])) { q[2] *= 1.45; if (q[5]) q[5] *= 1.45; }
const COPPER = [1, .52, .16], GOLD = [1, .8, .3], SPARK = [.75, 1, 1];
{ const pale = [.8, .84, .95], put = (L, m, a, d, s, yaw, ink, up = 0) => ({ m, x: L.x + Math.cos(a) * d, z: L.z + Math.sin(a) * d, y: L.y - .2 + up, yaw, s, ink }), at = (L, m, u, v, s, ink, yaw = 0) => { const c = Math.cos(L.yaw), n = Math.sin(L.yaw); return { m, x: L.x + u * c - v * n, z: L.z + u * n + v * c, y: L.y - .2, yaw: L.yaw + yaw, s, ink }; };
    Object.assign(VILLAGES, {
        // The processor: its socket, the tower cooler on it, a ring of capacitors and chokes round it, and the memory beside it.
        cpu: (L, r) => [at(L, 'socketPlate', 0, 0, 1, pale), { ...at(L, 'towerCooler', 0, 0, 1.1, INK.i), y: L.y + .8 }, ...Array.from({ length: 10 }, (_, i) => at(L, i % 3 ? 'capCan0' : 'capCan2', -19 + i * 4.2, -22, 1, INK.v)), ...Array.from({ length: 6 }, (_, i) => at(L, 'choke', -14 + i * 5.6, -28, 1, INK.k)), ...Array.from({ length: 4 }, (_, i) => at(L, 'ramStick', 26 + i * 3.2, 0, 1.25, INK.e)), at(L, 'chipQuad0', -27, 12, 1, INK.u), at(L, 'crystal', -27, 2, 1, pale, .3)],
        coinCell: (L, r) => [put(L, 'coinCell', 0, 0, 1.4, L.yaw, pale), ...Array.from({ length: 6 }, (_, i) => put(L, i % 2 ? 'smdPart' : 'resistor0', L.yaw + i * .9, 18 + r() * 5, 1, r() * 6, INK[i % 2 ? 'k' : 'h']))],
        ramBank: (L, r) => [...Array.from({ length: 6 }, (_, i) => at(L, 'ramStick', -10 + i * 4, 0, 1.4, INK.e)), at(L, 'chipLong0', 0, -20, 1.2, INK.u, Math.PI / 2), at(L, 'header', 16, 14, 1.2, pale)],
        chipCity: (L, r) => { const out = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { if (r() < .25) continue; const k = r(); out.push(at(L, k < .2 ? 'chipFlat' : k < .5 ? 'chipQuad1' : k < .75 ? 'chipQuad0' : 'chipLong0', i * 19 + (r() - .5) * 3, j * 19 + (r() - .5) * 3, k < .2 ? .9 : 1, INK[k < .2 ? 'w' : 'u'], Math.round(r() * 3) * Math.PI / 2)); } return out; }
    });
}
PASSAGES.capRow = { m: ['capCan0', 'capCan0', 'capCan1', 'capCan2', 'choke'], size: [1, .35], rows: [7, 12, 18, 25], gap: 5.5, ink: 'vvvk' };
PASSAGES.sinks = { m: ['heatsink0', 'heatsink1', 'heatsink0'], size: [1, .25], rows: [12, 24, 37], gap: 14, ink: 'i' };
PASSAGES.ramRow = { m: ['ramStick'], size: [1.5, .1], rows: [6, 10, 14], gap: 3.4, ink: 'e', along: true };
Object.assign(THROUGH, { board: ['oaks', 'pines', 'capRow', 'oaks', 'ramRow'], chipset: ['sinks', 'capRow', 'sinks'] }); for (const [k, K] of Object.entries(COUNTRY)) K.through = THROUGH[k];

// ---------- Traces ----------
// The board is laid out in squares. Each has a few buses on it: bundles of traces running straight, stepping over at 45 degrees, and ending at pads.
// They are worked out once for each square and kept; each frame draws those near us, and the light running along them.
const TILE = 96;
let boardFree = () => true;      // whether tracks and falling letters may be here: chipland.js says
const boardShare = (W, x, z) => { const [a, b, t] = W.country(x, z); return (a.board ? 1 - t : 0) + (b.board ? t : 0); };
function boardTile(W, i, j) {
    const key = i + ',' + j; W.tiles ||= new Map(); let T = W.tiles.get(key); if (T) return T;
    // Blocks of three by three squares each have their buses running one way, and a bus runs the length of its block, so it is near 300 m long.
    const bi = Math.floor(i / 3), bj = Math.floor(j / 3), x0 = i * TILE, z0 = j * TILE, alongX = hash(bi, bj, W.seed * 7 + 1) < .5, g = alongX ? i - bi * 3 : j - bj * 3, row = alongX ? j : i, blk = alongX ? bi : bj;
    T = { buses: [], share: boardFree(x0 + TILE / 2, z0 + TILE / 2, 40, true) ? boardShare(W, x0 + TILE / 2, z0 + TILE / 2) : 0, at: [x0 + TILE / 2, z0 + TILE / 2] };
    if (T.share > .02) for (let s = 0; s < 4; s++) {
        const q = n => hash(blk * 7 + s, row, W.seed * 7 + 20 + n); if (q(0) > .62) continue;
        const n = 2 + Math.floor(q(1) * 4.5), gap = 2 + q(2) * .7, lane = 8 + (s * 2 + Math.floor(q(3) * 2)) * 12, dir = q(4) < .5 ? -1 : 1, jog = q(5) < .65, start = 12 + Math.floor(q(6) * 4) * 12, end = 12 + Math.floor(q(7) * 4) * 12;
        const from = g === 0 ? start : 0, to = g === 2 ? TILE - end : TILE, pt = (u, v) => alongX ? [x0 + u, z0 + v] : [x0 + v, z0 + u], traces = [];
        for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * gap, path = [], push = (u, v) => { const [x, z] = pt(u, v); path.push([x, W.surface(x, z) + .3, z]); };
            for (let u = from; u <= to; u += 6) { const shift = !jog || g === 0 ? 0 : g === 2 ? dir * 12 : u <= 36 ? 0 : u >= 48 ? dir * 12 : dir * (u - 36); push(u, lane + o + shift); }
            traces.push(path); }
        T.buses.push({ traces, gap, across: alongX ? [0, 1] : [1, 0], u0: g * TILE + from, long: 3 * TILE - start - end, every: 2.2 + q(8) * 4, phase: q(9), need: .1 + q(10) * .75, gold: q(11) < .3, starts: g === 0, ends: g === 2 });
    }
    W.tiles.set(key, T); if (W.tiles.size > 600) for (const k of W.tiles.keys()) { W.tiles.delete(k); if (W.tiles.size < 450) break; }
    return T;
}
const alongPath = (path, d) => { for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]); if (d <= l) { const t = d / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } d -= l; } return null; };
const pad = (p, r, ink, k) => { const [rx, rz] = [1, 0]; let last = null; for (let m = 0; m <= 6; m++) { const a = m / 6 * TAU, q = [p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r]; if (last) loose.line(last, q, ink, k, 1); last = q; } };
function traces(dt, light) {
    const f = flight, W = f.world; if (f.phase === 'space' || f.phase === 'gate' || !(f.ground > .05)) return; if (W.board === undefined) W.board = W.planets ? W.planets.some(P => P.country.includes('board')) : true;
    const ci = Math.floor(f.x / TILE), cj = Math.floor(f.z / TILE), R = 4, T0 = f.time; f.flood ||= { t: -99 };
    if (boardShare(W, f.x, f.z) < .01 && boardShare(W, ...onWay(way.at + 500).slice(0, 2)) < .01) return;
    if (T0 - f.flood.t > 40 + 30 * hash(Math.floor(T0 / 40), 3, 9)) { const [x, z] = onWay(way.at + 260); f.flood = { t: T0, i: Math.floor(x / TILE) + Math.round(rand() * 2 - 1), j: Math.floor(z / TILE) }; }      // now and then a burst of data floods through one square
    let made = 0; for (let i = ci - R; i <= ci + R; i++) for (let j = cj - R; j <= cj + R; j++) {
        if (!(W.tiles && W.tiles.has(i + ',' + j)) && Math.hypot((i + .5) * TILE - f.x, (j + .5) * TILE - f.z) > 330 && made++ > 1) continue;      // the far ones a couple at a time
        const T = boardTile(W, i, j); if (!T.buses.length) continue; const d = Math.hypot(T.at[0] - f.x, T.at[1] - f.z), far = smooth(400, 300, d) * light * f.ground; if (far < .02) continue;
        const flood = f.flood.i === i && f.flood.j === j ? Math.max(0, Math.sin(Math.min(1, (T0 - f.flood.t) / 2.5) * Math.PI)) : 0;
        for (const B of T.buses) { const k = smooth(B.need - .08, B.need + .08, T.share) * far; if (k < .02) continue; const ink = B.gold ? GOLD : COPPER, glow = .8 + .7 * flood;
            // How far apart they are as we see them: where that is only a few of a line's own widths, every other one goes, then three in four.
            const near = B.traces[0].map(q => { const dx = q[0] - f.x, dz = q[2] - f.z, l = Math.hypot(dx, dz) + 4, in_ = Math.abs(dx * B.across[0] + dz * B.across[1]) / l, side = Math.sqrt(Math.max(0, 1 - in_ * in_)), px = B.gap * innerHeight * 1.1 / l * Math.hypot(side, in_ * (f.y - q[1]) / l); return [smooth(10, 15, px), smooth(5, 8, px)]; });
            for (let c = 0; c < B.traces.length; c++) { const path = B.traces[c], keep = c % 4 === 0 ? 2 : c % 2 ? 0 : 1; for (let m = 1; m < path.length; m++) { const e = keep === 2 ? 1 : near[m][keep]; if (e > .02) loose.line(path[m - 1], path[m], flood ? SPARK : ink, e * k * (B.gold ? .55 : .62) * glow, 1.35); } if (d < 300) { if (B.starts) pad(path[0], .75, ink, k * .7); if (B.ends) pad(path[path.length - 1], .75, ink, k * .7); } }
            // the light running along the whole bus, now and then
            const local = ((T0 / B.every + B.phase) % 1) * (3 * TILE + 120) - 60 - B.u0;
            if (local > 0 && local < (B.traces[0].length - 1) * 6 + 8) for (let c = 0; c < B.traces.length; c++) { const path = B.traces[c], keep = c % 4 === 0 ? 2 : c % 2 ? 0 : 1, a = alongPath(path, Math.min(local, (path.length - 1) * 6)), b = alongPath(path, Math.max(0, local - 9)), e = keep === 2 ? 1 : near[Math.min(near.length - 1, Math.floor(local / 6))][keep]; if (a && b && e > .02) loose.line(b, a, SPARK, k * e, 1.8); }
        }
    }
}
const quad = W => { const [ax, az] = ahead(flight.heading); return [-az, ax]; };
Object.assign(QUIET, {
    // A chip with a row of lights beside it, each blinking in its own time.
    leds: { off: [12, 30], r: 7, tall: 2, sight: 300, make(p) { p.items = about(p, [[rand() < .5 ? 'chipQuad0' : 'chipLong1', 0, 0, 1, rand() * 6, INK.u, .1]]); const [ax, az] = ahead(p.h); p.lights = Array.from({ length: 5 }, (_, i) => ({ x: p.x - az * (-7) + ax * (i - 2) * 2.2, z: p.z + ax * (-7) + az * (i - 2) * 2.2, rate: .4 + rand() * 1.2, ink: anyOf([INK.g, INK.r, INK.y, INK.c, INK.g]), o: rand() })); },
        tick(p, k) { const W = flight.world; for (const q of p.lights) { const on = Math.sin((p.t * q.rate + q.o) * TAU) > .2 ? 1 : .12, y = W.surface(q.x, q.z) + .5; pad([q.x, y, q.z], .5, q.ink, k * on); pad([q.x, y + .25, q.z], .3, q.ink, k * on); } } },
    // A fan turning on its heat sink.
    fan: { off: [14, 32], r: 8, tall: 7, sight: 340, make(p) { p.items = about(p, [['fanSink', 0, 0, 1.1, rand() * 6, INK.i, .1]]); }, tick(p, k, dt) { p.items[0].step = p.t * .25 % 1; } },
    // A spark jumps between two pins.
    spark: { off: [10, 24], r: 6, tall: 4, sight: 260, make(p) { p.items = about(p, [['header', 0, 0, 1.1, rand() * 6, [.8, .84, .95], .1], ['capCan1', 4, 0, 1, 0, INK.v, .1]]); p.o = rand() * 5; },
        tick(p, k) { const c = (p.t + p.o) % 5.5; if (c > .5) return; const [a, b] = p.items, A = onModel(a, 0, 3.2, -1.8), B = onModel(b, 0, 3.6, 0); let last = A; for (let i = 1; i <= 7; i++) { const t = i / 7, n = i < 7 ? (hash(i, Math.floor(p.t * 12), 4) - .5) * 1.6 : 0, q = [A[0] + (B[0] - A[0]) * t + n, A[1] + (B[1] - A[1]) * t + Math.sin(t * Math.PI) * 1.2 + n * .5, A[2] + (B[2] - A[2]) * t - n]; loose.line(last, q, SPARK, k * (1 - c * 1.6), 1.4); last = q; } } },
    // A chip that glitches: now and then it flickers into the wrong shape, with ghosts of itself to either side.
    glitch: { off: [14, 32], r: 8, tall: 3, sight: 320, make(p) { p.items = about(p, [['chipQuad1', 0, 0, 1, rand() * 6, INK.u, .1]]); p.real = p.items[0]; p.o = rand() * 7; },
        tick(p, k) { const c = (p.t + p.o) % 6.5, on = c < .35 || c > 1.1 && c < 1.25, q = p.real; q.m = on ? (c < .2 ? 'capCan2' : 'chipLong0') : 'chipQuad1'; q.ink = on ? INK.m : INK.u;
            p.items.length = 1; if (on) for (const s of [-1, 1]) { const [rx, rz] = quad(); p.items.push({ ...q, m: 'chipQuad1', x: q.x + rx * s * 2.5, z: q.z + rz * s * 2.5, ink: s > 0 ? INK.c : INK.r, bright: .5 }); } } },
    // A drone looks a chip over, sweeping a beam across it.
    inspect: { off: [16, 30], r: 9, tall: 9, sight: 320, make(p) { p.items = about(p, [['chipQuad1', 0, 0, 1, rand() * 6, INK.u, .1]]); p.items.push({ m: 'drone', x: p.x, y: p.y + 8, z: p.z, s: 1.2, yaw: 0, ink: [.9, .9, .9], step: 0 }); },
        tick(p, k, dt) { const c = p.items[0], d = p.items[1], a = p.t * .35; d.x = c.x + Math.cos(a) * 6; d.z = c.z + Math.sin(a) * 6; d.y = c.y + 7 + Math.sin(p.t * .8) * .6; d.yaw = a + Math.PI; d.step = p.t * 5 % 1; const sw = Math.sin(p.t * 1.4) * 4, [rx, rz] = [Math.cos(a), Math.sin(a)], to = [c.x - rz * sw, c.y + 1.4, c.z + rx * sw];
            loose.line([d.x, d.y - .7, d.z], to, [.4, 1, .6], k * .4, 1); loose.line([to[0] - rx * 4, to[1], to[2] - rz * 4], [to[0] + rx * 4, to[1], to[2] + rz * 4], [.4, 1, .6], k * .7, 1.3); } },
    // Robot bugs in a line, following a trace.
    bugs: { off: [8, 18], r: 4, tall: 2, sight: 200, make(p) { p.go = p.h + (rand() < .5 ? Math.PI / 2 : -Math.PI / 2); const n = 3 + Math.floor(rand() * 4); p.items = Array.from({ length: n }, (_, i) => ({ m: 'roboBug', x: p.x, y: p.y, z: p.z, s: .95, yaw: p.go, ink: COAT.roboBug, step: rand(), i })); p.d = -14; },
        tick(p, k, dt) { const W = flight.world, [bx, bz] = ahead(p.go); p.d += 2.6 * dt; for (const q of p.items) { const d = p.d - q.i * 3.2; q.x = p.x + bx * d; q.z = p.z + bz * d; q.y = W.surface(q.x, q.z); q.step = (q.step + dt * 1.8) % 1; } } }
});
// ---------- The glitches ----------
const ghosts = (q, k, out) => { const [rx, rz] = quad(), j = (hash(Math.floor(flight.time * 14), q.x | 0, 5) - .5) * .8; for (const [s, ink] of [[-1, INK.r], [1, INK.c]]) out.push({ ...q, x: q.x + rx * s * (2.2 + j), z: q.z + rz * s * (2.2 + j), ink, bright: .75 * k }); };
const LOW = { oak: 'voxelOak', pineTall: 'voxelPine', pineYoung: 'voxelPine' };
Object.assign(QUIET, {
    // A stand of trees, one or another of them now and then dropping to a blocky low-resolution copy of itself, with colour ghosts either side.
    treeglitch: { off: [12, 30], r: 10, tall: 12, sight: 320, make(p) { p.trees = about(p, [[0, 0], [6, 3], [-5, 4], [3, -6], [-4, -5]].slice(0, 3 + Math.floor(rand() * 3)).map(([u, v]) => { const m = anyOf(['oak', 'oak', 'pineTall', 'pineYoung']); return [m, u, v, m === 'oak' ? 1 + rand() * .3 : 1.7 + rand() * .3, rand() * 6, INK.g]; })); p.trees.forEach(q => { q.real = q.m; q.o = rand() * 9; q.every = 2.2 + rand() * 2; }); p.items = p.trees.slice(); },
        tick(p, k) { p.items = []; const all = Math.sin(p.t * .37) > .985; for (const q of p.trees) { const c = (p.t + q.o) % q.every, on = all || c < .5 || c > .7 && c < .8; q.m = on ? LOW[q.real] : q.real; q.ink = on && c < .1 ? INK.m : INK.g; p.items.push(q); if (on) ghosts(q, k, p.items); } } },
    // The ground torn open: a square of the hills gone, and the circuit underneath showing through.
    tear: { off: [6, 18], r: 8, tall: 2, sight: 320, make(p) { p.items = []; p.w = 13 + rand() * 9; p.d = 11 + rand() * 9; p.o = rand(); },
        tick(p, k) { const f = flight, W = f.world, open = smooth(0, .6, p.t) * (hash(Math.floor(p.t * 9), 2, 7) < .08 ? .55 : 1), w = p.w * open, d = p.d * open; if (open < .05) return; f.tear = [p.x, p.z, w, d]; f.tearT = f.time;
            const on = (x, z, y = .3) => [x, W.surface(x, z) + y, z], edge = hash(Math.floor(p.t * 6), 1, 8) < .3 ? INK.w : INK.m;
            for (const [sx, sz, L, ax] of [[-1, -1, 2 * w, 1], [1, -1, 2 * d, 0], [1, 1, 2 * w, -1], [-1, 1, 2 * d, 2]]) { const n = Math.max(2, Math.round(L / 3)); let last = null; for (let i = 0; i <= n; i++) { const t = i / n, notch = i % 2 ? (hash(i, ax, p.o * 99) - .5) * 1.6 : 0, x = ax === 1 ? p.x - w + t * 2 * w : ax === -1 ? p.x + w - t * 2 * w : p.x + (ax === 0 ? w : -w) + (ax === 0 ? notch : -notch), z = ax === 0 ? p.z - d + t * 2 * d : ax === 2 ? p.z + d - t * 2 * d : p.z + (ax === 1 ? -d : d) + (ax === 1 ? -notch : notch), q = on(x, z, .4); if (last) loose.line(last, q, edge, k, 1.8); last = q; } }
            for (let v = -d + 1.5; v < d - 1; v += 1.8) { if (hash(Math.round(v * 3), 3, p.o * 50) < .3) continue; let last = null; for (let u = -w + 1; u <= w - 1; u += 4) { const q = on(p.x + Math.min(u, w - 1), p.z + v); if (last) loose.line(last, q, (v * 7 | 0) % 3 ? COPPER : GOLD, k * .7, 1.1); last = q; } }
            for (let u = -w + 3; u < w - 2; u += 7) { const a = on(p.x + u, p.z - d + 1), b = on(p.x + u, p.z + d - 1); loose.line(a, b, GOLD, k * .45, 1); }
            const s = (p.t * 18) % (4 * w) - w; if (s < w - 1) for (let v = -d + 1.5; v < d - 1; v += 3.6) loose.line(on(p.x + Math.max(-w + 1, s - 5), p.z + v), on(p.x + Math.min(w - 1, s), p.z + v), SPARK, k, 1.6);
            for (const [u, v] of [[-.3, -.2], [.35, .3]]) { const c = on(p.x + u * w, p.z + v * d, .35); pad(c, 1.4, INK.u, k * .7); pad(c, .6, INK.c, k * .8 * (Math.sin(p.t * 3 + u * 9) > 0 ? 1 : .3)); } } },
    // A strip of the land slips sideways for a moment and snaps back.
    slip: { off: [0, 6], r: 2, tall: 0, sight: 420, make(p) { p.items = []; p.o = rand() * 5; },
        tick(p) { const c = (p.t + p.o) % 2.6; if (c > .55) return; const f = flight, j = Math.floor(p.t * 7); f.slip = [p.x, p.z + (hash(j, 1, 6) - .5) * 40, 160, 5 + hash(Math.floor((p.t + p.o) / 2.6), 2, 6) * 9, (hash(j, 3, 6) < .5 ? -1 : 1) * (4 + hash(j, 4, 6) * 6)]; f.slipT = f.time; } },
    // Horses walking that now and then skip back a step, as if the world lost a moment.
    stutter: { off: [12, 28], r: 6, tall: 3, sight: 260, make(p) { p.go = p.h + (rand() < .5 ? 1.3 : -1.3); const n = 2 + Math.floor(rand() * 3); p.herd = Array.from({ length: n }, (_, i) => ({ m: 'horseWalk', x: p.x, y: p.y, z: p.z, s: 1, yaw: p.go, ink: INK.w, step: rand(), back: 0, u: i * 4 - 4, v: (rand() - .5) * 5, o: rand() * 4 })); p.items = p.herd.slice(); },
        tick(p, k, dt) { const W = flight.world, [bx, bz] = ahead(p.go); p.items = []; for (const q of p.herd) { const c = (p.t + q.o) % 4.2; if (c < dt * 1.01) q.back += 2.4; const d = p.t * 3.2 - q.back + q.u - 12; q.x = p.x + bx * d - bz * q.v; q.z = p.z + bz * d + bx * q.v; q.y = W.surface(q.x, q.z); q.step = c < .25 ? q.step : (q.step + dt * 1.25) % 1; p.items.push(q); if (c < .25) ghosts(q, k, p.items); } } }
});
Object.assign(LANDS, { board: 'treeglitch treeglitch treeglitch tear tear slip slip stutter leds fan spark bugs inspect lone lone lone wing', chipset: 'glitch glitch tear tear slip treeglitch treeglitch leds leds fan spark inspect bugs lone' });
// ---------- The rain of code ----------
// Columns of glyphs falling slowly through the air over the land, a white head and a green tail fading behind it, the glyphs changing as they go.
// Each glyph is a few strokes on a grid three wide and four high, facing us.
const GLYPHS = ['0010 0212 1113', '0002 0222 0121', '1013 0020 0323', '0222 2023 0103', '0020 1013 0123', '0003 0222 2123', '1012 0222 0313', '0020 2023 1113 0222', '0003 0020 0222', '1013 0121 0323 2123', '0020 2022 0222 1213', '0012 1022 1213 0323', '0222 1013 2023', '0010 1213 0123 2223', '1013 0121 2123', '0023 0020 2003'].map(g => g.split(' ').map(q => [...q].map(Number)));
const RAIN = [.25, 1, .45], HEAD = [.8, 1, .85];
function rain(light) {
    const f = flight, W = f.world, C = 46, R = 9, ci = Math.floor(f.x / C), cj = Math.floor(f.z / C), T = f.time, [rx, rz] = quad(), G = 5.6;
    for (let i = ci - R; i <= ci + R; i++) for (let j = cj - R; j <= cj + R; j++) { const h = q => hash(i, j, W.seed * 3 + 70 + q); if (h(0) > .19) continue;
        const x = (i + .2 + .6 * h(1)) * C, z = (j + .2 + .6 * h(2)) * C, d = Math.hypot(x - f.x, z - f.z), share = boardShare(W, x, z); if (share < .3 || d < 35 || !boardFree(x, z, 8)) continue;
        const k = smooth(.3, .7, share) * smooth(420, 330, d) * smooth(35, 70, d) * light * f.ground; if (k < .02) continue;
        const ground = W.surface(x, z), top = ground + 55 + h(3) * 60, n = Math.floor((top - ground) / G), rate = 2.2 + h(4) * 2.6, tail = 9 + Math.floor(h(5) * 12), head = Math.floor(T * rate + h(6) * 400) % (n + tail + 6);
        for (let m = Math.max(0, head - tail); m <= Math.min(head, n - 1); m++) { const age = head - m, b = age === 0 ? 1 : (1 - age / tail) * .75, y = top - m * G, g = GLYPHS[Math.floor(hash(i * 31 + m, j, Math.floor(T * (age ? .6 : 6) + h(7) * 9)) * GLYPHS.length)], s = 1.25, ink = age ? RAIN : HEAD;
            for (const [a0, b0, a1, b1] of g) loose.line([x + rx * (a0 - 1) * s, y - b0 * s, z + rz * (a0 - 1) * s], [x + rx * (a1 - 1) * s, y - b1 * s, z + rz * (a1 - 1) * s], ink, k * b, 1.5); } }
}
// Traces are drawn each frame, alongside the giant.
{ const own = moveTitan; moveTitan = (dt, all, light) => { own(dt, all, light); traces(dt, light); if (!(flight.phase === 'space' || flight.phase === 'gate')) rain(light); }; }
