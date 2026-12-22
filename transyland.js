'use strict';
// Transylvania, made over: a pass winding between crags like broken teeth, black pine forest in thick stands with open ground between,
// groves of dead trees, a huge full moon low over it all. Purple rock, orange dead wood and windows, blood red, and green for anything unearthly.
// The crags are kept back from the way as it is laid, as the fjords' cliffs are, so they stand close on either side and never across it.
// It adds to the tables in world.js, route.js, stage.js and night.js, so it comes after them.
(() => {
    INK.Z = [.52, .14, 1];      // the land's own purple
    INK.x = [.02, .46, .15];      // black pine: a deep green
    INK.W = [1, .45, .08];      // dead wood, orange as a pumpkin
    const CRAGS = COUNTRY.crags, HOLLOW = COUNTRY.hollow, PURPLE = INK.Z, HIGH = [.2, .3, 1], BLOOD = [1, .06, .12];
    // ---------- The crags ----------
    // Each is a single tall tooth of rock, steep all round, ridged down its sides and leaning a little.
    const CELLS = 205;
    const tooth = (i, j, s, o) => { const q = k => hash(i, j, s + 700 + k); if (q(1) > o.share) return null; const big = q(2); return { x: (i + .2 + q(3) * .6) * CELLS, z: (j + .2 + q(4) * .6) * CELLS, r: 52 + big * 46, h: o.tall[0] + big * big * (o.tall[1] - o.tall[0]) + q(5) * 14, a: q(6) * TAU, n: 3 + Math.floor(q(7) * 3) }; };
    const teeth = (x, z, s, o) => { let h = 0; const ci = Math.floor(x / CELLS), cj = Math.floor(z / CELLS); for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const T = tooth(i, j, s, o); if (!T) continue; const dx = x - T.x, dz = z - T.z, d0 = Math.hypot(dx, dz) / T.r; if (d0 > 1.5) continue;
            const d = d0 * (1 + .2 * Math.cos(Math.atan2(dz, dx) * T.n + T.a) + .16 * noise(x / 30, z / 30, s + 71)); if (d < 1) h = Math.max(h, T.h * Math.pow(1 - d, 1.7) * (1 - .3 * Math.abs(noise(x / 27, z / 27, s + 72)) * smooth(.05, .3, d))); } return h; };
    const low = (x, z, s, k) => country(x, z, s) * k;
    CRAGS.teeth = { share: .88, tall: [85, 215] }; HOLLOW.teeth = { share: .34, tall: [70, 160] };
    Object.assign(CRAGS, { spook: true, water: -13, height: (x, z, s) => low(x, z, s, .62) + canyons(x, z, s) * .35, density: 5, clump: .5, scenery: [['pineTall', 6, 2.6, 1.3, 'x'], ['pineBroad', 2, 2.4, 1.2, 'x']], animals: ['wolf'], view: 480 });
    Object.assign(HOLLOW, { spook: true, water: -13, height: (x, z, s) => low(x, z, s, .7) + canyons(x, z, s) * .45, density: 5, clump: .5, scenery: [['pineTall', 5, 2.4, 1.2, 'x'], ['oak', 1, 1, .5, 'x']], animals: ['wolf', 'wolf', 'horse'] });
    PLANETS.find(P => P.name === 'Transylvania').ink = 'Z';

    // How far a spot is from the way, from a coarse index of its points, rebuilt whenever the way changes.
    const CW = 108; let index = new Map(), mark = '';
    const fromWay = (x, z) => {
        const P = way.points, key = way.first + ':' + P.length + ':' + (P.length ? P[0][0] : 0); if (key !== mark) { mark = key; index = new Map(); for (let i = 0; i < P.length; i++) { const k = Math.floor(P[i][0] / CW) * 65536 + Math.floor(P[i][1] / CW); (index.get(k) || index.set(k, []).get(k)).push(P[i]); } }
        const ci = Math.floor(x / CW), cj = Math.floor(z / CW); let d2 = 1e12; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = index.get((ci + a) * 65536 + cj + b); if (L) for (const q of L) { const e = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (e < d2) d2 = e; } }
        return Math.sqrt(d2);
    };
    const share = (W, x, z) => { const [a, b, t] = W.country(x, z); return (a.spook ? 1 - t : 0) + (b.spook ? t : 0); };
    const NEAR = 24, FAR = 62;
    // The crags stand on the land wherever it is Transylvania, sinking to nothing beside the way and round anything built.
    const raise = (W, x, z) => { const [a, b, t] = W.country(x, z), s = W.seed; let h = 0; if (a.teeth && t < 1) h += teeth(x, z, s, a.teeth) * (1 - t); if (b.teeth && t > 0) h += teeth(x, z, s, b.teeth) * t; if (h < .1) return 0;
        const L = W.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL)); if (L) h *= smooth(L.flat * 1.2, L.flat * 2.2, Math.hypot(x - L.x, z - L.z)); if (h < .1) return 0;
        const flat = W.flats.get(Math.floor(x / 64) + ',' + Math.floor(z / 64)); if (flat) for (const q of flat) h *= smooth(q[2], q[3] + 14, Math.hypot(x - q[0], z - q[1]));
        if (W.glades) for (const G of W.glades) { const ex = G.x1 - G.x0, ez = G.z1 - G.z0, u = clamp(((x - G.x0) * ex + (z - G.z0) * ez) / (ex * ex + ez * ez || 1), 0, 1); h *= smooth(G.r0, G.r1, Math.hypot(x - G.x0 - ex * u, z - G.z0 - ez * u)); }
        return h > .1 ? h * smooth(NEAR, FAR, fromWay(x, z)) : 0; };
    const shape = World.prototype.shape; World.prototype.shape = function (x, z) { const h = shape.call(this, x, z); return h + raise(this, x, z); };
    const steepAt = (W, x, z, e = 3) => { const h = W.height(x, z); return Math.max(Math.abs(W.height(x + e, z) - h), Math.abs(W.height(x - e, z) - h), Math.abs(W.height(x, z + e) - h), Math.abs(W.height(x, z - e) - h)) / e; };
    const R = FAR + CELL, forget = (W, x, z) => { for (let i = Math.floor((x - R) / CELL); i <= (x + R) / CELL + 1; i++) for (let j = Math.floor((z - R) / CELL); j <= (z + R) / CELL + 1; j++) W.nodes.delete(i * 67108864 + j); };
    const lay = layWay; layWay = function () { const W = flight.world, n0 = way.first + way.points.length; lay(); if (!W) return; for (let n = Math.max(way.first, n0 - 1); n < way.first + way.points.length; n++) { const p = way.points[n - way.first]; if (n % 3 === 0 && share(W, p[0], p[1]) > .005) forget(W, p[0], p[1]); } };
    // A glade: a strip of the country where no crag stands, made for whatever is about to walk or be built there. a and b are its ends.
    const redo = (W, x0, z0, x1, z1) => { for (let i = Math.floor(x0 / CELL); i <= x1 / CELL + 1; i++) for (let j = Math.floor(z0 / CELL); j <= z1 / CELL + 1; j++) W.nodes.delete(i * 67108864 + j); (W.dirty ||= []).push([x0, z0, x1, z1]); for (let i = Math.floor(x0 / PATCH); i <= x1 / PATCH; i++) for (let j = Math.floor(z0 / PATCH); j <= z1 / PATCH; j++) W.patches.delete(i + ',' + j); };
    const glade = (a, b, r0, r1) => { const W = flight.world; (W.glades ||= []).push({ x0: a[0], z0: a[1], x1: b[0], z1: b[1], r0, r1 }); if (W.glades.length > 14) W.glades.shift(); redo(W, Math.min(a[0], b[0]) - r1, Math.min(a[1], b[1]) - r1, Math.max(a[0], b[0]) + r1, Math.max(a[1], b[1]) + r1); };
    const off = (s, o) => { const [x, z, h] = onWay(s), [ax, az] = ahead(h); return [x - az * o, z + ax * o]; };
    // The colours: purple ground, the crags going to a cold blue as they rise, and blood red at the very tips.
    const paint = World.prototype.paint; World.prototype.paint = function (x, z, h, out, cell) {
        const r = paint.call(this, x, z, h, out, cell); if (out[3] < .1 || out[3] > .4 || share(this, x, z) < .3) return r; const up = h - low(x, z, this.seed, .62), u = smooth(16, 60, up);
        for (let i = 0; i < 3; i++) out[i] = mix(PURPLE[i], HIGH[i], u); out[3] = .45; return r; };

    // ---------- What grows ----------
    // The forest stands in dense dark blocks with nothing at all between them, and here and there a grove of great dead trees.
    const patch = World.prototype.patch; World.prototype.patch = function (i, j) {
        const S = PATCH, [a, b, t] = this.country((i + .5) * S, (j + .5) * S), K = t < .5 ? a : b; if (!K.spook || !(a.spook && b.spook)) return patch.call(this, i, j);
        const key = i + ',' + j; let list = this.patches.get(key); if (list) return list; list = []; const r = randomFrom(hash(i, j, this.seed + 91) * 4e9), W = this, s = W.seed, G = 6;
        const add = (m, x, z, size, ink, deepest) => { const L = W.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL)); if (L && Math.hypot(x - L.x, z - L.z) < L.flat * 1.05) return; const h = W.height(x, z); if (h < W.water(x, z) + .4) return; const lowest = Math.min(h, W.height(x + 2, z), W.height(x - 2, z), W.height(x, z + 2), W.height(x, z - 2)); if (h - lowest > deepest) return; const M = MODELS[m]; list.push({ m, x, z, y: lowest - M.low * size - .1, yaw: r() * TAU, s: size, ink: INK[ink], big: M.wide * size * .5, step: 0 }); };
        for (let u = 0; u < G; u++) for (let v = 0; v < G; v++) { const x = (i + (u + .15 + r() * .7) / G) * S, z = (j + (v + .15 + r() * .7) / G) * S, wood = noise(x / 135, z / 135, s + 61) + .25 * noise(x / 40, z / 40, s + 62), k = r(), m = r(), size = 2 + r() * 1.5; if (wood > (K === CRAGS ? .16 : .3) && k < .82) add(m < .7 ? 'pineTall' : 'pineBroad', x, z, size, 'x', 1.25); }
        if (noise((i + .5) * S / 260, (j + .5) * S / 260, s + 63) > (K === CRAGS ? .38 : .14) && noise((i + .5) * S / 135, (j + .5) * S / 135, s + 61) < .12) { const n = 2 + Math.floor(r() * 4); for (let q = 0; q < n; q++) add('deadwood' + Math.floor(r() * 3), (i + .2 + r() * .6) * S, (j + .2 + r() * .6) * S, 2 + r() * 1.2, 'W', 1.6); }
        this.patches.set(key, list); return list; };
    PASSAGES.darkPines = { ...PASSAGES.pines, ink: 'x' }; PASSAGES.darkOaks = { ...PASSAGES.oaks, ink: 'x' }; PASSAGES.deadAve.ink = 'W';

    // ---------- The moon ----------
    // Full, huge and low, its seas and craters drawn on it, where the other lands have their small wire moons.
    const MOON = { up: 0, az: 0, el: .135, r: .15, ink: [1, .93, .62] }, seas = [[-.34, .32, .33, .2, .3], [.24, .46, .2, .13, -.4], [.4, .04, .26, .2, .8], [-.1, -.1, .15, .1, 0]], pits = [[-.5, -.35, .12], [.1, -.56, .17], [.52, -.42, .09], [-.68, .02, .08], [.02, .76, .07], [-.2, -.72, .07]];
    FRAME.push(dt => { const f = flight, W = f.world, [P, Q, t] = W.leg(-f.z), want = f.phase === 'cruise' ? (P.kinds[0].spook ? 1 - t : 0) + (Q.kinds[0].spook ? t : 0) : 0; if (!MOON.up && want > 0) MOON.az = f.heading + .3;
        MOON.up = f.time < 2 ? want : MOON.up + (want - MOON.up) * Math.min(1, dt * .35); f.fullMoon = MOON.up; if (MOON.up < .01) { MOON.up = 0; return; }
        MOON.az += wrap(f.heading + .36 * Math.sin(f.time * .021 + 1) - MOON.az) * Math.min(1, dt * .06);      // it keeps ahead of us, now to one side of our way and now the other
        const { shade, lines } = sky.layer(), el = MOON.el - .55 * (1 - MOON.up), at = (u, v) => direction(MOON.az + u * MOON.r / Math.cos(el + v * MOON.r), el + v * MOON.r), N = 48, k = MOON.up, ink = MOON.ink, c = at(0, 0);
        const oval = (x, y, a, b, turn, n, k, w) => { let last = null; for (let i = 0; i <= n; i++) { const q = i / n * TAU, u = Math.cos(q) * a, v = Math.sin(q) * b, p = at(x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)); if (last) lines.line(last, p, ink, k, w); last = p; } };
        for (let i = 0; i < N; i++) shade.triangle(c, at(Math.cos(i / N * TAU), Math.sin(i / N * TAU)), at(Math.cos((i + 1) / N * TAU), Math.sin((i + 1) / N * TAU)));
        for (let i = -15; i <= 15; i++) { const v = i / 16, w = Math.sqrt(1 - v * v); lines.line(at(-w, v), at(w, v), ink, .2 * k, 1.4); }      // its face, scanned in
        oval(0, 0, 1, 1, 0, N, k * 1.25, 2.4); for (const [x, y, a, b, q] of seas) oval(x, y, a, b, q, 14, k * .6, 1.3); for (const [x, y, a] of pits) oval(x, y, a, a, 0, 9, k * .6, 1.2); });
    // ---------- Lightning ----------
    // A bolt out of the sky to a point: forked, white with blue branches. Made once, then drawn for as long as it lasts.
    const bolt = (x, y, z, up = 190) => { const pts = [[x, y, z]], forks = []; let sx = 0, sz = 0; const n = 13; for (let i = 1; i <= n; i++) { sx += (rand() - .5) * 17; sz += (rand() - .5) * 17; pts.push([x + sx, y + up * i / n, z + sz]); if (i > 3 && i < n - 1 && rand() < .4) { let [a, b, c] = pts[i]; const dx = (rand() - .5) * 26, dz = (rand() - .5) * 26, f = [[a, b, c]]; for (let k = 0; k < 4; k++) f.push([a += dx * (.6 + rand() * .6), b -= 8 + rand() * 9, c += dz * (.6 + rand() * .6)]); forks.push(f); } } return [pts, ...forks]; };
    const strike = (B, k) => B.forEach((P, w) => { for (let i = 1; i < P.length; i++) loose.line(P[i - 1], P[i], w ? [.4, .6, 1] : INK.w, k * (w ? .8 : 1.5), w ? 1.5 : 3); });
    const spark = (a, b, n, wild, ink, k, w = 1.5) => { let last = a; for (let i = 1; i <= n; i++) { const u = i / n, g = Math.sin(u * Math.PI) * wild, p = [0, 1, 2].map(q => mix(a[q], b[q], u) + (rand() - .5) * g + (q === 1 ? g * .5 : 0)); loose.line(last, p, ink, k, w); last = p; } };

    // ---------- The monster ----------
    // Tall as a tower, he comes lurching down the valley towards us, sparks jumping between the bolts in his neck, and as we go by he bends and gropes for us.
    CRAGS.giant = ['monster']; HOLLOW.giant = ['monster'];
    GIANTS.monster = { face: true, lasts: 75, off: [46, 60], start: 900, size: 5.6, speed: 10, ink: [.35, 1, .2], puff: true, glade: (s, o) => glade(off(s - 300, o * 1.1), off(s + 60, o * 1.1), 34, 78),
        act(g, q, gap, dt) { const near = smooth(150, 60, gap) * smooth(-40, 0, gap), face = Math.atan2(flight.x - g.x, -(flight.z - g.z)); g.reach = (g.reach || 0) + (near - (g.reach || 0)) * Math.min(1, dt * 1.2); q.yaw += wrap(face - q.yaw) * g.reach; q.tip = -.34 * g.reach;
            const k = q.bright * smooth(620, 420, gap); if (k > .02 && Math.sin(g.t * 2.3) + Math.sin(g.t * 5.1) > .3) for (let i = 0; i < 2; i++) { const a = onModel(q, -1.55, 12.4, .05), b = onModel(q, 1.55, 12.4, .05), c = onModel(q, 0, 16.6 + i, 0); spark(a, c, 5, 7, INK.c, k); spark(c, b, 5, 7, INK.c, k); } } };

    // ---------- The laboratory ----------
    QUIET.lab = { off: [62, 92], r: 12, tall: 60, sight: 720, slope: 99, blind: true, again: 110,
        make(p) { const W = flight.world, base = Math.max(W.height(p.x, p.z), W.water(p.x, p.z) + 1), y = base + 22; glade(off(p.s - 320, p.off * .8), [p.x, p.z], 26, 60); W.flatten(p.x, p.z, 15, 46, y); redo(W, p.x - 60, p.z - 60, p.x + 60, p.z + 60);
            Object.assign(p, { far: true, y, r0: 26, x0: p.x, z0: p.z, next: 1.5, on: 9 }); p.items = [{ m: 'labTower', x: p.x, z: p.z, y: y - .4, s: 1.45, yaw: p.face, ink: [.72, .76, 1], step: 0, far: true }]; },
        tick(p, k, dt) { const q = p.items[0], M = MODELS.labTower, a = onModel(q, ...M.ball[0]), b = onModel(q, ...M.ball[1]), rod = onModel(q, ...M.rod), hot = smooth(1.6, 0, p.on); p.on += dt;
            for (let i = 0; i < (hot > .1 ? 4 : 1); i++) if (hot > .1 || Math.sin(p.t * 3) + Math.sin(p.t * 7.3) > .1) spark(a, b, 8, 4 + hot * 6, i % 2 ? INK.w : INK.c, k * (.8 + hot), 1.8);
            if ((p.next -= dt) < 0) { p.next = 3 + rand() * 4; p.on = 0; p.bolt = bolt(...rod); }
            if (p.on < .5 && p.bolt) strike(p.bolt, k * (p.on < .08 ? 1 : p.on < .15 ? .2 : p.on < .32 ? .9 : .9 * (1 - (p.on - .32) / .18)));
            if (hot > .02) for (const s of [a, b]) spark(rod, s, 7, 6, INK.c, k * hot, 1.6); q.bright2 = 1; q.ink = hot > .5 ? [1, 1, 1] : [.72, .76, 1]; } };
    CRAGS.through = CRAGS.through; LANDS.crags = 'castle castle lab lab graveyard carriage owls ruin'; LANDS.hollow = 'graveyard graveyard castle lab carriage carriage owls';
    window.TRANSY = { share, fromWay, steepAt, forget, MOON, PURPLE, BLOOD, teeth };
})();
