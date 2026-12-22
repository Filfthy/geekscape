'use strict';
// The city of the dead, with its main street laid along our way: we fly down it just over the traffic, under REST, IN and PEACE, with the trains going by overhead and the dead out for the evening.
(() => {
    const { share, BONE } = GRAVES, { place, add } = GRAND, { circuit, TRACK, RAIL } = BUILD.town, LAND = GRAND.lands.find(L => L.share === share), OUT = 600, P2 = Math.PI / 2;
    const level = (W, O, ds) => { const h = ds.map(d => { const [x, , z] = place(O, d, 0); return W.height(x, z); }).sort((a, b) => a - b); return h[h.length >> 1]; }, ripple = (x, z) => 1.1 * noise(x / 26, z / 26, 77);
    const ROAD = circuit(16, 558, -8.2, 8.2), KINDS = 12, HALF = [18.4, 15.4, 19.4, 18.4, 19.4, 17.4, 19.4, 16.4, 18.4, 18.4, 19.4, 16.4], GATES = [40, 216, 392];
    // Something that goes round and round one of the loops.
    const go = (g, q, dt) => { q.run += q.pace * dt; const [d, o, a] = q.loop.at(q.run), [x, , z] = place(g.O, d, o); q.x = x; q.z = z; q.yaw = g.O.h + a; if (q.legs) q.step = (q.step + dt * q.legs) % 1; };
    add('boneTown', { land: LAND, len: OUT, after: 420, site: [650, 185], hall: true, tail: 14, mid: 290, reach: 520, over: [10, OUT - 10, 170, 60], overs: [[10, 590, 74, 60], [20, 70, 74, 175], [195, 240, 74, 140], [368, 420, 78, 135], [40, 570, 185, 150]], berth: [190, -30, OUT + 20], span: [0, OUT], filler: 'archRib',
        base: (W, O) => level(W, O, [0, 100, 200, 300, 400, 500, 600]) + .5, plots: g => [0, 100, 200, 300, 400, 500, 600].map(d => { const [x, , z] = place(g.O, d, 0); return [x, z, 200]; }),
        lie(g, d, o, h) { const w = Math.abs(o), k = smooth(90, 0, Math.hypot(Math.max(0, w - 185), Math.max(0, -40 - d, d - OUT - 40))); if (k <= 0) return h; const [x, , z] = place(g.O, d, o); return mix(h, g.Y - .1 + ripple(x, z) * smooth(OUT - 20, OUT + 30, Math.abs(d - 300) + 300) * smooth(20, 40, w), k); },
        clear: (d, o, b) => d > -30 - b && d < OUT + 10 + b && Math.abs(o) < 180 + b,
        tick(g, dt) { for (const q of g.goers) go(g, q, dt); return .08 * smooth(-60, 120, way.at - g.O.s) * smooth(OUT - 20, OUT - 160, way.at - g.O.s); },
        lay(g, put) {
            const r = BUILD.stream(4001 + g.n); put('necroStreet', 0, 0, 0, 0, 1, BONE); put('necroTrack', 0, 0, 0, 0, 1, BONE);
            // A pair of towers at each word, the word strung between them, and shops from one pair to the next.
            GATES.forEach((d, i) => { const [m, o, s] = [['necroDeco', 47.4, 1], ['necroSpine', 41.5, 1], ['necroRib', 52, 1]][i]; for (const e of [-1, 1]) put(m, d, e * o, 0, i === 1 ? Math.PI : -e * P2, s, BONE); put('necroBridge' + i, d, 0, 0, Math.PI, 1, BONE); });
            let k = Math.floor(r() * KINDS); for (const e of [-1, 1]) { for (let j = 0; j < 3; j++) { let d = GATES[j] + [18, 13, 25][j]; const end = j < 2 ? GATES[j + 1] - [13, 25][j] : 566; while (d + 2 * HALF[k % KINDS] < end) { const w = HALF[k % KINDS]; d += w; put('necroBlock' + k % KINDS, d, e * 36, 0, -e * P2, 1, BONE); d += w + 2; k++; } } k += 5; }
            // The rest of downtown stands behind.
            const M = ['necroTwin', 'necroDeco', 'necroRib', 'necroSpine']; for (const e of [-1, 1]) for (let i = 0; i < 6; i++) put(M[(i + (e > 0 ? 2 : 0)) % 4], 62 + i * 94 + r() * 16, e * (e > 0 ? 126 + r() * 18 : 96 + r() * 40), 0, Math.PI + (r() - .5) * .8 + (i % 4 < 2 ? 0 : -e * .5), .78 + r() * .3, BONE);
            for (let i = 0; i < 13; i++) for (const e of [-1, 1]) put('necroLamp', 28 + i * 44 + (e > 0 ? 22 : 0), e * 19.3, 0, -e * P2, 1, BONE);
            g.goers = []; const on = (m, loop, run, pace, y, s, ink, legs) => { const q = Object.assign(put(m, 0, 0, y, 0, s, ink), { loop, run, pace, legs, step: legs ? r() : 0 }); g.goers.push(q); };
            for (let t = 0; t < 3; t++) for (let c = 0; c < 5; c++) on(c ? 'necroTram' : 'necroTramHead', TRACK, t / 3 * TRACK.all - c * 11.2, 30, RAIL - 1.1, 1.2, BONE);
            for (let i = 0; i < 12; i++) on('necroCab', ROAD, (i + .5 * r()) / 12 * ROAD.all, 13, 0, 1, INK.y, 2.1);
            for (let i = 0; i < 44; i++) { const e = i % 2 ? 1 : -1, a = 20.2 + r() * .7, b = 22 + r() * .5, L = circuit(24 + r() * 60, 500 + r() * 55, e * (i % 4 < 2 ? a : b), e * (i % 4 < 2 ? b : a)); on('boneMan', L, r() * L.all, 3.2 + r() * 1.4, 0, 2, BONE, .8 + r() * .3); } } });

    // ---------- Beside the way ----------
    // A smaller town: five towers, and a ring of shops about them looking out.
    Object.assign(LANDMARK, { boneCity: [1, 118, 146, 'h'] });
    VILLAGES.boneCity = (L, r) => { const out = [], at = (m, a, d, s, yaw) => out.push({ m, x: L.x + Math.sin(a) * d, z: L.z - Math.cos(a) * d, y: L.y - .25, yaw, s, ink: BONE }), t0 = r() * TAU, k0 = Math.floor(r() * KINDS); at('necroDeco', 0, 0, 1.1, L.yaw); ['necroTwin', 'necroSpine', 'necroRib', 'necroSpine'].forEach((m, i) => at(m, t0 + i / 4 * TAU, 55, .85 + r() * .2, L.yaw + (r() - .5))); for (let i = 0; i < 12; i++) { const a = t0 + (i + .5) / 12 * TAU; at('necroBlock' + (i + k0) % KINDS, a, 99, 1, a); } return out; };
})();
