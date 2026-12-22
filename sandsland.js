'use strict';
// The Desert laid out as two countries. The sands: great gold dunes in long ranks, red down their steep sides, with salt flats between them and here and there a blue pool under date palms.
// And the red country: a wide floor with buttes standing on it, and tablelands that go up in steps, every step its own colour, red and orange and white and violet; with a green river in the bottom.
(() => {
    const WATER = SEA, D = COUNTRY.desert, C = COUNTRY.canyon; D.sands = C.redrock = true;
    const GOLD = [1, .74, .04], EMBER = [1, .33, .02], SALT = [.86, .95, 1], GREEN = [.1, 1, .12], RED = [1, .1, .04], ORANGE = [1, .42, .03], VIOLET = [.66, .18, 1], CHALK = [.95, .97, 1], TURQ = [0, .95, .75], CACTUS = [.2, 1, .1], STONE = [1, .8, .3];
    INK.redrock = RED; INK.sandstone = STONE; const landOf = (W, x, z) => { const [a, b, t] = W.country(x, z); return t < .5 ? a : b; };

    // ---------- The sands ----------
    // How far out in the sand sea: none of it on the flats. A pool lies in the middle of some of the flats.
    const erg = (x, z, s) => smooth(-.3, .16, noise(x / 610, z / 610, s + 912)), pool = (x, z, s) => noise(x / 330, z / 330, s + 911) + .1 * noise(x / 60, z / 60, s + 910);
    // One rank of dunes after another: a long rise to a sharp crest, and a steep fall. How far across one this is, and how high it stands here.
    const WAVE = 205, rank = (x, z, s) => { const u = (x * .42 + z * .91) / WAVE + .62 * noise(x / 480, z / 480, s + 913) + .12 * noise(x / 130, z / 130, s + 914), n = Math.floor(u); return [u - n, .34 + .66 * smooth(-.45, .5, noise(x / 270 + n * 3.7, z / 270, s + 915))]; };
    const crest = f => f < .7 ? Math.pow(f / .7, 1.5) * (1.12 - .12 * f / .7) : 1 - Math.pow((f - .7) / .3, .8);
    D.height = (x, z, s) => { const e = erg(x, z, s), [f, a] = rank(x, z, s), p = pool(x, z, s), dry = smooth(.5, .3, p), sand = WATER + 6 + 1.6 * noise(x / 90, z / 90, s + 916) + e * dry * (4 + 47 * a * crest(f)); return mix(Math.min(sand, WATER + 5), WATER - 4, smooth(.47, .56, p)) * smooth(.36, .46, p) + sand * (1 - smooth(.36, .46, p)); };

    // ---------- The red country ----------
    const river = (x, z, s) => Math.abs(noise(x / 640, z / 640, s + 921) + .2 * noise(x / 170, z / 170, s + 922)), table = (x, z, s) => noise(x / 640, z / 640, s + 923) + .16 * noise(x / 150, z / 150, s + 924) + .05 * noise(x / 44, z / 44, s + 925);
    // The steps: where each begins, how high it is, and its colour.
    const STEPS = [[.24, 12, ORANGE], [.275, 8, RED], [.305, 13, CHALK], [.35, 9, VIOLET], [.41, 15, RED]], stair = t => { let h = 0; for (const [a, up] of STEPS) h += up * smooth(a, a + .017, t); return h; };
    C.height = (x, z, s) => { const e = river(x, z, s), far = smooth(.1, .3, e), floor = WATER + 4 + 6 * far + (7 * noise(x / 240, z / 240, s + 926) + 2.4 * noise(x / 70, z / 70, s + 927)) * (.25 + .75 * far); return mix(WATER - 4, Math.max(WATER + 1.4, floor) + stair(table(x, z, s) * smooth(.05, .2, e)), smooth(.05, .085, e)); };

    // ---------- What stands there ----------
    Object.assign(D, { water: WATER, wet: 'u', density: 0, animals: ['camel', 'camel', 'fox', 'camel', 'horse'], view: 640 });
    Object.assign(C, { water: WATER, wet: 't', density: 0, animals: ['horse', 'bison', 'horse', 'raptor', 'kangaroo'], view: 660 });
    const patch = World.prototype.patch; World.prototype.patch = function (i, j) {
        const S = PATCH, [a, b, t] = this.country((i + .5) * S, (j + .5) * S), P = t < .5 ? a : b; if (!P.sands && !P.redrock) return patch.call(this, i, j);
        const key = i + ',' + j; let list = this.patches.get(key); if (list) return list; list = []; const r = randomFrom(hash(i, j, this.seed + 91) * 4e9), W = this, s = W.seed;
        const free = (x, z) => { const L = W.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL)); return !(L && Math.hypot(x - L.x, z - L.z) < L.flat * 1.08); };
        const put = (m, x, z, size, ink, deepest = 2, sink = .1, yaw = r() * TAU, wide = 2) => { if (!free(x, z)) return; const h = W.height(x, z), M = MODELS[m]; if (h < WATER + .7) return; let low = h; for (let q = 0; q < 6; q++) low = Math.min(low, W.height(x + Math.cos(q * 1.047) * wide, z + Math.sin(q * 1.047) * wide)); if (h - low > deepest || low < WATER + .2 && wide > 4) return; list.push({ m, x, z, y: low - sink, yaw, s: size, ink, big: Math.max(M.wide * size * .5, /^(date|great|josh)/.test(m) ? 6 : 0), step: 0 }); return true; };
        const at = (k = .1) => [(i + k + r() * (1 - 2 * k)) * S, (j + k + r() * (1 - 2 * k)) * S], cx = (i + .5) * S, cz = (j + .5) * S, k = r();
        if (P.sands) {
            const e = erg(cx, cz, s), p = pool(cx, cz, s);
            if (p > .26 && p < .7) { const n = p > .36 ? 5 : 2; for (let q = 0; q < n; q++) { const [x, z] = at(0), w = pool(x, z, s); if (w < .34 || w > .5) continue; put('datePalm' + Math.floor(r() * 3), x, z, 1 + r() * .7, INK.g, 2.2, .3); } for (let q = 0; q < 5; q++) { const [x, z] = at(0), w = pool(x, z, s); if (w > .4 && w < .5) put(r() < .6 ? 'agave' : 'fern', x, z, 1 + r() * .6, CACTUS, 1.6); } }
            else if (e < .12) { const chalk = noise(cx / 260, cz / 260, s + 917); if (chalk > .1) { if (k < .55) for (let q = 0; q < 1 + (k < .2); q++) { const [x, z] = at(); put('chalkCap' + Math.floor(r() * 3), x, z, .8 + r() * 1.1, CHALK, 2.4, .4, r() * TAU, 4); } } else { const [x, z] = [cx, cz]; if (chalk < -.05) put('saltPlates' + (i + j & 1), x, z, 1.7, SALT, .9, -.5, Math.floor(r() * 6) * Math.PI / 3, 14); else if (k < .1) put('agave', ...at(), 1.3 + r() * .5, CACTUS); } }
            else if (k < .03) put('redRock' + Math.floor(r() * 3), ...at(), 1.4 + r() * 1.6, EMBER, 4, 1.2, r() * TAU, 6);
        } else {
            const e = river(cx, cz, s), T = table(cx, cz, s), low = T < .19 && e > .16, crowd = noise(cx / 310, cz / 310, s + 928);
            if (low && k < .1) { const m = 'mesa' + Math.floor(r() * 6); put(m, ...at(.2), .85 + r() * .75, RED, 9, 1.5, r() * TAU, 16); }
            else if (crowd > .3 && T < .3 && k < .5) { const [x, z] = at(); put('needles' + Math.floor(r() * 3), x, z, .9 + r() * .8, ORANGE, 6, 1.2, r() * TAU, 8); }
            else if (k > .97) put('poiseRock', ...at(), .9 + r() * .6, ORANGE, 4, .8, r() * TAU, 5);
            else if (k > .945 && low) put('redArch' + (r() < .6 ? 0 : 1), ...at(.25), 1.1 + r() * .7, RED, 8, 1.2, r() * TAU, 15);
            else if (k > .84) put('redRock' + Math.floor(r() * 3), ...at(), .8 + r() * 1.5, ORANGE, 4, .8, r() * TAU, 5);
            if (e > .05 && e < .16) for (let q = 0; q < 3; q++) { const [x, z] = at(0); if (river(x, z, s) < .13) put('elm' + Math.floor(r() * 3), x, z, .7 + r() * .4, GREEN, 2, .2); }      // cottonwoods along the river
            const g = noise(cx / 190, cz / 190, s + 929); if (e > .13 && crowd < .3) { if (g > .16) for (let q = 0; q < 3; q++) { const [x, z] = at(0); if (r() < .7) put('joshua' + (r() < .5 ? 0 : 1), x, z, 1.1 + r() * .8, INK.g, 2.6, .2); } else if (g < -.12) for (let q = 0; q < 3; q++) { const [x, z] = at(0); if (r() < .6) put('greatCactus' + (r() < .6 ? 0 : 1), x, z, 1.05 + r() * .75, CACTUS, 2.6, .2); } else if (r() < .4) put('agave', ...at(), 1.3 + r() * .6, CACTUS); }
        }
        this.patches.set(key, list); return list; };

    // ---------- Colours ----------
    const paint = World.prototype.paint, set = (out, c) => { out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; }, blend = (out, c, k) => { for (let i = 0; i < 3; i++) out[i] = mix(out[i], c[i], k); };
    World.prototype.paint = function (x, z, h, out, cell) {
        const r = paint.call(this, x, z, h, out, cell); if (out[3] > .4) return r; const P = landOf(this, x, z); if (!P.sands && !P.redrock) return r; const s = this.seed;
        if (P.sands) { const e = erg(x, z, s), p = pool(x, z, s), [f] = rank(x, z, s); set(out, GOLD); blend(out, EMBER, smooth(.68, .76, f) * smooth(1, .93, f) * smooth(.2, .45, e)); if (e < .3 && noise(x / 260, z / 260, s + 917) < .02) blend(out, SALT, smooth(.12, .02, e)); blend(out, GREEN, smooth(.33, .4, p)); }
        else { const e = river(x, z, s), T = table(x, z, s) * smooth(.05, .2, e); set(out, ORANGE); for (const [q, , c] of STEPS) if (T > q - .012) set(out, c); if (T < .2) { const w = smooth(.17, .1, e); if (w > 0) blend(out, GREEN, w); else if (noise(x / 170, z / 170, s + 930) > .15) set(out, RED); } }
        out[3] = .45; return r; };

    // ---------- To fly through ----------
    PASSAGES.datePalms = { m: ['datePalm0', 'datePalm1', 'datePalm2'], size: [1.5, .7], rows: [8.5, 22, 36], gap: 14, ink: 'g' };
    PASSAGES.redArches = { m: ['needles0', 'needles1', 'needles2', 'redRock0', 'redRock1', 'mesa3'], size: [1.2, 1], rows: [22, 44], gap: 20, ink: ['redrock'], uneven: true, k: { mesa3: .6 }, arch: 34, arches: ['redArch0', 'redArch1'], span: 17, level: [26, 70], long: 110 };
    PASSAGES.chalk = { m: ['chalkCap0', 'chalkCap1', 'chalkCap2'], size: [1.1, 1.2], rows: [12, 27, 44], gap: 15, ink: 'w', uneven: true };
    D.through = THROUGH.desert = ['datePalms', 'chalk', 'datePalms']; C.through = THROUGH.canyon = ['redArches', 'canyon', 'redArches'];

    // Between two rows of rams, under the gates; and in among the columns of a great hall with no roof.
    PASSAGES.karnak = { m: ['ramSphinx'], size: [1.25, .1], rows: [10.5], gap: 12, ink: 'y', facing: .04, arch: 74, arches: ['templeGate'], span: 15, level: [34, 80], long: 116 }; PASSAGES.lotusHall = { m: ['lotusColumn'], size: [1.35, .25], rows: [9, 20, 31], gap: 11.5, ink: 'y', square: true, level: [38, 80], long: 84 };
    D.through = THROUGH.desert = ['karnak', 'datePalms', 'lotusHall', 'chalk'];

    // ---------- Towns and ruins ----------
    const spot = (L, u, v) => [L.x + u * Math.cos(L.yaw) - v * Math.sin(L.yaw), L.z + u * Math.sin(L.yaw) + v * Math.cos(L.yaw)], turned = (L, m, u, v, s, face, ink, more) => { const [x, z] = spot(L, u, v); return { m, x, z, y: L.y - .1, yaw: L.yaw + face, s, ink, step: 0, ...more }; }, PALE = [.86, .92, 1], inwards = (u, v) => Math.atan2(-u, v);
    LANDMARK.medina = [1, 74, 90, 'w']; LANDMARK.ozymandias = [1, 40, 56, 'y']; LANDMARK.fourKings = [1, 66, 84, 'y']; LANDMARK.nomads = [1, 34, 48, 'r'];
    VILLAGES.medina = (L, r) => [turned(L, 'blueMosque', 0, 12, 1.7, 0, PALE), ...[[-25, -10], [25, -10], [-25, 34], [25, 34]].map(([u, v]) => turned(L, 'minaret', u, v, 1.75, 0, PALE)), ...Array.from({ length: 15 }, (_, i) => { const a = i / 15 * TAU + .1, d = 54 + (i % 2) * 11 + r() * 3, u = Math.sin(a) * d, v = Math.cos(a) * d; return i === 7 || i === 8 ? null : turned(L, 'whiteHouse' + Math.floor(r() * 3), u, v, 1.35 + r() * .35, inwards(u, v) + (r() - .5) * .3, PALE); }).filter(q => q), ...Array.from({ length: 9 }, () => { const a = r() * TAU, d = 40 + r() * 6; return turned(L, 'datePalm' + Math.floor(r() * 3), Math.sin(a) * d, Math.cos(a) * d + 6, 1 + r() * .4, r() * TAU, INK.g); })];
    // Two vast and trunkless legs of stone. Near them, on the sand, half sunk, a shattered visage lies.
    VILLAGES.ozymandias = (L, r) => [turned(L, 'trunkless', 0, 4, 2.7, 0, STONE), turned(L, 'fallenKing', -24, -14, 4.6, -.5, STONE), ...Array.from({ length: 5 }, (_, i) => turned(L, 'redRock' + i % 3, [22, 28, -14, 12, 31][i], [-12, 8, 20, 26, -4][i], .6 + r() * .6, r() * TAU, STONE, { y: L.y - .9 }))];
    VILLAGES.fourKings = L => [...[-33, -11, 11, 33].map(u => turned(L, 'stoneKing', u, 14, 2.5, 0, STONE)), ...[-46, 46].flatMap(u => [-34, -12, 10].map(v => turned(L, 'lotusColumn', u, v, 2, 0, STONE))), ...[-24, 24].flatMap(u => [-44, -30].map(v => turned(L, 'ramSphinx', u, v, 1.8, u < 0 ? Math.PI / 2 : -Math.PI / 2, STONE)))];
    VILLAGES.nomads = (L, r) => [...Array.from({ length: 5 }, (_, i) => { const a = (i - 2) * .72, u = Math.sin(a) * 19, v = Math.cos(a) * 19; return turned(L, 'blackTent', u, v, 1.35 + r() * .3, inwards(u, v), [EMBER, [1, .1, .5], [.2, .5, 1]][i % 3]); }), ...Array.from({ length: 5 }, (_, i) => turned(L, 'camel', -14 + i * 6 + r() * 2, -17 - r() * 4, 1.5, r() * TAU, COAT.camel || GOLD, { step: r() })), ...Array.from({ length: 5 }, () => { const a = r() * TAU; return turned(L, 'datePalm' + Math.floor(r() * 3), Math.sin(a) * 30, Math.cos(a) * 30, 1.1 + r() * .4, r() * TAU, INK.g); })];
    D.landmarks = ['giza', 'medina', 'ozymandias', 'fourKings', 'giza', 'nomads', 'taj', 'medina', 'ksar']; PARTIES.medina = ['lanterns', .4]; PARTIES.nomads = ['fire', 0];
    // The sphinx lies in front of the pyramids.
    const landmark = World.prototype.landmark; World.prototype.landmark = function (i, j) { const L = landmark.call(this, i, j); if (L && L.kind === 'giza' && !L.guard) { L.guard = true; const s = 3.3, [x, z] = spot(L, 34, -196); L.items.push({ m: 'sphinx', x, z, y: L.y - .4, yaw: L.yaw, s, ink: STONE, step: 0, big: true, rad: 40, base: 1 }); } return L; };

    // ---------- Jackals at the gate ----------
    // Three pairs of giants come up out of the sand on either side of us. Each pair bars the way with their staffs, and lifts them at the last moment to let us by. Past the last of them the sphinx is lying, and wakes.
    const { place } = GRAND, share = k => (W, x, z) => { const [a, b, t] = W.country(x, z); return (a[k] ? 1 - t : 0) + (b[k] ? t : 0); }, SANDS = GRAND.land({ share: share('sands'), order: ['jackals', null, null] }), PAIRS = [150, 260, 370], SIDE = 27, SIZE = 3, TALL = 23 * SIZE, LIES = 570, line = loose.line.bind(loose);
    GRAND.add('jackals', { land: SANDS, fits: (W, x, z) => share('sands')(W, x, z) + share('redrock')(W, x, z), len: 590, after: 200, site: [660, 90], tail: 14, mid: 310, reach: 500, filler: 'datePalm0', overs: [...PAIRS.map(d => [d - 16, d + 16, 44, 74]), [LIES - 50, LIES + 40, 82, 52]], berth: [74, 90, 610], span: [90, 610],
        base: (W, O) => { let y = 0; for (let d = 30; d <= 630; d += 50) { const [x, , z] = place(O, d, 0); y += Math.max(WATER + 5, W.bare(x, z)) / 13; } return Math.min(y, WATER + 22); },
        lie(g, d, o, h) { const out = Math.hypot(Math.max(0, 40 - d, d - 630), Math.max(0, Math.abs(o) - 88)); return mix(g.Y, h, smooth(0, 110, out)); }, clear: (d, o, b) => d > 0 - b && d < 640 + b && Math.abs(o) < 84 + b,
        lay(g, put) { g.pairs = PAIRS.map(d => ({ d, up: 0, bar: 0, men: [-1, 1].map(s => Object.assign(put(s < 0 ? 'anubisRight' : 'anubisLeft', d, s * SIDE, -TALL, Math.PI, SIZE, STONE), { side: s })) })); for (const d of [95, 205, 315, 425]) for (const s of [-1, 1]) { put('ramSphinx', d, s * 20, -.6, -s * Math.PI / 2, 1.7, STONE); } for (const d of [205, 315, 425]) for (const s of [-1, 1]) put('datePalm' + (d % 3), d, s * 46, -.2, d, 1.7, INK.g); g.sphinx = put('sphinxWakes', LIES, 47, -.5, Math.PI + .45, 3.4, STONE); g.sand = []; },
        tick(g, dt, k, gap) { const W = flight.world; for (const P of g.pairs) { const to = gap(P.d); if (to < 330) P.up = Math.min(1, P.up + dt / 2.6); const e = P.up * P.up * (3 - 2 * P.up); P.bar += ((to < 235 && to > 62 ? 1 : 0) - P.bar) * Math.min(1, dt * (to > 62 ? 1.7 : 5.5)); for (const q of P.men) { q.y = g.Y - TALL * (1 - e) - .5 + (P.up < 1 && P.up > 0 ? .25 * Math.sin(g.t * 47 + P.d) : 0); q.gone = P.up > 0 ? 1 : 0; q.step = clamp(P.bar, 0, .999); 
                if (P.up > 0 && P.up < 1) for (let i = 0; i < 3; i++) { const a = rand() * TAU, r = 5 + rand() * 6; g.sand.push([q.x + Math.cos(a) * r, g.Y + rand() * TALL * e * .7, q.z + Math.sin(a) * r, Math.cos(a) * (2 + rand() * 5), rand() * 5, Math.sin(a) * (2 + rand() * 5), 0]); } } }
            for (const p of g.sand) { p[6] += dt; p[4] -= 26 * dt; for (let i = 0; i < 3; i++) p[i] += p[i + 3] * dt; line([p[0], p[1], p[2]], [p[0] - p[3] * .05, p[1] - p[4] * .07, p[2] - p[5] * .05], GOLD, k * Math.max(0, 1 - p[6] / 1.7)); } g.sand = g.sand.filter(p => p[6] < 1.7 && p[1] > g.Y - 2);
            const near = gap(LIES); if (near < 260) { g.wake = Math.min(.999, (g.wake || 0) + dt / 7.5); g.sphinx.step = g.wake; } void W; return .1 * smooth(330, 250, gap(PAIRS[0])) * smooth(-10, 60, gap(PAIRS[2])); } });

    // ---------- Sights ----------
    // Beetles pushing the sun along backwards, over the sand.
    QUIET.scarabs = { off: [13, 26], r: 9, tall: 8, sight: 330, slope: .5, make(p) { p.go = p.h + (rand() < .5 ? .5 : Math.PI - .5) * (p.off < 0 ? -1 : 1); p.items = Array.from({ length: 3 }, (_, i) => [{ m: 'scarab', x: p.x, y: p.y, z: p.z, s: 1.15, yaw: 0, ink: [INK.u, TURQ, INK.m][i], step: rand(), u: -14 + i * 9, v: (i - 1) * 5 }, { m: 'sunBall', x: p.x, y: p.y, z: p.z, s: 1.05, yaw: 0, ink: GOLD, step: 0 }]).flat(); p.spin = 0; },
        tick(p, k, dt = 1 / 60) { const W = flight.world, v = 3.4, [ax, az] = ahead(p.go); p.u = (p.u || 0) + dt * v; for (let i = 0; i < p.items.length; i += 2) { const q = p.items[i], b = p.items[i + 1], u = q.u + p.u, wob = .5 * Math.sin(p.t * 1.3 + i), X = p.x + ax * u - az * (q.v + wob), Z = p.z + az * u + ax * (q.v + wob); q.x = X; q.z = Z; const y0 = W.surface(X, Z), bx = X + ax * 6.4, bz = Z + az * 6.4, y1 = W.surface(bx, bz); q.y = y0; q.yaw = p.go + Math.PI; q.tip = -Math.atan2(y1 - y0, 6.4); q.step = (q.step + dt * v / (MODELS.scarab.stride * q.s)) % 1; b.x = bx; b.z = bz; b.y = y1 + 2.6 * b.s; b.yaw = p.go; b.tip = -(p.u + i) / (2.6 * b.s); } } };
    // A carpet flying along beside us for a while, up and down over the dunes, and then away.
    QUIET.carpet = { off: [11, 17], r: 5, tall: 14, sight: 420, slope: 99, blind: true, again: 150, make(p) { p.items = [{ m: 'flyingCarpet', x: p.x, y: p.y + 12, z: p.z, s: 2.3, yaw: p.h, ink: any([INK.r, INK.m, [.65, .2, 1]]), step: 0 }]; p.u = 0; p.v = 0; p.to = p.s + 900; },
        tick(p, k, dt = 1 / 60) { const q = p.items[0], W = flight.world, gap = p.s + p.u - way.at; const want = gap > 90 ? 6 : p.t0 === undefined || p.t0 < 9 ? 37 * PACE : 62 * PACE; if (gap < 90) p.t0 = (p.t0 || 0) + dt; p.v += (want - p.v) * Math.min(1, dt * 1.1); p.u += p.v * dt; const s = p.s + p.u, [x, z, h] = onWay(s), [ax, az] = ahead(h), off = p.off * (1 + .28 * Math.sin(p.t * .7)); q.x = x - az * off; q.z = z + ax * off; const g = Math.max(W.surface(q.x, q.z), W.surface(q.x + ax * 16, q.z + az * 16)) + 8 + 2.6 * Math.sin(p.t * 1.1) + Math.max(0, (p.t0 || 0) - 9) * 6; const y0 = q.y; q.y = p.y1 === undefined ? g : q.y + (g - q.y) * Math.min(1, dt * 1.8); p.y1 = g; q.yaw = h + .28 * Math.cos(p.t * .7) * Math.sign(p.off); q.tip = clamp((q.y - y0) / Math.max(dt, .001) / 40, -.4, .4); q.step = (q.step + dt * .55) % 1; for (const s1 of [-1, 1]) if (p.v > 20) { const a = onModel(q, s1 * 1.5, 0, 3); line(a, [a[0] - ax * p.v * .1, a[1], a[2] - az * p.v * .1], GOLD, k * .7); } } };
    // A lamp lying in the sand. Something comes out of it.
    QUIET.genie = { off: [18, 30], r: 9, tall: 30, sight: 420, slope: .35, make(p) { p.items = [{ m: 'oilLamp', x: p.x, y: p.y, z: p.z, s: 2.6, yaw: p.h + Math.PI / 2 + (p.off < 0 ? Math.PI : 0), ink: GOLD, step: 0 }, { m: 'genie', x: p.x, y: p.y, z: p.z, s: .01, yaw: p.h, ink: INK.u, step: 0, bright: 0 }]; p.up = 0; },
        tick(p, k, dt = 1 / 60) { const [q, G] = p.items, f = flight, gap = p.s - way.at; if (gap < 270) p.up = Math.min(1, p.up + dt / 1.5); const e = p.up * p.up * (3 - 2 * p.up), a = onModel(q, -3.1, 1.75, 0); G.s = Math.max(.01, 2.1 * e); const bx = a[0] + (p.x - a[0]) * e, bz = a[2] + (p.z - a[2]) * e, y0 = a[1] + 3.4 * e; G.x = bx; G.z = bz; G.y = y0 + .8 * Math.sin(p.t * 1.4) * e; G.yaw = Math.atan2(f.x - G.x, -(f.z - G.z)); G.step = p.t * .16 % 1; G.bright = k * smooth(.02, .2, p.up);
            for (let j = 0; j < 5; j++) { let P = a; const n = 12; for (let i = 1; i <= n; i++) { const u = i / n, w = (.5 + 2.6 * Math.sin(u * Math.PI)) * e, c = j / 5 * TAU + u * 5 - p.t * 2.6, Q = [mix(a[0], G.x, u) + Math.cos(c) * w * (1 - u * .8), mix(a[1], G.y + .4, u), mix(a[2], G.z, u) + Math.sin(c) * w * (1 - u * .8)]; if (e > .02) line(P, Q, INK.c, k * .8); P = Q; } } if (e < .05) smoke(...a, 9, k); } };
    LANDS.desert += ' scarabs scarabs carpet carpet genie genie';
})();
