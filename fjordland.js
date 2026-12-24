'use strict';
// The Fjords: a long channel of deep water winding between towering mountains, sheer cliffs on both sides all the way.
// The channel is cut along the way we fly, as the caves' passages are, so the cliffs never stand across it:
// the mountains are the land's own, and wherever the way is laid the water is let in, with a narrow shore and then the cliff.
// Waterfalls pour down the cliffs, villages of wooden houses sit in the coves, a coastal ship comes up the fjord, kayaks,
// a bridge hung high across. The stone troll stands wading where the fjord opens out. Snow showers, mist, the aurora by night.
// It adds to the tables in world.js, route.js and stage.js, so it comes after them.
(() => {
    INK.N = [.55, .72, 1];      // the Fjords on the globe and the far mountains: pale ice blue
    const GRASS = [.2, .9, .35], ROCK = [.62, .68, .82], SNOW = [.95, .98, 1];
    // The mountains: high everywhere, ridged, with snow on the tops.
    const mount = (base, amp) => (x, z, s) => SEA + base + amp * (1 - Math.abs(noise(x / 330, z / 330, s + 46))) ** 1.6 + 22 * noise(x / 110, z / 110, s + 44) + 6 * noise(x / 26, z / 26, s + 45);
    const pines = much => PINES.slice(0, 3).map(p => [p[0], p[1] * much, p[2] * 1.1, p[3], 'g']);
    COUNTRY.fjord = { water: SEA, wet: 'u', clump: .55, density: 6, fjord: [36, 54], height: mount(120, 95), air: 'snow', showers: true, aurora: true,
        scenery: [...pines(.6), ...rocks(2.5, 1.2)], animals: [], landmarks: ['fjordVillage', 'staveCove', 'fjordVillage', 'vikingCove'], giant: ['dragon', 'fjordWhale'] };
    COUNTRY.sound = { water: SEA, wet: 'u', clump: .4, density: 10, fjord: [52, 80], height: mount(92, 70), air: 'rain', showers: true, mist: true, aurora: true,
        scenery: [...pines(1.4), ...rocks(1.2, 1.1)], animals: [], landmarks: ['fjordVillage', 'fjordVillage', 'staveCove', 'vikingCove'], giant: ['fjordWhale', 'fjordWhale', 'dragon'] };
    for (const k of ['fjord', 'sound']) { COUNTRY[k].name = k; COUNTRY[k].view = 520; }
    PLANETS.push({ name: 'Fjords', ink: 'N', country: ['fjord', 'sound'], edge: 0 });

    // ---------- The channel ----------
    // How far a spot is from the way, from a coarse index of the way's points, rebuilt whenever the way changes.
    const CW = 108; let index = new Map(), mark = '';
    const fromWay = (x, z) => {
        const P = way.points, key = way.first + ':' + P.length + ':' + (P.length ? P[0][0] : 0); if (key !== mark) { mark = key; index = new Map(); for (let i = 0; i < P.length; i++) { const k = Math.floor(P[i][0] / CW) * 65536 + Math.floor(P[i][1] / CW); (index.get(k) || index.set(k, []).get(k)).push(P[i]); } }
        const ci = Math.floor(x / CW), cj = Math.floor(z / CW); let d2 = 1e12; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const L = index.get((ci + a) * 65536 + cj + b); if (L) for (const q of L) { const e = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (e < d2) d2 = e; } }
        return Math.sqrt(d2);
    };
    const share = (W, x, z) => { const [a, b, t] = W.country(x, z); return (a.fjord ? 1 - t : 0) + (b.fjord ? t : 0); };
    // How wide the water is here, either side of the way: each kind of fjord its own range, wandering along it. Beyond the last of the fjord there is no side to it at all.
    const width = (W, x, z) => { const [a, b, t] = W.country(x, z), A = a.fjord || b.fjord, B = b.fjord || a.fjord; if (!A) return 1e6; return mix(mix(A[0], B[0], t), mix(A[1], B[1], t), smooth(-.45, .45, noise(x / 650, z / 650, W.seed + 41))); };
    // The side of the fjord, going out from the water: a shore, a slope of scree, then the wall, which goes up in drops with benches
    // between them, small plateaus that come and go along it; here and there none at all, and it is one bare face from the scree to the top.
    const WALL = {}, wall = (W, x, z) => {
        const s = W.seed, n = (q, k) => noise(x / q, z / q, s + k), bare = smooth(.26, .4, n(250, 49)), B = WALL;
        B.w = width(W, x, z); B.toe = 10 * smooth(.15, .6, n(240, 42)); B.scree = 20 * smooth(-.4, .2, n(150, 53)) * (1 - bare * .8);
        B.b1 = 32 * smooth(-.36, -.14, n(125, 50)) * (1 - bare); B.b2 = 32 * smooth(-.26, -.04, n(140, 51)) * (1 - bare);
        const k = 4 * (n(90, 43) * .5 + .5); B.c1 = 7 + k; B.c2 = (8 + k) * mix(.35, 1, B.b1 / 32); B.c3 = (8 + k) * mix(.35, 1, B.b2 / 32);
        B.y1 = SEA + 33 + 15 * n(170, 54); B.y2 = SEA + 72 + 18 * n(190, 55); B.end = B.w + 2 + B.toe + B.scree + B.c1 + B.b1 + B.c2 + B.b2 + B.c3; return B; };
    const drop = t => Math.pow(clamp(t, 0, 1), .6);
    // Where the fjord comes to an end. Into woods, the sea or a cave the water goes on as it is; but where the next land's water is of another kind, or it has none, or there are rooms under the ground, the bed comes up to a low head of dry land first, between the same cliffs. 0 out on the water, 1 at the head.
    const head = (W, x, z, sh) => { const near = W.roomGap ? smooth(640, 400, W.roomGap(-z)) : 0; if (sh > .995) return near; const [a, b] = W.country(x, z), F = a.fjord ? a : b, K = a.fjord ? b : a; return K.fjord || K.sea || K.under || K.cave || K.water === F.water && K.wet === F.wet && !K.frozen ? near : Math.max(near, smooth(.86, .56, sh)); };
    // The cut, given the ground's own height h: the bed of the fjord, then its side.
    const cut = (W, x, z, h) => {
        const sh = share(W, x, z); if (sh < .01) return h; const d = fromWay(x, z); if (d > 215) return h; const B = wall(W, x, z), w = B.w; if (d > B.end) return h;
        let p, e = d - w - 2 - B.toe; const shore = SEA + .8 + B.toe * .12, foot = shore + B.scree * .55;
        if (d < w) p = SEA - 15 + 9 * (d / w) ** 2; else if (d < w + 2) p = mix(SEA - 6, SEA + .8, (d - w) / 2); else if (e < 0) p = SEA + .8 + (d - w - 2) * .12; else if (e < B.scree) p = shore + e * .55;
        else if ((e -= B.scree) < B.c1) p = mix(foot, B.y1, drop(e / B.c1)); else if ((e -= B.c1) < B.b1) p = B.y1 + e * .22;
        else if ((e -= B.b1) < B.c2) p = mix(B.y1 + B.b1 * .22, B.y2, drop(e / B.c2)); else if ((e -= B.c2) < B.b2) p = B.y2 + e * .22; else p = mix(B.y2 + B.b2 * .22, Math.max(h, B.y2 + B.b2 * .22), drop((e - B.b2) / B.c3));
        const up = head(W, x, z, sh), top = SEA + 4 + 1.5 * noise(x / 40, z / 40, W.seed + 95); if (up > 0 && p < top) p = mix(p, top, up);
        return mix(h, Math.min(h, p), smooth(.04, .3, sh) * (W.roomGap ? smooth(200, 420, W.roomGap(-z)) : 1));
    };
    // How steep the ground is at a spot, and whether it is too steep for a tree to stand on.
    const steepAt = (W, x, z, e = 1.5) => { const h = W.height(x, z); return Math.max(Math.abs(W.height(x + e, z) - h), Math.abs(W.height(x - e, z) - h), Math.abs(W.height(x, z + e) - h), Math.abs(W.height(x, z - e) - h)) / e; };
    World.prototype.sheer = function (x, z) { return share(this, x, z) > .3 && steepAt(this, x, z) > .75; };
    // Glaciers: now and then, beside the way, a valley of ice rising from the water up into the mountains, ending in a short ice cliff.
    // Each is fixed to a point of the way as it is laid. The ground in the valley becomes the ice; at the water it ends in an ice cliff, outside the channel.
    const glaciers = [], ICE = [.25, .95, 1]; window.GLACIERS = glaciers;
    const inIce = (G, x, z) => { const dx = x - G.x, dz = z - G.z; if (Math.abs(dx) > 380 || Math.abs(dz) > 380) return null; const along = dx * G.ox + dz * G.oz, across = dx * G.tx + dz * G.tz; return along < G.cw - 4 || along > 350 || Math.abs(across) > G.w + 36 ? null : [along, across]; };
    const iceTop = (G, along, across) => SEA + 13 + Math.max(0, along - G.cw) * .42 + 5 * Math.max(0, 1 - (across / G.w) ** 2);
    const glaciate = (W, x, z, h) => { for (const G of glaciers) { if (G.W !== W) continue; const q = inIce(G, x, z); if (!q) continue; const [along, across] = q, k = Math.max(smooth(G.w, G.w + 36, Math.abs(across)), smooth(270, 350, along), smooth(G.cw, G.cw - 4, along)); h = mix(iceTop(G, along, across), h, k); } return h; };
    const shape = World.prototype.shape; World.prototype.shape = function (x, z) { const h = cut(this, x, z, shape.call(this, x, z)); return glaciers.length ? glaciate(this, x, z, h) : h; };
    World.prototype.fjordWidth = function (x, z) { return width(this, x, z); };
    World.prototype.fjordFrom = fromWay; World.prototype.fjordWall = function (x, z) { return wall(this, x, z); };
    // As the way is laid, the ground along it is worked out again: whatever was asked of it before the water was let in is forgotten.
    const R = 215, forget = (W, x, z) => { for (let i = Math.floor((x - R) / CELL); i <= (x + R) / CELL + 1; i++) for (let j = Math.floor((z - R) / CELL); j <= (z + R) / CELL + 1; j++) W.nodes.delete(i * 67108864 + j); };
    const lay = layWay; layWay = function () {
        const W = flight.world, n0 = way.first + way.points.length; lay(); if (!W) return;
        for (let n = Math.max(way.first, n0 - 1); n < way.first + way.points.length; n++) { const p = way.points[n - way.first]; if (share(W, p[0], p[1]) > .005) forget(W, p[0], p[1]);
            if (n % 25 === 0 && n >= n0 && hash(n, 3, W.seed + 91) < .035 && share(W, p[0], p[1]) > .95 && !glaciers.some(G => Math.hypot(G.x - p[0], G.z - p[1]) < 900) && !(stage.titan && Math.hypot(stage.titan.x - p[0], stage.titan.z - p[1]) < 400)) {
                const side = hash(n, 4, W.seed + 92) < .5 ? -1 : 1, [ax, az] = ahead(p[2]), G = { x: p[0], z: p[1], ox: -az * side, oz: ax * side, tx: ax, tz: az, w: 24 + hash(n, 5, W.seed + 93) * 12, cw: width(W, p[0], p[1]) + 2, n, W }; if (glaciers.length && glaciers[0].W !== W) glaciers.length = 0;
                if ([...W.landmarks.values()].some(L => L && L.fjord && Math.hypot(L.x - (G.x + G.ox * 120), L.z - (G.z + G.oz * 120)) < 260)) continue;      // not over a village
                glaciers.push(G); if (glaciers.length > 10) glaciers.shift(); const R = 400; for (let i = Math.floor((G.x - R) / CELL); i <= (G.x + R) / CELL + 1; i++) for (let j = Math.floor((G.z - R) / CELL); j <= (G.z + R) / CELL + 1; j++) W.nodes.delete(i * 67108864 + j); (W.dirty ||= []).push([G.x - R, G.z - R, G.x + R, G.z + R]);
                for (let i = Math.floor((G.x - R) / PATCH); i <= (G.x + R) / PATCH; i++) for (let j = Math.floor((G.z - R) / PATCH); j <= (G.z + R) / PATCH; j++) W.patches.delete(i + ',' + j); } }
        for (const L of W.landmarks.values()) if (L && L.fjord && !L.built) { const P = way.points[way.points.length - 1], ahead = Math.hypot(P[0] - L.x, P[1] - L.z); if (ahead > 320 && fromWay(L.x, L.z) + 200 < ahead) { L.built = true; build(W, L); } }      // once the way has gone on past it
    };
    // The colours: grass low down, bare rock up the cliffs and the steep places, snow on the tops.
    const paint = World.prototype.paint; World.prototype.paint = function (x, z, h, out, cell) {
        const r = paint.call(this, x, z, h, out, cell); if (out[3] < .1 || out[3] > .4 || share(this, x, z) < .3) return r;
        const s = this.seed, up = h - SEA, e = 6, steep = Math.abs(this.height(x + e, z) - this.height(x - e, z)) + Math.abs(this.height(x, z + e) - this.height(x, z - e));
        let c = up > 118 + 16 * noise(x / 140, z / 140, s + 47) ? SNOW : up > 98 + 14 * noise(x / 90, z / 90, s + 48) || steep > 22 ? ROCK : GRASS;
        for (const G of glaciers) { const q = G.W === this && inIce(G, x, z); if (q && q[0] > G.cw - 4 && q[0] < 330 && Math.abs(q[1]) < G.w + 6 && Math.abs(h - iceTop(G, q[0], q[1])) < 2.5) c = ICE; }
        for (let i = 0; i < 3; i++) out[i] = c[i] * .88; out[3] = .45; return r;
    };

    // ---------- The coves ----------
    // A village, or a stave church, in a cove: flat ground by the water where a valley comes down. Its things are put down
    // only once the way past it is laid, so the houses stand on the shore and the boathouses at the water's edge.
    Object.assign(LANDMARK, { fjordVillage: [1, 46, 70, 'w'], staveCove: [1, 34, 60, 'b'], vikingCove: [1, 42, 66, 'y'] });
    Object.assign(VILLAGES, { fjordVillage: L => { L.fjord = 'village'; return []; }, staveCove: L => { L.fjord = 'stave'; return []; }, vikingCove: L => { L.fjord = 'viking'; return []; } });
    const landmark = World.prototype.landmark; World.prototype.landmark = function (i, j) {
        const key = i + ',' + j; if (this.landmarks.has(key)) return this.landmarks.get(key); const L = landmark.call(this, i, j); if (L && L.fjord) L.y = SEA + 1.2; return L; };
    const HOUSE = [[.95, .15, .1], [.95, .15, .1], [1, 1, 1], [1, .85, .2], [.9, .35, .12]];
    function build(W, L) {
        const r = randomFrom(hash(Math.round(L.x), Math.round(L.z), W.seed + 77) * 1e9), out = [], near = (x, z, gap) => out.some(q => Math.hypot(q.x - x, q.z - z) < gap);
        const nearest = (x, z) => { let best = null, d = 1e12; for (const p of way.points) { const e = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (e < d) { d = e; best = p; } } return best; };
        const facing = (x, z) => { const p = nearest(x, z); return Math.atan2(p[0] - x, -(p[1] - z)); };
        const spots = []; for (let k = 0; k < 500; k++) { const a = r() * TAU, d = Math.sqrt(r()) * L.flat * .95, x = L.x + Math.cos(a) * d, z = L.z + Math.sin(a) * d, dp = fromWay(x, z), w = width(W, x, z); spots.push({ x, z, dp, w, dl: d }); }
        const shore = spots.filter(q => q.dp > q.w + 2.5 && q.dp < q.w + 5.5), land = spots.filter(q => q.dp > q.w + 10 && Math.abs(W.height(q.x, q.z) - L.y) < 1.2);
        if (L.fjord === 'village') {
            const church = land.sort((a, b) => b.dp - a.dp)[0]; if (church) out.push({ m: 'fjordChurch', x: church.x, z: church.z, y: L.y - .25, yaw: facing(church.x, church.z), s: 1.3, ink: INK.w });
            for (const q of shore) { if (out.filter(o => o.m === 'boathouse').length >= 4) break; if (near(q.x, q.z, 8)) continue; out.push({ m: 'boathouse', x: q.x, z: q.z, y: SEA + 1.2, yaw: facing(q.x, q.z) + (r() - .5) * .2, s: 1.2, ink: [.95, .15, .1] }); }
            const j = shore.find(q => !near(q.x, q.z, 9)); if (j) out.push({ m: 'jetty', x: j.x, z: j.z, y: SEA + .2, yaw: facing(j.x, j.z), s: 1.2, ink: [.62, .4, .22] });
            for (const q of land.sort(() => r() - .5)) { if (out.length > 17) break; if (near(q.x, q.z, 10)) continue; out.push({ m: 'fjordHouse' + Math.floor(r() * 3), x: q.x, z: q.z, y: L.y - .25, yaw: facing(q.x, q.z) + (r() - .5) * .5, s: 1.2, ink: HOUSE[Math.floor(r() * HOUSE.length)] }); }
        } else if (L.fjord === 'viking') {
            const uphill = (x, z) => { const gx = W.height(x + 3, z) - W.height(x - 3, z), gz = W.height(x, z + 3) - W.height(x, z - 3); return Math.atan2(gx, -gz); };
            for (const q of shore.sort((a, b) => a.dl - b.dl)) { if (out.filter(o => o.m === 'longshipMoored').length >= 3) break; if (near(q.x, q.z, 9.5)) continue; out.push({ m: 'longshipMoored', x: q.x, z: q.z, y: SEA - .1, yaw: uphill(q.x, q.z) + (r() - .5) * .1, s: 1, ink: [.62, .4, .22] }); }      // longships drawn up, bows on the shingle
            for (const q of land.filter(q => q.dp > q.w + 14).sort((a, b) => a.dl - b.dl)) { if (out.filter(o => o.m === 'longhouse').length >= 2) break; if (near(q.x, q.z, 15) || out.some(o => o.m === 'longhouse' && Math.hypot(o.x - q.x, o.z - q.z) < 28)) continue; out.push({ m: 'longhouse', x: q.x, z: q.z, y: L.y - .25, yaw: facing(q.x, q.z) + Math.PI / 2 + (r() - .5) * .3, s: 1.3, ink: [.62, .4, .22] }); }      // the halls, lying along the shore
            for (const q of land.sort(() => r() - .5)) { if (out.filter(o => o.m === 'fishRack').length >= 3) break; if (near(q.x, q.z, 9)) continue; out.push({ m: 'fishRack', x: q.x, z: q.z, y: L.y - .2, yaw: facing(q.x, q.z) + Math.PI / 2, s: 1.1, ink: [.62, .4, .22] }); }
            for (const q of land.sort(() => r() - .5)) { if (out.filter(o => o.m === 'runeStone').length >= 3) break; if (near(q.x, q.z, 6)) continue; out.push({ m: 'runeStone', x: q.x, z: q.z, y: W.height(q.x, q.z) - .3, yaw: facing(q.x, q.z), s: .5 + r() * .2, ink: ROCK }); }
            for (const q of land.filter(q => W.height(q.x, q.z) > SEA + .5).sort((a, b) => W.height(a.x, a.z) - W.height(b.x, b.z))) { if (near(q.x, q.z, 9)) continue; const yaw = facing(q.x, q.z), [fx, fz] = ahead(yaw), h = W.height(q.x, q.z), m = clamp((W.height(q.x - fx * 6, q.z - fz * 6) - h) / 6, 0, 1);      // a slab of carved rock by the water, tipped to the slope
                out.push({ m: 'carvingSlab', x: q.x, z: q.z, y: h - .45, yaw, tip: -(Math.atan(m) - .217), s: 1, ink: [.6, .62, .68] }); break; }
        } else {
            const c = land.filter(q => q.dp > q.w + 12 && q.dp < q.w + 24).sort((a, b) => a.dl - b.dl)[0] || land.sort((a, b) => a.dp - b.dp)[0]; if (c) {      // near the front of the cove, where it can be seen from the water
             out.push({ m: 'staveChurch', x: c.x, z: c.z, y: L.y - .25, yaw: facing(c.x, c.z), s: 1.5, ink: [.62, .4, .22] });
                for (let i = 0; i < 7; i++) { const a = facing(c.x, c.z) + Math.PI + (i - 3) * .28, d = 13 + r() * 4, x = c.x + Math.sin(a) * d, z = c.z - Math.cos(a) * d; const h = W.height(x, z); if (fromWay(x, z) > width(W, x, z) + 4 && Math.abs(h - L.y) < 1.5) out.push({ m: 'runeStone', x, z, y: h - .3, yaw: a, s: .45 + r() * .2, ink: ROCK }); } }
            const j = shore[0]; if (j) out.push({ m: 'jetty', x: j.x, z: j.z, y: SEA + .2, yaw: facing(j.x, j.z), s: 1.1, ink: [.62, .4, .22] });
        }
        for (let k = 0; k < 40 && out.length < 34; k++) { const a = r() * TAU, d = L.flat * (1 + r() * .7), x = L.x + Math.cos(a) * d, z = L.z + Math.sin(a) * d, h = W.height(x, z); if (h > L.y + 3 && h < L.y + 40 && fromWay(x, z) > width(W, x, z) + 12 && !W.sheer(x, z) && !near(x, z, 5)) out.push({ m: PINES[Math.floor(r() * 3)][0], x, z, y: h - .4, yaw: r() * TAU, s: 1.6 + r(), ink: INK.g }); }      // pines on the slopes behind
        L.items = out;
    }

    // ---------- The way through ----------
    // Pines standing along the slopes above the cliffs on either side.
    PASSAGES.pineRidge = { m: ['pineTall', 'pineBroad', 'pineYoung', 'pineTall'], size: [2.2, 1], rows: [92, 112, 136], gap: 10, ink: 'g', uneven: true };
    THROUGH.fjord = ['pineRidge']; THROUGH.sound = ['pineRidge']; COUNTRY.fjord.through = THROUGH.fjord; COUNTRY.sound.through = THROUGH.sound;
    LANDS.fjord = 'cliffFarm reindeerSwim reindeerSwim gannets gannets portaledges ghostShip rockArch rockArch veilFalls veilFalls veilFalls veilFalls veilFalls veilFalls coastShip longships longships kayaks fjordBridge cliffTop cliffTop eagles eagles goats goats cliffFarm cableCar fjordBergs orcas puffins puffins fjordSeals fishFarm skerryLight calving maelstrom baseJump baseJump rockfall rockfall mooseSwim mooseSwim bubbleNet seaplane krakenShip tallShip funeralShip ferry hydro avalanche submarine wing dory shoreReindeer cruiseShip sauna iceClimb heliRescue cliffFace midsummer cliffRail fossegrim thorRide nokk frostGiant skaters skaters paragliders valkyries';
    LANDS.sound = 'cliffFarm reindeerSwim reindeerSwim portaledges ghostShip rockArch rockArch veilFalls veilFalls veilFalls veilFalls coastShip coastShip longships kayaks kayaks fjordBridge cliffTop eagles goats cliffFarm cableCar fjordBergs orcas puffins puffins fjordSeals fjordSeals fishFarm fishFarm skerryLight skerryLight calving trawlers trawlers maelstrom baseJump rockfall mooseSwim bubbleNet bubbleNet seaplane seaplane krakenShip tallShip tallShip funeralShip ferry ferry hydro submarine boats wing dory shoreReindeer cruiseShip cruiseShip sauna heliRescue cliffFace midsummer cliffRail fossegrim thorRide nokk frostGiant frostGiant paragliders worldSerpent valkyries';
    TITANS.fjord = ['stoneTroll', 3, 82, 74, true]; TITANS.sound = ['stoneTroll', 3, 82, 74, true];
    // A whale breaching in the fjord: the open sea's whale (its model named in fjord.js, before the drawing packs them), kept close to the way, where the water is.
    GIANTS.fjordWhale = Object.assign({}, GIANTS.whale, { off: [10, 20] });

    // ---------- Things going on ----------
    // Out from a spot, across the way, find the foot of the fjord's side and its top, and the slope between, sampled; and the first drop of it on its own.
    const across = (W, x, z, dx, dz) => { let foot = null, top = null; const prof = [];
        for (let d = 0; d < 230; d += 1.5) { const px = x + dx * d, pz = z + dz * d, h = W.height(px, pz); if (foot === null && h > SEA + .5) foot = d; if (foot !== null) { prof.push([px, Math.max(h, SEA), pz]); if (h > SEA + 30 && fromWay(px, pz) > wall(W, px, pz).end) { top = d; break; } } }
        let a = 0; while (a < prof.length - 1 && prof[a + 1][1] - prof[a][1] < 1.8) a++; let b = a; while (b < prof.length - 1 && prof[b + 1][1] - prof[b][1] > 1) b++;
        return { foot, top, prof, face: prof.slice(a, b + 1) }; };      // prof runs from the foot up to the top
    // A waterfall: a veil of water down the cliff face from the top, streaks running down it, spray where it meets the fjord.
    // Now and then a row of them, four to six narrow falls side by side down the same wall.
    QUIET.veilFalls = { off: [18, 30], r: 3, tall: 2, sight: 900, wet: true, blind: true, again: 22,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), out = Math.sign(p.off) || 1, dx = -az * out, dz = ax * out, many = rand() < .3 ? 4 + Math.floor(rand() * 3) : 1; p.items = []; p.falls = []; if (nearIce(W, p)) return false;
            for (let j = 0; j < many; j++) { const o = (j - (many - 1) / 2) * 13, { foot, top, prof } = across(W, p.x + ax * o, p.z + az * o, dx, dz); if (foot === null || top === null || prof.length < 4) continue;
                const wide = many > 1 ? 1.6 + rand() * 1.8 : 4 + rand() * 7; const path = prof.map(q => [q[0], q[1], q[2]]).reverse(), len = [0]; for (let i = 1; i < path.length; i++) len.push(len[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2]));
                p.falls.push({ prof, path, len, foot: prof[0], wide, strands: many > 1 ? 3 : 4 + Math.floor(wide / 1.3), phase: rand(), speed: 1.4 + rand() * .5 }); }
            if (!p.falls.length) { p.dead = true; return; } const F = p.falls[0]; Object.assign(p, { dx, dz, ax, az, foot: F.foot, top: F.prof[F.prof.length - 1][1] });
            p.fish = p.falls.some(F => F.foot[1] < SEA + 1.5) ? Array.from({ length: 3 }, () => ({ m: 'leapSalmon', x: F.foot[0], y: SEA - 3, z: F.foot[2], s: 1.2, yaw: Math.atan2(dx, -dz), ink: [1, .3, .22], step: 0, show: false, t: -1, wait: 1 + rand() * 5 })) : []; p.items.push(...p.fish); p.drops = []; },      // salmon leaping at the foot of the falls
        tick(p, k, dt) { if (p.dead) return; const T = flight.time, ink = [.3, .92, 1];
            for (const F of p.falls) { const P = F.path, N = F.len, n = P.length, at = (u, side) => { const e = u * N[n - 1]; let lo = 1, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (N[m] < e) lo = m + 1; else hi = m; } const t = (e - N[lo - 1]) / (N[lo] - N[lo - 1] || 1), a = P[lo - 1], b = P[lo]; return [mix(a[0], b[0], t) - p.dx * .9 + p.ax * side, mix(a[1], b[1], t) + .4, mix(a[2], b[2], t) - p.dz * .9 + p.az * side]; };
                // However far off it is, no two threads of it may come closer together than you could tell apart: the further, the fewer.
                const off = Math.hypot(F.foot[0] - flight.x, F.foot[2] - flight.z), strands = clamp(Math.floor(F.wide / (off * .011 + .5)) + 1, 2, F.strands);
                for (let j = 0; j < strands; j++) { const side = (j / (strands - 1) - .5) * F.wide; let last = null;
                    for (let i = 0; i <= 26; i++) { const u = i / 26, q = at(u, side * (1 + u * .35)); if (last) { const run = ((u * 3 - T * F.speed + j * .37 + F.phase) % 1 + 1) % 1; if (run < .6 || run > .62 && run < .95) loose.line(last, q, ink, k * (.8 + .5 * (1 - u)), 1.8); } last = q; } }
                const f = F.foot, cx = f[0] - p.dx * 2, cz = f[2] - p.dz * 2, rings = p.falls.length > 1 ? 2 : 3;
                for (let i = 0; i < rings; i++) { const a0 = (T * .5 + i / rings + F.phase) % 1, rr = 2 + a0 * F.wide * 1.4; for (let s = 0; s < 12; s++) { const a = s / 12 * Math.PI, b = (s + 1) / 12 * Math.PI; loose.line([cx + (p.ax * Math.cos(a) - p.dx * Math.sin(a)) * rr, SEA + .15, cz + (p.az * Math.cos(a) - p.dz * Math.sin(a)) * rr], [cx + (p.ax * Math.cos(b) - p.dx * Math.sin(b)) * rr, SEA + .15, cz + (p.az * Math.cos(b) - p.dz * Math.sin(b)) * rr], INK.w, k * (1 - a0) * .8, 1.1); } }
                const t0 = at(0, 0); loose.line([t0[0] - p.ax * F.wide * .5, t0[1] + .2, t0[2] - p.az * F.wide * .5], [t0[0] + p.ax * F.wide * .5, t0[1] + .2, t0[2] + p.az * F.wide * .5], ink, k, 1.4); }
            const splash = (x, z) => { for (let j = 0; j < 7; j++) p.drops.push({ x, y: SEA, z, vx: (rand() - .5) * 2, vy: 2 + rand() * 2, vz: (rand() - .5) * 2 }); };
            for (const q of p.fish) { if (q.t < 0) { q.show = false; if ((q.wait -= dt) > 0) continue; const F = p.falls[Math.floor(rand() * p.falls.length)], f = F.foot; if (f[1] > SEA + 1.5) { q.wait = 2; continue; } const side = (rand() - .5) * F.wide, back = 4.5 + rand() * 3;
                    q.S = [f[0] - p.dx * back + p.ax * side, f[2] - p.dz * back + p.az * side]; q.E = [f[0] - p.dx * 1.6 + p.ax * side * .8, f[2] - p.dz * 1.6 + p.az * side * .8]; q.t = 0; q.dur = .9 + rand() * .35; q.h = 2 + rand() * 1.6; splash(...q.S); }
                q.t += dt / q.dur; const u = Math.min(1, q.t); Object.assign(q, { x: mix(q.S[0], q.E[0], u), z: mix(q.S[1], q.E[1], u), y: SEA - .3 + 4 * q.h * u * (1 - u), show: true });
                if (q.t >= 1) { splash(...q.E); q.t = -1; q.wait = 1.5 + rand() * 4.5; q.show = false; } }      // leaping at the falls, and gone again
            for (const d of p.drops) { d.vy -= 12 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; loose.line([d.x, d.y, d.z], [d.x - d.vx * .04, d.y - d.vy * .04, d.z - d.vz * .04], INK.w, k * .8, 1.2); }
            p.drops = p.drops.filter(d => d.y > SEA); } };
    const onIce = (W, x, z) => glaciers.some(G => { if (G.W !== W) return false; const q = inIce(G, x, z); return q && q[0] > G.cw - 8 && q[0] < 335 && Math.abs(q[1]) < G.w + 12; });
    const patch = World.prototype.patch; World.prototype.patch = function (i, j) { const had = this.patches.has(i + ',' + j), list = patch.call(this, i, j); if (!had && glaciers.length) for (let n = list.length - 1; n >= 0; n--) if (onIce(this, list[n].x, list[n].z)) list.splice(n, 1); return list; };
    // Pines on the benches and the scree, in clumps; none on the faces, whatever put them there.
    { const before = World.prototype.patch; World.prototype.patch = function (i, j) { const had = this.patches.has(i + ',' + j), list = before.call(this, i, j); if (had) return list; const r = randomFrom(hash(i, j, this.seed + 517) * 4e9), S = PATCH, kinds = ['pineYoung', 'pineBroad', 'pineTall', 'pineLeaning', 'pineYoung'];
        if (share(this, (i + .5) * S, (j + .5) * S) < .02) return list; for (let n = list.length - 1; n >= 0; n--) if (/^(pine|rock)/.test(list[n].m) && this.sheer(list[n].x, list[n].z)) list.splice(n, 1);
        for (let n = 0; n < 70; n++) { const x = (i + r()) * S, z = (j + r()) * S, pick = kinds[Math.floor(r() * kinds.length)], s = 1 + r() * .9, [a, b, t] = this.country(x, z), K = t < .5 ? a : b; if (!K.fjord) continue; const h = this.height(x, z); if (h < SEA + 2 || h > SEA + 104 || noise(x / 40, z / 40, this.seed + 77) < -.05) continue;
            if (fromWay(x, z) > wall(this, x, z).end || steepAt(this, x, z) > .62) continue;
            const Lm = this.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL)); if (Lm && Math.hypot(x - Lm.x, z - Lm.z) < Lm.flat) continue; const M = MODELS[pick]; if (onIce(this, x, z)) continue; list.push({ m: pick, x, z, y: h - M.low * s - .3, yaw: r() * TAU, s, ink: INK.g, big: M.wide * s * .5, step: 0 }); }
        return list; }; }
    const nearIce = (W, p) => glaciers.some(G => G.W === W && Math.hypot(G.x - p.x, G.z - p.z) < 220);
    // Bands across the ice, bowed down towards the water, as the glacier flows; drawn on the ice as we come near.
    FRAME.push((dt, light) => { const f = flight; for (const G of glaciers) { if (G.W !== f.world) continue; const d = Math.hypot(G.x - f.x, G.z - f.z); if (d > 1300) continue; const k = light * smooth(1300, 900, d);
        for (let i = 0; i < 7; i++) { let last = null; for (let j = 0; j <= 14; j++) { const across = (j / 14 * 2 - 1) * G.w * .8, along = G.cw + 22 + i * 34 - 16 * (1 - (across / G.w) ** 2), x = G.x + G.ox * along + G.tx * across, z = G.z + G.oz * along + G.tz * across, q = [x, f.world.height(x, z) + 1.2, z]; if (last) loose.line(last, q, INK.w, k * (1 - i / 9), 1.6); last = q; } } } });
    // Ice calved from the glacier front, floating in the fjord before it.
    // A glacier calving: every so often a chunk breaks from the ice cliff, topples into the fjord with a splash and spray, bobs a while and melts away.
    QUIET.calving = { off: [10, 24], r: 4, tall: 4, sight: 900, wet: true, blind: true, again: 200,
        make(p) { const W = flight.world, G = glaciers.find(G => G.W === W && Math.hypot(G.x - p.x, G.z - p.z) < 240); p.items = []; if (!G) return false;
            Object.assign(p, { G, next: 1.5 + rand() * 3, splash: [], x: G.x, z: G.z, to: Math.max(p.s, G.n * STEP + 70) });      // kept until the glacier is passed, not just the spot it was found from
            p.items = [0, 1, 2].map(() => ({ m: 'iceberg' + Math.floor(rand() * 6), x: G.x, z: G.z, y: -999, s: 1, yaw: 0, ink: ICE, step: 0, tip: 0, st: 'wait' })); },
        tick(p, k, dt) { const G = p.G, at = (a, c) => [G.x + G.ox * a + G.tx * c, G.z + G.oz * a + G.tz * c]; p.next -= dt;
            if (p.next < 0) { const c = p.items.find(q => q.st === 'wait'); if (c) { const across = (rand() - .5) * G.w * 1.3; Object.assign(c, { st: 'fall', t: 0, across, along: G.cw + .5, y0: iceTop(G, G.cw, across) - 1.2, s: 2.2 + rand() * 1.2, yaw: rand() * TAU, spin: (rand() < .5 ? -1 : 1) * (.9 + rand() * .5), fade: 1 }); } p.next = 6 + rand() * 9; }
            for (const c of p.items) { if (c.st === 'wait') { c.y = -999; continue; } c.t += dt;
                if (c.st === 'fall') { const y = c.y0 - 11 * c.t * c.t, a = c.along - 3 * c.t; [c.x, c.z] = at(a, c.across); c.y = Math.max(y, SEA - .4); c.tip = Math.min(1.4, c.t * 1.6) * c.spin;
                    if (y <= SEA - .4) { c.st = 'float'; c.t = 0; c.along = a; p.splash.push({ x: c.x, z: c.z, t: 0, s: c.s, spray: Array.from({ length: 16 }, () => { const g = rand() * TAU, o = 3 + rand() * 4; return [Math.cos(g), Math.sin(g), o, 9 + rand() * 7]; }) }); } }
                else { [c.x, c.z] = at(c.along - c.t * .3, c.across); c.y = SEA - .4 + Math.sin(c.t * 1.4) * .18; c.tip = c.spin * (1.4 - 1.1 * smooth(0, 2.5, c.t)) + Math.sin(c.t * 1.1) * .05; c.fade = 1 - smooth(22, 30, c.t); if (c.t > 30) c.st = 'wait'; } }
            for (let n = p.splash.length - 1; n >= 0; n--) { const S = p.splash[n]; S.t += dt; if (S.t > 3) { p.splash.splice(n, 1); continue; } const y = SEA + .1, f = 1 - S.t / 3;
                for (const [r0, v] of [[2.3, 3.2], [2.1, 1.9]]) { const r = (r0 + S.t * v) * S.s;      // rings from the chunk's rim outward
                    let prev = null; for (let i = 0; i <= 18; i++) { const g = i / 18 * TAU, q = [S.x + Math.cos(g) * r, y, S.z + Math.sin(g) * r]; if (prev) loose.line(prev, q, [.75, .95, 1], k * f * .8, 1.2); prev = q; } }
                if (S.t < 2) for (const [cx, cz, o, vy] of S.spray) { const R0 = 2.1 * S.s, pos = t => [S.x + cx * (R0 + o * t), y + vy * t - 9 * t * t, S.z + cz * (R0 + o * t)], a = pos(S.t), b = pos(S.t + .1); if (a[1] > y && b[1] > y) loose.line(a, b, [.9, 1, 1], k * (1 - S.t / 2), 2.2); } } } };      // spray thrown up all round it
    QUIET.fjordBergs = { off: [10, 24], r: 4, tall: 4, sight: 900, wet: true, blind: true, again: 30,
        make(p) { const W = flight.world, G = glaciers.find(G => G.W === W && Math.hypot(G.x - p.x, G.z - p.z) < 240); p.items = []; if (!G) return false; const n = 3 + Math.floor(rand() * 4);
            for (let i = 0; i < n * 3 && p.items.length < n; i++) { const along = G.cw - 9 - rand() * 22, across = (rand() - .5) * G.w * 2.4, x = G.x + G.ox * along + G.tx * across, z = G.z + G.oz * along + G.tz * across; if (Math.abs(along) < 10 || W.height(x, z) > SEA - 1.5 || p.items.some(q => Math.hypot(q.x - x, q.z - z) < 7)) continue;
                p.items.push({ m: 'iceberg' + Math.floor(rand() * 6), x, z, y: SEA - .4, s: 1.6 + rand() * 2.2, yaw: rand() * TAU, ink: ICE, step: 0, b: rand() * TAU }); } if (!p.items.length) return false; p.x = G.x; p.z = G.z; p.to = Math.max(p.s, G.n * STEP + 70); },
        tick(p, k, dt) { for (const q of p.items) q.y = SEA - .4 + Math.sin(flight.time * .5 + q.b) * .15; } };
    // High on the cliff top, something standing out over the drop: a square pulpit of rock, or a thin tongue jutting straight out, with someone standing on it.
    QUIET.cliffTop = { off: [20, 30], r: 3, tall: 2, sight: 1300, wet: true, blind: true, again: 240,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), out = Math.sign(p.off) || 1, dx = -az * out, dz = ax * out, { top, prof } = across(W, p.x, p.z, dx, dz); p.items = []; if (nearIce(W, p)) return false;
            if (top === null || prof.length < 4) return false; let T = null; for (let i = prof.length - 1; i >= 0 && !T; i--) { const q = prof[i]; if (q[1] > SEA + 60 && q[1] - W.height(q[0] - dx * 8, q[2] - dz * 8) > 22) T = q; }      // the highest point with a sheer drop just in front of it
            if (!T) return false; const q = rand(), m = q < .37 ? 'rockPulpit' : q < .72 ? 'rockTongue' : 'wedgedBoulder', back = m === 'rockTongue' ? 0 : -7;      // the pulpit stands out proud of the face
            p.items = [{ m, x: T[0] + dx * back, y: T[1] + (m === 'rockTongue' ? .6 : 1.2), z: T[2] + dz * back, s: m === 'rockTongue' ? 1.5 : 1.8, yaw: Math.atan2(-dx, dz), ink: ROCK, step: 0 }]; } };
    // Mountain goats on the very edge of the cliff top, small against the sky, grazing.
    // A farm on a shelf halfway up the cliff: a turf-roofed house and a red barn on a ledge of rock, goats grazing, a ladder down the face.
    QUIET.cliffFarm = { off: [20, 30], r: 3, tall: 2, sight: 900, wet: true, blind: true, again: 200,
        make(p) { const W = flight.world, out = Math.sign(p.off) || 1, [ax, az] = ahead(p.h), dx = -az * out, dz = ax * out, { top, prof, face } = across(W, p.x, p.z, dx, dz); p.items = []; if (nearIce(W, p) || top === null) return false;
            const lip = face[face.length - 1]; if (lip && lip[1] > SEA + 18 && lip[1] < SEA + 64) { let deep = 0; while (deep < 40 && W.height(lip[0] + dx * (deep + 1.5), lip[2] + dz * (deep + 1.5)) - W.height(lip[0] + dx * deep, lip[2] + dz * deep) < 1.1) deep += 1.5;
                const spots = [[7, -5], [7.5, 6], [3.5, 0], [3.5, 10]].map(([b, a]) => [lip[0] + dx * b + ax * a, lip[2] + dz * b + az * a]), base = ([x, z], r) => Math.min(...[[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => W.height(x + a, z + b)));      // the bench is wide enough: the farm stands on it
                if (deep >= 12 && spots.every(([x, z]) => steepAt(W, x, z, 3) < .75)) { const yaw = Math.atan2(-dx, dz), it = (m, i, r, s, turn, ink, more) => ({ m, x: spots[i][0], z: spots[i][1], y: base(spots[i], r) - .1, s, yaw: yaw + turn, ink, step: rand(), ...more });
                    p.items = [it('fjordHouse2', 0, 3, 1.25, .1, [.95, .15, .1], { step: 0 }), it('fjordHouse1', 1, 2, .95, -.15, [1, 1, 1], { step: 0 }), it('goat', 2, .5, 2.2, 1, [1, 1, 1], { speed: .12 }), it('goat', 3, .5, 2.2, -2, [1, 1, 1], { speed: .09 })]; Object.assign(p, { x: lip[0] + dx * 7, z: lip[2] + dz * 7, r: 13, tall: 12 }); Object.assign(p, { x0: p.x, z0: p.z, r0: p.r }); return; } }
            const Y = SEA + 26 + rand() * 12, i = prof.findIndex(q => q[1] >= Y); if (i < 1 || prof[prof.length - 1][1] < Y + 14) return false; const F = prof[i];
            for (const b of [6, 12]) if (W.height(F[0] + dx * b, F[2] + dz * b) < Y + 3) return false;      // there must be cliff behind it, not a slope it would sit on
            const L = { m: 'cliffLedge', x: F[0] - dx * 1.5, z: F[2] - dz * 1.5, y: Y, s: 1.3, yaw: Math.atan2(-dx, dz), ink: ROCK, step: 0 }, at = (lx, lz) => onModel(L, lx, .3, lz);
            const h = at(-3.5, -2.6), b = at(4.2, -1.8), g1 = at(.8, -5.4), g2 = at(6.6, -5.2);
            p.items = [L, { m: 'fjordHouse2', x: h[0], y: h[1] - .1, z: h[2], s: 1.1, yaw: L.yaw + .1, ink: [.95, .15, .1] }, { m: 'fjordHouse1', x: b[0], y: b[1] - .1, z: b[2], s: .75, yaw: L.yaw + .05, ink: [1, 1, 1] },
                { m: 'goat', x: g1[0], y: g1[1], z: g1[2], s: 2.2, yaw: L.yaw + 1, ink: [1, 1, 1], step: rand(), speed: .12 }, { m: 'goat', x: g2[0], y: g2[1], z: g2[2], s: 2.2, yaw: L.yaw - 2, ink: [1, 1, 1], step: rand(), speed: .09 }]; },
        tick(p, k, dt) { for (const q of p.items) if (q.speed) q.step = (q.step + dt * q.speed) % 1; } };
    // Seals hauled out on grey rocks in the fjord, slipping into the water now and then: the seals from the coasts, on the Fjords' own rock.
    QUIET.fjordSeals = Object.assign({}, QUIET.seals, { make(p) { const r = QUIET.seals.make.call(this, p); for (const q of p.items || []) if (/^rock/.test(q.m)) q.ink = ROCK; return r; } });
    // A salmon farm in the fjord: two rows of floating pen rings out from the shore, rocking a little, a feed barge moored at the end of the rows.
    QUIET.fishFarm = { off: [24, 34], r: 10, tall: 3, sight: 520, wet: true, again: 220,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), [ax, az] = ahead(p.h), out = Math.sign(p.off) || 1, dx = -az * out, dz = ax * out, cols = 3 + Math.floor(rand() * 2), S = 1.1, gap = 18 * S; p.items = []; p.w = w;
            const wet = (x, z, r) => [0, 1, 2, 3, 4, 5, 6, 7].every(k => { const a = k / 8 * TAU; return W.height(x + Math.cos(a) * r, z + Math.sin(a) * r) < w - 1; }) && W.height(x, z) < w - 1;
            for (let row = 0; row < 2; row++) for (let c = 0; c < cols; c++) { const u = (c - (cols - 1) / 2) * gap, v = row * gap, x = p.x + ax * u + dx * v, z = p.z + az * u + dz * v; if (!wet(x, z, 8.5 * S) || fromWay(x, z) < 11 + 8 * S) continue; p.items.push({ m: 'fishPen', x, z, y: w, s: S, yaw: 0, ink: [1, .85, .15], ph: rand() * TAU }); }
            if (p.items.length < 4) return false;
            const e = (cols - 1) / 2 * gap + gap * .9, bx = p.x + ax * e + dx * gap * .5, bz = p.z + az * e + dz * gap * .5; if (wet(bx, bz, 7) && fromWay(bx, bz) > 14) p.items.push({ m: 'feedBarge', x: bx, z: bz, y: w, s: 1, yaw: Math.atan2(dx, -dz), ink: [1, 1, 1], ph: 0 }); },
        tick(p) { const T = flight.time; for (const q of p.items) q.y = p.w + Math.sin(T * .7 + q.ph) * .06; } };
    // A cable car across the fjord from cliff top to cliff top: a station at each lip, the cable slung high over the water, two red cabins passing each other, there and back.
    // Base jumpers on a cliff lip high over the fjord: one after another they leap, fall, their canopies pop open, and they spiral down to a boat waiting below.
    const CHUTES = [[1, .15, .1], [1, .85, .1], [.2, .45, 1]];
    QUIET.baseJump = { off: [0, 0], r: 0, tall: 2, sight: 1100, wet: true, blind: true, again: 220,
        make(p) { const W = flight.world, [cx, cz, h] = onWay(p.s), [ax, az] = ahead(h), out = side(), dx = -az * out, dz = ax * out; if (nearIce(W, p)) return false;
            const { foot, top, prof } = across(W, cx, cz, dx, dz); if (top === null || foot === null) return false; let T = null; for (let i = 0; i < prof.length && !T; i++) { const q = prof[i]; if (q[1] > SEA + 50 && q[1] < SEA + 85 && q[1] - W.height(q[0] - dx * 8, q[2] - dz * 8) > 24 && W.height(q[0] + dx * 6, q[2] + dz * 6) - q[1] < 5) T = q; }      // the lowest ledge over a sheer drop, low enough to be in view
            let shelf = null; if (!T) for (const q of prof) if (q[1] > SEA + 55 && q[1] < SEA + 80 && q[1] - W.height(q[0] - dx * 8, q[2] - dz * 8) > 24) { T = [q[0] - dx * 1.8, q[1] + .2, q[2] - dz * 1.8]; shelf = { m: 'rock1', x: T[0], z: T[2], y: T[1] - 1.08 * 3.2, s: 3.2, yaw: rand() * TAU, ink: ROCK }; break; }      // the cliffs mostly rise higher than that: then a shelf of rock jutting from the sheer face
            if (!T) return false;
            const d = Math.max(13, foot - 16), lx = cx + dx * d, lz = cz + dz * d; if (W.water(lx, lz) - W.height(lx, lz) < 1.5) return false;
            for (const back of [220, 150]) { const [bx, bz] = onWay(p.s - back), A = [bx, SEA + 14, bz]; for (let i = 1; i < 24; i++) { const u = i / 24, x = A[0] + (T[0] - A[0]) * u, z = A[2] + (T[2] - A[2]) * u, y = A[1] + (T[1] - 10 - A[1]) * u; if (W.height(x, z) > y) return false; } }      // the jump can be seen from back along the way, not hidden round a bend
            const n = 2 + (rand() < .5 ? 1 : 0), yaw = Math.atan2(-dx, dz); p.items = [{ m: 'boat', x: lx, z: lz, y: SEA - .1, s: 1.3, yaw: yaw + Math.PI / 2, ink: [.95, .95, 1] }]; if (shelf) p.items.push(shelf);
            p.J = Array.from({ length: n }, (_, k) => { const sd = (k - (n - 1) / 2) * (shelf ? 1.5 : 2.2), x = T[0] + az * out * sd - dx * .5, z = T[2] - ax * out * sd - dz * .5; return { st: 'stand', q: { m: 'visitor', x, z, y: shelf ? T[1] : W.height(x, z), s: 1.6, yaw: yaw + Math.PI, ink: CHUTES[k % 3] }, ink: CHUTES[k % 3], t: 0, wait: k * 1.1 }; });
            for (const j of p.J) p.items.push(j.q); Object.assign(p, { dx, dz, land: [lx, lz], top: T[1] }); },
        tick(p, k, dt) { const gap = p.s - way.at; if (!p.go && gap < 280) p.go = true; if (!p.go) return;
            for (const j of p.J) { const q = j.q; j.t += dt; if (j.st === 'stand') { if (j.t > j.wait) { Object.assign(j, { st: 'fall', t: 0, x0: q.x, y0: q.y + 1, z0: q.z, tf: Math.min(1.9, Math.sqrt(Math.max(1, (q.y - SEA - 30) / 4.4))) }); Object.assign(q, { m: 'skydiver', s: 2.2, ink: j.ink }); } continue; }
                if (j.st === 'fall') { const t = j.t, o = 5 * t; Object.assign(q, { x: j.x0 - p.dx * o, z: j.z0 - p.dz * o, y: j.y0 - 4.4 * t * t, tip: -.1, yaw: Math.atan2(-p.dx, p.dz) + Math.sin(t * 3) * .2 });
                    if (t > j.tf) Object.assign(j, { st: 'fly', t: 0, a: rand() * TAU, s: Math.sign(rand() - .5) }); continue; }
                if (j.st === 'fly') { q.m = 'paraCanopy'; q.tip = 0; q.s = 2.5 * Math.min(1, .25 + j.t * 1.1); const ly = q.y - SEA, left = Math.max(.5, ly / 4), tx = p.land[0] + Math.cos(j.a) * 4, tz = p.land[1] + Math.sin(j.a) * 4, ddx = tx - q.x, ddz = tz - q.z, dd = Math.hypot(ddx, ddz), v = Math.min(9, dd / left + 1.5);
                    const turn = Math.sin(j.t * .7) * .8 * j.s, hx = ddx / (dd || 1), hz = ddz / (dd || 1), c = Math.cos(turn), sn = Math.sin(turn), mx = hx * c - hz * sn, mz = hx * sn + hz * c;      // swinging S-turns down towards the boat
                    q.x += mx * v * dt; q.z += mz * v * dt; q.y -= 4 * dt; q.yaw = Math.atan2(mx, -mz); if (q.y < SEA + 1.8) { j.st = 'down'; j.t = 0; } continue; }
                if (j.st === 'down') { q.y = SEA + 1.8 - j.t * .8; q.fade = Math.max(0, 1 - j.t / 2.5); } } } };
    // An avalanche: high on a snowy wall ahead a slab of snow breaks away and pours down the face in streaks that spread wider as they fall, a powder cloud billowing out from it, spray sheeting across the water where it reaches the fjord.
    QUIET.avalanche = { off: [0, 0], r: 0, tall: 2, sight: 900, wet: true, blind: true, again: 300,
        make(p) { const W = flight.world, [cx, cz, h] = onWay(p.s), [ax, az] = ahead(h), out = side(), dx = -az * out, dz = ax * out; if (nearIce(W, p)) return false;
            const { foot, prof } = across(W, cx, cz, dx, dz); if (foot === null) return false; let n = 0; for (let i = 0; i < prof.length; i++) if (prof[i][1] < SEA + 95) n = i + 1; if (n < 10 || prof[n - 1][1] < SEA + 60) return false;
            const P = prof.slice(0, n), S = P[n - 1]; for (const back of [220, 140]) { const [bx, bz] = onWay(p.s - back), A = [bx, SEA + 14, bz]; for (let i = 1; i < 24; i++) { const u = i / 24, x = A[0] + (S[0] - A[0]) * u, z = A[2] + (S[2] - A[2]) * u, y = A[1] + (S[1] - 15 - A[1]) * u; if (W.height(x, z) > y) return false; } }      // in view from back along the way
            Object.assign(p, { P, dx, dz, along: [az * out, -ax * out], items: [], parts: [], cloud: [], spray: [], go: false, t0: 0 }); },
        tick(p, k, dt) { const gap = p.s - way.at, T = flight.time, P = p.P, n = P.length, snow = [.92, .97, 1]; if (!p.go && gap < 380) p.go = true; if (!p.go) return; p.t0 += dt;
            const at = (u, sd) => { const f = (1 - u) * (n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i, a = P[i], b = P[i + 1]; return [mix(a[0], b[0], t) - p.dx * 1.4 + p.along[0] * sd, mix(a[1], b[1], t) + .3, mix(a[2], b[2], t) - p.dz * 1.4 + p.along[1] * sd]; };      // u 0 at the top of the slide, 1 at the foot; sd across the face
            if (p.t0 < 6) for (let j = 0; j < 3; j++) p.parts.push([0, (rand() - .5) * 16, 2 + rand() * 2, rand()]);      // snow breaking away along the slab
            for (const q of p.parts) { q[2] = Math.min(36, q[2] + 9 * dt); q[0] += q[2] * dt / n; }
            for (const q of p.parts) { if (q[0] >= 1) { if (!q.done) { q.done = 1; const F = at(1, q[1] * 1.6); p.spray.push([F[0], F[2], 0, q[1]]); } continue; } const sd = q[1] * (1 + q[0] * 1.3), A = at(Math.max(0, q[0] - .05), sd), B = at(q[0], sd); loose.line(A, B, snow, k * (.6 + .4 * q[3]), 1.8); }      // the streaks
            const live = p.parts.filter(q => q[0] > .1 && q[0] < .95); if (live.length && rand() < dt * 2.5) { const q = live[Math.floor(rand() * live.length)], B = at(q[0], q[1] * (1 + q[0] * 1.3)); p.cloud.push([B[0] - p.dx * 2, B[1], B[2] - p.dz * 2, 0, 4 + rand() * 3]); }      // now and then a puff of powder thrown off
            p.parts = p.parts.filter(q => !q.done); if (p.parts.length > 400) p.parts.splice(0, p.parts.length - 400);
            for (const c of p.cloud) { c[3] += dt; const a = c[3] / 6, r = c[4] + a * 12, f = k * (1 - a) * .45; if (f < .02) continue; const cx = c[0] - p.dx * a * 6, cy = c[1] + a * 5, cz = c[2] - p.dz * a * 6;
                for (let o = 0; o < 2; o++) { const Q = i => { const b = i / 8 * TAU + c[4]; return o ? [cx + p.along[0] * Math.cos(b) * r, cy + Math.sin(b) * r * .8, cz + p.along[1] * Math.cos(b) * r] : [cx + Math.cos(b) * r, cy + Math.sin(b * 2) * r * .1, cz + Math.sin(b) * r]; }; for (let i = 0; i < 8; i++) loose.line(Q(i), Q(i + 1), snow, f, 1); } }      // the powder cloud, billowing out and fading
            p.cloud = p.cloud.filter(c => c[3] < 6);
            for (const w of p.spray) { w[2] += dt; const a = w[2] / 2.2; if (a > 1) continue; const d = 2 + a * 14, x = w[0] - p.dx * d, z = w[1] - p.dz * d; loose.line([x, SEA + .1, z], [x - p.dx * 1.2, SEA + .1 + Math.sin(a * Math.PI) * 3, z - p.dz * 1.2], snow, k * (1 - a) * .7, 1.2); }      // spray thrown out over the water
            p.spray = p.spray.filter(w => w[2] < 2.2); } };
    // A rockfall: boulders break from a cliff face ahead, bounce down it in puffs of dust and plunge into the fjord, rings and spray where each goes in.
    QUIET.rockfall = { off: [0, 0], r: 0, tall: 2, sight: 900, wet: true, blind: true, again: 200,
        make(p) { const W = flight.world, [cx, cz, h] = onWay(p.s), [ax, az] = ahead(h), out = side(), dx = -az * out, dz = ax * out; if (nearIce(W, p)) return false;
            const { foot, prof } = across(W, cx, cz, dx, dz); if (foot === null) return false; let S = null; for (const q of prof) if (!S && q[1] > SEA + 42 && q[1] < SEA + 80) S = q; if (!S) return false;
            for (const back of [200, 130]) { const [bx, bz] = onWay(p.s - back), A = [bx, SEA + 14, bz]; for (let i = 1; i < 24; i++) { const u = i / 24, x = A[0] + (S[0] - A[0]) * u, z = A[2] + (S[2] - A[2]) * u, y = A[1] + (S[1] - 12 - A[1]) * u; if (W.height(x, z) > y) return false; } }      // in view from back along the way
            p.items = []; p.R = Array.from({ length: 7 }, (_, k) => { const q = { m: 'rock' + Math.floor(rand() * 8), x: S[0], z: S[2], y: S[1], s: .9 + rand() * 1.6, yaw: rand() * 6, ink: ROCK, fade: 0 }; p.items.push(q); return { q, wait: k * .35 + rand() * .3, st: 'wait', sp: (rand() - .5) * 6 }; });
            Object.assign(p, { S, dx, dz, along: [az * out, -ax * out], puffs: [], rings: [] }); },
        tick(p, k, dt) { const W = flight.world, gap = p.s - way.at; if (!p.go && gap < 300) { p.go = true; p.t0 = 0; } if (!p.go) return; p.t0 += dt;
            for (const R of p.R) { const q = R.q; if (R.st === 'wait') { if (p.t0 > R.wait) { const sd = (rand() - .5) * 8; Object.assign(R, { st: 'fall', x: p.S[0] - p.dx * 1.5 + p.along[0] * sd, y: p.S[1] + rand() * 3, z: p.S[2] - p.dz * 1.5 + p.along[1] * sd, vy: 0, vo: 2 + rand() * 3 }); q.fade = 1; } continue; }
                if (R.st === 'fall') { R.vy -= 22 * dt; R.x -= p.dx * R.vo * dt; R.z -= p.dz * R.vo * dt; R.y += R.vy * dt; const g = W.height(R.x, R.z), r = q.s * .9;
                    if (g > SEA && R.y < g + r) { R.y = g + r; R.vy = Math.abs(R.vy) * .45 + 2; R.vo = Math.min(7, R.vo + 1.5); p.puffs.push([R.x, R.y, R.z, 0]); }      // bounce, kicking out from the face, a puff of dust
                    if (R.y < SEA + r * .4 && g < SEA) { R.st = 'sunk'; R.t = 0; p.rings.push([R.x, R.z, 0, Math.min(1.5, q.s), Array.from({ length: 12 }, () => [rand() * TAU, 3 + rand() * 5, 6 + rand() * 7])]); }      // into the water
                    Object.assign(q, { x: R.x, y: R.y, z: R.z, yaw: q.yaw + R.sp * dt, tip: (q.tip || 0) + R.sp * .7 * dt }); continue; }
                if (R.st === 'sunk') { R.t += dt; q.y = SEA + q.s * .4 - R.t * 3; q.fade = Math.max(0, 1 - R.t * 1.5); } }
            for (let n = p.puffs.length - 1; n >= 0; n--) { const P = p.puffs[n]; P[3] += dt; if (P[3] > 1.4) { p.puffs.splice(n, 1); continue; } const u = P[3] / 1.4, rr = 1.2 + u * 5;
                for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + P[0], c = Math.cos(a), sn = Math.sin(a), A = [P[0] + c * rr, P[1] + u * 2 + sn * rr * .5, P[2] + sn * rr * .6]; loose.line(A, [A[0] + c * .9, A[1] + .5, A[2] + sn * .9], [.8, .8, .85], k * (1 - u), 1.8); } }
            for (let n = p.rings.length - 1; n >= 0; n--) { const G = p.rings[n]; G[2] += dt; const t = G[2]; if (t > 3) { p.rings.splice(n, 1); continue; }
                for (const [r0, v] of [[1.2, 3.4], [1, 2]]) { const r = (r0 + t * v) * G[3]; let pr = null; for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, P = [G[0] + Math.cos(a) * r, SEA + .15, G[1] + Math.sin(a) * r]; if (pr) loose.line(pr, P, [.75, .95, 1], k * (1 - t / 3) * .9, 1.4); pr = P; } }
                if (t < 1.6) for (const [a, vh, vy] of G[4]) { const h = vh * t, y = SEA + vy * t - 9 * t * t; if (y < SEA) continue; const x = G[0] + Math.cos(a) * (h + G[3]), z = G[1] + Math.sin(a) * (h + G[3]); loose.line([x, y, z], [x, y + .5, z], [.85, 1, 1], k, 1.6); } } } };      // rings spreading, spray thrown up
    // Reindeer swimming the fjord: a herd strung out in a loose file across the water ahead, only heads, antlers and the tops of their backs showing,
    // each with its own small V of wake.
    QUIET.reindeerSwim = { off: [0, 0], r: 0, tall: 2, sight: 600, wet: true, blind: true, again: 260,
        make(p) { const W = flight.world, [cx, cz, h] = onWay(p.s), [ax, az] = ahead(h), out = side(), dx = -az * out, dz = ax * out; if (nearIce(W, p)) return false;
            const { foot } = across(W, cx, cz, dx, dz); if (foot === null || foot < 24) return false; const d = 14 + rand() * Math.min(12, foot - 22);
            p.v = [-dx + ax * (rand() - .5) * .4, -dz + az * (rand() - .5) * .4]; const vl = Math.hypot(...p.v); p.v = p.v.map(c => c / vl); const yaw = Math.atan2(p.v[0], -p.v[1]), n = 5 + Math.floor(rand() * 4); p.items = [];
            for (let i = 0; i < n; i++) { const b = i * 4.2 + rand() * 1.5, sd = (rand() - .5) * 3.5, x = cx + dx * d - p.v[0] * b - p.v[1] * sd, z = cz + dz * d - p.v[1] * b + p.v[0] * sd; if (W.water(x, z) - W.height(x, z) < 4) continue;
                const s = .95 * (.85 + rand() * .2); p.items.push({ m: 'reindeer', x, z, y: SEA - 2 * s, s, tip: .26, yaw: yaw + (rand() - .5) * .2, ink: [.95, .62, .3], step: rand(), bob: rand() * TAU }); }
            if (p.items.length < 4) return false; },
        tick(p, k, dt) { const f = flight, sp = 1.6, go = p.s - way.at < 320;
            for (const q of p.items) { q.step = (q.step + dt * .5) % 1; if (go) { q.x += p.v[0] * sp * dt; q.z += p.v[1] * sp * dt; } q.y = SEA - 2 * q.s + Math.sin(f.time * 2.6 + q.bob) * .07;
                const hx = q.x + p.v[0] * 1.7 * q.s, hz = q.z + p.v[1] * 1.7 * q.s, bx = -p.v[0], bz = -p.v[1], y = SEA + .15;
                for (const sd of [-1, 1]) { const c = Math.cos(.45 * sd), sn = Math.sin(.45 * sd), ex = bx * c - bz * sn, ez = bx * sn + bz * c; let pr = [hx, y, hz]; for (let i = 1; i <= 5; i++) { const r = i * 1.5, P = [hx + ex * r, y, hz + ez * r]; loose.line(pr, P, [.75, .95, 1], k * .75 * (1 - i / 6), 1.2); pr = P; } } } } };
    // A moose swimming across the fjord ahead: only its head, the hump of its back and its great antlers above the water, a V of wake spreading behind.
    QUIET.mooseSwim = { off: [0, 0], r: 0, tall: 2, sight: 600, wet: true, blind: true, again: 220,
        make(p) { const W = flight.world, [cx, cz, h] = onWay(p.s), [ax, az] = ahead(h), out = side(), dx = -az * out, dz = ax * out; if (nearIce(W, p)) return false;
            const { foot } = across(W, cx, cz, dx, dz); if (foot === null || foot < 20) return false; const d = 12 + rand() * Math.min(14, foot - 18), x = cx + dx * d, z = cz + dz * d; if (W.water(x, z) - W.height(x, z) < 4) return false;
            p.v = [-dx + ax * (rand() - .5) * .5, -dz + az * (rand() - .5) * .5]; const vl = Math.hypot(...p.v); p.v = p.v.map(c => c / vl);
            p.items = [{ m: 'moose', x, z, y: SEA - 3.7 * 1.3, s: 1.3, tip: .32, yaw: Math.atan2(p.v[0], -p.v[1]), ink: [.62, .42, .25], step: rand() }]; },
        tick(p, k, dt) { const q = p.items[0], f = flight, sp = 1.4; q.step = (q.step + dt * .45) % 1; if (p.s - way.at < 300) { q.x += p.v[0] * sp * dt; q.z += p.v[1] * sp * dt; } q.y = SEA - 3.7 * 1.3 + Math.sin(f.time * 2.8) * .08;
            const hx = q.x + p.v[0] * 2.6 * 1.3, hz = q.z + p.v[1] * 2.6 * 1.3, bx = -p.v[0], bz = -p.v[1], y = SEA + .15;      // from the chest, where it breaks the water
            for (const sd of [-1, 1]) { const c = Math.cos(.42 * sd), sn = Math.sin(.42 * sd), ex = bx * c - bz * sn, ez = bx * sn + bz * c; let pr = [hx, y, hz]; for (let i = 1; i <= 8; i++) { const r = i * 2.2, P = [hx + ex * r, y, hz + ez * r]; loose.line(pr, P, [.75, .95, 1], k * .8 * (1 - i / 9), 1.4); pr = P; } }
            let pr = null; for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, P = [hx + Math.cos(a) * 1.3, y, hz + Math.sin(a) * 1.3]; if (pr) loose.line(pr, P, [.75, .95, 1], k * .6, 1.2); pr = P; } } };      // the ring of water round it
    // Humpbacks bubble-net feeding: a ring of bubbles fizzes up on the water, then the whales burst up through the middle of it together, heads high, and slide back down; gulls wheel over it all.
    QUIET.bubbleNet = { off: [22, 40], r: 14, tall: 10, sight: 700, wet: true, blind: true, again: 300,
        make(p) { const W = flight.world, w = W.water(p.x, p.z); if (nearIce(W, p) || W.height(p.x, p.z) > w - 8 || fromWay(p.x, p.z) < 22) return false;
            for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; if (W.height(p.x + Math.cos(a) * 16, p.z + Math.sin(a) * 16) > w - 4) return false; }
            const n = 3 + Math.floor(rand() * 3); p.items = Array.from({ length: n }, (_, i) => { const a = i / n * TAU + rand() * .5, d = i ? 2.5 + rand() * 2 : 0; return { m: 'humpback', x: p.x + Math.cos(a) * d, z: p.z + Math.sin(a) * d, y: SEA - 30, s: .75 + rand() * .2, yaw: rand() * TAU, ink: [.5, .74, 1], step: rand(), fade: 0, tip: 1.25, H: 5 + rand() * 4, dl: rand() * .5 }; });
            p.B = Array.from({ length: 34 }, (_, i) => [i / 34 * TAU + rand() * .1, 8.5 + rand() * 1.5, rand() * 9]); p.G = Array.from({ length: 9 }, () => [rand() * TAU, 6 + rand() * 9, 7 + rand() * 8, (rand() < .5 ? -1 : 1) * (.4 + rand() * .4), rand() * 9]);
            Object.assign(p, { ph: 'rest', pt: .3, sp: [] }); },
        tick(p, k, dt) { const T = flight.time, y0 = SEA + .15, wc = [.75, .95, 1]; if (p.s - way.at > 440) return; p.pt -= dt;
            if (p.pt <= 0) { if (p.ph === 'rest') { p.ph = 'ring'; p.pt = 3.6; p.rt = 0; } else if (p.ph === 'ring') { p.ph = 'lunge'; p.pt = 4; p.lt = 0; for (let i = 0; i < 26; i++) p.sp.push([rand() * TAU, 2 + rand() * 5, 6 + rand() * 9, 0]); } else { p.ph = 'rest'; p.pt = 6 + rand() * 5; } }
            if (p.ph === 'ring') { p.rt += dt; for (const [a, r, q] of p.B) { if (a / TAU * 2.4 > p.rt) continue; const fz = .4 + .6 * Math.abs(Math.sin(T * 7 + q)), x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; loose.line([x - .25, y0, z], [x + .25, y0, z], wc, k * fz, 2); } }      // the bubbles come up round the ring
            if (p.ph === 'lunge') { p.lt += dt; for (const q of p.items) { const t = p.lt - q.dl, up = t < 0 ? 0 : t < 1.1 ? Math.sin(t / 1.1 * Math.PI / 2) : t < 1.7 ? 1 : Math.max(0, 1 - (t - 1.7) / 1.6), hy = q.H * up - (1 - up) * 4;
                    Object.assign(q, { y: y0 + hy - 8.2 * q.s * Math.sin(q.tip), fade: up > .02 ? 1 : 0, step: (q.step + dt * .2) % 1 }); } }
            else for (const q of p.items) q.fade = 0;
            for (let n = p.sp.length - 1; n >= 0; n--) { const S = p.sp[n]; S[3] += dt; const t = S[3]; if (t > 1.6) { p.sp.splice(n, 1); continue; } const h = 5 + S[1] * t, y = y0 + S[2] * t - 9 * t * t; if (y < y0) continue; const x = p.x + Math.cos(S[0]) * h, z = p.z + Math.sin(S[0]) * h; loose.line([x, y, z], [x, y + .6, z], [.85, 1, 1], k, 1.6); }      // spray as they break the surface
            if (p.ph === 'lunge' && p.lt < 3) { const r = 3 + p.lt * 4; let pr = null; for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU, P = [p.x + Math.cos(a) * r, y0, p.z + Math.sin(a) * r]; if (pr) loose.line(pr, P, wc, k * (1 - p.lt / 3), 1.5); pr = P; } }
            for (const g of p.G) { g[0] += g[3] * dt; const x = p.x + Math.cos(g[0]) * g[1], z = p.z + Math.sin(g[0]) * g[1], y = SEA + g[2] + Math.sin(T * .9 + g[4]) * 1.5, fx = -Math.sin(g[0]) * Math.sign(g[3]), fz = Math.cos(g[0]) * Math.sign(g[3]), sx = -fz, sz = fx, fl = Math.sin(T * 6 + g[4]) * .45;
                for (const sd of [-1, 1]) loose.line([x, y, z], [x + sx * sd * 1.1 - fx * .3, y + .35 + fl, z + sz * sd * 1.1 - fz * .3], [.95, .95, 1], k * .9, 1.4); } } };      // gulls wheeling over
    // A floatplane coming down the fjord towards us: it glides down, flares, and lands on the water beside the way in sheets of spray off its floats, then slows and taxis.
    QUIET.seaplane = { off: [0, 0], r: 0, tall: 2, sight: 900, wet: true, blind: true, again: 260,
        make(p) { const W = flight.world, L = side() * (16 + rand() * 4); if (nearIce(W, p)) return false;
            for (let a = p.s - 60; a <= p.s + 300; a += 12) { const [x, z, h] = onWay(a), [ax, az] = ahead(h), px = x - az * L, pz = z + ax * L; if (W.water(px, pz) - W.height(px, pz) < (a < p.s + 40 ? 2.5 : -99) || W.height(px, pz) > SEA + 20 + (a - p.s) * .12) return false; }      // water to land on, and clear air coming down
            const S = 1.4; p.items = [{ m: 'floatplane', x: 0, y: SEA + 40, z: 0, s: S, yaw: 0, ink: [1, .15, .1], step: 0, fade: 0 }]; Object.assign(p, { L, S, sp: [], A: p.s + 270, v: 32, ph: 'wait' }); },
        tick(p, k, dt) { const q = p.items[0], S = p.S, fl = 2.86 * S; if (p.ph === 'wait') { if (p.s - way.at < 190 + (p.A - p.s) / p.v * (flight.speed || 50)) p.ph = 'air'; else return; }      // timed to touch down a little way ahead of us
            q.step = (q.step + dt * 3) % 1; q.fade = 1; let y, tip = 0;
            if (p.ph === 'air') { p.A -= p.v * dt; const u = Math.max(0, (p.A - p.s) / 270); y = SEA + fl + 44 * Math.pow(u, 1.6); tip = u > .12 ? -.07 : .1 * (1 - u / .12); if (p.A <= p.s) { p.ph = 'water'; y = SEA + fl; } }      // gliding down, then the flare
            else { p.v = Math.max(3, p.v * Math.exp(-dt / 2.2)); p.A -= p.v * dt; y = SEA + fl - .15 * Math.min(1, (32 - p.v) / 10); tip = .05 * Math.min(1, p.v / 20); }
            const [x, z, h] = onWay(p.A), [ax, az] = ahead(h); Object.assign(q, { x: x - az * p.L, z: z + ax * p.L, y, yaw: h + Math.PI, tip });
            const fx = -ax, fz = -az, rx = -fz, rz = fx;      // its own forward and right
            if (p.ph === 'water' && p.v > 5) for (const sd of [-1, 1]) for (let n = 0; n < 2; n++) { const bx = q.x + rx * sd * 1.6 * S - fx * 2.8 * S, bz = q.z + rz * sd * 1.6 * S - fz * 2.8 * S; p.sp.push([bx, SEA + .2, bz, -fx * p.v * .3 + rx * sd * (1 + rand() * 2), 2 + rand() * 4 * (p.v / 32), -fz * p.v * .3 + rz * sd * (1 + rand() * 2), 0]); }      // spray thrown back off the floats
            for (let n = p.sp.length - 1; n >= 0; n--) { const P = p.sp[n]; P[6] += dt; if (P[6] > 1.1) { p.sp.splice(n, 1); continue; } P[4] -= 12 * dt; P[0] += P[3] * dt; P[1] += P[4] * dt; P[2] += P[5] * dt; if (P[1] < SEA) { p.sp.splice(n, 1); continue; } loose.line([P[0], P[1], P[2]], [P[0], P[1] + .45, P[2]], [.85, 1, 1], k * (1 - P[6] / 1.1), 1.5); }
            if (p.ph === 'water') for (const sd of [-1, 1]) { const bx = q.x + rx * sd * 1.6 * S - fx * 2.8 * S, bz = q.z + rz * sd * 1.6 * S - fz * 2.8 * S, c = Math.cos(.35 * sd), sn = Math.sin(.35 * sd), ex = -fx * c - fz * sn, ez = -fz * c + fx * sn; let pr = [bx, SEA + .15, bz]; for (let i = 1; i <= 7; i++) { const P = [bx + ex * i * 2.5, SEA + .15, bz + ez * i * 2.5]; loose.line(pr, P, [.75, .95, 1], k * .8 * (1 - i / 8), 1.3); pr = P; } } } };      // a wake spreading behind each float
    // The kraken: a longship off to one side, its crew rowing for their lives, and as we come up tentacles burst up out of the water all round it and curl over the deck, the great head rising beside it, an eye on us.
    QUIET.krakenShip = { off: [0, 0], r: 0, tall: 2, sight: 1000, wet: true, blind: true, again: 900,
        make(p) { const W = flight.world, [cx, cz, h] = onWay(p.s), [ax, az] = ahead(h), L = side() * (24 + rand() * 4), x = cx - az * L, z = cz + ax * L; if (nearIce(W, { x, z })) return false;
            for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; for (const r of [0, 10, 19]) if (W.water(x + Math.cos(a) * r, z + Math.sin(a) * r) - W.height(x + Math.cos(a) * r, z + Math.sin(a) * r) < 3) return false; }      // deep water all round it
            for (const back of [240, 150]) { const [ex, ez] = onWay(p.s - back); for (let u = .1; u < .95; u += .06) if (W.surface(mix(ex, x, u), mix(ez, z, u)) > SEA + 10 * u + 6 * (1 - u)) return false; }      // and seen from back along the way
            const yaw = h + (rand() < .5 ? Math.PI : 0) + (rand() - .5) * .5, fx = Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx, ox = Math.sign(L) * -az, oz = Math.sign(L) * ax;      // its forward and right; and outward, away from the way
            p.items = [{ m: 'longship', x, y: SEA - .5, z, s: 1.4, yaw, ink: [.75, .5, .25], step: 0 }];
            for (const [f, sd, d] of [[-5.5, -1, 5.2], [.5, -1, 5.8], [5, -1, 5.2], [-3, 1, 5.5], [3.5, 1, 5.6], [-10, 0, 0], [10.5, 0, 0]]) { const bx = x + fx * f + rx * sd * d, bz = z + fz * f + rz * sd * d, tx = x + fx * f * .4 - bx, tz = z + fz * f * .4 - bz;
                p.items.push({ m: 'krakenArm', x: bx, y: SEA - 22, z: bz, s: 1.15 + rand() * .25, yaw: Math.atan2(tx, -tz) + (rand() - .5) * .3, ink: [1, .2, .5], step: rand(), fade: 0, arm: true, dl: rand() * 1.6 }); }
            const hx = x + ox * 19, hz = z + oz * 19; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; if (W.water(hx + Math.cos(a) * 9, hz + Math.sin(a) * 9) - W.height(hx + Math.cos(a) * 9, hz + Math.sin(a) * 9) < 1.5) return false; }      // room for its head
            p.items.push({ m: 'krakenHead', x: hx, y: SEA - 16, z: hz, s: 1.2, yaw: Math.atan2(-ox, oz), ink: [1, .2, .5], fade: 0, head: true });      // facing in, towards the way
            Object.assign(p, { u: -1, sp: [], cx: x, cz: z, x, z, r: 30 }); },
        tick(p, k, dt) { const T = flight.time, ship = p.items[0]; if (p.u < 0) { if (p.s - way.at < 470) p.u = 0; else return; } p.u += dt;
            ship.step = (ship.step + dt * .9) % 1; ship.tip = .06 * Math.sin(T * 1.4) + (p.u > 1 && p.u < 3 ? .1 * Math.sin((p.u - 1) * 9) * (3 - p.u) / 2 : 0); ship.y = SEA - .5 + .35 * Math.sin(T * 1.9);
            for (const q of p.items) { if (q.arm) { const v = Math.min(1, Math.max(0, (p.u - q.dl) / 1.6)), e = 1 - Math.pow(1 - v, 3); if (v > 0 && v < .9 && !q.spl) { q.spl = 1; for (let n = 0; n < 16; n++) { const a = rand() * TAU; p.sp.push([q.x + Math.cos(a) * 1.2, SEA, q.z + Math.sin(a) * 1.2, Math.cos(a) * (3 + rand() * 5), 6 + rand() * 9, Math.sin(a) * (3 + rand() * 5), 0]); } }
                    q.y = SEA - 22 * (1 - e) - .4; q.fade = Math.min(1, v * 3); q.step = (q.step + dt * .16) % 1; }
                if (q.head) { const v = Math.min(1, Math.max(0, (p.u - 2.2) / 3)); q.y = SEA - 16 + 17 * (1 - Math.pow(1 - v, 2)) + .3 * Math.sin(T * .8); q.fade = Math.min(1, v * 4); } }
            for (let n = p.sp.length - 1; n >= 0; n--) { const P = p.sp[n]; P[6] += dt; P[4] -= 14 * dt; P[0] += P[3] * dt; P[1] += P[4] * dt; P[2] += P[5] * dt; if (P[1] < SEA || P[6] > 2) { p.sp.splice(n, 1); continue; } loose.line([P[0], P[1], P[2]], [P[0] - P[3] * .05, P[1] - P[4] * .05, P[2] - P[5] * .05], [.85, 1, 1], k * (1 - P[6] / 2), 1.5); } } };      // spray thrown up as each arm breaks the surface
    QUIET.cableCar = { off: [0, 0], r: 3, tall: 2, sight: 1100, wet: true, blind: true, again: 260,
        make(p) { const W = flight.world, [cx, cz, h] = onWay(p.s), [ax, az] = ahead(h), ends = []; p.items = []; if (nearIce(W, p)) return false;
            for (const out of [-1, 1]) { const dx = -az * out, dz = ax * out, { top, prof } = across(W, cx, cz, dx, dz); if (top === null) return false; let T = null; for (let i = prof.length - 1; i >= 0 && !T; i--) { const q = prof[i]; if (q[1] > SEA + 55 && q[1] - W.height(q[0] - dx * 8, q[2] - dz * 8) > 22) T = q; } if (!T) return false;
                const x = T[0] + dx * 5, z = T[2] + dz * 5; ends.push({ x, z, y: W.height(x, z), yaw: Math.atan2(-dx, dz) }); }
            const [E0, E1] = ends; p.items = ends.map(e => ({ m: 'cableStation', x: e.x, z: e.z, y: e.y - .2, s: 1, yaw: e.yaw, ink: [.75, .78, .85] }));
            const A = onModel(p.items[0], 0, 4.6, -2.2), C = onModel(p.items[1], 0, 4.6, -2.2), L = Math.hypot(C[0] - A[0], C[2] - A[2]); if (L > 260 || L < 30) return false;
            p.lo = A; p.hi = C; p.L = L; p.yaw = Math.atan2(C[0] - A[0], -(C[2] - A[2])) + Math.PI / 2;
            for (let i = 1; i < 20; i++) { const u = i / 20, x = A[0] + (C[0] - A[0]) * u, z = A[2] + (C[2] - A[2]) * u, y = A[1] + (C[1] - A[1]) * u - L * .05 * 4 * u * (1 - u) - 4.5; if (y < W.height(x, z) + 1.5 || y < SEA + 42) return false; }      // the cabins swing clear of the rock, and high over the way
            p.items.push({ m: 'gondola', x: 0, y: -999, z: 0, s: 1, yaw: p.yaw, ink: [1, .15, .1] }, { m: 'gondola', x: 0, y: -999, z: 0, s: 1, yaw: p.yaw, ink: [1, .15, .1] }); },
        tick(p, k) { const A = p.lo, C = p.hi, sag = p.L * .05, cy = Math.cos(p.yaw), sy = Math.sin(p.yaw), at = (u, side) => { const s4 = 4 * u * (1 - u); return [A[0] + (C[0] - A[0]) * u + cy * side, A[1] + (C[1] - A[1]) * u - sag * s4, A[2] + (C[2] - A[2]) * u + sy * side]; };
            for (const side of [-1.1, 1.1]) { let prev = at(0, side); for (let i = 1; i <= 30; i++) { const q = at(i / 30, side); loose.line(prev, q, INK.w, k * .8, 1.2); prev = q; } }
            const t = (flight.time / 50) % 1, u = .5 - .5 * Math.cos(t * TAU), pos = [u * .9 + .05, (1 - u) * .9 + .05];      // there and back, slowing at the stations
            p.items.slice(2).forEach((g, i) => { const P = at(pos[i], i ? 1.1 : -1.1); Object.assign(g, { x: P[0], y: P[1], z: P[2] }); }); } };
    // A skerry light out in the fjord: the little red lighthouse on its rock, its two beams sweeping round over the water.
    QUIET.skerryLight = { off: [22, 36], r: 12, tall: 15, sight: 800, wet: true, again: 180,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), S = 1.3; if (nearIce(W, p)) return false;
            if (![0, 1, 2, 3, 4, 5, 6, 7].every(k => { const a = k / 8 * TAU; return W.height(p.x + Math.cos(a) * 11 * S, p.z + Math.sin(a) * 11 * S) < w - 1.5; }) || W.height(p.x, p.z) > w - 2.5 || fromWay(p.x, p.z) < 12 * S + 6) return false;
            p.items = [{ m: 'skerryLight', x: p.x, z: p.z, y: w - .3, s: S, yaw: p.h + Math.PI + (rand() - .5), ink: [.72, .76, .85] }]; p.top = w - .3 + 9.9 * S; p.turn = rand() * TAU; },
        tick(p, k) { const g0 = flight.time * .6 + p.turn, y = p.top;
            for (const turn of [0, Math.PI]) { const c = Math.cos(g0 + turn), s = Math.sin(g0 + turn); beamOf((u, v) => [p.x + c * (1.4 + u * 84) - s * v * (.6 + u * 7), y - u * 3, p.z + s * (1.4 + u * 84) + c * v * (.6 + u * 7)], k); } } };
    // A maelstrom out in the sound: spiral arms of foam turning in towards the eye, flecks of foam circling ever faster as they near it.
    QUIET.maelstrom = { off: [30, 44], r: 0, tall: 1, sight: 700, wet: true, blind: true, again: 300,
        make(p) { const W = flight.world, w = W.water(p.x, p.z), R = 16 + rand() * 6; if (nearIce(W, p)) return false;
            if (fromWay(p.x, p.z) < R + 8 || ![...Array(12)].every((_, k) => { const a = k / 12 * TAU; return W.height(p.x + Math.cos(a) * (R + 4), p.z + Math.sin(a) * (R + 4)) < w - 2; })) return false;
            Object.assign(p, { w, R, spin: rand() < .5 ? -1 : 1, flecks: Array.from({ length: 26 }, () => [rand(), rand() * TAU]) }); p.items = []; },
        tick(p, k, dt) { const { R, w } = p, T = flight.time * .9 * p.spin, y = w + .15, arm = (th, a) => { const r = R * Math.exp(-.22 * th); return [p.x + Math.cos(a + th) * r, y, p.z + Math.sin(a + th) * r, r]; };
            for (let n = 0; n < 5; n++) { const a0 = n / 5 * TAU + T * .6; let prev = arm(0, a0); for (let i = 1; i <= 40; i++) { const q = arm(i * .28, a0); if (q[3] < 1.4) break; loose.line(prev, q, [.6, .9, 1], k * (.25 + .55 * (1 - q[3] / R)), 1.3); prev = q; } }      // the arms
            let prev = null; for (let i = 0; i <= 24; i++) { const g = i / 24 * TAU, q = [p.x + Math.cos(g) * 1.6, y, p.z + Math.sin(g) * 1.6]; if (prev) loose.line(prev, q, [.85, 1, 1], k * .9, 1.6); prev = q; }      // the eye
            for (const F of p.flecks) { F[0] -= dt * .025; if (F[0] < .08) { F[0] = 1; F[1] = rand() * TAU; } const r = R * F[0]; F[1] += dt * p.spin * (.25 + 2.2 / (r / 3 + 1)); const c = Math.cos(F[1]), sn = Math.sin(F[1]), tx = -sn * p.spin, tz = c * p.spin;
                loose.line([p.x + c * r, y, p.z + sn * r], [p.x + c * r + tx * .9, y, p.z + sn * r + tz * .9], [.9, 1, 1], k * .8 * Math.min(1, (1 - F[0]) * 6), 1.6); } } };      // flecks drawn in, faster near the eye
    QUIET.goats = { off: [18, 30], r: 3, tall: 2, sight: 900, wet: true, blind: true, again: 120,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), out = Math.sign(p.off) || 1, dx = -az * out, dz = ax * out, { top, prof } = across(W, p.x, p.z, dx, dz); p.items = []; if (nearIce(W, p) || top === null) return false;
            const lip = P => { for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; if (q[1] > SEA + 40 && q[1] - W.height(q[0] - dx * 6, q[2] - dz * 6) > 14) return q; } return null; };
            if (!lip(prof)) return false; const n = 2 + Math.floor(rand() * 3);
            for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * (3 + rand() * 2.5), c = across(W, p.x + ax * a, p.z + az * a, dx, dz), T = c.top !== null && lip(c.prof); if (!T) continue; const b = 1 + rand() * 2, x = T[0] + dx * b, z = T[2] + dz * b;
                const y = W.height(x, z); if (y < T[1] - 1.5 || Math.max(W.height(x + ax * 4, z + az * 4), W.height(x - ax * 4, z - az * 4)) > y + 4 || W.height(x + dx * 4, z + dz * 4) > y + 6) continue; p.items.push({ m: 'goat', x, z, y: W.height(x, z), s: 2.4, yaw: Math.atan2(ax, -az) + (rand() < .5 ? 0 : Math.PI) + (rand() - .5) * 1.2, ink: [1, 1, 1], step: rand(), speed: .1 + rand() * .08 }); } if (!p.items.length) return false; },
        tick(p, k, dt) { for (const q of p.items) q.step = (q.step + dt * q.speed) % 1; } };
    // Sea eagles, one or two, wheeling slowly high up between the walls.
    // Puffins: a string of them whirring low over the water towards us and past, keeping to the channel, beaks bright.
    // Gannets: a flock wheels high over the water, and one after another they tip over, fold into darts and plunge straight down,
    // white spikes of spray leaping up where each goes in, then a moment later it is up again and climbing back to the wheel.
    QUIET.gannets = { off: [20, 28], r: 4, tall: 4, sight: 480, wet: true, blind: true, again: 240,
        make(p) { const W = flight.world, w = W.water(p.x, p.z); if (w - W.height(p.x, p.z) < 3) return false; p.w = w; p.items = [];
            p.B = Array.from({ length: 12 + Math.floor(rand() * 5) }, () => ({ a: rand() * TAU, R: 7 + rand() * 5, H: 22 + rand() * 10, om: (.5 + rand() * .25) * (rand() < .8 ? 1 : -1), st: 'wheel', wait: 1 + rand() * 9, t: 0,
                q: { m: 'gannetFly', x: p.x, y: w + 25, z: p.z, s: 2.6, yaw: 0, ink: [1, 1, 1], step: rand() } })); for (const b of p.B) QUIET.gannets.wheel(p, b, 0); p.items.push(...p.B.map(b => b.q)); },
        wheel(p, b, dt) { b.a += b.om * dt; const c = Math.cos(b.a), s = Math.sin(b.a); b.at = [p.x + c * b.R, p.w + b.H + Math.sin(b.a * 2) * 1.5, p.z + s * b.R]; b.yaw = Math.atan2(-s * Math.sign(b.om), -c * Math.sign(b.om)); },
        tick(p, k, dt) { const f = flight, gap = p.s - way.at; if (!p.go && gap < 380) p.go = true;
            for (const b of p.B) { const q = b.q; QUIET.gannets.wheel(p, b, dt); b.t += dt;
                if (b.st === 'wheel') { Object.assign(q, { m: 'gannetFly', x: b.at[0], y: b.at[1], z: b.at[2], yaw: b.yaw, fade: 1 }); q.step = (q.step + dt * (Math.sin(b.a * 3) > .3 ? 1.6 : .15)) % 1;
                    if (p.go && (b.wait -= dt) < 0 && Math.hypot(q.x - f.x, q.z - f.z) > 14) { b.st = 'dive'; b.t = 0; b.from = [q.x, q.y, q.z]; } continue; }
                if (b.st === 'dive') { const d = Math.min(1, b.t / .9); Object.assign(q, { m: 'gannetDive', x: b.from[0], z: b.from[2], y: mix(b.from[1], p.w, d * d) }); if (d >= 1) { b.st = 'under'; b.t = 0; b.hit = [q.x, p.w, q.z]; q.fade = 0; } continue; }
                if (b.st === 'under' || b.st === 'rise') { const H = b.hit; if (b.t < 1.4) { const e = b.t / 1.4, K = k * (1 - e); for (let j = 0; j < 9; j++) { const g = j / 9 * TAU + j, r = .3 + e * 1.2, h = Math.sin(Math.min(1, e * 2.2) * Math.PI) * (3.5 + (j % 3) * 1.5); loose.line([H[0] + Math.cos(g) * .2, H[1], H[2] + Math.sin(g) * .2], [H[0] + Math.cos(g) * r, H[1] + h, H[2] + Math.sin(g) * r], [1, 1, 1], K, 1.5); }
                        let last = null; for (let j = 0; j <= 14; j++) { const g = j / 14 * TAU, P = [H[0] + Math.cos(g) * (1 + e * 4), H[1] + .05, H[2] + Math.sin(g) * (1 + e * 4)]; if (last) loose.line(last, P, [.6, .9, 1], K * .8, 1.1); last = P; } }
                    if (b.st === 'under') { if (b.t > 1.8) { b.st = 'rise'; b.t = 0; } continue; }
                    const e = smooth(0, 1, b.t / 2.6); Object.assign(q, { m: 'gannetFly', x: mix(H[0], b.at[0], e), y: mix(H[1] + .3, b.at[1], e), z: mix(H[2], b.at[2], e), yaw: b.yaw, fade: Math.min(1, b.t * 3) }); q.step = (q.step + dt * 1.8) % 1; if (b.t >= 2.6) { b.st = 'wheel'; b.wait = 3 + rand() * 8; } } } } };
    QUIET.puffins = { off: [5, 11], r: 2, tall: 2, sight: 360, wet: true, again: 45,
        make(p) { const W = flight.world, n = 4 + Math.floor(rand() * 6); p.w = W.water(p.x, p.z); p.side = Math.sign(p.off) || 1; p.lat = Math.abs(p.off);
            p.items = Array.from({ length: n }, (_, i) => ({ m: 'puffin', x: p.x, y: -999, z: p.z, s: 1.25, yaw: 0, ink: INK.w, step: rand(), lag: i * 3.2 + rand() * 2, wide: (rand() - .5) * 5, up: rand() * 2.2, ph: rand() * 6 })); },
        tick(p, k, dt) { const W = flight.world; for (const a of p.items) { const s0 = p.s + 40 - p.t * 17 + a.lag; if (s0 < way.at - 40) { a.y = -999; continue; } const [x, z, h] = onWay(s0), [ax, az] = ahead(h), off = p.side * (p.lat + a.wide), X = x - az * off, Z = z + ax * off;
                if (W.height(X, Z) > p.w - .3) { a.y = -999; continue; }      // never over land
                Object.assign(a, { x: X, z: Z, y: p.w + 1.4 + a.up + Math.sin(p.t * 2.3 + a.ph) * .25, yaw: Math.atan2(-ax, az), step: (a.step + dt * 4.5) % 1, fade: smooth(0, 1, p.t) }); } } };
    QUIET.eagles = { off: [0, 0], r: 3, tall: 2, sight: 800, wet: true, blind: true, again: 100,
        make(p) { const n = rand() < .4 ? 2 : 1; p.c = [p.x, p.z]; p.items = Array.from({ length: n }, (_, i) => ({ m: 'seaEagle', x: p.x, y: SEA + 70, z: p.z, s: 1.8, yaw: 0, ink: [.62, .42, .25], step: rand(), a: rand() * TAU, R: 13 + rand() * 9, w: (.2 + rand() * .1) * (i ? -1 : 1), h: 68 + rand() * 24 })); },
        tick(p, k, dt) { for (const q of p.items) { q.a += q.w * dt; q.step = (q.step + dt * .35) % 1; const fx = -Math.sin(q.a) * Math.sign(q.w), fz = Math.cos(q.a) * Math.sign(q.w); Object.assign(q, { x: p.c[0] + Math.cos(q.a) * q.R, z: p.c[1] + Math.sin(q.a) * q.R, y: SEA + q.h + Math.sin(flight.time * .3 + q.a) * 2, yaw: Math.atan2(fx, -fz) }); } } };
    // The coastal ship coming up the fjord towards us, or going our way, its windows lit.
    // The water a ship pushes aside: a wave curling off each side of her bow and spreading as it falls astern, and behind her the churn of her screws, ring after ring opening and dying away.
    const wash = (q, L, B, k) => { const t = flight.time, P = (x, z) => { const [a, , c] = onModel(q, x, 0, z); return [a, SEA + .25, c]; }, put = (a, b, ink, j) => loose.line(a, b, ink, k * j);
        for (const e of [-1, 1]) for (const [z0, open] of [[-.49, .2], [-.3, .26]]) for (let i = 0; i < 7; i++) { const u = i / 7, v = (i + 1) / 7, x = w => e * (B * (z0 < -.4 ? .06 : .5) + w * L * open + .5 * Math.sin(w * 11 - t * 2)); put(P(x(u), (z0 + u * 1.05) * L), P(x(v), (z0 + v * 1.05) * L), i < 2 ? INK.w : INK.c, (1 - u) * .8); }
        for (let i = 0; i < 5; i++) { const u = (i / 5 + t * .11) % 1, z = L * (.53 + u * .8), w = B * (.35 + u * .5), a = [P(-w, z + w * .3), P(-w * .4, z), P(w * .4, z), P(w, z + w * .3)]; for (let j = 0; j < 3; j++) put(a[j], a[j + 1], u < .3 ? INK.w : INK.c, Math.sin(Math.min(1, u * 5) * Math.PI / 2) * (1 - u) * .8); } };
    QUIET.coastShip = { off: [8, 14], r: 8, tall: 14, sight: 1100, wet: true, blind: true, again: 140,
        make(p) { p.toward = rand() < .65; p.along = p.s + (p.toward ? 260 : -40); p.v = p.toward ? 9 : flight.speed * .6; p.side = Math.sign(p.off) * 16; p.items = [{ m: 'coastShip', x: p.x, y: SEA - .2, z: p.z, s: 1, yaw: 0, ink: [1, .1, .06], step: 0 }]; },
        tick(p, k, dt) { p.along += (p.toward ? -1 : 1) * p.v * dt; p.to = p.along + 50; const [x, z, h] = onWay(p.along), [ax, az] = ahead(h), q = p.items[0]; Object.assign(q, { x: x - az * p.side, z: z + ax * p.side, yaw: h + (p.toward ? Math.PI : 0), y: SEA - .2 + Math.sin(flight.time * .7) * .15 }); wash(q, 41, 7.4, k); } };
    // Hydro power: a concrete power station on its quay at the foot of a cliff, two great pipes running down the cliff face to its back wall from a valve house at the top, held off the rock on concrete saddles, white water churning out under its front.
    QUIET.hydro = { off: [20, 30], r: 3, tall: 2, sight: 1000, wet: true, blind: true, again: 600,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), out = Math.sign(p.off) || 1, dx = -az * out, dz = ax * out, S = 1.6; if (nearIce(W, p)) return false;
            const { foot, top, prof } = across(W, p.x, p.z, dx, dz); if (foot === null || top === null || prof.length < 8 || prof[prof.length - 1][1] < SEA + 45) return false;
            const F = prof[0], st = [F[0] - dx * 1.5 * S, SEA, F[2] - dz * 1.5 * S], back = 4 * S - 1.5 * S; if (fromWay(st[0] - dx * 5 * S, st[2] - dz * 5 * S) < 14 || fromWay(st[0] - dx * 5 * S + ax * 8 * S, st[2] - dz * 5 * S + az * 8 * S) < 14 || fromWay(st[0] - dx * 5 * S - ax * 8 * S, st[2] - dz * 5 * S - az * 8 * S) < 14) return false;      // the station sits with its back 2.5 into the foot of the cliff, its front well clear of the way
            const yaw = Math.atan2(-dx, dz), T = prof[prof.length - 1], pipes = [];
            for (const o of [-3 * S, 3 * S]) { const L = []; for (const P of prof) { const along = (P[0] - F[0]) * dx + (P[2] - F[2]) * dz; if (along < back) continue; const x = P[0] + ax * o, z = P[2] + az * o; L.push([x, Math.max(W.height(x, z), P[1]) + 1.6, z]); }
                if (L.length < 5) return false; L.unshift([st[0] + dx * back + ax * o, SEA + 3.2 * S, st[2] + dz * back + az * o]); pipes.push(L); }
            Object.assign(p, { dx, dz, ax, az, pipes, st, S, items: [{ m: 'powerStation', x: st[0], z: st[2], y: SEA, s: S, yaw, ink: [.85, .88, .82], step: 0 }, { m: 'valveHouse', x: T[0] + dx * 4, z: T[2] + dz * 4, y: W.height(T[0] + dx * 4, T[2] + dz * 4) - .3, s: S, yaw, ink: [.85, .88, .82], step: 0 }] });
            p.top = T; },
        tick(p, k) { const ink = [1, .42, .18], r = 1.05 * p.S, W = flight.world, T = flight.time;
            for (const L of p.pipes) { for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; for (const [u, v] of [[-1, 0], [1, 0], [0, 1]]) loose.line([a[0] + p.ax * u * r, a[1] + v * r, a[2] + p.az * u * r], [b[0] + p.ax * u * r, b[1] + v * r, b[2] + p.az * u * r], ink, k, 1.4); }      // the pipe: both sides and its top
                for (let i = 2; i < L.length; i += 4) { const c = L[i]; let last = null; for (let j = 0; j <= 8; j++) { const th = j / 8 * Math.PI, q = [c[0] + p.ax * Math.cos(th) * r, c[1] + Math.sin(th) * r, c[2] + p.az * Math.cos(th) * r]; if (last) loose.line(last, q, ink, k * .8, 1.2); last = q; }      // hoops round it
                    const g = W.height(c[0], c[2]); if (c[1] - g > .4) { loose.line([c[0] - p.ax * r, g, c[2] - p.az * r], [c[0] - p.ax * r, c[1], c[2] - p.az * r], INK.w, k * .6, 1.2); loose.line([c[0] + p.ax * r, g, c[2] + p.az * r], [c[0] + p.ax * r, c[1], c[2] + p.az * r], INK.w, k * .6, 1.2); } } }      // and concrete saddles under it
            const fx = -p.dx, fz = -p.dz; for (let j = 0; j < 7; j++) { const ph = (T * .6 + j / 7) % 1, d = 5 * p.S + ph * 12, w = 2.5 + ph * 5, x = p.st[0] + fx * d, z = p.st[2] + fz * d; loose.line([x - p.ax * w, SEA + .06, z - p.az * w], [x + p.ax * w, SEA + .06, z + p.az * w], INK.w, k * (1 - ph) * .7, 1.2); } } };      // white water churning out of the tailrace
    // A submarine surfacing: off to one side ahead, bubbles boil up, then the periscopes break the water, the tower, and the long hull with the sea pouring off it; it cruises slowly past us down the fjord.
    QUIET.submarine = { off: [0, 0], r: 0, tall: 10, sight: 1000, wet: true, blind: true, again: 900,
        make(p) { const W = flight.world, [cx, cz, h] = onWay(p.s), [ax, az] = ahead(h), sd = side(), L = sd * (19 + rand() * 4), S = 1.5;
            for (let d = -30; d <= 30; d += 6) for (const o of [-5, 0, 5]) { const x = cx - az * (L + o) + ax * d, z = cz + ax * (L + o) + az * d; if (W.height(x, z) > SEA - 12) return false; }      // deep water for its length
            Object.assign(p, { along: p.s + 20, L, S, rise: 0, go: false, bub: [], items: [{ m: 'submarine', x: cx - az * L, z: cz + ax * L, y: SEA - 14, s: S, yaw: h + Math.PI, ink: [.55, .65, .78], step: 0, fade: 0 }] }); },
        tick(p, k, dt) { const q = p.items[0], gap = p.s - way.at, T = flight.time, w = [.8, .95, 1]; if (!p.go && gap < 700) p.go = true;
            const [x, z, h] = onWay(p.along), [ax, az] = ahead(h), fx = -ax, fz = -az; q.x = x - az * p.L; q.z = z + ax * p.L; q.yaw = h + Math.PI; if (!p.go) return;
            p.rise = Math.min(1, p.rise + dt / 5.5); const e = smooth(.15, 1, p.rise); q.y = SEA - 14 + e * 13.1 + Math.sin(T * .6) * .1 * e; q.fade = clamp((q.y - (SEA - 11)) / 4, 0, 1); q.step = (q.step + dt * .5) % 1;
            if (p.rise > .55) p.along -= dt * 3.5;      // under way, slowly, towards us
            if (p.rise < .45) { if (rand() < dt * 14) p.bub.push([q.x + (rand() - .5) * 14 * fx, q.z + (rand() - .5) * 14 * fz, 0, 1 + rand() * 2]); }      // bubbles boiling up first
            for (const b of p.bub) { b[2] += dt; const r = b[3] * (1 + b[2] * 1.5), f = k * Math.max(0, 1 - b[2] / 1.6) * .7; if (f <= 0) continue; let last = null; for (let j = 0; j <= 8; j++) { const a = j / 8 * TAU, P = [b[0] + Math.cos(a) * r, SEA + .06, b[1] + Math.sin(a) * r]; if (last) loose.line(last, P, w, f, 1); last = P; } }
            p.bub = p.bub.filter(b => b[2] < 1.6);
            const top = q.y + 1.9 * p.S; if (top > SEA - .5 && p.rise < 1) for (let j = 0; j < 14; j++) { const d = (j / 13 - .5) * 30 * p.S, sx = q.x + fx * d, sz = q.z + fz * d, ph = (T * 1.4 + j * .37) % 1; for (const s2 of [-1, 1]) loose.line([sx - fz * s2 * 1.9 * p.S, top - ph * 1.6, sz + fx * s2 * 1.9 * p.S], [sx - fz * s2 * (2 + ph) * p.S, Math.max(SEA, top - ph * 2.6 - .6), sz + fx * s2 * (2 + ph) * p.S], w, k * (1 - ph) * .8 * (1 - p.rise * .7), 1.2); }      // the sea pouring off its sides
            if (p.rise > .55) { const B = [q.x + fx * 17 * p.S, SEA + .05, q.z + fz * 17 * p.S]; for (const s2 of [-1, 1]) loose.line(B, [B[0] - fx * 8 - fz * s2 * 3.5, SEA + .05, B[2] - fz * 8 + fx * s2 * 3.5], w, k * .5, 1); } } };      // the bow wave
    // A car ferry crossing the fjord ahead of us: waiting by one shore, it sets off as we come up the fjord, crosses the way well ahead of us, and is clear of it by the time we pass, a wake spreading behind.
    QUIET.ferry = { off: [0, 0], r: 0, tall: 12, sight: 1100, wet: true, blind: true, again: 500,
        make(p) { const W = flight.world, [cx, cz, h] = onWay(p.s), [ax, az] = ahead(h), sd = rand() < .5 ? -1 : 1, dx = -az * sd, dz = ax * sd, A = across(W, cx, cz, -dx, -dz).foot, B = across(W, cx, cz, dx, dz).foot;
            if (A === null || B === null || A < 36 || B < 52) return false; const S = 1.3;
            for (let l = -A + 18; l <= B - 18; l += 6) if (W.height(cx + dx * l, cz + dz * l) > SEA - 3) return false;      // open water all the way across
            Object.assign(p, { x: cx, z: cz, cx, cz, dx, dz, S, lat: -A + 18, end: B - 18, go: false, items: [{ m: 'carFerry', x: cx + dx * (-A + 18), z: cz + dz * (-A + 18), y: SEA - .3, s: S, yaw: Math.atan2(dx, -dz), ink: [.9, .95, 1], step: 0 }] }); },
        tick(p, k, dt) { const q = p.items[0], v = 6, gap = p.s - way.at, sp = flight.speed || 50; if (!p.go && 30 - gap / sp * v >= p.lat) p.go = true;      // leave so as to be 30 past the way when we get there
            if (p.go && p.lat < p.end) { p.lat = Math.min(p.end, p.lat + v * dt); const B = [q.x + p.dx * 14.6 * p.S, SEA + .05, q.z + p.dz * 14.6 * p.S], E = [q.x - p.dx * 14.6 * p.S, SEA + .05, q.z - p.dz * 14.6 * p.S];
                for (const s2 of [-1, 1]) { loose.line(B, [B[0] - p.dx * 4 - p.dz * s2 * 2.4, SEA + .05, B[2] - p.dz * 4 + p.dx * s2 * 2.4], INK.w, k * .5, 1); loose.line([E[0] - p.dz * s2 * 4, SEA + .05, E[2] + p.dx * s2 * 4], [E[0] - p.dx * 22 - p.dz * s2 * 9, SEA + .05, E[2] - p.dz * 22 + p.dx * s2 * 9], INK.w, k * .35, 1); } }      // bow wave and the wake spreading behind
            q.x = p.cx + p.dx * p.lat; q.z = p.cz + p.dz * p.lat; q.y = SEA - .3 + Math.sin(flight.time * .8) * .1; } };
    // Longships under oar, one to three in a line, coming down the fjord towards us or rowing on ahead; a wake spreading behind each.
    QUIET.longships = { off: [9, 16], r: 6, tall: 12, sight: 1000, wet: true, blind: true, again: 150,
        make(p) { const n = 1 + Math.floor(rand() * 3), inks = [[.62, .4, .22], [.75, .5, .25], [.55, .35, .2]]; p.toward = rand() < .6; p.v = p.toward ? 6 : flight.speed * .4; p.side = Math.sign(p.off) * (14 + rand() * 6);
            p.items = Array.from({ length: n }, (_, i) => ({ m: 'longship', x: p.x, y: SEA - .5, z: p.z, s: 1.4, yaw: 0, ink: inks[i % 3], step: rand(), at: p.s + (p.toward ? 240 : -30) + i * 34, side: p.side + (i % 2 ? 5 : 0) })); },
        tick(p, k, dt) { const dir = p.toward ? -1 : 1; p.to = Math.max(...p.items.map(q => q.at)) + 40; for (const q of p.items) { q.at += dir * p.v * dt; q.step = (q.step + dt * .45) % 1; const [x, z, h] = onWay(q.at), [ax, az] = ahead(h); Object.assign(q, { x: x - az * q.side, z: z + ax * q.side, yaw: h + (p.toward ? Math.PI : 0), y: SEA - .5 + Math.sin(flight.time * .9 + q.at) * .12 });
            const fx = Math.sin(q.yaw), fz = -Math.cos(q.yaw), back = [q.x - fx * 13, SEA + .1, q.z - fz * 13]; for (const s of [-1, 1]) loose.line([q.x - fx * 9 + fz * s * 2.6, SEA + .1, q.z - fz * 9 - fx * s * 2.6], [back[0] - fx * 14 + fz * s * 9, SEA + .1, back[2] - fz * 14 - fx * s * 9], INK.w, k * .45, 1); } } };      // the wake, a V spreading behind
    // The draugr's ship: a longship of the dead drifting up the fjord towards us out of the dark, flickering green, mist curling round her hull and corpse-lights bobbing about her, gone again once we are by.
    QUIET.ghostShip = { off: [0, 0], r: 0, tall: 2, sight: 700, wet: true, blind: true, again: 700,
        make(p) { const W = flight.world, L = (rand() < .5 ? -1 : 1) * (15 + rand() * 4);
            for (let a = p.s - 60; a <= p.s + 130; a += 15) { const [x, z, h] = onWay(a), [ax, az] = ahead(h); for (const d of [-5, 0, 5]) { const px = x - az * (L + d), pz = z + ax * (L + d); if (W.water(px, pz) - W.height(px, pz) < 2.5) return false; } }      // open water along her course
            p.ship = { m: 'ghostLongship', x: p.x, y: SEA - .5, z: p.z, s: 1.4, yaw: 0, ink: [.35, 1, .65], step: rand(), fade: 0, at: p.s + 90, side: L }; p.items = [p.ship]; p.lights = Array.from({ length: 4 }, () => ({ a: rand() * TAU, r: 9 + rand() * 6, y: 3 + rand() * 5, ph: rand() * TAU })); },
        tick(p, k, dt) { const q = p.ship, T = flight.time; q.at -= 3 * dt; p.to = q.at + 40; q.step = (q.step + dt * .3) % 1; const [x, z, h] = onWay(q.at), [ax, az] = ahead(h);
            Object.assign(q, { x: x - az * q.side, z: z + ax * q.side, yaw: h + Math.PI, y: SEA - .5 + Math.sin(T * .7) * .15 }); const d = q.at - way.at, f = Math.min(smooth(300, 190, d), smooth(-50, -15, d)), fl = f * (.72 + .28 * Math.sin(T * 6.3) * Math.sin(T * 2.1)); q.fade = fl;      // fading in from the dark, flickering, fading out behind us
            if (fl < .02) return; const ghost = [.55, 1, .75];
            for (let i = 0; i < 9; i++) { const a0 = i / 9 * TAU + T * .12, y = SEA + .5 + (i % 3) * .55, R = j => [q.x + Math.cos(a0 + j * .35) * (12 + (i % 2) * 3) * Math.abs(Math.sin(q.yaw)) + Math.cos(a0 + j * .35) * 6 * Math.abs(Math.cos(q.yaw)), y, q.z + Math.sin(a0 + j * .35) * (12 + (i % 2) * 3) * Math.abs(Math.cos(q.yaw)) + Math.sin(a0 + j * .35) * 6 * Math.abs(Math.sin(q.yaw))]; loose.line(R(0), R(1), ghost, k * fl * .3, 1); loose.line(R(1), R(2), ghost, k * fl * .3, 1); }      // mist curling round the hull
            for (const L of p.lights) { const a = L.a + T * .4, c = [q.x + Math.cos(a) * L.r, L.y + SEA + Math.sin(T * 1.3 + L.ph) * .8, q.z + Math.sin(a) * L.r]; for (let i = 0; i < 6; i++) { const b = i / 6 * TAU, e = (i + 1) / 6 * TAU; loose.line([c[0] + Math.cos(b) * .4, c[1] + Math.sin(b) * .4, c[2]], [c[0] + Math.cos(e) * .4, c[1] + Math.sin(e) * .4, c[2]], ghost, k * fl * (.6 + .4 * Math.sin(T * 5 + L.ph)), 1.6); } } } };      // corpse-lights
    // A tall ship under full sail, coming up the fjord towards us or running ahead of us, rolling gently, a wake spreading behind her.
    QUIET.tallShip = { off: [0, 0], r: 0, tall: 2, sight: 1100, wet: true, blind: true, again: 400,
        make(p) { const W = flight.world, L = (rand() < .5 ? -1 : 1) * (15 + rand() * 4), toward = rand() < .65; if (nearIce(W, p)) return false;
            for (let a = p.s - 80; a <= p.s + 320; a += 16) { const [x, z, h] = onWay(a), [ax, az] = ahead(h); for (const d of [-5, 0, 5]) { const px = x - az * (L + d), pz = z + ax * (L + d); if (W.water(px, pz) - W.height(px, pz) < 3) return false; } }      // open water all along her course
            p.items = [{ m: 'tallShip', x: 0, y: SEA - 1.1, z: 0, s: 1.3, yaw: 0, ink: [.75, .45, .2] }]; Object.assign(p, { L, toward, at: p.s + (toward ? 300 : 40), v: toward ? 5 : flight.speed * .45 }); },
        tick(p, k, dt) { const q = p.items[0], dir = p.toward ? -1 : 1; p.at += dir * p.v * dt; p.to = p.at + 60; const [x, z, h] = onWay(p.at), [ax, az] = ahead(h);
            Object.assign(q, { x: x - az * p.L, z: z + ax * p.L, yaw: h + (p.toward ? Math.PI : 0), y: SEA - 1.1 + Math.sin(flight.time * .7) * .15, tip: Math.sin(flight.time * .55) * .02 });
            const fx = Math.sin(q.yaw), fz = -Math.cos(q.yaw), sx = 1.3; for (const sd of [-1, 1]) loose.line([q.x - fx * 9 * sx + fz * sd * 2.8 * sx, SEA + .1, q.z - fz * 9 * sx - fx * sd * 2.8 * sx], [q.x - fx * 34 * sx + fz * sd * 10 * sx, SEA + .1, q.z - fz * 34 * sx - fx * sd * 10 * sx], INK.w, k * .45, 1);
            loose.line([q.x + fx * 15 * sx + fz * 1.5, SEA + .1, q.z + fz * 15 * sx - fx * 1.5], [q.x + fx * 15.8 * sx, SEA + .1, q.z + fz * 15.8 * sx], INK.w, k * .5, 1); loose.line([q.x + fx * 15 * sx - fz * 1.5, SEA + .1, q.z + fz * 15 * sx + fx * 1.5], [q.x + fx * 15.8 * sx, SEA + .1, q.z + fz * 15.8 * sx], INK.w, k * .5, 1); } };      // the wake, and a bow wave
    // A Viking funeral: a longship drifting out down the fjord ablaze, flames running along her deck and up the mast, sparks and smoke rising, the fire's light flickering on the water round her.
    QUIET.funeralShip = { off: [0, 0], r: 0, tall: 2, sight: 1100, wet: true, blind: true, again: 700,
        make(p) { const W = flight.world, L = (rand() < .5 ? -1 : 1) * (15 + rand() * 4); if (nearIce(W, p)) return false;
            for (let a = p.s - 60; a <= p.s + 240; a += 15) { const [x, z, h] = onWay(a), [ax, az] = ahead(h); for (const d of [-4, 0, 4]) { const px = x - az * (L + d), pz = z + ax * (L + d); if (W.water(px, pz) - W.height(px, pz) < 2.5) return false; } }
            p.items = [{ m: 'longshipMoored', x: 0, y: SEA - .5, z: 0, s: 1.4, yaw: 0, ink: [.75, .5, .25] }]; Object.assign(p, { L, at: p.s + 60, turn: (rand() < .5 ? -1 : 1) * (.55 + rand() * .45), em: [], F: Array.from({ length: 13 }, (_, i) => [-7.2 + i * 1.2, (rand() - .5) * 2.2, 2.6 + rand() * 2.8, rand() * TAU]) }); },
        tick(p, k, dt) { const T = flight.time, q = p.items[0]; p.at += 1.2 * dt; p.to = p.at + 60; const [x, z, h] = onWay(p.at), [ax, az] = ahead(h);
            Object.assign(q, { x: x - az * p.L, z: z + ax * p.L, yaw: h + p.turn, y: SEA - .5 + Math.sin(T * .8) * .1 });
            const tongue = (lx, ly, lz, H, ph, w) => { let prev = onModel(q, lx, ly, lz); for (let j = 1; j <= 3; j++) { const v = j / 3, P = onModel(q, lx + .45 * Math.sin(T * 8 + ph + j * 1.3) * v, ly + H * v, lz + .3 * Math.cos(T * 7 + ph * 2 + j) * v); loose.line(prev, P, [[1, .2, .05], [1, .5, .08], [1, .88, .25]][j - 1], k * (1 - v * .25), w); prev = P; } return prev; };
            for (const [lz, lx, H0, ph] of p.F) { const H = H0 * (.7 + .3 * Math.sin(T * 6.5 + ph)), tip = tongue(lx, 1.5, lz, H, ph, 2.6); if (rand() < dt * .9) p.em.push([...tip, (rand() - .5) * 1.5, 3 + rand() * 3, (rand() - .5) * 1.5, 0]); }
            for (const y of [3.5, 6, 8.5]) tongue((rand() - .5) * .3, y, -.4, 1.6 + Math.sin(T * 5 + y) * .5, y, 1.8);      // up the mast
            for (let n = p.em.length - 1; n >= 0; n--) { const P = p.em[n]; P[6] += dt; if (P[6] > 2.6) { p.em.splice(n, 1); continue; } P[0] += P[3] * dt + Math.sin(T * 3 + n) * .03; P[1] += P[4] * dt; P[2] += P[5] * dt; loose.line([P[0], P[1], P[2]], [P[0], P[1] + .3, P[2]], [1, .6, .15], k * (1 - P[6] / 2.6), 1.6); }      // sparks
            puffs(...onModel(q, 0, 7, 0), T, k * .8, { n: 5, rise: 24, size: 5, rate: .13 });
            for (let i = 0; i < 10; i++) { const sd = i % 2 ? 1 : -1, lz = -8 + (i >> 1) * 4, fl = .5 + .5 * Math.sin(T * 9 + i * 2.3), A = onModel(q, sd * (2.4 + fl * .6), 0, lz), B = onModel(q, sd * (4.5 + fl * 2.4), 0, lz + .6 * Math.sin(T * 4 + i)); A[1] = B[1] = SEA + .08; loose.line(A, B, [1, .45, .08], k * .45 * fl, 1.4); } } };      // firelight on the water
    // Kayaks: a few, strung out along the shore, paddling.
    QUIET.kayaks = { off: [20, 28], r: 4, tall: 2, sight: 380, wet: true, blind: true, again: 70,
        make(p) { const n = 2 + Math.floor(rand() * 4), inks = [[1, .85, .2], [.95, .15, .1], [1, .5, .08], [.1, .95, 1]]; p.items = Array.from({ length: n }, (_, i) => ({ m: 'kayak', x: p.x, y: SEA, z: p.z, s: 1.3, yaw: 0, ink: inks[Math.floor(rand() * 4)], step: rand(), at: p.s + i * 7 + rand() * 3, side: p.off + (rand() - .5) * 4 })); p.dir = rand() < .5 ? 1 : -1; },
        tick(p, k, dt) { p.to = Math.max(...p.items.map(q => q.at)) + 30; for (const q of p.items) { q.at += p.dir * 2.2 * dt; const [x, z, h] = onWay(q.at), [ax, az] = ahead(h); Object.assign(q, { x: x - az * q.side, z: z + ax * q.side, yaw: h + (p.dir > 0 ? 0 : Math.PI), y: SEA + Math.sin(flight.time * 2 + q.step * 6) * .05, step: (q.step + dt * .8) % 1 }); } } };
    // A natural rock arch across the sound, the flight passing under it: its ends buried deep in both cliff walls, a few pines growing along the top.
    QUIET.rockArch = { off: [0, 0], r: 3, tall: 2, sight: 1100, wet: true, blind: true, again: 600,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), reach = sd => { const dx = -az * sd, dz = ax * sd; for (let d = 0; d < 150; d += 1) if (W.height(p.x + dx * d, p.z + dz * d) > SEA + 70) return d; return null; };
            const rA = reach(-1), rB = reach(1); if (rA === null || rB === null) return false; const c = (rB - rA) / 2, at = (d, y) => [p.x - az * d, y, p.z + ax * d];
            for (let S = Math.max(40, Math.ceil((rA + rB + 8) / 10) * 10); S <= 180; S += 10) { const U = Math.min(44, Math.max(28, S * .45)), top = U + 11 + 20, ends = [c - S / 2, c + S / 2].map(d => W.height(...[at(d, 0)[0], at(d, 0)[2]]));
                if (ends.some(h => h < SEA + top - 1)) continue; const e = Math.abs(2 * c / S), under = U * (1 - e ** 3); if (under < 26) return false;
                for (let t = -14; t <= 14; t += 7) { const [X, Z] = onWay(p.s + t); if (Math.hypot(X - (p.x + ax * t), Z - (p.z + az * t)) > 4) return false; }      // the way runs straight beneath it
                const [X, , Z] = at(c, 0); p.items = [{ m: 'rockArch' + S, x: X, z: Z, y: SEA, s: 1, yaw: p.h, ink: [.82, .88, 1], step: 0, far: true }];
                for (let i = 0; i < 6; i++) { const lx = (rand() - .5) * S * .75, f = Math.abs(2 * lx / S), y = SEA + U + 11 + f * f * 20 + .4, oz = (rand() - .5) * 7; p.items.push({ m: rand() < .5 ? 'pineYoung' : 'pineBroad', x: X - az * lx + ax * oz, z: Z + ax * lx + az * oz, y, s: .9 + rand() * .5, yaw: rand() * TAU, ink: INK.g, step: 0, far: true }); }
                p.roof = [p.s - 12, p.s + 12, SEA + under - 1.5]; p.to = p.s + 30; return; }
            return false; } };
    // A suspension bridge hung across the fjord high above the water: two towers at the cliff feet, the deck running into the rock either side.
    QUIET.fjordBridge = { off: [0, 0], r: 3, tall: 2, sight: 1300, wet: true, blind: true, again: 300,
        make(p) { const W = flight.world, [ax, az] = ahead(p.h), deck = SEA + 78, sides = [-1, 1].map(s => { const dx = -az * s, dz = ax * s; let foot = null, rock = null; for (let d = 0; d < 160; d += 1) { const h = W.height(p.x + dx * d, p.z + dz * d); if (foot === null && h > SEA + .5) foot = d; if (h > deck) { rock = d; break; } } return { s, foot, rock }; });
            p.items = []; if (sides.some(q => q.foot === null || q.rock === null)) { p.dead = true; return; } Object.assign(p, { sides, deck, ax, az }); },
        tick(p, k, dt) { if (p.dead) return; const { ax, az, deck } = p, at = (d, y) => [p.x - az * d, y, p.z + ax * d], ink = [1, .3, .15], grey = [.85, .88, 1], L = (a, b, c = grey, w = 1.3) => loose.line(a, b, c, k, w);
            const A = p.sides[0], B = p.sides[1], a = -A.rock - 1, b = B.rock + 1, ta = -(A.foot + 1), tb = B.foot + 1, top = deck + 34;
            for (const o of [-2.2, 2.2]) { const off = (q, oo) => [q[0] + ax * oo, q[1], q[2] + az * oo]; L(off(at(a, deck), o), off(at(b, deck), o)); }      // the deck's two edges
            for (let d = Math.ceil(a / 5) * 5; d <= b; d += 5) L([p.x - az * d - ax * 2.2, deck, p.z + ax * d - az * 2.2], [p.x - az * d + ax * 2.2, deck, p.z + ax * d + az * 2.2]);
            for (const t of [ta, tb]) for (const o of [-2.6, 2.6]) { const f = at(t, SEA), u = at(t, top); L([f[0] + ax * o, f[1], f[2] + az * o], [u[0] + ax * o, u[1], u[2] + az * o], ink, 1.8); for (const y of [deck + 1, deck + 18, top]) { const q = at(t, y); L([q[0] - ax * 2.6, y, q[2] - az * 2.6], [q[0] + ax * 2.6, y, q[2] + az * 2.6], ink, 1.8); } }      // the towers, red
            for (const o of [-2.4, 2.4]) { const pts = []; const sag = d => { if (d < ta) return mix(deck + 8, top, (d - a) / (ta - a)); if (d > tb) return mix(top, deck + 8, (d - tb) / (b - tb)); const u = (d - ta) / (tb - ta); return top - (top - deck - 2) * (1 - (2 * u - 1) ** 2); };
                for (let d = a; d <= b + .01; d += (b - a) / 30) pts.push(at(d, sag(d))); for (let i = 1; i < pts.length; i++) L([pts[i - 1][0] + ax * o, pts[i - 1][1], pts[i - 1][2] + az * o], [pts[i][0] + ax * o, pts[i][1], pts[i][2] + az * o], grey, 1.2);      // the main cables
                for (let d = ta + 4; d < tb; d += 4) { const q = at(d, sag(d)); L([q[0] + ax * o, q[1], q[2] + az * o], [q[0] + ax * o, deck, q[2] + az * o], grey, .9); } } } };      // and the hangers
// A fisherman sitting out in his rowing boat on still water near the way, rocking gently, rings spreading from his float, now and then a bite tugging it under.
QUIET.dory = { off: [16, 26], r: 6, tall: 3, sight: 380, wet: true, again: 140,
    make(p) { const W = flight.world, w = W.water(p.x, p.z); if (W.height(p.x, p.z) > w - 2) return false;
        for (let a = 0; a < 8; a++) if (W.height(p.x + Math.cos(a / 8 * TAU) * 6, p.z + Math.sin(a / 8 * TAU) * 6) > w - 1) return false;
        const S = 1.3; p.items = [{ m: 'fishingDory', x: p.x, z: p.z, y: w - .35 * S, s: S, yaw: rand() * TAU, ink: [.95, .22, .15], step: rand() }]; Object.assign(p, { w, S, rings: [], bite: 5 + rand() * 6, drops: [] }); },
    tick(p, k, dt) { const T = flight.time, q = p.items[0], white = [.85, .97, 1]; q.y = p.w - .35 * p.S + Math.sin(T * 1.3 + p.x) * .05;
        const fl = onModel(q, 2.95, .2, .2); p.bite -= dt; if (rand() < dt * .7) p.rings.push([fl[0], fl[2], 0]);
        if (p.bite < 0) { p.bite = 7 + rand() * 9; for (let j = 0; j < 10; j++) p.drops.push({ x: fl[0], y: p.w, z: fl[2], vx: (rand() - .5) * 2.5, vy: 2.5 + rand() * 2, vz: (rand() - .5) * 2.5 }); p.rings.push([fl[0], fl[2], 0], [fl[0], fl[2], -.3]); }      // a bite
        for (const r of p.rings) { r[2] += dt; if (r[2] < 0) continue; const rad = .2 + r[2] * .9, a = 1 - r[2] / 2.4; const pts = Array.from({ length: 11 }, (_, i) => [r[0] + Math.cos(i / 10 * TAU) * rad, p.w + .04, r[1] + Math.sin(i / 10 * TAU) * rad]); for (let i = 1; i < pts.length; i++) loose.line(pts[i - 1], pts[i], white, k * a * .55, 1.1); }
        p.rings = p.rings.filter(r => r[2] < 2.4);
        for (const d of p.drops) { d.vy -= 12 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; loose.line([d.x, d.y, d.z], [d.x - d.vx * .04, d.y - d.vy * .04, d.z - d.vz * .04], white, k * .8, 1.3); }
        p.drops = p.drops.filter(d => d.y > p.w); } };
// A small herd of reindeer on a strip of flat shore beside the fjord, grazing, then ambling a little way along the water's edge and grazing again.
QUIET.shoreReindeer = { off: [0, 0], r: 0, tall: 6, sight: 600, wet: true, blind: true, again: 150,
    make(p) { const W = flight.world, [ax, az] = ahead(p.h), sides = rand() < .5 ? [1, -1] : [-1, 1], near = [...W.landmarks.values()].filter(L => L && L.items && Math.hypot(L.x - p.x, L.z - p.z) < 160).flatMap(L => L.items), land = (x, z) => { const g = W.height(x, z); return g > SEA + .3 && g < SEA + 7 && !near.some(q => Math.hypot(q.x - x, q.z - z) < 7 * Math.max(1, q.s || 1)) ? g : null; };
        for (const sd of sides) { const dx = -az * sd, dz = ax * sd; let d = 10; while (d < 55 && W.height(p.x + dx * d, p.z + dz * d) < SEA + .3) d += 1; if (d >= 55) continue;
            const cx = p.x + dx * (d + 5), cz = p.z + dz * (d + 5), g = land(cx, cz); if (g === null) continue; let ok = true;
            for (let a = 0; a < 8 && ok; a++) { const h = land(cx + Math.cos(a / 8 * TAU) * 5, cz + Math.sin(a / 8 * TAU) * 5); if (h === null && W.height(cx + Math.cos(a / 8 * TAU) * 5, cz + Math.sin(a / 8 * TAU) * 5) > SEA) ok = false; else if (h !== null && Math.abs(h - g) > 2) ok = false; }
            if (!ok) continue; const n = 4 + Math.floor(rand() * 4); p.items = [];
            for (let i = 0; i < n * 12 && p.items.length < n; i++) { const x = cx + (rand() - .5) * 8 + ax * (rand() - .5) * 16, z = cz + (rand() - .5) * 8 + az * (rand() - .5) * 16, h = land(x, z); if (h === null || p.items.some(q => Math.hypot(q.x - x, q.z - z) < 4.5)) continue;
                p.items.push({ m: 'reindeer', x, z, y: h - .1, s: .95 * (.82 + rand() * .2), yaw: Math.atan2(ax, -az) + (rand() - .5) * 1.4, ink: [.95, .62, .3], step: rand(), wait: 2 + rand() * 6, go: 0 }); }
            if (p.items.length < 3) continue; Object.assign(p, { ax, az, land }); return; }
        return false; },
    tick(p, k, dt) { const W = flight.world;
        for (const q of p.items) { if (q.wait > 0) { q.wait -= dt; if (q.wait <= 0) { q.go = 2 + rand() * 4; q.yaw += (rand() - .5) * 1.2; } continue; }      // grazing, then off a few steps
            const vx = Math.sin(q.yaw), vz = -Math.cos(q.yaw), v = 1.4, nx = q.x + vx * v * dt, nz = q.z + vz * v * dt, h = p.land(nx + vx * 2, nz + vz * 2);
            if (h === null) { q.yaw += Math.PI * (.6 + rand() * .5); continue; }      // the water's edge, or too steep: turn back
            q.x = nx; q.z = nz; q.y = W.height(q.x, q.z) - .1; q.step = (q.step + dt * v / (4.47 * q.s)) % 1; q.go -= dt; if (q.go <= 0) q.wait = 3 + rand() * 7; } } };
// A cruise liner sailing slowly up or down the fjord, towering over the water beside the way, her windows lit.
QUIET.cruiseShip = { off: [10, 16], r: 10, tall: 26, sight: 1500, wet: true, blind: true, again: 500,
    make(p) { const W = flight.world; p.toward = rand() < .6; p.along = p.s + (p.toward ? 320 : -60); p.v = p.toward ? 6 : flight.speed * .5; p.side = Math.sign(p.off) * 21;
        for (let d = -40; d <= 40; d += 10) { const [x, z, h] = onWay(p.s + d), [ax, az] = ahead(h); for (const o of [p.side - 9, p.side + 9]) if (W.height(x - az * o, z + ax * o) > SEA - 3) return false; }      // room for her beam all along
        p.items = [{ m: 'cruiseShip', x: p.x, y: SEA - .2, z: p.z, s: 1, yaw: 0, ink: [.2, .42, 1], step: 0 }]; },
    tick(p, k, dt) { p.along += (p.toward ? -1 : 1) * p.v * dt; p.to = p.along + 60; const [x, z, h] = onWay(p.along), [ax, az] = ahead(h), q = p.items[0]; Object.assign(q, { x: x - az * p.side, z: z + ax * p.side, yaw: h + (p.toward ? Math.PI : 0), y: SEA - .2 + Math.sin(flight.time * .5) * .1 }); wash(q, 2 * MODELS.cruiseShip.wide, 13, k); } };
// A sauna on the shore with its jetty out over the fjord, smoke from the stove pipe, and bathers taking turns: out of the door, along the jetty, a leap off the end, a swim back to the ladder, and in again.
QUIET.sauna = { off: [0, 0], r: 0, tall: 4, sight: 500, wet: true, blind: true, again: 300,
    make(p) { const W = flight.world, coves = [...W.landmarks.values()].filter(L => L && L.fjord && L.built && L.items && Math.hypot(L.x - p.x, L.z - p.z) < 240);      // on the shore of a cove, by the village
        for (const L of coves) for (let k = 0; k < 80; k++) { const a = rand() * TAU, d = Math.sqrt(rand()) * L.flat * .9, hx = L.x + Math.cos(a) * d, hz = L.z + Math.sin(a) * d, w = width(W, hx, hz), dp = fromWay(hx, hz);
            if (dp < w + 4 || dp > w + 10 || Math.abs(W.height(hx, hz) - L.y) > 1 || L.items.some(q => Math.hypot(q.x - hx, q.z - hz) < 15)) continue;
            let wi = 0, best = 1e12; way.points.forEach((q, i) => { const e = (q[0] - hx) ** 2 + (q[1] - hz) ** 2; if (e < best) { best = e; wi = i; } }); const wp = way.points[wi], along = (wi + way.first) * STEP, jl = Math.sqrt(best), jx = (wp[0] - hx) / jl, jz = (wp[1] - hz) / jl; if (along < way.at + 150) continue;      // a cove still ahead
            if ([5, 9, 13].some(t => W.height(hx + jx * t, hz + jz * t) > SEA - .2)) continue;      // water under the jetty
            const g = L.y, yaw = Math.atan2(jx, -jz), hut = { m: 'saunaJetty', x: hx, z: hz, y: g, s: 1, yaw, ink: [.95, .2, .12], step: 0 }; p.items = [hut];
            p.folk = Array.from({ length: 3 }, (_, i) => ({ m: 'batherRun', x: hx, y: g, z: hz, s: 1, yaw, ink: [1, 1, 1], step: rand(), show: false, now: 'in', left: 1 + i * 3.5 + rand() * 2 })); p.items.push(...p.folk);
            Object.assign(p, { hut, g, rings: [], drops: [], to: along + 40 }); return; }
        return false; },
    tick(p, k, dt) { const H = p.hut, at = z => onModel(H, 0, .3, z), door = at(-1.6), end = at(-9.8), dive = onModel(H, 0, 0, -13), ladder = onModel(H, 1.2, 0, -10.2), splash = (x, z) => { p.rings.push([x, z, 0]); for (let j = 0; j < 9; j++) p.drops.push({ x, y: SEA, z, vx: (rand() - .5) * 2.5, vy: 2.5 + rand() * 2.5, vz: (rand() - .5) * 2.5 }); };
        puffs(...onModel(H, 1, 4.1, .6), flight.time, k * .6, { n: 3, rate: .2, rise: 5, size: .9 });
        for (const q of p.folk) { q.left -= dt; const go = (A, B, u) => { q.x = mix(A[0], B[0], u); q.z = mix(A[2], B[2], u); q.y = mix(A[1], B[1], u); };
            if (q.now === 'in') { q.show = false; if (q.left < 0) { q.now = 'run'; q.t = 0; } continue; }
            q.show = true; q.t += dt;
            if (q.now === 'run') { q.m = 'batherRun'; q.yaw = H.yaw; q.step = (q.step + dt * 1.6) % 1; const u = Math.min(1, q.t / 2.6); go(door, end, u); if (u >= 1) { q.now = 'jump'; q.t = 0; } }
            else if (q.now === 'jump') { q.m = 'batherJump'; const u = Math.min(1, q.t / .8); go(end, [dive[0], SEA - .3, dive[2]], u); q.y += 4 * 1.6 * u * (1 - u); if (u >= 1) { splash(q.x, q.z); q.now = 'swim'; q.t = 0; } }
            else if (q.now === 'swim') { q.m = 'batherSwim'; q.yaw = H.yaw + Math.PI; q.step = (q.step + dt * .7) % 1; const u = Math.min(1, q.t / 4); go([dive[0], SEA, dive[2]], [ladder[0], SEA, ladder[2]], u); if (u >= 1) { q.now = 'climb'; q.t = 0; } }
            else if (q.now === 'climb') { q.m = 'batherRun'; q.step = .25; const u = Math.min(1, q.t / 1.5); go([ladder[0], SEA - 1, ladder[2]], [ladder[0], H.y + .3, ladder[2]], u); if (u >= 1) { q.now = 'walk'; q.t = 0; } }
            else if (q.now === 'walk') { q.m = 'batherRun'; q.yaw = H.yaw + Math.PI; q.step = (q.step + dt * .9) % 1; const u = Math.min(1, q.t / 5); go(end, door, u); if (u >= 1) { q.now = 'in'; q.left = 4 + rand() * 6; q.show = false; } } }
        for (const r of p.rings) { r[2] += dt; const rad = .3 + r[2] * 1.4, a = 1 - r[2] / 1.6; for (let i = 0; i < 10; i++) loose.line([r[0] + Math.cos(i / 10 * TAU) * rad, SEA + .05, r[1] + Math.sin(i / 10 * TAU) * rad], [r[0] + Math.cos((i + 1) / 10 * TAU) * rad, SEA + .05, r[1] + Math.sin((i + 1) / 10 * TAU) * rad], INK.w, k * a * .6, 1.1); }
        p.rings = p.rings.filter(r => r[2] < 1.6);
        for (const d of p.drops) { d.vy -= 12 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; loose.line([d.x, d.y, d.z], [d.x - d.vx * .04, d.y - d.vy * .04, d.z - d.vz * .04], INK.w, k * .8, 1.2); }
        p.drops = p.drops.filter(d => d.y > SEA); } };
// Big-wall climbers camped on a sheer cliff: three portaledges hung one above another high on the face, their doorways lamp-lit, and a climber working up the rope between them.
QUIET.portaledges = { off: [18, 30], r: 3, tall: 2, sight: 750, wet: true, blind: true, again: 500,
    make(p) { const W = flight.world, [ax, az] = ahead(p.h), out = Math.sign(p.off) || 1, dx = -az * out, dz = ax * out; if (nearIce(W, p)) return false;
        const { foot, top, face: prof } = across(W, p.x, p.z, dx, dz); if (foot === null || top === null || prof.length < 6) return false;
        const H = prof[prof.length - 1][1] - prof[0][1]; if (H < 70) return false;
        const at = (u, side, off = 1) => { const f = u * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(f)), t = f - i, a = prof[i], b = prof[i + 1]; return [mix(a[0], b[0], t) - dx * off + ax * side, mix(a[1], b[1], t), mix(a[2], b[2], t) - dz * off + az * side]; };
        const yaw = Math.atan2(dx, -dz), tents = [[1, .45, .1], [1, .85, .1], [1, .22, .15]], per = 1 / Math.hypot(prof[prof.length - 1][0] - prof[0][0], H, prof[prof.length - 1][2] - prof[0][2]);
        p.ledges = [[.48, -6], [.6, 4], [.72, -3]].map(([u, side], i) => { const [x, y, z] = at(u, side, 1.7); return { m: 'portaledge', x, y, z, s: 3, yaw, ink: tents[i], step: 0, far: true }; });
        if (p.ledges.some(q => q.y < SEA + 32)) return false;
        const j = Math.floor(rand() * 4), jackets = [[1, .2, .12], [1, .85, .1], [.2, .5, 1], [1, .45, .1]];
        p.climber = { m: 'iceClimber', x: 0, y: 0, z: 0, s: 2.4, yaw, ink: jackets[j], step: 0, u: .5, side: 4, far: true }; p.items = [...p.ledges, p.climber]; Object.assign(p, { at, per }); },
    tick(p, k, dt) { const c = p.climber; c.u = Math.min(.57, c.u + p.per * .45 * dt); const [x, y, z] = p.at(c.u, c.side, .8); Object.assign(c, { x, y, z }); c.step = (c.step + dt * (c.u < .57 ? .5 : 0)) % 1;
        const hang = q => [q.x, q.y + 2.5 * q.s, q.z], a = p.ledges[0], b = p.ledges[1]; loose.line([x, y + 2.4, z], hang(b), [1, 1, 1], k * .6, 1); loose.line([x, y + .8, z], [a.x, a.y, a.z], [1, 1, 1], k * .6, 1); } };      // the rope, up to the next ledge and down to the last
// A frozen waterfall: a curtain of blue-white ice hanging down the cliff, bulging in bands, icicles fringing its lip; two climbers roped together working up it, axes swinging, chips of ice falling.
QUIET.iceClimb = { off: [18, 30], r: 3, tall: 2, sight: 700, wet: true, blind: true, again: 180,
    make(p) { const W = flight.world, [ax, az] = ahead(p.h), out = Math.sign(p.off) || 1, dx = -az * out, dz = ax * out; if (nearIce(W, p)) return false;
        const { foot, top, face: prof } = across(W, p.x, p.z, dx, dz); if (foot === null || top === null || prof.length < 4) return false;
        const H = prof[prof.length - 1][1] - prof[0][1]; if (H < 24) return false;
        const at = (u, side, off = 1) => { const f = u * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(f)), t = f - i, a = prof[i], b = prof[i + 1]; return [mix(a[0], b[0], t) - dx * off + ax * side, mix(a[1], b[1], t), mix(a[2], b[2], t) - dz * off + az * side]; };
        const wide = 9 + rand() * 5, yaw = Math.atan2(dx, -dz), jackets = [[1, .2, .12], [1, .85, .1], [.2, .5, 1], [1, .45, .1]], j = Math.floor(rand() * 4);
        const lead = { m: 'iceClimber', x: 0, y: 0, z: 0, s: 2, yaw, ink: jackets[j], step: 0, u: .3 + rand() * .2, rate: 1 }, second = { m: 'iceClimber', x: 0, y: 0, z: 0, s: 2, yaw, ink: jackets[(j + 1 + Math.floor(rand() * 3)) % 4], step: .5, u: 0, rate: .8 };
        const per = 1 / Math.hypot(prof[prof.length - 1][0] - prof[0][0], H, prof[prof.length - 1][2] - prof[0][2]); second.u = lead.u - 6 * per; p.items = [lead, second]; Object.assign(p, { at, wide, lead, second, chips: [], seed: rand() * 99, dx, dz, per }); },      // the second six along below the leader
    tick(p, k, dt) { const ice = [.55, .92, 1], at = p.at, w = p.wide, n = 10, sd = p.seed;
        for (let j = 0; j < n; j++) { const side = (j / (n - 1) - .5) * w; let last = null; for (let i = 0; i <= 16; i++) { const u = i / 16, q = at(u, side * (.75 + .35 * u) + Math.sin(u * 9 + j * 2 + sd) * .8, 1 + 1.4 * Math.sin(u * 11 + j * .7 + sd) ** 2); if (last) loose.line(last, q, ice, k * .85, 1.5); last = q; } }      // the ice curtain
        for (let i = 1; i < 9; i++) { const u = i / 9 + Math.sin(i * 3.1 + sd) * .03; let last = null; for (let j = 0; j <= 6; j++) { const q = at(u, (j / 6 - .5) * w * (.75 + .35 * u), 1.6 + 1.2 * Math.sin(j / 6 * Math.PI)); if (last) loose.line(last, q, ice, k * .55, 1.2); last = q; } }      // bulging bands
        const lip = at(1, 0, .8); for (let j = 0; j < 9; j++) { const q = at(1, (j / 8 - .5) * w * 1.1, 1.2); loose.line(q, [q[0], q[1] - 1.5 - (j * 7 % 5) * .5, q[2]], ice, k, 1.3); }      // icicles at the lip
        for (const q of [p.lead, p.second]) { q.step = (q.step + dt * .55 * q.rate) % 1; q.u = Math.min(.9, q.u + dt * .18 * p.per * q.rate); const P = at(q.u, q === p.lead ? .6 : -.6, 1.4); q.x = P[0]; q.y = P[1]; q.z = P[2];
            if (rand() < dt * 1.5) for (let c = 0; c < 3; c++) p.chips.push({ x: q.x + (rand() - .5), y: q.y + 3, z: q.z + (rand() - .5), vy: 0, age: 0 }); }      // chips of ice from the axes
        const A = [p.lead.x, p.lead.y + 1.4, p.lead.z], B = [p.second.x, p.second.y + 1.4, p.second.z], mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 1.2, (A[2] + B[2]) / 2]; loose.line(A, mid, [1, .85, .2], k, 1.2); loose.line(mid, B, [1, .85, .2], k, 1.2);      // the rope
        for (const c of p.chips) { c.age += dt; c.vy -= 14 * dt; c.y += c.vy * dt; loose.line([c.x, c.y, c.z], [c.x, c.y + .35, c.z], ice, k * Math.max(0, 1 - c.age / 1.6), 1.2); } p.chips = p.chips.filter(c => c.age < 1.6); } };
// A cliff rescue: a helicopter hovering off the cliff face, its searchlight on two people stranded on a ledge, the winchman going down on the cable and bringing them up one at a time, snow whirling in the downwash; then it peels away.
QUIET.heliRescue = { off: [18, 30], r: 3, tall: 2, sight: 900, wet: true, blind: true, again: 300,
    make(p) { const W = flight.world, [ax, az] = ahead(p.h), out = Math.sign(p.off) || 1, dx = -az * out, dz = ax * out;
        const { foot, top, prof, face } = across(W, p.x, p.z, dx, dz); if (foot === null || top === null || prof.length < 8) return false;
        const lip = face[face.length - 1], bench = lip && face.length < prof.length - 4 && lip[1] > SEA + 20 && lip[1] < SEA + 62, i = Math.floor(prof.length * (.35 + rand() * .2)), P = bench ? lip : prof[i]; if (!bench && (P[1] < SEA + 18 || P[1] > SEA + 70)) return false;
        const L = bench ? [P[0] + dx * 1.2, W.height(P[0] + dx * 1.2, P[2] + dz * 1.2), P[2] + dz * 1.2] : [P[0] - dx * 1, P[1], P[2] - dz * 1], H = [P[0] - dx * 10, P[1] + 13, P[2] - dz * 10];
        if (fromWay(H[0], H[2]) < 14 || H[1] < W.height(H[0], H[2]) + 8) return false;
        for (const Q of prof) if (Q[1] > L[1] && Q[1] < H[1] + 4 && (Q[0] - H[0]) * dx + (Q[2] - H[2]) * dz < 8.8) return false;      // room for the rotor
        const heli = { m: 'rescueHeli', x: H[0], y: H[1], z: H[2], s: 1, yaw: Math.atan2(ax, -az), ink: [1, .15, .12], step: 0 }; const side = onModel(heli, 3, 0, 0); if ((side[0] - H[0]) * dx + (side[2] - H[2]) * dz < 0) heli.yaw += Math.PI;      // the door towards the cliff
        const man = { m: 'batherJump', x: 0, y: 0, z: 0, s: 1.3, yaw: Math.atan2(-dx, dz), ink: [1, .5, .1], step: 0, show: false }, folk = [-1.2, 1.1].map(o => ({ m: 'batherJump', x: L[0] + ax * o, y: L[1], z: L[2] + az * o, s: 1.3, yaw: Math.atan2(-dx, dz), ink: [1, .9, .2], step: 0 }));
        p.items = [heli, man, ...folk]; Object.assign(p, { heli, man, folk, L, H, dx, dz, ax, az, now: 'down', tt: rand() * 3, who: 0, swirl: rand() * 9 }); },
    tick(p, k, dt) { const T = flight.time, h = p.heli, L = p.L, man = p.man; p.tt += dt;
        h.step = (h.step + dt * 2.4) % 1; if (p.now !== 'away') { h.y = p.H[1] + Math.sin(T * .8) * .4; h.tip = Math.sin(T * .6) * .03; }
        const C = onModel(h, 2.9, 3.1, -.8), lerp = (u, a, b) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)], put = (o, P) => { o.x = P[0]; o.y = P[1]; o.z = P[2]; }, person = p.folk[p.who];
        if (p.now === 'down') { man.show = true; const u = Math.min(1, p.tt / 5), at = lerp(u, [C[0], C[1] - 2.2, C[2]], L); put(man, at); if (u >= 1) { p.now = 'hook'; p.tt = 0; } }
        else if (p.now === 'hook') { Object.assign(man, { x: L[0], y: L[1], z: L[2] }); if (person) Object.assign(person, { x: L[0] + p.ax * .5, z: L[2] + p.az * .5 }); if (p.tt > 2.5) { p.now = 'up'; p.tt = 0; } }
        else if (p.now === 'up') { const u = Math.min(1, p.tt / 5), at = lerp(u, L, [C[0], C[1] - 2.2, C[2]]); put(man, at); if (person) Object.assign(person, { x: at[0] + .4, y: at[1] - 1.6, z: at[2] }); if (u >= 1) { man.show = false; if (person) person.show = false; p.who++; p.now = p.who < p.folk.length ? 'wait' : 'away'; p.tt = 0; } }
        else if (p.now === 'wait') { if (p.tt > 2) { p.now = 'down'; p.tt = 0; } }
        else { const u = p.tt; h.x -= p.dx * dt * u * 3 - p.ax * dt * u * 6; h.z -= p.dz * dt * u * 3 - p.az * dt * u * 6; h.y += dt * u * 2.5; h.tip = Math.min(.25, u * .08); }      // peeling away
        if (man.show) loose.line(C, [man.x, man.y + 2.4, man.z], INK.w, k * .9, 1.1);      // the cable
        if (p.now !== 'away') { const b = onModel(h, 0, .3, -3.5); for (const o of [-2, 2]) loose.line(b, [L[0] + p.ax * o, L[1] + .2, L[2] + p.az * o], [1, .95, .6], k * .3, 1.6);      // the searchlight
            for (let i = 0; i < 8; i++) { const a = T * 2.2 + i / 8 * TAU + p.swirl, r = 2 + (i % 3), q = [L[0] + Math.cos(a) * r, L[1] + .6 + (i % 4) * .5, L[2] + Math.sin(a) * r]; loose.line(q, [q[0] - Math.sin(a) * .7, q[1] + .1, q[2] + Math.cos(a) * .7], INK.w, k * .55, 1.1); } }      // snow whirling in the downwash
        loose.line([L[0] - p.ax * 2.6 + p.dx * .6, L[1] - .05, L[2] - p.az * 2.6 + p.dz * .6], [L[0] + p.ax * 2.6 + p.dx * .6, L[1] - .05, L[2] + p.az * 2.6 + p.dz * .6], [.75, .8, .9], k * .7, 1.3); } };      // the ledge
// A troll asleep in the cliff: a stone face sunk in the rock above the water. As we come up the fjord it opens its yellow eyes, shaking loose a patter of stones, and watches us go by; once we are past it settles back to sleep.
QUIET.cliffFace = { off: [18, 30], r: 3, tall: 2, sight: 700, wet: true, blind: true, again: 300,
    make(p) { const W = flight.world, [ax, az] = ahead(p.h), out = Math.sign(p.off) || 1, dx = -az * out, dz = ax * out, S = 1.5; if (nearIce(W, p)) return false;
        const at = (o, y) => { const { prof } = across(W, p.x + ax * o, p.z + az * o, dx, dz); const P = prof.find(P => P[1] >= y); return P ? (P[0] - p.x - ax * o) * dx + (P[2] - p.z - az * o) * dz : null; };      // how far across the rock face reaches this height
        const mid = SEA + 27, d0 = at(0, mid), lo = at(0, mid - 12), hi = at(0, mid + 13); if (d0 === null || lo === null || hi === null || hi - lo > 13 || hi - lo < 0) return false;
        for (const o of [-12, 12]) { const d = at(o, mid); if (d === null || Math.abs(d - d0) > 4) return false; }      // a broad, even wall
        const x = p.x + dx * (d0 - .5), z = p.z + dz * (d0 - .5); if (fromWay(x, z) < 14) return false;
        const face = { m: 'trollFace', x, y: mid, z, s: S, yaw: Math.atan2(-dx, dz), tip: Math.atan2(hi - lo, 25), ink: [.75, .8, .92], step: 0 };
        p.items = [face]; Object.assign(p, { face, ax, az, u: 0, woke: false, stones: [], rings: [] }); },
    tick(p, k, dt) { const f = flight, q = p.face, lead = p.s - way.at, want = lead < 260 && lead > -40 ? 1 : 0;
        p.u += Math.sign(want - p.u) * Math.min(Math.abs(want - p.u), dt * (want ? .9 : .4)); q.step = Math.min(15, Math.floor(p.u * 16)) / 16;
        if (p.u > .3 && !p.woke) { p.woke = true; for (let i = 0; i < 14; i++) { const P = onModel(q, (rand() - .5) * 14, 6.5 + rand(), -1.8); p.stones.push({ x: P[0], y: P[1], z: P[2], vx: (rand() - .5) * 2, vy: rand() * 2, vz: (rand() - .5) * 2, wait: rand() * .8 }); } }      // shaking loose some stones
        for (const s of p.stones) { if ((s.wait -= dt) > 0) continue; s.vy -= 20 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (s.y > SEA) loose.line([s.x, s.y, s.z], [s.x - s.vx * .04, s.y - s.vy * .04 + .4, s.z - s.vz * .04], [.75, .8, .92], k, 1.4); else if (!s.wet) { s.wet = true; p.rings.push([s.x, s.z, 0]); } }
        for (const r of p.rings) { r[2] += dt; const R = .4 + r[2] * 3, a = 1 - r[2] / 1.4; if (a > 0) for (let i = 0; i < 10; i++) { const b = i / 10 * TAU, c = (i + 1) / 10 * TAU; loose.line([r[0] + Math.cos(b) * R, SEA + .05, r[1] + Math.sin(b) * R], [r[0] + Math.cos(c) * R, SEA + .05, r[1] + Math.sin(c) * R], INK.w, k * a * .7, 1.1); } }
        if (p.u > .25) { const rx = Math.cos(q.yaw), rz = Math.sin(q.yaw), look = clamp(((f.x - q.x) * rx + (f.z - q.z) * rz) / Math.max(30, Math.hypot(f.x - q.x, f.z - q.z)) * 1.6, -1, 1);      // the pupils follow us
            for (const sx of [-1, 1]) { const A = onModel(q, sx * 4.2 + look * .55, 3.5 - .55 * p.u, -1.05), B = onModel(q, sx * 4.2 + look * .55, 3.5 + .7 * p.u, -1.05); loose.line(A, B, [1, .95, .5], k * smooth(.25, .6, p.u), 2.4); } } } };
// Midsummer night: on the beach of a cove a tall tower of logs ablaze, flames leaping, sparks going up into the dusk, its glow shimmering across the water, and a ring of villagers in their best dancing round it hand in hand.
QUIET.midsummer = { off: [0, 0], r: 0, tall: 8, sight: 600, wet: true, blind: true, again: 360,
    make(p) { const W = flight.world, near = [...W.landmarks.values()].filter(L => L && L.items && Math.hypot(L.x - p.x, L.z - p.z) < 420), coves = near.filter(L => L.fjord && L.built && Math.hypot(L.x - p.x, L.z - p.z) < 260), all = near.flatMap(L => L.items);      // only coves whose houses are up
        for (const L of coves) for (let k = 0; k < 90; k++) { const a = rand() * TAU, d = Math.sqrt(rand()) * L.flat * .9, hx = L.x + Math.cos(a) * d, hz = L.z + Math.sin(a) * d, w = width(W, hx, hz), dp = fromWay(hx, hz);
            if (near.some(M => M.fjord && !M.built && Math.hypot(M.x - hx, M.z - hz) < 160) || dp < w + 6 || dp > w + 20 || all.some(q => Math.hypot(q.x - hx, q.z - hz) < 9.5 + (MODELS[q.m]?.wide || 8) * q.s * .5)) continue;      // the dancers clear of every house
            let flat = true; for (let i = 0; i < 10 && flat; i++) { const b = i / 10 * TAU, h = W.height(hx + Math.cos(b) * 8, hz + Math.sin(b) * 8); flat = h > SEA + .2 && Math.abs(h - L.y) < 1.6; } if (!flat || Math.abs(W.height(hx, hz) - L.y) > 1) continue;
            let wi = 0, best = 1e12; way.points.forEach((q, i) => { const e = (q[0] - hx) ** 2 + (q[1] - hz) ** 2; if (e < best) { best = e; wi = i; } }); const wp = way.points[wi], along = (wi + way.first) * STEP; if (along < way.at + 150) continue;      // a cove still ahead
            const g = L.y, pyre = { m: 'midsummerPyre', x: hx, z: hz, y: g, s: 1.2, yaw: rand() * TAU, ink: [.75, .8, .92], step: 0 }, cols = [[1, .2, .15], [1, 1, 1], [.25, .5, 1], [1, .85, .2]];
            p.folk = Array.from({ length: 10 }, (_, i) => ({ m: 'ringDancer', x: hx, y: g, z: hz, s: 1.35, yaw: 0, ink: cols[i % 4], step: rand(), a0: i / 12 * TAU }));
            p.items = [pyre, ...p.folk]; Object.assign(p, { pyre, g, hx, hz, jx: (wp[0] - hx) / Math.sqrt(best), jz: (wp[1] - hz) / Math.sqrt(best), sparks: [], to: along + 40 }); return; }
        return false; },
    tick(p, k, dt) { const T = flight.time, g = p.g, top = g + 10.6, F = [[1, .55, .1], [1, .85, .25], [1, .3, .08]];
        p.folk.forEach((q, i) => { const a = q.a0 + T * .32, R = 7.6; q.x = p.hx + Math.cos(a) * R; q.z = p.hz + Math.sin(a) * R; q.yaw = Math.atan2(-Math.cos(a), Math.sin(a)); q.step = (q.step + dt * 1.4) % 1; });      // round and round
        p.folk.forEach((q, i) => { const n = p.folk[(i + 1) % p.folk.length]; loose.line(onModel(q, .8, 1.12, 0), onModel(n, -.8, 1.12, 0), q.ink, k * .9, 1.2); });      // hand in hand
        for (let i = 0; i < 16; i++) { const b = i / 16 * TAU + T * .4, r = 2.1 + Math.sin(T * 3 + i) * .5, h = 4 + 7 * (.5 + .5 * Math.sin(T * 5.3 + i * 2.1)), x = p.hx + Math.cos(b) * r, z = p.hz + Math.sin(b) * r;      // tongues of flame licking up the tower
            let last = [x, g + 2 + (i % 3), z]; for (let s = 1; s <= 4; s++) { const u = s / 4, q = [p.hx + Math.cos(b + u * .8) * r * (1 - u * .7) + Math.sin(T * 9 + i + s) * .5, g + 2 + (i % 3) + h * u + 4 * u, p.hz + Math.sin(b + u * .8) * r * (1 - u * .7)]; loose.line(last, q, F[(i + s) % 3], k * (1 - u * .5), 2); last = q; } }
        for (let i = 0; i < 11; i++) { const b = i / 11 * TAU + Math.sin(T * .7 + i) * .4, r0 = .4 + (i % 3) * .5, h = 5 + 6 * (.5 + .5 * Math.sin(T * 4.6 + i * 1.9));      // and leaping from its top
            let last = [p.hx + Math.cos(b) * r0 * 2, top - 1, p.hz + Math.sin(b) * r0 * 2]; for (let s = 1; s <= 5; s++) { const u = s / 5, q = [p.hx + Math.cos(b) * r0 * (2 - u * 1.6) + Math.sin(T * 8 + i * 3 + s) * .6 * u, top - 1 + h * u, p.hz + Math.sin(b) * r0 * (2 - u * 1.6) + Math.cos(T * 7 + i + s) * .6 * u]; loose.line(last, q, F[(i + s) % 3], k * (1 - u * .6), 2.2); last = q; } }
        if (rand() < dt * 26) p.sparks.push({ x: p.hx + (rand() - .5) * 3, y: top, z: p.hz + (rand() - .5) * 3, vx: (rand() - .5) * 2, vy: 6 + rand() * 6, vz: (rand() - .5) * 2, age: 0, life: 1.5 + rand() * 1.5 });
        for (const s of p.sparks) { s.age += dt; s.vy *= 1 - dt * .4; s.x += (s.vx + Math.sin(T * 2 + s.life * 9) * 1.2) * dt; s.y += s.vy * dt; s.z += s.vz * dt; loose.line([s.x, s.y, s.z], [s.x, s.y + .35, s.z], [1, .8, .3], k * (1 - s.age / s.life), 1.6); } p.sparks = p.sparks.filter(s => s.age < s.life);      // sparks going up
        puffs(p.hx, top + 4, p.hz, T, k * .5, { n: 4, rate: .18, rise: 9, size: 1.6 });
        const jx = p.jx, jz = p.jz, sx = -jz, sz = jx, w = Math.max(6, fromWay(p.hx, p.hz) - 2);      // its glow across the water
        for (let i = 0; i < 14; i++) { const d = 8 + (i / 14) * w, o = Math.sin(T * 2.3 + i * 1.7) * (1 + i * .15), L = 1 + i * .12; const x = p.hx + jx * d + sx * o, z = p.hz + jz * d + sz * o; if (flight.world.height(x, z) > SEA) continue;
            loose.line([x - sx * L, SEA + .06, z - sz * L], [x + sx * L, SEA + .06, z + sz * L], F[i % 3], k * .6 * (1 - i / 16), 1.4); } } };
// The mountain railway: a shelf cut along the cliff face above the water, its rails running out of one tunnel and into another; a green electric train with lit windows comes along it, vanishes into the rock, and after a while comes back the other way.
QUIET.cliffRail = { off: [18, 30], r: 3, tall: 2, sight: 700, wet: true, blind: true, again: 420,
    make(p) { const W = flight.world, out = Math.sign(p.off) || 1, H = SEA + 13 + rand() * 7, P = []; if (nearIce(W, p)) return false;
        for (let k = -13; k <= 13; k++) { const [wx, wz, wh] = onWay(p.s + k * 8), [bx, bz] = ahead(wh), cx = -bz * out, cz = bx * out; let d = 4; while (d < 130 && W.height(wx + cx * d, wz + cz * d) < H) d += .75; if (d >= 130) return false;
            const x = wx + cx * (d - 1.8), z = wz + cz * (d - 1.8); if (P.length) { const q = P[P.length - 1], g = Math.hypot(x - q[0], z - q[2]); if (g < 4.5 || g > 12) return false; } P.push([x, H, z, cx, cz]); }
        for (let i = 1; i < P.length - 1; i++) { const a = Math.atan2(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]), b = Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][2] - P[i][2]); if (Math.abs(((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI) > .5) return false; }      // a smooth shelf
        for (const q of P) if (fromWay(q[0], q[2]) < 9) return false;
        const len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2])); const L = len[len.length - 1];
        const at = u => { u = clamp(u, 0, L); let i = 1; while (i < P.length - 1 && len[i] < u) i++; const t = (u - len[i - 1]) / (len[i] - len[i - 1]), A = P[i - 1], B = P[i]; return [mix(A[0], B[0], t), H, mix(A[2], B[2], t), Math.atan2(B[0] - A[0], -(B[2] - A[2]))]; };
        const portal = (u, back) => { const [x, y, z, h] = at(u); const yaw = h + (back ? Math.PI : 0); return { m: 'tunnelArch', x, y: y - .2, z, s: 1, yaw, ink: [.75, .8, .92], step: 0 }; };
        const cars = [{ m: 'flamLoco', x: 0, y: H, z: 0, s: 1, yaw: 0, ink: [.15, .8, .35], step: 0, show: false, len: 10 }, ...[0, 1, 2].map(() => ({ m: 'flamCar', x: 0, y: H, z: 0, s: 1, yaw: 0, ink: [.15, .8, .35], step: 0, show: false, len: 12 }))];
        p.items = [portal(1.5, true), portal(L - 1.5, false), ...cars]; Object.assign(p, { P, L, at, cars, H, u: -20 - rand() * 30, dir: rand() < .5 ? 1 : -1, wait: 0 }); },
    tick(p, k, dt) { const steel = [.7, .72, .8], stone = [.75, .8, .92], P = p.P;
        for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i], ox = A[3] * .75, oz = A[4] * .75, qx = B[3] * .75, qz = B[4] * .75;      // rails, sleepers and the edge of the shelf
            for (const o of [-1, 1]) loose.line([A[0] + ox * o, p.H + .08, A[2] + oz * o], [B[0] + qx * o, p.H + .08, B[2] + qz * o], steel, k * .8, 1.2);
            loose.line([A[0] - ox * 1.3, p.H + .05, A[2] - oz * 1.3], [A[0] + ox * 1.3, p.H + .05, A[2] + oz * 1.3], [.6, .45, .3], k * .6, 1.1);
            loose.line([A[0] - A[3] * 2.2, p.H - .1, A[2] - A[4] * 2.2], [B[0] - B[3] * 2.2, p.H - .1, B[2] - B[4] * 2.2], stone, k * .8, 1.2); loose.line([A[0] - A[3] * 2.2, p.H - .1, A[2] - A[4] * 2.2], [A[0] - A[3] * 2.2, p.H - 2.6, A[2] - A[4] * 2.2], stone, k * .45, 1.1); }
        if (!p.go) { if (p.s - way.at > 300) return; p.go = true; p.u = -6; p.dir = -1; } if (p.wait > 0) { p.wait -= dt; return; } p.u += dt * 12;      // out of the tunnel as we come, then back and forth
        let total = 0; for (const c of p.cars) { const along = p.u - total - c.len / 2, u = p.dir > 0 ? along : p.L - along; total += c.len + .6; const inside = u > 2 && u < p.L - 2; c.show = inside; if (!inside) continue; const [x, y, z, h] = p.at(u); Object.assign(c, { x, y: y + .1, z, yaw: h + (p.dir > 0 ? 0 : Math.PI) }); }
        if (p.u - total > p.L + 4) { p.u = -8; p.dir = -p.dir; p.wait = 2 + rand() * 3; for (const c of p.cars) c.show = false; } } };
    // The Fossegrim: at the foot of a waterfall, out on a black rock in the spray, the fiddler of the falls sits playing, and his notes drift up and away over the water.
    QUIET.fossegrim = { off: [18, 30], r: 3, tall: 2, sight: 900, wet: true, blind: true, again: 300,
        make(p) { if (QUIET.veilFalls.make(p) === false || p.dead || p.falls.length !== 1) return false; const W = flight.world, F = p.falls[0], f = F.foot; if (f[1] > SEA + 1.5) return false;
            const side = rand() < .5 ? -1 : 1, rx = f[0] - p.dx * 3.6 + p.ax * side * (F.wide / 2 + 2.6), rz = f[2] - p.dz * 3.6 + p.az * side * (F.wide / 2 + 2.6); if (W.height(rx, rz) > SEA - 1 || fromWay(rx, rz) < 6) return false;
            const D = [-p.dx - p.ax * side * .5, -p.dz - p.az * side * .5], rock = { m: 'fossRock', x: rx, y: SEA, z: rz, s: 1.5, yaw: rand() * TAU, ink: [.55, .58, .64], step: 0 };
            p.fig = { m: 'fossegrim', x: rx, y: SEA + 1.2 * 1.5, z: rz, s: 2.2, yaw: Math.atan2(D[0], -D[1]), ink: [.85, .95, 1], step: 0 }; p.items.push(rock, p.fig); p.notes = []; p.nextNote = 0; },
        tick(p, k, dt) { QUIET.veilFalls.tick(p, k, dt); if (p.dead) return; const T = flight.time, q = p.fig; q.step = (T / 1.3) % 1;
            if ((p.nextNote -= dt) < 0) { p.nextNote = .45 + rand() * .5; const at = onModel(q, -.3, .9, -.3); p.notes.push({ x: at[0], y: at[1], z: at[2], age: 0, two: rand() < .35, sway: rand() * TAU, ink: rand() < .5 ? [.3, .92, 1] : [1, .9, .3] }); }
            for (const n of p.notes) { n.age += dt; n.y += dt * .9; n.x += (-p.dx * .5 + p.ax * Math.sin(n.age * 2 + n.sway) * .6) * dt; n.z += (-p.dz * .5 + p.az * Math.sin(n.age * 2 + n.sway) * .6) * dt;
                const a = k * Math.min(1, n.age * 3) * Math.max(0, 1 - n.age / 5), S = .8, ux = p.ax * S, uz = p.az * S, pt = (h, v) => [n.x + ux * h, n.y + v * S, n.z + uz * h], head = h => { for (let i = 0; i < 6; i++) { const b = i / 6 * TAU, c = (i + 1) / 6 * TAU; loose.line(pt(h + Math.cos(b) * .3, Math.sin(b) * .2 + Math.cos(b) * .08), pt(h + Math.cos(c) * .3, Math.sin(c) * .2 + Math.cos(c) * .08), n.ink, a, 1.4); } };
                if (a <= 0) continue; head(0); loose.line(pt(.28, .05), pt(.28, 1.15), n.ink, a, 1.4);      // a note: head and stem
                if (n.two) { head(.75); loose.line(pt(1.03, .05), pt(1.03, 1.15), n.ink, a, 1.4); loose.line(pt(.28, 1.15), pt(1.03, 1.15), n.ink, a, 1.8); loose.line(pt(.28, .98), pt(1.03, .98), n.ink, a, 1.8); }      // two, beamed
                else loose.line(pt(.28, 1.15), pt(.62, .7), n.ink, a, 1.4); } p.notes = p.notes.filter(n => n.age < 5); } };
    // Thor riding the sky: far down the fjord a gold chariot comes flying towards us high over the water, drawn by two galloping goats, Thor standing in it with his hammer raised; as he comes he hurls lightning, crack, at the water and the cliffs, and thunders past overhead and away behind.
    QUIET.thorRide = { off: [0, 0], r: 4, tall: 4, sight: 1400, wet: true, blind: true, again: 600,
        make(p) { const W = flight.world, H = SEA + 36, o = (rand() < .5 ? -1 : 1) * (4 + rand() * 6); if (nearIce(W, p)) return false;
            for (let s = p.s - 440; s <= p.s + 20; s += 8) { const [x, z, h] = onWay(s), [ax, az] = ahead(h); for (const d of [-9, 0, 9]) if (W.height(x - az * (o + d), z + ax * (o + d)) > H - 12) return false; }      // a clear sky road down the middle of the fjord
            p.thor = { m: 'thorChariot', x: p.x, y: H, z: p.z, s: 3.2, yaw: 0, ink: [1, .8, .3], step: 0, fade: 0 }; p.items = [p.thor]; Object.assign(p, { H, o, at: p.s, go: false, next: 1, bolts: [], sparks: [], rings: [], to: p.s + 400 }); },
        tick(p, k, dt) { const W = flight.world, f = flight, q = p.thor, T = f.time;
            if (!p.go && p.at - way.at < 900) p.go = true; if (p.go) p.at -= dt * 26; p.to = Math.max(p.at, way.at - 40) + 60; if (p.at < way.at - 200) { q.show = false; return; }
            const [x, z, h] = onWay(Math.max(p.at, way.first * STEP + 4)), [ax, az] = ahead(h); Object.assign(q, { x: x - az * p.o, z: z + ax * p.o, y: p.H + Math.sin(T * 1.7) * 1.2, yaw: h + Math.PI, step: (T / .7) % 1, fade: Math.min(1, (q.fade || 0) + dt * .5), tip: -.06 });
            if (p.go && (p.next -= dt) < 0) { p.next = 1.4 + rand() * 1.8; const from = onModel(q, .5, 3, -.1), side = rand() < .5 ? -1 : 1; let to = null;
                if (rand() < .55) { for (let d = 10; d < 90; d += 3) { const tx = from[0] - az * side * d - ax * 18, tz = from[2] + ax * side * d - az * 18, g = W.height(tx, tz); if (g > SEA + 18) { to = [tx, Math.min(g, from[1] - 6), tz]; break; } } }      // at the cliffs
                if (!to) { const d = 8 + rand() * 18; to = [from[0] - az * side * d - ax * 26, SEA, from[2] + ax * side * d - az * 26]; p.rings.push([to[0], to[2], 0]); }      // or the water
                else for (let j = 0; j < 14; j++) p.sparks.push({ x: to[0], y: to[1], z: to[2], vx: (rand() - .5) * 10, vy: rand() * 8, vz: (rand() - .5) * 10, age: 0 });
                p.bolts.push({ from, to, age: 0 }); }
            for (const b of p.bolts) { b.age += dt; if (b.age > .35) continue; const a = k * (b.age < .08 ? 1 : 1 - (b.age - .08) / .27), n = 9, P = [b.from];
                for (let i = 1; i < n; i++) { const t = i / n, j = 3.2 * Math.sin(t * Math.PI); P.push([mix(b.from[0], b.to[0], t) + (rand() - .5) * j, mix(b.from[1], b.to[1], t) + (rand() - .5) * j * .4, mix(b.from[2], b.to[2], t) + (rand() - .5) * j]); } P.push(b.to);
                for (let i = 0; i < n; i++) loose.line(P[i], P[i + 1], [.85, .9, 1], a, 2.6); const m = P[4]; loose.line(m, [m[0] + (rand() - .5) * 8, m[1] - 6, m[2] + (rand() - .5) * 8], [.85, .9, 1], a * .7, 1.6); }      // the bolt, flickering, and a fork off it
            p.bolts = p.bolts.filter(b => b.age < .35);
            for (const r of p.rings) { r[2] += dt; const R = 1 + r[2] * 7, a = 1 - r[2] / 1.4; if (a > 0) for (let i = 0; i < 14; i++) { const b = i / 14 * TAU, c = (i + 1) / 14 * TAU; loose.line([r[0] + Math.cos(b) * R, SEA + .1, r[1] + Math.sin(b) * R], [r[0] + Math.cos(c) * R, SEA + .1, r[1] + Math.sin(c) * R], INK.w, k * a * .8, 1.2); } } p.rings = p.rings.filter(r => r[2] < 1.4);
            for (const d of p.sparks) { d.age += dt; d.vy -= 12 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; loose.line([d.x, d.y, d.z], [d.x - d.vx * .05, d.y - d.vy * .05, d.z - d.vz * .05], [1, .9, .4], k * Math.max(0, 1 - d.age), 1.3); } p.sparks = p.sparks.filter(d => d.age < 1); } };
    // The Nøkk: out of the water beside the way a white horse rises, shakes its mane, and gallops away across the top of the fjord ahead of us, spray flying from its hooves and a wake fanning out behind; we close on it slowly, and at last it rears and plunges back under.
    QUIET.nokk = { off: [16, 24], r: 4, tall: 4, sight: 500, wet: true, blind: true, again: 400,
        make(p) { const W = flight.world; if (nearIce(W, p)) return false;
            for (let s = p.s; s <= p.s + 460; s += 10) { const [x, z, h] = onWay(s), [ax, az] = ahead(h); for (const d of [-4, 0, 4]) if (W.height(x - az * (p.off + d), z + ax * (p.off + d)) > SEA - 1.5) return false; }      // open water all along its run
            p.horse = { m: 'nokkHorse', x: p.x, y: SEA - 9, z: p.z, s: 3.4, yaw: 0, ink: [.85, .95, 1], step: 0, fade: 0, show: false }; p.items = [p.horse]; Object.assign(p, { now: 'wait', at: p.s, v: 0, t2: 0, drops: [], rings: [], wake: [], to: p.s + 520 }); },
        tick(p, k, dt) { const q = p.horse, put = () => { const [x, z, h] = onWay(p.at), [ax, az] = ahead(h); q.x = x - az * p.off; q.z = z + ax * p.off; q.yaw = h; return [ax, az]; };
            const splash = (n, up) => { for (let j = 0; j < n; j++) p.drops.push({ x: q.x + (rand() - .5) * 2, y: SEA, z: q.z + (rand() - .5) * 2, vx: (rand() - .5) * 5, vy: up * (.6 + rand() * .6), vz: (rand() - .5) * 5, age: 0 }); };
            if (p.now === 'wait') { put(); if (p.at - way.at < 210) { p.now = 'rise'; q.show = true; p.rings.push([q.x, q.z, 0]); splash(16, 8); } }
            else if (p.now === 'rise') { p.t2 += dt; put(); const u = Math.min(1, p.t2 / 1.1); q.y = SEA - 9 + 9 * u * u * (3 - 2 * u); q.fade = u; q.tip = -.5 * Math.sin(u * Math.PI); if (u >= 1) { p.now = 'run'; p.t2 = 0; } }
            else if (p.now === 'run') { p.v = Math.min(36, p.v + dt * 22); p.at += p.v * dt; const [ax, az] = put(); q.y = SEA + .05; q.step = (q.step + dt * 2.1) % 1; q.tip = 0;
                if (rand() < dt * 30) { const back = onModel(q, (rand() - .5) * .5, .1, .7 + rand() * .3); p.drops.push({ x: back[0], y: SEA + .2, z: back[2], vx: -ax * p.v * .3 + (rand() - .5) * 4, vy: 3 + rand() * 4, vz: -az * p.v * .3 + (rand() - .5) * 4, age: 0 }); }      // spray off its hooves
                if (rand() < dt * 10) p.wake.push([q.x, q.z, 0, ax, az]); if (p.at - way.at < 95 || p.at > p.s + 440) { p.now = 'dive'; p.t2 = 0; } }
            else if (p.now === 'dive') { p.t2 += dt; p.v = Math.max(0, p.v - dt * 30); p.at += p.v * dt; put(); const u = p.t2;
                if (u < .6) q.tip = -.7 * Math.sin(u / .6 * Math.PI / 2); else { const w = Math.min(1, (u - .6) / .9); q.tip = mix(-.7, .9, w); q.y = SEA + .05 - w * w * 10; q.fade = 1 - w; if (!p.plunged) { p.plunged = true; p.rings.push([q.x, q.z, 0]); splash(24, 9); } if (w >= 1) { q.show = false; p.now = 'gone'; } } }
            for (const w of p.wake) { w[2] += dt; const a = 1 - w[2] / 2.2; if (a <= 0) continue; for (const sd of [-1, 1]) { const l = 1.5 + w[2] * 5; loose.line([w[0], SEA + .05, w[1]], [w[0] - w[3] * l * .7 - w[4] * sd * l, SEA + .05, w[1] - w[4] * l * .7 + w[3] * sd * l], INK.w, k * a * .5, 1.1); } } p.wake = p.wake.filter(w => w[2] < 2.2);
            for (const r of p.rings) { r[2] += dt; const R = 2 + r[2] * 8, a = 1 - r[2] / 1.6; if (a > 0) for (let i = 0; i < 14; i++) { const b = i / 14 * TAU, c = (i + 1) / 14 * TAU; loose.line([r[0] + Math.cos(b) * R, SEA + .08, r[1] + Math.sin(b) * R], [r[0] + Math.cos(c) * R, SEA + .08, r[1] + Math.sin(c) * R], INK.w, k * a * .8, 1.2); } } p.rings = p.rings.filter(r => r[2] < 1.6);
            for (const d of p.drops) { d.age += dt; d.vy -= 14 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.y > SEA) loose.line([d.x, d.y, d.z], [d.x - d.vx * .04, d.y - d.vy * .04, d.z - d.vz * .04], [.85, .95, 1], k * Math.max(0, 1 - d.age), 1.3); } p.drops = p.drops.filter(d => d.age < 1.2); } };
    // The frost giant: where the sound is wide, a Jötunn of ice comes wading down the side of it towards us, the water round his shins, a pine trunk over his shoulder; he breathes out frost now and then, and rings spread from every stride.
    QUIET.frostGiant = { off: [0, 0], r: 4, tall: 4, sight: 1600, wet: true, blind: true, again: 700,
        make(p) { const W = flight.world, S = 2.6, o = (rand() < .5 ? -1 : 1) * (21 + rand() * 4); if (nearIce(W, p)) return false; const lms = [...W.landmarks.values()].filter(L => L && L.fjord);
            for (let s = p.s - 160; s <= p.s + 30; s += 8) { const [x, z, h] = onWay(s), [ax, az] = ahead(h), at = d => W.height(x - az * (o + Math.sign(o) * d), z + ax * (o + Math.sign(o) * d));
                for (const d of [-9, -4.5, 0, 4.5, 9]) if (at(d) > SEA - 2) return false; if (at(14) > SEA + 2 || at(-14) > SEA - 1) return false; const gx = x - az * o, gz = z + ax * o; if (lms.some(L => Math.hypot(L.x - gx, L.z - gz) < (L.flat || 60) + 45)) return false; }      // deep water under him, no cliff within reach, and well away from the villages and coves
            p.giant = { m: 'frostGiant', x: p.x, y: SEA - 6.5, z: p.z, s: S, yaw: 0, ink: [.55, .85, 1], step: 0, fade: 0, far: true }; p.items = [p.giant];
            Object.assign(p, { o, at: p.s, go: false, far: true, rings: [], frost: [], next: 2 + rand() * 2, last: 0, to: p.s + 200 }); },
        tick(p, k, dt) { const f = flight, q = p.giant, v = 7, stride = MODELS.frostGiant.stride * p.giant.s;
            if (!p.go && p.at - way.at < 800) p.go = true; if (p.go) { p.at -= dt * v; q.step = (q.step + dt * v / stride) % 1; } p.to = Math.max(p.at, way.at - 40) + 60; if (p.at < way.at - 160) { q.show = false; return; }
            const [x, z, h] = onWay(p.at), [ax, az] = ahead(h); Object.assign(q, { x: x - az * p.o, z: z + ax * p.o, yaw: h + Math.PI, fade: Math.min(1, (q.fade || 0) + dt * .4) });
            const half = q.step % .5; if (p.go && half < p.last) { const sd = q.step < .5 ? 1 : -1, F = onModel(q, sd * 1.4, 0, -1); p.rings.push([F[0], F[2], 0]); } p.last = half;      // a ring where each foot comes down
            for (const r of p.rings) { r[2] += dt; const R = 2 + r[2] * 9, a = 1 - r[2] / 1.6; if (a > 0) for (let i = 0; i < 16; i++) { const b = i / 16 * TAU, c = (i + 1) / 16 * TAU; loose.line([r[0] + Math.cos(b) * R, SEA + .1, r[1] + Math.sin(b) * R], [r[0] + Math.cos(c) * R, SEA + .1, r[1] + Math.sin(c) * R], INK.w, k * a * .7, 1.2); } } p.rings = p.rings.filter(r => r[2] < 1.6);
            for (const sd of [-1, 1]) { const A = onModel(q, sd * 1.4, 2.5, -.6), B = onModel(q, sd * 3.2, 2.5, 2.6); loose.line([A[0], SEA + .1, A[2]], [B[0], SEA + .1, B[2]], INK.w, k * .5, 1.2); }      // the water parting at his shins
            if (p.go && (p.next -= dt) < 0) { p.next = 4 + rand() * 4; const m = onModel(q, 0, 12.6, -1.8), fw = onModel(q, 0, 12.6, -6); const dir = [fw[0] - m[0], fw[1] - m[1], fw[2] - m[2]].map(c => c / (4.2 * q.s));
                for (let j = 0; j < 40; j++) { const sp = 6 + rand() * 8; p.frost.push({ x: m[0], y: m[1], z: m[2], vx: dir[0] * sp + (rand() - .5) * 4, vy: -1.5 - rand() * 3, vz: dir[2] * sp + (rand() - .5) * 4, age: -j * .02 }); } }      // a breath of frost
            for (const d of p.frost) { d.age += dt; if (d.age < 0) continue; d.x += d.vx * dt; d.y = Math.max(SEA + .3, d.y + d.vy * dt); d.z += d.vz * dt; d.vx *= 1 - dt * .4; d.vz *= 1 - dt * .4; const a = k * Math.max(0, 1 - d.age / 2.2);
                loose.line([d.x - .5, d.y, d.z], [d.x + .5, d.y, d.z], [.8, .95, 1], a, 1.3); loose.line([d.x, d.y - .5, d.z], [d.x, d.y + .5, d.z], [.8, .95, 1], a, 1.3); } p.frost = p.frost.filter(d => d.age < 2.2); } };
    // Skaters on a frozen inlet: beside the way a sheet of ice has frozen against the shore; skaters circle it, leaning into their strides, and an ice fisher sits outside his little red hut.
    QUIET.skaters = { off: [20, 30], r: 18, tall: 4, sight: 420, wet: true, again: 320,
        make(p) { const W = flight.world; if (W.height(p.x, p.z) > SEA - .5 || fromWay(p.x, p.z) < 19) return false; let land = null;
            for (let i = 0; i < 16 && !land; i++) { const a = i / 16 * TAU; for (let d = 8; d < 24 && !land; d += 2) if (W.height(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d) > SEA + .3 && fromWay(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d) > fromWay(p.x, p.z)) land = [Math.cos(a), Math.sin(a), d]; }
            if (!land) return false;      // frozen against the shore, on the far side from the way
            const S = 1.3, ice = { m: 'skateIce', x: p.x, y: SEA + .06, z: p.z, s: S, yaw: rand() * TAU, ink: [.8, .95, 1], step: 0 }, hx = p.x + land[0] * (land[2] - 4), hz = p.z + land[1] * (land[2] - 4);
            const hut = { m: 'iceHut', x: hx, y: SEA + .06, z: hz, s: 1.5, yaw: Math.atan2(-land[0], land[1]), ink: [.95, .9, .8], step: 0 };
            p.sk = [[1, .3, .25], [.3, .7, 1], [1, .85, .2], [.9, .9, .95], [.4, 1, .5]].map((ink, i) => ({ m: 'skater', x: p.x, y: SEA + .1, z: p.z, s: 1.5, yaw: 0, ink, step: rand(), a: rand() * TAU, rx: 4 + i * 1.6 + rand(), rz: 3 + i * 1.2 + rand(), v: (i % 2 ? -1 : 1) * (.35 + rand() * .15), cx: (rand() - .5) * 4, cz: (rand() - .5) * 4 }));
            Object.assign(p, { items: [ice, hut, ...p.sk], r0: 22, x0: p.x, z0: p.z }); },
        tick(p, k, dt) { for (const q of p.sk) { q.a += q.v * dt; const sg = Math.sign(q.v), dx = -Math.sin(q.a) * q.rx * sg, dz = Math.cos(q.a) * q.rz * sg; q.x = p.x0 + q.cx + Math.cos(q.a) * q.rx; q.z = p.z0 + q.cz + Math.sin(q.a) * q.rz; q.yaw = Math.atan2(dx, -dz); q.step = (q.step + dt * .55) % 1; } } };
    // Paragliders: two or three bright canopies stacked one above another, circling slowly down over the fjord, high above us and clear of the cliffs.
    QUIET.paragliders = { off: [0, 0], r: 3, tall: 2, sight: 900, wet: true, blind: true, again: 380,
        make(p) { const W = flight.world, n = rand() < .5 ? 3 : 2, inks = [[1, .25, .2], [1, .85, .2], [.3, .6, 1], [1, .5, .1]].sort(() => rand() - .5);
            const clear = (cx, cz, R, y) => { for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; for (const e of [9, 14, 19]) if (W.height(cx + Math.cos(a) * (R + e), cz + Math.sin(a) * (R + e)) > y - 6) return false; } return true; };      // the wing tips reach out from the circle
            p.c = [p.x, p.z]; p.items = [];
            for (let i = 0; i < n; i++) { let R = 20 - i * 2, h = 62 + i * 16 + rand() * 6; while (R > 9 && !clear(p.x, p.z, R, SEA + 44)) R -= 2; if (R <= 9) return false;
                p.items.push({ m: 'paraglider', x: p.x, y: SEA + h, z: p.z, s: 1.6, yaw: 0, ink: inks[i], step: rand(), far: true, a: rand() * TAU, R, w: (.32 + rand() * .08) * (rand() < .5 ? -1 : 1), h }); } },
        tick(p, k, dt) { for (const q of p.items) { q.a += q.w * dt; q.h = Math.max(44, q.h - .8 * dt); q.step = (q.step + dt * .25) % 1; const sg = Math.sign(q.w), fx = -Math.sin(q.a) * sg, fz = Math.cos(q.a) * sg;
            Object.assign(q, { x: p.c[0] + Math.cos(q.a) * q.R, z: p.c[1] + Math.sin(q.a) * q.R, y: SEA + q.h + Math.sin(flight.time * .4 + q.a) * .8, yaw: Math.atan2(fx, -fz) }); } } };
    // The Midgard Serpent: down a long straight reach of a wide sound, its coils rise out of the water ahead of us, four great loops arching over the way, and we fly right through them; its head rears up beside the way at the far end, watching us pass.
    QUIET.worldSerpent = { off: [0, 0], r: 30, tall: 30, sight: 1300, wet: true, blind: true, again: 600,
        make(p) { const W = flight.world, [, , h0] = onWay(p.s), wrap = a => Math.abs(((a + Math.PI) % TAU + TAU) % TAU - Math.PI);
            for (let s = p.s - 90; s <= p.s + 110; s += 8) { const [x, z, h] = onWay(s), [ax, az] = ahead(h); if (wrap(h - h0) > .1) return false; for (const d of [-28, -21, -12, 0, 12, 21, 28]) if (W.height(x - az * d, z + ax * d) > SEA - 1.5) return false; }      // a straight reach, open water right across
            const side = rand() < .5 ? 0 : 1; p.items = [{ m: 'worldSerpent' + side, x: p.x, y: SEA - 34, z: p.z, s: 1, yaw: h0, ink: [.25, .9, .55], step: 0, far: true }]; p.h0 = h0; p.rise = -1; p.rings = []; p.to = p.s + 100;
            const [ax, az] = ahead(h0); p.wet = []; for (let k = 0; k < 4; k++) for (const f of [.25, .75]) { const t = (k + f) / 4, lx = (f < .5 ? 22 : -22) * (side ? -1 : 1), lz = 68 - t * 136; p.wet.push([p.x - az * lx - ax * lz, p.z + ax * lx - az * lz]); } },      // where the coils break the water
        tick(p, k, dt) { const q = p.items[0], f = flight, D = Math.hypot(p.x - f.x, p.z - f.z), eta = (D - 68) / Math.max(20, f.speed); q.step = (q.step + dt / 7) % 1;
            if (p.rise < 0 && eta < 13) p.rise = 0; if (p.rise >= 0 && p.rise < 1) { p.rise = Math.min(1, p.rise + dt / 4.5); if (rand() < dt * 8) p.rings.push([...p.wet[Math.floor(rand() * p.wet.length)], 0]); }
            const e = p.rise < 0 ? 0 : 1 - (1 - p.rise) ** 3; q.y = SEA - 34 * (1 - e); q.show = p.rise >= 0; if (p.rise >= 1 && rand() < dt * 1.5) p.rings.push([...p.wet[Math.floor(rand() * p.wet.length)], 0]);
            for (const r of p.rings) { r[2] += dt; const R = 2 + r[2] * 7, a = 1 - r[2] / 1.6; if (a > 0) for (let i = 0; i < 14; i++) { const b = i / 14 * TAU, c = (i + 1) / 14 * TAU; loose.line([r[0] + Math.cos(b) * R, SEA + .1, r[1] + Math.sin(b) * R], [r[0] + Math.cos(c) * R, SEA + .1, r[1] + Math.sin(c) * R], INK.w, k * a * .7, 1.2); } } p.rings = p.rings.filter(r => r[2] < 1.6); } };
    // The Valkyries: five riders on winged horses come galloping down the fjord through the air towards us, high at first and swooping lower as they come, and thunder past overhead, wings beating slowly, capes streaming.
    QUIET.valkyries = { off: [0, 0], r: 3, tall: 2, sight: 1100, wet: true, blind: true, again: 520,
        make(p) { const W = flight.world, inks = [[.95, .95, 1], [.95, .95, 1], [1, .85, .2], [.95, .95, 1], [.95, .95, 1]];
            for (let s = way.at + 120; s <= p.s + 60; s += 20) { const [x, z, h] = onWay(s), [ax, az] = ahead(h); for (const d of [-19, 19]) if (W.height(x - az * d, z + ax * d) > SEA + 26) return false; }      // room between the cliffs all the way
            p.riders = Array.from({ length: 5 }, (_, i) => ({ m: 'valkyrie', x: p.x, y: SEA + 60, z: p.z, s: 2.4, yaw: 0, ink: inks[i], step: i * .21 % 1, far: true, lag: i * 16, lat: [0, -7, 7, -3.5, 3.5][i], dh: [0, 5, 9, 14, 3][i] }));
            Object.assign(p, { items: [...p.riders], along: p.s + 40 }); },
        tick(p, k, dt) { const f = flight; p.along -= 24 * dt; p.to = p.along + 115;
            for (const q of p.riders) { const a = p.along + q.lag, [x, z, h] = onWay(a), [ax, az] = ahead(h), ahead_ = a - way.at, lo = Math.max(0, Math.min(1, (ahead_ - 60) / 380));      // swooping down as they come
                Object.assign(q, { x: x - az * q.lat, z: z + ax * q.lat, y: SEA + 30 + q.dh + 34 * lo * lo + Math.sin(f.time * 1.3 + q.lag) * .8, yaw: h + Math.PI, show: ahead_ > -80, step: (q.step + dt / 1.5) % 1 }); } } };
})();
// The rule of the road: no vessel sets out along a line that would take her through another before we have gone by. Those with a choice of side try the other one first.
(() => {
    const dir = p => p.toward ? -1 : 1, lateral = (p, q) => { const [x, z, h] = onWay(p.s), [ax, az] = ahead(h); return (q.x - x) * -az + (q.z - z) * ax; };
    const LINE = {      // where each is along the way, how fast, and how far to the side (null: right across it)
        coastShip: p => [[p.along, dir(p) * p.v, p.side]], cruiseShip: p => [[p.along, dir(p) * p.v, p.side, 34]], longships: p => p.items.map(q => [q.at, dir(p) * p.v, q.side]), tallShip: p => [[p.at, dir(p) * p.v, p.L]], funeralShip: p => [[p.at, 1.2, p.L]],
        ghostShip: p => [[p.ship.at, -3, p.ship.side]], submarine: p => [[p.along, -3.5, p.L]], krakenShip: p => [[p.s, 0, lateral(p, p.items[0])]], ferry: p => [[p.s, 0, null]] };
    const meet = (A, B) => { const v = flight.speed || 50, room = 46 + (A[3] || 0) + (B[3] || 0); if (A[2] !== null && B[2] !== null && Math.abs(A[2] - B[2]) > 16) return false;
        for (let t = 0; t < 90; t++) { const a = A[0] + A[1] * t, b = B[0] + B[1] * t; if (way.at + v * t > Math.max(a, b) + 60) return false; if (Math.abs(a - b) < room) return true; } return false; };
    for (const kind of Object.keys(LINE)) { const make = QUIET[kind].make; QUIET[kind].make = function (p) {
        for (let n = 0; n < 4; n++) { if (make.call(this, p) === false) return false; const mine = LINE[kind](p); if (!stage.props.some(o => o !== p && LINE[o.kind] && o.items && LINE[o.kind](o).some(B => mine.some(A => meet(A, B))))) return; }
        return false; }; }
})();
