'use strict';
// The Jungle: rainforest lowlands cut by winding rivers, and steep jungle hills. Giant trees stand out over the canopy, vines hang everywhere,
// and ruined temples, colossal stone heads and waterfalls lie along the way. Macaws cross over, monkeys leap from tree to tree, crocodiles
// lurk in the rivers, the giant snake slides through, and now and then a downpour sweeps over. The great stepped temple is the land's monument.
// It adds to the tables in world.js, route.js and stage.js, so it comes after them.
(() => {
    INK.J = [.05, .85, .3]; INK.L = [1, .76, .3];      // J: the jungle's deep green; L: the gold stone of its ruins
    // A river: along a winding line, the ground drops below the water, with sloping banks.
    const river = (x, z, s) => 1 - smooth(.03, .08, Math.abs(noise(x / 560, z / 560, s + 91)));
    const sunk = (b, x, z, s) => mix(b, Math.min(b, SEA - 4), river(x, z, s));
    const low = (x, z, s) => country(x, z, s) * .55 + canyons(x, z, s) * .3 + noise(x / 60, z / 60, s + 17) * 1.4;
    const high = (x, z, s) => country(x, z, s) * 1.45 + canyons(x, z, s) * 1.15 + noise(x / 90, z / 90, s + 18) * 4;
    // The mangrove swamp: flat mud barely above the water and shallow lagoons, threaded with tidal creeks.
    const creek = (x, z, s) => 1 - smooth(.05, .11, Math.abs(noise(x / 230, z / 230, s + 95)));
    const flats = (x, z, s) => { const b = SEA + .7 + noise(x / 90, z / 90, s + 33) * 2.6 + noise(x / 26, z / 26, s + 34) * .7 + country(x, z, s) * .06; return mix(b, Math.min(b, SEA - 3.5), creek(x, z, s)); };
    const kapoks = (much, size = .9) => [0, 1, 2].map(i => ['kapok' + i, much, size, .3, 'g', 4.5]);
    const canopy = much => [['canopyTree0', much * 1.6, 1, .35, 'e'], ['canopyTree1', much * .8, 1, .35, 'J'], ['canopyTree2', much * 1.4, 1, .35, 'J'], ['canopyTree3', much * .8, 1, .35, 'e']];
    COUNTRY.rainforest = { water: SEA, wet: 'u', clump: .22, density: 16, reach: .6, air: 'rain', showers: true, birds: 'none', height: (x, z, s) => sunk(low(x, z, s), x, z, s),
        scenery: [...canopy(1), ...kapoks(.22), ['treeFern0', 1, 1, .4, 'g'], ['treeFern1', .8, 1, .4, 'g'], ['banana0', .8, 1.1, .4, 'g'], ['banana1', .5, 1.1, .4, 'g'], ['elephantEar', 1, 1.2, .5, 'g'], ['fern', 1.5, 1.3, .6, 'a'], ['palm', .5, 1.4, .4, 'g'], ['banyan', .12, 1, .3, 'e', 4], ...rocks(.3, .8)],
        balloons: true, balloonUp: 36, animals: ['jungleElephant', 'jungleElephant', 'jaguar', 'tapir'], landmarks: ['templeRuins', 'jungleFalls', 'headsCourt', 'treetops', 'templeRuins', 'headsCourt'], giant: ['anaconda', 'anaconda', 'anaconda', 'bigApe'] };
    COUNTRY.junglehills = { water: SEA, wet: 'u', clump: .3, density: 13, reach: .66, air: 'rain', showers: true, birds: 'none', height: (x, z, s) => sunk(high(x, z, s), x, z, s),
        scenery: [...canopy(.9), ...kapoks(.12), ['treeFern0', 1.6, 1, .4, 'g'], ['treeFern1', 1.4, 1, .4, 'g'], ['banana0', .4, 1.1, .4, 'g'], ['elephantEar', .6, 1.2, .5, 'g'], ['fern', 1.2, 1.3, .6, 'a'], ...rocks(1.4, 1, 'L')],
        balloons: true, balloonUp: 36, animals: ['jungleElephant', 'jaguar', 'jaguar', 'tapir'], landmarks: ['jungleFalls', 'templeRuins', 'jungleFalls', 'headsCourt', 'treetops'], giant: ['bigApe', 'bigApe', 'anaconda'] };
    COUNTRY.mangrove = { water: SEA, wet: 'u', clump: .2, density: 14, reach: .6, air: 'rain', showers: true, birds: 'none', height: (x, z, s) => sunk(flats(x, z, s), x, z, s),
        scenery: [['mangrove0', 1.5, 1.45, .4, 'J'], ['mangrove1', 1.2, 1.45, .4, 'e'], ['mangrove2', 1.4, 1.35, .4, 'J'], ['palm', .5, 1.3, .4, 'g'], ['fern', .7, 1.2, .5, 'a'], ['elephantEar', .3, 1.1, .5, 'g'], ...rocks(.1, .7)],
        balloons: true, balloonUp: 36, animals: [], landmarks: ['treetops', 'templeRuins', 'treetops'], giant: ['anaconda', 'anaconda', 'bigApe'] };
    for (const k of ['mangrove', 'rainforest', 'junglehills']) { COUNTRY[k].name = k; COUNTRY[k].view = 520; }
    // The swamp's mud flats are drawn in a muddy olive, not the forest's green.
    { const MUD = [.72, .62, .12], paint = World.prototype.paint; World.prototype.paint = function (x, z, h, out, cell) { const r = paint.call(this, x, z, h, out, cell); if (out[3] < .1 || out[3] > .4) return r;
        const [a, b, t] = this.country(x, z), sh = (a === COUNTRY.mangrove ? 1 - t : 0) + (b === COUNTRY.mangrove ? t : 0); if (sh < .5) return r; for (let i = 0; i < 3; i++) out[i] = MUD[i] * .88; out[3] = .45; return r; }; }
    PLANETS.push({ name: 'Jungle', ink: 'J', country: ['mangrove', 'rainforest', 'rainforest', 'junglehills'], edge: 1 });      // the swamp by the lowland forest, the hills beyond; the forest twice so it stays the commonest

    // The way through: an avenue under giant trees; a causeway lined with stelae and stone heads; a green tunnel of tree ferns and bananas.
    Object.assign(PASSAGES, {
        kapokAve: { m: ['kapok0', 'kapok1', 'kapok2', 'kapok1'], size: [.85, .25], rows: [13, 28, 44], gap: 17, ink: 'g', k: {} },
        causeway: { m: ['stela0', 'stela1', 'stoneHead', 'stela0', 'stela1'], size: [1.5, .3], rows: [9.5, 19], gap: 14, ink: 'L', level: [24, 60], k: { stoneHead: 1.3 } },
        mangroveTunnel: { m: ['mangrove0', 'mangrove1', 'mangrove2', 'mangrove1'], size: [1.9, .3], rows: [9, 21], gap: 15, ink: 'JeJ', k: {} },      // a creek roofed over by mangroves
        fernway: { m: ['treeFern0', 'treeFern1', 'banana0', 'treeFern1', 'banana1', 'canopyTree2'], size: [1.6, .6], rows: [6, 11, 17, 25], gap: 7, ink: 'gJgJg', k: { canopyTree2: .9 } }
    });
    THROUGH.rainforest = ['kapokAve', 'fernway', 'causeway', 'kapokAve']; THROUGH.junglehills = ['fernway', 'kapokAve', 'causeway']; THROUGH.mangrove = ['mangroveTunnel', 'mangroveTunnel', 'fernway'];
    COUNTRY.rainforest.through = THROUGH.rainforest; COUNTRY.junglehills.through = THROUGH.junglehills; COUNTRY.mangrove.through = THROUGH.mangrove;
    LANDS.rainforest = 'hornbills hornbills orangutan orangutan gibbons gibbons procession piranhas piranhas fallsArch fallsArch elephantCross elephantCross macaws macaws macaws macaws toucans toucans toucans planeWreck kapok kapok zipline zipline figGate figGate dugouts dugouts bigFlowers bigFlowers hippos hippos orbWeb orbWeb flyingFoxes anaconda explorerCamp elephantBath rapids peacock peacock clayLick monkeys monkeys monkeys crocs crocs botos botos capybaras capybaras giantLilies giantLilies steamer stiltVillage sloths sloths canopyWalk riverBridge fireflies fireflies dugouts jungleRuin jungleRuin stoneHead butterflies hummingbirds hummingbirds glowFungi glowFungi glowFungi gorillas explorerCamp lone lone otters logBridge morphos morphos treeFall basking basking tigerSwim ropeSwing longNecks rootBridge floatMarket raptors';
    LANDS.mangrove = 'monkeyDive monkeyDive ibisRoost ibisRoost flamingos crocs crocs crocs botos botos dugouts dugouts stiltVillage stiltVillage floatMarket fireflies fireflies fireflies flyingFoxes flyingFoxes otters otters basking basking tigerSwim tigerSwim piranhas macaws macaws toucans monkeys monkeys steamer hummingbirds butterflies morphos glowFungi anaconda giantLilies giantLilies hippos raptors';
    LANDS.junglehills = 'hornbills hornbills orangutan orangutan gibbons gibbons procession piranhas piranhas fallsArch fallsArch elephantCross elephantCross macaws macaws macaws toucans toucans planeWreck kapok zipline figGate dugouts dugouts bigFlowers bigFlowers hippos hippos orbWeb orbWeb flyingFoxes anaconda explorerCamp elephantBath rapids peacock peacock clayLick monkeys monkeys monkeys jungleRuin stoneHead stoneHead crocs botos capybaras giantLilies steamer stiltVillage sloths sloths canopyWalk canopyWalk riverBridge fireflies butterflies hummingbirds glowFungi glowFungi gorillas lone lone otters logBridge morphos morphos treeFall basking basking tigerSwim ropeSwing longNecks tepui rootBridge floatMarket raptors trestle trestle';
    TITANS.rainforest = ['stepTemple', 5.2, 62, 92]; TITANS.junglehills = ['stepTemple', 5.2, 62, 92];

    // ---------- The landmarks ----------
    // A ruined temple with stelae either side of its stair, a stone head half sunk beside it, the forest close round;
    // a court of colossal heads round a plaza, stelae between; and a waterfall pouring off a horseshoe of cliff.
    Object.assign(LANDMARK, { templeRuins: [1, 62, 80, 'L'], headsCourt: [1, 52, 70, 'L'], jungleFalls: [1, 86, 100, 'L'] });
    const put = (L, m, a, d, s, yaw, ink, up = 0) => ({ m, x: L.x + Math.cos(a) * d, z: L.z + Math.sin(a) * d, y: L.y - .25 + up, yaw, s, ink });
    const front = Y => Y - Math.PI / 2;      // the angle, for put, of the way a thing turned to Y faces
    const trees = (L, r, d0, d1, n) => Array.from({ length: n }, (_, i) => { const a = (i + r() * .7) / n * TAU, d = d0 + r() * (d1 - d0), k = r(); return put(L, k < .14 ? 'kapok' + Math.floor(r() * 3) : 'canopyTree' + Math.floor(r() * 4), a, d, k < .14 ? .8 : .9 + r() * .3, r() * TAU, k < .14 ? INK.g : INK[r() < .5 ? 'e' : 'J']); });
    Object.assign(VILLAGES, {
        templeRuins: (L, r) => { const Y = Math.PI + (r() - .5) * .8, f = front(Y), out = [put(L, 'ruinTemple' + Math.floor(r() * 2), 0, 0, 3.4, Y, INK.L)];
            for (const s of [-1, 1]) { const q = put(L, 'stela' + (s > 0 ? 1 : 0), f, 27, 1.5, Y, INK.L); q.x += Math.cos(f + Math.PI / 2) * s * 7; q.z += Math.sin(f + Math.PI / 2) * s * 7; out.push(q); }
            out.push(put(L, 'stoneHead', f + (r() < .5 ? 1.1 : -1.1), 30, 1.6, Y + (r() - .5) * .6, INK.L, -2.2)); return [...out, ...trees(L, r, 40, 56, 11)]; },
        headsCourt: (L, r) => { const n = 3 + Math.floor(r() * 2), a0 = r() * TAU, out = [];
            for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; out.push(put(L, 'stoneHead', a, 19, 1.9 + r() * .3, a + Math.PI / 2, INK.L, -1.5 - r() * 1.5), put(L, 'stela' + (i % 2), a + Math.PI / n, 17, 1.4, a + Math.PI / n + Math.PI / 2, INK.L)); }
            return [...out, ...trees(L, r, 34, 48, 10)]; },
        jungleFalls: (L, r) => { const Y = Math.PI + (r() - .5) * .5; return [put(L, 'fallCliff', 0, 0, 2.1, Y, INK.d), { ...put(L, 'fallWater', 0, 0, 2.1, Y, [.6, .9, 1]), step: -.01 },
            ...[[-1.15, 31], [1.2, 30], [-.6, 42], [.7, 40]].map(([u, d]) => put(L, 'rock' + Math.floor(r() * 8), front(Y) + Math.PI + u, d, 2 + r() * 1.5, r() * 6, INK.d)), ...trees(L, r, 46, 60, 9)]; }
    });

    // Lightning in the Jungle's storms: while the rain is heavy, now and then a forked bolt flickers down the sky ahead, flashes twice and is gone.
    const BOLTS = [];
    FRAME.push((dt, light) => { const f = flight, [A, B, t] = f.world.country(f.x, f.z), K = t < .5 ? A : B; if (!light) return;
        if ((K === COUNTRY.rainforest || K === COUNTRY.junglehills) && f.airName === 'rain' && f.air > .65 && rand() < dt / 8) {
            const az = f.heading + (rand() - .5) * 1.5, pts = [[az, .42 + rand() * .12]], forks = [];
            for (let i = 0; i < 14; i++) { const [a, e] = pts[pts.length - 1]; pts.push([a + (rand() - .5) * .035, e - .03 - rand() * .012]); if (i > 2 && i < 10 && rand() < .22) forks.push(i); }
            const branches = forks.map(i => { const b = [pts[i]], dir = rand() < .5 ? -1 : 1; for (let j = 0; j < 4 + Math.floor(rand() * 3); j++) { const [a, e] = b[b.length - 1]; b.push([a + dir * (.01 + rand() * .02), e - .02 - rand() * .01]); } return b; });
            BOLTS.push({ t: 0, paths: [pts, ...branches] }); }
        for (let n = BOLTS.length - 1; n >= 0; n--) { const L = BOLTS[n]; L.t += dt; if (L.t > .45) { BOLTS.splice(n, 1); continue; }
            const g = L.t < .07 ? 1 : L.t < .13 ? .25 : L.t < .3 ? .9 : .9 * (1 - (L.t - .3) / .15), { lines } = sky.front();
            L.paths.forEach((P, w) => { for (let i = 1; i < P.length; i++) { if (P[i][1] < -.01) break; lines.line(direction(...P[i - 1]), direction(...P[i]), w ? [.75, .85, 1] : [1, 1, 1], light * g * (w ? .7 : 1.2), w ? 1.4 : 2.4); } }); } });

    // ---------- Things going on ----------
    // Macaws: a few crossing low over the canopy, wings beating, scarlet, blue and gold, and green.
    QUIET.macaws = { off: [0, 10], r: 2, tall: 2, sight: 700, slope: 99, blind: true, again: 50,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), dir = side(), tilt = (rand() - .5) * 1.1, c = Math.cos(tilt), s = Math.sin(tilt), dx = -az * dir * c + ax * s, dz = ax * dir * c + az * s; let top = -1e9;
            for (let d = -200; d <= 200; d += 20) top = Math.max(top, W.surface(p.x + dx * d, p.z + dz * d));
            const n = 3 + Math.floor(rand() * 6), inks = [[1, .12, .08], [1, .12, .08], [.15, .45, 1], [.1, 1, .2]], kind = inks[Math.floor(rand() * inks.length)]; Object.assign(p, { dx, dz, hy: top + 14 + rand() * 10, speed: 16 + rand() * 5 });
            p.items = Array.from({ length: n }, (_, i) => ({ m: 'macaw', x: p.x, y: p.hy, z: p.z, s: 1.5, yaw: Math.atan2(dx, -dz), ink: rand() < .75 ? kind : inks[Math.floor(rand() * 4)], step: rand(), show: false, lag: i * 4 + rand() * 3, wide: (rand() - .5) * 12, up: (rand() - .5) * 4, ph: rand() * 6 })); },
        tick(p, k, dt) { const gap = p.s - way.at; for (const a of p.items) { const L = (150 - gap) * p.speed / 26 - a.lag - 60; Object.assign(a, { x: p.x + p.dx * L - p.dz * a.wide, z: p.z + p.dz * L + p.dx * a.wide, y: p.hy + a.up + Math.sin(p.t * 1.7 + a.ph) * .8, step: (a.step + dt * 2.6) % 1, show: true, fade: smooth(0, 1.5, p.t) }); } } };
    // Toucans: a few at a time crossing over the canopy in their bounding flight, rising on a couple of flaps, sinking through a glide.
    QUIET.toucans = { off: [0, 10], r: 2, tall: 2, sight: 600, slope: 99, blind: true, again: 45,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), dir = side(), tilt = (rand() - .5) * 1.1, c = Math.cos(tilt), s = Math.sin(tilt), dx = -az * dir * c + ax * s, dz = ax * dir * c + az * s; let top = -1e9;
            for (let d = -200; d <= 200; d += 20) top = Math.max(top, W.surface(p.x + dx * d, p.z + dz * d));
            const n = 2 + Math.floor(rand() * 3); Object.assign(p, { dx, dz, hy: top + 10 + rand() * 8, speed: 11 + rand() * 3 });
            p.items = Array.from({ length: n }, (_, i) => ({ m: 'toucan', x: p.x, y: p.hy, z: p.z, s: 1.6, yaw: Math.atan2(dx, -dz), ink: [.45, .5, 1], step: rand(), show: false, lag: i * 5 + rand() * 4, wide: (rand() - .5) * 10, up: (rand() - .5) * 4 })); },
        tick(p, k, dt) { const gap = p.s - way.at; for (const a of p.items) { const L = (150 - gap) * p.speed / 26 - a.lag - 60, u = a.step, bob = u < .5 ? -1.1 + 2.2 * smooth(0, .5, u) : 1.1 - 2.2 * (u - .5) * 2;      // up on the flaps, down through the glide
            Object.assign(a, { x: p.x + p.dx * L - p.dz * a.wide, z: p.z + p.dz * L + p.dx * a.wide, y: p.hy + a.up + bob, step: (a.step + dt * .75) % 1, show: true, fade: smooth(0, 1.5, p.t) }); const f = flight, near = Math.hypot(a.x - f.x, a.y - f.y, a.z - f.z); if (near < 11) a.y += (11 - near) * .9; } } };
    // A plane wreck: an old airliner that came down in the jungle long ago, lying in the clearing it made, macaws perched on it.
    QUIET.planeWreck = { off: [20, 34], r: 22, tall: 6, sight: 520, slope: .4, again: 420,
        make(p) { const W = flight.world, S = 1.25, yaw = p.h + (rand() - .5) * 2.4, hs = [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k / 8 * TAU; return W.height(p.x + Math.cos(a) * 14, p.z + Math.sin(a) * 14); }), lo = Math.min(...hs), hi = Math.max(...hs);
            if (hi - lo > 3.5 || lo < W.water(p.x, p.z) + 1 || fromWay(p.x, p.z) < 26) return false;
            const y = Math.min(W.height(p.x, p.z), lo + 1) - .15; p.items = [{ m: 'planeWreck', x: p.x, z: p.z, y, s: S, yaw, ink: [.78, .82, .88] }];
            for (const [lx, lz] of [[-.3, 2.9], [.1, -1.5]]) { const cy = lz < 0 ? 1.2 + (lz + 4) * .1 : 1.6 + lz * .04, q = onModel(p.items[0], lx, cy + 1.42, lz); p.items.push({ m: 'macawSit', x: q[0], y: q[1], z: q[2], s: 1.1, yaw: yaw + (rand() - .5) * 2, ink: rand() < .5 ? [1, .12, .08] : [.15, .45, 1], step: rand() }); } } };
    // Hummingbirds: a few clumps of heliconia beside the way, hummingbirds hovering at the red bracts, then darting to the next.
    QUIET.hummingbirds = { off: [8, 13], r: 6, tall: 6, sight: 260, slope: .6, again: 45,
        make(p) { const W = flight.world, T = BUILD.heliconiaTips; p.items = []; p.flowers = [];
            for (let k = 0; k < 6 && p.items.length < 3; k++) { const a = rand() * TAU, d = k ? 3.5 + rand() * 3 : 0, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; if (p.items.some(q => Math.hypot(q.x - x, q.z - z) < 3.4) || W.height(x, z) < W.water(x, z) + .5) continue;
                const q = { m: 'heliconia', x, z, y: W.height(x, z) - .1, s: 1.25, yaw: rand() * TAU, ink: [.15, 1, .3] }; p.items.push(q); const c = Math.cos(q.yaw), sn = Math.sin(q.yaw);
                for (const [lx, ly, lz, ox, oz] of T) { const P = onModel(q, lx, ly, lz), wx = ox * c - oz * sn, wz = ox * sn + oz * c; p.flowers.push([P[0] + wx * 1.1, P[1], P[2] + wz * 1.1, wx, wz]); } }
            if (!p.flowers.length) return false;
            p.birds = Array.from({ length: 2 + Math.floor(rand() * 2) }, (_, i) => { const b = { m: 'hummingbird', x: p.x, y: -999, z: p.z, s: 1, yaw: 0, tip: .5, ink: [.1, 1, .45], step: 0, at: null, to: Math.floor(rand() * p.flowers.length), t: 1, wait: rand() * 1.5 }; p.items.push(b); return b; }); },
        tick(p, k, dt) { for (const b of p.birds) { const F = p.flowers[b.to]; b.t += dt;
                if (b.at === null) { [b.x, b.y, b.z] = F; b.at = b.to; b.t = 0; }
                if (b.at !== b.to) { const A = p.flowers[b.at], u = smooth(0, .4, b.t), arc = Math.sin(u * Math.PI) * .8; b.x = mix(A[0], F[0], u); b.y = mix(A[1], F[1], u) + arc; b.z = mix(A[2], F[2], u); b.yaw = Math.atan2(F[0] - A[0], -(F[2] - A[2])); b.tip = .15; if (b.t > .4) { b.at = b.to; b.t = 0; b.wait = .9 + rand() * 1.8; } }
                else { b.x = F[0] + Math.sin(b.t * 2.3) * .05; b.y = F[1] + Math.sin(b.t * 3.1) * .08; b.z = F[2]; b.yaw = Math.atan2(-F[3], F[4]); b.tip = .55; if (b.t > b.wait) { b.to = Math.floor(rand() * p.flowers.length); b.t = 0; } } } } };
    // A ruined gateway swallowed by a strangler fig, standing in the forest beside the way, facing us.
    QUIET.figGate = { off: [26, 44], r: 15, tall: 18, sight: 600, slope: .4, again: 300,
        make(p) { const W = flight.world, h = W.height(p.x, p.z); if (h < W.water(p.x, p.z) + .8 || fromWay(p.x, p.z) < 24) return false;
            const hs = [...Array(8)].map((_, k) => { const a = k / 8 * TAU; return W.height(p.x + Math.cos(a) * 12, p.z + Math.sin(a) * 12); }); if (Math.max(...hs) - Math.min(...hs) > 4) return false;
            const [cx, cz] = onWay(p.s - 60), fx = cx - p.x, fz = cz - p.z; p.items = [{ m: 'figGate', x: p.x, z: p.z, y: Math.min(h, ...hs) - .3, s: 1.8, yaw: Math.atan2(fx, -fz) + (rand() - .5) * .4, ink: [.75, .8, .72] }]; } };      // turned towards where we come from
    // A golden orb spider's web strung between two big trees beside the way, turned to face us: guy lines out to both trunks and down to the ground, the spider waiting at the hub, dew glinting along the threads.
    QUIET.orbWeb = { off: [24, 32], r: 16, tall: 22, sight: 420, slope: .5, again: 200,
        make(p) { const W = flight.world, S = .95, [bx, bz] = onWay(p.s - 70), vl = Math.hypot(bx - p.x, bz - p.z), Ex = -(bz - p.z) / vl, Ez = (bx - p.x) / vl, g0 = W.surface(p.x, p.z); if (g0 < W.water(p.x, p.z) + .3) return false; p.items = []; const T = [];
            for (const [sd, k] of [[-1, 3], [1, 1]]) { const x = p.x + Ex * sd * 13.5 * S, z = p.z + Ez * sd * 13.5 * S, g = W.surface(x, z) - .4; if (g < W.water(x, z) + .3 || fromWay(x, z) < 11) return false;
                const s = 1.1, yaw = rand() * TAU, [lx, lz, H] = LEAN[k]; p.items.push({ m: 'canopyTree' + k, x, z, y: g, s, yaw, ink: INK[rand() < .5 ? 'e' : 'J'], step: 0 }); T.push(y => { const f = (y - g) / (H * s); return [x + (lx * Math.cos(yaw) - lz * Math.sin(yaw)) * s * f, y, z + (lx * Math.sin(yaw) + lz * Math.cos(yaw)) * s * f]; }); }
            const hub = { m: 'caveWeb', x: p.x, z: p.z, y: g0 + 11 * S, yaw: Math.atan2(Ez, Ex), s: S, ink: [.85, .9, 1], bright: .75, step: 0 }; p.items.push(hub, { m: 'caveSpider', x: p.x, z: p.z, y: hub.y + .3, yaw: hub.yaw, tip: -Math.PI / 2, s: S * .42, ink: [1, .82, .1], step: 0 });
            const R = 9.4; p.G = [[0, 0], [.45, 0], [-.45, 0], [Math.PI, 1], [Math.PI - .45, 1], [Math.PI + .45, 1]].map(([a, t]) => [onModel(hub, Math.cos(a) * R, Math.sin(a) * R, 0), T[t](hub.y + Math.sin(a) * R * S * 1.25)]);      // guy lines out to the trunks
            p.G.push([onModel(hub, 0, -R, 0), [p.x, g0, p.z]], [onModel(hub, Math.cos(-2) * R, Math.sin(-2) * R, 0), [...T[0](g0 + .5)]], [onModel(hub, Math.cos(-1.1) * R, Math.sin(-1.1) * R, 0), [...T[1](g0 + .5)]]);      // and down to the ground
            p.dew = Array.from({ length: 16 }, () => onModel(hub, ...(a => { const r = 1.5 + rand() * 7.5; return [Math.cos(a) * r, Math.sin(a) * r, 0]; })(rand() * TAU))).map(P => [P, rand() * TAU]); },
        tick(p, k) { const T = flight.time; for (const [A, B] of p.G) loose.line(A, B, [.85, .9, 1], k * .6, 1);
            for (const [P, ph] of p.dew) { const f = Math.max(0, Math.sin(T * 2.2 + ph)); if (f < .2) continue; loose.line([P[0] - .12, P[1], P[2]], [P[0] + .12, P[1], P[2]], [.8, 1, 1], k * f, 1.6); loose.line([P[0], P[1] - .12, P[2]], [P[0], P[1] + .12, P[2]], [.8, 1, 1], k * f, 1.6); } } };      // dew catching the light
    // Flying foxes: a long straggling stream of great fruit bats following a river where it crosses the way, low over the open water, slow wingbeats, each in its own time.
    QUIET.flyingFoxes = { off: [0, 0], r: 0, tall: 2, sight: 1200, wet: true, blind: true, again: 260,
        make(p) { const W = flight.world, [cx, cz] = onWay(p.s), w = W.water(cx, cz), wet = (x, z) => W.height(x, z) < w - .5; if (!wet(cx, cz)) return false;
            let best = null, most = 13; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI, c = Math.cos(a), sn = Math.sin(a); let n = 0; for (let d = -80; d <= 80; d += 10) n += wet(cx + c * d, cz + sn * d) ? 1 : 0; if (n > most) { most = n; best = a; } }      // the way the river runs
            if (best === null) return false; const sd = rand() < .5 ? -1 : 1, dx = Math.cos(best) * sd, dz = Math.sin(best) * sd, top = w + 12;
            Object.assign(p, { x: cx, z: cz, r: 0, cx, cz, dx, dz, top, u: -1, B: Array.from({ length: 40 }, (_, i) => [i * 5.5 + rand() * 6, (rand() - .5) * 18, (rand() - .5) * 8, rand(), .2 + rand() * .06, .8 + rand() * .3]) });      // along the stream, across it, up and down, wingbeat phase, size, wingbeats a second
            p.items = p.B.map(b => ({ m: 'bigbat', x: cx, z: cz, y: top, s: b[4], yaw: Math.atan2(dx, -dz), ink: [1, .5, .22], step: b[3], fade: 0 })); },
        tick(p, k, dt) { const T = flight.time; if (p.u < 0) { if (p.s - way.at < 950) p.u = 0; else return; } p.u += dt; const along = p.u * 12 - 150;
            p.B.forEach(([d0, side, up, ph, S, hz], n) => { const q = p.items[n], d = along - d0; q.fade = d < -170 || d > 170 ? 0 : Math.min(1, (170 - Math.abs(d)) / 30); if (!q.fade) return;
                q.x = p.cx + p.dx * d - p.dz * side; q.z = p.cz + p.dz * d + p.dx * side; q.y = p.top + up + 22 * Math.exp(-Math.pow(d / 34, 2)) + Math.sin(T * .7 + ph * TAU) * 1.2; q.step = (T * hz + ph) % 1; }); } };      // climbing high over the way where they cross it
    // A zipline: two big trees beside the way, a high deck round one and a lower deck round the other, a cable slung between, riders whizzing down it one after another.
    const RIDERS = [[1, .15, .1], [1, .85, .1], [.2, .45, 1], [1, .3, .9]];
    QUIET.zipline = { off: [22, 32], r: 26, tall: 20, sight: 420, slope: .6, again: 150,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), dir = rand() < .5 ? 1 : -1; p.items = []; const D = [];
            for (const [u, hk] of [[-24, .66], [24, .42]]) { const x = p.x + ax * u * dir, z = p.z + az * u * dir, g = W.surface(x, z) - .4; if (g < W.water(x, z) + .3 || fromWay(x, z) < 18) return false;
                const k = [3, 1][D.length], s = 1.15, yaw = rand() * TAU, [lx, lz, H] = LEAN[k], ox = lx * .68 * s, oz = lz * .68 * s, tx = x + ox * Math.cos(yaw) - oz * Math.sin(yaw), tz = z + ox * Math.sin(yaw) + oz * Math.cos(yaw), ty = g + H * hk * s;
                p.items.push({ m: 'canopyTree' + k, x, z, y: g, s, yaw, ink: INK[rand() < .5 ? 'e' : 'J'], step: 0 }, { m: 'canopyDeck', x: tx, z: tz, y: ty, s: 1, yaw: 0, ink: [.75, .48, .22] }); D.push([tx, ty, tz]); }
            const [P, Q] = D, L = Math.hypot(Q[0] - P[0], Q[2] - P[2]), ux = (Q[0] - P[0]) / L, uz = (Q[2] - P[2]) / L; if (P[1] - Q[1] < 3) return false;
            p.A = [P[0] + ux * 2.2, P[1] + 3.2, P[2] + uz * 2.2]; p.B = [Q[0] - ux * 2.2, Q[1] + 3.2, Q[2] - uz * 2.2]; p.L = L; p.posts = [[P[0] + ux * 2.2, P[1], P[2] + uz * 2.2], [Q[0] - ux * 2.2, Q[1], Q[2] - uz * 2.2]];
            p.R = [0, 1].map(i => { const q = { m: 'zipRider', x: p.A[0], y: p.A[1], z: p.A[2], s: 1.15, yaw: Math.atan2(ux, -uz), ink: RIDERS[Math.floor(rand() * 4)], fade: 0 }; p.items.push(q); return { q, t: -i * 2.6, st: 'wait' }; }); },
        tick(p, k, dt) { const { A, B } = p, sag = p.L * .035, at = t => [mix(A[0], B[0], t), mix(A[1], B[1], t) - sag * 4 * t * (1 - t), mix(A[2], B[2], t)], rope = [.85, .85, .9];
            for (const P of p.posts) loose.line(P, [P[0], P[1] + 3.4, P[2]], [.75, .48, .22], k, 1.6);      // a post on each deck to hang the cable from
            let pr = at(0); for (let i = 1; i <= 16; i++) { const P = at(i / 16); loose.line(pr, P, rope, k * .9, 1.3); pr = P; }
            for (const R of p.R) { const q = R.q; R.t += dt; if (R.st === 'wait') { q.fade = 0; if (R.t > 0) { R.st = 'ride'; R.t = 0; R.u = 0; R.v = 2; q.ink = RIDERS[Math.floor(rand() * 4)]; } continue; }
                if (R.st === 'ride') { R.v = Math.min(14, R.v + dt * 5); R.u += R.v * dt / p.L; const P = at(Math.min(1, R.u)); Object.assign(q, { x: P[0], y: P[1] - .05, z: P[2], fade: Math.min(1, R.t * 3), tip: -Math.atan2(A[1] - B[1], p.L) * .6 + Math.sin(R.t * 5) * .04 });
                    if (R.u >= 1) { R.st = 'off'; R.t = 0; } continue; }
                if (R.st === 'off') { q.fade = Math.max(0, 1 - R.t); if (R.t > 1) { R.st = 'wait'; R.t = -1.5 - rand() * 2; Object.assign(q, { x: A[0], y: A[1], z: A[2] }); } } } } };      // reach the lower deck, unclip, and the next one goes
    // A giant kapok standing out over the canopy, a harpy eagle circling over its crown; as we come near it folds and dives down across the way in front of us, then climbs back up.
    QUIET.kapok = { off: [26, 42], r: 10, tall: 52, sight: 900, slope: .5, again: 480,
        make(p) { const W = flight.world, h = W.height(p.x, p.z); if (h < W.water(p.x, p.z) + 1 || fromWay(p.x, p.z) < 24) return false;
            const S = 1.15, yaw = rand() * TAU, q = { m: 'kapok', x: p.x, z: p.z, y: h - .4, s: S, yaw, ink: [.25, 1, .35] }, top = onModel(q, .5, 44 * .82 + 6, .3);
            p.c = top; p.items = [q, { m: 'seaEagle', x: top[0], y: top[1] + 6, z: top[2], s: 3, yaw: 0, ink: [.72, .75, .82], step: rand() }]; Object.assign(p, { a: rand() * TAU, w: rand() < .5 ? -.35 : .35, mode: 'circle', t: 0 }); },
        tick(p, k, dt) { const e = p.items[1], f = flight, R = 13; e.step = (e.step + dt * (p.mode === 'dive' ? .9 : .35)) % 1;
            if (p.mode === 'circle') { p.a += p.w * dt; const sg = Math.sign(p.w), fx = -Math.sin(p.a) * sg, fz = Math.cos(p.a) * sg; Object.assign(e, { x: p.c[0] + Math.cos(p.a) * R, z: p.c[2] + Math.sin(p.a) * R, y: p.c[1] + 6 + Math.sin(f.time * .4) * 1.5, yaw: Math.atan2(fx, -fz), tip: 0 });
                const gap = p.s - way.at; if (!p.done && gap < 125 && gap > 75) { const [cx, cz, hd] = onWay(p.s), [ax, az] = ahead(hd), out = Math.sign((p.c[0] - cx) * -az + (p.c[2] - cz) * ax) || 1, C = [cx, f.y + 8, cz], P0 = [e.x, e.y, e.z], P2 = [cx + az * out * 45, p.c[1] + 2, cz - ax * out * 45];
                    p.T = clamp(2 * (gap - 42) / Math.max(20, f.speed || 40), 2.4, 8); p.B = [P0, P0.map((v, i) => 2 * C[i] - (v + P2[i]) / 2), P2]; p.mode = 'dive'; p.u = 0; p.done = true; } }      // fold and dive, to cross the way ahead of us at about our height
            else { p.u += dt; const u = Math.min(1, p.u / (p.mode === 'dive' ? p.T : 7)), [A, B, C] = p.B, at = t => A.map((v, i) => (1 - t) * (1 - t) * v + 2 * (1 - t) * t * B[i] + t * t * C[i]), P = at(u), N = at(Math.min(1, u + .02)), dx = N[0] - P[0], dy = N[1] - P[1], dz = N[2] - P[2];
                if (Math.hypot(dx, dz) > 1e-4) Object.assign(e, { yaw: Math.atan2(dx, -dz), tip: clamp(Math.atan2(dy, Math.hypot(dx, dz)), -.7, .5) }); Object.assign(e, { x: P[0], y: P[1], z: P[2] });
                if (u >= 1) { if (p.mode === 'dive') { const back = [p.c[0] + Math.cos(p.a) * R, p.c[1] + 6, p.c[2] + Math.sin(p.a) * R], mid = [(C[0] + back[0]) / 2, Math.max(C[1], back[1]) + 4, (C[2] + back[2]) / 2]; p.B = [C, mid, back]; p.mode = 'climb'; p.u = 0; } else p.mode = 'circle'; } } } };      // then climb back up to circle the crown
    // Glowing fungi on the forest floor beside the way: clusters of luminous mushrooms and a fallen log of shelf fungi, pulsing softly, spores drifting up from them.
    const GLOW = [[.2, 1, .85], [.45, 1, .3], [.55, .45, 1]];
    QUIET.glowFungi = { off: [6, 15], r: 4, tall: 1, sight: 220, blind: true, again: 20,
        make(p) { const W = flight.world, ink = GLOW[Math.floor(rand() * 3)]; p.items = []; p.spores = [];
            for (let k = 0; k < 7 && p.items.length < 4; k++) { const a = rand() * TAU, d = k ? 2 + rand() * 4 : 0, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, h = W.height(x, z); if (h < W.water(x, z) + .3 || p.items.some(q => Math.hypot(q.x - x, q.z - z) < 2.6)) continue;
                const log = !p.items.some(q => q.m === 'glowLog') && rand() < .45; p.items.push({ m: log ? 'glowLog' : 'glowShrooms', x, z, y: h - (log ? .2 : .05), s: log ? 1.2 : 1.3, yaw: rand() * TAU, ink, ph: rand() * TAU }); }
            if (!p.items.length) return false; p.ink = ink; },
        tick(p, k, dt) { const T = flight.time; for (const q of p.items) q.fade = .55 + .45 * Math.sin(T * 1.3 + q.ph);
            if (p.spores.length < 18 && rand() < dt * 6) { const q = p.items[Math.floor(rand() * p.items.length)]; p.spores.push([q.x + (rand() - .5) * 2, q.y + .8, q.z + (rand() - .5) * 2, 0, rand() * TAU]); }
            for (let n = p.spores.length - 1; n >= 0; n--) { const S = p.spores[n]; S[3] += dt; if (S[3] > 5) { p.spores.splice(n, 1); continue; } const y = S[1] + S[3] * .7, x = S[0] + Math.sin(S[3] * 1.3 + S[4]) * .3, z = S[2] + Math.cos(S[3] * 1.1 + S[4]) * .3;
                loose.line([x, y, z], [x, y + .12, z], p.ink, k * Math.sin(S[3] / 5 * Math.PI) * 1.2, 2.2); } } };
    // Monkeys: a troop in a row of trees beside the way, sitting about, tails swinging, and one by one leaping on to the next tree and the next.
    const tops = {}, top = m => tops[m] ??= MODELS[m].p[0].reduce((h, v, i) => i % 3 === 1 ? Math.max(h, v) : h, 0);      // the top of a tree's crown, where a monkey sits
    QUIET.monkeys = { off: [18, 34], r: 20, tall: 22, sight: 420, slope: .6, again: 60,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), n = 4, tr = []; p.items = [];
            for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * 12, x = p.x + ax * u + (rand() - .5) * 4, z = p.z + az * u + (rand() - .5) * 4, g = W.surface(x, z) - .4, m = 'canopyTree' + Math.floor(rand() * 4); p.items.push({ m, x, z, y: g, s: 1, yaw: rand() * TAU, ink: INK[rand() < .5 ? 'e' : 'J'], step: 0 }); tr.push([x, g + top(m) - .5, z]); }
            p.trees = tr; p.apes = Array.from({ length: 3 }, (_, i) => ({ at: i, dir: 1, wait: 1 + rand() * 3, fly: 0, item: { m: 'monkeySit', x: tr[i][0], y: tr[i][1], z: tr[i][2], s: 1.4, yaw: rand() * TAU, ink: [.86, .4, .24], step: rand() } })); p.items.push(...p.apes.map(a => a.item)); },
        tick(p, k, dt) { for (const a of p.apes) { const q = a.item; if (a.fly > 0) { a.fly += dt / 1.15; const A = p.trees[a.from], B = p.trees[a.at], t = Math.min(1, a.fly);
                    Object.assign(q, { m: 'monkeyLeap', x: mix(A[0], B[0], t), z: mix(A[2], B[2], t), y: mix(A[1], B[1], t) + Math.sin(t * Math.PI) * 6, yaw: Math.atan2(B[0] - A[0], -(B[2] - A[2])), tip: (t - .5) * .8 }); if (a.fly >= 1) { a.fly = 0; a.wait = 1.5 + rand() * 3; q.m = 'monkeySit'; q.tip = 0; } }
                else { q.step = (q.step + dt * .45) % 1; a.wait -= dt; if (a.wait < 0) { let to = a.at + a.dir; if (to < 0 || to >= p.trees.length) { a.dir = -a.dir; to = a.at + a.dir; } if (!p.apes.some(o => o !== a && o.at === to && !o.fly)) { a.from = a.at; a.at = to; a.fly = .001; } else a.wait = .5; } } } } };
    // Crocodiles: lying low in the river, only eyes, snouts and backs above the water, drifting; now and then one lunges up, jaws wide, and drops back with a splash.
    QUIET.crocs = { off: [12, 34], r: 6, tall: 2, sight: 320, wet: true, again: 45,
        make(p) { const W = flight.world, n = 2 + Math.floor(rand() * 3), w = W.water(p.x, p.z); p.items = []; p.crocs = [];
            for (let i = 0; i < n; i++) { const x = p.x + (rand() - .5) * 26, z = p.z + (rand() - .5) * 26; if (W.height(x, z) > w - 1.2) continue; const q = { m: 'crocSwim', x, z, y: w - .55, s: 1.6, yaw: rand() * TAU, ink: [.3, .9, .08], step: rand() }; p.items.push(q); p.crocs.push({ q, w, turn: (rand() - .5) * .3, snap: -1 }); }
            p.next = 2 + rand() * 4; },
        tick(p, k, dt) { const W = flight.world; p.next -= dt; if (p.next < 0 && p.crocs.length) { const c = p.crocs[Math.floor(rand() * p.crocs.length)]; if (c.snap < 0) c.snap = 0; p.next = 5 + rand() * 6; }
            for (const c of p.crocs) { const q = c.q; if (c.snap >= 0) { c.snap += dt / 1.3; const t = Math.min(1, c.snap); q.m = 'crocSnap'; q.step = t * .999; q.y = c.w - .55 + Math.sin(t * Math.PI) * 1.6; q.tip = -Math.sin(t * Math.PI) * .22;
                    if (t > .55) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, a2 = (i + 1) / 14 * TAU, rr = 2 + (t - .55) * 14; loose.line([q.x + Math.cos(a) * rr, c.w + .1, q.z + Math.sin(a) * rr], [q.x + Math.cos(a2) * rr, c.w + .1, q.z + Math.sin(a2) * rr], INK.w, k * (1 - t) * 2, 1.3); }
                    if (c.snap >= 1) { c.snap = -1; q.m = 'crocSwim'; q.y = c.w - .55; q.tip = 0; } }
                else { q.step = (q.step + dt * .25) % 1; q.yaw += c.turn * dt; const [fx, fz] = ahead(q.yaw), nx = q.x + fx * dt * .9, nz = q.z + fz * dt * .9; if (W.height(nx, nz) < c.w - 1.2) { q.x = nx; q.z = nz; } else c.turn = -c.turn || .2; } } } };
    // A small ruined temple, or a single stone head, in a clearing beside the way.
    QUIET.jungleRuin = { off: [30, 56], r: 16, tall: 14, sight: 420, slope: .4, again: 200, make(p) { p.items = about(p, [['ruinTemple' + Math.floor(rand() * 2), 0, 0, 1.9, Math.PI + (rand() - .5) * .8, INK.L, 1]]); } };
    QUIET.stoneHead = { off: [16, 34], r: 6, tall: 9, sight: 340, slope: .5, again: 150, make(p) { p.items = about(p, [['stoneHead', 0, 0, 1.5 + rand() * .5, Math.PI + (rand() - .5) * 1.4, INK.L, 1.8 + rand() * 1.4]]); } };

    const fromWay = (x, z) => { let d = 1e9; for (const q of way.points) d = Math.min(d, (q[0] - x) ** 2 + (q[1] - z) ** 2); return Math.sqrt(d); };
    // Pink river dolphins: two or three, rolling up out of the river now and then, beak, forehead and back, and down again, rings spreading where they went.
    QUIET.botos = { off: [12, 30], r: 6, tall: 2, sight: 300, wet: true, again: 50,
        make(p) { const W = flight.world, w = W.water(p.x, p.z); p.items = []; p.pods = []; p.w = w;
            for (let i = 0; i < 12 && p.items.length < 3; i++) { const x = p.x + (rand() - .5) * 30, z = p.z + (rand() - .5) * 30; if (W.height(x, z) > w - 1.8 || fromWay(x, z) < 8) continue; const q = { m: 'boto', x, z, y: -999, s: 1.6, yaw: rand() * TAU, ink: [1, .35, .65], step: rand() }; p.items.push(q); p.pods.push({ q, period: 6 + rand() * 4, phase: rand(), turn: (rand() - .5) * .25 }); }
            if (p.items.length < 2) return false; },
        tick(p, k, dt) { const W = flight.world, T = flight.time;
            for (const b of p.pods) { const q = b.q, t = (T / b.period + b.phase) % 1, up = t < .3, a = t / .3, [fx, fz] = ahead(q.yaw), sp = up ? 1.6 : 1.1, nx = q.x + fx * dt * sp, nz = q.z + fz * dt * sp;
                if (W.height(nx, nz) < p.w - 1.8 && fromWay(nx, nz) > 6) { q.x = nx; q.z = nz; q.yaw += b.turn * dt; } else q.yaw += 1.2 * dt;
                if (up) { q.y = p.w - 1.3 + Math.sin(a * Math.PI) * 1.05; q.tip = Math.cos(a * Math.PI) * .32; q.step = (q.step + dt * .6) % 1; } else q.y = -999;
                const ring = (u, x, z) => { if (u < 0 || u > 1) return; const rr = .8 + u * 5; for (let i = 0; i < 14; i++) { const a0 = i / 14 * TAU, a1 = (i + 1) / 14 * TAU; loose.line([x + Math.cos(a0) * rr, p.w + .08, z + Math.sin(a0) * rr], [x + Math.cos(a1) * rr, p.w + .08, z + Math.sin(a1) * rr], INK.w, k * (1 - u) * .8, 1.1); } };
                if (up && a < .15) b.at = [q.x, q.z]; if (b.at) ring((t - .02) / .3 * 1.2, b.at[0], b.at[1]); if (up && a > .85) b.out = [q.x, q.z]; if (b.out && !up) ring((t - .3) / .2, b.out[0], b.out[1]); } } };
    // Capybaras: a family grazing at the water's edge, and one or two swimming, only their backs and heads above the water.
    QUIET.capybaras = { off: [12, 26], r: 9, tall: 2, sight: 260, again: 45,
        make(p) { const W = flight.world, w = W.water(p.x, p.z); p.items = []; p.swim = []; let bank = null;
            for (let i = 0; i < 40 && !bank; i++) { const x = p.x + (rand() - .5) * 40, z = p.z + (rand() - .5) * 40, h = W.height(x, z); if (h > w + .2 && h < w + 1.6 && fromWay(x, z) > 7) bank = [x, z]; }
            if (!bank) return false; const C = INK_CAPY;
            for (let i = 0; i < 14 && p.items.length < 6; i++) { const x = bank[0] + (rand() - .5) * 12, z = bank[1] + (rand() - .5) * 12, h = W.height(x, z); if (h < w + .15 || h > w + 2.2 || fromWay(x, z) < 6 || p.items.some(q => Math.hypot(q.x - x, q.z - z) < 4)) continue; const small = p.items.length > 2 && rand() < .5;
                p.items.push({ m: 'capybara', x, z, y: h - .05, s: small ? 1 : 1.45, yaw: rand() * TAU, ink: C, step: rand(), speed: .05 + rand() * .05 }); }
            for (let i = 0; i < 20 && p.swim.length < 2; i++) { const x = bank[0] + (rand() - .5) * 26, z = bank[1] + (rand() - .5) * 26; if (W.height(x, z) > w - 1.2 || fromWay(x, z) < 6) continue; const q = { m: 'capybara', x, z, y: w - .95, s: 1.4, yaw: rand() * TAU, ink: C, step: .5, speed: 0 }; p.items.push(q); p.swim.push({ q, turn: (rand() - .5) * .3 }); }
            if (p.items.length < 3) return false; p.w = w; },
        tick(p, k, dt) { const W = flight.world; for (const q of p.items) if (q.speed) q.step = (q.step + dt * q.speed) % 1;
            for (const b of p.swim) { const q = b.q, [fx, fz] = ahead(q.yaw), nx = q.x + fx * dt * .9, nz = q.z + fz * dt * .9; if (W.height(nx, nz) < p.w - 1.2 && fromWay(nx, nz) > 5) { q.x = nx; q.z = nz; q.yaw += b.turn * dt; } else q.yaw += dt;
                const back = [q.x - fx * 1.4, q.z - fz * 1.4], side = [-fz, fx]; for (const sd of [-1, 1]) loose.line([q.x + side[0] * sd * .5 - fx * .3, p.w + .06, q.z + side[1] * sd * .5 - fz * .3], [back[0] + side[0] * sd * 1.3, p.w + .06, back[1] + side[1] * sd * 1.3], INK.w, k * .7, 1.1); } } };      // a V of ripples behind each swimmer
    // Giant water lilies: a raft of great round pads on the river, big and small, with a few white flowers among them, rocking gently on the water.
    QUIET.giantLilies = { off: [9, 22], r: 10, tall: 1, sight: 240, wet: true, again: 40,
        make(p) { const W = flight.world, w = W.water(p.x, p.z); p.items = []; p.w = w;
            for (let i = 0; i < 60 && p.items.length < 14; i++) { const x = p.x + (rand() - .5) * 26, z = p.z + (rand() - .5) * 26, s = 1.4 + rand() * rand() * 3.2; if (W.height(x, z) > w - .8 || fromWay(x, z) < 5 + s || p.items.some(q => Math.hypot(q.x - x, q.z - z) < q.s + s + .2)) continue; p.items.push({ m: 'lilyPad', x, z, y: w - .03, s, yaw: rand() * TAU, ink: [.25, 1, .3], ph: rand() * TAU }); }
            if (p.items.length < 5) return false;
            for (const q of p.items.slice(0, 3)) { const a = rand() * TAU, d = q.s + .5; if (W.height(q.x + Math.cos(a) * d, q.z + Math.sin(a) * d) < w - .5) p.items.push({ m: 'lilyFlower', x: q.x + Math.cos(a) * d, z: q.z + Math.sin(a) * d, y: w - .03, s: 1.3, yaw: rand() * TAU, ink: INK.w, ph: rand() * TAU }); } },
        tick(p, k, dt) { const T = flight.time; for (const q of p.items) { q.y = p.w - .03 + Math.sin(T * .9 + q.ph) * .04; q.yaw += Math.sin(T * .2 + q.ph) * dt * .02; } } };
    // An explorers' camp on a flat bit of river bank beside the way: tents, a smoking fire, a table with a lantern, crates, a pennant, and their dugout pulled up at the water's edge.
    QUIET.explorerCamp = { off: [18, 30], r: 10, tall: 6, sight: 420, slope: .35, again: 260,
        make(p) { const W = flight.world, g = W.surface(p.x, p.z), w = W.water(p.x, p.z); if (g < w + .5) return false; const S = 1.3;
            for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; if (Math.abs(W.surface(p.x + Math.cos(a) * 7, p.z + Math.sin(a) * 7) - g) > .9) return false; }      // flat enough for the camp
            let bank = null; for (let j = 0; j < 16 && !bank; j++) { const a = j / 16 * TAU, ca = Math.cos(a), sa = Math.sin(a); for (let d = 8; d <= 16; d += 2) if (W.height(p.x + ca * d, p.z + sa * d) < w - .8) { bank = [a, d]; break; } }      // the river close by
            if (!bank) return false; const [a, d] = bank, fx = Math.cos(a), fz = Math.sin(a), yaw = Math.atan2(fx, -fz); let e = d; while (e > 3 && W.height(p.x + fx * (e - 1), p.z + fz * (e - 1)) < w + .1) e--;      // the water's edge
            const cx = p.x + fx * (e + .5), cz = p.z + fz * (e + .5); p.fire = onModel({ x: p.x, z: p.z, y: g, s: S, yaw }, 0, .6, -3.2);
            p.items = [{ m: 'jungleCamp', x: p.x, z: p.z, y: g - .05, s: S, yaw, ink: [.85, .78, .5], step: 0 }, { m: 'dugoutBeached', x: cx, z: cz, y: Math.max(w - .2, W.surface(cx, cz) - .1), s: 1.1, yaw: yaw + Math.PI / 2 + (rand() - .5) * .4, ink: [.75, .48, .22], step: 0 }]; },
        tick(p, k, dt) { const q = p.items[0]; q.step = (q.step + dt * 1.6) % 1; puffs(p.fire[0], p.fire[1] + 1, p.fire[2], flight.time, k * .8, { n: 4, rate: .18, rise: 9, size: 2.4 }); } };
    // Elephants bathing: three to five, a calf among them, standing belly-deep in the river beside the way; now and then one blows a fountain of water up over its back, splashing down in rings.
    QUIET.elephantBath = { off: [16, 28], r: 12, tall: 5, sight: 420, wet: true, again: 300,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), deep = (x, z) => W.height(x, z) < w - 1.2 && fromWay(x, z) > 11, n = 3 + Math.floor(rand() * 3); p.items = []; p.E = []; p.w = w; p.drops = []; p.rings = [];
            for (let i = 0; i < n * 8 && p.items.length < n; i++) { const a = rand() * TAU, d = 2 + rand() * 12, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, s = p.items.length === 1 ? 1.15 : 1.7 + rand() * .3; if (!deep(x, z) || p.items.some(q => Math.hypot(q.x - x, q.z - z) < 8 * Math.max(s, q.s) / 1.5)) continue;
                const q = { m: 'jungleElephantStand', x, z, y: w - 1.3 * s, s, yaw: p.h + Math.PI / 2 + (rand() - .5) * 1.6 + (rand() < .5 ? Math.PI : 0), ink: COAT.jungleElephant, step: 0 }; p.items.push(q); p.E.push({ q, next: 1 + rand() * 6, on: 0 }); }
            if (p.items.length < 3) return false; },
        tick(p, k, dt) { const T = flight.time, w = p.w, wet = [.75, .95, 1];
            for (const E of p.E) { const q = E.q; q.y = w - 1.3 * q.s + Math.sin(T * .8 + q.x) * .04; E.next -= dt; if (E.next < 0 && E.on <= 0) { E.on = 2.4; E.next = 5 + rand() * 7; }
                q.step = E.on > 0 ? Math.min(.5, q.step + dt * .9) : q.step > 0 ? Math.min(.999, q.step + dt * .9) % .999 : 0;      // the trunk lifts, holds while it blows, then drops
                if (E.on > 0) { E.on -= dt; } if (E.on > 0 && q.step >= .45) { const tip = onModel(q, 0, 4, -1.85), back = onModel(q, 0, 1.3, 1.5), bx = back[0] - tip[0], bz = back[2] - tip[2], bl = Math.hypot(bx, bz); for (let j = 0; j < 4; j++) p.drops.push({ x: tip[0], y: tip[1], z: tip[2], vx: bx / bl * (3 + rand() * 3) + (rand() - .5) * 2, vy: 11 + rand() * 4, vz: bz / bl * (3 + rand() * 3) + (rand() - .5) * 2 }); }      // the trunk blowing water up and back over itself
                const c = [q.x, w + .05, q.z], r = 2.4 * q.s + .3 * Math.sin(T * 1.1 + q.z); let last = null; for (let j = 0; j <= 10; j++) { const a = j / 10 * TAU, P = [c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r * .7]; if (last) loose.line(last, P, wet, k * .35, 1); last = P; } }      // the water lapping round each
            for (const d of p.drops) { d.vy -= 20 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; loose.line([d.x, d.y, d.z], [d.x - d.vx * .05, d.y - d.vy * .05, d.z - d.vz * .05], wet, k, 1.6); if (d.y < w) { d.gone = 1; if (rand() < .3) p.rings.push([d.x, d.z, 0]); } }
            p.drops = p.drops.filter(d => !d.gone);
            for (const g of p.rings) { g[2] += dt; const r = .3 + g[2] * 2.2, f = k * (1 - g[2]) * .6; if (f <= 0) continue; let last = null; for (let j = 0; j <= 8; j++) { const a = j / 8 * TAU, P = [g[0] + Math.cos(a) * r, w + .05, g[1] + Math.sin(a) * r]; if (last) loose.line(last, P, wet, f, 1); last = P; } }
            p.rings = p.rings.filter(g => g[2] < 1); } };
    // Rapids: a line of boulders across a river beside the way, the water piling white against each and spreading in V-waves behind it, foam streaming away downstream.
    QUIET.rapids = { off: [14, 26], r: 10, tall: 3, sight: 380, wet: true, again: 160,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), wet = (x, z) => W.height(x, z) < w - .6; if (!wet(p.x, p.z)) return false;
            let best = null, most = 9; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI, c = Math.cos(a), sn = Math.sin(a); let n = 0; for (let d = -30; d <= 30; d += 5) n += wet(p.x + c * d, p.z + sn * d) ? 1 : 0; if (n > most) { most = n; best = a; } }      // the way the river runs
            if (best === null) return false; const sd = rand() < .5 ? -1 : 1, fx = Math.cos(best) * sd, fz = Math.sin(best) * sd, cx = -fz, cz = fx;      // downstream, and across
            let lo = 0, hi = 0; while (lo > -14 && wet(p.x + cx * (lo - 1), p.z + cz * (lo - 1))) lo--; while (hi < 14 && wet(p.x + cx * (hi + 1), p.z + cz * (hi + 1))) hi++; if (hi - lo < 8) return false;
            p.items = []; p.R = []; const n = Math.max(3, Math.floor((hi - lo) / 3));
            for (let j = 0; j < n; j++) { const o = lo + 1 + (hi - lo - 2) * (j + .5) / n + (rand() - .5) * 1.2, along = (rand() - .5) * 5, x = p.x + cx * o + fx * along, z = p.z + cz * o + fz * along, s = .9 + rand() * .8; if (fromWay(x, z) < 6) continue;
                p.items.push({ m: 'rock' + Math.floor(rand() * 8), x, z, y: w - .35 * s, s, yaw: rand() * TAU, ink: [.72, .66, .55], step: 0 }); p.R.push([x, z, s * 1.1]); }
            if (p.R.length < 3) return false; Object.assign(p, { w, fx, fz, cx, cz, foam: [] });
            const os = p.R.map(([x, z]) => (x - p.x) * cx + (z - p.z) * cz).sort((a, b) => a - b), gaps = os.slice(1).map((o, i) => [(o + os[i]) / 2, o - os[i]]).filter(g => g[1] > 3.4).sort((a, b) => b[1] - a[1]).map(g => g[0]).concat(rand() < .5 ? [os[0] - 3, os[os.length - 1] + 3] : [os[os.length - 1] + 3, os[0] - 3]);      // a raft through the widest gap, or round an end
            for (const g of gaps) { let ok = true; for (let a = -28; a <= 28 && ok; a += 4) { const x = p.x + cx * g + fx * a, z = p.z + cz * g + fz * a; ok = wet(x, z) && fromWay(x, z) > 6; }
                if (ok) { p.gap = g; p.raft = { m: 'whiteRaft', x: p.x, y: w, z: p.z, s: 1.3, yaw: Math.atan2(fx, -fz), ink: [1, .85, .1], step: 0, fade: 0 }; p.items.push(p.raft); p.along = -28; p.rest = rand() * 3; p.spray = []; break; } } },
        tick(p, k, dt) { const T = flight.time, w = p.w + .06, white = [.85, .97, 1];
            for (const [x, z, r] of p.R) { for (const q of [-1, 1]) { const A = [x + p.cx * q * r, w, z + p.cz * q * r], ph = Math.sin(T * 5 + x) * .3; loose.line([x - p.fx * r * .9, w, z - p.fz * r * .9], A, white, k * .8, 1.3); loose.line(A, [A[0] + p.fx * (2.4 + ph) + p.cx * q * (1.2 + ph * .5), w, A[2] + p.fz * (2.4 + ph) + p.cz * q * (1.2 + ph * .5)], white, k * .55, 1.2); }      // piling against it and the V behind
                if (rand() < dt * 9) p.foam.push([x + p.cx * (rand() - .5) * r * 2 + p.fx * r, z + p.cz * (rand() - .5) * r * 2 + p.fz * r, 0, 3 + rand() * 2]); }
            if (p.raft) { const q = p.raft; if (p.rest > 0) { p.rest -= dt; q.fade = 0; } else { p.along += dt * 5.5; const a = p.along, drop = Math.max(0, 1 - Math.abs(a) / 6), wob = Math.sin(T * 1.3) * .35 * (1 - drop);      // riding the rapid
                    q.x = p.x + p.cx * (p.gap + wob) + p.fx * a; q.z = p.z + p.cz * (p.gap + wob) + p.fz * a; q.y = p.w - .15 - drop * .45 + Math.sin(T * 6) * .08 * drop; q.yaw = Math.atan2(p.fx, -p.fz) + Math.sin(T * .9) * .25 + drop * Math.sin(T * 4) * .15; q.tip = -Math.sin(Math.max(0, Math.min(1, (a + 5) / 10)) * TAU) * .22 * drop;
                    q.step = (q.step + dt * .9) % 1; q.fade = smooth(-28, -23, a) * smooth(28, 23, a); if (drop > .3 && rand() < dt * 30) p.spray.push({ x: q.x + (rand() - .5) * 4, y: p.w + .3, z: q.z + (rand() - .5) * 4, vx: (rand() - .5) * 3, vy: 3 + rand() * 4, vz: (rand() - .5) * 3, age: 0 });
                    if (a > 28) { p.along = -28; p.rest = 4 + rand() * 5; } }
                for (const d of p.spray) { d.age += dt; d.vy -= 12 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; loose.line([d.x, d.y, d.z], [d.x - d.vx * .05, d.y - d.vy * .05, d.z - d.vz * .05], white, k * Math.max(0, 1 - d.age), 1.2); } p.spray = p.spray.filter(d => d.age < 1 && d.y > p.w - .2); }      // spray
            for (const f of p.foam) { f[2] += dt; f[0] += p.fx * f[3] * dt; f[1] += p.fz * f[3] * dt; const a = 1 - f[2] / 1.8; if (a > 0) loose.line([f[0], w, f[1]], [f[0] - p.fx * 1.1, w, f[1] - p.fz * 1.1], white, k * a * .8, 1.2); }      // foam streaming downstream
            p.foam = p.foam.filter(f => f[2] < 1.8); } };
    // A peacock by the way, turning to face us as we come and spreading his fan in display, now and then.
    QUIET.peacock = { off: [7, 12], r: 3, tall: 3, sight: 220, again: 100,
        make(p) { const W = flight.world, g = W.height(p.x, p.z); if (g < W.water(p.x, p.z) + .3) return false;
            for (let a = 0; a < 6; a++) if (Math.abs(W.height(p.x + Math.cos(a) * 2, p.z + Math.sin(a) * 2) - g) > .6) return false;
            p.items = [{ m: 'peacock', x: p.x, z: p.z, y: g - .02, s: 1.4, yaw: rand() * TAU, ink: [.2, .5, 1], step: .9 + rand() * .1 }]; },
        tick(p, k, dt) { const q = p.items[0], f = flight, want = Math.atan2(f.x - q.x, -(f.z - q.z)); let d = want - q.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); q.yaw += d * Math.min(1, dt * 1.5); q.step = (q.step + dt / 9) % 1; } };
    // A clay lick across the river: a red earth bank crowded with macaws clinging to its ledges, more wheeling in front of it, coming and going.
    QUIET.clayLick = { off: [18, 30], r: 4, tall: 10, sight: 600, wet: true, again: 240,
        make(p) { const W = flight.world, [wx, wz] = onWay(p.s), d0 = Math.hypot(wx - p.x, wz - p.z), ux = (wx - p.x) / d0, uz = (wz - p.z) / d0, px = -uz, pz = ux, w = W.water(p.x, p.z), wet = (x, z) => W.height(x, z) < w - .4, dry = (x, z) => W.height(x, z) > w + .2;
            let at = null; for (let t = 0; t < 70; t++) { const x = p.x - ux * t, z = p.z - uz * t; if (dry(x, z) && wet(x + ux * 3, z + uz * 3) && wet(x + ux * 6, z + uz * 6)) { at = [x, z]; break; } } if (!at) return false;      // out from the river to its far bank
            for (const o of [-11, -5, 5, 11]) for (const b of [1, 5]) if (!dry(at[0] + px * o - ux * b, at[1] + pz * o - uz * b)) return false;
            if (fromWay(at[0], at[1]) < 14) return false;
            let g = 1e9; for (const o of [-11, 0, 11]) g = Math.min(g, W.height(at[0] + px * o, at[1] + pz * o)); const y = Math.max(w + .3, g - .3), yaw = Math.atan2(ux, -uz), C = BUILD.CLAY;
            const bank = { m: 'clayBank', x: at[0], z: at[1], y, s: 1, yaw, ink: [1, .38, .16], step: 0 }; p.items = [bank]; const inks = [[1, .12, .08], [1, .12, .08], [.15, .45, 1], [.1, 1, .2], [1, .85, .1]];
            for (const x of C.xs.slice(1, -1)) for (const [hy, z] of [[C.l1(x), -.6], [C.l2(x), .35]]) if (rand() < .55) { const q = onModel(bank, x + (rand() - .5) * .4, hy, z); p.items.push({ m: 'macawSit', x: q[0], y: q[1], z: q[2], s: .75, yaw: yaw + (rand() - .5) * 1.2, ink: inks[Math.floor(rand() * inks.length)], step: rand() }); }
            p.fly = Array.from({ length: 5 }, () => ({ m: 'macaw', x: at[0], y: y + 8, z: at[1], s: 1.1, yaw: 0, ink: inks[Math.floor(rand() * inks.length)], step: rand(), a: rand() * TAU, v: (.25 + rand() * .2) * (rand() < .5 ? -1 : 1), R: 6 + rand() * 6, h: 5 + rand() * 6 })); p.items.push(...p.fly); Object.assign(p, { bank, ux, uz }); },
        tick(p, k, dt) { const B = p.bank; for (const q of p.items) if (q.m === 'macawSit') q.step = (q.step + dt * .25) % 1;
            for (const f of p.fly) { f.a += f.v * dt; const cx = Math.cos(f.a) * f.R, cz = -4 - 3 - Math.sin(f.a) * f.R * .45, P = onModel(B, cx, f.h + Math.sin(f.a * 2) * 1.5, cz), N = onModel(B, Math.cos(f.a + f.v * .2) * f.R, f.h, -7 - Math.sin(f.a + f.v * .2) * f.R * .45);
                Object.assign(f, { x: P[0], y: P[1], z: P[2], yaw: Math.atan2(N[0] - P[0], -(N[2] - P[2])), step: (f.step + dt * 2.6) % 1 }); } } };
    // Giant otters: a family of four swimming the river together, diving and coming up again in rings, now and then one rearing up out of the water to look about.
    QUIET.otters = { off: [12, 22], r: 6, tall: 2, sight: 280, wet: true, again: 200,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), wet = (x, z) => W.height(x, z) < w - .6 && fromWay(x, z) > 7; if (!wet(p.x, p.z)) return false;
            let yaw = null; for (let i = 0; i < 12 && yaw === null; i++) { const y = p.h + (rand() < .5 ? Math.PI : 0) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .3, [fx, fz] = ahead(y); if ([-6, -3, 0, 3, 6].every(d => wet(p.x + fx * d, p.z + fz * d))) yaw = y; }
            if (yaw === null) return false; const [fx, fz] = ahead(yaw); p.items = [];
            for (let i = 0; i < 4; i++) { const x = p.x - fx * i * 2.4 + fz * (rand() - .5) * 2, z = p.z - fz * i * 2.4 - fx * (rand() - .5) * 2; if (!wet(x, z)) continue; p.items.push({ m: 'giantOtter', x, z, y: w - .05, s: 1.3, yaw: yaw + (rand() - .5) * .3, ink: [.9, .55, .25], step: rand(), now: 'swim', left: 3 + rand() * 6 }); }
            if (p.items.length < 3) return false; Object.assign(p, { w, wet, rings: [] }); },
        tick(p, k, dt) { const T = flight.time, ring = (x, z) => p.rings.push([x, z, 0]);
            for (const q of p.items) { const [fx, fz] = ahead(q.yaw), ok = d => p.wet(q.x + fx * d, q.z + fz * d); q.left -= dt;
                if (q.now === 'up') { q.y = p.w - .1; q.step = (q.step + dt * .3) % 1; if (q.left < 0) { q.now = 'swim'; q.m = 'giantOtter'; q.left = 4 + rand() * 6; ring(q.x, q.z); } continue; }      // rearing up to look about
                if (q.now === 'under') { q.show = false; q.y = p.w - 1.5; } else { q.show = true; q.y = p.w - .05 + Math.sin(T * 3 + q.x) * .03; }
                q.step = (q.step + dt * 1.1) % 1; if (ok(4)) { q.x += fx * dt * 2.6; q.z += fz * dt * 2.6; } else q.yaw += (p.wet(q.x + Math.sin(q.yaw - .6) * 4, q.z - Math.cos(q.yaw - .6) * 4) ? -1 : 1) * dt * 1.2;
                if (q.left < 0) { if (q.now === 'under') { q.now = 'swim'; q.left = 4 + rand() * 6; ring(q.x, q.z); } else if (rand() < .3) { q.now = 'up'; q.m = 'otterUp'; q.left = 2.5 + rand() * 2; ring(q.x, q.z); } else { q.now = 'under'; q.left = 1.2 + rand() * 1.5; ring(q.x, q.z); } }
                if (q.now === 'swim') { const n = [q.x + fx * 1.3 * q.s, p.w + .05, q.z + fz * 1.3 * q.s]; for (const sd of [-1, 1]) loose.line(n, [n[0] - fx * 1.6 + fz * sd * .7, p.w + .05, n[2] - fz * 1.6 - fx * sd * .7], INK.w, k * .4, 1); } }      // a little wake at each nose
            for (const r of p.rings) { r[2] += dt; const rad = .3 + r[2] * 1.3, a = 1 - r[2] / 1.6; for (let i = 0; i < 10; i++) loose.line([r[0] + Math.cos(i / 10 * TAU) * rad, p.w + .05, r[1] + Math.sin(i / 10 * TAU) * rad], [r[0] + Math.cos((i + 1) / 10 * TAU) * rad, p.w + .05, r[1] + Math.sin((i + 1) / 10 * TAU) * rad], INK.w, k * a * .6, 1.1); }
            p.rings = p.rings.filter(r => r[2] < 1.6); } };
    // A giant tree fallen across a river beside the way, and a jaguar padding over it from one bank to the other, pausing halfway, then slipping into the forest; a while later it comes back.
    QUIET.logBridge = { off: [16, 40], r: 14, tall: 4, sight: 360, wet: true, again: 240,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), wet = (x, z) => W.height(x, z) < w - .6; if (!wet(p.x, p.z)) return false;
            let cx = 0, cz = 0, lo = 0, hi = 0, least = 1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI, c = Math.cos(a), sn = Math.sin(a); let l = 0, h = 0; while (l > -45 && wet(p.x + c * (l - 1), p.z + sn * (l - 1))) l--; while (h < 45 && wet(p.x + c * (h + 1), p.z + sn * (h + 1))) h++; if (h - l < least) { least = h - l; cx = c; cz = sn; lo = l; hi = h; } }      // the narrowest way across
            if (least > 66) return false;
            const A = [p.x + cx * (lo - 4), p.z + cz * (lo - 4)], B = [p.x + cx * (hi + 4), p.z + cz * (hi + 4)], hA = W.height(...A), hB = W.height(...B), span = Math.hypot(A[0] - B[0], A[1] - B[1]), s = span / 36;
            if (hA < w - .3 || hB < w - .3 || hA > w + 6 || hB > w + 6 || s < .5 || s > 2.1) return false;
            for (let u = 0; u <= 1; u += .1) if (fromWay(mix(A[0], B[0], u), mix(A[1], B[1], u)) < 11) return false;      // well clear of the way
            const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, log = { m: 'riverLog', x: mx, z: mz, y: (hA + hB) / 2 - .3, s, yaw: Math.atan2(A[0] - mx, -(A[1] - mz)), tip: Math.atan2(hA - hB, span), ink: [.78, .48, .24], step: 0 };
            const cat = { m: 'jaguar', x: B[0], z: B[1], y: hB, s: 1.8, yaw: log.yaw, ink: COAT.jaguar, step: 0, fade: 0 };
            p.items = [log, cat]; Object.assign(p, { log, cat, bankA: A, bankB: B, hA, hB, sc: s, dir: 1, u: -.25, wait: 1 + rand() * 3, rest: 0 }); },
        tick(p, k, dt) { const W = flight.world, q = p.cat, [A, B] = p.dir > 0 ? [p.bankB, p.bankA] : [p.bankA, p.bankB], dx = B[0] - A[0], dz = B[1] - A[1], len = Math.hypot(dx, dz), fx = dx / len, fz = dz / len;
            if (p.wait > 0) { p.wait -= dt; q.fade = 0; return; }
            const v = 2.4 / len; if (Math.abs(p.u - .5) < .02 && p.rest < 3) { p.rest += dt; } else { p.u += v * dt; q.step = (q.step + dt * 2.4 / (MODELS.jaguar.stride * q.s)) % 1; }      // pausing halfway over
            const u = p.u, x = A[0] + dx * u, z = A[1] + dz * u; q.x = x; q.z = z; q.yaw = Math.atan2(fx, -fz);
            const t = p.dir > 0 ? 1 - u : u, top = mix(p.hA, p.hB, t) - .3 + mix(1.9, 3.5, t) * p.sc; q.y = u > 0 && u < 1 ? top : W.surface(x, z); q.tip = u > 0 && u < 1 ? (p.dir > 0 ? 1 : -1) * p.log.tip : 0;
            q.fade = smooth(-.25, -.08, u) * smooth(1.25, 1.08, u);
            if (u > 1.25) { p.dir = -p.dir; p.u = -.25; p.rest = 0; p.wait = 8 + rand() * 8; } } };
    // Blue morpho butterflies: a loose cloud of them drifting across beside the way, bobbing and wandering, wings beating slowly and now and then gliding.
    QUIET.morphos = { off: [5, 12], r: 4, tall: 6, sight: 200, slope: .8, again: 60,
        make(p) { const W = flight.world; if (W.height(p.x, p.z) < W.water(p.x, p.z) + .5) return false; const [ax, az] = ahead(p.h), sd = rand() < .5 ? 1 : -1;
            p.vx = -az * sd * .9 + ax * .3; p.vz = ax * sd * .9 + az * .3; p.cx = p.x; p.cz = p.z;
            p.items = Array.from({ length: 3 + Math.floor(rand() * 3) }, () => ({ m: 'morpho', x: p.x, z: p.z, y: W.surface(p.x, p.z) + 3, s: 1.6, yaw: rand() * TAU, ink: [.2, .6, 1], step: rand(), ph: rand() * TAU, r: 2 + rand() * 3.5, f1: .4 + rand() * .3, f2: .28 + rand() * .3 })); },
        tick(p, k, dt) { const W = flight.world, T = flight.time; p.cx += p.vx * dt; p.cz += p.vz * dt;
            for (const q of p.items) { const x = p.cx + Math.sin(T * q.f1 + q.ph) * q.r, z = p.cz + Math.cos(T * q.f2 + q.ph * 1.3) * q.r, dx = x - q.x, dz = z - q.z;
                if (Math.hypot(dx, dz) > .001) q.yaw = Math.atan2(dx, -dz); q.x = x; q.z = z; q.y = Math.max(W.surface(x, z), W.water(x, z)) + 3 + Math.sin(T * 1.1 + q.ph) * 1.2 + q.r * .3;
                const gliding = Math.sin(T * .35 + q.ph * 2) > .55; if (gliding) q.step += ((.5 - q.step + 1.5) % 1 - .5) * Math.min(1, dt * 3); else q.step = (q.step + dt * .95) % 1; q.step = (q.step + 1) % 1; } } };
    // A giant tree coming down beside the way as we pass: it creaks and sways, leans, falls with gathering speed and crashes into the forest floor in a burst of leaves and a ring of dust, macaws scattering from its crown.
    QUIET.treeFall = { off: [14, 24], r: 6, tall: 26, sight: 400, slope: .5, again: 260,
        make(p) { const W = flight.world, g = W.height(p.x, p.z); if (g < W.water(p.x, p.z) + 1) return false; const [ax, az] = ahead(p.h); let nx = -az, nz = ax; if (fromWay(p.x + nx * 5, p.z + nz * 5) < fromWay(p.x, p.z)) { nx = -nx; nz = -nz; }      // falling away from the way
            const S = 1.3, L = 18.7 * S; for (let d = 4; d <= L + 4; d += 4) { const x = p.x + nx * d, z = p.z + nz * d, h = W.height(x, z); if (h < W.water(x, z) + .5 || Math.abs(h - g) > 7) return false; }
            if (flight.herds.some(h => h.list.some(q => Math.hypot(q.x - (p.x + nx * L * .55), q.z - (p.z + nz * L * .55)) < 22))) return false;      // nothing to land on
            const hc = W.height(p.x + nx * L, p.z + nz * L), TIP = clamp(Math.PI / 2 - Math.atan2(hc - g + 2.5 * S, L), 1.15, 1.5);
            const tree = { m: 'canopyTree3', x: p.x, z: p.z, y: g - .2, s: S, yaw: Math.atan2(-nx, nz), tip: 0, ink: [.15, 1, .3], step: 0 };
            const ink = [[1, .12, .08], [1, .12, .08], [.15, .45, 1], [1, .85, .1]], birds = Array.from({ length: 6 }, () => ({ m: 'macaw', x: p.x, y: -999, z: p.z, s: 1.3, yaw: 0, ink: ink[Math.floor(rand() * 4)], step: rand(), show: false, vx: 0, vy: 0, vz: 0 }));
            p.items = [tree, ...birds]; Object.assign(p, { tree, birds, nx, nz, g, L, TIP, now: 'stand', tt: 0, bits: [], dust: null, bx: p.x, bz: p.z });
            p.x = p.bx + nx * L * .55; p.z = p.bz + nz * L * .55; p.r = 15; },      // keep the forest clear where it will land
        tick(p, k, dt) { const f = flight, q = p.tree; p.tt += dt;
            if (p.now === 'stand') { const cx = p.bx + p.nx * p.L * .55, cz = p.bz + p.nz * p.L * .55; if (f.herds.some(h => h.list.some(a => Math.hypot(a.x - cx, a.z - cz) < 18))) return;      // wait while anything stands where it would land
                if (p.s - way.at < Math.max(8, f.speed || 0) * 5.6 + 25) { p.now = 'creak'; p.tt = 0; } return; }      // timed to land just before we draw level
            if (p.now === 'creak') { q.tip = Math.sin(p.tt * 5) * .025 * p.tt + p.tt * .03; if (p.tt > 1.8) { p.now = 'fall'; p.tt = 0; p.t0 = q.tip; } }
            else if (p.now === 'fall') { const u = Math.min(1, p.tt / 2.3); q.tip = p.t0 + (p.TIP - p.t0) * u * u;
                if (u >= 1) { p.now = 'down'; p.tt = 0; const cx = p.bx + p.nx * p.L, cz = p.bz + p.nz * p.L, c = [cx, flight.world.surface(cx, cz) + 3, cz]; p.dust = [cx, c[1] - 2.6, cz];
                    for (let i = 0; i < 70; i++) { const a = rand() * TAU, v = 4 + rand() * 9; p.bits.push({ x: c[0] + (rand() - .5) * 10, y: c[1] + rand() * 4, z: c[2] + (rand() - .5) * 10, vx: Math.cos(a) * v, vy: 6 + rand() * 11, vz: Math.sin(a) * v, life: 2 + rand() * 1.6, age: 0, ink: rand() < .7 ? [.2, 1, .3] : [.85, 1, .2] }); }
                    for (const b of p.birds) { const a = rand() * TAU; Object.assign(b, { show: true, x: c[0] + Math.cos(a) * 3, y: c[1] + 3, z: c[2] + Math.sin(a) * 3, vx: Math.cos(a) * 5 + p.nx * 4, vy: 5 + rand() * 3, vz: Math.sin(a) * 5 + p.nz * 4, fade: 1 }); } } }
            else { q.tip = p.TIP - .06 * Math.exp(-p.tt * 3) * Math.abs(Math.sin(p.tt * 9)); }      // a bounce as it settles
            for (const b of p.birds) if (b.show) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy *= 1 - dt * .3; b.yaw = Math.atan2(b.vx, -b.vz); b.step = (b.step + dt * 2.6) % 1; b.fade = Math.max(0, b.fade - dt * .12); if (b.fade <= 0) b.show = false; }
            for (const d of p.bits) { d.age += dt; d.vy -= 9 * dt; d.vx *= 1 - dt * 1.5; d.vz *= 1 - dt * 1.5; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; const a = k * Math.max(0, 1 - d.age / d.life), sp = d.age * 7;
                loose.line([d.x, d.y, d.z], [d.x + Math.cos(sp) * 1.1, d.y + Math.sin(sp) * .6, d.z + Math.sin(sp) * 1.1], d.ink, a, 1.6); }
            p.bits = p.bits.filter(d => d.age < d.life);
            if (p.dust && p.now === 'down' && p.tt < 2.2) { const c = p.dust, rad = 4 + p.tt * 11, a = k * (1 - p.tt / 2.2) * .85; for (let i = 0; i < 20; i++) loose.line([c[0] + Math.cos(i / 20 * TAU) * rad, c[1] + .3, c[2] + Math.sin(i / 20 * TAU) * rad], [c[0] + Math.cos((i + 1) / 20 * TAU) * rad, c[1] + .3, c[2] + Math.sin((i + 1) / 20 * TAU) * rad], [.95, .85, .6], a, 1.8); } } };
    // An anaconda swimming the river beside the way, S-curving through the water, steering round the bends, a ripple spreading from its head.
    QUIET.anaconda = { off: [12, 24], r: 9, tall: 2, sight: 300, wet: true, again: 220,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), S = 1.3, wet = (x, z) => W.height(x, z) < w - .8 && fromWay(x, z) > 8;
            let best = null; for (let i = 0; i < 12 && best === null; i++) { const yaw = p.h + (rand() < .5 ? Math.PI : 0) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .3, [fx, fz] = ahead(yaw); if ([-8, -4, 0, 4, 8].every(d => wet(p.x + fx * d * S, p.z + fz * d * S))) best = yaw; }
            if (best === null) return false; p.w = w; p.S = S; p.items = [{ m: 'riverSnake', x: p.x, z: p.z, y: w - .05, s: S, yaw: best, ink: [.7, .85, .2], step: rand() }]; },
        tick(p, k, dt) { const W = flight.world, S = p.S, q = p.items[0], wet = (x, z) => W.height(x, z) < p.w - .8 && fromWay(x, z) > 8, [fx, fz] = ahead(q.yaw), bow = (yaw, d) => { const [a, b] = ahead(yaw); return wet(q.x + a * d * S, q.z + b * d * S); };
            q.step = (q.step + dt * .55) % 1; if (bow(q.yaw, 10)) { q.x += fx * dt * 2.2; q.z += fz * dt * 2.2; } else q.yaw += (bow(q.yaw - .5, 9) ? -1 : 1) * dt * .5;
            const nose = [q.x + fx * 8.2 * S, p.w + .05, q.z + fz * 8.2 * S]; for (const sd of [-1, 1]) loose.line(nose, [nose[0] - fx * 4 + fz * sd * 1.6, p.w + .05, nose[2] - fz * 4 - fx * sd * 1.6], INK.w, k * .4, 1); } };      // the ripple from its head
    // Dugout canoes paddling down the river, one or two, steering round the bends to keep in the water and clear of the way, a ripple at each bow.
    QUIET.dugouts = { off: [12, 28], r: 8, tall: 4, sight: 380, wet: true, again: 140,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), S = 1.15, wet = (x, z) => W.height(x, z) < w - .7 && fromWay(x, z) > 7;
            let best = null; for (let i = 0; i < 12 && best === null; i++) { const yaw = p.h + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .25, [fx, fz] = ahead(yaw); if ([-5, -2, 0, 2, 6].every(d => wet(p.x + fx * d * S, p.z + fz * d * S))) best = yaw; }
            if (best === null) return false; const [fx, fz] = ahead(best), n = rand() < .4 ? 2 : 1; p.w = w; p.S = S;
            p.items = Array.from({ length: n }, (_, i) => ({ m: 'dugout', x: p.x - fx * i * 13, z: p.z - fz * i * 13, y: w - .2, s: S, yaw: best, ink: [.75, .48, .22], step: rand() })); },
        tick(p, k, dt) { const W = flight.world, S = p.S, wet = (x, z) => W.height(x, z) < p.w - .7 && fromWay(x, z) > 7, T = flight.time;
            for (const q of p.items) { const [fx, fz] = ahead(q.yaw), bow = (yaw, d) => { const [a, b] = ahead(yaw); return wet(q.x + a * d * S, q.z + b * d * S); };
                q.step = (q.step + dt * .7) % 1; q.y = p.w - .2 + Math.sin(T * 1.3 + q.x) * .04;
                if (bow(q.yaw, 7)) { q.x += fx * dt * 3; q.z += fz * dt * 3; } else q.yaw += (bow(q.yaw - .5, 6) ? -1 : 1) * dt * .6;
                const nose = [q.x + fx * 4.9 * S, p.w + .05, q.z + fz * 4.9 * S]; for (const sd of [-1, 1]) loose.line(nose, [nose[0] - fx * 3 + fz * sd * 1.2, p.w + .05, nose[2] - fz * 3 - fx * sd * 1.2], INK.w, k * .45, 1); } } };      // the bow ripple
    // Giant flowers on the forest floor beside the way: a rafflesia or two lying spread on the ground, flies circling over them.
    QUIET.bigFlowers = { off: [9, 17], r: 6, tall: 10, sight: 360, slope: .35, again: 120,
        make(p) { const W = flight.world, h = W.height(p.x, p.z); if (h < W.water(p.x, p.z) + .6) return false; const hs = [0, 1, 2, 3, 4, 5, 6].map(i => W.height(p.x + Math.cos(i * .9) * 5.6, p.z + Math.sin(i * .9) * 5.6)); if (Math.max(...hs) - Math.min(...hs) > .8) return false;      // a rafflesia wants flat ground to lie on
            p.items = [{ m: 'rafflesia', x: p.x, z: p.z, y: h - .1, s: 1.5, yaw: rand() * TAU, ink: [1, .18, .15] }];
            if (rand() < .5) { const a = rand() * TAU, x = p.x + Math.cos(a) * 11, z = p.z + Math.sin(a) * 11; if (Math.abs(W.height(x, z) - h) < 1.2 && fromWay(x, z) > 7) p.items.push({ m: 'rafflesia', x, z, y: W.height(x, z) - .1, s: 1.1, yaw: rand() * TAU, ink: [1, .18, .15] }); }
            p.fl = p.items.flatMap(q => Array.from({ length: 5 }, () => [q, rand() * TAU, 1.2 + rand() * 2.2, 1.5 + rand() * 2, (rand() < .5 ? -1 : 1) * (1.5 + rand() * 2)])); },
        tick(p, k, dt) { const T = flight.time; for (const F of p.fl) { const [q, a0, R, H, w] = F, a = a0 + T * w, x = q.x + Math.cos(a) * R * q.s, z = q.z + Math.sin(a) * R * q.s, y = q.y + H * q.s * .8 + Math.sin(T * 3 + a0) * .4;
            loose.line([x, y, z], [x + Math.cos(a + 1.6) * .18 * Math.sign(w), y, z + Math.sin(a + 1.6) * .18 * Math.sign(w)], [.85, 1, .4], k * .8, 1.6); } } };      // flies, drawn to them
    // A pod of hippos lying in the river, backs and heads out of the water, and now and then one rears up and yawns, jaws gaping, tusks showing.
    QUIET.hippos = { off: [14, 28], r: 9, tall: 3, sight: 380, wet: true, again: 160,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), deep = (x, z) => W.height(x, z) < w - 1.6 && fromWay(x, z) > 9; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; if (!deep(p.x + Math.cos(a) * 6, p.z + Math.sin(a) * 6)) return false; }
            const [cx, cz] = onWay(p.s - 30), n = 3 + Math.floor(rand() * 3); p.w = w; p.items = [];
            for (let i = 0; i < n * 4 && p.items.length < n; i++) { const a = rand() * TAU, r = rand() * 6, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (!deep(x, z) || p.items.some(q => Math.hypot(q.x - x, q.z - z) < 4.5)) continue;
                p.items.push({ m: 'hippo', x, z, y: w, y0: w - .1 * rand(), s: 1.1 + rand() * .3, yaw: Math.atan2(cx - x, -(cz - z)) + (rand() - .5) * 1.4, ink: [.62, .28, 1], step: 0 }); }
            if (p.items.length < 2) return false; p.yn = -1; p.wait = 1.5 + rand() * 2; },
        tick(p, k, dt) { const T = flight.time; p.wait -= dt; if (p.yn < 0 && p.wait < 0) { p.yn = Math.floor(rand() * p.items.length); p.items[p.yn].step = 0; }
            p.items.forEach((q, i) => { let lift = 0, tip = 0; if (i === p.yn) { q.step += dt / 2.8; if (q.step >= 1) { q.step = 0; p.yn = -1; p.wait = 3 + rand() * 4; } const e = Math.sin(Math.PI * q.step); lift = 1.1 * e; tip = .28 * e; }
                q.y = q.y0 + lift + Math.sin(T * .9 + i * 2) * .06; q.tip = tip; }); } };
    // A river steamer churning up the river towards us, its stern wheel turning, smoke rising from its funnel, a wake spreading behind; it steers round the bends to keep in the water and clear of the way.
    QUIET.steamer = { off: [14, 30], r: 10, tall: 10, sight: 420, wet: true, again: 150,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), S = .85, wet = (x, z) => W.height(x, z) < w - 1.2 && fromWay(x, z) > 8;
            let best = null; for (let i = 0; i < 12 && !best; i++) { const yaw = p.h + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .25, [fx, fz] = ahead(yaw); if ([-7.5, -3, 0, 3, 8].every(d => wet(p.x + fx * d * S, p.z + fz * d * S))) best = yaw; }
            if (best === null) return false; p.w = w; p.S = S; p.items = [{ m: 'riverSteamer', x: p.x, z: p.z, y: w - .55, s: S, yaw: best, ink: [1, 1, 1], step: 0 }]; },
        tick(p, k, dt) { const W = flight.world, q = p.items[0], S = p.S, wet = (x, z) => W.height(x, z) < p.w - 1.2 && fromWay(x, z) > 8, [fx, fz] = ahead(q.yaw), T = flight.time;
            q.step = (q.step + dt * .55) % 1; q.y = p.w - .55 + Math.sin(T * .8) * .05;
            const bow = (yaw, d) => { const [a, b] = ahead(yaw); return wet(q.x + a * d * S, q.z + b * d * S); };
            if (bow(q.yaw, 10)) { q.x += fx * dt * 2.4; q.z += fz * dt * 2.4; } else q.yaw += (bow(q.yaw - .5, 9) ? -1 : 1) * dt * .5;
            puffs(...onModel(q, 0, 10.9, .6), T, k, { n: 4, rise: 9, size: 2.4, q: .3 });
            const st = onModel(q, 0, 0, 10.6); for (const sd of [-1, 1]) { const sx = -fz * sd, sz = fx * sd; loose.line([st[0] + sx * 1.6, p.w + .07, st[2] + sz * 1.6], [st[0] - fx * 9 + sx * 5, p.w + .07, st[2] - fz * 9 + sz * 5], INK.w, k * .7, 1.2); loose.line([st[0] - fx * 3 + sx * .4, p.w + .07, st[2] - fz * 3 + sz * .4], [st[0] - fx * 8 + sx * 1.2, p.w + .07, st[2] - fz * 8 + sz * 1.2], INK.w, k * .45, 1); } } };      // smoke, and a wake behind the wheel
    // A stilt village in the shallows by the bank: houses on poles joined by plank walks, one walk running ashore, canoes tied up below.
    QUIET.stiltVillage = { off: [16, 34], r: 16, tall: 9, sight: 380, wet: true, again: 160,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), S = 1.3, ok = (x, z) => { const h = W.height(x, z); return h < w - .6 && h > w - 6.5 && fromWay(x, z) > 15; }; p.items = []; p.walks = []; p.w = w;
            const spots = []; for (let i = 0; i < 160; i++) { const x = p.x + (rand() - .5) * 60, z = p.z + (rand() - .5) * 60; if (ok(x, z)) spots.push([x, z]); } if (spots.length < 6) return false;
            const near = (x, z) => { let best = null, d = 1e12; for (const q of way.points) { const e = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (e < d) { d = e; best = q; } } return best; };
            const start = spots.sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) - Math.hypot(b[0] - p.x, b[1] - p.z))[0], houses = [start];
            for (const q of spots.sort(() => rand() - .5)) { if (houses.length >= 5) break; const d = Math.min(...houses.map(h => Math.hypot(h[0] - q[0], h[1] - q[1]))); if (d > 13 && d < 20) houses.push(q); }
            if (houses.length < 3) return false;
            for (const [x, z] of houses) { const P = near(x, z); p.items.push({ m: 'stiltHouse' + Math.floor(rand() * 3), x, z, y: w - .2, s: S, yaw: Math.atan2(P[0] - x, -(P[1] - z)) + (rand() - .5) * .5, ink: [.75, .48, .22] }); }
            const R = 3.6 * S, Y = w - .2 + 2.05 * S; for (let i = 1; i < houses.length; i++) { const a = houses[i]; let b = houses[0]; for (const h of houses.slice(0, i)) if (Math.hypot(h[0] - a[0], h[1] - a[1]) < Math.hypot(b[0] - a[0], b[1] - a[1])) b = h; p.walks.push([a, b]); }
            let shore = null, sd = 1e9; for (const h of houses) for (let k = 0; k < 16; k++) { const ang = k / 16 * TAU; for (let d = 6; d < 22; d += 2) { const x = h[0] + Math.cos(ang) * d, z = h[1] + Math.sin(ang) * d; if (W.height(x, z) > w + .3) { if (d < sd && fromWay(x, z) > 12) { sd = d; shore = [h, [x, z]]; } break; } } }
            if (shore) p.walks.push(shore); p.R = R; p.Y = Y;
            for (const h of houses.slice(0, 3)) { const q = p.items.find(o => o.x === h[0]), [fx, fz] = ahead(q.yaw), x = h[0] + fx * (R + 2), z = h[1] + fz * (R + 2); if (W.height(x, z) < w - .5) p.items.push({ m: 'canoe', x, z, y: w + .1, s: 1.35, yaw: q.yaw + Math.PI / 2 + (rand() - .5) * .4, ink: INK.b, q: rand() * 9 }); } },
        tick(p, k) { const W = flight.world, T = flight.time, wood = [.75, .48, .22];
            for (const q of p.items) if (q.m === 'canoe') q.y = p.w + .1 + Math.sin(T * .8 + q.q) * .08;
            for (const [a, b] of p.walks) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, sx = -uz * .7, sz = ux * .7, t0 = p.R / L, t1 = b === a ? 1 : (W.height(b[0], b[1]) > p.w ? 1 : 1 - p.R / L); if (t1 <= t0) continue;
                const P = t => [a[0] + dx * t, a[1] + dz * t], yb = W.height(b[0], b[1]) > p.w ? W.height(b[0], b[1]) + .3 : p.Y, Yt = t => p.Y + (yb - p.Y) * Math.max(0, (t - t0) / (t1 - t0)) ** 3;
                for (const sd of [-1, 1]) { const A = P(t0), B = P(t1); loose.line([A[0] + sx * sd, p.Y, A[1] + sz * sd], [B[0] + sx * sd, Yt(t1), B[1] + sz * sd], wood, k, 1.4); }
                const n = Math.max(2, Math.floor(L * (t1 - t0) / 1.1)); for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, Q = P(t), y = Yt(t); loose.line([Q[0] - sx, y, Q[1] - sz], [Q[0] + sx, y, Q[1] + sz], wood, k * .8, 1); if (i % 3 === 0) loose.line([Q[0], y, Q[1]], [Q[0], Math.max(W.height(Q[0], Q[1]), p.w - 6), Q[1]], wood, k * .6, 1); } } } };      // the walks: two rails, planks across, posts down to the bed
    // A sloth hanging under a branch of one of the big trees beside the way, creeping along it one hooked hand at a time.
    const LEAN = [0, 1, 2, 3].map(k => { const r = BUILD.stream(5100 + k); r(); return [(r() - .5) * 1.6, (r() - .5) * 1.6, [15, 18, 13, 20][k]]; });
    QUIET.sloths = { off: [12, 24], r: 4, tall: 10, sight: 260, again: 60,
        make(p) { const W = flight.world; let best = null;
            for (let i = Math.floor((p.x - 40) / PATCH); i <= (p.x + 40) / PATCH; i++) for (let j = Math.floor((p.z - 40) / PATCH); j <= (p.z + 40) / PATCH; j++) for (const t of W.patch(i, j)) { const m = /^canopyTree(\d)$/.exec(t.m); if (!m) continue; const d = fromWay(t.x, t.z), e = Math.hypot(t.x - p.x, t.z - p.z); if (d > 13 && d < 24 && W.height(t.x, t.z) > W.water(t.x, t.z) + .5 && (!best || e < best.e)) best = { t, k: +m[1], e }; }
            if (!best) return false; const { t, k } = best, [lx, lz, H] = LEAN[k], s = t.s || 1, yt = t.yaw || 0, g = .68, ox = lx * g * s, oz = lz * g * s, x = t.x + ox * Math.cos(yt) - oz * Math.sin(yt), z = t.z + ox * Math.sin(yt) + oz * Math.cos(yt);
            let nx = 0, nz = 0, nd = 1e9; for (const q of way.points) { const d = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (d < nd) { nd = d; nx = q[0]; nz = q[1]; } } const yaw = Math.atan2(nz - z, nx - x) + (rand() - .5) * .8;
            p.items = [{ m: 'sloth', x, z, y: W.height(t.x, t.z) + H * .55 * s, s: 1.35, yaw, ink: [.95, .7, .35], step: rand() }]; p.tree = t; p.r = 0; },      // r 0: it must not clear away its own tree
        tick(p, k, dt) { const f = flight, q = p.items[0]; q.step = (q.step + dt * .045) % 1;
            if (!(p.check > 0)) { p.check = .4; p.there = !!(f.seen && f.seen.includes(p.tree)); } p.check -= dt;      // only while its tree is drawn
            const R = REACH.v * (f.reach || 1), d = Math.hypot(q.x - f.x, q.z - f.z); q.fade = p.there ? 1 - smooth(330 * R, 480 * R, d) : 0; } };      // and fading in with it
    // A canopy walkway: three or four big trees beside the way, a plank deck round each trunk high up, rope bridges slung from deck to deck, and a rope ladder down from the first.
    QUIET.canopyWalk = { off: [20, 32], r: 24, tall: 20, sight: 420, slope: .6, again: 130,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), n = 3 + (rand() < .5 ? 1 : 0); p.items = []; p.decks = [];
            for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * 16, x = p.x + ax * u + (rand() - .5) * 5, z = p.z + az * u + (rand() - .5) * 5, g = W.surface(x, z) - .4; if (g < W.water(x, z) + .3 || fromWay(x, z) < 17) return false;
                const k = Math.floor(rand() * 4), s = 1.1, yaw = rand() * TAU, [lx, lz, H] = LEAN[k], ox = lx * .68 * s, oz = lz * .68 * s, tx = x + ox * Math.cos(yaw) - oz * Math.sin(yaw), tz = z + ox * Math.sin(yaw) + oz * Math.cos(yaw), ty = g + H * .55 * s;
                p.items.push({ m: 'canopyTree' + k, x, z, y: g, s, yaw, ink: INK[rand() < .5 ? 'e' : 'J'], step: 0 }, { m: 'canopyDeck', x: tx, z: tz, y: ty, s: 1, yaw: 0, ink: [.75, .48, .22] }); p.decks.push([tx, ty, tz, g]); } },
        tick(p, k) { const T = flight.time, rope = [.9, .62, .3], wood = [.75, .48, .22], D = p.decks;
            for (let i = 0; i + 1 < D.length; i++) { const P = D[i], Q = D[i + 1], dx = Q[0] - P[0], dz = Q[2] - P[2], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, sx = -uz, sz = ux, A = [P[0] + ux * 2.5, P[1], P[2] + uz * 2.5], B = [Q[0] - ux * 2.5, Q[1], Q[2] - uz * 2.5], span = L - 5, m = Math.max(8, Math.round(span / 1.2)), sway = Math.sin(T * .8 + i) * .2;
                const at = (t, side, up) => { const s4 = 4 * t * (1 - t); return [mix(A[0], B[0], t) + sx * (side * .7 + sway * s4), mix(A[1], B[1], t) + up - span * .06 * s4 * (up ? .7 : 1), mix(A[2], B[2], t) + sz * (side * .7 + sway * s4)]; };
                for (const side of [-1, 1]) { let a = null, h = null; for (let j = 0; j <= m; j++) { const t = j / m, d = at(t, side, 0), u = at(t, side, 1.2); if (a) { loose.line(a, d, rope, k, 1.2); loose.line(h, u, rope, k, 1.2); } if (j % 2 === 0) loose.line(d, u, rope, k * .7, 1); a = d; h = u; } }
                for (let j = 1; j < m; j++) loose.line(at(j / m, -1, 0), at(j / m, 1, 0), wood, k, 1.4); }
            const F = D[0], lx = F[0] + 2.2, lz = F[2]; for (const o of [-.35, .35]) loose.line([lx, F[1] - .2, lz + o], [lx, F[3] + .2, lz + o], rope, k, 1.1); for (let y = F[3] + .8; y < F[1] - .4; y += .9) loose.line([lx, y, lz - .35], [lx, y, lz + .35], wood, k * .8, 1); } };      // the rope ladder
    // A rope bridge slung across the river where it narrows, from bank to bank, a post either side at each end, swaying a little.
    QUIET.riverBridge = { off: [16, 34], r: 6, tall: 4, sight: 420, wet: true, again: 90,
        make(p) { const W = flight.world, w = W.water(p.x, p.z); if (W.height(p.x, p.z) > w - 1) return false; let best = null;
            for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI, dx = Math.cos(a), dz = Math.sin(a), out = s => { for (let d = 1; d < 30; d += .75) if (W.height(p.x + dx * s * d, p.z + dz * s * d) > w + .8) return d; return null; }, d1 = out(1), d2 = out(-1); if (d1 === null || d2 === null) continue; const span = d1 + d2; if (span > 7 && span < 30 && (!best || span < best.span)) best = { dx, dz, d1, d2, span }; }
            if (!best) return false; const { dx, dz, d1, d2 } = best, A = [p.x + dx * (d1 + 2.5), p.z + dz * (d1 + 2.5)], B = [p.x - dx * (d2 + 2.5), p.z - dz * (d2 + 2.5)];
            for (let i = 0; i <= 10; i++) { const x = mix(A[0], B[0], i / 10), z = mix(A[1], B[1], i / 10); if (fromWay(x, z) < 14) return false; }
            Object.assign(p, { A: [A[0], W.height(A[0], A[1]), A[1]], B: [B[0], W.height(B[0], B[1]), B[1]], ux: -dz, uz: dx, items: [] }); },
        tick(p, k, dt) { const { A, B, ux, uz } = p, L = Math.hypot(B[0] - A[0], B[2] - A[2]), n = Math.max(8, Math.round(L / 1.3)), sag = L * .07, sway = Math.sin(flight.time * .9) * .25, rope = [.9, .62, .3], wood = [.75, .48, .22];
            const at = (u, side, up) => { const s = 4 * u * (1 - u); return [mix(A[0], B[0], u) + ux * (side * .85 + sway * s), mix(A[1], B[1], u) + .7 + up - sag * s * (up ? .7 : 1), mix(A[2], B[2], u) + uz * (side * .85 + sway * s)]; };
            for (const E of [A, B]) for (const side of [-1, 1]) loose.line([E[0] + ux * side * .95, E[1] - .3, E[2] + uz * side * .95], [E[0] + ux * side * .95, E[1] + 2.6, E[2] + uz * side * .95], wood, k, 2);
            for (const side of [-1, 1]) { let a = null, h = null; for (let i = 0; i <= n; i++) { const u = i / n, d = at(u, side, 0), t = at(u, side, 1.7); if (a) { loose.line(a, d, rope, k, 1.3); loose.line(h, t, rope, k, 1.3); } if (i % 2 === 0) loose.line(d, t, rope, k * .8, 1); a = d; h = t; } }
            for (let i = 1; i < n; i++) loose.line(at(i / n, -1, 0), at(i / n, 1, 0), wood, k, 1.6); } };
    BEASTS.jaguar = [1.35, [1, 1], 6]; COAT.jaguar = [1, .72, .12]; BEASTS.tapir = [1.4, [1, 3], 4]; COAT.tapir = [.62, .42, .25]; const INK_CAPY = [.9, .55, .25];
    // Fireflies: a drift of tiny sparks low among the trees beside the way, each blinking on and off in its own time.
    QUIET.fireflies = { off: [7, 15], r: 8, tall: 4, sight: 160, again: 35, blind: true,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h); p.items = []; p.flies = [];
            for (let i = 0; i < 46; i++) { const a = (rand() - .5) * 34, b = (rand() - .5) * 12, x = p.x + ax * a - az * b, z = p.z + az * a + ax * b; if (fromWay(x, z) < 5) continue; const g = W.height(x, z); if (g < W.water(x, z)) continue; p.flies.push({ x, z, y: g + .8 + rand() * 4.5, per: 1.6 + rand() * 2.2, ph: rand(), wob: rand() * TAU }); }
            if (p.flies.length < 15) return false; },
        tick(p, k, dt) { const T = flight.time;
            for (const q of p.flies) { const t = (T / q.per + q.ph) % 1, on = t < .28 ? Math.sin(t / .28 * Math.PI) : 0; q.x += Math.sin(T * .4 + q.wob) * dt * .35; q.z += Math.cos(T * .33 + q.wob * 1.3) * dt * .35; q.y += Math.sin(T * .7 + q.wob * .7) * dt * .2;
                if (on > .02) { const c = [1, .95, .25], g = k * on * 2.2; loose.line([q.x - .16, q.y, q.z], [q.x + .16, q.y, q.z], c, g, 2.6); loose.line([q.x, q.y - .16, q.z], [q.x, q.y + .16, q.z], c, g, 2.6); loose.line([q.x, q.y, q.z - .16], [q.x, q.y, q.z + .16], c, g, 2.6); } } } };
    // The giant snake, sliding through the forest.
    GIANTS.anaconda = { lasts: 75, off: [70, 100], start: 900, size: 4.8, speed: 10, ink: [1, .78, .06] };
    // Turtles basking: a row of river turtles sunning themselves on a drowned log, one up on another's back; as we come near they slide off one after another, plop, plop, plop, into the river.
    QUIET.basking = { off: [8, 16], r: 8, tall: 2, sight: 300, wet: true, again: 180,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), wet = (x, z) => W.height(x, z) < w - .6 && fromWay(x, z) > 6; if (!wet(p.x, p.z)) return false;
            let yaw = null; for (let i = 0; i < 12 && yaw === null; i++) { const y = p.h + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .25, [fx, fz] = ahead(y); if ([-9, -5, 0, 5, 9].every(d => wet(p.x + fx * d, p.z + fz * d))) yaw = y; } if (yaw === null) return false;
            const [fx, fz] = ahead(yaw), sx = -fz, sz = fx, top = w + .55, log = { m: 'baskLog', x: p.x, y: w - .3, z: p.z, s: 1.2, yaw, ink: [.6, .42, .25], step: 0 }, n = 5 + Math.floor(rand() * 3);
            p.shell = Array.from({ length: n }, (_, i) => { const d = -6.5 + 13 * (i + .5) / n + (rand() - .5) * .6, flip = rand() < .5 ? 0 : Math.PI; return { m: 'riverTurtle', x: p.x + fx * d, y: top, z: p.z + fz * d, s: 1.5 + rand() * .4, yaw: yaw + flip + (rand() - .5) * .6, ink: [.5, .66, .3], step: 0, side: rand() < .5 ? -1 : 1, at: 0 }; });
            const b = p.shell[Math.floor(n / 2)]; p.shell.push({ ...b, y: b.y + .55 * b.s, s: b.s * .7, yaw: b.yaw + .3, side: -b.side, rider: b });      // a little one up on its back
            p.items = [log, ...p.shell]; Object.assign(p, { w, sx, sz, scared: false, rings: [], drops: [] }); },
        tick(p, k, dt) { const f = flight, d = Math.hypot(p.x - f.x, p.z - f.z), w = p.w;
            if (!p.scared && d < 80) { p.scared = true; p.shell.forEach((q, i) => q.at = .25 + (q.rider ? 0 : i * .24 + rand() * .2)); p.shell[p.shell.length - 1].at = .05; }      // the little one first
            if (p.scared) for (const q of p.shell) { if (q.show === false) continue; q.at -= dt; if (q.at > 0) continue; q.x0 = q.x0 ?? q.x; q.z0 = q.z0 ?? q.z; q.y0 = q.y0 ?? q.y; const u = Math.min(1, -q.at / .55);
                q.x = q.x0 + p.sx * q.side * u * 2.2; q.z = q.z0 + p.sz * q.side * u * 2.2; q.y = q.y0 + Math.sin(u * Math.PI) * .5 - u * u * (q.y0 - w + 1.2); q.tip = q.side * u * .9; q.fade = 1 - smooth(.7, 1, u);
                if (u >= .75 && !q.wet) { q.wet = true; p.rings.push([q.x, q.z, 0]); for (let j = 0; j < 6; j++) p.drops.push({ x: q.x, y: w, z: q.z, vx: (rand() - .5) * 3, vy: 3 + rand() * 3, vz: (rand() - .5) * 3, age: 0 }); } if (u >= 1) q.show = false; }      // plop
            for (const r of p.rings) { r[2] += dt; const R = .5 + r[2] * 2.6, a = 1 - r[2] / 1.6; if (a > 0) for (let i = 0; i < 12; i++) { const b = i / 12 * TAU, c = (i + 1) / 12 * TAU; loose.line([r[0] + Math.cos(b) * R, w + .05, r[1] + Math.sin(b) * R], [r[0] + Math.cos(c) * R, w + .05, r[1] + Math.sin(c) * R], INK.w, k * a * .7, 1.1); } }
            for (const q of p.drops) { q.age += dt; q.vy -= 14 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y > w) loose.line([q.x, q.y, q.z], [q.x - q.vx * .04, q.y - q.vy * .04, q.z - q.vz * .04], INK.w, k * .8, 1.2); } p.drops = p.drops.filter(q => q.age < 1.2); } };
    // A tiger crossing the river: as we come along, a tiger wades in from one bank and swims across beside the way, head up and the stripes of its back awash, a wake fanning out behind; it climbs out on the far bank, shakes itself in a burst of spray and pads off into the forest.
    QUIET.tigerSwim = { off: [16, 34], r: 6, tall: 2, sight: 560, wet: true, again: 260,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), wet = (x, z) => W.height(x, z) < w - .6; if (!wet(p.x, p.z)) return false;
            let cx = 0, cz = 0, lo = 0, hi = 0, least = 1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI, c = Math.cos(a), sn = Math.sin(a); let l = 0, h = 0; while (l > -40 && wet(p.x + c * (l - 1), p.z + sn * (l - 1))) l--; while (h < 40 && wet(p.x + c * (h + 1), p.z + sn * (h + 1))) h++; if (h - l < least) { least = h - l; cx = c; cz = sn; lo = l; hi = h; } }
            if (least > 60 || least < 14) return false;
            const A = [p.x + cx * (lo - 5), p.z + cz * (lo - 5)], B = [p.x + cx * (hi + 5), p.z + cz * (hi + 5)], hA = W.height(...A), hB = W.height(...B); if (hA < w - .2 || hB < w - .2 || hA > w + 4 || hB > w + 4) return false;
            for (let u = 0; u <= 1; u += .1) if (fromWay(mix(A[0], B[0], u), mix(A[1], B[1], u)) < 10) return false;      // across a reach beside the way, not under us
            const [a, b, ha, hb] = rand() < .5 ? [A, B, hA, hB] : [B, A, hB, hA], cat = { m: 'tiger', x: a[0], z: a[1], y: ha, s: 2.4, yaw: Math.atan2(b[0] - a[0], -(b[1] - a[1])), ink: COAT.tiger, step: 0, fade: 0 };
            p.items = [cat]; Object.assign(p, { cat, a, b, ha, hb, w, span: Math.hypot(b[0] - a[0], b[1] - a[1]), u: 0, now: 'wait', wake: [], drops: [], to: p.s + 110 }); },
        tick(p, k, dt) { const f = flight, q = p.cat, w = p.w, [fx, fz] = [(p.b[0] - p.a[0]) / p.span, (p.b[1] - p.a[1]) / p.span];
            if (p.now === 'wait') { q.fade = smooth(0, 1, (q.fade || 0) + dt); if (Math.hypot(p.x - f.x, p.z - f.z) < 500) p.now = 'swim'; return; }
            if (p.now === 'swim') { q.fade = Math.min(1, (q.fade || 0) + dt * .8); p.u += dt * 4.6 / p.span; const d = p.u * p.span, deep = smooth(4, 9, d) * smooth(p.span - 4, p.span - 9, d);      // in, across, out
                q.x = p.a[0] + fx * d; q.z = p.a[1] + fz * d; const g = Math.max(flight.world.height(q.x, q.z), w - 9); q.y = Math.max(g, mix(g, w - 1.55 * q.s * .52, deep)); q.tip = -.12 * deep; q.step = (q.step + dt * (.55 + .25 * deep)) % 1;
                if (deep > .3 && rand() < dt * 8) p.wake.push([q.x - fx * 1.2, q.z - fz * 1.2, 0]); if (p.u >= 1) { p.now = 'shake'; p.t2 = 0; } }
            else if (p.now === 'shake') { p.t2 += dt; q.yaw += Math.sin(p.t2 * 40) * .02; if (p.t2 < .9 && rand() < dt * 60) { const a = rand() * TAU; p.drops.push({ x: q.x, y: q.y + 1.8, z: q.z, vx: Math.cos(a) * 4, vy: 2 + rand() * 3, vz: Math.sin(a) * 4, age: 0 }); } if (p.t2 > 1.4) p.now = 'go'; }
            else { q.x += fx * dt * 2.6; q.z += fz * dt * 2.6; q.y = flight.world.height(q.x, q.z); q.step = (q.step + dt * .6) % 1; q.fade = Math.max(0, q.fade - dt * .35); q.tip = 0; }
            for (const r of p.wake) { r[2] += dt; const a = 1 - r[2] / 2.4; if (a <= 0) continue; for (const s of [-1, 1]) { const l = 1 + r[2] * 2.4, x = r[0] - fx * r[2] * 1.4, z = r[1] - fz * r[2] * 1.4; loose.line([x, w + .05, z], [x - fx * l * .6 + fz * s * l, w + .05, z - fz * l * .6 - fx * s * l], INK.w, k * a * .6, 1.1); } }      // the wake
            p.wake = p.wake.filter(r => r[2] < 2.4);
            for (const d of p.drops) { d.age += dt; d.vy -= 14 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; loose.line([d.x, d.y, d.z], [d.x - d.vx * .04, d.y - d.vy * .04, d.z - d.vz * .04], INK.w, k * Math.max(0, 1 - d.age), 1.2); } p.drops = p.drops.filter(d => d.age < 1.2); } };
    // A rope swing: a big tree leaning over the river from the bank, a rope hanging from its limb; children take turns to climb to the platform, swing out over the water, let go at the top and drop in with a splash, then swim back to the bank.
    QUIET.ropeSwing = { off: [12, 24], r: 6, tall: 14, sight: 340, wet: true, again: 220,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), out = Math.sign(p.off) || 1, [ax, az] = ahead(p.h), cx = -az * out, cz = ax * out; if (W.height(p.x, p.z) > w - .6) return false;
            let d = 0; while (d < 40 && W.height(p.x + cx * d, p.z + cz * d) < w + .2) d += .5; if (d >= 40) return false;
            const bx = p.x + cx * (d + 2.2), bz = p.z + cz * (d + 2.2), g = W.height(bx, bz); if (g < w + .2 || g > w + 2.6) return false;      // the bank
            for (let e = 7; e <= 15; e += 2) if (W.height(bx - cx * e, bz - cz * e) > w - .8) return false;      // deep enough to drop into
            if (fromWay(bx - cx * 11, bz - cz * 11) < 4 || fromWay(bx, bz) < 9) return false;
            const S = 1.15, tree = { m: 'swingTree', x: bx, y: g - .15, z: bz, s: S, yaw: Math.atan2(-cx, cz), ink: [.78, .5, .25], step: 0 }, piv = onModel(tree, 0, 10.6, -6.4), L = 8.6 * S;
            const kids = [[1, .2, .15], [.2, .5, 1], [1, .85, .2]].map((ink, i) => ({ m: 'batherRun', x: bx, y: g, z: bz, s: 1.35, yaw: tree.yaw, ink, step: rand(), show: false, now: 'wait', t: i * 4.5 + rand() }));
            p.items = [tree, ...kids]; Object.assign(p, { tree, kids, piv, L, w, g, cx, cz, plat: onModel(tree, 0, 3, .4), rope: 0, ropeV: 0, rings: [], drops: [] }); },
        tick(p, k, dt) { const T = flight.time, piv = p.piv, L = p.L, rope = [.85, .75, .5], g0 = Math.acos(clamp((piv[1] - p.plat[1] - 1.6) / L, -1, 1));      // how far back the rope reaches to the platform
            const swingAt = th => [piv[0] + p.cx * Math.sin(th) * L, piv[1] - Math.cos(th) * L, piv[2] + p.cz * Math.sin(th) * L], rider = p.kids.find(q => q.now === 'swing');
            if (!rider) { p.ropeV -= p.rope * 9.8 / L * dt * 1.4; p.ropeV *= 1 - dt * .4; p.rope += p.ropeV * dt * 1.4; }      // the empty rope swinging back and forth
            let end = swingAt(p.rope);
            for (const q of p.kids) { q.t -= dt; const toWater = q.now !== 'wait' && q.now !== 'climb';
                if (q.now === 'wait') { q.show = false; if (q.t < 0 && !p.kids.some(o => o.now === 'climb' || o.now === 'swing')) { q.now = 'climb'; q.t = 1.6; q.m = 'batherRun'; } }
                else if (q.now === 'climb') { q.show = true; Object.assign(q, { x: p.plat[0], y: p.plat[1] + .05, z: p.plat[2], yaw: p.tree.yaw }); q.step = (q.step + dt * 2) % 1; if (q.t < 0) { q.now = 'swing'; q.m = 'batherJump'; q.th = g0; q.om = 0; p.rope = g0; } }      // up on the platform, grabbing the rope
                else if (q.now === 'swing') { q.om -= Math.sin(q.th) * 9.8 / L * dt * 1.4; q.th += q.om * dt * 1.4; p.rope = q.th; p.ropeV = q.om; end = swingAt(q.th); Object.assign(q, { x: end[0], y: end[1] - 1.9 * q.s, z: end[2] });
                    if (q.om > 0 === false && q.th < -g0 * .82) { q.now = 'fly'; q.vx = -p.cx * 2.4; q.vz = -p.cz * 2.4; q.vy = 1.5; } }      // let go near the top
                else if (q.now === 'fly') { q.vy -= 12 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < p.w - .4) { q.now = 'swim'; q.m = 'batherSwim'; q.t = 0; p.rings.push([q.x, q.z, 0]); for (let j = 0; j < 9; j++) p.drops.push({ x: q.x, y: p.w, z: q.z, vx: (rand() - .5) * 4, vy: 3 + rand() * 4, vz: (rand() - .5) * 4, age: 0 }); } }      // splash
                else if (q.now === 'swim') { q.y = p.w - .12; q.x += p.cx * dt * 1.4; q.z += p.cz * dt * 1.4; q.yaw = Math.atan2(p.cx, -p.cz); q.step = (q.step + dt * 1.2) % 1; if (flight.world.height(q.x + p.cx * 1.5, q.z + p.cz * 1.5) > p.w - .3) { q.now = 'wait'; q.t = 3 + rand() * 3; q.show = false; } } }
            if (!rider || rider.now === 'swing') loose.line(piv, end, rope, k * .9, 1.3);
            for (const r of p.rings) { r[2] += dt; const R = .6 + r[2] * 3, a = 1 - r[2] / 1.6; if (a > 0) for (let i = 0; i < 12; i++) { const b = i / 12 * TAU, c = (i + 1) / 12 * TAU; loose.line([r[0] + Math.cos(b) * R, p.w + .05, r[1] + Math.sin(b) * R], [r[0] + Math.cos(c) * R, p.w + .05, r[1] + Math.sin(c) * R], INK.w, k * a * .7, 1.1); } } p.rings = p.rings.filter(r => r[2] < 1.6);
            for (const q of p.drops) { q.age += dt; q.vy -= 14 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y > p.w) loose.line([q.x, q.y, q.z], [q.x - q.vx * .04, q.y - q.vy * .04, q.z - q.vz * .04], INK.w, k * .8, 1.2); } p.drops = p.drops.filter(q => q.age < 1.2); } };
    // Long-necks in the river: a little herd of sauropods, a calf among them, wading slowly up a reach of river beside the way, their heads swaying high above the water; the water rings round their legs as they go.
    QUIET.longNecks = { off: [26, 40], r: 18, tall: 30, sight: 700, wet: true, again: 420,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), ok = (x, z) => W.height(x, z) < w - 1 && fromWay(x, z) > 20; if (!ok(p.x, p.z)) return false;
            let best = -1, yaw = 0; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, c = Math.sin(a), sn = -Math.cos(a); let n = 0; while (n < 18 && ok(p.x + c * n * 4, p.z + sn * n * 4) && fromWay(p.x + c * (n * 4 + 18), p.z + sn * (n * 4 + 18)) > 16 && ok(p.x + c * n * 4 + sn * 9, p.z + sn * n * 4 - c * 9) && ok(p.x + c * n * 4 - sn * 9, p.z + sn * n * 4 + c * 9)) n++; if (n > best) { best = n; yaw = a; } }
            if (best < 9) return false; const fx = Math.sin(yaw), fz = -Math.cos(yaw), herd = [[0, 0, 3.4], [-12, 5, 3], [-7, -3.5, 1.7]];      // the calf between them
            p.herd = herd.map(([back, side, s], i) => ({ m: 'longNeck', x: p.x + fx * back - fz * side, z: p.z + fz * back + fx * side, y: 0, s, yaw: yaw + (rand() - .5) * .2, ink: [.45, .95, .35], step: i * .37 % 1, fade: 1 })); p.items = [...p.herd];
            Object.assign(p, { w, fx, fz, go: (best - 1) * 4, gone: 0, to: p.s + 220 }); for (const q of p.herd) q.y = Math.max(W.height(q.x, q.z), w - 2.4 * q.s); },
        tick(p, k, dt) { const W = flight.world, T = flight.time, w = p.w, v = p.gone < p.go ? 1.4 : 0; p.gone += v * dt;
            for (const q of p.herd) { const sp = v * (q.s < 2 ? 1.05 : 1); q.x += p.fx * sp * dt; q.z += p.fz * sp * dt; q.y = Math.max(W.height(q.x, q.z), w - 2.4 * q.s); if (sp) q.step = (q.step + sp * dt / (MODELS.longNeck.stride * q.s)) % 1;
                for (const [lx, lz] of [[-.62, -1.55], [.62, -1.55], [-.62, 1.45], [.62, 1.45]]) { const L = onModel(q, lx, 0, lz), r = .55 * q.s + .18 * Math.sin(T * 2 + lx * 3 + lz); let last = null; for (let j = 0; j <= 8; j++) { const a = j / 8 * TAU, P = [L[0] + Math.cos(a) * r, w + .05, L[2] + Math.sin(a) * r]; if (last) loose.line(last, P, [.75, .95, 1], k * .45, 1); last = P; } } } } };      // water round each leg
    // A tepui: off to the side of the way a table mountain stands up out of the jungle hills, sheer red walls and a flat top; a river pours off a notch in its rim and falls the whole height, thinning to spray, with cloud drifting about its walls.
    QUIET.tepui = { off: [290, 340], r: 150, tall: 150, sight: 2000, again: 900,
        make(p) { const W = flight.world, dx = p.x - onWay(p.s)[0], dz = p.z - onWay(p.s)[1], d = Math.hypot(dx, dz) || 1, yaw = Math.atan2(-dx / d, dz / d);
            let lo = 0; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, x = p.x + Math.cos(a) * 150, z = p.z + Math.sin(a) * 150; if (fromWay(x, z) < 60 || W.height(x, z) < W.water(x, z) - .5) return false; lo += (W.height(x, z) + W.height(p.x + Math.cos(a) * 80, p.z + Math.sin(a) * 80)) / 48; }
            const mesa = { m: 'tepui', x: p.x, y: lo, z: p.z, s: 3, yaw, far: true, ink: [1, .48, .32], step: 0 };
            p.pteros = Array.from({ length: 3 }, (_, i) => ({ m: 'pterosaur', x: p.x, y: lo + 160, z: p.z, s: 4.6, yaw: 0, ink: [1, .4, .05], step: 0, far: true, a: rand() * TAU, R: 60 + i * 30 + rand() * 12, w: (rand() < .5 ? -1 : 1) * (.08 + rand() * .04), h: 168 + i * 16 + rand() * 10, fl: 2 + rand() * 6, flaps: 0 })); p.items = [mesa, ...p.pteros];      // pterosaurs gliding round the top
            const lip = onModel(mesa, 0, 44, -39), foot = W.height(lip[0], lip[2]); Object.assign(p, { mesa, lip, foot, far: true, r0: 150, x0: p.x, z0: p.z, fx: -dx / d, fz: -dz / d, clouds: Array.from({ length: 3 }, (_, i) => ({ a: rand() * TAU, y: 18 + i * 15 + rand() * 6, v: (rand() < .5 ? -1 : 1) * (.02 + rand() * .02) })) }); },
        tick(p, k, dt) { const T = flight.time, L = p.lip, ink = [.3, .92, 1], H = L[1] - p.foot, ax = -p.fz, az = p.fx;
            for (const q of p.pteros) { q.a += q.w * dt; const sg = Math.sign(q.w); q.x = p.x + Math.cos(q.a) * q.R; q.z = p.z + Math.sin(q.a) * q.R; q.y = p.mesa.y + q.h + Math.sin(T * .3 + q.R) * 8; q.yaw = Math.atan2(-Math.sin(q.a) * sg, -Math.cos(q.a) * sg);
                if ((q.fl -= dt) < 0) { q.fl = 6 + rand() * 7; q.flaps = 2; } if (q.flaps > 0) { q.step += dt * .5; if (q.step >= 1) { q.step -= 1; q.flaps--; } } else q.step = 0; }      // mostly gliding, now and then two slow beats
            for (let j = 0; j < 9; j++) { const side = (j / 8 - .5) * 11; let last = null;
                for (let i = 0; i <= 16; i++) { const u = i / 16, w = side * (1 + u * 2.4) + Math.sin(T * 1.3 + u * 5 + j) * u * 1.8, q = [L[0] + ax * w + p.fx * (u * u * 6), L[1] - u * H, L[2] + az * w + p.fz * (u * u * 6)];
                    if (last) { const run = ((u * 4 - T * .9 + j * .31) % 1 + 1) % 1; if (run < .55 || run > .6 && run < .92) loose.line(last, q, ink, k * (1 - u * .35), 3); } last = q; } }      // the falls, a long way down
            for (let i = 0; i < 3; i++) { const a0 = (T * .35 + i / 3) % 1, R = 8 + a0 * 28; let last = null; for (let s = 0; s <= 12; s++) { const b = s / 12 * TAU, q = [L[0] + p.fx * 6 + Math.cos(b) * R, p.foot + 1 + a0 * 12, L[2] + p.fz * 6 + Math.sin(b) * R * .7]; if (last) loose.line(last, q, INK.w, k * (1 - a0) * .5, 1.1); last = q; } }      // spray rising off the pool
            for (const c of p.clouds) { c.a += c.v * dt; const pts = []; for (let s = 0; s <= 14; s++) { const b = c.a + s / 14 * 1.3, R = 142 + Math.sin(s * 1.9 + c.a * 7) * 7, y = c.y * 2 + Math.sin(s / 14 * Math.PI) * 7; pts.push([p.x + Math.cos(b) * R, p.mesa.y + y, p.z + Math.sin(b) * R]); }
                for (let s = 0; s < 14; s++) loose.line(pts[s], pts[s + 1], INK.w, k * .45 * Math.sin((s + .5) / 14 * Math.PI), 1.6); } } };      // cloud clinging to the walls
    // A living root bridge: across a narrow stream beside the way two great fig trees have grown their roots into one bridge, stones laid along it; now and then villagers come over it, baskets on their heads.
    QUIET.rootBridge = { off: [16, 30], r: 14, tall: 14, sight: 360, wet: true, again: 300,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), wet = (x, z) => W.height(x, z) < w - .4; if (!wet(p.x, p.z)) return false;
            let cx = 0, cz = 0, lo = 0, hi = 0, least = 1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI, c = Math.cos(a), sn = Math.sin(a); let l = 0, h = 0; while (l > -60 && wet(p.x + c * (l - 1), p.z + sn * (l - 1))) l--; while (h < 60 && wet(p.x + c * (h + 1), p.z + sn * (h + 1))) h++; if (h - l < least) { least = h - l; cx = c; cz = sn; lo = l; hi = h; } }
            if (least > 82 || least < 6) return false;
            const A = [p.x + cx * (lo - 2), p.z + cz * (lo - 2)], B = [p.x + cx * (hi + 2), p.z + cz * (hi + 2)], hA = W.height(...A), hB = W.height(...B), span = Math.hypot(A[0] - B[0], A[1] - B[1]), L = [20, 35, 50, 65, 80].reduce((a, c) => Math.abs(c - span) < Math.abs(a - span) ? c : a), s = span / L;
            if (hA < w - .2 || hB < w - .2 || hA > w + 6 || hB > w + 6) return false;
            for (let u = -.25; u <= 1.25; u += .1) if (fromWay(mix(A[0], B[0], u), mix(A[1], B[1], u)) < 12) return false;      // clear of the way, trees and all
            const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, yaw = Math.atan2(cz, cx) - Math.PI / 2, deck = Math.max(hA, hB) + 1.2 + L * .055 * s, bridge = { m: 'rootSpan' + L, x: mx, z: mz, y: deck, s, yaw: Math.atan2(cz, cx), ink: [.8, .52, .28], step: 0 };
            const tree = (P, sgn) => ({ m: 'banyan', x: P[0] + cx * sgn * 5, z: P[1] + cz * sgn * 5, y: W.height(P[0] + cx * sgn * 5, P[1] + cz * sgn * 5) - .3, s: 1.25, yaw: rand() * TAU, ink: [.25, 1, .35], step: 0 });
            p.walkers = [[1, .3, .25], [1, .85, .2], [.3, .7, 1]].map((ink, i) => ({ m: 'villagerWalk', x: mx, y: deck, z: mz, s: 1.5, yaw: 0, ink, step: rand(), show: false, at: i < 2 ? .15 + rand() * .6 : -1, dir: i === 1 ? -1 : 1, wait: 2 + rand() * 4 }));
            p.items = [bridge, tree(A, -1), tree(B, 1), ...p.walkers]; Object.assign(p, { A, B, span, deck, sc: s, L, cx, cz, r0: span / 2 + 10, x0: mx, z0: mz }); },
        tick(p, k, dt) { for (const q of p.walkers) { if (q.at < 0) { q.show = false; if ((q.wait -= dt) > 0) continue; q.at = 0; q.dir = rand() < .5 ? 1 : -1; }
                q.at += dt * 1.25 / p.span; if (q.at >= 1) { q.at = -1; q.wait = 3 + rand() * 6; q.show = false; continue; } const u = q.dir > 0 ? q.at : 1 - q.at, t = u * 2 - 1, sag = -(1 - t * t) * p.L * .055 * p.sc;
                q.show = true; q.x = mix(p.A[0], p.B[0], u); q.z = mix(p.A[1], p.B[1], u); q.y = p.deck + sag + .15; q.yaw = Math.atan2(p.cx * q.dir, -p.cz * q.dir); q.step = (q.step + dt * 1.1) % 1; q.fade = Math.min(1, q.at * 12, (1 - q.at) * 12); } } };
    // A floating market: boats heaped with fruit gathered on a broad reach of the river beside the way, drifting and turning among each other, the vendors sculling gently, ripples spreading.
    QUIET.floatMarket = { off: [16, 30], r: 22, tall: 6, sight: 420, wet: true, again: 320,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), ok = (x, z) => [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]].every(([a, b]) => W.height(x + a, z + b) < w - .8) && fromWay(x, z) > 12;
            const spots = []; for (let i = 0; i < 260 && spots.length < 9; i++) { const a = rand() * TAU, d = Math.sqrt(rand()) * 26, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; if (ok(x, z) && spots.every(([u, v]) => Math.hypot(u - x, v - z) > 8)) spots.push([x, z]); }
            if (spots.length < 5) return false; const cx = spots.reduce((a, q) => a + q[0], 0) / spots.length, cz = spots.reduce((a, q) => a + q[1], 0) / spots.length;
            p.boats = spots.map(([x, z], i) => ({ m: 'marketBoat' + (i % 3), x, z, y: w - .12, s: 1.2, yaw: rand() * TAU, ink: [.82, .52, .26], step: rand(), bx: x, bz: z, ph: rand() * TAU, spin: (rand() - .5) * .12, rip: rand() }));
            Object.assign(p, { w, items: [...p.boats], r0: 34, x0: cx, z0: cz }); },
        tick(p, k, dt) { for (const b of p.boats) { b.ph += dt * .25; b.x = b.bx + Math.sin(b.ph) * 1.2; b.z = b.bz + Math.cos(b.ph * .8) * 1.2; b.yaw += b.spin * dt; b.step = (b.step + dt * .4) % 1; b.rip = (b.rip + dt * .3) % 1;
                const rr = 2.5 + b.rip * 5, a0 = b.yaw; for (let i = 0; i < 12; i++) { const a = a0 + i / 12 * TAU, c = a0 + (i + 1) / 12 * TAU; loose.line([b.x + Math.cos(a) * rr * 1.6, p.w + .08, b.z + Math.sin(a) * rr], [b.x + Math.cos(c) * rr * 1.6, p.w + .08, b.z + Math.sin(c) * rr], INK.w, k * .35 * (1 - b.rip), 1.1); } } } };
    // Raptors: where the way crosses a river, a pack bursts out of the trees on one bank and sprints along the shallows right across our path, well ahead of us, spray flying from every stride, and away into the jungle on the other side.
    QUIET.raptors = { off: [0, 0], r: 4, tall: 4, sight: 600, wet: true, blind: true, again: 420,
        make(p) { const W = flight.world, wet = (x, z) => { const w = W.water(x, z), g = W.height(x, z); return g < w - .25 && g > w - 3.6; };
            let C = null; for (let s = p.s; s <= p.s + 80 && !C; s += 4) { const [x, z] = onWay(s); if (wet(x, z)) C = [x, z, s]; } if (!C) return false;
            const [, , h] = onWay(C[2]), [ax, az] = ahead(h); let best = null;
            for (const da of [0, .3, -.3, .6, -.6, .85, -.85]) { const a = Math.atan2(az, ax) + Math.PI / 2 + da, dx = Math.cos(a), dz = Math.sin(a); let ok = true;
                for (let t = -60; t <= 60 && ok; t += 5) for (const d of [-2.6, 2.6]) if (!wet(C[0] + dx * t - dz * d, C[1] + dz * t + dx * d)) ok = false; if (ok) { best = [dx, dz]; break; } }      // a straight run of shallows across our path
            if (!best) return false; const flip = rand() < .5 ? 1 : -1, dx = best[0] * flip, dz = best[1] * flip, inks = [[.3, 1, .4], [1, .55, .2], [.45, 1, .3], [1, .75, .25], [.3, 1, .4]];
            p.pack = [0, -2.6, 2.6, -1.3, 1.3].map((lane, i) => ({ m: 'riverRaptor', x: C[0], y: SEA, z: C[1], s: 2.2, yaw: Math.atan2(dx, -dz), ink: inks[i], step: rand(), show: false, lane, lag: [0, 4.5, 5.5, 10, 11.5][i], last: 0 }));
            Object.assign(p, { items: [...p.pack], C, dx, dz, run: -1, drops: [], rings: [], to: C[2] + 30 }); },
        tick(p, k, dt) { const W = flight.world, sp = 30, C = p.C, D = Math.hypot(C[0] - flight.x, C[1] - flight.z);
            if (p.run < 0 && D < 300 && C[2] > way.at) p.run = 0; if (p.run < 0) return; p.run += dt; const lead = -78 + p.run * sp;
            for (const q of p.pack) { const t = lead - q.lag, X = C[0] + p.dx * t - p.dz * q.lane, Z = C[1] + p.dz * t + p.dx * q.lane, w = W.water(X, Z), g = W.height(X, Z);
                q.show = t > -80 && t < 90; q.x = X; q.z = Z; q.y = Math.max(w - .55, g); q.fade = Math.min(1, (t + 80) / 14, (90 - t) / 14);
                q.step = (q.step + dt * sp / (MODELS.riverRaptor.stride * q.s)) % 1; const half = q.step % .5; if (half < q.last && g < w - .2 && (q.n = (q.n || 0) + 1) % 2) { const fx = X + p.dx * .6, fz = Z + p.dz * .6; p.rings.push([fx, fz, w, 0]); for (let j = 0; j < 2; j++) p.drops.push({ x: fx, y: w, z: fz, vx: -p.dx * 7 + (rand() - .5) * 5, vy: 4 + rand() * 4, vz: -p.dz * 7 + (rand() - .5) * 5, age: 0 }); } q.last = half; }      // a splash at every footfall
            for (const r of p.rings) { r[3] += dt; const R = .6 + r[3] * 4, a = 1 - r[3] / .7; if (a > 0) for (let i = 0; i < 10; i++) { const b = i / 10 * TAU, c = (i + 1) / 10 * TAU; loose.line([r[0] + Math.cos(b) * R, r[2] + .08, r[1] + Math.sin(b) * R], [r[0] + Math.cos(c) * R, r[2] + .08, r[1] + Math.sin(c) * R], INK.w, k * a * .6, 1.1); } } p.rings = p.rings.filter(r => r[3] < .7);
            for (const d of p.drops) { d.age += dt; d.vy -= 18 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; loose.line([d.x, d.y, d.z], [d.x - d.vx * .04, d.y - d.vy * .04, d.z - d.vz * .04], [.75, .95, 1], k * Math.max(0, 1 - d.age / .7), 1.2); } p.drops = p.drops.filter(d => d.age < .7); } };
    // Elephants crossing the river beside us in single file, each holding the tail of the one in front with its trunk, a calf trotting at the back; ripples spread from their legs as they wade.
    QUIET.elephantCross = { off: [0, 0], r: 4, tall: 7, sight: 650, wet: true, blind: true, again: 420,
        make(p) { const W = flight.world, wet = (x, z) => { const w = W.water(x, z), g = W.height(x, z); return g < w - .2 && g > w - 2.6; };
            let C = null; for (let s = p.s; s <= p.s + 80 && !C; s += 4) { const [x, z] = onWay(s); if (wet(x, z)) C = [x, z, s]; } if (!C) return false;
            const [, , h] = onWay(C[2]), [ax, az] = ahead(h), side = rand() < .5 ? 1 : -1; let line = null;
            for (const off of [24, 28, 21, 32]) { const ox = C[0] - az * off * side, oz = C[1] + ax * off * side; let ok = true;
                for (let t = -10; t <= 10 && ok; t += 4) if (!wet(ox + ax * t, oz + az * t)) ok = false;
                for (let t = -60; t <= 60 && ok; t += 6) { const X = ox + ax * t, Z = oz + az * t; if (fromWay(X, Z) < 16 || W.height(X, Z) > W.water(X, Z) + 9) ok = false; }
                if (ok) { line = [ox, oz]; break; } }
            if (!line) return false; const dir = rand() < .5 ? 1 : -1, dx = ax * dir, dz = az * dir, n = 4 + Math.floor(rand() * 3), herd = [];
            let back = 0; for (let i = 0; i < n; i++) { const calf = i === n - 1, s = calf ? 1.25 : 2 + rand() * .3, prev = herd[i - 1]; if (prev) back += 1.9 * prev.s + 3.4 * s - .15;
                herd.push({ m: i ? 'jungleElephantLink' : 'jungleElephant', x: line[0], z: line[1], y: SEA, s, yaw: Math.atan2(dx, -dz), ink: COAT.jungleElephant, step: rand(), back, last: 0 }); }
            const len = back, eta = Math.max(1, (C[2] - way.at) / 50);
            p.trail = []; for (let t = -66; t <= 66; t += 8) p.trail.push([line[0] + ax * t, line[1] + az * t]);
            Object.assign(p, { items: herd, herd, line, dx, dz, C, len, lead: len / 2 - 2.8 * eta, rings: [], to: C[2] + 40 }); },
        tick(p, k, dt) { const W = flight.world, eta = (p.C[2] - way.at) / Math.max(20, flight.speed || 50), v = eta > .3 ? Math.min(4.2, Math.max(1.8, (p.len / 2 - p.lead) / eta)) : 2.8; p.lead += v * dt;
            for (const q of p.herd) { const t = p.lead - q.back, X = p.line[0] + p.dx * t, Z = p.line[1] + p.dz * t, w = W.water(X, Z), g = W.height(X, Z);
                q.x = X; q.z = Z; q.y = Math.max(g, w - 1.4 * q.s) - .1; q.step = (q.step + dt * v / (MODELS[q.m].stride * q.s)) % 1;
                const half = q.step % .5; if (half < q.last && g < w - .2 && (q.n = (q.n || 0) + 1) % 2) p.rings.push([X + p.dx * 1.2 * q.s, Z + p.dz * 1.2 * q.s, w, 0, q.s]); q.last = half; }      // a ring where each foot goes in
            for (const r of p.rings) { r[3] += dt; const R = (.8 + r[3] * 2.6) * r[4], a = 1 - r[3] / 1.4; if (a > 0) for (let i = 0; i < 12; i++) { const b = i / 12 * TAU, c = (i + 1) / 12 * TAU; loose.line([r[0] + Math.cos(b) * R, r[2] + .08, r[1] + Math.sin(b) * R], [r[0] + Math.cos(c) * R, r[2] + .08, r[1] + Math.sin(c) * R], INK.w, k * a * .35, 1.1); } } p.rings = p.rings.filter(r => r[3] < 1.4); } };
    // A great natural arch of mossy rock straddling the way, a stream pouring off its lip in a curtain of water, and the flight goes straight through the falls.
    QUIET.fallsArch = { off: [0, 0], r: 12, tall: 30, sight: 900, wet: true, blind: true, again: 500,
        make(p) { const W = flight.world, sc = p.s, [x, z, h] = onWay(sc), [ax, az] = ahead(h), nx = -az, nz = ax; let base = -1e9, pred = -1e9;
            for (let t = sc - 20; t <= sc + 20; t += 5) { const [X, Z] = onWay(t); base = Math.max(base, W.surface(X, Z)); } for (let t = sc - 420; t <= sc + 20; t += 10) { const [X, Z] = onWay(t); pred = Math.max(pred, W.surface(X, Z) + 9 - Math.max(0, sc - t) * .05); }
            for (let t = -20; t <= 20; t += 10) { const [X, Z] = onWay(sc + t); if (Math.hypot(X - (x + ax * t), Z - (z + az * t)) > 3) return false; }      // the way runs straight through it
            for (const S of [80, 70, 60, 50]) { const U = S * .55, under = base + U - 8; if (under < pred + 13) return false; let ok = true;
                for (const sd of [-1, 1]) { const g = W.surface(x + nx * S / 2 * sd, z + nz * S / 2 * sd); if (g < base - 3 || g > base + U * .45) ok = false; }      // both feet on the ground, neither hanging nor swallowed
                for (let u = -.4; u <= .4 && ok; u += .1) { const g = W.surface(x + nx * u * S, z + nz * u * S); if (g > base + U * Math.sqrt(1 - (2 * u) ** 2) - 9) ok = false; }
                for (let t = sc - 260; t < sc - 50 && ok; t += 10) { const [X, Z] = onWay(t); if (W.surface(X, Z) + 10 > under - 12 + (sc - 8 - t) * .15) ok = false; } for (let t = sc + 8; t <= sc + 220 && ok; t += 10) { const [X, Z] = onWay(t); if (W.surface(X, Z) + 8 > under - 9 + (t - sc - 8) * .3) ok = false; }
                if (!ok) continue; p.items = [{ m: 'jungleArch' + S, x, y: base, z, s: 1, yaw: h, ink: [.6, .84, .6], step: 0, far: true }];
                const fx = x - ax * 6.5, fz = z - az * 6.5; p.strands = []; for (let u = -S * .27; u <= S * .27; u += 2.2) { const X = fx + nx * u, Z = fz + nz * u; p.strands.push({ x: X, z: Z, top: base + U * Math.sqrt(1 - (2 * u / S) ** 2) - 5.2, bot: W.surface(X, Z), ph: rand() }); }
                Object.assign(p, { roof: [sc - 10, sc + 10, under - 2], to: sc + 30, at: sc - 6.5, rings: [], drops: [], next: 0, T: 0, sprayed: false }); return; }
            return false; },
        tick(p, k, dt) { p.T += dt; const blue = [.55, .9, 1];
            for (const st of p.strands) { const len = st.top - st.bot; for (let j = 0; j < 3; j++) { const f = (p.T * .8 + st.ph + j / 3) % 1, y0 = st.top - f * len; loose.line([st.x, y0, st.z], [st.x, Math.max(st.bot, y0 - len * .22), st.z], blue, k * .7, 1.2); } }      // the curtain falling
            if ((p.next -= dt) < 0) { p.next = .12; const st = any(p.strands); p.rings.push([st.x, st.z, st.bot, 0]); }
            for (const r of p.rings) { r[3] += dt; const R = .6 + r[3] * 3.5, a = 1 - r[3] / .9; if (a > 0) for (let i = 0; i < 10; i++) { const b = i / 10 * TAU, c = (i + 1) / 10 * TAU; loose.line([r[0] + Math.cos(b) * R, r[2] + .08, r[1] + Math.sin(b) * R], [r[0] + Math.cos(c) * R, r[2] + .08, r[1] + Math.sin(c) * R], INK.w, k * a * .45, 1.1); } } p.rings = p.rings.filter(r => r[3] < .9);
            if (!p.sprayed && way.at > p.at - 9) { p.sprayed = true; const [ax, az] = ahead(flight.heading); for (let i = 0; i < 46; i++) { const u = (rand() - .5) * 9, X = flight.x + ax * 9 - az * u, Z = flight.z + az * 9 + ax * u; p.drops.push({ x: X, y: flight.y + (rand() - .5) * 7, z: Z, vx: (rand() - .5) * 3, vy: -6 - rand() * 8, vz: (rand() - .5) * 3, age: 0 }); } }      // spray as we burst through
            for (const d of p.drops) { d.age += dt; d.vy -= 14 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; loose.line([d.x, d.y, d.z], [d.x, d.y + 1.2, d.z], blue, k * Math.max(0, 1 - d.age / 1.1), 1.3); } p.drops = p.drops.filter(d => d.age < 1.1); } };
    // A scarlet ibis roost: one big mangrove beside the creek, a few ibises already in it, and streams of them flying in low over the swamp from the far side,
    // each dropping into the crown and settling, till the tree is speckled red.
    QUIET.ibisRoost = { off: [28, 40], r: 15, tall: 6, sight: 700, blind: true, again: 420,
        make(p) { const W = flight.world, h = W.height(p.x, p.z), w = W.water(p.x, p.z); if (h < w - 3 || h > w + 2.5) return false;
            const S = 2.6, m = 'mangrove' + Math.floor(rand() * 3), M = MODELS[m], base = Math.max(h, w - 1) - M.low * S - .08, tree = { m, x: p.x, y: base, z: p.z, s: S, yaw: 0, ink: INK.J }, [ax, az] = ahead(p.h), out = Math.sign(p.off) || 1, ox = -az * out, oz = ax * out;
            const P0 = M.p[0], rim = []; let rmax = 0; for (let i = 0; i < P0.length; i += 3) if (P0[i + 1] > M.high * .7) rmax = Math.max(rmax, Math.hypot(P0[i], P0[i + 2]));
            for (let i = 0; i < P0.length; i += 3) { const x = P0[i], y = P0[i + 1], z = P0[i + 2], r = Math.hypot(x, z); if (y > M.high * .62 && y < M.high * .9 && r > rmax * .6) rim.push([x / r, y, z / r, r]); }      // the outer, lower part of the crown, where they can be seen from below
            if (rim.length < 12) return false; const spot = () => { const [ux, y, uz, r] = rim[Math.floor(rand() * rim.length)]; return [p.x + ux * (r * S - .4), base + y * S - .15, p.z + uz * (r * S - .4)]; };
            p.B = []; const n = 24 + Math.floor(rand() * 10);
            for (let i = 0; i < n; i++) { const P = spot(), q = { m: 'ibisPerch', x: P[0], y: P[1], z: P[2], s: 2, yaw: Math.atan2(P[0] - p.x, -(P[2] - p.z)) + (rand() - .5) * 1.2, ink: [1, .2, .1], step: 0 };
                if (i < 8) { p.B.push({ q, st: 'sit', P }); continue; }
                const a = (rand() - .5) * 1.5, D = 70 + rand() * 60, dx = ox * Math.cos(a) - oz * Math.sin(a), dz = oz * Math.cos(a) + ox * Math.sin(a);
                p.B.push({ q, st: 'wait', P, from: [P[0] + dx * D, P[1] + 10 + rand() * 12, P[2] + dz * D], lag: (i - 8) * .32 + rand() * .5, ph: rand() * TAU }); }
            p.items = [tree, ...p.B.map(b => b.q)]; for (const b of p.B) if (b.st === 'wait') b.q.show = false; },
        tick(p, k, dt) { const v = 17;
            for (const b of p.B) { const q = b.q;
                if (b.st === 'wait') { if (p.t < b.lag) continue; b.st = 'fly'; Object.assign(q, { m: 'ibisFly', x: b.from[0], y: b.from[1], z: b.from[2], show: true, step: rand() }); }
                if (b.st === 'fly') { const dx = b.P[0] - q.x, dy = b.P[1] - q.y, dz = b.P[2] - q.z, d = Math.hypot(dx, dy, dz);
                    if (d < 1.2) { b.st = 'sit'; Object.assign(q, { m: 'ibisPerch', x: b.P[0], y: b.P[1], z: b.P[2], step: 0, tip: 0, yaw: Math.atan2(b.P[0] - p.x, -(b.P[2] - p.z)) }); continue; }
                    const m = Math.min(d, v * dt) / d, flat = Math.hypot(dx, dz); q.x += dx * m; q.z += dz * m; q.y += dy * m + Math.sin(p.t * 2 + b.ph) * .02; q.yaw = Math.atan2(dx, -dz); q.tip = flat > 1 ? clamp(-dy / flat, -.4, .4) * .5 : 0; q.step = (q.step + dt * (flat < 12 ? 3.4 : 2.4)) % 1; } } } };
    // Swamp monkeys diving: a troop sits in a mangrove on the creek bank, and one after another they leap out in a long arc and belly-flop into the creek,
    // spray flying up and rings spreading, then swim off with only their heads and long noses above the water.
    QUIET.monkeyDive = { off: [16, 24], r: 12, tall: 6, sight: 450, wet: true, again: 300,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), out = Math.sign(p.off) || 1, ox = -az * out, oz = ax * out, w = W.water(p.x, p.z); let tx = 0, tz = 0, th = -1e9; for (const d of [10, 13, 16, 20]) { const x = p.x + ox * d, z = p.z + oz * d, h = W.height(x, z); if (h >= w - 3) { tx = x; tz = z; th = h; break; } }
            if (w - W.height(p.x, p.z) < .8 || th < w - 3) return false;      // deep enough to dive into, the tree on a bank or in the shallows behind
            const S = 2.5, m = 'mangrove0', M = MODELS[m], base = Math.max(th, w - 1) - M.low * S - .08, crown = base + M.high * S * .72, n = 4 + Math.floor(rand() * 2);
            p.tree = { m, x: tx, y: base, z: tz, s: S, yaw: rand() * TAU, ink: INK.J }; p.water = w; p.o = [ox, oz]; p.a = [ax, az];
            p.M = Array.from({ length: n }, (_, i) => { const u = (i - (n - 1) / 2) * 2.8, x = tx + ax * u - ox * 4, z = tz + az * u - oz * 4, to = [p.x + ax * (u * 1.8 + (rand() - .5) * 3) + ox * (rand() - .5) * 3, w, p.z + az * (u * 1.8 + (rand() - .5) * 3) + oz * (rand() - .5) * 3];
                return { st: 'sit', from: [x, crown, z], to, wait: i * .85 + rand() * .4, t: 0, q: { m: 'monkeySit', x, y: crown, z, s: 2.5, yaw: Math.atan2(-ox, oz), ink: [.86, .4, .24], step: rand() } }; });
            p.items = [p.tree, ...p.M.map(a => a.q)]; },
        tick(p, k, dt) { const gap = p.s - way.at; if (!p.go && gap < 300) p.go = true;
            for (const a of p.M) { const q = a.q; a.t += dt;
                if (a.st === 'sit') { q.step = (q.step + dt * .45) % 1; if (p.go && (a.wait -= dt) < 0) { a.st = 'leap'; a.t = 0; } continue; }
                if (a.st === 'leap') { const t = Math.min(1, a.t / 1.3), A = a.from, B = a.to; Object.assign(q, { m: 'monkeyLeap', x: mix(A[0], B[0], t), z: mix(A[2], B[2], t), y: mix(A[1], B[1], t * t) + Math.sin(t * Math.PI) * 5, yaw: Math.atan2(B[0] - A[0], -(B[2] - A[2])), tip: (t - .3) * 1.1 });
                    if (t >= 1) { a.st = 'swim'; a.t = 0; Object.assign(q, { m: 'monkeyHead', y: p.water - .05, tip: 0, s: 2.6 }); } continue; }
                if (a.st === 'swim') { const [ax, az] = p.a, sw = .6 + Math.sin(a.t * 3) * .15; q.x += ax * sw * dt * 2.4; q.z += az * sw * dt * 2.4; q.yaw = Math.atan2(ax, -az); q.y = p.water - .05 + Math.sin(a.t * 4) * .04; q.fade = smooth(14, 9, a.t);
                    if (a.t < 1.6) { const e = a.t / 1.6, K = k * (1 - e); for (let j = 0; j < 10; j++) { const b = j / 10 * TAU + j, r = 1.5 + e * 4.5, h = Math.sin(Math.min(1, e * 2) * Math.PI) * (3.2 + (j % 3) * 1.4); loose.line([a.to[0] + Math.cos(b) * .4, p.water, a.to[2] + Math.sin(b) * .4], [a.to[0] + Math.cos(b) * r * .5, p.water + h, a.to[2] + Math.sin(b) * r * .5], [.75, .95, 1], K, 1.4); } }      // the splash
                    if (a.t < 3) for (const R of [1.5 + a.t * 3, .8 + a.t * 1.8]) { let last = null; for (let j = 0; j <= 16; j++) { const b = j / 16 * TAU, P = [a.to[0] + Math.cos(b) * R, p.water + .05, a.to[2] + Math.sin(b) * R]; if (last) loose.line(last, P, [.6, .85, 1], k * (1 - a.t / 3) * .8, 1.1); last = P; } }      // rings spreading
                    const bx = q.x - ax * 1.6, bz = q.z - az * 1.6; for (const sd of [-1, 1]) loose.line([q.x - ax * .4, p.water + .03, q.z - az * .4], [bx - az * sd * .9, p.water + .03, bz + ax * sd * .9], [.6, .85, 1], k * (q.fade ?? 1) * .6, 1); } } } };      // the wake
    // Gibbons: a long liana hangs in loops from crown to crown beside the river, and a family of gibbons comes swinging along it arm over arm towards us,
    // out of the far tree's leaves and away into the near one's, one after another.
    QUIET.gibbons = { off: [18, 26], r: 22, tall: 22, sight: 420, slope: .6, again: 300,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), T = [];
            for (const u of [-22, 0, 22]) { const x = p.x + ax * u + (rand() - .5) * 3, z = p.z + az * u + (rand() - .5) * 3, g = W.surface(x, z) - .4, m = 'canopyTree' + Math.floor(rand() * 4); T.push({ m, x, z, y: g, s: 1, yaw: rand() * TAU, ink: INK[rand() < .5 ? 'e' : 'J'], step: 0, at: [x, g + top(m) * .8, z] }); }
            const V = []; for (let i = 0; i < 2; i++) { const A = T[i].at, B = T[i + 1].at; for (let j = i ? 1 : 0; j <= 12; j++) { const t = j / 12; V.push([mix(A[0], B[0], t), mix(A[1], B[1], t) - Math.sin(t * Math.PI) * 2.2, mix(A[2], B[2], t)]); } }
            let len = 0; const D = [0]; for (let i = 1; i < V.length; i++) D.push(len += Math.hypot(V[i][0] - V[i - 1][0], V[i][1] - V[i - 1][1], V[i][2] - V[i - 1][2]));
            p.V = V; p.D = D; p.len = len; p.items = T.map(({ at, ...q }) => q); const n = 3 + Math.floor(rand() * 2);
            p.G = Array.from({ length: n }, (_, i) => ({ d: len - 4 - i * 8, q: { m: 'gibbonSwing', x: 0, y: 0, z: 0, s: i === n - 1 ? 1.9 : 2.6, yaw: 0, ink: [1, .72, .12], step: i * .3 } })); for (const g of p.G) QUIET.gibbons.put(p, g); p.items.push(...p.G.map(g => g.q)); },
        put(p, g) { const { V, D } = p; let i = 1; while (i < D.length - 1 && D[i] < g.d) i++; const t = clamp((g.d - D[i - 1]) / (D[i] - D[i - 1]), 0, 1), A = V[i - 1], B = V[i];
            Object.assign(g.q, { x: mix(A[0], B[0], t), y: mix(A[1], B[1], t), z: mix(A[2], B[2], t), yaw: Math.atan2(A[0] - B[0], -(A[2] - B[2])), fade: smooth(1.5, 5, g.d) * smooth(p.len - 1, p.len - 4, g.d) }); },
        tick(p, k, dt) { const gap = p.s - way.at; if (!p.go && gap < 320) p.go = true; for (let i = 1; i < p.V.length; i++) loose.line(p.V[i - 1], p.V[i], [.85, .5, .2], k, 1.7);
            if (p.go) for (const g of p.G) { const v = 3 * g.q.s; g.d -= v * dt; if (g.d < 1.5) g.d = p.len - 1.5; g.q.step = (g.q.step + dt * v / (4.4 * g.q.s)) % 1; QUIET.gibbons.put(p, g); } } };
    // An orangutan crossing the canopy: it rocks a slender tree further and further till it can reach the next, swings across and sets that one rocking,
    // tree after tree towards us; each tree it leaves springs back and shivers still.
    QUIET.orangutan = { off: [18, 24], r: 24, tall: 16, sight: 420, slope: .5, again: 360,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), n = 4, D = 6, S = 1.15; p.hA = 12.5 * S * .62;
            p.T = Array.from({ length: n }, (_, i) => { const u = (1.5 - i) * D, x = p.x + ax * u + (rand() - .5) * 1.2, z = p.z + az * u + (rand() - .5) * 1.2; return { m: 'swayTree', x, z, y: W.surface(x, z) - .3, s: S, yaw: 0, ink: INK.J, step: 0, tip: 0, L: 0, v: 0 }; });
            for (let i = 0; i < n; i++) { const A = p.T[i], B = p.T[Math.min(n - 1, i + 1)], C = i < n - 1 ? B : p.T[i - 1], dx = i < n - 1 ? B.x - A.x : A.x - C.x, dz = i < n - 1 ? B.z - A.z : A.z - C.z; A.yaw = Math.atan2(dx, -dz); A.max = i < n - 1 ? Math.asin(clamp((Math.hypot(dx, dz) - 1) / p.hA, .1, .7)) : .1; }
            p.ape = { at: 0, t: 0, st: 'rock', q: { m: 'orangClimb', x: 0, y: 0, z: 0, s: 3, yaw: 0, ink: [1, .25, .04], step: 0, tip: 0 } }; p.items = [...p.T, p.ape.q]; QUIET.orangutan.on(p, p.T[0], p.hA); },
        on(p, T, h) { const [dx, dz] = ahead(T.yaw); Object.assign(p.ape.q, { x: T.x + dx * Math.sin(T.L) * h, z: T.z + dz * Math.sin(T.L) * h, y: T.y + Math.cos(T.L) * h, yaw: T.yaw, tip: -T.L }); },
        tick(p, k, dt) { const gap = p.s - way.at, a = p.ape, n = p.T.length; if (!p.go && gap < 440) p.go = true; if (p.go) a.t += dt;
            for (let i = 0; i < n; i++) { const T = p.T[i]; if (i === a.at && a.st === 'rock') continue; T.v += (-T.L * 9 - T.v * 1.4) * dt; T.L += T.v * dt; T.tip = -T.L; }
            const T = p.T[a.at];
            if (a.st === 'rock') { if (a.at === n - 1) { T.L = .06 * Math.sin(a.t * 1.3); T.tip = -T.L; QUIET.orangutan.on(p, T, p.hA); return; }
                T.L = T.max * Math.min(1, .4 + a.t / 4.5) * .5 * (1 - Math.cos(TAU * a.t / 1.9)); T.v = 0; T.tip = -T.L; QUIET.orangutan.on(p, T, p.hA); if (T.L >= T.max * .97) { a.st = 'cross'; a.t = 0; a.from = [a.q.x, a.q.y, a.q.z, a.q.tip]; } return; }
            if (a.st === 'cross') { const B = p.T[a.at + 1], e = smooth(0, 1, a.t / .7), to = [B.x, B.y + p.hA * .9, B.z]; Object.assign(a.q, { x: mix(a.from[0], to[0], e), y: mix(a.from[1], to[1], e) + Math.sin(e * Math.PI) * .6, z: mix(a.from[2], to[2], e), tip: mix(a.from[3], 0, e), yaw: B.yaw });
                if (e >= 1) { a.at++; a.st = 'climb'; a.t = 0; p.T[a.at].v += .5; } return; }
            if (a.st === 'climb') { QUIET.orangutan.on(p, T, p.hA * mix(.9, 1, smooth(0, 1, a.t / 1.2))); if (a.t >= 1.2) { a.st = 'rock'; a.t = 0; } } } };
    // Great hornbills: two to four cross high over the way ahead, above the canopy, a few heavy wingbeats and then a long glide.
    QUIET.hornbills = { off: [0, 0], r: 0, tall: 2, sight: 650, blind: true, again: 200,
        make(p) { const W = flight.world, [cx, cz, h] = onWay(p.s), [ax, az] = ahead(h), out = rand() < .5 ? -1 : 1, nx = -az * out, nz = ax * out, g = W.surface(cx, cz), n = 2 + Math.floor(rand() * 3), yaw = Math.atan2(-nx, nz); p.v = [-nx, -nz]; p.items = [];
            for (let i = 0; i < n; i++) { const b = 62 + i * 7 + rand() * 3, a = (rand() - .5) * 10; p.items.push({ m: 'hornbillFly', x: cx + nx * b + ax * a, z: cz + nz * b + az * a, y: g + 27 + i * 1.6 + rand() * 2, s: 2.2, yaw, ink: [1, 1, 1], step: rand(), ph: rand() * 6 }); } },
        tick(p, k, dt) { const f = flight; if (p.s - way.at > 330) return; for (const q of p.items) { q.x += p.v[0] * 9 * dt; q.z += p.v[1] * 9 * dt; const beat = Math.sin(f.time * .9 + q.ph) > -.1; q.step = (q.step + dt * (beat ? 1.5 : .08)) % 1; q.y += Math.sin(f.time * .6 + q.ph) * .02; } } };
    // A festival procession: a line of elephants in coloured cloths walking the bank towards us, each carrying a gold-railed howdah under a peaked canopy, the mahouts riding on their necks.
    QUIET.procession = { off: [0, 0], r: 0, tall: 2, sight: 650, blind: true, again: 600,
        make(p) { const W = flight.world, side = (rand() < .5 ? -1 : 1) * (19 + rand() * 6), n = 4 + Math.floor(rand() * 2), dry = (x, z) => W.water(x, z) < W.height(x, z) - .3;
            for (let a = p.s - 40; a <= p.s + 150; a += 10) { const [x, z, h] = onWay(a), [ax, az] = ahead(h); for (const d of [-4, 0, 4]) { const px = x - az * (side + d), pz = z + ax * (side + d); if (!dry(px, pz) || fromWay(px, pz) < 13) return false; } }      // dry bank all along their walk
            const cloths = [[1, .15, .15], [.75, .2, 1], [1, .5, .1], [.15, .45, 1], [1, .2, .6]], k0 = Math.floor(rand() * 5); p.side = side; p.E = [];
            for (let i = 0; i < n; i++) { const s = 1.55 + rand() * .2, el = { m: 'jungleElephant', x: p.x, y: 0, z: p.z, s, yaw: 0, ink: COAT.jungleElephant, step: (i * .27) % 1 }, hw = { m: 'howdah', x: p.x, y: 0, z: p.z, s, yaw: 0, ink: cloths[(k0 + i) % 5], step: 0 }; p.E.push({ el, hw, at: p.s + 110 + i * 9.5 }); }
            p.items = p.E.flatMap(E => [E.el, E.hw]); p.trail = []; for (let a = p.s - 40; a <= p.s + 160; a += 8) { const [x, z, h] = onWay(a), [ax, az] = ahead(h); for (const f of [1, .45]) p.trail.push([x - az * side * f, z + ax * side * f]); } },      // an open meadow cleared along the bank for them, so they can be seen from the way
        tick(p, k, dt) { const W = flight.world, v = 1.9; p.to = Math.max(...p.E.map(E => E.at)) + 30;
            for (const E of p.E) { E.at -= v * dt; const [x, z, h] = onWay(E.at), [ax, az] = ahead(h), X = x - az * p.side, Z = z + ax * p.side, yaw = h + Math.PI, g = W.height(X, Z) - .1, el = E.el, hw = E.hw;
                el.step = (el.step + dt * v / ((MODELS.jungleElephant.stride || 1.2) * el.s)) % 1; Object.assign(el, { x: X, z: Z, y: g, yaw });
                const back = 3.03 + BUILD.beast.jumboBob(el.step), [fx, fz] = ahead(yaw); Object.assign(hw, { x: X + fx * .1 * el.s, z: Z + fz * .1 * el.s, y: g + back * el.s - .03 * el.s, yaw }); } } };      // walking, the howdah riding the back's rise and fall
    // A piranha frenzy: a patch of river churning white, red-bellied piranhas leaping and snapping out of it, splashes ringing out.
    QUIET.piranhas = { off: [11, 18], r: 3, tall: 2, sight: 450, wet: true, blind: true, again: 450,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), deep = (x, z) => W.height(x, z) < w - 1; if (!deep(p.x, p.z) || fromWay(p.x, p.z) < 9) return false; for (let a = 0; a < 6; a++) if (!deep(p.x + Math.cos(a) * 4, p.z + Math.sin(a) * 4)) return false;
            p.w = w; p.rings = []; p.chop = Array.from({ length: 16 }, () => { const a = rand() * TAU, d = Math.sqrt(rand()) * 4; return { x: p.x + Math.cos(a) * d, z: p.z + Math.sin(a) * d, ph: rand() * TAU, a: rand() * TAU }; });
            p.fish = Array.from({ length: 14 }, () => ({ m: 'piranha', x: p.x, y: w - 2, z: p.z, s: 1.9, yaw: 0, ink: [.78, .8, .88], step: 0, show: false, t: -1, wait: rand() * 1.2 })); p.items = p.fish; },
        tick(p, k, dt) { const T = flight.time, w = p.w, wet = [.75, .95, 1];
            for (const q of p.fish) { if (q.t < 0) { q.show = false; if ((q.wait -= dt) > 0) continue; const a = rand() * TAU, d = Math.sqrt(rand()) * 3.5, h = rand() * TAU, l = 1.4 + rand() * 2.2; q.S = [p.x + Math.cos(a) * d, p.z + Math.sin(a) * d]; q.E = [q.S[0] + Math.sin(h) * l, q.S[1] - Math.cos(h) * l]; q.yaw = h; q.t = 0; q.dur = .45 + rand() * .25; q.h = 1.1 + rand() * 1.6; p.rings.push([...q.S, 0]); }
                q.t += dt / q.dur; const u = Math.min(1, q.t); Object.assign(q, { x: mix(q.S[0], q.E[0], u), z: mix(q.S[1], q.E[1], u), y: w - .25 + 4 * q.h * u * (1 - u), step: u * .999, show: true });
                if (q.t >= 1) { p.rings.push([...q.E, 0]); q.t = -1; q.wait = .1 + rand() * .9; q.show = false; } }      // leaping, and back in
            for (const c of p.chop) { const hgt = .25 + .25 * Math.sin(T * 13 + c.ph), dx = Math.cos(c.a + T * 2) * .5, dz = Math.sin(c.a + T * 2) * .5; loose.line([c.x - dx, w + .05, c.z - dz], [c.x, w + .05 + hgt, c.z], wet, k * .55, 1.2); loose.line([c.x, w + .05 + hgt, c.z], [c.x + dx, w + .05, c.z + dz], wet, k * .55, 1.2); }      // the water churning
            p.rings = p.rings.filter(r => (r[2] += dt) < .9); for (const r of p.rings) { const R = .3 + r[2] * 2.2; let last = null; for (let j = 0; j <= 10; j++) { const a = j / 10 * TAU, P = [r[0] + Math.cos(a) * R, w + .05, r[1] + Math.sin(a) * R]; if (last) loose.line(last, P, wet, k * (1 - r[2] / .9) * .7, 1); last = P; } } } };
    // A lantern release: from a clearing beside the way a stream of glowing paper lanterns rises into the night, drifting across our path on the breeze, so we fly up through them.
    QUIET.skyLanterns = { off: [24, 36], r: 6, tall: 3, sight: 700, blind: true, again: 600,
        make(p) { const W = flight.world, [x, z] = onWay(p.s), lx = p.x - x, lz = p.z - z, l = Math.hypot(lx, lz) || 1, [ax, az] = ahead(p.h); p.src = [p.x, W.surface(p.x, p.z), p.z]; p.wind = [-lx / l * 2.2 - ax * .4, -lz / l * 2.2 - az * .4];
            p.lan = []; p.items = []; p.next = 0; for (let i = 0; i < 46; i++) QUIET.skyLanterns.spawn(p, rand() * 34); p.to = p.s + 60; },
        spawn(p, age) { const q = { m: 'skyLantern', x: p.src[0], y: p.src[1], z: p.src[2], s: 1.5 + rand() * .5, yaw: rand() * TAU, ink: rand() < .7 ? [1, .55, .15] : [1, .8, .25], step: 0, fade: 0, far: true }; p.lan.push({ q, age, sp: .8 + rand() * .4, up: 1.05 + rand() * .5, dx: (rand() - .5) * 18, dz: (rand() - .5) * 18, ph: rand() * TAU }); p.items.push(q); },
        tick(p, k, dt) { const T = flight.time; if ((p.next -= dt) < 0 && p.t < 45) { p.next = .3; QUIET.skyLanterns.spawn(p, 0); }
            for (const L of p.lan) { L.age += dt; const a = L.age, q = L.q; q.x = p.src[0] + L.dx * Math.min(1, a / 8) + p.wind[0] * a * L.sp + Math.sin(T * .7 + L.ph) * .6; q.z = p.src[2] + L.dz * Math.min(1, a / 8) + p.wind[1] * a * L.sp + Math.cos(T * .6 + L.ph) * .6; q.y = p.src[1] + 1 + a * L.up;
                q.fade = Math.max(0, Math.min(1, a / 1.5, (40 - a) / 6)) * (.85 + .15 * Math.sin(T * 9 + L.ph)); q.yaw += dt * .2; }      // rising, drifting, the flame flickering
            const gone = p.lan.filter(L => L.age > 40).map(L => L.q); if (gone.length) { p.lan = p.lan.filter(L => L.age <= 40); p.items = p.items.filter(q => !gone.includes(q)); } } };
    // The jungle railway: a line strides across a valley on a high timber trestle, a red steel truss carrying it over the way, and as we come up the valley a little steam train runs out of one hillside, across the trestle right over our heads, and into the hill on the other side.
    QUIET.trestle = { off: [0, 0], r: 12, tall: 30, sight: 900, wet: true, blind: true, again: 480,
        make(p) { const W = flight.world, sc = p.s, [x, z, h] = onWay(sc), [ax, az] = ahead(h), nx = -az, nz = ax; let top = -1e9;
            let pred = -1e9; for (let t = sc - 50; t <= sc + 50; t += 5) { const [X, Z] = onWay(t); top = Math.max(top, W.surface(X, Z)); } for (let t = sc - 420; t <= sc + 20; t += 10) { const [X, Z] = onWay(t); pred = Math.max(pred, W.surface(X, Z) + 9 - Math.max(0, sc - t) * .05); }      // how high the flight will likely be when it gets here, coming down gently from the last ridge
            const deck = Math.max(top + 22, pred + 14), under = deck - 1.6;
            for (let t = sc - 260; t < sc - 50; t += 10) { const [X, Z] = onWay(t); if (W.surface(X, Z) + 10 > under - 12 + (sc - 8 - t) * .15) return false; } for (let t = sc + 8; t <= sc + 220; t += 10) { const [X, Z] = onWay(t); if (W.surface(X, Z) + 8 > under - 9 + (t - sc - 8) * .3) return false; }      // room to come down beneath it on the way in, and to climb away after
            const ends = []; for (const sd of [-1, 1]) { let e = null; for (let d = 30; d <= 240; d += 6) if (W.surface(x + nx * d * sd, z + nz * d * sd) >= deck - 1) { e = d; break; } if (!e) return false; ends.push(e); }      // the line runs into the hills on both sides
            p.items = [{ m: 'trussSpan', x, y: deck, z, s: 1, yaw: h, ink: [1, .3, .2], step: 0, far: true }];
            for (const [k, sd] of [[0, -1], [1, 1]]) { for (let d = 25; d < ends[k] - 3; d += 12) { const X = x + nx * d * sd, Z = z + nz * d * sd, need = deck - W.height(X, Z) + 1; if (need < 2) break; const H = Math.max(6, Math.ceil(need / 6) * 6); if (H > 54) return false; p.items.push({ m: 'trestle' + H, x: X, y: deck, z: Z, s: 1, yaw: h, ink: [.75, .45, .25], step: 0, far: true }); }
                const e = ends[k] + 13, yaw = Math.atan2(-nx * sd, nz * sd); p.items.push({ m: 'tunnelHill', x: x + nx * e * sd, y: deck + .1, z: z + nz * e * sd, s: 1, yaw, ink: INK[W.land].map(v => v * .75), step: 0, far: true }); }      // and a tunnel mouth at each end
            p.dir = rand() < .5 ? 1 : -1; p.ends = ends; p.n = [nx, nz]; p.c = [x, z]; p.deck = deck; p.L = null; p.puffs = []; p.roof = [sc - 8, sc + 8, under]; p.to = sc + 30; p.train = [];
            const ink = [[1, .85, .2], [.3, 1, .4], [.3, .6, 1]][Math.floor(rand() * 3)]; for (let i = 0; i < 4; i++) { const q = { m: i ? 'carriage' : 'engine', x, y: -999, z, s: 1.25, yaw: 0, ink: i ? ink : [1, .3, .2], step: 0, show: false, far: true }; p.items.push(q); p.train.push(q); } },
        tick(p, k, dt) { const f = flight, D = Math.hypot(p.c[0] - f.x, p.c[1] - f.z), v = 13, start = p.dir > 0 ? p.ends[0] : p.ends[1], end = p.dir > 0 ? p.ends[1] : p.ends[0], [nx, nz] = p.n;
            const eta = D / Math.max(20, f.speed), past = (p.roof[0] + p.roof[1]) / 2 < way.at; if (p.L === null && eta < (start + 14) / v) { p.L = -start - 6; p.v = v; } if (p.L === null) return; if (!past) p.v += (Math.min(20, Math.max(8, (8 - p.L) / Math.max(.6, eta))) - p.v) * Math.min(1, dt * 1.5); else p.v += (v - p.v) * Math.min(1, dt); p.L += p.v * dt;      // paced so the engine is just past the middle as we go under
            const yaw = Math.atan2(nx * p.dir, -nz * p.dir); p.train.forEach((q, i) => { const l = p.L - i * 11.5; q.show = l > -start - 10 && l < end + 10; q.x = p.c[0] + nx * l * p.dir; q.z = p.c[1] + nz * l * p.dir; q.y = p.deck; q.yaw = yaw; q.step = ((p.L / 7.5) % 1 + 1) % 1; });
            const e = p.train[0]; if (e.show && (p.puff = (p.puff || 0) - dt) < 0) { p.puff = .2; const [bx, bz] = ahead(e.yaw); p.puffs.push([e.x + bx * 4.1, e.y + 5.8, e.z + bz * 4.1, 0, rand() * 9]); }
            for (const b of p.puffs) { b[3] += dt; b[1] += 2.2 * dt; } p.puffs = p.puffs.filter(b => b[3] < 4); for (let i = 1; i < p.puffs.length; i++) { const a = p.puffs[i - 1], b = p.puffs[i], w = q => Math.sin(q[4]) * q[3] * .35; for (const j of [0, 1]) loose.line([a[0] + w(a), a[1] + j * a[3] * .6, a[2]], [b[0] + w(b), b[1] + j * b[3] * .6, b[2]], [.8, .84, .95], k * .7 * (1 - b[3] / 4), 1.1); } } };
})();
