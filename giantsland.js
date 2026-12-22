'use strict';
// The great dead of Boneyard, set across our way: the dragon we fly right through, in at the jaws and out under the tail, past a heart that still beats.
(() => {
    const { share, BONE, FIRE, flame, plot } = GRAVES, { place, add } = GRAND, RED = [1, .06, .04], BRIGHT = 1.3, BEAT = 1.15;
    const LAND = GRAND.land({ share, plot, order: ['wyrmBones', null, null] });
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
    add('wyrmBones', { land: LAND, len: END, after: 330, site: [680, 175], hall: true, tail: 20, mid: 310, reach: 500, over: [0, 470, 60, 76], berth: [150, -20, 520], span: [-20, END + 60], filler: 'archRib', tick: (g, dt, k, gap) => dragon(g, dt, k * BRIGHT, gap),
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
})();
