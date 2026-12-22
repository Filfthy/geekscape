'use strict';
// The Savannah laid out: gold plains with a blue river wandering through them between green banks, whalebacks and stacks of red granite standing straight up out of the flat, and high tablelands with cliffs all round.
// The lions have a rock of their own; the wildebeest cross the river, in their hundreds, right underneath us.
(() => {
    const WATER = SEA, GOLD = [1, .74, .04], GREEN = [.2, .95, .08], ROCK = [1, .3, .04], BLUE = [.05, .42, 1], { forget } = HEAVEN, K = COUNTRY.savanna, B = COUNTRY.coast;
    INK.savRock = ROCK; const land = (W, x, z) => { const [a, b, t] = W.country(x, z); return (a.plains ? 1 - t : 0) + (b.plains ? t : 0); };
    // ---------- The land ----------
    // How far from the middle of the river, as a part of how fast it is found: narrow where it runs, wide where it lies in pools.
    const river = (x, z, s) => Math.abs(noise(x / 560, z / 560, s + 811) + .22 * noise(x / 170, z / 170, s + 812));
    const table = (x, z, s) => noise(x / 780, z / 780, s + 821) + .13 * noise(x / 150, z / 150, s + 822) + .035 * noise(x / 34, z / 34, s + 823);
    const DOMES = 300, dome = (i, j, s) => { const q = k => hash(i, j, s + 830 + k); if (q(1) > .5) return null; const r = 30 + q(2) * q(2) * 46; return { x: (i + .2 + q(3) * .6) * DOMES, z: (j + .2 + q(4) * .6) * DOMES, r, h: 16 + q(5) * 22 + r * .5, a: q(6) * TAU, long: 1 + q(7) * .7 }; };
    const domes = (x, z, s) => { let h = 0; const ci = Math.floor(x / DOMES), cj = Math.floor(z / DOMES); for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const D = dome(i, j, s); if (!D) continue; const dx = x - D.x, dz = z - D.z, c = Math.cos(D.a), n = Math.sin(D.a), d = Math.hypot((dx * c + dz * n) / D.long, -dx * n + dz * c) / D.r * (1 + .16 * noise(x / 22, z / 22, s + 9)); if (d < 1) h = Math.max(h, D.h * Math.pow(1 - d * d, .55)); } return h; };
    const lift = t => 27 * smooth(.3, .325, t) + 25 * smooth(.39, .415, t) + 16 * smooth(.47, .5, t);
    K.plains = true; K.height = (x, z, s) => { const e = river(x, z, s), far = smooth(.12, .34, e), plain = WATER + 4 + 7 * far + 7 * noise(x / 230, z / 230, s + 801) * far + 2.6 * noise(x / 64, z / 64, s + 802) * (.4 + .6 * far), up = Math.max(lift(table(x, z, s)), domes(x, z, s) * far); return mix(WATER - 5, Math.max(WATER + 1.4, plain) + up, smooth(.07, .115, e)); };
    // The coast beside it: wide bays and long points, a beach round every one, and palms.
    const bay = (x, z, s) => noise(x / 470, z / 470, s + 841) + .28 * noise(x / 150, z / 150, s + 842) + .16;
    B.height = (x, z, s) => { const b = bay(x, z, s), up = smooth(.1, .5, b), cliff = smooth(.3, .34, b + .12 * noise(x / 90, z / 90, s + 843)); return WATER + (b < 0 ? Math.max(-9, b * 34) : b * 22) + up * (7 * noise(x / 120, z / 120, s + 844) + 5) + cliff * 20; };
    // ---------- What stands on it ----------
    Object.assign(K, { density: 5, scenery: [['acacia', 3, 2, .7, 'g']], animals: ['wildebeest', 'zebra', 'elephant', 'giraffe', 'gazelle', 'ostrich', 'rhino', 'warthog', 'lioness', 'wildebeest', 'gazelle'], landmarks: ['prideRock', 'kilimanjaro', 'kraal', 'prideRock'], giant: ['stiltElephant'], view: 620 });
    Object.assign(BEASTS, { lion: [1.15, [1, 2], 5], lioness: [1.1, [3, 6], 6], rhino: [1.35, [1, 3], 6], wildebeest: [1.05, [16, 30], 12], gazelle: [1, [8, 16], 13.5], warthog: [1, [3, 6], 8], ostrich: [1.05, [5, 9], 14] });
    Object.assign(HUNTED, { gazelle: 'lioness', zebra: 'lioness', wildebeest: 'lioness' });
    Object.assign(COAT, Object.fromEntries(['lion', 'lioness', 'rhino', 'wildebeest', 'gazelle', 'warthog', 'ostrich'].map(k => [k, BUILD.coats[k]])));
    for (const m of ['kopje0', 'kopje1', 'kopje2', 'kopje3', 'granite0', 'granite1', 'granite2', 'graniteArch0', 'graniteArch1', 'prideRock']) MODELS[m].low = 0;
    const DRY = [1, .42, .05], BARK = [1, .46, .1], TERM = [1, .14, .05], CANOPY = INK.g, LION = BUILD.coats.lion;
    const patch = World.prototype.patch; World.prototype.patch = function (i, j) {
        const S = PATCH, [a, b, t] = this.country((i + .5) * S, (j + .5) * S), P = t < .5 ? a : b; if (!P.plains) return patch.call(this, i, j);
        const key = i + ',' + j; let list = this.patches.get(key); if (list) return list; list = []; const r = randomFrom(hash(i, j, this.seed + 91) * 4e9), W = this, s = W.seed;
        const put = (m, x, z, size, ink, deepest = 2, sink = .1, yaw = r() * TAU) => { const L = W.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL)); if (L && Math.hypot(x - L.x, z - L.z) < L.flat * 1.08) return; const h = W.height(x, z), M = MODELS[m]; if (h < WATER + .8) return; const e = /^(kopje|granite)/.test(m) ? M.wide * size * .34 : 2, low = Math.min(h, W.height(x + e, z), W.height(x - e, z), W.height(x, z + e), W.height(x, z - e)); if (h - low > deepest) return; list.push({ m, x, z, y: low - M.low * size - sink, yaw, s: size, ink, big: M.wide * size * .5, step: 0 }); return true; };
        const cx = (i + .5) * S, cz = (j + .5) * S, wet = river(cx, cz, s), grove = noise(cx / 210, cz / 210, s + 851), field = noise(cx / 260, cz / 260, s + 852), k = r(), at = () => [(i + .12 + r() * .76) * S, (j + .12 + r() * .76) * S];
        if (k < .075) { const [x, z] = at(), z1 = 1 + r() * .7; if (put('kopje' + Math.floor(r() * 4), x, z, z1, ROCK, 5, 1.2)) for (let q = 0; q < 3; q++) { const a = r() * TAU, d = 17 * z1 + r() * 9; put('granite' + Math.floor(r() * 3), x + Math.cos(a) * d, z + Math.sin(a) * d, .8 + r() * .9, ROCK, 3, .6); } }
        else if (k < .16) { const [x, z] = at(); if (put('baobab' + Math.floor(r() * 3), x, z, 1.3 + r() * .8, BARK, 3, .3) && r() < .5) put('baobab' + Math.floor(r() * 3), x + 17 + r() * 9, z + (r() - .5) * 26, 1.1 + r() * .5, BARK, 3, .3); }
        else if (field > .3) { for (let q = 0; q < 3; q++) if (r() < .75) { const [x, z] = at(); put('termites' + Math.floor(r() * 2), x, z, .75 + r() * .75, TERM, 2.4, .2); } }
        else if (k < .24) { const [x, z] = at(); put('granite' + Math.floor(r() * 3), x, z, 1 + r() * 1.3, ROCK, 3, .6); }
        // Acacias in groves of a few great flat-topped ones, thick along the river.
        const trees = wet < .24 && wet > .12 ? 2 : grove > .12 ? 1 + Math.floor(r() * 2.6) : r() < .16 ? 1 : 0; for (let q = 0; q < trees; q++) { const [x, z] = at(); put('acacia', x, z, 1.7 + r() * 1.3, CANOPY, 2.4, .2); }
        const tufts = 2 + Math.floor(r() * 3); for (let q = 0; q < tufts; q++) { const [x, z] = at(); put('spinifex', x, z, 1 + r() * .7, wet < .2 ? INK.g : GOLD, 1.6); }
        this.patches.set(key, list); return list; };
    // ---------- Colours ----------
    // Gold grass, green by the water, red rock wherever it is steep and up on the domes.
    const paint = World.prototype.paint; World.prototype.paint = function (x, z, h, out, cell) {
        const r = paint.call(this, x, z, h, out, cell), sh = land(this, x, z); if (out[3] > .4) return r; const s = this.seed; if (sh < .3) { const [a, b, t] = this.country(x, z); if ((t < .5 ? a : b) !== B) return r; const q = bay(x, z, s), g = smooth(.16, .3, q + .06 * noise(x / 30, z / 30, s + 854)) * smooth(.5, .42, q), u = 5, k = smooth(.45, .85, Math.max(Math.abs(this.bare(x + u, z) - this.bare(x - u, z)), Math.abs(this.bare(x, z + u) - this.bare(x, z - u))) / (2 * u)); for (let i = 0; i < 3; i++) out[i] = mix(mix(GOLD[i], GREEN[i], g), ROCK[i], k); out[3] = .45; return r; }
        const e = river(x, z, s), t = table(x, z, s), top = lift(t), green = smooth(.24, .1, e + .05 * noise(x / 40, z / 40, s + 853)), u = 5, steep = Math.max(Math.abs(this.bare(x + u, z) - this.bare(x - u, z)), Math.abs(this.bare(x, z + u) - this.bare(x, z - u))) / (2 * u), rock = Math.max(smooth(.35, .75, steep), smooth(3, 9, domes(x, z, s) * smooth(.09, .3, e) - top));
        for (let i = 0; i < 3; i++) out[i] = mix(mix(GOLD[i], GREEN[i], green), ROCK[i], rock); out[3] = .45; return r; };

    // ---------- To fly through ----------
    PASSAGES.baobabs = { m: ['baobab0', 'baobab1', 'baobab2'], size: [1.5, .7], rows: [15, 36], gap: 27, ink: 'savBark', level: [20, 60] }; INK.savBark = BARK; PASSAGES.baobabs.ink = ['savBark'];
    PASSAGES.acacias = { ...PASSAGES.acacias, size: [2.4, 1], rows: [12, 28, 46], gap: 19 };
    PASSAGES.kopjes = { m: ['kopje0', 'kopje1', 'kopje2', 'kopje3', 'granite2'], size: [1.05, .7], rows: [27, 52], gap: 30, ink: ['savRock'], k: { granite2: 1.5 }, uneven: true, arch: 96, arches: ['graniteArch0', 'graniteArch1'], span: 15, level: [44, 96], long: 100 };
    for (const m of ['graniteArch0', 'graniteArch1']) MODELS[m].under = 15;      // 14 to either side of us, and as drawn
    K.through = THROUGH.savanna = ['baobabs', 'kopjes', 'acacias'];

    // ---------- The lions' rock ----------
    LANDMARK.prideRock = [1.5, 64, 82, 'savRock'];
    VILLAGES.prideRock = (L, r) => { const s = 1.55, yaw = L.yaw, on = (m, x, y, z, k, turn = 0, rate = .06) => ({ m, x: L.x + (x * Math.cos(yaw) - z * Math.sin(yaw)) * s, y: L.y - 1.2 + y * s, z: L.z + (x * Math.sin(yaw) + z * Math.cos(yaw)) * s, yaw: yaw + turn, s: k, ink: LION, step: r(), rate, alive: true });
        const out = [{ m: 'prideRock', x: L.x, z: L.z, y: L.y - 1.2, yaw, s, ink: ROCK }, on('lionRoar', -.4, 20.4, -18.5, 2.7, 0, .11), on('lionessRest', 2.4, 17.9, -4.4, 2.1, .5), on('lionessRest', -3, 17.4, -1.4, 2.1, -.6)];
        for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (r() - .5) * 2.4, d = 17 + r() * 12, x = Math.cos(a) * d, z = Math.sin(a) * d; out.push(on('lionessRest', x, .75, z, 1.9, r() * TAU, .05 + r() * .03)); }
        for (let i = 0; i < 4; i++) { const a = r() * TAU, d = 44 + r() * 14; out.push({ m: 'acacia', x: L.x + Math.cos(a) * d, z: L.z + Math.sin(a) * d, y: L.y - .3, yaw: a, s: 2 + r(), ink: INK.g }); } return out; };
    FRAME.push(dt => { const f = flight, W = f.world; if (!W) return; for (const L of W.landmarks.values()) if (L && L.kind === 'prideRock' && L.items && Math.hypot(L.x - f.x, L.z - f.z) < 900) for (const q of L.items) if (q.alive) q.step = (q.step + dt * q.rate) % 1; });

    // ---------- Sights ----------
    const face = (q, dt, v) => { q.step = (q.step + dt * v / ((MODELS[q.m].stride || 6) * q.s)) % 1; };
    // Meerkats on the look-out among the termite towers. They go down as we come by, and up again behind us.
    QUIET.meerkats = { off: [10, 22], r: 8, tall: 5, sight: 230, early: 1, make(p) { p.items = about(p, [['termites0', 0, 4, 1.5, rand() * TAU, TERM], ['granite0', -8, 2, 1.1, rand() * TAU, ROCK, .5], ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU + rand() * .5, d = 4 + rand() * 7; return ['meerkat', Math.cos(a) * d, Math.sin(a) * d - 1, 1.9 + rand() * .5, rand() * TAU, [1, .62, .12], .02]; })]); for (const q of p.items) if (q.m === 'meerkat') { q.q = rand(); q.up = 0; } },
        tick(p, k, dt = 1 / 60) { const gap = p.s - way.at, hush = gap < 34 && gap > -30; for (const q of p.items) if (q.q !== undefined) { const near = hush && Math.abs(p.off) < 40; q.q = (q.q + (near ? (q.q > .14 && q.q < .88 ? .9 : .02) : .085) * dt) % 1; if (near && q.q > .97) q.q = .985; q.step = q.q; } } };
    // The truck comes bouncing out of the grass with a rhino right behind it, swings across ahead of us and away.
    QUIET.safari = { off: [26, 40], r: 16, tall: 7, sight: 420, make(p) { p.dir = -Math.sign(p.off); p.items = [{ m: 'safari', ink: INK.w, s: 1.9, step: 0, x: p.x, y: p.y, z: p.z, yaw: p.h }, { m: 'rhino', ink: BUILD.coats.rhino, s: 1.75, step: 0, x: p.x, y: p.y, z: p.z, yaw: p.h }]; p.dust = []; p.u = 0; p.going = true; p.to = p.s + 260; },
        tick(p, k, dt = 1 / 60) { const W = flight.world, gap = p.s - way.at; if (gap < 330) p.u += dt; const run = u => { const s = p.s - 40 + u * 27, o = p.off + p.off * .25 * Math.sin(u * .9) + Math.sin(u * 2.1) * 2.5, [x, z, h] = onWay(s), [ax, az] = ahead(h); return [x - az * o, z + ax * o]; };
            [[0, p.u, .55], [1, p.u - .62, 1]].forEach(([i, u, e]) => { const q = p.items[i], a = run(u), b = run(u + .12); q.x = a[0]; q.z = a[1]; const y = W.surface(q.x, q.z), f1 = W.surface(b[0], b[1]); q.yaw = Math.atan2(b[0] - a[0], -(b[1] - a[1])); q.y = q.y === undefined ? y : q.y + (y - q.y) * Math.min(1, dt * 14); q.tip = clamp(Math.atan2(f1 - y, 3.3), -.4, .4) + (i ? 0 : .05 * Math.sin(p.t * 9)); if (gap < 330) q.step = (q.step + dt * (i ? 27 / (MODELS.rhino.stride * q.s) * 1.05 : 2.4)) % 1; if (gap < 330 && rand() < dt * 26) { const [bx, bz] = ahead(q.yaw); p.dust.push([q.x - bx * 3, y + .4, q.z - bz * 3, (rand() - .5) * 5 - bx * 3, 2 + rand() * 4, (rand() - .5) * 5 - bz * 3, 0]); } void e; });
            if (p.dust.length > 90) p.dust.splice(0, p.dust.length - 90); for (const d of p.dust) { d[6] += dt; d[4] -= 8 * dt; for (let i = 0; i < 3; i++) d[i] += d[i + 3] * dt; loose.line([d[0], d[1], d[2]], [d[0] - d[3] * .14, d[1] - d[4] * .14, d[2] - d[5] * .14], GOLD, k * Math.max(0, 1 - d[6])); } p.dust = p.dust.filter(d => d[6] < 1);
            const c = p.items[0]; if (p.t % 1.7 < .1) { const [x, y, z] = onModel(c, .2, 2.4, -.2); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, [rx, rz] = beside(); loose.line([x, y, z], [x + rx * Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, z + rz * Math.cos(a) * 1.6], INK.w, k); } } } };      // somebody's flash
    // Giraffes round a big acacia, stretching up into it.
    QUIET.browsers = { off: [20, 34], r: 14, tall: 18, sight: 360, make(p) { p.items = about(p, [['acacia', 0, 0, 3.1, rand() * TAU, INK.g], ...[0, 1, 2].map(i => { const a = i * 2.1 + rand() * .6, d = 9.5; return ['giraffe', Math.cos(a) * d, Math.sin(a) * d, i === 2 ? .85 : 1.45, Math.atan2(-Math.cos(a), Math.sin(a)), BUILD.coats.giraffe]; })]); p.items.forEach((q, i) => { q.tip0 = i; }); }, tick(p) { p.items.forEach((q, i) => { if (i) { q.step = .1 + .035 * Math.sin(p.t * .5 + i * 2); q.tip = .06 * Math.sin(p.t * .6 + i * 2.4); } }); } };
    LANDS.savanna = 'safari safari meerkats meerkats browsers browsers thopters thopterHover camp devil boats fish butterflies lone lone lone'; LANDS.coast = LANDS.coast.replace('moais', 'browsers');
    GIANTS.stiltElephant = { lasts: 85, off: [78, 112], start: 900, size: 6.2, speed: 9, ink: 'w', puff: true, dry: true };

    // ---------- The crossing ----------
    // The way runs straight down to the river and over it, and so do they: all round and underneath us, off the bank in great leaps, through the water with only their heads and backs showing, and up the other side.
    const { place, local } = GRAND, LAND = GRAND.land({ share: land, order: ['crossing', null, null] }), LEN = 560, R0 = 236, R1 = 312, WIDE = 58, FROM = -70, TO = 620, RUN = 17, GNU = BUILD.coats.wildebeest;
    GRAND.add('crossing', { land: LAND, len: LEN, after: 220, site: [620, 120], tail: 14, mid: 270, reach: 470, over: [-40, 600, 62, 7], fly: [-20, 560, 5.5], berth: [80, -60, 620], span: [-20, LEN + 40], filler: 'acacia',
        base: () => WATER + 5.5,
        lie(g, d, o, h) { const side = Math.max(0, Math.abs(o) - 110), end = Math.max(0, -40 - d, d - 610), k = smooth(130, 0, Math.hypot(side, end)); if (k <= 0) return h; const c = 14 * Math.sin(o / 70), q = Math.max(R0 + c - d, d - R1 - c), flat = q < 0 ? WATER - 2.6 : q < 5 ? WATER - 2.6 + (q / 5) * 8.1 : g.Y; return mix(h, flat, q < 60 ? Math.max(k, smooth(260, 190, Math.abs(o)) * smooth(60, 10, q)) : k); },
        clear: (d, o, b) => d > -40 - b && d < 610 + b && Math.abs(o) < WIDE + 8 + b,
        lay(g, put) {
            g.herd = []; g.wet = []; const L = TO - FROM; for (let i = 0; i < 190; i++) { const row = Math.floor(i / 9), o = ((i % 9) + .5 + (rand() - .5) * .8) / 9 * 2 - 1, q = Object.assign(put(rand() < .12 ? 'zebra' : 'wildebeest', 0, 0, -60, 0, 1.25 * (.9 + rand() * .25), GNU), { c: row / 21 * L + rand() * L / 21, off: o * WIDE + Math.sign(o) * 3, w: rand() * TAU, step: rand() }); if (q.m === 'zebra') q.ink = INK.w; g.herd.push(q); }
            g.crocs = [-46, -31, 28, 42, 60].map((o, i) => Object.assign(put(i % 2 ? 'crocSwim' : 'crocSnap', R0 + 22 + i * 9, o, WATER - g.Y, i % 2 ? 1.5 : -1.4, 1.9, BUILD.coats.crocSwim || [.35, .9, .1]), { step: rand(), croc: true })); },
        tick(g, dt, k, gap) {
            const W = flight.world, L = TO - FROM, near = -gap(0); g.run = (g.run || 0) + dt * RUN;
            for (const q of g.herd) { const d = FROM + (((q.c + g.run - FROM) % L) + L) % L, c = 14 * Math.sin(q.off / 70), a = R0 + c, b = R1 + c, ahead0 = Math.abs(d - near); q.gone = smooth(FROM, FROM + 40, d) * smooth(TO, TO - 60, d) * smooth(560, 460, ahead0); if (q.gone < .02) continue;
                const o = q.off + 2.4 * Math.sin(g.t * .7 + q.w), [x, , z] = place(g.O, d, o); let y = W.height(x, z), tip = 0, wet = false; if (d > a - 3 && d < a + 15) { const u = (d - a + 3) / 18; y = mix(g.Y, WATER - 2, u) + 9 * u * (1 - u) + 1.2 * (1 - u); tip = .5 - 1.3 * u; if (u > .9 && !q.in) { q.in = true; g.wet.push([x, z, 0]); } } else if (d >= a + 15 && d < b - 2) { y = WATER - 1.9 + .25 * Math.sin(g.t * 5 + q.w); tip = .12; wet = true; } else { q.in = false; if (d >= b - 2 && d < b + 8) { y = Math.max(y, WATER - 1.9 + (d - b + 2) * .78); tip = .55; } }
                q.x = x; q.z = z; q.y = q.y1 === undefined || Math.abs(y - q.y1) > 9 ? y : q.y1 + (y - q.y1) * Math.min(1, dt * 16); q.y1 = q.y; q.tip = (q.tip || 0) + (tip - (q.tip || 0)) * Math.min(1, dt * 9); q.yaw = g.O.h + .14 * Math.cos(g.t * .7 + q.w); q.step = (q.step + dt * RUN * (wet ? .5 : 1) / (MODELS[q.m].stride * q.s)) % 1;
                if (!wet && ahead0 < 240 && rand() < dt * 2.2) g.spray.push([x, y + .4, z, (rand() - .5) * 4, 2 + rand() * 4, (rand() - .5) * 4, 0, .8, 0]); }
            for (const w of g.wet) { for (let i = 0; i < 12; i++) { const a = rand() * TAU, v = 2 + rand() * 4; g.spray.push([w[0], WATER + .3, w[1], Math.cos(a) * v, 6 + rand() * 9, Math.sin(a) * v, 0, 1, 1]); } } g.wet.length = 0;
            for (const q of g.items) if (q.croc) { q.step = (q.step + dt * (q.m === 'crocSnap' ? .35 : .5)) % 1; q.y = WATER; }
            for (const b of g.spray) { b[6] += dt; b[4] -= 17 * dt; for (let i = 0; i < 3; i++) b[i] += b[i + 3] * dt; loose.line([b[0] - b[3] * .08, b[1] - b[4] * .08, b[2] - b[5] * .08], [b[0], b[1], b[2]], b[8] ? INK.w : GOLD, k * (1 - (b[6] / b[7]) ** 2)); } g.spray = g.spray.filter(b => b[6] < b[7]); if (g.spray.length > 700) g.spray.splice(0, g.spray.length - 700);
            return .2 * smooth(-60, 40, near) * smooth(420, 300, near); } });
})();
