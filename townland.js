'use strict';
// The city of the dead, with its main street laid along our way: we fly down it just over the traffic, under REST, IN and PEACE, with the trains going by overhead and the dead out for the evening.
(() => {
    const { share, BONE } = GRAVES, { place, add } = GRAND, { circuit, TRACK, RAIL } = BUILD.town, LAND = GRAND.lands.find(L => L.share === share), OUT = 600, P2 = Math.PI / 2;
    const level = (W, O, ds) => { const h = ds.map(d => { const [x, , z] = place(O, d, 0); return W.height(x, z); }).sort((a, b) => a - b); return h[h.length >> 1]; }, ripple = (x, z) => 1.1 * noise(x / 26, z / 26, 77);
    const ROAD = circuit(16, 558, -8.2, 8.2), KINDS = 12, HALF = [18.4, 15.4, 19.4, 18.4, 19.4, 17.4, 19.4, 16.4, 18.4, 18.4, 19.4, 16.4], GATES = [40, 216, 392];
    // Something that goes round and round one of the loops.
    const go = (g, q, dt) => { q.run += q.pace * dt; const [d, o, a] = q.loop.at(q.run), [x, , z] = place(g.O, d, o); q.x = x; q.z = z; q.yaw = g.O.h + a; if (q.legs) q.step = (q.step + dt * q.legs) % 1; };
    add('boneTown', { land: LAND, twin: 'boneCity', len: OUT, after: 420, site: [650, 185], hall: true, tail: 14, mid: 290, reach: 520, over: [10, OUT - 10, 170, 60], overs: [[10, 590, 74, 60], [20, 70, 74, 175], [195, 240, 74, 140], [368, 420, 78, 135], [40, 570, 185, 150]], berth: [190, -30, OUT + 20], span: [0, OUT], filler: 'archRib',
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

    // ---------- The castle ----------
    // Under the skull at the gate, up the road between the torches with the garrison at drill on either hand, right through the keep with its head turning to watch us, and out by the arch at the back.
    const { flame, FIRE } = GRAVES, GATE = 46, KEEP = 226, BACK = 372, SIDE = 137, EMBER = [1, .3, .02], HOT = [1, .06, .03], SKULLS = 'holdHead';
    const onBone = (q, x, y, z) => { const c = Math.cos(q.tip || 0), t = Math.sin(q.tip || 0); return onModel(q, x, y * c - z * t, y * t + z * c); };
    // The walls and towers of it, given as [model, d, o, yaw], round a yard with its front at d0 and its back at d1.
    const curtain = (d0, d1, side, spans) => { const out = [], P = Math.PI, run = (d, o, yaw, n, dd, oo) => { for (let i = 0; i < n; i++) out.push(['holdWall' + i % 2, d + dd * (i - (n - 1) / 2) * 40, o + oo * (i - (n - 1) / 2) * 40, yaw]); }, n = Math.round((side - 57) / 40); for (const e of [-1, 1]) { out.push(['holdTower2', d0, e * 39, P], ['holdTower0', d1, e * 39, 0]); run(d0, e * (48 + side - 9) / 2, 0, n, 0, 1); run(d1, e * (48 + side - 9) / 2, P, n, 0, 1); for (let i = 0; i <= spans; i++) out.push([i === 0 || i === spans ? 'holdTower1' : 'holdTower0', d0 + (d1 - d0) * i / spans, e * side, e * P2]); for (let i = 0; i < spans; i++) run(d0 + (d1 - d0) * (i + .5) / spans, e * side, e * P2, 2, 1, 0); } return out; };
    const hold = (g, dt, k, gap) => {
        const A = gap(KEEP), T = g.t; GRAND.face(g, dt, 720, .62, 1.3); const near = smooth(520, 260, A) * smooth(-120, -30, A), lit = smooth(760, 520, A); for (const p of MODELS.holdHead.eyes) flame(onBone(g.head, ...p), 3 + 2.6 * near, k * lit, p[0], HOT, 5);      // the head on the keep
        const B = gap(GATE); if (B > -20) for (const p of MODELS.holdGate.eyes) flame(onModel(g.gate, ...p), 5.4, k * smooth(620, 420, B), p[0], EMBER, 6);
        for (const q of g.lamps) if (Math.abs(way.at - g.O.s - q.d) < 420) flame(onModel(q, ...MODELS[q.m].fire.map(v => v)), q.r, k, q.d, EMBER, 5);
        for (const q of g.guard) if (!q.of) { q.run += 3.4 * dt; const [d, o, a] = q.loop.at(q.run), [x, , z] = place(g.O, d, o); q.x = x; q.z = z; q.yaw = g.O.h + a; q.step = (T * 1.13 + q.j) % 1; }
        for (const q of g.guard) if (q.of) { const b = q.of, f = flight; q.x = b.x; q.z = b.z; q.y = b.y + MODELS[b.m].neck(b.step) * b.s; const dx = f.x - q.x, dz = f.z - q.z, want = Math.hypot(dx, dz) < 110 ? clamp(wrap(Math.atan2(dx, -dz) - b.yaw), -1.45, 1.45) : 0; q.turn += (want - q.turn) * Math.min(1, dt * 4); q.yaw = b.yaw + q.turn; }
        return .2 * smooth(560, 330, A) * smooth(90, 200, A);
    };
    add('boneHold', { land: LAND, twin: 'boneCastle', len: BACK + 40, after: 420, site: [460, 190], hall: true, tail: 14, mid: 205, reach: 390, over: [0, BACK + 14, 156, 66], overs: [[0, BACK + 14, 158, 70], [GATE - 24, GATE + 24, 158, 118], [BACK - 20, BACK + 20, 158, 104], [KEEP - 48, KEEP + 48, 60, 182]], berth: [175, -20, BACK + 40], span: [0, BACK + 20], filler: 'archRib', tick: hold,
        base: (W, O) => level(W, O, [0, 60, 120, 180, 240, 300, 360]) + 8, plots: g => [0, 100, 200, 300, 400].map(d => { const [x, , z] = place(g.O, d, 0); return [x, z, 205]; }),
        lie(g, d, o, h) { const k = smooth(95, 0, Math.hypot(Math.max(0, Math.abs(o) - 158), Math.max(0, -26 - d, d - BACK - 30))); if (k <= 0) return h; const [x, , z] = place(g.O, d, o); return mix(h, g.Y - .1 + ripple(x, z) * .6 * smooth(22, 44, Math.abs(o)), k); },
        clear: (d, o, b) => d > -40 - b && d < BACK + 40 + b && Math.abs(o) < 165 + b,
        lay(g, put) {
            g.gate = put('holdGate', GATE - 8, 0, 0, Math.PI, 1, BONE); put('holdArch', GATE + 10, 0, 0, Math.PI, 1, BONE); put('holdArch', BACK, 0, 0, 0, 1, BONE); g.lamps = []; for (const [m, d, o, yaw] of curtain(GATE + 10, BACK, SIDE, 3)) { const q = put(m, d, o, 0, yaw, 1, BONE); if (m === 'holdTower1') g.lamps.push(Object.assign(q, { d, r: 11 })); }
            g.her = put('holdKeep', KEEP, 0, 0, Math.PI, 1, BONE); g.head = put(SKULLS, KEEP, 0, MODELS.holdHead.at[1], Math.PI, 1, BONE); for (let i = 0; i < 10; i++) for (const e of [-1, 1]) { const d = [-34, -12, 12, 80, 104, 128, 152, 292, 316, 340][i]; g.lamps.push(Object.assign(put('holdTorch', d, e * (i < 3 ? 25 : 17), 0, 0, 1, BONE), { d, r: 2.6 })); }
            g.guard = []; for (const e of [-1, 1]) for (const [d0, d1, a, b] of [[92, 158, 34, 74], [302, 340, 36, 76]]) { const L = circuit(d0, d1, e * a, e * b), n = Math.floor(L.all / 7.4); for (let i = 0; i < n; i++) { const one = Object.assign(put(i % 9 ? 'legionary' : 'legionFlag', 0, 0, 0, 0, 2.4, BONE), { loop: L, run: i / n * L.all, j: rand() * .02 }), head = Object.assign(put('legionHead', 0, 0, 0, 0, 2.4, BONE), { of: one, turn: 0 }); g.guard.push(one, head); } } } });

    // ---------- Beside the way ----------
    // A smaller town: five towers, and a ring of shops about them looking out.
    Object.assign(LANDMARK, { boneCity: [1, 118, 146, 'h'], boneCastle: [1, 142, 172, 'h'] });
    // The castle again, a little smaller, with its gate turned to us.
    FRAME.push((dt, light) => { const f = flight, i = Math.floor(f.x / LAND_CELL), j = Math.floor(f.z / LAND_CELL); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const L = f.world.landmark(i + a, j + b); if (!L || L.kind !== 'boneCastle' || !L.items) continue; const far = Math.hypot(L.x - f.x, L.z - f.z), k = light * smooth(900, 650, far); if (k < .02) continue; for (const q of L.items) { const M = MODELS[q.m]; if (M.eyes) for (const p of M.eyes) flame(onModel(q, ...p), q.m === 'holdGate' ? 4.4 : 3, k, p[0], EMBER, 5); if (M.fire) flame(onModel(q, ...M.fire), 9, k, q.x, EMBER, 5); } } });
    VILLAGES.boneCastle = (L, r) => { const s = .82, out = [], at = (m, d, o, yaw, y = 0) => { const h = L.yaw + Math.PI, D = (d - 118) * s; out.push({ m, x: L.x + Math.sin(h) * D + Math.cos(h) * o * s, z: L.z - Math.cos(h) * D + Math.sin(h) * o * s, y: L.y - .25 + y * s, yaw: h + yaw, s, ink: BONE }); }; for (const q of curtain(20, 216, 97, 2)) at(...q); at('holdArch', 20, 0, Math.PI); at('holdGate', 2, 0, Math.PI); at('holdArch', 216, 0, 0); at('holdKeep', 130, 0, Math.PI); at('holdHead', 130, 0, Math.PI, MODELS.holdHead.at[1]); return out; };
    VILLAGES.boneCity = (L, r) => { const out = [], at = (m, a, d, s, yaw) => out.push({ m, x: L.x + Math.sin(a) * d, z: L.z - Math.cos(a) * d, y: L.y - .25, yaw, s, ink: BONE }), t0 = r() * TAU, k0 = Math.floor(r() * KINDS); at('necroDeco', 0, 0, 1.1, L.yaw); ['necroTwin', 'necroSpine', 'necroRib', 'necroSpine'].forEach((m, i) => at(m, t0 + i / 4 * TAU, 55, .85 + r() * .2, L.yaw + (r() - .5))); for (let i = 0; i < 12; i++) { const a = t0 + (i + .5) / 12 * TAU; at('necroBlock' + (i + k0) % KINDS, a, 99, 1, a); } return out; };
})();
