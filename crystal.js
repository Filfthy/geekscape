'use strict';
// The crystal lands' wonders: the great crystal spire with light climbing its shafts, split geodes lined with crystal, a henge of leaning crystals
// round a glowing pool with light running to its heart, floating shards, and a prism splitting a white beam into a rainbow.
// Models stand on y = 0 and face -z. Line colours: 0 the thing's own, 1 white, 2 red, 3 green, 4 yellow, 5 cyan, 6 magenta, 7 blue, 8 orange.
(() => {
    const TAU = Math.PI * 2, { pose, make } = BUILD;
    // A hexagonal crystal: a shaft of radius r and height h with a pointed tip, leaning tx about x and tz about z. Returns a point-maker along its axis.
    function prism(M, x, y, z, r, h, tip, ink, tx = 0, tz = 0, n = 6) {
        const P = (a, b, c) => { const cx = Math.cos(tx), sx = Math.sin(tx); [b, c] = [b * cx - c * sx, b * sx + c * cx]; const cz = Math.cos(tz), sz = Math.sin(tz); [a, b] = [a * cz - b * sz, a * sz + b * cz]; return [x + a, y + b, z + c]; };
        const ring = (yy, rr) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU + .3; return P(Math.cos(q) * rr, yy, Math.sin(q) * rr); });
        const lo = ring(-r * .6, r), hi = ring(h, r), t = P(0, h + tip, 0);
        M.loft([lo, hi], ink, { caps: [false, false], hoops: true, posts: true }); M.loft([hi, hi.map(() => t)], ink, { caps: [false, false], hoops: false, posts: true });
        if (r > 5) for (let i = 0; i < n; i++) { const q = (i + .5) / n * TAU + .3, k = Math.cos(Math.PI / n); M.line([P(Math.cos(q) * r * k, -r * .6, Math.sin(q) * r * k), P(Math.cos(q) * r * k, h, Math.sin(q) * r * k), t], ink); for (const f of [.3, .62]) M.line(ring(h * f, r * 1.002), ink, true); }
        return { P, ring, h, tip, r };
    }
    // A band of light climbing a crystal: round the shaft, narrowing up the tip, then running back down hidden inside it, so the loop never jumps.
    function band(M, c, f, ink) { const H = c.h + c.tip, y = f * H * 1.02 - c.r * .4, rr = y > c.h ? c.r * 1.05 * Math.max(0, 1 - (y - c.h) / c.tip) : c.r * 1.05 * Math.min(1, f / .05); M.line(c.ring(Math.min(y, H), Math.max(rr, .001)), ink, true); }

    // The crystal spire: a great central shaft, six leaning round it, ten smaller in an outer ring, light rising up them all.
    pose('crystalSpire', 32, (M, u) => {
        const mid = prism(M, 0, 0, 0, 9, 95, 24, 5); band(M, mid, u % 1, 1); band(M, mid, (u + .5) % 1, 1);
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .2, d = 17, h = 54 + (i % 3) * 8, c = prism(M, Math.cos(a) * d, 0, Math.sin(a) * d, 5.5, h, 13, i % 2 ? 6 : 1, Math.sin(a) * .2, -Math.cos(a) * .2); band(M, c, (u + i / 6) % 1, 4); }
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .5, d = 31, h = 24 + (i % 4) * 6; prism(M, Math.cos(a) * d, 0, Math.sin(a) * d, 3.4, h, 8, [5, 6, 1, 4][i % 4], Math.sin(a) * .36, -Math.cos(a) * .36); }
    });

    // Half a split geode: a rough stone bowl standing on edge, its open face to -z, lined inside with crystal points round a pulsing glow.
    pose('geodeHalf', 16, (M, u) => {
        const R = 14, cy = R * .85, rnd = (i, k) => .9 + .14 * Math.sin(i * 2.7 + k * 1.3) + .06 * Math.sin(i * 5.1), rings = [];
        for (let k = 0; k <= 5; k++) { const ph = k / 5 * Math.PI / 2, rr = R * Math.cos(ph), zz = R * Math.sin(ph); rings.push(Array.from({ length: 14 }, (_, i) => { const q = i / 14 * TAU, j = rnd(i, k); return [Math.cos(q) * rr * j, cy + Math.sin(q) * rr * j, zz * (k ? 1 : .1 * Math.sin(i * 3))]; })); }
        M.loft(rings, 0, { caps: [false, true], hoops: true, posts: true });
        for (let i = 0; i < 26; i++) { const q = i * 2.399, ph = .15 + (i % 7) / 7 * 1.25, rr = R * .92 * Math.cos(ph), base = [Math.cos(q) * rr, cy + Math.sin(q) * rr, R * .92 * Math.sin(ph)], L = .35 + .2 * ((i * .618) % 1), tip = [base[0] * (1 - L), cy + (base[1] - cy) * (1 - L), base[2] * (1 - L) - 1.5], w = 1.1, col = [5, 6, 1, 5, 7][i % 5];
            const s = Array.from({ length: 4 }, (_, k) => { const a = k / 4 * TAU + i; return [base[0] + Math.cos(a) * w, base[1] + Math.sin(a) * w, base[2]]; }); M.loft([s, s.map(() => tip)], col, { caps: [false, false], hoops: false, posts: true }); }
        for (let k = 0; k < 3; k++) { const f = (u + k / 3) % 1, r = .5 + f * R * .55; M.line(Array.from({ length: 12 }, (_, i) => { const q = i / 12 * TAU; return [Math.cos(q) * r, cy + Math.sin(q) * r, R * .55]; }), k ? 6 : 1, true); }
    });

    // A crystal henge, built like the old stone ones: an outer ring of crystal uprights with crystal lintels laid across their tops, a few fallen,
    // an inner horseshoe of taller trilithons, and a glowing pool at the heart with ripples spreading.
    // A lintel: a flat crystal slab from a to b, wide across and thin up, its ends cut in chisel facets rather than points.
    const beam = (M, a, b, r, ink) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), t = d.map(v => v / L), X = [-t[2], 0, t[0]].map(v => v / (Math.hypot(t[0], t[2]) || 1)), Y = [0, 1, 0];
        const sec = (c, k) => [[0, 1.6], [.75, .9], [.75, -.9], [0, -1.6], [-.75, -.9], [-.75, .9]].map(([v, w]) => [0, 1, 2].map(q => c[q] + (Y[q] * v * .95 + X[q] * w) * r * k));
        const e0 = a.map((v, q) => v - t[q] * r * 1.3), e1 = b.map((v, q) => v + t[q] * r * 1.3);
        M.loft([sec(e0, .35), sec(a, 1), sec(b, 1), sec(e1, .35)], ink, { caps: [true, true], hoops: true, posts: true }); };
    // An upright: a crystal blade, wide and thin, its top cut to a faceted point, white facets glinting on its face and small crystals at its foot.
    const upright = (M, x, z, w, h, ink, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw), P = (u, y, v) => [x + u * c - v * s, y, z + u * s + v * c];
        const sec = (y, k) => [[-1, 0], [-.6, -.45], [.6, -.45], [1, 0], [.6, .45], [-.6, .45]].map(([u, v]) => P(u * w * 1.5 * k, y, v * w * 1.5 * k));
        M.loft([sec(-.6, 1.08), sec(h * .82, 1), sec(h * .82, 1).map(() => P(w * .25, h + 1.6, 0))], ink, { caps: [false, false], hoops: true, posts: true });
        for (const sd of [-1, 1]) { M.line([P(-w * .9, h * .2, sd * w * .7), P(w * .3, h * .62, sd * w * .7), P(w * .25, h + 1.6, 0)], 1); }
        for (let k = 0; k < 3; k++) { const a = yaw + k * 2.1 + .5, b = [x + Math.cos(a) * w * 1.7, 0, z + Math.sin(a) * w * 1.7], R = Array.from({ length: 4 }, (_, i) => { const q = i / 4 * TAU + k; return [b[0] + Math.cos(q) * .6, 0, b[2] + Math.sin(q) * .6]; }); M.loft([R, R.map(() => [b[0] + Math.cos(a) * 1.1, 2.4 + k * .7, b[2] + Math.sin(a) * 1.1])], ink, { caps: [false, false], hoops: false, posts: true }); }
        return h; };
    pose('crystalHenge', 24, (M, u) => {
        const R = 25, N = 12, H = 15, cols = [5, 6, 1], tops = [];
        for (let i = 0; i < N; i++) { const a = i / N * TAU; if (i === 7) { tops.push(null); continue; } upright(M, Math.cos(a) * R, Math.sin(a) * R, 1.7, H + (i % 3 === 1 ? .6 : 0), cols[i % 3], a); tops.push([Math.cos(a) * R, H + 2.4, Math.sin(a) * R]); }
        for (let i = 0; i < N; i++) { const A = tops[i], B = tops[(i + 1) % N]; if (!A || !B || i === 3) continue; beam(M, A, B, 1.05, cols[(i + 1) % 3]); }
        { const a = 7 / N * TAU; beam(M, [Math.cos(a) * (R + 4), 1.1, Math.sin(a) * (R + 4) - 3], [Math.cos(a) * (R + 6), 1.1, Math.sin(a) * (R + 6) + 4], 1.1, 6); beam(M, [Math.cos(3.5 / N * TAU) * (R - 3), 1, Math.sin(3.5 / N * TAU) * (R - 3)], [Math.cos(3.5 / N * TAU) * (R - 9), 1.4, Math.sin(3.5 / N * TAU) * (R - 9) + 2], 1.05, 1); }
        for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + (k - 1) * .95, d = 13, w = 4.2, h = 20 + (k === 1 ? 5 : 0), c = [Math.cos(a) * d, Math.sin(a) * d], tx = -Math.sin(a), tz = Math.cos(a), L = [c[0] - tx * w, c[1] - tz * w], Rr = [c[0] + tx * w, c[1] + tz * w];
            upright(M, L[0], L[1], 2, h, cols[k], a); upright(M, Rr[0], Rr[1], 2, h, cols[k], a); beam(M, [L[0] - tx * 1.6, h + 2.6, L[1] - tz * 1.6], [Rr[0] + tx * 1.6, h + 2.6, Rr[1] + tz * 1.6], 1.3, cols[(k + 1) % 3]); }
        for (let k = 0; k < 3; k++) { const f = (u + k / 3) % 1, r = .3 + f * 8; M.line(Array.from({ length: 16 }, (_, i) => { const q = i / 16 * TAU; return [Math.cos(q) * r, .3, Math.sin(q) * r]; }), k ? 5 : 1, true); }
        M.line(Array.from({ length: 20 }, (_, i) => { const q = i / 20 * TAU; return [Math.cos(q) * 8.5, .3, Math.sin(q) * 8.5]; }), 5, true);
    });

    // A floating shard: a long double-pointed crystal.
    make('shardFloat', M => { const r = 3, ring = Array.from({ length: 6 }, (_, i) => { const q = i / 6 * TAU; return [Math.cos(q) * r, 0, Math.sin(q) * r]; }), mid = ring.map(([x, , z]) => [x * .75, 3, z * .75]); M.loft([ring.map(() => [0, -12, 0]), ring, mid, mid.map(() => [0, 13, 0])], 0, { caps: [false, false], hoops: true, posts: true }); });

    // A prism on a plinth, a white beam striking one face and a rainbow fanning out of the other down to the ground.
    pose('prismBeam', 16, (M, u) => {
        const B = 4, T = [[-6, B], [6, B], [0, B + 10.4]]; M.box(0, 0, 0, 14, B, 9, 1);
        const face = z => T.map(([x, y]) => [x, y, z]); M.loft([face(-3.5), face(3.5)], 0, { caps: [true, true], hoops: true, posts: true });
        const inP = [-3, B + 5.2, 0], outP = [3, B + 5.2, 0]; M.line([[-46, 30 + Math.sin(u * TAU) * .5, 0], inP], 1); M.line([[-46, 30.8 + Math.sin(u * TAU) * .5, 0], [inP[0], inP[1] + .5, 0]], 1);
        [2, 8, 4, 3, 5, 7, 6].forEach((c, i) => { const x = 34 + i * 4 + Math.sin(u * TAU + i) * .6, end = [x, 0, 0]; for (const dz of [-.7, .7]) M.line([[outP[0], outP[1] - i * .25, dz], [end[0], end[1], dz]], c); });
    });
})();

// A geode slice standing on its rim: a ring of rough stone, crystals pointing inward all round it, and a glow pulsing at the heart. Clean from front or back.
(() => {
    const TAU = Math.PI * 2, { pose } = BUILD;
    pose('geodeSlice', 16, (M, u) => {
        const N = 18, R = 15, R1 = 11, T = 2.2, cy = 14.2, j = i => 1 + .07 * Math.sin(i * 2.3) + .05 * Math.sin(i * 5.7 + 1), at = (i, r, z) => { const q = i / N * TAU; return [Math.cos(q) * r, cy + Math.sin(q) * r, z]; };
        const outer = z => Array.from({ length: N }, (_, i) => at(i, R * j(i), z)), inner = z => Array.from({ length: N }, (_, i) => at(i, R1 * (1 + .04 * Math.sin(i * 3.1)), z));
        M.loft([outer(-T), outer(T)], 0, { caps: [false, false], hoops: true, posts: true });
        for (const z of [-T, T]) M.loft([outer(z), inner(z * .8)], 0, { caps: [false, false], hoops: true, posts: false });
        M.loft([inner(-T * .8), inner(T * .8)], 0, { caps: [false, false], hoops: false, posts: false });
        for (let i = 0; i < 30; i++) { const q = (i + .5) / 30 * TAU, z = ((i * 7) % 5 - 2) * .55, b = [Math.cos(q) * R1 * .98, cy + Math.sin(q) * R1 * .98, z], L = .3 + .22 * ((i * .618) % 1), t = [b[0] * (1 - L), cy + (b[1] - cy) * (1 - L), z * .4], w = .75, col = [5, 6, 1][i % 3];
            const s = Array.from({ length: 4 }, (_, k) => { const a = k / 4 * TAU + i; return [b[0] + Math.cos(a) * w * Math.abs(Math.sin(q)) , b[1] + Math.cos(a) * w * Math.abs(Math.cos(q)), b[2] + Math.sin(a) * w]; }); M.loft([s, s.map(() => t)], col, { caps: [false, false], hoops: false, posts: true }); }
        for (let k = 0; k < 3; k++) { const f = (u + k / 3) % 1, r = .4 + f * 4.6; M.line(Array.from({ length: 12 }, (_, i) => { const q = i / 12 * TAU; return [Math.cos(q) * r, cy + Math.sin(q) * r, 0]; }), k ? 4 : 1, true); }
    });
})();

// A crystal village: huts with faceted walls and crystal-point roofs, glowing doors and windows; a tall crystal tower lit up its height; crystal lamps along the paths.
(() => {
    const TAU = Math.PI * 2, { pose, make } = BUILD;
    const hexr = (y, r, n = 6, rot = Math.PI / 6) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU + rot; return [Math.cos(q) * r, y, Math.sin(q) * r]; });
    // a window or door on a wall face facing -z at distance d: a glowing outline
    const pane = (M, d, x0, x1, y0, y1, ink = 4) => M.line([[x0, y0, -d], [x1, y0, -d], [x1, y1, -d], [x0, y1, -d]], ink, true);
    const turn = (p, a) => [p[0] * Math.cos(a) - p[2] * Math.sin(a), p[1], p[0] * Math.sin(a) + p[2] * Math.cos(a)];
    make('crystalHut', M => { const r = 4, h = 4.6, d = r * Math.cos(Math.PI / 6) + .02;
        M.loft([hexr(-.5, r * 1.04), hexr(h, r), hexr(h + .5, r * 1.18)], 0, { caps: [false, false], hoops: true, posts: true });
        M.loft([hexr(h + .5, r * 1.18), hexr(h + 3.6, r * .5), hexr(h + 3.6, r * .5).map(() => [0, h + 8.4, 0])], 0, { caps: [true, false], hoops: true, posts: true });
        pane(M, d, -1, 1, 0, 3.1); M.line([[0, 3.1, -d], [0, 3.7, -d]], 4);
        for (const a of [TAU / 3, -TAU / 3]) { const q = [[-.7, 2.2, -d], [.7, 2.2, -d], [.7, 3.4, -d], [-.7, 3.4, -d]].map(p => turn(p, a)); M.line(q, 4, true); }
        for (const a of [.9, 2.6, 4.4]) { const b = [Math.cos(a) * r * .95, 0, Math.sin(a) * r * .95]; M.loft([hexr(0, .5, 4).map(p => [b[0] + p[0], 0, b[2] + p[2]]), hexr(0, .5, 4).map(() => [b[0] * 1.15, 2.4, b[2] * 1.15])], 0, { caps: [false, false], hoops: false, posts: true }); } });
    pose('crystalTower', 16, (M, u) => { const r = 3.6, H = 20, d = r * Math.cos(Math.PI / 6) + .02;
        M.loft([hexr(-.5, r * 1.15), hexr(H * .45, r), hexr(H, r * .85), hexr(H, r * .85).map(() => [0, H + 9, 0])], 0, { caps: [false, false], hoops: true, posts: true });
        pane(M, d * 1.05, -1.1, 1.1, 0, 3.4);
        for (let k = 0; k < 4; k++) { const y = 6 + k * 3.4, rr = r * (1 - .15 * (y / H)) * Math.cos(Math.PI / 6) + .03; for (let s = 0; s < 6; s += 2) { const a = s / 6 * TAU + k * Math.PI / 3; M.line([[-.45, y, -rr], [.45, y, -rr], [.45, y + 1.4, -rr], [-.45, y + 1.4, -rr]].map(p => turn(p, a)), 4, true); } }
        const g = .9 + .35 * Math.sin(u * TAU); M.loft([hexr(H + 9.6, g * .1).map(() => [0, H + 9.6 - g * 1.3, 0]), hexr(H + 9.6, g), hexr(H + 9.6, g).map(() => [0, H + 9.6 + g * 1.3, 0])], 4, { caps: [false, false], hoops: true, posts: true });
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .4, b = [Math.cos(a) * r * 1.4, 0, Math.sin(a) * r * 1.4]; M.loft([hexr(0, .9, 5).map(p => [b[0] + p[0], 0, b[2] + p[2]]), hexr(0, .9, 5).map(() => [b[0] * 1.25, 5 + i % 2 * 2, b[2] * 1.25])], i % 2 ? 6 : 5, { caps: [false, false], hoops: false, posts: true }); } });
    pose('crystalLamp', 16, (M, u) => { M.loft([hexr(0, .35, 4), hexr(6, .22, 4)], 0, { caps: [false, true], hoops: false, posts: true }); const g = .7 + .2 * Math.sin(u * TAU); M.loft([hexr(6.9, g, 6).map(() => [0, 6.9 - g * 1.2, 0]), hexr(6.9, g, 6), hexr(6.9, g, 6).map(() => [0, 6.9 + g * 1.2, 0])], 4, { caps: [false, false], hoops: true, posts: true }); });
})();

// Crystal caverns: vaults of crystal arching over the way, crystals pointing down from the roof and leaning in from the walls.
// And a crystal pylon: a tall clean shaft for lightning to leap between.
(() => {
    const TAU = Math.PI * 2, { make } = BUILD;
    const spike = (M, b, t, r, ink, n = 5) => { const ring = Array.from({ length: n }, (_, i) => { const q = i / n * TAU + b[0]; const d = [t[0] - b[0], t[1] - b[1], t[2] - b[2]], L = Math.hypot(...d), u = d.map(v => v / L), a = Math.abs(u[2]) < .9 ? [0, 0, 1] : [1, 0, 0], X = [u[1] * a[2] - u[2] * a[1], u[2] * a[0] - u[0] * a[2], u[0] * a[1] - u[1] * a[0]], xl = Math.hypot(...X), XX = X.map(v => v / xl), Y = [u[1] * XX[2] - u[2] * XX[1], u[2] * XX[0] - u[0] * XX[2], u[0] * XX[1] - u[1] * XX[0]]; return [0, 1, 2].map(k => b[k] + (XX[k] * Math.cos(q) + Y[k] * Math.sin(q)) * r); }); M.loft([ring, ring.map(() => t)], ink, { caps: [true, false], hoops: true, posts: true }); };
    for (let v = 0; v < 3; v++) make('crystalVault' + v, M => { const W = 21, H = 27, N = 15, cols = [5, 6, 1], rnd = (i, k) => .5 + .5 * Math.sin(i * 12.9898 + k * 78.233 + v * 3.7);
        for (let i = 0; i <= N; i++) { const th = i / N * Math.PI, ax = Math.cos(th), ay = Math.sin(th), zz = (rnd(i, 1) - .5) * 6, base = [ax * W, ay * H, zz], L = 5 + rnd(i, 2) * 7 + (ay > .8 ? 4 : 0), r = 1.6 + rnd(i, 3) * 1.3, tip = [ax * (W - L * Math.abs(ax) * 1.1), ay * (H - L) - (ay > .5 ? L * .3 : 0), zz * .6];
            spike(M, base, tip, r, cols[(i + v) % 3]); spike(M, base, [ax * (W + 6 + rnd(i, 4) * 6), ay * (H + 6 + rnd(i, 4) * 6), zz], r * 1.1, cols[(i + v + 1) % 3]); }
        for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const b = [sd * (W + 1 + k * 3), -1, (k - 1) * 4], t = [sd * (W - 4 - k * 2), 10 + k * 4, (k - 1) * 4 * .7]; spike(M, b, t, 1.8, cols[(k + v) % 3]); } });
    make('crystalPylon', M => { const n = 6, r = 2.4, ring = (y, rr) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU + .3; return [Math.cos(q) * rr, y, Math.sin(q) * rr]; }); M.loft([ring(-1, r * 1.15), ring(26, r), ring(26, r).map(() => [0, 33, 0])], 0, { caps: [false, false], hoops: true, posts: true }); for (const y of [9, 17]) M.line(ring(y, r * 1.01), 1, true);
        for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .7, b = [Math.cos(a) * r * 1.3, -.5, Math.sin(a) * r * 1.3], R = Array.from({ length: 4 }, (_, i) => { const q = i / 4 * TAU; return [b[0] + Math.cos(q) * .9, -.5, b[2] + Math.sin(q) * .9]; }); M.loft([R, R.map(() => [b[0] * 1.9, 5 + k % 2 * 3, b[2] * 1.9])], 0, { caps: [false, false], hoops: false, posts: true }); } });
})();
