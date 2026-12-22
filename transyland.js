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
        const L = W.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL)); if (L) h *= smooth(L.flat * (L.titan ? 1.9 : 1.2), L.flat * (L.titan ? 3.1 : 2.2), Math.hypot(x - L.x, z - L.z)); if (h < .1) return 0;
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
        const [ax, az] = ahead(f.heading), sight = [stage.titan && stage.titan.titan === 'vampCastle' && [stage.titan.x, stage.titan.z, 1700], ...stage.props.filter(p => p.kind === 'lab').map(p => [p.x, p.z, 650]), f.giant && f.giant.kind === 'monster' && [f.giant.x, f.giant.z, 650]].filter(q => { if (!q) return false; const dx = q[0] - f.x, dz = q[1] - f.z, d = Math.hypot(dx, dz); return d > 170 && d < q[2] && dx * ax + dz * az > d * .87; })[0];
        MOON.az += wrap((sight ? Math.atan2(sight[0] - f.x, -(sight[1] - f.z)) + .04 : f.heading + .36 * Math.sin(f.time * .021 + 1)) - MOON.az) * Math.min(1, dt * (sight ? .16 : .06));      // it keeps ahead of us, and slides round behind whatever is worth seeing against it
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
            if (hot > .02) for (const s of [a, b]) spark(rod, s, 7, 6, INK.c, k * hot, 1.6); q.ink = hot > .5 ? [1, 1, 1] : [.72, .76, 1]; } };
    LANDS.crags = 'mob carriage lab graveyard carriage castle owls ruin'; LANDS.hollow = 'mob graveyard carriage lab graveyard mob carriage castle owls';
    // ---------- The village ----------
    // A street of crooked houses to fly down, lamplit and red-windowed, and villages of the same round a leaning church. In both the chimneys smoke.
    INK.J = [1, .72, .22]; const HOUSES = ['crookHouse0', 'crookHouse1', 'crookHouse2', 'crookHouse3'], AMBER = INK.J;
    PASSAGES.crookStreet = { m: HOUSES, size: [1.75, .35], rows: [18.5, 36], gap: 17, ink: 'J', level: [44, 84], facing: .24, long: 64 };
    THROUGH.crags = CRAGS.through = ['darkPines', 'crookStreet', 'deadAve', 'crookStreet']; THROUGH.hollow = HOLLOW.through = ['crookStreet', 'darkOaks', 'crookStreet', 'graves', 'deadAve'];
    { const put = (L, m, a, d, s, yaw, ink) => ({ m, x: L.x + Math.cos(a) * d, z: L.z + Math.sin(a) * d, y: L.y - .25, yaw, s, ink }), pale = [.8, .84, 1];
      VILLAGES.hamlet = (L, r) => { const out = [put(L, 'leanChurch', 0, 1, 1.5, L.yaw, pale)]; for (let i = 0; i < 16; i++) { const a = r() * TAU, d = 17 + r() * 7; out.push(put(L, 'grave' + Math.floor(r() * 3), a, d, 2 + r() * .5, L.yaw + (r() - .5) * .4, pale)); }
          for (const [d, n, q] of [[34, 7, 0], [49, 10, .3]]) for (let i = 0; i < n; i++) if (r() > .1) { const a = (i + q + (r() - .5) * .3) / n * TAU; out.push(put(L, HOUSES[Math.floor(r() * 4)], a, d + (r() - .5) * 4, 1.7 + r() * .3, a - Math.PI / 2 + (r() - .5) * .3, AMBER)); }
          for (let i = 0; i < 2; i++) out.push(put(L, 'gibbet', r() * TAU, 41, 1.8, r() * TAU, [.5, .6, 1])); return out; }; LANDMARK.hamlet = [1, 60, 74, 'h']; CRAGS.landmarks = ['hamlet', 'crypt', 'hamlet', 'castle']; HOLLOW.landmarks = ['hamlet', 'hamlet', 'crypt', 'castle']; }
    const soaked = (W, x, z) => W.height(x, z) < W.water(x, z) + .3;
    // ---------- The mob ----------
    // Two dozen of them with torches and pitchforks, marching our way beside the way, on their way up to the castle.
    QUIET.mob = { off: [15, 24], r: 8, tall: 6, sight: 420, slope: .6, again: 60,
        make(p) { const W = flight.world, n = 24; for (let s = p.s - 30; s < p.s + 130; s += 10) { const [x, z] = off(s, p.off); if (soaked(W, x, z) || steepAt(W, x, z) > .8) return false; }
            p.items = Array.from({ length: n }, (_, i) => { const m = ['mobTorch', 'mobFork', 'mobWife', 'mobTorch', 'mobScythe', 'mobFork'][i % 6]; return { m, x: p.x, y: p.y, z: p.z, s: 1.85, yaw: p.h, ink: any([INK.r, INK.g, INK.y, INK.w, INK.b]), step: rand(), fa: -Math.floor(i / 3) * 5.6 - rand() * 2.6, ac: (i % 3 - 1) * 4.4 + (rand() - .5) * 2.4, q: rand() * 9, v: .92 + rand() * .16 }; }); p.to = p.s + 60; },
        tick(p, k, dt) { const W = flight.world; p.s += dt * 4.2; const [x, z] = off(p.s, p.off); p.x = x; p.z = z; p.y = W.height(x, z); for (const q of p.items) { const s = p.s + q.fa + 16 + Math.sin(p.t * .3 * q.v + q.q) * 1.2, [px, pz, h] = onWay(s), [ax, az] = ahead(h), o = p.off + q.ac; q.x = px - az * o; q.z = pz + ax * o; q.y = W.height(q.x, q.z); q.yaw = h + Math.sin(p.t * .9 + q.q) * .12; q.step = (p.t * 1.25 * q.v + q.q) % 1;
                const F = MODELS[q.m].flame; if (F) { const [a, b, c] = onModel(q, ...F); flames(a, b, c, 1.5, k * 1.2, q.q); } } } };
    // ---------- The coach ----------
    // Flat out down the valley, four in hand, the way we are going ourselves, the driver laying about him with the whip and a pack of wolves right behind.
    QUIET.carriage = { off: [11, 19], r: 6, tall: 5, sight: 430, slope: .7, again: 70,
        make(p) { const W = flight.world, smoothY = s => { let y = 0; for (let d = -9; d <= 9; d += 3) { const [x, z] = off(s + d, p.off); y += W.surface(x, z) / 7; } return y; }; for (let s = p.s - 40; s < p.s + 420; s += 12) { const [x, z] = off(s, p.off); if (soaked(W, x, z) || steepAt(W, x, z) > .85) return false; } if (within(p.s - 60, p.s + 330)) return false;
            p.lift = smoothY; p.going = 24; p.whip = 1; p.list = []; p.items = [{ m: 'coach', s: 1.7, ink: [1, .12, .14], step: 0, fa: 0, ac: 0 }, ...[[-1, 10.4], [1, 10.6], [-1, 15.6], [1, 15.9]].map(([l, d]) => ({ m: 'horse', s: 1.45, ink: INK.w, step: rand(), fa: d, ac: l * 1.35, horse: true })), ...Array.from({ length: 7 }, (_, i) => ({ m: 'wolf', s: 1.5, ink: any([[.35, .5, 1], [.6, .7, 1]]), step: rand(), fa: -13 - i * 3.4 - rand() * 2, ac: (i % 2 ? 1 : -1) * (1 + rand() * 3), wolf: true, q: rand() * 9 }))].map(q => ({ x: p.x, y: p.y, z: p.z, yaw: p.h, ...q })); },
        tick(p, k, dt) { const W = flight.world; p.s += dt * p.going; const [x, z] = off(p.s, p.off); p.x = x; p.z = z; p.y = W.height(x, z);
            for (const q of p.items) { const s = p.s + q.fa + (q.wolf ? Math.sin(p.t * .8 + q.q) * 2.2 : 0), [px, pz, h] = onWay(s), [ax, az] = ahead(h), o = p.off + q.ac + (q.wolf ? Math.sin(p.t * .55 + q.q * 2) * 1.6 : 0); q.x = px - az * o; q.z = pz + ax * o; q.yaw = h; q.step = (q.step + dt * (q.wolf ? 2.5 : q.horse ? 2.1 : .9)) % 1;
                if (q.wolf || q.horse) q.y = W.height(q.x, q.z); else { q.y = p.lift(s) + .12 * Math.abs(Math.sin(p.t * 9)); q.tip = Math.atan2(p.lift(s + 4) - p.lift(s - 4), 8); } }
            const C = p.items[0], L = p.items[3], seat = onModel(C, .4, 3.4, -2.2), lead = onModel(L, 0, 2.2, 0); p.whip += dt; if (p.whip > 1.1) p.whip = 0; const c = p.whip < .5 ? Math.sin(p.whip / .5 * Math.PI) : 0; let last = seat; for (let i = 1; i <= 8; i++) { const u = i / 8, q = [mix(seat[0], lead[0], u * (.35 + .65 * c)), mix(seat[1], lead[1], u * c) + Math.sin(u * Math.PI) * (3.4 - 1.6 * c), mix(seat[2], lead[2], u * (.35 + .65 * c))]; loose.line(last, q, INK.y, k, 1.3); last = q; } if (c > .93) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; loose.line(last, [last[0] + Math.cos(a) * .8, last[1] + Math.sin(a) * .8, last[2]], INK.w, k, 1.3); }
            for (const s of [-1, 1]) { const [lx, ly, lz] = onModel(C, s * .95, 2.2, -1.25); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + p.t; loose.line([lx, ly, lz], [lx + Math.cos(a) * .7, ly + Math.sin(a) * .7, lz + Math.sin(a) * .4], INK.y, k * .8, 1.2); } }
            if (rand() < .7) for (const s of [-1, 1]) { const [a, b, d] = onModel(C, s * 1.05, .1, 1.8), [ax, az] = ahead(C.yaw); p.list.push([a, b, d, -ax * 7 + (rand() - .5) * 5, 3 + rand() * 4, -az * 7 + (rand() - .5) * 5, 0]); }      // sparks off the wheels
            for (const b of p.list) { b[6] += dt; b[4] -= 14 * dt; b[0] += b[3] * dt; b[1] += b[4] * dt; b[2] += b[5] * dt; loose.line([b[0] - b[3] * .05, b[1] - b[4] * .05, b[2] - b[5] * .05], [b[0], b[1], b[2]], INK.o, k * (1 - b[6] / .7), 1.4); } p.list = p.list.filter(b => b[6] < .7); } };
    // ---------- Dracula's castle ----------
    // On a crag of its own, seen from miles off. Once the way past it is laid, its bridge is thrown across the gorge we fly along, to a rock on the far side.
    TITANS.crags = TITANS.hollow = ['vampCastle', 1.2, 48, 100]; const STONE = [.66, .7, 1], HIGHUP = 48;
    // One bat: two jagged wings beating, heading along (fx, fz).
    const bat = (x, y, z, fx, fz, flap, big, ink, k) => { const sx = -fz, sz = fx; for (const s of [-1, 1]) { const m = [x + sx * s * big * .8 + fx * .5 * big, y + flap * .4 + .25 * big, z + sz * s * big * .8 + fz * .5 * big], e = [x + sx * s * big * 1.8, y + flap, z + sz * s * big * 1.8]; loose.line([x, y, z], m, ink, k, 1.5); loose.line(m, e, ink, k, 1.5); loose.line(e, [x - fx * .4 * big, y, z - fz * .4 * big], ink, k * .8, 1.2); } };
    const bats = (list, k, big) => { const t = flight.time; for (const b of list) { const a = b.a + t * b.v, r = b.r * (1 + .15 * Math.sin(t * .6 + b.q)), dir = Math.sign(b.v); bat(b.x + Math.cos(a) * r, b.y + b.h + Math.sin(t * .7 + b.q) * 4, b.z + Math.sin(a) * r, -Math.sin(a) * dir, Math.cos(a) * dir, Math.sin(t * 8 + b.q) * .8 * big, big, BLOOD, k); } };
    FRAME.push((dt, light) => { const f = flight, L = stage.titan, W = f.world; if (!L || L.titan !== 'vampCastle') return;
        if (!L.ready) { L.ready = true; L.tint = STONE; L.y += HIGHUP; redo(W, L.x - 130, L.z - 130, L.x + 130, L.z + 130); L.bats = Array.from({ length: 30 }, () => ({ x: L.x + 8, z: L.z + 8, y: L.y + 62, a: rand() * TAU, r: 16 + rand() * 34, h: rand() * 50 - 14, v: (.25 + rand() * .3) * (rand() < .5 ? -1 : 1), q: rand() * 9 })); L.next = 2; L.on = 9; }
        if (!L.bridge) { const P = way.points, e = P[P.length - 1], end = Math.hypot(e[0] - L.x, e[1] - L.z); let d = 1e9, i = 0; P.forEach((p, n) => { const q = Math.hypot(p[0] - L.x, p[1] - L.z); if (q < d) { d = q; i = n; } }); if (d < 260 && end > d + 200) bridge(W, L, P[i], d, (way.first + i) * STEP); else if (d < 1e9 && end < 900) L.yaw = Math.atan2(e[0] - L.x, -(e[1] - L.z)); }
        const d = Math.hypot(L.x - f.x, L.z - f.z), k = light * (L.vis ?? 1) * smooth(0, 5, L.t); if (d < 700) bats(L.bats, k * smooth(700, 520, d), 2.6); if (d > 1700) return;
        L.on += dt; if ((L.next -= dt) < 0) { L.next = 4 + rand() * 7; L.on = 0; L.bolt = bolt(...onModel({ x: L.x, y: L.y - .4, z: L.z, yaw: L.yaw, s: L.size }, ...MODELS.vampCastle.peak), 260); } if (L.on < .5) strike(L.bolt, k * (L.on < .08 ? 1 : L.on < .15 ? .2 : L.on < .32 ? .9 : .9 * (1 - (L.on - .32) / .18))); });
    function bridge(W, L, P, D, s) {
        const nx = (P[0] - L.x) / D, nz = (P[1] - L.z) / D, y = L.y + .3, yaw = Math.atan2(nx, -nz), at = r => [L.x + nx * r, L.z + nz * r]; L.bridge = true; L.yaw = yaw; const items = [], put = (m, r, up = 0, ink = STONE, sz = 1) => { const [x, z] = at(r); return { m, x, z, y: y + up, s: sz, yaw: yaw + Math.PI / 2, ink, step: 0, far: true }; };
        if (D > 150) return;      // we went by too far off for a bridge to reach
        for (let r = D - 29 - 8; r > 34; r -= 16) items.push(put('bridgeArch', r)); items.push(put('bridgeSpan', D)); for (let i = 0; i < 2; i++) items.push(put('bridgeArch', D + 37 + i * 16));
        const [cx, cz] = at(D + 88), low = Math.min(W.surface(P[0], P[1]), y - 40); W.flatten(cx, cz, 30, 60, y - .3); for (let v = -60; v <= 60; v += 20) { const [ax, az] = ahead(P[2]); W.flatten(P[0] + ax * v, P[1] + az * v, 16, 44, low); } redo(W, cx - 80, cz - 80, cx + 80, cz + 80);
        for (let i = 0; i < 9; i++) { const a = rand() * TAU, r = 12 + rand() * 18; items.push({ ...put('deadwood' + Math.floor(rand() * 3), 0, -.6, INK.W, 2 + rand()), x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r }); } items.push({ ...put('crypt', D + 100, -.4, [.9, .92, 1], 1.6), yaw });
        const coach = put('coach', D + 60, 0, [.95, .3, .3], 1.5), team = [-1, 1].map(l => ({ ...put('horse', D + 60, 0, INK.w, 1.2), l })); items.push(coach, ...team);
        stage.props.push({ kind: 'castleBridge', s, off: 0, x: P[0], z: P[1], y: low, h: P[2], r: 10, x0: P[0], z0: P[1], r0: 0, tall: 40, sight: 900, t: 9, far: true, to: s + 60, roof: [s - 8, s + 8, y - 4], items, ride: D + 60,
            tick(p, k, dt) { if (p.s - way.at < 420 && p.ride > 46) p.ride -= dt * 17; const step = (p.t * 1.9) % 1, [x, z] = at(p.ride); Object.assign(coach, { x, z, y, yaw: yaw + Math.PI, step: p.ride > 46 ? (p.t * .4) % 1 : 0 }); for (const q of team) { const [a, b] = at(p.ride - 8.4); q.x = a - nz * q.l * .9; q.z = b + nx * q.l * .9; q.y = y; q.yaw = yaw + Math.PI; q.step = p.ride > 46 ? (step + (q.l > 0 ? .4 : 0)) % 1 : 0; } } });
    }
    // ---------- The Count ----------
    // He stands by the way wrapped in his cape. As we come up he flings it wide and is gone, and a cloud of red bats comes streaming after us; further on they whirl together, and there he is again.
    QUIET.count = { room: 15, off: [11, 17], r: 5, tall: 9, sight: 330, slope: .8, again: 100,
        make(p) { if (within(p.s - 40, p.s + 780)) return false; p.mode = 0; p.m = 0; p.open = 0; p.items = [{ m: 'count', x: p.x, y: p.y - .1, z: p.z, s: 4.2, yaw: p.face, ink: BLOOD, step: 0 }]; p.bats = []; p.puff = []; },
        tick(p, k, dt) { const f = flight, W = f.world, q = p.items[0], gap = p.s - way.at; p.m += dt; q.step = p.open * .9; const face = Math.atan2(f.x - q.x, -(f.z - q.z));
            if (p.mode === 0) { q.yaw = face; p.open += ((gap < 78 ? 1 : gap < 170 ? .22 + .08 * Math.sin(p.t * 1.6) : 0) - p.open) * Math.min(1, dt * (gap < 78 ? 4.5 : 2));
                if (gap < 40) { p.mode = 1; p.m = 0; q.show = false; p.bats = Array.from({ length: 34 }, (_, i) => { const u = (rand() - .5) * 2, [x, y, z] = onModel(q, u * 1.6, .3 + rand() * 1.8, .1); return { x, y, z, vx: (rand() - .5) * 26, vy: 4 + rand() * 12, vz: (rand() - .5) * 26, q: rand() * 9, d: 9 + rand() * 26, u: (rand() - .5) * 26, v: rand() * 9 - 1.5, b: .75 + rand() * .6 }; }); } }
            else { const [ax, az] = ahead(f.heading); if (p.mode === 1) { p.s = way.at + 20; p.to = p.s + 40; p.x = f.x + ax * 20; p.z = f.z + az * 20;
                    if (p.m > 6.5 && (p.look = (p.look || 0) - dt) < 0) { p.look = .4; let at = null; for (let i = 0; i < 14 && !at; i++) at = spot(way.at + 215 + i * 10, (i % 2 ? -1 : 1) * between(11, 18), { r: 5, tall: 9, slope: .8, blind: true }); if (!at && p.m > 13) { p.mode = 4; p.m = 0; } if (at) { p.mode = 2; p.m = 0; Object.assign(p, { x: at.x, y: at.y, z: at.z, s: at.s, off: at.off, to: at.s + 20 }); Object.assign(q, { x: at.x, y: at.y - .1, z: at.z }); } } }
                if (p.mode === 2 && p.m > 2.6) { p.mode = 3; p.m = 0; q.show = true; q.fade = 0; p.open = 1; }
                if (p.mode === 3) { q.yaw = face; q.fade = smooth(0, .5, p.m); p.open += ((p.m < 1.2 ? 1 : gap < 60 ? .85 : .1) - p.open) * Math.min(1, dt * 2.2); }
                if (p.mode === 4) p.to = way.at + 60, p.s = way.at + 30; const gone = p.mode === 3 ? 1 - smooth(0, .7, p.m) : p.mode === 4 ? 1 - smooth(1, 3, p.m) : 1; if (p.mode === 4 && p.m > 3) p.s = p.to = way.at - 200;
                if (gone > 0) for (const b of p.bats) { const t = p.t + b.q; let X, Y, Z, pull = 3.2; if (p.mode === 1 || p.mode === 4) { const u = b.u + Math.sin(t * 1.1) * 4, d = b.d + Math.sin(t * .8) * 5; X = f.x + ax * d - az * u; Z = f.z + az * d + ax * u; Y = f.y + b.v + Math.sin(t * 1.7) * 2 + (p.mode === 4 ? p.m * 16 : 0); } else { const a = t * 3.4, r = 1 + 6 * smooth(2.6, .4, p.mode === 3 ? 3 : p.m); X = q.x + Math.cos(a) * r; Z = q.z + Math.sin(a) * r; Y = q.y + 1 + (b.q * 7.3 % 1) * 8; pull = 5; }
                    const ox = b.x, oz = b.z, carry = p.mode === 1 || p.mode === 4 ? f.speed * smooth(0, .9, p.m) : 0; b.vx += ((X - b.x) * pull + ax * carry - b.vx) * Math.min(1, dt * 5); b.vy += ((Y - b.y) * pull - b.vy) * Math.min(1, dt * 5); b.vz += ((Z - b.z) * pull + az * carry - b.vz) * Math.min(1, dt * 5); b.x += b.vx * dt; b.y = Math.max(W.surface(b.x, b.z) + 1, b.y + b.vy * dt); b.z += b.vz * dt; const dx = b.x - ox, dz = b.z - oz, l = Math.hypot(dx, dz) || 1; bat(b.x, b.y, b.z, dx / l, dz / l, Math.sin(p.t * 13 + b.q * 5) * .7 * b.b, b.b, BLOOD, gone * smooth(0, .3, p.t) * 1.2); } } } };

    // ---------- Werewolves ----------
    // One howls on a rock against the moon, his two brothers below him. As we come by all three leap down and race us, then peel away into the dark.
    QUIET.werewolves = { room: 13, off: [24, 32], r: 8, tall: 20, sight: 520, slope: 2, blind: true, again: 100,
        make(p) { const W = flight.world, base = Math.max(W.height(p.x, p.z), W.water(p.x, p.z) + 1), y = base + 13; if (within(p.s - 60, p.s + 260)) return false; glade(off(p.s - 260, p.off * .6), [p.x, p.z], 18, 46); W.flatten(p.x, p.z, 9, 27, y); redo(W, p.x - 40, p.z - 40, p.x + 40, p.z + 40);
            const f = p.face; Object.assign(p, { y, run: 0, m: 0, r0: 9 }); p.items = [0, 1, 2].map(i => { const [ax, az] = ahead(f), u = [0, 4.4, -4.4][i], v = [2, -2.4, -2][i], x = p.x - az * u + ax * v, z = p.z + ax * u + az * v; return { m: 'werewolfHowl', x, y: y - .15, z, s: [3.3, 2.7, 2.7][i], yaw: f + [-.5, .5, -.9][i], ink: [[.8, .88, 1], [.6, .68, 1], [.6, .68, 1]][i], step: rand(), i, q: [0, .33, .6][i], ahead: [27, 40, 18][i], lat: [8.5, 11, 12][i], side: Math.sign(p.off) }; }); },
        tick(p, k, dt) { const f = flight, W = f.world, gap = p.s - way.at; if (!p.run) { for (const q of p.items) q.step = (p.t * .13 + q.q) % 1; if (gap < 46) { p.run = 1; p.m = 0; for (const q of p.items) { q.m = 'werewolfRun'; q.step = rand(); q.sx = q.x; q.sy = q.y; q.sz = q.z; } } }
            if (p.run) { p.m += dt; p.s = way.at + 28; p.to = p.s + 40; const away = smooth(8.5, 12, p.m); for (const q of p.items) { const go = smooth(q.i * .18, 1.1 + q.i * .18, p.m), s = way.at + q.ahead + Math.sin(p.t * .5 + q.i * 2) * 3 - away * 14, [px, pz, h] = onWay(s), [ax, az] = ahead(h), o = q.side * (q.lat + Math.sin(p.t * .7 + q.i) * 1.2 + away * 30), X = px - az * o, Z = pz + ax * o, ox = q.x, oz = q.z; q.x = mix(q.sx, X, go); q.z = mix(q.sz, Z, go); q.y = mix(q.sy, W.surface(X, Z), go) + Math.sin(go * Math.PI) * 5; const dx = q.x - ox, dz = q.z - oz; if (dx * dx + dz * dz > .0004) q.yaw += wrap(Math.atan2(dx, -dz) - q.yaw) * Math.min(1, dt * 7); q.step = (q.step + dt * 1.75) % 1; q.tip = go > 0 && go < 1 ? .5 * Math.cos(go * Math.PI) : 0; q.fade = 1 - away; }
                p.x = p.items[0].x; p.z = p.items[0].z; if (p.m > 12) p.s = p.to = way.at - 200; } } };

    // ---------- Witches ----------
    // Five on broomsticks come over our shoulder, weave about just ahead, and go climbing away across the moon, trailing sparks.
    QUIET.witches = { off: [6, 9], r: 2, tall: 4, sight: 440, slope: 9, blind: true, again: 90,
        make(p) { if (within(way.at - 20, way.at + 520)) return false; p.m = 0; p.items = Array.from({ length: 5 }, (_, i) => ({ m: 'broomWitch', x: p.x, y: -900, z: p.z, s: 2.5, yaw: p.h, ink: [[.85, .15, 1], [1, .1, .5], [.45, .3, 1], [.85, .15, 1], [1, .1, .5]][i], step: rand(), q: i * 1.7 + rand(), d: [30, 40, 24, 48, 36][i], u: [-5, 4.5, 8, -9, 0][i], v: [3, 5, 1.4, 6.5, 9][i] })); p.bits = []; p.s = way.at + 20; p.off = 0; p.r = 0; },
        tick(p, k, dt) { const f = flight; p.m += dt; const go = smooth(0, 3.4, p.m), out = Math.max(0, p.m - 11), rise = out * out; p.s = way.at + 30; p.to = p.s + 60; for (const q of p.items) { const t = p.m + q.q, s = way.at + mix(-26 - q.q * 2, q.d, go) + Math.sin(t * .9) * 6 + rise * 9, [px, pz, h] = onWay(s), [ax, az] = ahead(h), o = q.u + Math.sin(t * .75) * 5, ox = q.x, oz = q.z, oy = q.y; q.x = px - az * o; q.z = pz + ax * o; const y = Math.max(f.y + q.v + Math.sin(t * 1.15) * 2, f.world.surface(q.x, q.z) + 4) + rise * 2.6; q.y = oy < -800 ? y : oy + (y - oy) * Math.min(1, dt * 3); q.step = (q.step + dt * 1.3) % 1; q.fade = 1 - smooth(3.4, 5, out);
                if (oy > -800) { const dx = q.x - ox, dz = q.z - oz, l = Math.hypot(dx, dz); if (l > .01) q.yaw += wrap(Math.atan2(dx, -dz) - q.yaw) * Math.min(1, dt * 5); q.tip = clamp(Math.atan2(q.y - oy, l), -.6, .9); q.lean = clamp(-Math.cos(t * .75) * .5, -.5, .5); if (rand() < dt * 34) { const [a, b, c] = onModel(q, (rand() - .5) * .3, (rand() - .5) * .3, 2.3); p.bits.push([a, b, c, 0, any([INK.y, INK.g, INK.m])]); } } }
            p.x = p.items[0].x; p.z = p.items[0].z; for (const b of p.bits) { b[3] += dt; b[1] -= dt * 1.4; const r = .34 * (1 - b[3] / 1.2); loose.line([b[0] - r, b[1], b[2]], [b[0] + r, b[1], b[2]], b[4], k * (1 - b[3] / 1.2), 1.4); loose.line([b[0], b[1] - r, b[2]], [b[0], b[1] + r, b[2]], b[4], k * (1 - b[3] / 1.2), 1.4); } p.bits = p.bits.filter(b => b[3] < 1.2); if (out > 5) p.s = p.to = way.at - 200; } };

    // ---------- The dead ----------
    // In the graveyards, hands come clawing up out of the ground as we get near, and then the rest of them, and they come shambling towards us.
    { const G = QUIET.graveyard, make0 = G.make, tick0 = G.tick, BONE = [.42, 1, .5], STONES = [.42, .52, 1]; QUIET.graveyard = { ...G,
        make(p) { if (make0.call(G, p) === false) return false; for (const q of p.items) if (q.m !== 'ghost') q.ink = /wood/.test(q.m) ? INK.W : STONES; const cell = () => [(rand() - .5) * p.W * 1.7, (rand() * .9 - .25) * p.D * 1.1], n0 = p.items.length; p.items.push(...about(p, [...Array.from({ length: 9 }, () => ['graveHand', ...cell(), 2.3 + rand() * .6, p.face + (rand() - .5) * 1.4, BONE]), ...Array.from({ length: 7 }, () => ['boneMan', ...cell(), 2.1 + rand() * .3, p.face + (rand() - .5) * .5, BONE])])); p.risen = p.items.slice(n0); for (const q of p.risen) { q.y0 = q.y; q.step = rand(); q.q = rand(); q.up = 0; q.show = false; q.when = q.m === 'graveHand' ? 210 - rand() * 90 : 170 - rand() * 80; } },
        tick(p, k, dt) { tick0.call(G, p, k, dt); const W = flight.world, gap = p.s - way.at; for (const q of p.risen) { if (gap > q.when) continue; q.show = true; const man = q.m === 'boneMan'; q.up = Math.min(1, q.up + dt * (man ? .5 : .8)); q.step = (q.step + dt * (man ? q.up < 1 ? .35 : .62 : .4)) % 1;
                if (man) { const toYou = Math.atan2(flight.x - q.x, -(flight.z - q.z)); if (q.up >= 1) { q.yaw += wrap(toYou + (q.q - .5) * .5 - q.yaw) * Math.min(1, dt * 1.5); const [ax, az] = ahead(q.yaw); q.x += ax * dt * 2.1; q.z += az * dt * 2.1; q.y0 = W.height(q.x, q.z); } q.y = q.y0 - (1 - smooth(0, 1, q.up)) * 2.1 * q.s; q.tip = -.35 * (1 - q.up); } else q.y = q.y0 - (1 - smooth(0, 1, q.up)) * 1.8 * q.s - .1; } } }; }
    LANDS.crags = 'mob carriage lab werewolves count graveyard witches carriage castle werewolves owls ruin'; LANDS.hollow = 'mob graveyard carriage count lab witches graveyard werewolves mob carriage castle owls';
    window.TRANSY = { redo, share, fromWay, steepAt, forget, MOON, PURPLE, BLOOD, teeth };
})();
