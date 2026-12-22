'use strict';
// The march of the mammoths: a whole family of bones crossing our way, and the mother of them all so big that we go under her, in between her legs, as she steps over us.
// Everything about them hangs on how far off we still are, so that however fast we come she has always got to the same place in the same stride when we do.
(() => {
    const { share, BONE, flame } = GRAVES, { place, add } = GRAND, LAND = GRAND.lands.find(L => L.share === share), SANDY = [1, .42, .04], COLD = [.1, .95, 1];
    const HER = 170, BIG = 12, WALK = .42;       // where she crosses, how big she is, and how far any of them goes for each step of ours
    // The rest: [model, how far along they cross, how far past our line they are as we come to it (less than nothing: still to cross), size]
    const REST = [['boneMammoth', 62, -66, 6], ['boneMammoth', 98, 62, 5.2], ['boneMammoth', 122, 33, 1.9], ['boneMammoth', 214, -36, 2.4], ['boneMammoth', 232, -62, 3], ['boneMammoth', 246, 64, 6.2], ['boneMammoth', 290, -74, 5.6], ['boneMammoth', 312, 44, 2.2]];
    const level = (W, O) => { const h = [60, 110, 170, 230, 290].map(d => { const [x, , z] = place(O, d, 0); return W.height(x, z); }).sort((a, b) => a - b); return h[2] + .5; };
    const throwUp = (g, x, z, n, wide, v, up) => { for (let i = 0; i < n; i++) { const a = rand() * TAU, r = wide * (.5 + rand() * .5), s = v * (.3 + rand() * .7); g.spray.push([x + Math.cos(a) * r, g.Y + .3, z + Math.sin(a) * r, Math.cos(a) * s, up * (.3 + rand() * .7), Math.sin(a) * s, 0, .5 + rand() * .7]); } };
    const tick = (g, dt, k, gap) => {
        const f = flight, T = g.t;
        for (const q of g.herd) { const to = gap(q.d), o = g.S * (q.past - to * WALK), [x, , z] = place(g.O, q.d, o), M = MODELS[q.m]; const was = q.step; q.x = x; q.z = z; q.y = g.Y - .1; q.step = (((q.beat - to * WALK / (M.stride * q.s)) % 1) + 1) % 1; q.moved = q.step - was + (q.step < was - .5 ? 1 : 0); q.was = was; }
        // Every one of her feet comes down hard enough to be felt.
        const her = g.her, near = Math.abs(gap(HER)); if (her.moved > 0 && her.moved < .3) MODELS.boneMatriarch.feet.forEach(([x, z, at]) => { const a = (her.was + at) % 1, b = a + her.moved; if (a < 1 && b >= 1 && near < 420) { const p = onModel(her, x, 0, z); throwUp(g, p[0], p[2], 34, 9, 17, 15); g.rings.push([p[0], p[2], 0]); if (near < 170) f.jolt = f.time; } });
        for (const q of g.herd) if (q !== her && Math.hypot(q.x - f.x, q.z - f.z) < 200 && rand() < dt * q.s * 1.6) { const c = onModel(q, (rand() < .5 ? -1 : 1) * 1.2, 0, rand() < .5 ? -2.6 : 2.2); throwUp(g, c[0], c[2], 3, .5 * q.s, 1.4 * q.s, 1.6 * q.s); }
        for (const b of g.spray) { b[6] += dt; b[4] -= 26 * dt; b[0] += b[3] * dt; b[1] += b[4] * dt; b[2] += b[5] * dt; loose.line([b[0] - b[3] * .07, b[1] - b[4] * .07, b[2] - b[5] * .07], [b[0], b[1], b[2]], SANDY, k * (1 - b[6] / b[7])); } g.spray = g.spray.filter(b => b[6] < b[7] && b[1] > g.Y - 1);
        for (const r of g.rings) { r[2] += dt; const R = 9 + r[2] * 46; let last = null; for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, q = [r[0] + Math.cos(a) * R, g.Y + .4, r[1] + Math.sin(a) * R]; if (last) loose.line(last, q, SANDY, k * Math.max(0, 1 - r[2] / 1.1)); last = q; } } g.rings = g.rings.filter(r => r[2] < 1.1);
        // She watches us come, and throws her head up as we get close, with her eyes alight.
        GRAND.face(g, dt, 520, .8, .95); const D = gap(HER), up = smooth(300, 225, D) * smooth(95, 160, D), h = g.head; h.tip += .34 * up + .025 * Math.sin(T * 1.1); h.yaw += .05 * Math.sin(T * 21) * up; h.y += MODELS.boneMatriarch.bobs * Math.sin(her.step * 2 * TAU) * BIG;
        const c = Math.cos(h.tip), t = Math.sin(h.tip); for (const [x, y, z] of MODELS.boneMatriarchHead.eyes) flame(onModel(h, x, y * c - z * t, y * t + z * c), 5 + 3.5 * up, k, x, COLD, 5);
        for (const q of g.bones) q.gone = 1.45;      // as bright from far off as the rest of them are close to
        return .12 * smooth(260, 150, D) * smooth(20, 70, D);
    };
    add('mammothMarch', { land: LAND, len: 330, after: 260, site: [420, 210], hall: true, tail: 14, mid: HER, reach: 330, over: [40, 320, 210, 70], overs: [[30, 330, 210, 62], [HER - 30, HER + 30, 190, 132]], berth: [170, 20, 330], span: [10, 340], filler: 'archRib', tick, base: level,
        plots: g => [70, 170, 270].flatMap(d => [-120, 0, 120].map(o => { const [x, , z] = place(g.O, d, o); return [x, z, 150]; })),
        lie(g, d, o, h) { const k = smooth(80, 0, Math.hypot(Math.max(0, Math.abs(o) - 215), Math.max(0, 20 - d, d - 335))); return k <= 0 ? h : mix(h, g.Y, k); },
        clear: (d, o, b) => d > 20 - b && d < 336 + b && Math.abs(o) < 205 + b,
        lay(g, put) {
            const S = g.S = rand() < .5 ? 1 : -1, yaw = S * Math.PI / 2, one = (m, d, past, s, beat) => Object.assign(put(m, d, 0, -.1, yaw, s, BONE), { d, past, beat });
            g.her = one('boneMatriarch', HER, 0, BIG, S > 0 ? .479 : .979); g.herd = [g.her, ...REST.map(([m, d, past, s]) => one(m, d, past, s, rand()))]; g.head = put('boneMatriarchHead', HER, 0, 80, yaw, BIG, BONE); g.rings = []; g.bones = [g.her, g.head];
        } });
})();
