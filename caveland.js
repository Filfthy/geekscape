'use strict';
// The Caves: a land with a roof. Low winding tunnels open into vast caverns; stalactites hang overhead, stalagmites rise
// from the floor, mine timbers line the old workings and bats pour through. Nothing is lit: lines are lines.
(() => {
    // The roof over a cave land: well clear of the floor, higher where a cavern opens, with drips hanging from it.
    // h is the floor here; the roof never comes nearer it than 24, so there is always room to fly.
    const roofOf = (big, low) => (x, z, s, h) => {
        const open = smooth(.05, .6, noise(x / 760, z / 760, s + 71)) * big, dome = Math.max(0, noise(x / 240, z / 240, s + 72)) * 70 * open;
        const drips = 6 * smooth(.3, .95, noise(x / 23, z / 23, s + 73)) + 4 * smooth(.35, .9, noise(x / 9, z / 9, s + 74));
        return Math.max(h + 24, h * .45 + low + 10 * noise(x / 300, z / 300, s + 75) + open * 120 + dome - drips);
    };
    // What is cut down into a cave floor: in the great caverns, chasms 48 deep; anywhere, narrow rivers running below the water.
    // The roof is reckoned from the floor before these cuts, so it does not follow them down.
    const carve = (x, z, s, b, big) => { const cv = smooth(.3, .55, noise(x / 420, z / 420, s + 71)) * big, chasm = -48 * cv * (1 - smooth(.05, .13, Math.abs(noise(x / 260, z / 260, s + 80))));
        const rv = (1 - smooth(.04, .1, Math.abs(noise(x / 520, z / 520, s + 81)))) * smooth(6, -2, b); return Math.min(chasm, (Math.min(b, -12) - b) * rv); };      // rivers only through the low ground, a few feet down
    const shrooms = ink => [0, 1, 2].map(i => ['caveShroom' + i, .5, 1.1, .5, ink]);
    const mites = [0, 1].map(i => ['stalagmite' + i, 1.2, 1, .5, 'j']), tites = [0, 1, 2, 3].map(i => ['stalactite' + i, 1.1, 1.2, .8, 'z']);
    COUNTRY.cavern = { water: -9, wet: 'u', clump: .42, density: 7, cave: true, top: 'z', birds: 'bats', bat: true,
        base: (x, z, s) => country(x, z, s) * .7 + noise(x / 90, z / 90, s + 7) * 4 - 9 * smooth(.25, .6, noise(x / 380, z / 380, s + 9)),      // dips holding still black lakes
        cut: (x, z, s) => carve(x, z, s, COUNTRY.cavern.base(x, z, s), 1),
        height: (x, z, s) => { const b = COUNTRY.cavern.base(x, z, s); return b + carve(x, z, s, b, 1); },
        roof: roofOf(1, 30), wide: 1,
        scenery: [...mites, ...tites, ...shrooms('c'), ...shrooms('m'), ...rocks(3, 1, 'j'), ...[0, 1, 2, 3].map(i => ['crystal_cluster' + i, .35, 1.1, .4, 'c']), ['caveColumn', .9, 1, 0, 'j']],
        animals: [], landmarks: ['dwarfHall', 'ropeSpan', 'geode', 'grotto', 'dwarfHall', 'crystalHenge', 'ropeSpan', 'grotto'], giant: [] };
    COUNTRY.tunnels = { water: -9, wet: 'u', clump: .5, density: 5, cave: true, top: 'v', birds: 'bats', bat: true,
        base: (x, z, s) => country(x, z, s) * .35 + noise(x / 70, z / 70, s + 8) * 2,
        cut: (x, z, s) => carve(x, z, s, COUNTRY.tunnels.base(x, z, s), 0),
        height: (x, z, s) => { const b = COUNTRY.tunnels.base(x, z, s); return b + carve(x, z, s, b, 0); },
        roof: roofOf(.25, 22), wide: .3,
        scenery: [...mites, ...tites, ...shrooms('g'), ...rocks(4, 1, 'j'), ['oreHeap', .25, .6, .3, 'o'], ['caveColumn', .6, 1, 0, 'j']],
        animals: [], landmarks: ['dwarfHall', 'ropeSpan', 'dwarfHall'], giant: [] };
    for (const k of ['cavern', 'tunnels']) COUNTRY[k].name = k;
    window.CAVE_MODELS = new Set([...COUNTRY.cavern.scenery, ...COUNTRY.tunnels.scenery].map(e => e[0]));
    PLANETS.push({ name: 'Caves', ink: 'j', country: ['cavern', 'tunnels'], edge: 0 });

    const passes = {
        stalway: { m: ['stalagmite0', 'stalagmite1', 'stalagmite2', 'stalagmite3', 'stalactite0', 'stalactite1', 'stalactite2', 'stalactite3'], size: [1, .6], rows: [12, 21], gap: 13, ink: 'jjz', uneven: true },
        glowway: { m: ['caveShroom0', 'caveShroom1', 'caveShroom2', 'crystal_cluster0', 'crystal_cluster1', 'stalagmite1'], size: [1.1, .8], rows: [11, 18], gap: 10, ink: 'cmgc', uneven: true },
        mineway: { m: ['stalagmite0', 'stalagmite1', 'oreHeap', 'stalactite0', 'stalactite1'], size: [1, .5], rows: [12, 19], gap: 9, ink: 'o' }
    }; Object.assign(PASSAGES, passes);
    for (const P of Object.values(passes)) for (const m of [...P.m, ...(P.arches || [])]) CAVE_MODELS.add(m);
    THROUGH.cavern = ['stalway', 'glowway', 'stalway']; THROUGH.tunnels = ['mineway', 'stalway', 'mineway'];
    COUNTRY.cavern.through = THROUGH.cavern; COUNTRY.tunnels.through = THROUGH.tunnels;
    LANDS.cavern = 'wing wing carts crawler crawler caveFish caveFish spiders spiders'; LANDS.tunnels = 'wing carts carts crawler caveFish spiders';

    // The landmarks: a dwarf hall, its great door at the end of an avenue of pillars; and a rope bridge between two rock towers.
    // vault: how high the roof is lifted over them, so nothing pokes through it.
    const VAULT = { dwarfHall: 58, ropeSpan: 52, grotto: 66, geode: 76, crystalHenge: 60 };
    Object.assign(LANDMARK, { dwarfHall: [1, 78, 98, 'j'], ropeSpan: [1, 45, 62, 'j'], grotto: [1, 72, 58, 'j'] });
    const put = (L, m, a, d, s, yaw, ink) => ({ m, x: L.x + Math.sin(a) * d, z: L.z - Math.cos(a) * d, y: L.y - .3, yaw, s, ink });
    Object.assign(VILLAGES, {
        dwarfHall: (L, r) => { L.vault = 58; const a = L.yaw, out = [];
            for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const q = put(L, 'dwarfPillar', a, 18 - i * 15, 1, a, INK.j); q.x += Math.cos(a) * s * 15; q.z += Math.sin(a) * s * 15; out.push(q); } return out; },      // pillars and door are fitted to the roof once the hall is made (caveFollow)
        ropeSpan: (L, r) => { L.vault = 52; return [put(L, 'caveBridge', 0, 0, 1, L.yaw, INK.j)]; },
        // A grotto under a high dome: where the floor lies low, a lake with a rock island and stalagmites on it, and columns standing in the water from floor to roof;
        // where it lies high, no lake, only the columns. The columns are fitted to the roof, and any in the way taken out, once the grotto is made (caveFollow).
        grotto: (L, r, water) => { L.vault = 66; L.water = water; L.lake = L.y < water + 16; const out = [], Z = zoneAt(L.x, L.z, flight.world.seed);
            for (let i = 0; i < 11; i++) { const a = (i + r() * .6) / 11 * TAU, d = 54 + r() * 17; out.push({ m: 'caveColumn', x: L.x + Math.sin(a) * d, z: L.z - Math.cos(a) * d, y: L.y - .8, yaw: r() * TAU, s: .001, ink: INK[Z.mite], step: 0, grotto: 'column' }); }
            if (L.lake) for (let i = 0; i < 5; i++) { const a = r() * TAU, d = i ? 3 + r() * 6 : 0; out.push({ m: 'stalagmite' + Math.floor(r() * 4), x: L.x + Math.sin(a) * d, z: L.z - Math.cos(a) * d, y: L.y + 3.5, yaw: r() * TAU, s: .001, s0: i ? .7 + r() * .5 : 1.6, ink: INK[Z.mite], step: 0, grotto: 'isle' }); }      // all too small to see until fitted
            return out; }
    });

    // A giant centipede scuttling across the cave floor as you come, low enough to pass under you.
    QUIET.crawler = { off: [0, 12], r: 4, tall: 3, sight: 380, again: 70,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), dir = rand() < .5 ? -1 : 1, tilt = (rand() - .5) * .9, c = Math.cos(tilt), sn = Math.sin(tilt), dx = -az * dir * c + ax * sn, dz = ax * dir * c + az * sn, path = [], th0 = Math.atan2(dx, -dz), p1 = rand() * TAU, p2 = rand() * TAU;      // its way across: winding left and right as it goes, a step of 1 at a time
            let x = p.x - dx * 130, z = p.z - dz * 130; for (let d = 0; d <= 270; d++) { const th = th0 + .85 * Math.sin(d / 6.5 + p1) + .3 * Math.sin(d / 19 + p2); x += Math.sin(th); z -= Math.cos(th); if (d % 4 === 0 && (W.caved(x, z) < .5 || W.height(x, z) < W.water(x, z) + .3 || W.ceiling(x, z, undefined, true) - W.height(x, z) < 6)) return false; path.push([x, z, W.height(x, z)]); }
            const Z = W.caveZone(p.x, p.z).name, ink = INK[{ ice: 'r', amethyst: 'y', fungus: 'y', lava: 'c' }[Z] || 'y'], N = 16; p.path = path; p.items = [];
            for (let i = 0; i < N; i++) { const s = 1.8 * (1 - .22 * (i / (N - 1)) ** 1.4); p.items.push({ m: i === 0 ? 'centiHead' : i === N - 1 ? 'centiTail' : 'centiSeg' + Math.min(2, Math.floor(i / 5)), x: p.x, z: p.z, y: p.y, s, yaw: th0, ink, step: 0, seg: i }); } },
        tick(p, k, dt) { const P = p.path, gap = p.s - way.at, at = L => { const u = clamp(L, 0, P.length - 1.001), i = Math.floor(u), t = u - i, A = P[i], B = P[i + 1]; return [mix(A[0], B[0], t), mix(A[1], B[1], t), mix(A[2], B[2], t)]; };
            let L = clamp((140 - gap) * .45 + 70, 52, 268);      // the head this far along, each piece behind it a plate's length further back along the same track
            for (const b of p.items) { const a = at(L - .9), c = at(L + .9), q = at(L); Object.assign(b, { x: q[0], z: q[1], y: q[2] + .1, yaw: Math.atan2(c[0] - a[0], -(c[1] - a[1])), tip: Math.atan2(c[2] - a[2], 1.8), step: (((p.t * 1.7 - b.seg * .13) % 1) + 1) % 1 }); L -= (b.seg === 0 ? 1.4 : 1.75) * b.s; } } };
    window.CAVE_KINDS = new Set(['carts', 'crawler', 'caveFish', 'spiders', 'lakeSerpent']);      // the sights that belong under the roof
    // Blind white cave fish leaping from the underground lakes: not from the lava, nor through the ice, and only where the roof is high over the water.
    // A serpent in a grotto's lake, swimming round and round the island, its humps rolling; set going when the grotto is fitted (caveFollow), not sent like the rest.
QUIET.lakeSerpent = { sight: 520, tick(p, k, dt) { const q = p.items[0]; p.th += dt * 2.4 / p.R; const [ax, az] = ahead(p.th); q.x = p.cx + ax * p.R; q.z = p.cz + az * p.R; q.yaw = p.th + Math.PI / 2; q.step = (p.t * .2) % 1; } };
QUIET.caveFish = { ...QUIET.fish, sight: 220, make(p) { const W = flight.world, Zw = zoneW(p.x, p.z, W.seed); if (W.caved(p.x, p.z) < .5 || Math.max(Zw[1], Zw[2]) < .6 || W.ceiling(p.x, p.z, undefined, true) - p.y < 18) return false;
        QUIET.fish.make(p); for (const q of p.items) { q.ink = rand() < .5 ? [.85, .95, 1] : [1, .8, .9]; q.s *= .8; } } };
    // Giant spiders hanging on their threads from the roof beside the way, rising and sinking slowly.
    QUIET.spiders = { off: [26, 48], r: 6, tall: 6, sight: 320, again: 55, blind: true,
        make(p) { const W = flight.world, fl = W.height(p.x, p.z), gap = W.ceiling(p.x, p.z, undefined, true) - fl; if (W.caved(p.x, p.z) < .5 || gap < 28 || gap > 400) return false;
            const Z = W.caveZone(p.x, p.z).name, ink = INK[{ ice: 'm', amethyst: 'w', fungus: 'm', lava: 'w' }[Z] || 'w'], n = 1 + Math.floor(rand() * 3);
            p.items = Array.from({ length: n }, () => { const x = p.x + (rand() - .5) * 10, z = p.z + (rand() - .5) * 10, sc = 1.3 + rand() * .5; let f = -1e9, c = 1e9; for (let a = -1; a < 6; a++) { const r = a < 0 ? 0 : 6 * sc, u = x + Math.cos(a) * r, v = z + Math.sin(a) * r; f = Math.max(f, W.height(u, v)); c = Math.min(c, W.ceiling(u, v, undefined, true)); } const g = c - f;      // only where its whole spread of legs has room between the rock above and below
                return g < 24 ? null : { m: 'caveSpider', x, z, y: f + g * (.4 + rand() * .2), base: f + g * (.4 + rand() * .2), amp: Math.min(5, g * .12), floor: f, s: sc, yaw: rand() * TAU, ink, step: -rand() - .001, q: rand() * 9 }; }).filter(Boolean); if (!p.items.length) return false; },
        tick(p, k, dt) { const W = flight.world; for (const q of p.items) { let top = 1e9; for (let a = -1; a < 6; a++) { const r = a < 0 ? 0 : 5.8 * q.s; top = Math.min(top, W.drawnRoof(q.x + Math.cos(a) * r, q.z + Math.sin(a) * r)); }      // kept under the roof right out to the tips of its legs
            q.y = q.base + Math.sin(p.t * .45 + q.q) * q.amp; if (top < 9000) q.y = Math.min(q.y, top - 4 * q.s); q.show = q.y > q.floor + 5; q.yaw += dt * .15; } } };
    // Mine carts trundling across on their rails.
    QUIET.carts = { off: [0, 10], r: 4, tall: 4, sight: 380, again: 40,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), dir = rand() < .5 ? -1 : 1, tilt = (rand() - .5) * .5, c = Math.cos(tilt), sn = Math.sin(tilt), dx = -az * dir * c + ax * sn, dz = ax * dir * c + az * sn, path = [];
            const ok = d => { const x = p.x + dx * d, z = p.z + dz * d, h = W.height(x, z); return W.caved(x, z) > .5 && h > W.water(x, z) + .3 && Math.min(W.ceiling(x, z, undefined, true), W.gridRoof(x, z)) - h > 11; }, end = sd => { let d = 0; while (d < 140 && ok(sd * (d + 5))) d += 5; return d; }, dL = end(-1), dR = end(1);      // the track runs across until the roof comes down to meet it, and there goes into the rock under a timber frame
            if (!ok(0) || dL < 35 || dR < 35) return false; for (let d = -dL; d <= dR; d += 5) { const x = p.x + dx * d, z = p.z + dz * d; path.push([x, z, W.height(x, z)]); } p.mid = dL;
            for (let n = 0; n < 4; n++) for (let i = 1; i < path.length - 1; i++) path[i][2] = Math.max(W.height(path[i][0], path[i][1]) - .3, (path[i - 1][2] + path[i][2] + path[i + 1][2]) / 3);
            const yaw = Math.atan2(dx, -dz); p.path = path; p.to = p.s + 150;
            p.items = path.slice(0, -1).map((q, i) => ({ m: 'railPiece', x: (q[0] + path[i + 1][0]) / 2, z: (q[1] + path[i + 1][1]) / 2, y: Math.max((q[2] + path[i + 1][2]) / 2, W.height((q[0] + path[i + 1][0]) / 2, (q[1] + path[i + 1][1]) / 2) - .25) + .05, s: 1, yaw, ink: INK.j, tip: Math.atan2(path[i + 1][2] - q[2], 5) }));
            for (const [e, f2, w] of [[path[0], path[1], Math.PI], [path[path.length - 1], path[path.length - 2], 0]]) { const g = W.ceiling(e[0], e[1], undefined, true) - e[2]; p.items.push({ m: 'railPortal', x: e[0], z: e[1], y: e[2] - .2, s: Math.min(1.6, (g + 1.5) / 7), yaw: yaw + w, ink: INK.o, step: 0 }); }
            const n = 3 + Math.floor(rand() * 3); for (let i = 0; i < n; i++) p.items.push({ m: 'mineCart', x: p.x, z: p.z, y: p.y, s: 1, yaw, ink: [INK.o, INK.r, INK.u][i % 3], cart: true, back: i * 5.2, show: false }); },
        tick(p, k, dt) { const P = p.path, gap = p.s - way.at;
            for (const b of p.items) if (b.m === 'railPortal' && !b.fit && flight.world.drawnRoof(b.x, b.z) < 9000) { const W = flight.world, c = Math.cos(b.yaw), sn = Math.sin(b.yaw); let lo = 1e9; for (const u of [-2.6, 0, 2.6]) lo = Math.min(lo, W.drawnRoof(b.x + c * u, b.z + sn * u)); b.s = clamp((lo - b.y + .8) / 7, .8, 1.6); b.fit = true; }      // its cap beam set up against the roof as drawn
            const len = (P.length - 1) * 5; for (const b of p.items) { if (!b.cart) continue; const L0 = (120 - gap) * .3 + p.mid - b.back, L = clamp(L0, 0, len - .01), i = Math.min(P.length - 2, Math.floor(L / 5)), t = L / 5 - i, A = P[i], B = P[i + 1];      // gone into the rock at either end
                Object.assign(b, { x: mix(A[0], B[0], t), z: mix(A[1], B[1], t), y: mix(A[2], B[2], t) + .3, tip: Math.atan2(B[2] - A[2], 5), show: L0 > 2.5 && L0 < len - 2.5 }); } } };

    // How far into a cave land this spot is, and the height of the roof over it (1e4 where there is none).
    // Whether a spot is clear of the way we fly, so nothing tall stands in it under a cave roof.
    World.prototype.offWay = function (x, z, r) { const P = way.points; for (let i = 0; i < P.length; i += 2) { const p = P[i]; if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < r * r) return false; } return true; };
    World.prototype.caved = function (x, z) { const [a, b, t] = this.country(x, z); return (a.cave ? 1 - t : 0) + (b.cave ? t : 0); };
    // Holes in a cavern roof, at most one in each square 420 across: [x, z, radius], or null.
    World.prototype.hole = function (x, z) { const i = Math.floor(x / 420), j = Math.floor(z / 420), s = this.seed; if (hash(i, j, s + 91) < .45) return null; return [(i + .25 + .5 * hash(i, j, s + 92)) * 420, (j + .25 + .5 * hash(i, j, s + 93)) * 420, 11 + 5 * hash(i, j, s + 94)]; };
    // The kinds of cave the passages wind through, each with its own rock: amethyst (the plain caves), ice, fungus and lava.
    // Which one a spot is in comes from a slow noise, so a journey passes from one into the next, blending at the edges.
    const ZONES = [
        { name: 'ice', roof: [.3, .85, 1], floor: [.78, .9, 1], tite: 'c', mite: 'F', crystal: 'cw', shroom: false },
        { name: 'amethyst', roof: INK.z, floor: INK.j, tite: 'z', mite: 'j', crystal: 'cm', shroom: true },
        { name: 'fungus', roof: [.2, .95, .45], floor: [.62, .35, 1], tite: 'g', mite: 'v', crystal: 'mg', shroom: true, big: 1.7 },
        { name: 'lava', roof: [1, .28, .1], floor: [.75, .2, .1], tite: 'q', mite: 'o', crystal: 'oy', shroom: false, hot: true }];
    // Big patches of the land, each one kind of rock, about 1800 across, their edges wandering, blending over 140 or so.
    const ZCELL = 1800, zoneOf = (i, j, s) => Math.floor(hash(i, j, s + 203) * 4);
    const zoneW = (x, z, s) => { const wx = x + 380 * noise(x / 900, z / 900, s + 204), wz = z + 380 * noise(x / 900, z / 900, s + 205), gx = wx / ZCELL - .5, gz = wz / ZCELL - .5, i = Math.floor(gx), j = Math.floor(gz), tx = smooth(.46, .54, gx - i), tz = smooth(.46, .54, gz - j), w = [0, 0, 0, 0];
        w[zoneOf(i, j, s)] += (1 - tx) * (1 - tz); w[zoneOf(i + 1, j, s)] += tx * (1 - tz); w[zoneOf(i, j + 1, s)] += (1 - tx) * tz; w[zoneOf(i + 1, j + 1, s)] += tx * tz; return w; };
    const zoneAt = (x, z, s) => { const w = zoneW(x, z, s); let k = 0; for (let i = 1; i < 4; i++) if (w[i] > w[k]) k = i; return ZONES[k]; };
    const blend = (w, key) => [0, 1, 2].map(i => w.reduce((a, q, n) => a + q * ZONES[n][key][i], 0));
    World.prototype.caveZone = function (x, z) { return zoneAt(x, z, this.seed); };
    // Recolour a cave thing to the rock it stands in; false if it does not belong there.
    // No village of the lands outside under the cave roof, nor reaching into its mouth.
    const CAVE_MARKS = new Set([...COUNTRY.cavern.landmarks, ...COUNTRY.tunnels.landmarks]), landmark = World.prototype.landmark;
    World.prototype.landmark = function (i, j) { const key = i + ',' + j; if (this.landmarks.has(key)) return this.landmarks.get(key); const L = landmark.call(this, i, j);
        if (L && L.kind === 'grotto' && L.lake) { const s = this.seed, wl = L.water;      // the lake: the floor taken down below the water, but for the island
            L.dig = (h, x, z) => { const d = Math.hypot(x - L.x, z - L.z), R = L.flat * .95 + 8 * noise(x / 40, z / 40, s + 650); if (d > R + 4) return h;
                const bed = wl - 4 - 3 * smooth(R, R * .4, d), isle = L.y + 3.5 - 1.5 * smooth(6, 13, d) + 4 * noise(x / 9, z / 9, s + 651); return Math.min(h, mix(h, Math.max(bed, d < 16 ? mix(isle, bed, smooth(9, 16, d)) : bed), smooth(R + 4, R - 10, d))); }; }
        if (L && L.kind === 'ropeSpan') { const c = Math.cos(L.yaw), sn = Math.sin(L.yaw), s = this.seed;      // the rope bridge's crevasse, cut down through the floor across the bridge's span
            L.dig = (h, x, z) => { const dx = x - L.x, dz = z - L.z, lx = dx * c + dz * sn, lz = -dx * sn + dz * c; if (Math.abs(lx) > 30 || lz < -40 || lz > 58) return h;
                const k = smooth(14, 7, Math.abs(lx)) * smooth(-38, -24, lz) * smooth(56, 42, lz); return h - k * (32 + 6 * noise(x / 14, z / 14, s + 92)); }; }      // narrow in the ground, which is only so fine: the bridge's own rock lips and walls give the crevasse its sharp edge
        if (!L || CAVE_MARKS.has(L.kind)) return L;
        const R = L.flat * 1.3 + 25; if ([[0, 0], [R, 0], [-R, 0], [0, R], [0, -R], [R * .7, R * .7], [-R * .7, R * .7], [R * .7, -R * .7], [-R * .7, -R * .7]].some(([a, b]) => this.caved(L.x + a, L.z + b) > 0)) { this.landmarks.set(key, null); return null; } return L; };
    // Nor any sight of the lands outside: a farm, a camp, a cairn under the roof is turned away; only the carts belong in here.
    const add0 = window.add; window.add = (p, Q) => { const W = flight.world; if (!CAVE_KINDS.has(p.kind) && W && [p, ...(p.items || [])].some(q => Math.abs(q.x) < 1e8 && W.caved(q.x, q.z) > 0)) return p; return add0(p, Q); };
    // The Caves and the Deep never run straight into one another, either way: another land always comes between.
    const clash = (a, b) => { const A = PLANETS[a], B = PLANETS[b]; const under = P => P && (P.rooms || P.name === 'Caves' || P.name === 'The Deep'); return A !== B && under(A) && under(B); };      // nor into the backrooms
    // No fighters or drones are sent while a cave is here or coming up, and any already flying that stray in under the rock are gone.
    const callShip0 = window.callShip; window.callShip = want => { const f = flight, W = f.world; if (W.caved(f.x, f.z) > 0) return; for (let d = 0; d <= 700; d += 70) { const [x, z] = onWay(way.at + d); if (W.caved(x, z) > 0) return; } return callShip0(want); };
    // Nothing from outside is set down under a cave roof: a sight of another land is refused if any part of it, out to its edges, comes under the rock, and nothing that flies or rolls along is sent while a cave lies on the way to it or near where it goes.
    const CAVE_SIGHTS = new Set(['crawler', 'lakeSerpent', 'caveFish', 'spiders', 'carts']), MOVERS = { has: k => k === 'train' || SKY_SIGHTS.has(k) }, putQuiet0 = putQuiet;
    window.putQuiet = (kind, s) => { const W = flight.world; if (CAVE_SIGHTS.has(kind) || kind === 'lone' || kind === 'wing') return putQuiet0(kind, s);
        if (MOVERS.has(kind)) { if (W.caved(flight.x, flight.z) > 0) return false; for (let d = way.at; d <= s + 600; d += 40) { const [x, z] = onWay(d); if (W.caved(x, z) > 0) return false; } }
        const n = stage.props.length; if (!putQuiet0(kind, s)) return false; const p = stage.props[stage.props.length - 1]; if (stage.props.length === n || p.kind !== kind) return true;
        const pts = [[p.x, p.z, p.r || 0]]; for (const q of p.items || []) { const M = MODELS[q.m]; if (q.x < 1e8) pts.push([q.x, q.z, M ? M.size * (q.s || 1) * .5 : 0]); }
        if (MOVERS.has(kind)) pts.push(...[0, 1, 2, 3, 4, 5, 6, 7].map(k => [p.x + Math.cos(k * .785) * 300, p.z + Math.sin(k * .785) * 300, 0]));
        if (QUIET[kind] && QUIET[kind].wet && pts.some(([x, z]) => { const [a, b, t] = W.country(x, z); return (t < .5 ? a : b).wet === 'o'; })) { stage.props.splice(stage.props.indexOf(p), 1); return false; }      // sea creatures and boats keep out of the lava
        for (const [x, z, r] of pts) for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (W.caved(x + u * (r + 6), z + v * (r + 6)) > 0) { stage.props.splice(stage.props.indexOf(p), 1); return false; }
        return true; };
    const shuffled0 = window.shuffled; window.shuffled = not => { let i = shuffled0(not); for (let n = 0; n < 8 && clash(not, i); n++) { if (flight.order) flight.order.push(i); i = shuffled0(not); } return i; };
    const turnTo0 = window.turnTo; window.turnTo = (to, soon) => { const f = flight, W = f.world, fr = W.fronts, from = soon ? PLANETS.indexOf(W.here(-f.z + 620)) : fr.length ? fr[fr.length - 1].to : W.first;
        if (!clash(from, to)) return turnTo0(to, soon); let m = window.shuffled(from); for (let n = 0; n < 12 && (m === to || clash(from, m) || clash(m, to)); n++) m = window.shuffled(from); turnTo0(m, soon); f.upNext = to; };      // the way there goes by some other land, then on to where was asked
    window.caveTint = (W, q) => { const Z = zoneAt(q.x, q.z, W.seed), m = q.m;
        if (/^caveShroom/.test(m)) { if (!Z.shroom) return false; if (Z.big && !q.grown) { q.s *= Z.big; q.grown = true; } return true; }
        if (/^stalactite/.test(m)) q.ink = INK[Z.tite]; else if (/^(stalagmite|caveColumn)/.test(m)) q.ink = INK[Z.mite]; else if (/^rock\d/.test(m)) q.ink = INK[Z.mite]; else if (m === 'oreHeap') { if (Z.name !== 'amethyst' && Z.name !== 'lava') return false; } else if (/^crystal_cluster/.test(m) && !q.lean) q.ink = INK[Z.crystal[Math.floor(Math.abs(q.x * 7 + q.z * 3)) % 2]];
        return true; };
    // The floor takes the colour of its rock; in the lava caves glowing cracks run through it.
    const paint = World.prototype.paint; World.prototype.paint = function (x, z, h, out, cell) {
        const r = paint.call(this, x, z, h, out, cell); if (out[3] !== .25 && out[3] < .9) return r; const share = this.caved(x, z); if (share < .2) return r;
        if (out[3] >= .9) { const w = zoneW(x, z, this.seed), k = smooth(.2, .45, share);      // a lake: molten in the lava caves, frozen in the ice
            if (w[3] > .5) { const g = .5 + .5 * Math.abs(noise(x / 30, z / 30, this.seed + 15)); out[0] = mix(out[0], 1, k); out[1] = mix(out[1], .3 + .45 * g, k); out[2] = mix(out[2], .05, k); }
            else if (w[0] > .5) { out[0] = mix(out[0], .7, k); out[1] = mix(out[1], .92, k); out[2] = mix(out[2], 1, k); out[3] = k > .5 ? 0 : out[3]; }
            return r; }
        const w = zoneW(x, z, this.seed), c = blend(w, 'floor'), k = smooth(.2, .45, share), crack = w[3] * (1 - smooth(.03, .14, Math.abs(noise(x / 70, z / 70, this.seed + 14))));
        for (let i = 0; i < 3; i++) out[i] = mix(INK.j[i], mix(c[i], [1, .85, .2][i], crack), k) * .9; out[3] = .45; return r;
    };
    // How far a spot is from the way we fly, from a coarse index of the way's points rebuilt whenever the way grows.
    const CELLW = 60; let index = null, mark = '', version = 0, nearH = 0;      // nearH: the floor at the nearest point of the way, as last found
    const fromWay = (x, z) => {
        const key = version + ':' + way.first + ':' + way.points.length; if (key !== mark) { mark = key; index = new Map(); const P = way.points, W = flight.world, fl = P.map(q => W.height(q[0], q[1]));      // the floor under each point of the way, then the highest of it within 32 to either side
            for (let i = way.first & 1; i < P.length; i += 2) { let top = -1e9; for (let j = Math.max(0, i - 8); j <= Math.min(P.length - 1, i + 8); j++) top = Math.max(top, fl[j]); const k = Math.floor(P[i][0] / CELLW) + ',' + Math.floor(P[i][1] / CELLW); (index.get(k) || index.set(k, []).get(k)).push([P[i][0], P[i][1], top]); } }
        const ci = Math.floor(x / CELLW), cj = Math.floor(z / CELLW); let d2 = 1e12;
        for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const L = index.get((ci + a) + ',' + (cj + b)); if (L) for (const q of L) { const e = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (e < d2) { d2 = e; nearH = q[2]; } } }
        return Math.sqrt(d2);
    };
    World.prototype.fromWay = function (x, z) { return fromWay(x, z); };
    // The roof. Away from the passages it comes down below the floor, so the rock is solid and the passages have walls.
    // Along the way runs a passage: a low tunnel, opening here and there into a great cavern; side branches wander off from it.
    // Where the cave begins, a ridge of mountain stands across the land, the passage running in under it.
    // The roof as it was actually drawn: the flight keeps under this, so it never passes through rock it can see, even where the land has since been worked out a little differently.
    let drawn = new Map(); const ckey = (x, z) => Math.round(x / CELL) * 67108864 + Math.round(z / CELL);
    window.caveFloor = (x, z) => { const W = flight.world, fx = x / CELL, fz = z / CELL, gx = Math.floor(fx), gz = Math.floor(fz), u = fx - gx, v = fz - gz, h = (a, b) => W.height((gx + a) * CELL, (gz + b) * CELL);      // the floor as the grid draws it: straight between its corners, or the true floor where that is lower
        return Math.min(W.height(x, z), mix(mix(h(0, 0), h(1, 0), u), mix(h(0, 1), h(1, 1), u), v)); };
    World.prototype.gridRoof = function (x, z) { const fx = x / CELL, fz = z / CELL, gx = Math.floor(fx), gz = Math.floor(fz), u = fx - gx, v = fz - gz, at = (a, b) => this.ceiling((gx + a) * CELL, (gz + b) * CELL), A = at(0, 0), B = at(1, 0), C = at(0, 1), D = at(1, 1);      // the roof as the grid will draw it, before it has been drawn
        return Math.min(this.ceiling(x, z), mix(mix(A, B, u), mix(C, D, u), v), Math.min(A, B, C, D) + 14); };
    World.prototype.drawnRoof = function (x, z) {      // as the grid draws it: worked out at its corners, straight between them
        const fx = x / CELL, fz = z / CELL, gx = Math.floor(fx), gz = Math.floor(fz), u = fx - gx, v = fz - gz, at = (a, b) => drawn.get((gx + a) * 67108864 + (gz + b));
        const A = at(0, 0), B = at(1, 0), C = at(0, 1), D = at(1, 1), live = this.ceiling(x, z); if (A === undefined || B === undefined || C === undefined || D === undefined || Math.max(A, B, C, D) > 9000) return live;
        return Math.min(live, mix(mix(A, B, u), mix(C, D, u), v), Math.min(A, B, C, D) + 14); };
    World.prototype.ceiling = function (x, z, c, raw) {
        if (c && raw === undefined) { const r = this.ceiling(x, z, c, 'draw'); if (drawn.size > 500000) drawn = new Map(); drawn.set(ckey(x, z), r); return r; }
        const [a, b, t] = this.country(x, z), share = (a.cave ? 1 - t : 0) + (b.cave ? t : 0), s = this.seed;
        if (share < .02) { if (c) c[0] = c[1] = c[2] = c[3] = 0; return share > .006 && this.fromWay(x, z) > 64 ? this.height(x, z) - 1.5 : 1e4; }      // the mountain's foot sealed to the ground, no slit of daylight under it, except at its mouth
        const h = this.height(x, z), h0 = h - (a.cut ? a.cut(x, z, s) * (1 - t) : 0) - (b.cut ? b.cut(x, z, s) * t : 0), K = a.cave && b.cave ? (t < .5 ? a : b) : a.cave ? a : b, wide = a.cave && b.cave ? mix(a.wide, b.wide, t) : K.wide;
        const inside = smooth(.17, .32, share), cav = smooth(.05, .5, noise(x / 420, z / 420, s + 71)) * wide * inside;
        let W = mix(42, 160, cav) + 7 * noise(x / 45, z / 45, s + 76), H = mix(26, 100, cav) + 8 * noise(x / 60, z / 60, s + 77); const crawl = smooth(.42, .62, noise(x / 350, z / 350, s + 79)) * (1 - smooth(0, .3, cav)) * inside; H = mix(H, 17, crawl);      // here and there a low crawl
        const rift = smooth(.45, .62, noise(x / 520, z / 520, s + 83)) * inside * (1 - cav) * (1 - crawl), flat = smooth(.45, .62, noise(x / 560, z / 560, s + 84)) * inside * (1 - rift) * (1 - crawl);      // a tall narrow rift, or a wide low gallery under a flat roof
        W = mix(W, 27, rift); H = mix(H, 118, rift); W = mix(W, 125, flat); H = mix(H, 22, flat); const bow = mix(mix(.45, .14, flat), .1, rift);
        const L = this.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL)); const vault = L && VAULT[L.kind]; let dl = 1e9; if (vault) dl = Math.hypot(x - L.x, z - L.z);
        const d = fromWay(x, z), drips = 5 * smooth(.3, .95, noise(x / 23, z / 23, s + 73)) + 3 * smooth(.35, .9, noise(x / 9, z / 9, s + 74));
        let r = h - 2;
        if (d < W) { const arch = H * Math.pow(1 - (d / W) ** 2, bow) - drips * (d / W); r = Math.max(r, h0 + arch, nearH + arch * smooth(W, W * .3, d)); }      // the passage, vaulted, hung from the floor here and from the floor of the way, so that where the ground falls away beside the way the roof does not come down across it
        if (vault && dl < L.flat * 1.7) r = Math.max(r, Math.max(h0, L.y) + vault * Math.pow(1 - (dl / (L.flat * 1.7)) ** 2, .4));      // a chamber round a landmark
        const br = Math.abs(noise(x / 170, z / 170, s + 78)); if (inside > .5 && br < .07) r = Math.max(r, h0 + 22 * Math.sqrt(1 - (br / .07) ** 2) - drips * .5);      // side branches wandering off
        const lift = Math.min(smooth(.02, .075, share), 1 - inside);      // the mountain over the way in
        if (lift > 0 && d >= W) r = Math.max(r, h + (85 + 35 * noise(x / 70, z / 70, s + 61) + 14 * noise(x / 19, z / 19, s + 62)) * lift);
        if (raw !== true && r - h > 50) { const Hh = this.hole(x, z); if (Hh && Math.hypot(x - Hh[0], z - Hh[1]) < Hh[2]) { if (c) c[0] = c[1] = c[2] = c[3] = 0; return 1e4; } }      // a hole letting the daylight in
        if (c) { const k = blend(zoneW(x, z, s), 'roof'), v = share < .17 ? 1.15 : .85; c[0] = k[0] * v; c[1] = k[1] * v; c[2] = k[2] * v; c[3] = 0; }
        return r;
    };

    // The roof is a second ground, hung upside down, drawn only when a cave land is near.
    const caveRoof = new draw.Ground(CELL, true); caveRoof.on = false;
    const caveMarks = window.caveMarks = new draw.Group(); let mouthKey = '', lastPts = null, marks = []; const walls = new Map(), ribs = new Map(), worms = new Map(), brook = new Map(), veins = new Map(), glows = new Map(), roosts = new Map(); caveMarks.glows = glows; caveMarks.roosts = roosts; let iceAt = -1e9, archAt = -1e9, poolAt = -1e9; caveMarks.walls = walls; caveMarks.brook = brook; caveMarks.ribs = ribs;
    const forget = near.forget.bind(near); near.forget = () => { forget(); caveRoof.forget(); };
    window.caveRoof = caveRoof;
    // The light down each hole falls among whatever else stands on that patch of floor.
    const patch = World.prototype.patch; World.prototype.patch = function (i, j) {
        const key = i + ',' + j, had = this.patches.has(key), list = patch.call(this, i, j); if (had) return list;
        if (this.planet && [this.planet, ...PLANETS].some(P => P.kinds && P.kinds.some(k => k.cave))) {
            for (let n = list.length - 1; n >= 0; n--) { const q = list[n], top = this.ceiling(q.x, q.z); if (top < 9000 && ((!CAVE_MODELS.has(q.m) || top - this.height(q.x, q.z) < 9) && !/^sunShaft/.test(q.m) || !caveTint(this, q))) list.splice(n, 1); }      // nothing buried in the rock, nothing from outside under the roof
        }
        const x0 = (i + .5) * PATCH, z0 = (j + .5) * PATCH, H = this.hole(x0, z0); if (!H || Math.floor(H[0] / PATCH) !== i || Math.floor(H[1] / PATCH) !== j || this.caved(H[0], H[1]) < .5) return list;
        const h = this.height(H[0], H[1]), top = this.ceiling(H[0], H[1], undefined, true); if (top - h <= 50) return list;
        const k = [40, 70, 110, 160, 230].findIndex(v => v * H[2] / 12 >= top - h + 6); list.push({ m: 'sunShaft' + (k < 0 ? 4 : k), x: H[0], z: H[1], y: h - .3, s: H[2] / 12, yaw: 0, ink: INK.y, big: 0, step: 0 }); return list;
    };
    window.caveFollow = f => {
        { const Zw = zoneW(f.x, f.z, f.world.seed); COUNTRY.cavern.air = COUNTRY.tunnels.air = f.world.caved(f.x, f.z) < .5 ? undefined : ['glitter', 'motes', 'spores', 'caveEmbers'][Zw.indexOf(Math.max(...Zw))]; }      // what drifts in the air is the rock's: glitter, dust, spores or embers
        const W = f.world, u = -f.z, on = [-1400, 0, 1400].some(d => { const [P, Q] = W.leg(u + d); return [P, Q].some(q => !q.rooms && q.kinds.some(k => k.cave)); });
        if (on && !caveRoof.on) caveRoof.forget(); caveRoof.on = on; if (!on) { if (mouthKey) { mouthKey = ''; caveMarks.fill([]); } return; }
        // If the way ahead has been laid afresh (a new land chosen, or the route changed), the roof cut along the old way is wrong: cut it again.
        const P0 = way.points; let moved = P0 !== lastPts; for (const [n, x, z] of marks) { const q = P0[n - way.first]; if (q && (q[0] !== x || q[1] !== z)) { moved = true; break; } }
        if (moved) { version++; caveRoof.forget(); mouthKey = ''; walls.clear(); ribs.clear(); worms.clear(); } lastPts = P0; marks = []; for (let n = 0; n < P0.length; n += 8) marks.push([way.first + n, P0[n][0], P0[n][1]]); if (P0.length) marks.push([way.first + P0.length - 1, P0[P0.length - 1][0], P0[P0.length - 1][1]]);
        caveRoof.span = near.span; caveRoof.follow(W, f.x, f.z);
        // The mouths: wherever the way crosses into or out of a cave, a face of rock with the opening in it.
        const key = version + ':' + way.first + ':' + way.points.length; if (key !== mouthKey) { mouthKey = key; const P = way.points, out = [];
            for (let n = 2; n < P.length; n += 2) { const A = P[n - 2], B = P[n], ca = W.caved(A[0], A[1]), cb = W.caved(B[0], B[1]); if ((ca < .02) === (cb < .02)) continue;
                const dx = B[0] - A[0], dz = B[1] - A[1], inward = ca < cb ? 1 : -1, w = (.02 - ca) / ((cb - ca) || 1), x = mix(A[0], B[0], w), z = mix(A[1], B[1], w);
                out.push({ m: 'caveMouth', x, z, y: W.height(x, z) - 1, yaw: Math.atan2(dx * inward, -dz * inward) + Math.PI, s: 1, ink: INK.z, step: 0 }); }
            // The walls: rocks, crystals and stalagmites along the foot of each wall, small stalactites where the roof curves down.
            for (const n of [...walls.keys()]) if (n < way.first) walls.delete(n);
            for (let i = (4 - way.first % 4) % 4; i < P.length - 1; i += 4) { const n = way.first + i; if (walls.has(n)) continue; const A = P[i], B = P[i + 1], [bx, bz] = ahead(Math.atan2(B[0] - A[0], -(B[1] - A[1]))), list = [];
                if (W.caved(A[0], A[1]) > .8 && n - archAt > 260 && hash(n, 3, W.seed + 421) < .04) { const fl = W.height(A[0], A[1]), gap = W.ceiling(A[0], A[1], undefined, true) - fl;      // now and then a natural bridge of rock across a high cavern, overhead, each end grown into the rock
                    if (gap > 78) { let hiF = fl; for (let j = -8; j <= 8; j++) { const Q = P[Math.max(0, Math.min(P.length - 1, i + j))]; hiF = Math.max(hiF, W.height(Q[0], Q[1])); }
                        const Y = hiF + 36 + hash(n, 5, W.seed + 421) * Math.min(16, gap - 72), e = [];
                        for (const sd of [-1, 1]) { let hit = 0; for (let d = 6; d < 240; d += 2) { const x = A[0] - bz * sd * d, z = A[1] + bx * sd * d; if (W.ceiling(x, z, undefined, true) < Y + 8 || W.height(x, z) > Y - 8) { hit = d; break; } } e.push(hit); }
                        const half = (e[0] + e[1]) / 2 + 10; if (e[0] && e[1] && half < 140) { archAt = n; const off = (e[1] - e[0]) / 2, x = A[0] - bz * off, z = A[1] + bx * off;
                            list.push({ m: 'rockArch' + Math.floor(hash(n, 4, W.seed + 421) * 3), x, z, y: Y, yaw: Math.atan2(bx, -bz), s: half, ink: INK[zoneAt(A[0], A[1], W.seed).tite], step: 0, span: 1 }); } } }
                if (W.caved(A[0], A[1]) > .4) for (const sd of [-1, 1]) { let foot = 0, edge = 0;
                    for (let d = 8; d < 175; d += 3) { const x = A[0] - bz * sd * d, z = A[1] + bx * sd * d, gap = W.ceiling(x, z, undefined, true) - W.height(x, z); if (!edge && gap < 20) edge = d; if (gap < 5) { foot = d; break; } }
                    if (!foot) continue; const r = k => hash(n, sd * 7 + k, W.seed + 401), K = W.country(A[0], A[1]), cav = (K[2] < .5 ? K[0] : K[1]).name === 'cavern';
                    if (r(1) < .8) { const d = foot - 2 - r(2) * 4, x = A[0] - bz * sd * d, z = A[1] + bx * sd * d, pick = r(3), m = pick < .45 ? 'rock' + Math.floor(r(4) * 8) : pick < .7 ? (cav ? 'crystal_cluster' + Math.floor(r(4) * 4) : 'oreHeap') : 'stalagmite' + Math.floor(r(4) * 2);
                        list.push({ m, x, z, y: W.height(x, z) - .3, yaw: r(5) * TAU, s: .7 + r(6) * .6, ink: m.startsWith('crystal') ? (r(7) < .5 ? INK.c : INK.m) : m === 'oreHeap' ? INK.o : INK.j, step: 0 }); }
                    if (r(16) < .3) { const Zm = zoneW(A[0], A[1], W.seed); if (Zm[2] > .6 && foot > 40) { const d = foot * (.5 + r(17) * .3), x = A[0] - bz * sd * d, z = A[1] + bx * sd * d, gap = W.ceiling(x, z, undefined, true) - W.height(x, z), m = 'caveShroom' + Math.floor(r(18) * 3), M = MODELS[m];      // giant mushrooms in the fungus caverns, up towards the roof, their caps clear of the way
                        const sc = Math.min(gap * (.5 + r(20) * .3) / M.high, (d - 12) * 2 / M.wide, (foot - d) * 2 / M.wide); if (gap > 40 && sc > 3) list.push({ m, x, z, y: W.height(x, z) - .3, yaw: r(19) * TAU, s: sc, ink: [INK.c, INK.m, INK.g][Math.floor(r(21) * 3)], step: 0, grown: true }); } }
                    if (zoneW(A[0], A[1], W.seed)[1] > .6) for (let c = 0; c < 2; c++) if (r(30 + c) < .55) { const d = foot - 3 - r(32 + c) * 5, x = A[0] - bz * sd * d, z = A[1] + bx * sd * d, m = 'crystal_cluster' + Math.floor(r(34 + c) * 4), M = MODELS[m], sc = Math.min(2 + r(36 + c) * 2.5, (d - 12) / (M.high * .7 + M.wide * .5));      // the amethyst caves lined with big crystals, leaning out from the walls
                        if (sc > 1.2) list.push({ m, x, z, y: W.height(x, z) - .5, yaw: Math.atan2(bz * sd, bx * sd) + (r(38 + c) - .5) * .8, tip: -.35 - r(40 + c) * .35, s: sc, ink: r(42 + c) < .6 ? INK.z : INK.m, step: 0, lean: 1 }); }
                    const Zw = zoneW(A[0], A[1], W.seed), fall = Zw[0] > .6 ? 'frozenFall' : Zw[3] > .6 ? 'lavaFall' : '';      // now and then a fall down the wall, roof to floor, facing the way
                    if (fall && r(14) < .07) { let d = foot - 3, gap = 0, x = 0, z = 0; for (; d > 10; d -= 3) { x = A[0] - bz * sd * d; z = A[1] + bx * sd * d; gap = W.ceiling(x, z, undefined, true) - W.height(x, z); if (gap > 26) break; }
                        const yw = Math.atan2(bz * sd - bx * 1.3, bx * sd + bz * 1.3), sc = (gap + .5) / 40, tx = Math.abs(Math.cos(yw) * -bz * sd + Math.sin(yw) * bx * sd), tz = Math.abs(Math.sin(yw) * -bz * sd - Math.cos(yw) * bx * sd);      // how far its sheet and mound reach towards the way
                        if (gap > 26 && gap < 110 && sc * (13.8 * tx + 9.5 * tz) < d - 9) list.push({ m: fall, x, z, y: W.height(x, z) - .2, yaw: Math.atan2(bz * sd - bx * 1.3, bx * sd + bz * 1.3), s: (gap + .5) / 40, ink: fall === 'lavaFall' ? INK.q : [.55, .92, 1], step: fall === 'lavaFall' ? -r(15) - .001 : 0 }); }
                    if (Zw[3] < .4 && r(80) < .18 && n - poolAt > 60) { let d0 = foot - 6; while (d0 > 16 && W.ceiling(A[0] - bz * sd * d0, A[1] + bx * sd * d0, undefined, true) - W.height(A[0] - bz * sd * d0, A[1] + bx * sd * d0) < 16) d0 -= 2; const x0 = A[0] - bz * sd * d0, z0 = A[1] + bx * sd * d0, hx = W.height(x0 + 2, z0) - W.height(x0 - 2, z0), hz = W.height(x0, z0 + 2) - W.height(x0, z0 - 2), g = Math.hypot(hx, hz) / 4;      // rimstone: a flight of little pools stepping down a sloping floor, each set at the height of the floor where its back meets it
                        if (g > .12 && g < .6 && W.water(x0, z0) < W.height(x0, z0) - 1) { const dx = -hx / (g * 4), dz = -hz / (g * 4), yaw = Math.atan2(-dx, dz), kind = Math.floor(r(82) * 3), sc = 1.7 + r(81) * 1.1, w = (2.8 + kind * .8) * sc, b = (1.3 + kind * .3) * sc, cb = (1.5 + kind * .3) * sc, pools = [], ink = Zw[0] > .5 ? [.85, .97, 1] : [1, .93, .78];
                            let px = x0, pz = z0, py = 1e9; for (let k = 0; k < 6; k++) { const cx = px + dx * cb, cz = pz + dz * cb; if (W.fromWay(cx, cz) < 9 + w || Math.min(W.ceiling(cx, cz, undefined, true), W.gridRoof(cx, cz)) - W.height(cx, cz) < 9 || W.caved(cx, cz) < .5) break;
                                let hi = -1e9; for (const [u, v] of [[0, -cb], [w * .75, -cb * .66], [-w * .75, -cb * .66]]) hi = Math.max(hi, caveFloor(cx + Math.cos(yaw) * u - Math.sin(yaw) * v, cz + Math.sin(yaw) * u + Math.cos(yaw) * v)); const y = Math.min(hi + .05, py - .5 * sc); if (py < 1e8 && py - y > 2.8 * sc || hi - y > .5 * sc) break; let deep = false; for (let i = 0; i <= 6; i++) { const a = -2.29 + 4.58 * i / 6, u = w * 1.16 * Math.sin(a), v = (Math.cos(a) >= 0 ? b : cb) * 1.16 * Math.cos(a); if (caveFloor(cx + Math.cos(yaw) * u - Math.sin(yaw) * v, cz + Math.sin(yaw) * u + Math.cos(yaw) * v) < y - 2.8 * sc) deep = true; } if (deep) break;      // nor where the ground falls away beneath its rim further than the rim's face reaches
                                pools.push({ m: 'rimPool' + kind, x: cx, z: cz, y, yaw, s: sc, ink, step: 0, pool: 1 }); py = y; px = cx + dx * b; pz = cz + dz * b; }
                            if (pools.length > 1) { poolAt = n; list.push(...pools); } } }
                    if (Zw[3] > .6 && r(70) < .2) { const d = foot - 4 - r(71) * 5, x = A[0] - bz * sd * d, z = A[1] + bx * sd * d, m = 'basaltCluster' + Math.floor(r(72) * 3), M = MODELS[m], gap = W.ceiling(x, z, undefined, true) - W.height(x, z), sc = Math.min(1.3 + r(73) * 1.2, (d - 12) / (M.wide * .5), (gap - 4) / M.high);      // in the lava caves, packs of basalt columns along the walls
                        if (sc > .8) list.push({ m, x, z, y: W.height(x, z) - .3, yaw: Math.atan2(bz * sd, bx * sd) + (r(74) - .5) * .5, s: sc, ink: INK.r, step: 0 }); }
                    if (Zw[0] > .6 && r(60) < .05 && n - iceAt > 60) { let d = foot - 6, gap = 0; for (; d > 18; d -= 2) { const x = A[0] - bz * sd * d, z = A[1] + bx * sd * d; gap = W.ceiling(x, z, undefined, true) - W.height(x, z); if (gap > 20) break; }      // in the ice, a mammoth frozen in a block at the foot of the wall
                        const sc = Math.min(2.2, (d - 13) / 2.9, (gap - 2) / 7), x = A[0] - bz * sd * d, z = A[1] + bx * sd * d, yw = Math.atan2(bx, -bz) + (r(61) < .5 ? 0 : Math.PI), y = W.height(x, z) - .3;
                        if (gap > 20 && sc > 1.4) { iceAt = n; list.push({ m: 'mammothIce', x, z, y, yaw: yw, s: sc, ink: [.88, .98, 1], bright: 1.15, step: 0 }, { m: 'mammoth', x: x - Math.sin(yw) * .68 * sc, z: z + Math.cos(yw) * .68 * sc, y: y + .5 * sc, yaw: yw, s: sc * .85, ink: [1, .6, .3], step: .3 }); } }
                    if (Zw[3] < .5 && r(50) < .045) { let d = foot - 4, gap = 0; for (; d > 14; d -= 2) { const x = A[0] - bz * sd * d, z = A[1] + bx * sd * d; gap = W.ceiling(x, z, undefined, true) - W.height(x, z); if (gap > 22) break; }      // a web across the upper corner, now and then with its spider
                        const sc = Math.min(gap * .4 / 9, (d - 10) / 13, 1.7), x = A[0] - bz * sd * d, z = A[1] + bx * sd * d, yw = Math.atan2(bz * sd - bx * 1.3, bx * sd + bz * 1.3);
                        if (gap > 22 && sc > .7) { const y = W.height(x, z) + gap * .6, cx = Math.cos(yw), cz = Math.sin(yw), anchors = [];      // strands from the rim of the web out to the rock it is slung from
                            for (const th of [0, .7, 1.57, 2.44, 3.14, 3.9, 5.5]) { const ux = Math.cos(th), uy = Math.sin(th); for (let t = 9.2 * sc; t < 9.2 * sc + 30; t += 1) { const px = x + cx * ux * t, pz = z + cz * ux * t, py = y + uy * t, dr = W.drawnRoof(px, pz), top = dr < 9000 ? dr : W.ceiling(px, pz, undefined, true);
                                if (py >= top || py <= W.height(px, pz)) { if (t > 9.2 * sc + 1) anchors.push([[x + cx * ux * 9.2 * sc, y + uy * 9.2 * sc, z + cz * ux * 9.2 * sc], [px, py, pz]]); break; } } }
                            list.push({ m: 'caveWeb', x, z, y, yaw: yw, s: sc, ink: [.85, .9, 1], bright: .75, step: 0, anchors }); if (r(51) < .55) list.push({ m: 'caveSpider', x, z, y: y + .3, yaw: yw, tip: -Math.PI / 2, s: sc * .85, ink: Zw[0] > .5 ? INK.m : INK.w, step: 0 }); } }
                    if (edge && r(8) < .6) { const d = edge + r(9) * 4, x = A[0] - bz * sd * d, z = A[1] + bx * sd * d, top = W.ceiling(x, z, undefined, true); if (top - W.height(x, z) > 9) list.push({ m: 'stalactite' + Math.floor(r(10) * 2), x, z, y: top + .4, yaw: r(11) * TAU, s: .5 + r(12) * .4, ink: INK.z, step: 0 }); }
                }
                walls.set(n, list.filter(q => { if (!caveTint(W, q)) return false; const L = W.landmark(Math.floor(q.x / LAND_CELL), Math.floor(q.z / LAND_CELL)); return !L || Math.hypot(q.x - L.x, q.z - L.z) > L.flat * 1.25 + 6; })); }      // nothing grows on a landmark
            for (const L of walls.values()) out.push(...L);
            caveMarks.fill(out); }
        // In the mine tunnels, timber sets every 32 along the way: two posts and a cap beam under the arch of the roof, braced at the corners.
        { const P = way.points; for (const n of [...ribs.keys()]) if (n < way.first) ribs.delete(n);
            for (let i = (8 - way.first % 8) % 8; i < P.length - 1; i += 8) { const n = way.first + i, A = P[i], dd = Math.hypot(A[0] - f.x, A[1] - f.z); if (dd > 380) continue;
                let rib = ribs.get(n); if (rib === undefined) { rib = null; const K = W.country(A[0], A[1]), tw = (K[0].name === 'tunnels' ? 1 - K[2] : 0) + (K[1].name === 'tunnels' ? K[2] : 0);
                    if (tw > .6 && W.caved(A[0], A[1]) > .5) { const B = P[i + 1], [bx, bz] = ahead(Math.atan2(B[0] - A[0], -(B[1] - A[1]))), cap = W.drawnRoof(A[0], A[1]) - 2.5, foot = [];
                        for (const sd of [-1, 1]) { let d = 3; for (; d < 60; d += 1.5) { const x = A[0] - bz * sd * d, z = A[1] + bx * sd * d; if (W.drawnRoof(x, z) - 1.3 < cap) break; } d -= 1.5; const x = A[0] - bz * sd * d, z = A[1] + bx * sd * d; foot.push([x, W.height(x, z), z, d]); }
                        if (foot[0][3] > 8 && foot[1][3] > 8 && foot[0][3] + foot[1][3] < 56 && cap - Math.max(foot[0][1], foot[1][1]) > 9 && cap - W.height(A[0], A[1]) < 32) { const [L, R] = foot, cL = [L[0], cap, L[2]], cR = [R[0], cap, R[2]], to = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], br = 4 / Math.hypot(cR[0] - cL[0], cR[2] - cL[2]);
                            rib = { cap, x: A[0], z: A[1], segs: [[L, cL], [cL, cR], [cR, R], [to(cL, L, 4 / (cap - L[1])), to(cL, cR, br)], [to(cR, R, 4 / (cap - R[1])), to(cR, cL, br)]], bx, bz };
                            const len = Math.hypot(cR[0] - cL[0], cR[2] - cL[2]), ux = (cR[0] - cL[0]) / len * .6, uz = (cR[2] - cL[2]) / len * .6;      // packing blocks wedged between the cap and the rock, so the set bears on the roof
                            const rf = (x, z) => { const d = W.drawnRoof(x, z); return (d < 9000 ? d : W.ceiling(x, z, undefined, true)) + .3; }, fr = [], bk = [];
                            for (const t of [.06, .22, .38, .5, .62, .78, .94]) { const q = to(cL, cR, t), top = rf(q[0], q[2]); if (top - cap < .4 || top - cap > 9) { if (fr.length) break; continue; }      // packing blocks wedged between the cap and the rock
                                const a = [q[0] - ux, cap, q[2] - uz], b = [q[0] + ux, cap, q[2] + uz]; rib.segs.push([a, [a[0], top, a[2]]], [b, [b[0], top, b[2]]]);
                                const f0 = [q[0] - bx * 3.2, 0, q[2] - bz * 3.2], b0 = [q[0] + bx * 3.2, 0, q[2] + bz * 3.2]; f0[1] = rf(f0[0], f0[2]); b0[1] = rf(b0[0], b0[2]); fr.push(f0); bk.push(b0); rib.segs.push([f0, b0]); }
                            for (let k = 1; k < fr.length; k++) rib.segs.push([fr[k - 1], fr[k]], [bk[k - 1], bk[k]]); } }      // and the lagging over them: boards laid flat against the rock, the length of the set
                    ribs.set(n, rib); }
                if (!rib) continue; const k = Math.min(1, (380 - dd) / 140), ink = [1, .62, .26];
                for (const [a, b] of rib.segs) { loose.line(a, b, ink, k, 1.7); loose.line([a[0] + rib.bx * 1.2, a[1], a[2] + rib.bz * 1.2], [b[0] + rib.bx * 1.2, b[1], b[2] + rib.bz * 1.2], ink, k * .6, 1.2); }
                if (n % 16 === 0) { const [cl, cr] = rib.segs[1], t = n % 32 ? .82 : .18, sw = Math.sin(f.time * 1.4 + n) * .22, ux = -rib.bz, uz = rib.bx, hx = cl[0] + (cr[0] - cl[0]) * t, hy = cl[1], hz = cl[2] + (cr[2] - cl[2]) * t;      // a lantern on every other set, hung from the cap off to one side, swinging a little
                    const x = hx + rib.bx * sw, z = hz + rib.bz * sw, y = hy - 1.5, lt = [1, .85, .42]; loose.line([hx, hy, hz], [x, y, z], [.75, .55, .3], k * .7, .8);
                    const c = (i, j, h) => [x + ux * i * .32 + rib.bx * j * .32, y - h, z + uz * i * .32 + rib.bz * j * .32]; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { loose.line(c(i, j, .15), c(i, j, .95), lt, k * .8, 1); loose.line(c(i, j, .15), [x, y, z], lt, k * .8, 1); }
                    for (const h of [.15, .95]) loose.line(c(-1, -1, h), c(1, 1, h), lt, k * .5, 1); loose.line([x, y - .4, z], [x, y - .7, z], [1, .95, .6], k, 6); } } }
        // Veins of ore in the walls of the mine tunnels, glinting: short zigzags of gold or silver set into the rock a few feet up, one side or the other.
        { const P = way.points; for (const n of [...veins.keys()]) if (n < way.first) veins.delete(n);
            for (let i = (3 - way.first % 3) % 3; i < P.length - 1; i += 3) { const n = way.first + i, A = P[i], dd = Math.hypot(A[0] - f.x, A[1] - f.z); if (dd > 260) continue;
                let v = veins.get(n); if (v === undefined) { v = null; const K = W.country(A[0], A[1]), tw = (K[0].name === 'tunnels' ? 1 - K[2] : 0) + (K[1].name === 'tunnels' ? K[2] : 0), r = q => hash(n, q, W.seed + 671);
                    if (tw > .6 && W.caved(A[0], A[1]) > .5 && r(0) < .55) { const B = P[i + 1], [bx, bz] = ahead(Math.atan2(B[0] - A[0], -(B[1] - A[1]))), sd = r(1) < .5 ? -1 : 1, hv = 3 + r(2) * 6, pts = [];
                        for (let j = 0; j < 7; j++) { const along = (j - 3) * 2.2, cx = A[0] + bx * along, cz = A[1] + bz * along, fl = W.height(cx, cz), want = fl + hv + (j % 2 ? .7 : -.5) * (.6 + r(3 + j)); let hit = null;
                            for (let d = 4; d < 60; d += .5) { const x = cx - bz * sd * d, z = cz + bx * sd * d, rf = W.drawnRoof(x, z); if (rf > 9000) break; if (rf < want) { hit = [x, want, z]; break; } } if (!hit) { pts.length = 0; break; } pts.push(hit); }
                        if (pts.length > 4) v = { pts, ink: r(9) < .5 ? [1, .85, .3] : [.85, .92, 1] }; else if (W.drawnRoof(A[0], A[1]) > 9000) continue; }
                    veins.set(n, v); }
                if (!v) continue; const k = Math.min(1, (260 - dd) / 100); for (let j = 1; j < v.pts.length; j++) loose.line(v.pts[j - 1], v.pts[j], v.ink, k * (.45 + .55 * Math.max(0, Math.sin(f.time * 2.3 + j * 1.9 + n))), 1.4); } }
        // Glow-worms in the fungus caves: from the roof, curtains of fine threads hanging still, beaded with drops that glimmer; each one hangs from the rock as drawn, and none over the way.
        { const P = way.points; for (const n of [...glows.keys()]) if (n < way.first) glows.delete(n);
            for (let i = (4 - way.first % 4) % 4; i < P.length - 1; i += 4) { const n = way.first + i, A = P[i], dd = Math.hypot(A[0] - f.x, A[1] - f.z); if (dd > 230) continue;
                let v = glows.get(n); if (v === undefined) { const r = q => hash(n, q, W.seed + 691); v = null;
                    if (zoneW(A[0], A[1], W.seed)[2] > .55 && W.caved(A[0], A[1]) > .6 && r(0) < .5) { const B = P[i + 1], [bx, bz] = ahead(Math.atan2(B[0] - A[0], -(B[1] - A[1]))), th = []; let wait = false;
                        for (let c = 0; c < 2 && !wait; c++) { const cs = (r(1 + c) < .5 ? -1 : 1) * (18 + r(3 + c) * 36), ca = (r(5 + c) - .5) * 10;      // a curtain or two, a dozen threads close together
                            for (let j = 0; j < 12; j++) { const h = q => r(10 + c * 40 + j * 3 + q), side = cs + (h(0) - .5) * 9, along = ca + (h(1) - .5) * 9, x = A[0] + bx * along - bz * side, z = A[1] + bz * along + bx * side, rf = W.drawnRoof(x, z); if (rf > 9000) { wait = true; break; }
                                const gap = rf - caveFloor(x, z); if (gap < 18 || W.fromWay(x, z) < 14) continue; th.push({ x, z, top: rf + .05, len: Math.min(gap * .38, 4 + h(2) * 9), ph: h(0) * 40 }); } }
                        if (wait) continue; if (th.length) v = th; }
                    glows.set(n, v); }
                if (!v) continue; const k = Math.min(1, (230 - dd) / 80);
                for (const t of v) { const sw = Math.sin(f.time * .7 + t.ph) * .15; loose.line([t.x, t.top, t.z], [t.x + sw, t.top - t.len, t.z], [.45, .8, 1], k * .55, 1.1); loose.line([t.x - .25, t.top - .05, t.z], [t.x + .25, t.top - .05, t.z], [.7, .95, 1], k * .9, 3);
                    for (let q = 1; q <= 5; q++) { const y = t.top - t.len * q / 5.3, x = t.x + sw * q / 5.3; loose.line([x, y + .09, t.z], [x, y - .09, t.z], [.75, .95, 1], k * (.6 + .4 * Math.sin(f.time * 1.3 + t.ph * 3 + q * 1.7)), 3.2); } } } }
        // Bats roosting: a cluster hanging upside down from the roof, wings folded, until we come near; then they drop from the rock and stream away down the passage past us.
        { const P = way.points; for (const n of [...roosts.keys()]) if (n < way.first) roosts.delete(n); for (const k of f.flocks) if (k.roost) { k.side += (Math.sign(k.side) * clamp(Math.abs(k.side), 13, 18) - k.side) * .025; const [px, pz, ph] = onWay(k.along), [qx, qz] = ahead(ph); for (let t = 0; t < 8 && Math.abs(k.side) > 7; t++) { const e = k.side + Math.sign(k.side) * 8, x = px - qz * e, z = pz + qx * e; if (W.drawnRoof(x, z) - W.height(x, z) > 16) break; k.side *= .9; } }      // a flock off its roost drifts in from the wall to the middle of the passage
            for (let i = (8 - way.first % 8) % 8; i < P.length - 1; i += 8) { const n = way.first + i, A = P[i], dd = Math.hypot(A[0] - f.x, A[1] - f.z); if (dd > 220) continue;
                let v = roosts.get(n); if (v === undefined) { const r = q => hash(n, q, W.seed + 717); v = null;
                    if (zoneW(A[0], A[1], W.seed)[3] < .4 && W.caved(A[0], A[1]) > .6 && r(0) < .22) { const B = P[i + 1], [bx, bz] = ahead(Math.atan2(B[0] - A[0], -(B[1] - A[1]))), side = (r(1) < .5 ? -1 : 1) * (7 + r(2) * 22), along = (r(3) - .5) * 8, cx = A[0] + bx * along - bz * side, cz = A[1] + bz * along + bx * side, bats = []; let wait = false;
                        for (let j = 0; j < 8 + Math.floor(r(4) * 10); j++) { const h = q => r(10 + j * 3 + q), x = cx + (h(0) - .5) * 6, z = cz + (h(1) - .5) * 6, rf = W.drawnRoof(x, z); if (rf > 9000) { wait = true; break; } if (rf - caveFloor(x, z) < 16) continue; bats.push([x, rf, z, h(2) * 9]); }
                        if (wait) continue; if (bats.length > 4) v = { bats, side, x: cx, z: cz, gone: false }; }
                    roosts.set(n, v); }
                if (!v || v.gone) continue; const [hx, hz] = ahead(f.heading), fw = (v.x - f.x) * hx + (v.z - f.z) * hz;
                if (fw < 60 && fw > -20) { v.gone = true; const birds = v.bats.map(() => ({ a: (rand() - .5) * 11, b: (rand() - .5) * 18, c: (rand() - .5) * 5, beat: rand() * TAU })), top = Math.min(...v.bats.map(q => q[1]));      // startled
                    f.flocks.push({ cave: true, roost: true, along: n * STEP, side: v.side, lift: rand() * .4, x: v.x, z: v.z, y: top - 2, size: .9, speed: 15 + rand() * 6, ink: INK.v, bat: true, heading: f.heading, birds, life: 3 }); continue; }
                const k = Math.min(1, (220 - dd) / 70) * .85, ink = INK.v, ux = Math.cos(f.heading), uz = Math.sin(f.heading);
                for (const [x, top, z, ph] of v.bats) { const sw = Math.sin(f.time * .9 + ph) * .06, at = (o, d) => [x + ux * (o + sw * d), top - d, z + uz * (o + sw * d)];      // hooked to the rock, body and folded wings hanging, head down
                    loose.line(at(0, 0), at(0, .3), ink, k, 1); loose.line(at(0, .3), at(.3, .8), ink, k, 1.2); loose.line(at(.3, .8), at(0, 1.45), ink, k, 1.2); loose.line(at(0, .3), at(-.3, .8), ink, k, 1.2); loose.line(at(-.3, .8), at(0, 1.45), ink, k, 1.2); } } }
        // A grotto, once made: columns standing in the way taken out, the rest reaching from the floor (or the lake bed) up into the roof; the island's stalagmites set on it.
        for (const L of [...W.landmarks.values()]) if (L && L.kind === 'grotto' && !L.fitted && Math.hypot(L.x - f.x, L.z - f.z) < 900) { const P = way.points; let im = -1, bd = 1e9;
            for (let i = 0; i < P.length; i += 2) { const d = Math.hypot(P[i][0] - L.x, P[i][1] - L.z); if (d < bd) { bd = d; im = i; } } if (bd > L.flat * 2 || P.length - im < 40) continue; L.fitted = true;      // only once the way is laid past it
            L.items = L.items.filter(q => { const fl = W.height(q.x, q.z); if (q.grotto === 'isle') { q.y = fl - .3; q.s = q.s0; return true; }
                const gap = W.ceiling(q.x, q.z, undefined, true) - fl; if (W.fromWay(q.x, q.z) < 24 || gap < 24 || gap > 160) return false; Object.assign(q, { y: fl - .8, s: (gap + 1.6) / 40, big: MODELS.caveColumn.wide * gap / 80 }); return true; });
            if (L.lake && bd > 52) { const sv = (way.first + im) * STEP, Z = zoneAt(L.x, L.z, W.seed), th = hash(L.x, L.z, W.seed + 660) * TAU;
                add({ kind: 'lakeSerpent', x: L.x, z: L.z, y: L.water, s: sv, to: sv + 140, off: 0, r: 0, tall: 6, cx: L.x, cz: L.z, R: 30, th, items: [{ m: 'serpent', x: L.x, y: L.water, z: L.z, s: .8, yaw: 0, ink: Z.name === 'fungus' ? [1, .4, .8] : [.3, 1, .55], step: 0 }] }, QUIET.lakeSerpent); }
            f.patchAt = null; }
        // A dwarf hall, once made: each pillar reaching up into the roof it holds, and the great door set in the wall at the end of its aisle, on the side away from the way.
        for (const L of [...W.landmarks.values()]) if (L && L.kind === 'dwarfHall' && !L.fitted && Math.hypot(L.x - f.x, L.z - f.z) < 700) { L.fitted = true;
            for (const q of L.items) if (q.m === 'dwarfPillar') { const gap = W.ceiling(q.x, q.z, undefined, true) - q.y + 1.5; const st = clamp((gap / 1.2 - 31.8) / 72, 0, 15 / 16); Object.assign(q, { m: 'dwarfPillarTall', step: st, s: clamp(gap / (31.8 + 72 * st), .8, 2) }); }
            for (const dir of [L.yaw, L.yaw + Math.PI]) { let at = 0; for (let d = 30; d < 150; d += 4) { const x = L.x + Math.sin(dir) * d, z = L.z - Math.cos(dir) * d; if (W.fromWay(x, z) < 50) break; if (W.ceiling(x, z, undefined, true) - W.height(x, z) < 33) { at = d - 5; break; } }
                if (at) { const q = put(L, 'dwarfDoor', dir, at, 1, dir + Math.PI, INK.j); q.y = W.height(q.x, q.z) - .5; L.items.push(q); break; } } f.patchAt = null; }
        // Spores drifting down from under the giant mushrooms' caps in the fungus caves, swaying, slow, each a speck of the cap's own colour, paler, fading out before the floor.
        for (const L of walls.values()) for (const q of L) if (q.grown && Math.hypot(q.x - f.x, q.z - f.z) < 240) { const M = MODELS[q.m], top = q.y + M.high * q.s * .6, fall = top - q.y - 2, rr = M.wide * q.s * .32, c = q.ink.map(v => .5 + v * .5);
            for (let j = 0; j < 9; j++) { const h = hash(Math.round(q.x), Math.round(q.z) + j, 683), t = (f.time * .045 + h) % 1, a = h * TAU * 7, d = rr * (.35 + .65 * hash(j, Math.round(q.z), 684)), x = q.x + Math.cos(a) * d + Math.sin(t * 9 + j) * 1.6, z = q.z + Math.sin(a) * d + Math.cos(t * 7 + j) * 1.6, y = top - t * fall;
                loose.line([x, y, z], [x, y + .22, z], c, Math.min(1, t * 6, (1 - t) * 3), 4.5); } }
        // Drops falling now and then from the tips of the stalactites, and from the roof over the grotto lakes: a streak falling faster and faster, then rings spreading on water, or a little splash on rock. Not in the lava caves.
        { const g = 34, c = [.7, .93, 1], drop = (x, z, D, dd) => { const T = Math.sqrt(2 * Math.max(.1, D.tip - D.land) / g), t = (f.time + D.ph) % D.P, k = Math.min(1, (190 - dd) / 70);
                if (t < T) { const y = D.tip - .5 * g * t * t, v = g * t; loose.line([x, y, z], [x, y + Math.min(2.6, .5 + v * .07), z], c, k, 3.2); return; }
                const u = t - T; if (D.wet) { if (u < 1.6) for (const [r0, a0] of [[.4, 1], [-.7, .7], [-1.8, .45]]) { const R = r0 + u * 4.5; if (R <= 0) continue; const pts = Array.from({ length: 17 }, (_, j) => [x + Math.cos(j / 16 * TAU) * R, D.land, z + Math.sin(j / 16 * TAU) * R]); for (let j = 1; j < 17; j++) loose.line(pts[j - 1], pts[j], c, k * a0 * (1 - u / 1.6), 1.8); } }
                else if (u < .4) for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + D.ph, o = u * 6, px = x + Math.cos(a) * o, pz = z + Math.sin(a) * o, y = D.land + u * 5 - u * u * 12; loose.line([px, y, pz], [px + Math.cos(a) * .45, y + .35, pz + Math.sin(a) * .45], c, k * (1 - u / .4), 2.2); } };
            for (const L of walls.values()) for (const q of L) { if (!q.seated || !/^stalactite/.test(q.m)) continue; const dd = Math.hypot(q.x - f.x, q.z - f.z); if (dd > 190) continue;
                if (q.drop === undefined) { const h = hash(Math.round(q.x * 3), Math.round(q.z * 3), 691), K = W.country(q.x, q.z), wl = (K[2] < .5 ? K[0] : K[1]).water ?? -1e9, fl = caveFloor(q.x, q.z);
                    q.drop = h < .6 && zoneW(q.x, q.z, W.seed)[3] < .5 ? { tip: q.y + MODELS[q.m].low * q.s, wet: fl < wl - .2, land: Math.max(fl + .1, wl + .05), P: 2.2 + h * 5, ph: h * 37 } : null; }
                if (q.drop) drop(q.x, q.z, q.drop, dd); }
            for (const L of W.landmarks.values()) { if (!L || L.kind !== 'grotto' || !L.lake) continue; const dd = Math.hypot(L.x - f.x, L.z - f.z); if (dd > 300) continue;
                if (!L.drips) { if (W.drawnRoof(L.x, L.z) > 9000) continue; L.drips = []; for (let j = 0; j < 40 && L.drips.length < 9; j++) { const h = hash(j, Math.round(L.x), 693), a = h * TAU * 13, d = 14 + hash(j, Math.round(L.z), 694) * L.flat * .7, x = L.x + Math.cos(a) * d, z = L.z + Math.sin(a) * d, rf = W.drawnRoof(x, z);
                        if (rf < 9000 && caveFloor(x, z) < L.water - .5 && W.fromWay(x, z) > 6) L.drips.push({ x, z, tip: rf - .3, wet: true, land: L.water + .05, P: 1.8 + h * 3.5, ph: h * 41 }); } }
                for (const D of L.drips) drop(D.x, D.z, D, Math.hypot(D.x - f.x, D.z - f.z)); } }
        // Each prop set against the rock as the grid draws it, once it comes near: stalactites pushed up into the drawn roof, everything standing on the floor sunk to the lowest drawn floor under its foot, so no edge hangs over a dip. Anything that would have to sink too far is taken away; a fall sunk is stretched to reach the roof again.
        { let moved = false; for (const L of walls.values()) for (let i = 0; i < L.length; i++) { const q = L[i]; if (q.seated || Math.hypot(q.x - f.x, q.z - f.z) > 300) continue; const M = MODELS[q.m]; if (!M || q.m === 'mammoth' || q.m === 'caveWeb' || q.m === 'caveSpider' || q.lean || q.span || q.pool) { q.seated = 1; continue; }
                const c = Math.cos(q.yaw), sn = Math.sin(q.yaw), at = (lx, lz) => [q.x + lx * c - lz * sn, q.z + lx * sn + lz * c];
                if (/^stalactite/.test(q.m)) { if (W.drawnRoof(q.x, q.z) > 9000) continue; const R = M.wide * q.s * .4; let hi = -1e9; for (let a = -1; a < 8; a++) { const [x, z] = a < 0 ? [q.x, q.z] : at(Math.cos(a * .785) * R, Math.sin(a * .785) * R); hi = Math.max(hi, W.drawnRoof(x, z)); } if (hi + .4 > q.y) { q.y = hi + .4; moved = true; } q.seated = 1; continue; }
                const fall = /Fall$/.test(q.m), [w, z0, z1] = fall ? [13.5, -10, 4] : q.m === 'mammothIce' ? [2.9, -5.2, 5.2] : /^caveShroom/.test(q.m) ? [M.wide * .09, -M.wide * .09, M.wide * .09] : [M.wide * .4, -M.wide * .4, M.wide * .4];
                let lo = 1e9; for (const [u, v] of [[0, .5], [-1, 0], [1, 0], [-1, 1], [1, 1], [0, 0], [0, 1], [-1, .5], [1, .5]]) { const [x, z] = at(u * w * q.s, (z0 + (z1 - z0) * v) * q.s); lo = Math.min(lo, caveFloor(x, z)); }
                const dy = lo - .3 - q.y; q.seated = 1; if (dy > -.05) continue; moved = true;
                if (-dy > M.high * q.s * (fall ? .15 : /^rock/.test(q.m) ? 1.2 : .35)) { const gone = q.m === 'mammothIce' ? 2 : 1; L.splice(i, gone); i--; continue; }
                if (fall) { const top = q.y + 40 * q.s; q.y += dy; q.s = (top - q.y) / 40; } else { q.y += dy; if (q.m === 'mammothIce' && L[i + 1] && L[i + 1].m === 'mammoth') L[i + 1].y += dy; } }
            if (moved) mouthKey = null; }
        // The webs' anchor strands, out to the rock.
        for (const L of walls.values()) for (const q of L) if (q.anchors && Math.hypot(q.x - f.x, q.z - f.z) < 320) for (const [a, b] of q.anchors) loose.line(a, b, [.85, .9, 1], .6, .8);
        // The spiders' threads, up to the roof.
        for (const P of stage.props) if (P.kind === 'spiders') for (const q of P.items) { const top = W.drawnRoof(q.x, q.z); if (top < 9000) loose.line([q.x, q.y + 1.7 * q.s, q.z], [q.x, top, q.z], [.85, .88, .95], .75, 1); }
        // Streams along the floor beside the way: water running downhill, a river of lava in the lava caves, frozen in the ice. Each comes and goes along the way,
        // tapering to a point where it rises and where it sinks, and runs out into any lake it meets. Banks, and streaks of flow moving downstream.
        { const P = way.points; for (const n of [...brook.keys()]) if (n < way.first) brook.delete(n);
            const at = i => { if (i < 0 || i >= P.length) return null; const n = way.first + i; let e = brook.get(n); if (e !== undefined) return e; e = null; const A = P[i], B = P[Math.min(i + 1, P.length - 1)], s = W.seed;
                if (W.caved(A[0], A[1]) > .6) { const on = smooth(.1, .2, noise(A[0] / 650, A[1] / 650, s + 640)), L = W.landmark(Math.floor(A[0] / LAND_CELL), Math.floor(A[1] / LAND_CELL));
                    if (on > 0 && !(L && Math.hypot(A[0] - L.x, A[1] - L.z) < L.flat * 1.4 + 14)) { const hd = Math.atan2(B[0] - A[0], -(B[1] - A[1])), [bx, bz] = ahead(hd), d = 11 * noise(A[0] / 160, A[1] / 160, s + 641) + 3 * noise(A[0] / 38, A[1] / 38, s + 643), x = A[0] - bz * d, z = A[1] + bx * d, h = W.height(x, z);
                        const Zw = zoneW(x, z, s), kind = Zw[3] > .5 ? 'lava' : Zw[0] > .5 ? 'ice' : 'water'; if (h > W.country(x, z)[0].water + .5) e = { x, z, y: h + .45, w: on * (2.6 + 1.6 * noise(x / 70, z / 70, s + 642) + .5 * noise(x / 13, z / 13, s + 644)), nx: -bz, nz: bx, kind }; } }
                brook.set(n, e); return e; };
            const INKS = { water: [[.25, .55, 1], [.55, .88, 1], .55], lava: [[1, .7, .15], [1, 1, .6], .16], ice: [[.75, .92, 1], [.55, .8, 1], 0] };
            for (let i = 0; i < P.length - 2; i++) { const A = P[i], dd = Math.hypot(A[0] - f.x, A[1] - f.z); if (dd > 300) continue; const a = at(i), b = at(i + 1); if (!a || !b || a.kind !== b.kind) continue;
                const [bank, flow, sp] = INKS[a.kind], k = Math.min(1, (300 - dd) / 110), aw = a.w * (at(i - 1) ? 1 : .15), bw = b.w * (at(i + 2) ? 1 : .15);
                for (const sd of [-1, 1]) loose.line([a.x + a.nx * aw * sd, a.y, a.z + a.nz * aw * sd], [b.x + b.nx * bw * sd, b.y, b.z + b.nz * bw * sd], bank, k * (a.kind === 'lava' ? 1 : .8), a.kind === 'lava' ? 2.2 : 1.3);
                if (a.kind === 'lava') for (const sd of [-.45, .45]) loose.line([a.x + a.nx * aw * sd, a.y, a.z + a.nz * aw * sd], [b.x + b.nx * bw * sd, b.y, b.z + b.nz * bw * sd], [1, .9, .35], k * .45, 1.4);      // lava glows hotter towards the middle
                const n = way.first + i, [u, v] = a.y >= b.y ? [a, b] : [b, a], [uw, vw] = a.y >= b.y ? [aw, bw] : [bw, aw];
                if (sp && n % (a.kind === 'lava' ? 3 : 2) === 0) for (const ph of [0]) { const t = ((f.time * sp + n * .37 + ph) % 1 + 1) % 1, tm = Math.min(1, t + .2), edge = (t, sd) => { const w = uw + (vw - uw) * t; return [u.x + (v.x - u.x) * t + (u.nx + (v.nx - u.nx) * t) * w * sd * .92, u.y + (v.y - u.y) * t, u.z + (v.z - u.z) * t + (u.nz + (v.nz - u.nz) * t) * w * sd * .92]; };      // ripples: arcs across the stream, bowed downstream, running down it
                    const L = edge(t, -1), R = edge(t, 1), M = [(u.x + (v.x - u.x) * tm), u.y + (v.y - u.y) * tm, (u.z + (v.z - u.z) * tm)], g = k * (a.kind === 'lava' ? .9 : .7) * Math.sin(Math.PI * t);
                    loose.line(L, M, flow, g, a.kind === 'lava' ? 1.6 : 1.1); loose.line(M, R, flow, g, a.kind === 'lava' ? 1.6 : 1.1); }
                else if (n % 2) loose.line([a.x - a.nx * aw * .8 + a.nz * .6, a.y, a.z - a.nz * aw * .8 - a.nx * .6], [a.x + a.nx * aw * .7 - a.nz * .4, a.y, a.z + a.nz * aw * .7 + a.nx * .4], flow, k * .6, 1); } }
        // Glow-worms in the amethyst and fungus caves: threads hanging from the roof to either side of the way, a bead of light at each tip.
        { const P = way.points; for (const n of [...worms.keys()]) if (n < way.first) worms.delete(n);
            for (let i = (3 - way.first % 3) % 3; i < P.length - 1; i += 3) { const n = way.first + i, A = P[i], dd = Math.hypot(A[0] - f.x, A[1] - f.z); if (dd > 300) continue;
                let list = worms.get(n); if (list === undefined) { list = []; const Zw = zoneW(A[0], A[1], W.seed), on = Math.max(Zw[1], Zw[2]);
                    if (on > .5 && W.caved(A[0], A[1]) > .5) { const B = P[i + 1], [bx, bz] = ahead(Math.atan2(B[0] - A[0], -(B[1] - A[1])));
                        for (let c = 0; c < 6; c++) { const r = k => hash(n, c * 9 + k, W.seed + 611); if (r(0) > on * .9) continue; const d = (r(1) < .5 ? -1 : 1) * (8 + r(2) * 30), x = A[0] - bz * d + bx * r(3) * 10, z = A[1] + bx * d + bz * r(3) * 10, top = W.drawnRoof(x, z), fl = W.height(x, z);
                            if (top > 9000 || top - fl < 16) continue; const L = Math.min(2.5 + r(4) * 6, (top - fl) * .3); list.push([x, top - .2, z, L]); } }
                    worms.set(n, list); }
                const k = Math.min(1, (300 - dd) / 110); for (const [x, y, z, L] of list) { loose.line([x, y, z], [x, y - L, z], [.35, .95, .8], k * .55, .8); loose.line([x - .25, y - L, z], [x + .25, y - L, z], [.6, 1, .9], k, 2.2); } } }
        // Nothing that flies in the open sky comes into a cave.
        if (W.caved(f.x, f.z) > .2) { if (stage.props.some(p => SKY_SIGHTS.has(p.kind))) stage.props = stage.props.filter(p => !SKY_SIGHTS.has(p.kind)); if (f.giant && SKY_GIANTS.has(f.giant.kind)) f.giant = null; }
        // Nor anything from outside carried in under the roof: a sight that has wandered in, a giant, a flock of birds (the cave's own bats excepted).
        if ((caveFollow.tick = (caveFollow.tick || 0) + 1) % 6 === 0) stage.props = stage.props.filter(p => CAVE_KINDS.has(p.kind) || !(p.items || []).some(q => q.show !== false && W.caved(q.x, q.z) > .02));
        if (f.giant && W.caved(f.giant.x ?? f.x, f.giant.z ?? f.z) > .02) f.giant = null; f.ships = f.ships.filter(k => W.caved(k.x, k.z) < .02); if (W.caved(f.x, f.z) > .1) f.flocks = f.flocks.filter(k => k.cave);

    };
})();
