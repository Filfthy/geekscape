'use strict';
// The great dead of Boneyard, set across our way: the dragon we fly right through, in at the jaws and out under the tail, past a heart that still beats.
// And the giant who wakes as we come, breaks out of the ground beside the way, and heaves himself across it on his hands with his chest over our heads, reaching for us.
(() => {
    const { share, BONE, FIRE, flame, plot } = GRAVES, { place, add } = GRAND, RED = [1, .06, .04], BRIGHT = 1, BEAT = 1.15;
    const LAND = GRAND.land({ share, plot, order: ['mammothMarch', 'boneHold', 'stampede', 'boneTown', null, 'boneStorm', 'wyrmBones', 'risenGiant', null] });
    const level = (W, O, ds) => { const h = ds.map(d => { const [x, , z] = place(O, d, 0); return W.height(x, z); }).sort((a, b) => a - b); return h[h.length >> 1]; }, ripple = (x, z) => 1.1 * noise(x / 26, z / 26, 77);
    // Where a point of a model is, with the model tipped up or down as well as turned.
    const onBone = (q, x, y, z) => { const c = Math.cos(q.tip || 0), t = Math.sin(q.tip || 0); return onModel(q, x, y * c - z * t, y * t + z * c); };
    const redden = (q, k) => { q.ink = BONE.map((v, i) => mix(v, RED[i], k)); };

    // ---------- The dragon ----------
    // How its back runs, d along our way, o to the right of it and y above the sand: up from the skull, along over the chest, down past the hips and away to one side.
    const HINGE = 88, JAWS = 19.5, BACK = [[104, 0, 37], [122, 0, 46], [150, 0, 56], [182, 0, 60], [212, 0, 57], [236, 0, 54], [300, 0, 58], [360, 0, 55], [414, 0, 49], [432, 0, 45], [456, 3, 41], [486, 12, 33], [518, 28, 24], [552, 52, 15], [588, 80, 8], [624, 108, 4], [660, 128, 2]];
    const along = d => { let i = 0; while (i < BACK.length - 2 && BACK[i + 1][0] < d) i++; const P = j => BACK[clamp(j, 0, BACK.length - 1)], a = P(i), b = P(i + 1), f = clamp((d - a[0]) / (b[0] - a[0]), 0, 1), m = q => { const l = (P(i + 1)[q] - P(i - 1)[q]) / (P(i + 1)[0] - P(i - 1)[0]) * (b[0] - a[0]), r = (P(i + 2)[q] - P(i)[q]) / (P(i + 2)[0] - P(i)[0]) * (b[0] - a[0]), t = f, u = t * t, v = u * t; return (2 * v - 3 * u + 1) * a[q] + (v - 2 * u + t) * l + (3 * u - 2 * v) * b[q] + (v - u) * r; }; return [m(1), m(2)]; };
    const HEART = 322, END = 470;
    const dragon = (g, dt, k, gap) => {
        const near = gap(HINGE), open = smooth(470, 150, near), T = g.t; g.skull.tip = mix(-.03, .44, open) + .012 * Math.sin(T * 1.3) * open;
        // The heart beats, and each beat runs out along the bones as a red glow.
        const b0 = g.beat || 0; g.beat = (b0 + dt * BEAT) % 1; if (g.beat < b0) { g.waves = [...(g.waves || []).filter(w => w < 2.6), 0]; } g.waves = (g.waves || []).map(w => w + dt); g.heart.step = g.beat;
        for (const q of g.items) if (q.at !== undefined) { let r = 0; for (const w of g.waves) { const e = Math.abs(q.at - HEART) - (w - .08) * 190; if (Math.abs(e) < 34) r = Math.max(r, (1 - Math.abs(e) / 34) * (1 - w / 2.6)); } redden(q, r); q.boost = 1 + r * .3; }
        // Cold fire in its eyes.
        const lit = smooth(640, 430, near) * smooth(-60, 0, near); if (lit > .02) for (const p of MODELS.wyrmSkull.eyes) flame(onBone(g.skull, ...p), 5.2 * (.6 + .4 * open), k * lit, p[0], FIRE, 5);
        return .1 * smooth(210, 130, gap(HEART)) * smooth(10, 60, gap(HEART));
    };
    add('wyrmBones', { land: LAND, len: END, after: 330, site: [680, 175], hall: true, tail: 20, mid: 310, reach: 500, over: [0, 470, 60, 84], overs: [[-20, 480, 66, 84], [175, 350, 205, 122], [440, 675, 150, 50]], berth: [150, -20, 520], span: [-20, END + 60], filler: 'archRib', tick: (g, dt, k, gap) => dragon(g, dt, k * BRIGHT, gap),
        base: (W, O) => level(W, O, [-60, 40, 140, 240, 340, 440, 540]) + .5, plots: g => [-20, 90, 200, 310, 420, 530, 620].map(d => { const [x, , z] = place(g.O, d, d > 460 ? 50 : 0); return [x, z, d > 180 && d < 340 ? 215 : 135]; }),
        lie(g, d, o, h) { const w = Math.abs(o - (d > 450 ? 50 : 0)), e = d > 200 && d < 340 ? 172 : 96, k = smooth(95, 0, Math.hypot(Math.max(0, w - e), Math.max(0, -50 - d, d - 665))); if (k <= 0) return h; const [x, , z] = place(g.O, d, o); return mix(h, g.Y - .6 + ripple(x, z) * smooth(14, 40, Math.abs(o)), k); },
        clear: (d, o, b) => d > -60 - b && d < 480 + b && Math.abs(o) < 72 + b || d > 190 - b && d < 370 + b && Math.abs(o) < 200 + b || d > 440 - b && d < 672 + b && o > -30 - b && o < 150 + b,
        lay(g, put) {
            g.skull = put('wyrmSkull', HINGE, 0, JAWS, Math.PI, 1, BONE); g.jaw = put('wyrmJaw', HINGE, 0, JAWS, Math.PI, 1, BONE); g.jaw.tip = .05;
            const bone = (d, s) => { const [o, y] = along(d), [o1, y1] = along(d + 4), q = put('wyrmBone', d, o, y, Math.PI + Math.atan2(o1 - o, 4), s, BONE); q.tip = -Math.atan2(y1 - y, 4); q.at = d; return q; };
            for (let d = 106, s = .82; d < 229; d += 11.2 * s) { s = .82 + .22 * smooth(106, 200, d); bone(d, s); } for (let d = 446, s = 1; d < 655; d += 11 * s) { s = mix(1, .24, (d - 446) / 209); bone(d, s); }
            for (let i = 0; i < 12; i++) { const d = 238 + i * 15.2, [, y] = along(d); put('wyrmRib' + [0, 1, 2, 2, 2, 2, 2, 2, 1, 1, 0, 0][i], d, 0, 0, Math.PI, y / 54, BONE).at = d; }
            for (const m of ['wyrmWingL', 'wyrmWingR']) put(m, 236, m === 'wyrmWingL' ? 7 : -7, 51, Math.PI, 1, BONE).at = 250; put('wyrmArms', 240, 0, 0, Math.PI, 1, BONE).at = 246; put('wyrmHips', 430, 0, 0, Math.PI, 1, BONE).at = 430;
            g.heart = put('wyrmHeart', HEART, 0, along(HEART)[1] - 27, 0, 1, RED); } });

    // ---------- The giant ----------
    // He crawls across from right to left, so that everything about him is measured from under his chest: d along our way, o to the right of it, y above the sand.
    const MID = 200, UPPER = 48, FORE = 41, SKULL = 17, SANDY = [1, .42, .04], P2 = Math.PI / 2, sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a);
    const point = (q, a, b) => { const v = sub(b, a); q.x = a[0]; q.y = a[1]; q.z = a[2]; q.yaw = Math.atan2(v[0], -v[2]); q.tip = Math.asin(clamp(v[1] / (len(v) || 1), -1, 1)); };      // a bone from a, pointing at b
    // Where each hand is as we come nearer: how far off we are, then d, o, y, tipped up, turned, and how far it is clenched.
    const NEAR = [[900, -24, -26, -62, 1.4, -Math.PI, .1], [505, -24, -26, -62, 1.4, -Math.PI, .1], [448, -24, -26, 42, 1.4, -Math.PI, .05], [420, -24, -25, 45, 1.25, -Math.PI, .8], [392, -24, -27, 44, 1.4, -Math.PI, .1], [348, -38, -48, 3.4, -.05, -2.3, .55], [235, -38, -48, 3.4, -.05, -2.3, .55], [186, -70, -8, 58, 1.2, -Math.PI, .1], [164, -75, -10, 62, 1.35, -Math.PI + .1, .45], [142, -76, -11, 64, 1.3, -Math.PI, 0], [103, -57, -34, 3.6, -.05, -2.7, .5], [-99, -57, -34, 3.6, -.05, -2.7, .6]];
    const OTHER = [[900, 30, -30, -62, 1.4, -1.6, .1], [470, 30, -30, -62, 1.4, -1.6, .1], [418, 30, -30, 38, 1.4, -1.6, .1], [385, 30, -30, 40, 1.3, -1.6, .7], [340, 36, -58, 3.4, -.05, -1.3, .55], [-99, 36, -58, 3.4, -.05, -1.3, .6]];
    const key = (K, gap) => { let i = 0; while (i < K.length - 2 && gap < K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = smooth(a[0], b[0], gap); return a.map((v, q) => mix(v, b[q], k)); };
    const burst = (g, p, n, v, up) => { for (let i = 0; i < n; i++) { const a = rand() * TAU, s = v * (.3 + rand() * .8), r = 3 + rand() * 9; g.spray.push([p[0] + Math.cos(a) * r, p[1] + 1, p[2] + Math.sin(a) * r, Math.cos(a) * s, up * (.4 + rand() * .9), Math.sin(a) * s, 0, 1 + rand() * .8]); } };
    const giant = (g, dt, k, gap) => {
        const f = flight, O = g.O, D = gap(MID), was = g.last ?? D, past = v => was >= v && D < v, at = (d, o, y) => place(O, MID + d, o, g.Y + y), T = g.t, up = smooth(355, 205, D), back = O.h - P2; g.last = D;
        // His chest, heaved up out of the ground, and the back that holds it to the hips.
        const c = g.chest, [x, y, z] = at(0, 4, mix(-38, 56, up) + 1.1 * Math.sin(T * 1.7) * up); Object.assign(c, { x, y, z, yaw: back, tip: .3 * up + .02 * Math.sin(T * 1.1) }); const W = onBone(c, ...MODELS.risenChest.waist), H = onBone(g.hips, 0, 9, -12);
        g.loin.forEach((q, i) => { const n = g.loin.length, L = t => W.map((v, j) => mix(v, H[j], t) + (j === 1 ? 7 * Math.sin(Math.PI * t) * up : 0)), a = (i + .5) / n; point(q, L(a), L(a - .1)); });
        // His skull, watching us, and the neck to it.
        const N = onBone(c, ...MODELS.risenChest.neck), s = g.skull, S0 = place(O, 0, 0), S1 = place(O, -14, -19), Q = [N[0] + S1[0] - S0[0], N[1] + 5, N[2] + S1[2] - S0[2]], dx = f.x - Q[0], dz = f.z - Q[2], face = O.h + Math.PI, turn = clamp(wrap(Math.atan2(dx, -dz) - face), -1.5, 1.5), nod = clamp(Math.atan2(f.y - Q[1], Math.hypot(dx, dz)), -.75, .1), e = Math.min(1, dt * 3); g.turn = mix(g.turn ?? turn, turn, e); g.nod = mix(g.nod ?? nod, nod, e);
        const roar = smooth(240, 200, D) * smooth(135, 165, D) + smooth(138, 104, D), shake = .03 * Math.sin(T * 31) * roar; Object.assign(s, { x: Q[0], y: Q[1], z: Q[2], yaw: face + g.turn + shake, tip: g.nod + .16 * roar }); const J = onBone(s, ...MODELS.giantSkull.jaw); Object.assign(g.jaw, { x: J[0], y: J[1], z: J[2], yaw: s.yaw, tip: s.tip - .06 - .5 * Math.min(1, roar) });
        const B = onBone(s, 0, -.3, .5); g.neck.forEach((q, i) => { const n = g.neck.length, L = t => N.map((v, j) => mix(v, B[j], t)), a = (i + .5) / n; point(q, L(a), L(a + .1)); });
        // His arms: the hand goes where it is wanted, and the elbow stands out and up from it.
        g.arms.forEach((A, i) => { const K = key(i ? OTHER : NEAR, D), sd = i ? 1 : -1, S = onBone(c, sd * 28, 0, -17); let to = at(K[1], K[2], K[3]), v = sub(to, S), L = len(v); const most = UPPER + FORE - .6; if (L > most) { to = S.map((n, j) => n + v[j] / L * most); v = sub(to, S); L = most; } const u = v.map(n => n / L), a = (UPPER * UPPER - FORE * FORE + L * L) / (2 * L), h = Math.sqrt(Math.max(0, UPPER * UPPER - a * a)), out = sub(at(sd, 0, 0), at(0, 0, 0)), pole = [out[0] * .7, 1, out[2] * .7], m = dot(pole, u), w = pole.map((n, j) => n - u[j] * m), l = len(w) || 1, E = S.map((n, j) => n + u[j] * a + w[j] / l * h);
            point(A.upper, S, E); point(A.fore, E, to); Object.assign(A.hand, { x: to[0], y: to[1], z: to[2], yaw: O.h + K[5], tip: K[4], step: K[6] * .5 }); });
        // The sand thrown up as each part of him breaks through, and as his hand comes down.
        if (past(484)) burst(g, at(-24, -26, 0), 46, 13, 34); if (past(451)) burst(g, at(30, -30, 0), 46, 13, 34); for (const [v, d, o] of [[322, 0, 26], [312, 10, -10], [302, -10, 4], [294, 4, -34], [286, 0, 14]]) if (past(v)) burst(g, at(d, o, 0), 40, 20, 36); if (past(107)) { burst(g, at(-66, -36, 0), 80, 34, 26); g.ring = 0; f.jolt = f.time; }
        for (const b of g.spray) { b[6] += dt; b[4] -= 34 * dt; b[0] += b[3] * dt; b[1] += b[4] * dt; b[2] += b[5] * dt; loose.line([b[0] - b[3] * .07, b[1] - b[4] * .07, b[2] - b[5] * .07], [b[0], b[1], b[2]], SANDY, k * (1 - b[6] / b[7])); } g.spray = g.spray.filter(b => b[6] < b[7] && b[1] > g.Y - 2);
        if (g.ring !== undefined && (g.ring += dt) < 1.1) { const p = at(-66, -36, 0), R = 8 + g.ring * 70; let last = null; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, q = [p[0] + Math.cos(a) * R, g.Y + .5, p[2] + Math.sin(a) * R]; if (last) loose.line(last, q, SANDY, k * (1 - g.ring / 1.1)); last = q; } }
        g.earth.y = g.Y - 22 * (1 - smooth(335, 285, D)); const lit = smooth(330, 280, D) * smooth(-40, 0, D); if (lit > .02) for (const p of MODELS.giantSkull.eyes) flame(onBone(s, ...p), 3.6 + 2.2 * roar, k * lit, p[0], FIRE, 4);
        return .13 * smooth(200, 110, D) * smooth(15, 60, D);
    };
    add('risenGiant', { land: LAND, len: 290, after: 200, site: [380, 165], hall: true, tail: 14, mid: MID, reach: 270, over: [MID - 85, MID + 70, 105, 100], berth: [150, MID - 90, MID + 70], span: [MID - 90, MID + 70], filler: 'archRib', tick: (g, dt, k, gap) => giant(g, dt, k * BRIGHT, gap),
        base: (W, O) => level(W, O, [60, 120, 160, 200, 240, 290]) + .5, plots: g => [90, 200, 300].map(d => { const [x, , z] = place(g.O, d, 15); return [x, z, 175]; }),
        lie(g, d, o, h) { const k = smooth(95, 0, Math.hypot(Math.max(0, Math.abs(o - 15) - 125), Math.max(0, 70 - d, d - 300))); if (k <= 0) return h; const [x, , z] = place(g.O, d, o); return mix(h, g.Y - .6 + ripple(x, z) * smooth(14, 40, Math.abs(o)), k); },
        clear: (d, o, b) => d > 80 - b && d < 310 + b && o > -115 - b && o < 135 + b,
        lay(g, put) { const one = (m, s = 1) => put(m, MID, 0, -80, 0, s, BONE); g.chest = one('risenChest'); g.hips = put('risenHips', MID, 86, 8, -P2, 1, BONE); g.hips.tip = .3; g.loin = Array.from({ length: 6 }, () => one('risenVert', 1.2)); g.neck = [0, 1, 2].map(() => one('risenVert', .95)); g.skull = one('giantSkull', SKULL); g.jaw = one('giantJaw', SKULL); g.arms = ['risenHandL', 'risenHandR'].map(m => ({ upper: one('risenUpper'), fore: one('risenFore'), hand: one(m) })); g.earth = put('risenEarth', MID, 88, 0, 0, 1, SANDY); } });
})();
