'use strict';
// Boneyard, made over: the graveyard of giants. Hills of red, orange and gold rock in bands, worn into gullies, and between them open sand with what is left of the dead
// standing out of it: chests as big as houses, groves of tusks, backbones, skulls that light up as we come by. A few great things, well apart, in place of a litter of small ones.
(() => {
    const BONES = COUNTRY.bones, BAD = COUNTRY.badlands, BONE = BUILD.BONE, WOOD = [.6, .16, 1], FIRE = [0, .95, 1], { fromWay, steepAt, redo } = TRANSY;
    const small = [['loneSkull0', .5, 2.2, .8, 'A'], ['loneSkull1', .5, 2.1, .7, 'A'], ['longBone1', .5, 2.2, .8, 'A'], ['longBone0', .5, 2.4, .9, 'A'], ['ribs1', .4, 2, .6, 'A', 6]];
    Object.assign(BONES, { bony: true, density: 1.5, clump: .5, hills: .5, scenery: [...small, ...rocks(1.2, 1.6)], height: (x, z, s) => dunes(x / 1.7, z / 1.7, s) * .9 + country(x, z, s) * .6, total: 0 });
    Object.assign(BAD, { bony: true, density: 2.2, clump: .46, hills: 1, scenery: [...[0, 1, 2, 3].map(i => ['hoodoo' + i, .4, 1.5, 1.1, 'p', 4]), ['hoodoo4', .3, 1.5, .8, 'p', 7], ['hoodoo5', .3, 1.5, .8, 'p', 8], ['hoodoo6', .22, 1.6, .9, 'p', 9], ['hoodoo7', .3, 1.8, 1.2, 'p', 8], ['fossilCliff0', .2, 1.3, .5, 'p', 17], ['fossilCliff1', .2, 1.3, .5, 'p', 17], ['fossil0', .16, 1.3, .7, 'p', 5], ['fossil1', .12, 1.3, .4, 'p', 7], ['fossil3', .1, 1.3, .4, 'p', 7], ['fossil4', .1, 1.3, .4, 'p', 7], ...small, ...rocks(1.6, 1.6)], height: (x, z, s) => country(x, z, s) * .8 + canyons(x, z, s) * .5, total: 0 });
    const share = (W, x, z) => { const [a, b, t] = W.country(x, z); return (a.bony ? 1 - t : 0) + (b.bony ? t : 0); };

    // ---------- The hills ----------
    // Long ridges cut by gullies, their sides in steps where the harder bands stand out. They keep back from the way, and from anything built.
    const STEP_UP = 13, NEAR = 26, FAR = 84;
    const hill = (x, z, s) => { const wx = x + 34 * noise(x / 120, z / 120, s + 81), wz = z + 34 * noise(x / 120, z / 120, s + 82), a = 1 - Math.abs(noise(wx / 235, wz / 235, s + 83)) * 2.1, b = noise(x / 520, z / 520, s + 84), k = smooth(.42, .95, a) * smooth(-.35, .3, b); if (k <= 0) return 0;
        const h = k * (62 + 44 * noise(x / 300, z / 300, s + 85)) - 15 * k * (1 - Math.min(1, Math.abs(noise(x / 34, z / 34, s + 86)) * 3.4)) * smooth(0, .5, 1 - k + .35); if (h <= 0) return 0; const t = h / STEP_UP, f = t - Math.floor(t); return STEP_UP * (Math.floor(t) + mix(f, smooth(.2, .75, f), .8)); };
    const raise = (W, x, z) => { const [a, b, t] = W.country(x, z), k = (a.hills || 0) * (1 - t) + (b.hills || 0) * t; if (k < .02) return 0; let h = hill(x, z, W.seed) * k; if (h < .1) return 0;
        const L = W.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL)); if (L) h *= smooth(L.flat * (L.titan ? 1.6 : 1.15), L.flat * (L.titan ? 2.6 : 2), Math.hypot(x - L.x, z - L.z)); if (h < .1) return 0;
        const flat = W.flats.get(Math.floor(x / 64) + ',' + Math.floor(z / 64)); if (flat) for (const q of flat) h *= smooth(q[2], q[3] + 14, Math.hypot(x - q[0], z - q[1])); for (const [px, pz, r] of plots) h *= smooth(r, r + 90, Math.hypot(x - px, z - pz));
        return h > .1 ? h * smooth(NEAR, FAR, fromWay(x, z)) : 0; };
    let plots = []; const shape = World.prototype.shape; World.prototype.shape = function (x, z) { const h = shape.call(this, x, z); return h + raise(this, x, z); };
    const R = FAR + CELL, forget = (W, x, z) => { for (let i = Math.floor((x - R) / CELL); i <= (x + R) / CELL + 1; i++) for (let j = Math.floor((z - R) / CELL); j <= (z + R) / CELL + 1; j++) W.nodes.delete(i * 67108864 + j); };
    const lay = layWay; layWay = function () { const W = flight.world, n0 = way.first + way.points.length; lay(); if (!W) return; for (let n = Math.max(way.first, n0 - 1); n < way.first + way.points.length; n++) { const p = way.points[n - way.first]; if (n % 3 === 0 && share(W, p[0], p[1]) > .005) forget(W, p[0], p[1]); } };
    // The rock in its bands: orange sand below, then red, gold and pale stripes up the sides of the hills, always at the same heights.
    const BANDS = [[1, .36, .02], [1, .1, .03], [1, .42, .03], [1, .78, .08], [1, .16, .04], [1, .5, .04], [1, .86, .55], [1, .12, .04]], SAND = [1, .4, .04];
    const paint = World.prototype.paint; World.prototype.paint = function (x, z, h, out, cell) { const r = paint.call(this, x, z, h, out, cell); if (out[3] < .1 || out[3] > .4 || share(this, x, z) < .3) return r; const up = raise(this, x, z), t = up / 8.5, i = Math.floor(t), A = BANDS[i % 8], B = BANDS[(i + 1) % 8], f = smooth(.55, .95, t - i), k = smooth(3, 8, up); for (let q = 0; q < 3; q++) out[q] = mix(SAND[q], mix(A[q], B[q], f), k); out[3] = .45; return r; };

    // ---------- What stands out of the sand ----------
    // One group to a square of country, seen from a long way off. Worked out once the way past it is known, so that it stands beside it.
    const CELLS = 265, SEEN = 1150; let graves = new Map(), of = null;
    const KINDS = [['giant', .2], ['chest', .14], ['rows', .1], ['tusks', .16], ['skull', .12], ['spine', .1], ['hands', .08], ['trees', .1]];
    const facing = (x, z, h) => { let best = 1e12, at = -1; way.points.forEach((p, n) => { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < best) { best = d; at = n; } }); const p = way.points[Math.max(0, at - 28)]; return p ? Math.atan2(p[0] - x, -(p[1] - z)) : h; };      // towards us as we come up to it
    const dig = (W, i, j) => {
        const r = randomFrom(hash(i, j, W.seed + 940) * 4e9), x = (i + .15 + r() * .7) * CELLS, z = (j + .15 + r() * .7) * CELLS; if (share(W, x, z) < .98) return null; let q = r(), kind = null; for (const [k, p] of KINDS) if ((q -= p) < 0) { kind = k; break; } if (!kind) return null;
        const a = r() * TAU, items = [], tops = [], put = (m, dx, dz, s, yaw, ink = BONE, sink = 0) => { const X = x + dx, Z = z + dz, w = MODELS[m].wide * s * .3, h = Math.min(W.height(X, Z), W.height(X + w, Z), W.height(X - w, Z), W.height(X, Z + w), W.height(X, Z - w)); items.push({ m, x: X, z: Z, y: h - sink, s, yaw, ink, step: 0, far: true }); return items[items.length - 1]; }, along = (d, o) => [Math.sin(a) * d + Math.cos(a) * o, -Math.cos(a) * d + Math.sin(a) * o];
        const s = .95 + r() * r() * 1.0, k = r(); let room = 20;
        if (kind === 'giant') room = 58 * s; else if (kind === 'chest') room = 40 * s; else if (kind === 'rows') room = 32 * s; else if (kind === 'tusks') room = 36; else if (kind === 'skull') room = 24 * s; else if (kind === 'spine') room = 46 * s; else if (kind === 'hands') room = 18; else room = 34;
        if (fromWay(x, z) < room * .8 + 20) return null; const L = W.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL)); if (L && Math.hypot(x - L.x, z - L.z) < L.flat * (L.titan ? 1.5 : 1.15) + room) return null; const T = stage.titan; if (T && Math.hypot(x - T.x, z - T.z) < (T.flat || 300) + room) return null;
        if (raise(W, x, z) > 5) { if (kind !== 'trees' && kind !== 'hands' && kind !== 'skull') return null; room *= .5; } if (steepAt(W, x, z, 9) > .55) return null; if (plots.some(p => Math.hypot(x - p[0], z - p[1]) < p[2] + room)) return null;
        if (kind === 'giant') { put('greatRibs' + Math.floor(k * 3), 0, 0, 1.15 * s, a); const [hx, hz] = along(64 * s, 3 * s); if (raise(W, x + hx, z + hz) < 2 && fromWay(x + hx, z + hz) > 30) put('sunkSkull' + Math.floor(r() * 2), hx, hz, 15 * s, facing(x + hx, z + hz, a)).eyes = true; const e = r() < .5 ? -1 : 1, [ax, az] = along(8 * s, e * 46 * s); if (raise(W, x + ax, z + az) < 2 && fromWay(x + ax, z + az) > 26) put('graspHand' + (r() < .5 ? 1 : 0), ax, az, 1.25 * s, a + r() * 2, BONE, 2); const [lx, lz] = along(-60 * s, 0); if (raise(W, x + lx, z + lz) < 2 && fromWay(x + lx, z + lz) > 40 && r() < .6) put('spineRow0', lx, lz, .7 * s, a, BONE, 1); }
        else if (kind === 'chest') put('greatRibs' + Math.floor(k * 3), 0, 0, 1.3 * s, a); else if (kind === 'rows') put('ribRow' + (k < .5 ? 0 : 1), 0, 0, 1.25 * s, a); else if (kind === 'spine') put('spineRow' + (k < .5 ? 0 : 1), 0, 0, 1.15 * s, a);
        else if (kind === 'skull') put('sunkSkull' + Math.floor(k * 3), 0, 0, 16 + 12 * r(), facing(x, z, a) + (r() - .5) * .5).eyes = k < .66;      // looking our way
        else if (kind === 'hands') { put('graspHand0', 0, 0, 1.1 + r() * .7, a, BONE, 1); if (k < .5) { const [bx, bz] = along(0, 19); put('graspHand1', bx, bz, 1 + r() * .6, a + .6, BONE, 1); } }
        else { const n = kind === 'tusks' ? 5 + Math.floor(k * 4) : 4 + Math.floor(k * 4); for (let v = 0; v < n; v++) { const b = v / n * TAU + r(), d = v ? 12 + r() * 22 : 0, X = Math.cos(b) * d, Z = Math.sin(b) * d; if (fromWay(x + X, z + Z) < 20) continue; if (kind === 'tusks') put('greatTusk' + v % 3, X, Z, .75 + r() * 1.05, a + (r() - .5) * .9); else put('gallowsTree' + v % 2, X, Z, .9 + r() * .9, r() * TAU, WOOD, .3); } }
        for (const q of items) { const M = MODELS[q.m]; if (/^(greatRibs|ribRow|spineRow)/.test(q.m)) for (let v = -4; v <= 4; v++) { const l = v / 8 * M.deep * q.s; if (fromWay(q.x - Math.sin(q.yaw) * l, q.z + Math.cos(q.yaw) * l) < 19 * q.s + 9) return null; } }      // the whole length of it clear of our way, not only its middle
        return { x, z, r: room, t: 0, items, top: Math.max(...items.map(q => q.y + MODELS[q.m].high * q.s)) };
    };
    const near_ = (x, z, fn) => { const ci = Math.floor(x / CELLS), cj = Math.floor(z / CELLS); for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const G = graves.get(i + ',' + j); if (G) fn(G); } };
    const clear = stage.clear; stage.clear = q => { if (clear(q)) return true; let hit = false; near_(q.x, q.z, G => { if (Math.hypot(q.x - G.x, q.z - G.z) < G.r + (q.big || 0) + 2) hit = true; }); return hit; };
    const over = builtOver; builtOver = (x, z) => { let y = over(x, z); near_(x, z, G => { if (Math.hypot(x - G.x, z - G.z) < G.r) y = Math.max(y, G.top + 3); }); return y; };
    const turn = turnTo; turnTo = function (to, soon) { turn(to, soon); if (soon) graves = new Map(); };
    FRAME.push((dt, light) => {
        const f = flight, W = f.world; if (!W) return; if (of !== W) { of = W; graves = new Map(); } if ((f.below || 0) > .2 || share(W, f.x, f.z) + share(W, ...onWay(way.at + 700)) < .1) return; if (graves.size > 900) graves = new Map();
        const [ax, az] = ahead(f.heading), n = Math.ceil(SEEN / CELLS), ci = Math.floor(f.x / CELLS), cj = Math.floor(f.z / CELLS);
        for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) {
            const mx = (i + .5) * CELLS - f.x, mz = (j + .5) * CELLS - f.z, d = Math.hypot(mx, mz), on = mx * ax + mz * az; if (d > SEEN || on < -CELLS) continue; const key = i + ',' + j; let G = graves.get(key); if (G === undefined) { graves.set(key, G = dig(W, i, j)); if (G && f.time < 3) G.t = 9; } if (!G) continue;
            G.t += dt; if (on + CELLS * .8 < Math.abs(mx * az - mz * ax) * .6 - CELLS) continue; const k = light * smooth(0, 2, G.t);
            for (const q of G.items) { q.bright = k * smooth(SEEN, SEEN * .74, Math.hypot(q.x - f.x, q.z - f.z)); HEAVEN.extra.push(q); if (q.eyes) eyes(q, dt, k); } } });
    // The tyrant's skull among the landmarks has the same fire in it.
    FRAME.push((dt, light) => { const f = flight, W = f.world, i = Math.floor(f.x / LAND_CELL), j = Math.floor(f.z / LAND_CELL); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const L = W.landmark(i + a, j + b); if (L && L.items && L.items[0]?.m === 'greatSkull') eyes(L.items[0], dt, light); } });
    // Cold fire wakes in a skull's eyes as we come near it, and goes out again behind us.
    const eyes = (q, dt, k) => { const f = flight, d = Math.hypot(q.x - f.x, q.z - f.z); q.lit = clamp((q.lit || 0) + (d < 330 ? dt * .9 : -dt), 0, 1); if (q.lit <= 0) return; for (const p of MODELS[q.m].eyes) { const at = onModel(q, ...p); flame(at, q.s * .3, k * q.lit, q.x + p[0], FIRE); } };
    // A small fire: a few tongues of flame, never the same twice, always turned to us.
    const flame = (p, r, k, seed, ink, n = 4) => { const [rx, rz] = beside(), T = flight.time * 9 + seed * 7; for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, h = r * (1.5 - Math.abs(u)) * (.75 + .35 * Math.sin(T + i * 2.1)), w = r * .5, b = u * r * .7, s = .25 * r * Math.sin(T * .7 + i); const at = (o, y) => [p[0] + rx * o, p[1] + y - r * .55, p[2] + rz * o]; loose.line(at(b - w * .5, 0), at(b + s, h), ink, k); loose.line(at(b + s, h), at(b + w * .5, 0), ink, k); } };
    window.GRAVES = { share, BONE, WOOD, FIRE, flame, raise, forget, plot: at => { plots = at; graves = new Map([...graves].filter(([, G]) => G && !at.some(p => Math.hypot(G.x - p[0], G.z - p[1]) < p[2] + G.r))); }, get all() { return graves; } };
})();
