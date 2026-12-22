'use strict';
// Transylvania: the castle on its crag, gravestones, wayside shrines, a crypt with its angel, the carriage and the ghost.
// Models stand on y = 0 and face -z. Line colours: 0 the thing's own, 1 white, 4 yellow (lit windows and lanterns).
(() => {
    const TAU = Math.PI * 2, { stream, pose, make, placed } = BUILD;
    const oct = (M, x, y, z, r, n = 8, turn = TAU / 16) => M.ring(x, y, z, r, n, turn);
    const window_ = (M, x, y, z, w, h, nx, nz, ink = 4) => { const o = .06, ex = -nz * w / 2, ez = nx * w / 2, px = x + nx * o, pz = z + nz * o; M.line([[px - ex, y, pz - ez], [px + ex, y, pz + ez], [px + ex, y + h * .75, pz + ez], [px, y + h, pz], [px - ex, y + h * .75, pz - ez]], ink, true); };
    // A round tower: walls, a little overhang, a tall pointed roof, and lit slit windows facing out.
    const tower = (M, x, z, r, y0, y1, roof, lit = [], ink = 0, top = ink) => {
        M.loft([oct(M, x, y0, z, r), oct(M, x, y1, z, r)], ink, { posts: 2, caps: [false, false] });
        M.loft([oct(M, x, y1, z, r * 1.22), oct(M, x, y1 + .9, z, r * 1.22)], ink, { posts: 2, caps: [true, false] });
        M.loft([oct(M, x, y1 + .9, z, r * 1.32), oct(M, x, y1 + .9 + roof * .55, z, r * .55), oct(M, x, y1 + .9 + roof, z, .06)], top, { posts: 1 });
        for (const [y, a] of lit) { const nx = Math.cos(a), nz = Math.sin(a); window_(M, x + nx * r, y, z + nz * r, .45, 1.2, nx, nz); }
    };
    const gable = (M, x, z, w, d, y, up, ink = 0) => { const a = w / 2, b = d / 2, P = [[x - a, y, z - b], [x, y + up, z - b], [x + a, y, z - b], [x - a, y, z + b], [x, y + up, z + b], [x + a, y, z + b]], at = M.p.length / 3;
        M.faces(P, [0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4, 0, 2, 1, 3, 4, 5]); for (const [i, j] of [[0, 1], [1, 2], [3, 4], [4, 5], [1, 4], [0, 3], [2, 5]]) M.e.push(at + i, at + j, ink); };

    // ---------- The castle ----------
    const PURPLE = 11;      // the eleventh of the drawing's own colours, INK.v
    make('castle', M => {
        const r = stream(1897), crag = (w, y) => M.ring(0, y, 0, w, 11).map(([x, v, z]) => [x * (.85 + r() * .3), v + (y > 0 ? (r() - .5) * 1.2 : 0), z * (.85 + r() * .3)]);
        M.loft([crag(34, -8), crag(29, 2), crag(24, 8), crag(20.5, 11.6)], PURPLE, { posts: 1 });           // the crag it stands on, purple; the stone grey
        const Y = 12, wall = M.ring(0, Y, 0, 15, 6, TAU / 12), up = M.ring(0, Y + 7, 0, 15, 6, TAU / 12);
        M.loft([wall, up], 0, { caps: [false, false] });                                               // the curtain wall
        for (let i = 0; i < 6; i++) { const a = up[i], b = up[(i + 1) % 6], cren = []; for (let k = 0; k <= 10; k++) { const t = k / 10, p = [a[0] + (b[0] - a[0]) * t, Y + 7, a[2] + (b[2] - a[2]) * t]; cren.push(p, [p[0], Y + 7 + (k % 2 ? .9 : 0), p[2]]); } M.line(cren, 0); }
        wall.forEach(([x, , z], i) => { const a = Math.atan2(z, x); tower(M, x, z, 2.6, Y - 2, Y + 13 + (i % 2) * 3, 7.5, i % 3 === 0 ? [[Y + 8, a]] : [], 0, PURPLE); });
        // The gate, between two of the towers.
        { const a = TAU / 12 + TAU / 6 * 4.5, nx = Math.cos(a), nz = Math.sin(a), d = 13, x = nx * d, z = nz * d, ex = -nz, ez = nx; M.line(Array.from({ length: 9 }, (_, k) => { const t = k / 8 * Math.PI; return [x + ex * Math.cos(t) * 1.8, Y + 3 + Math.sin(t) * 1.8, z + ez * Math.cos(t) * 1.8]; }).concat([[x - ex * 1.8, Y, z - ez * 1.8]]), 1); M.line([[x + ex * 1.8, Y + 3, z + ez * 1.8], [x + ex * 1.8, Y, z + ez * 1.8]], 1); }
        // The keep: tall, with a steep roof and a few lit windows.
        M.box(-1, Y, 2, 10, 17, 9); gable(M, -1, 2, 10.6, 9.6, Y + 17, 8, PURPLE);
        for (const [x, y] of [[-3.5, Y + 6], [1.5, Y + 6], [-1, Y + 11], [1.5, Y + 14.5]]) window_(M, x, y, 2 - 4.5, .7, 1.5, 0, -1);
        for (const [z, y] of [[0, Y + 9], [4.5, Y + 12]]) window_(M, 4, y, z, .7, 1.5, 1, 0);
        // The high tower at the back, one window lit near the top.
        tower(M, -5, 7.5, 2.1, Y, Y + 30, 10, [[Y + 25.5, -Math.PI / 2], [Y + 25.5, Math.PI]], 0, PURPLE);
        tower(M, 6, 5, 1.6, Y + 6, Y + 21, 6, [], 0, PURPLE);
    });

    // ---------- Graves, shrines and the crypt ----------
    const slab = (M, pts, d, ink = 0) => { const A = pts.map(([x, y]) => [x, y, -d / 2]), B = pts.map(([x, y]) => [x, y, d / 2]); M.loft([A, B], ink, { posts: 1 }); };
    const arch = (w, h, n = 7) => [[-w / 2, 0], [w / 2, 0], ...Array.from({ length: n }, (_, k) => { const t = k / (n - 1) * Math.PI; return [Math.cos(t) * w / 2, h - w / 2 + Math.sin(t) * w / 2]; })];
    for (let k = 0; k < 3; k++) make('grave' + k, M => placed(M, { lean: [.08, -.14, .05][k], tip: [-.06, .1, .12][k] }, () => {
        if (k === 0) slab(M, arch(.9, 1.25), .2);
        else if (k === 1) { slab(M, [[-.12, 0], [.12, 0], [.12, .95], [.42, .95], [.42, 1.2], [.12, 1.2], [.12, 1.55], [-.12, 1.55], [-.12, 1.2], [-.42, 1.2], [-.42, .95], [-.12, .95]], .16); }
        else { M.box(0, 0, 0, .7, .3, .7); M.loft([M.ring(0, .3, 0, .26, 4, TAU / 8), M.ring(0, 1.9, 0, .15, 4, TAU / 8), M.ring(0, 2.15, 0, .02, 4, TAU / 8)], 0); }
        M.box(0, -.05, .5, .75, .1, 1.2);                                                               // the plot in front
    }));
    make('shrine', M => { M.box(0, 0, 0, .18, 1.7, .18); M.box(0, 1.7, 0, .75, .8, .55); gable(M, 0, 0, .95, .75, 2.5, .55); window_(M, 0, 1.85, -.28, .38, .5, 0, -1); M.line([[0, 3.05, 0], [0, 3.5, 0]], 0); M.line([[-.17, 3.33, 0], [.17, 3.33, 0]], 0); });
    make('crypt', M => {
        M.box(0, 0, 0, 5, .6, 6.4); M.box(0, .6, .3, 4.2, 3.6, 5.4); gable(M, 0, .3, 4.8, 6, 4.2, 1.5);
        for (const x of [-1.5, 1.5]) M.loft([M.ring(x, .6, -2.7, .22, 6), M.ring(x, 4.2, -2.7, .22, 6)], 1, { posts: 2 });
        M.line([[-.8, .6, -2.42], [-.8, 2.6, -2.42], [0, 3.1, -2.42], [.8, 2.6, -2.42], [.8, .6, -2.42]], 1);      // the iron door
        M.line([[0, .6, -2.42], [0, 2.9, -2.42]], 1);
        placed(M, { y: 5.7, z: -2.7 }, () => {                                                          // the angel on the roof
            M.loft([M.ring(0, 0, 0, .45, 8), M.ring(0, 1, 0, .28, 8), M.ring(0, 1.55, 0, .2, 8)], 0); M.loft([M.ring(0, 1.6, 0, .17, 8), M.ring(0, 1.85, 0, .19, 8), M.ring(0, 2.05, 0, .05, 8)], 0);
            for (const s of [-1, 1]) M.line([[s * .2, 1.4, .1], [s * .7, 2.1, .3], [s * 1.05, 2.4, .35], [s * .95, 1.6, .3], [s * .7, .9, .25], [s * .25, .7, .1]], 0);
        });
    });

    // ---------- The carriage ----------
    // Black and boxy on four tall wheels, lamps either side of the driver's seat. The wheels turn.
    pose('coach', 12, (M, u) => {
        M.box(0, 1.1, .2, 1.7, 1.5, 2.6); M.loft([M.ring(0, 2.6, .2, .95, 8, TAU / 16, 1.45), M.ring(0, 2.85, .2, .65, 8, TAU / 16, 1.1)], 0, { posts: 2 });
        for (const s of [-1, 1]) { const P = [[s * .86, 1.55, -.45], [s * .86, 1.55, .85], [s * .86, 2.3, .85], [s * .86, 2.3, -.45]]; M.line(P, 4, true); M.line([[s * .86, 1.55, .2], [s * .86, 2.3, .2]], 4); }
        M.box(0, 1.4, -1.55, 1.5, .25, .7); M.line([[-.7, 1.65, -1.25], [-.7, 2.1, -1.25], [.7, 2.1, -1.25], [.7, 1.65, -1.25]], 0);          // the driver's seat
        for (const s of [-1, 1]) { M.box(s * .95, 2.05, -1.25, .18, .3, .18, 4); M.line([[s * .95, 2.35, -1.25], [s * .95, 2.5, -1.25]], 4); }   // lamps
        for (const s of [-1, 1]) for (const [z, R] of [[-1.05, .55], [1.2, .75]]) { M.line(Array.from({ length: 14 }, (_, k) => { const a = k / 14 * TAU; return [s * 1.0, R + Math.sin(a) * R, z + Math.cos(a) * R]; }), 1, true);
            for (let k = 0; k < 3; k++) { const a = u * TAU + k / 3 * Math.PI; M.line([[s * 1.0, R + Math.sin(a) * R, z + Math.cos(a) * R], [s * 1.0, R - Math.sin(a) * R, z - Math.cos(a) * R]], 1); } }
        for (const s of [-1, 1]) M.line([[s * .45, 1.0, -1.7], [s * .45, 1.05, -5.4]], 0);                // the shafts
    });

    // ---------- The ghost ----------
    // A sheet with a ragged hem that ripples, and two hollow eyes.
    pose('ghost', 6, (M, u) => {
        const hem = (y, r) => Array.from({ length: 12 }, (_, k) => { const a = k / 12 * TAU; return [Math.cos(a) * r, y + Math.sin(a * 3 + u * TAU) * .14 + (k % 2) * .08, Math.sin(a) * r]; });
        M.loft([M.ring(0, 2.42, 0, .05, 12), M.ring(0, 2.36, 0, .28, 12), M.ring(0, 2.2, 0, .46, 12), M.ring(0, 1.95, 0, .52, 12), M.ring(0, 1.6, 0, .5, 12), M.ring(0, 1.2, 0, .58, 12), hem(.7, .72), hem(.2, .9)], 0, { hoops: [2, 4, 7], posts: 2, caps: [true, false] });
        for (const s of [-1, 1]) M.line(Array.from({ length: 7 }, (_, k) => { const a = k / 7 * TAU; return [s * .2 + Math.cos(a) * .09, 1.85 + Math.sin(a) * .13, -.58]; }), 0, true);
        for (const s of [-1, 1]) M.line([[s * .55, 1.45, -.1], [s * .95, 1.15 + Math.sin(u * TAU + s) * .1, -.35], [s * 1.05, .95, -.2]], 0);
    });
})();

// The third wreck had its broken-off engine section hanging in the air. Cut it away as a piece of its own, so both can lie on the ground.
(() => { const M = MODELS.wreck2, P = M.p[0], back = v => P[v * 3 + 2] > 24, keep = [[], []], to = [new Map(), new Map()];
    for (let v = 0; v < M.n; v++) { const k = back(v) ? 1 : 0; to[k].set(v, keep[k].length); keep[k].push(v); }
    const piece = k => { const map = to[k], vs = keep[k], cx = k ? vs.reduce((a, v) => a + P[v * 3], 0) / vs.length : 0, cz = k ? vs.reduce((a, v) => a + P[v * 3 + 2], 0) / vs.length : 0, low = Math.min(...vs.map(v => P[v * 3 + 1]));
        const e = [], t = []; for (let j = 0; j < M.e.length; j += 3) if (map.has(M.e[j]) && map.has(M.e[j + 1])) e.push(map.get(M.e[j]), map.get(M.e[j + 1]), M.e[j + 2]);
        for (let j = 0; j < M.t.length; j += 3) if (map.has(M.t[j]) && map.has(M.t[j + 1]) && map.has(M.t[j + 2])) t.push(map.get(M.t[j]), map.get(M.t[j + 1]), map.get(M.t[j + 2]));
        return { ...M, n: vs.length, p: [vs.flatMap(v => [P[v * 3] - cx, P[v * 3 + 1] - (k ? low : 0), P[v * 3 + 2] - cz])], e, t, low, cx, cz }; };
    MODELS.wreckHull = piece(0); MODELS.wreckTail = piece(1); })();

// A giant bat, flying Transylvania's skies where other lands have dragons. Facing -z, wings out along x, a whole wingbeat over the loop.
{   const { pose } = BUILD, TAU = Math.PI * 2, body = (M, rows, n = 10) => M.loft(rows.map(([z, w, lo, hi]) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + .2; return [Math.cos(a) * w, (lo + hi) / 2 + Math.sin(a) * (hi - lo) / 2, z]; })), 0, { hoops: [1, 3, 5], posts: 2 });
    pose('bigbat', 16, (M, u) => {
        body(M, [[-3.3, .25, .25, .75], [-2.9, .75, -.1, 1.25], [-2.1, .7, -.15, 1.1], [-1.2, 1.15, -.45, 1.15], [.6, 1.1, -.5, .9], [2.2, .55, -.2, .45], [3, .15, .05, .2]]);
        for (const s of [-1, 1]) { const ear = [[s * .25, .95, -2.75], [s * .85, 2.35, -2.35], [s * .8, .9, -2.15]]; M.faces(ear, [0, 1, 2]); M.line(ear, 0, true);
            M.line(Array.from({ length: 5 }, (_, i) => [s * .38, .78 + Math.sin(i / 5 * TAU) * .11, -3 + Math.cos(i / 5 * TAU) * .11]), 4, true);      // eyes
            M.line([[s * .35, -.3, 2.3], [s * .45, -1.1, 2.6], [s * .3, -1.3, 2.9]], 0); }                                                          // little hind feet
        const beat = Math.sin(u * TAU), lift = .62 * beat, curl = .38 * Math.sin(u * TAU - .9);
        for (const s of [-1, 1]) {
            const turn = (p, o, a) => { const dx = p[0] - o[0], dy = p[1] - o[1], c = Math.cos(a * s), n = Math.sin(a * s); return [o[0] + dx * c - dy * n, o[1] + dx * n + dy * c, p[2]]; };
            const S = [s * 1, .45, -1.2], raw = { E: [s * 4.6, .75, -2], W: [s * 7.8, .9, -.7], T1: [s * 12.6, .3, -.1], T2: [s * 11.4, -.1, 2.6], T3: [s * 8.6, -.2, 4.3], B: [s * 1.05, 0, 2.1] };
            const P = {}; for (const [k, p] of Object.entries(raw)) P[k] = turn(p, S, lift);
            for (const k of ['T1', 'T2', 'T3']) P[k] = turn(P[k], P.W, curl);
            const dip = (a, b, t = .3) => [a[0] + (b[0] - a[0]) * .5 + (P.W[0] - (a[0] + b[0]) / 2) * t, (a[1] + b[1]) / 2 + (P.W[1] - (a[1] + b[1]) / 2) * t, (a[2] + b[2]) / 2 + (P.W[2] - (a[2] + b[2]) / 2) * t];
            const m12 = dip(P.T1, P.T2), m23 = dip(P.T2, P.T3), m3b = dip(P.T3, P.B, .22);
            const pts = [P.W, S, P.E, P.T1, m12, P.T2, m23, P.T3, m3b, P.B];       // the wrist, then round the wing
            M.faces(pts, [0, 2, 1, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 7, 0, 7, 8, 0, 8, 9, 0, 9, 1]);
            M.line([S, P.E, P.W, P.T1], 0); M.line([P.T1, m12, P.T2, m23, P.T3, m3b, P.B], 0); M.line([P.W, P.T2], 0); M.line([P.W, P.T3], 0);
            M.line([P.W, [P.W[0] + s * .3, P.W[1] + .55, P.W[2] - .4]], 0); } });      // and the thumb claw
}

// The monster: a patchwork giant in a torn jacket and great boots, flat-headed, bolts through his neck, lurching along with his arms held out before him.
// His own ink is his green skin; the jacket and hair are purple, the trousers blue, the stitches red.
(() => {
    const { make, pose } = BUILD, TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, STAND = .62, wave = (u, n = 1, p = 0) => Math.sin((u * n + p) * TAU);
    const section = (x, y, z, w, d, n = 10, e = .55) => Array.from({ length: n }, (_, i) => { const q = (i + .5) / n * TAU, c = Math.cos(q), s = Math.sin(q); return [x + Math.sign(c) * Math.pow(Math.abs(c), e) * w, y, z + Math.sign(s) * Math.pow(Math.abs(s), e) * d]; });      // a rounded box, seen from above
    const ringOf = (a, b, c, r, n = 8, ry = r) => { const t = b.map((v, i) => v - a[i]), L = Math.hypot(...t) || 1, T = t.map(v => v / L), f = [0, -T[2], T[1]], fl = Math.hypot(...f) || 1, F = f.map(v => v / fl), S = [F[1] * T[2] - F[2] * T[1], F[2] * T[0] - F[0] * T[2], F[0] * T[1] - F[1] * T[0]]; return Array.from({ length: n }, (_, i) => { const q = i / n * TAU, C = Math.cos(q) * r, D = Math.sin(q) * ry; return [0, 1, 2].map(k => c[k] + S[k] * C + F[k] * D); }); };      // square to the line from a to b, always turned the same way up
    const limb = (M, pts, ink = 0, o = {}) => M.loft(pts.map((p, i) => ringOf(pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)], p, p[3], o.n || 8, p[4] || p[3])), ink, { hoops: o.hoops ?? true, posts: o.posts || 2 });
    const ball = (M, c, r, ink = 0, n = 8) => M.loft([-.97, -.6, 0, .6, .97].map(v => M.ring(c[0], c[1] + v * r, c[2], r * Math.sqrt(1 - v * v) + .001, n)), ink, { hoops: [1, 2, 3], posts: 2 });
    const stitch = (M, pts, long = .22, ink = 2) => { M.line(pts, ink); for (let i = 0; i < pts.length - 1; i++) for (const k of [.25, .75]) { const p = pts[i].map((v, j) => mix(v, pts[i + 1][j], k)), dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dy) || 1; M.line([[p[0] - dy / l * long, p[1] + dx / l * long, p[2]], [p[0] + dy / l * long, p[1] - dx / l * long, p[2]]], ink); } };
    BUILD.kit = { section, ringOf, limb, ball, stitch };
    const foot = (u, R, lift) => { const w = u % 1, q = w < STAND ? w / STAND : (w - STAND) / (1 - STAND), e = q * q * (3 - 2 * q); return w < STAND ? [0, -R + q * 2 * R] : [Math.sin(q * Math.PI) * lift, R - e * 2 * R]; };
    const knee = (hip, ft, a, b) => { const dy = ft[1] - hip[1], dz = ft[2] - hip[2], l = Math.hypot(dy, dz) || 1, d = Math.min(l, (a + b) * .995), k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k)), ny = dy / l, nz = dz / l; return [(hip[0] + ft[0]) / 2, hip[1] + ny * k - nz * h, hip[2] + nz * k + ny * h]; };
    function monster(M, u) {
        const sway = wave(u), bob = .16 * Math.abs(wave(u, 1, .25)), lean = .22 * sway, X = y => lean * (y - 5) / 6, Y = y => y + bob;
        for (const s of [-1, 1]) { // legs in trousers, torn off above great thick-soled boots
            const [fy, fz] = foot(u + (s > 0 ? .5 : 0), 1.5, 1), hip = [s * 1.05 + X(6.2), Y(6.2), .1], ft = [s * 1.35, fy + 1.5, fz + .1], kn = knee(hip, ft, 2.5, 2.5);
            limb(M, [[...hip, 1.12], [...kn, .92], [ft[0], mix(kn[1], ft[1], .8), mix(kn[2], ft[2], .8), .98]], 7);
            const by = fy, B = (y, w, z0, z1) => [[ft[0] - w, y, fz + z1], [ft[0] - w, y, fz + z0 + .5], [ft[0] - w * .6, y, fz + z0], [ft[0] + w * .6, y, fz + z0], [ft[0] + w, y, fz + z0 + .5], [ft[0] + w, y, fz + z1]];
            M.loft([B(by, 1.05, -2.3, 1.1), B(by + .45, 1.05, -2.3, 1.1), B(by + .46, .92, -2.1, .98), B(by + 1, .85, -1.7, .95), B(by + 1.35, .8, -.75, .9), B(by + 2, .8, -.7, .9)], 10, { posts: true }); }
        const J = [[5, 1.95, 1.3], [6.4, 1.72, 1.15], [7.6, 1.8, 1.15], [9.4, 2.35, 1.32], [10.9, 2.75, 1.25], [11.6, 2.1, 1], [12, .95, .75]];
        M.loft(J.map(([y, w, d]) => section(X(y), Y(y), 0, w, d, 12)), 11, { posts: 2 });      // the jacket, its shoulders as square as a door
        const front = (x, y, d) => [x + X(y), Y(y), -d - .04]; M.line([front(-.75, 11.9, .8), front(-.15, 9.2, 1.34), front(-.1, 5, 1.32)], 11); M.line([front(.75, 11.9, .8), front(.15, 9.2, 1.34), front(.3, 5, 1.32)], 11);
        M.line([front(-.75, 11.9, .8), front(-1.35, 10.9, 1.24), front(-.95, 10.5, 1.28), front(-.15, 9.2, 1.36)], 1); M.line([front(.75, 11.9, .8), front(1.35, 10.9, 1.24), front(.95, 10.5, 1.28), front(.15, 9.2, 1.36)], 1);      // wide lapels
        for (const y of [8.6, 7.4, 6.2]) M.line([front(.05, y + .12, 1.36), front(.2, y, 1.36), front(.05, y - .12, 1.36), front(-.1, y, 1.36)], 4, true);
        M.box(1.15 + X(7), Y(6.5), -1.13, .95, .8, .12, 11);      // a patch pocket
        for (const s of [-1, 1]) { // the arms out in front, the sleeves too short, the big hands hanging
            const lift = .35 * wave(u, 1, s > 0 ? .1 : .6), sh = [s * 2.55 + X(10.7), Y(10.7), 0], el = [s * 2.75 + X(10.5), Y(10.35) + lift * .4, -2.7], wr = [s * 2.4 + X(10.5), Y(10.75) + lift, -5.4];
            ball(M, sh, 1.12, 11, 10); limb(M, [[...sh, 1.02], [...el, .86], [mix(el[0], wr[0], .55), mix(el[1], wr[1], .55), mix(el[2], wr[2], .55), .9]], 11);
            limb(M, [[mix(el[0], wr[0], .45), mix(el[1], wr[1], .45), mix(el[2], wr[2], .45), .56], [...wr, .5]], 0);
            stitch(M, [[wr[0] - .45, wr[1] + .42, wr[2] + .75], [wr[0] + .45, wr[1] + .42, wr[2] + .75]], .16);
            const P = (a, b, c) => [wr[0] + a, wr[1] + b, wr[2] - c]; M.loft([[P(-.55, -.3, 0), P(.55, -.3, 0), P(.55, .35, 0), P(-.55, .35, 0)], [P(-.72, -.35, .9), P(.72, -.35, .9), P(.72, .3, .9), P(-.72, .3, .9)], [P(-.68, -.4, 1.35), P(.68, -.4, 1.35), P(.68, .12, 1.35), P(-.68, .12, 1.35)]], 0, { posts: true });
            for (let f = 0; f < 4; f++) { const x = -.52 + f * .35; limb(M, [[...P(x, -.12, 1.25), .17], [...P(x, -.22, 1.85), .16], [...P(x, -.85, 2.1), .12]], 0, { n: 5, posts: 1 }); }
            limb(M, [[...P(-s * .6, -.05, .5), .2], [...P(-s * 1.05, -.3, .95), .16], [...P(-s * 1.05, -.75, 1.2), .11]], 0, { n: 5, posts: 1 }); }
        const hx = X(13.5) + .12 * sway, H = (x, y, z) => [hx + x + (y - 13) * .05 * sway, Y(y), z];      // the head
        limb(M, [[X(11.8), Y(11.7), 0, .78], [hx, Y(12.9), -.05, .74]], 0, { n: 10 });
        M.loft([[12.35, .7, .62, -.42], [12.75, .95, .92, -.28], [13.5, 1.1, 1.05, -.12], [14.3, 1.16, 1.1, -.1], [15.35, 1.12, 1.1, -.05], [15.75, 1.24, 1.16, -.05]].map(([y, w, d, z]) => section(hx + (y - 13) * .05 * sway, Y(y), z, w, d, 12)), 0, { hoops: [0, 2, 5], posts: 3 });
        for (const s of [-1, 1]) { M.loft([.72, 1.35, 1.36, 1.62].map((x, i) => Array.from({ length: 6 }, (_, k) => { const q = k / 6 * TAU, r = i < 2 ? .17 : .36; return [hx + s * x, Y(12.35) + Math.cos(q) * r, .05 + Math.sin(q) * r]; })), 1, { posts: true });      // the bolts
            M.line([H(s * .28, 13.88, -1.24), H(s * .85, 13.92, -1.14), H(s * .8, 13.62, -1.16), H(s * .55, 13.52, -1.22), H(s * .3, 13.62, -1.24)], 4, true); M.line([H(s * .56, 13.86, -1.25), H(s * .56, 13.62, -1.25)], 2);      // heavy-lidded eyes
            M.line([H(s * 1.16, 14, -.1), H(s * 1.42, 14.1, .1), H(s * 1.36, 13.35, .15), H(s * 1.12, 13.3, -.05)], 0); }
        M.loft([[14.02, -1.12], [14.3, -1.12]].map(([y, z]) => [H(-1.1, y, z + .3), H(-1, y, z - .32), H(1, y, z - .32), H(1.1, y, z + .3)]), 0, { posts: true });      // the brow, like a shelf
        M.loft([[H(-.16, 13.9, -1.2), H(.16, 13.9, -1.2), H(0, 13.9, -1.36)], [H(-.26, 13.25, -1.2), H(.26, 13.25, -1.2), H(0, 13.2, -1.62)]], 0, { posts: true });
        M.line([H(-.62, 12.86, -1.16), H(-.3, 12.96, -1.24), H(.3, 12.96, -1.24), H(.62, 12.84, -1.16)], 0); M.line([H(-.3, 12.72, -1.2), H(.3, 12.72, -1.2)], 0);
        stitch(M, [H(-.95, 15.2, -1.12), H(-.55, 14.85, -1.24), H(.1, 14.95, -1.26)], .16); stitch(M, [H(.75, 13.3, -1.14), H(.98, 12.75, -.98)], .13);
        const cap = section(0, 0, 0, 1.28, 1.22, 28), hair = cap.map((p, i) => { const front = -p[2] / 1.22, drop = front > .6 ? .62 : front > -.2 ? .95 : 1.75; return H(p[0], 15.72 - (i % 2 ? drop : .12), p[2] - .05); }); M.line(hair, 11, true); M.line(cap.map(p => H(p[0], 15.78, p[2] - .05)), 11, true);      // black hair, cut in points all round
    }
    pose('monster', 24, monster); MODELS.monster.stride = 2 * 1.5 / STAND;
    // ---------- The laboratory ----------
    // A round stone tower on a stump of rock, a great lamp-lit room overhanging at the top, its iron dome thrown open to the sky:
    // two tall coils, a mast to catch the lightning, and between them, hoisted up on its chains, the slab with somebody on it.
    { const M = BUILD.maker(), arch = (a, r, y, w, h, ink) => { const o = (u, v) => [Math.sin(a + u / r) * (r + .06), y + v, -Math.cos(a + u / r) * (r + .06)]; M.line([o(-w, 0), o(-w, h * .6), o(-w * .6, h * .9), o(0, h), o(w * .6, h * .9), o(w, h * .6), o(w, 0)], ink, true); M.line([o(0, 0), o(0, h)], ink); }, rough = BUILD.stream(77);
      M.loft([[-9, 13], [-4, 10.5], [0, 8.4], [.6, 6.6]].map(([y, r]) => M.ring(0, y, 0, r, 11).map(p => [p[0] * (.88 + rough() * .24), y + (rough() - .5) * 1.4 * (y < 0), p[2] * (.88 + rough() * .24)])), 11, { posts: true });
      M.loft([[0, 6.4], [6, 5.5], [21, 5.1], [23.4, 7], [28.4, 7], [28.4, 6.3]].map(([y, r]) => M.ring(0, y, 0, r, 14)), 0, { hoops: [1, 2, 3, 4], posts: 2 });
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 6.7; M.box(Math.cos(a) * r, 28.4, Math.sin(a) * r, .9, 1, .9); }      // battlements
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .2; limb(M, [[Math.cos(a) * 5.1, 20.6, Math.sin(a) * 5.1, .3], [Math.cos(a) * 6.9, 23.4, Math.sin(a) * 6.9, .3]], 0, { n: 4, posts: 1 }); }      // brackets under the overhang
      for (let i = 0; i < 5; i++) arch(i * 1.35 + .5, mixR(4 + i * 3.6), 4 + i * 3.6, .75, 2.3, i % 2 ? 4 : 8); arch(0, 6.25, .1, 1.3, 4, 8);
      function mixR(y) { return y < 6 ? 6.4 - y * .15 : 5.5 - (y - 6) * .027; }
      for (const a of [0, Math.PI * .62, -Math.PI * .62]) { const o = (u, v) => [Math.sin(a) * 7.05 + Math.cos(a) * u * .96, 25.9 + v, -Math.cos(a) * 7.05 + Math.sin(a) * u * .96]; M.line(Array.from({ length: 16 }, (_, i) => o(Math.cos(i / 16 * TAU) * 2, Math.sin(i / 16 * TAU) * 2)), 3, true); M.line(Array.from({ length: 8 }, (_, i) => o(Math.cos(i / 8 * TAU) * .8, Math.sin(i / 8 * TAU) * .8)), 3, true); for (let i = 0; i < 8; i++) M.line([o(Math.cos(i / 8 * TAU) * .8, Math.sin(i / 8 * TAU) * .8), o(Math.cos(i / 8 * TAU) * 2, Math.sin(i / 8 * TAU) * 2)], 3); }      // round windows lit green
      for (const s of [-1, 1]) { const tilt = s * .75, c = Math.cos(tilt), n = Math.sin(tilt), hinge = [s * 6.2, 29.2], P = (a, e) => { const x = s * Math.cos(a) * Math.cos(e) * 6.2 - hinge[0], y = Math.sin(e) * 6.2; return [hinge[0] + x * c + y * n, hinge[1] - x * n + y * c, Math.sin(a) * Math.cos(e) * 6.2]; }, A = 8, B = 5, pts = []; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) pts.push(P(-Math.PI / 2 + i / A * Math.PI, j / B * 1.5)); const tris = []; for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const q = j * (A + 1) + i; tris.push(q, q + 1, q + A + 2, q, q + A + 2, q + A + 1); } M.faces(pts, tris);
        for (let i = 0; i <= A; i += 2) M.line(Array.from({ length: B + 1 }, (_, j) => pts[j * (A + 1) + i]), 2); for (const j of [0, 2, 4]) M.line(Array.from({ length: A + 1 }, (_, i) => pts[j * (A + 1) + i]), 2); }      // the dome in two red halves, swung back
      for (const s of [-1, 1]) { M.loft([[28.5, 1.1], [29.2, 1.1], [29.3, .5], [35.5, .4]].map(([y, r]) => M.ring(s * 3.4, y, 0, r, 8)), 5, { hoops: [0, 1], posts: 2 }); for (let i = 0; i < 9; i++) M.line(M.ring(s * 3.4, 29.8 + i * .62, 0, .95 - i * .03, 9), 5, true); ball(M, [s * 3.4, 36.6, 0], 1.25, 5, 10); }
      limb(M, [[0, 28.4, 3.6, .5], [0, 40, 3.6, .32], [0, 49, 3.6, .14]], 0, { n: 6, posts: 1 }); for (const y of [39, 41, 43]) M.line(M.ring(0, y, 3.6, 1.4 - (y - 39) * .12, 10), 0, true); ball(M, [0, 49.6, 3.6], .7, 1, 8); for (const s of [-1, 1]) M.line([[s * 4.8, 28.5, 3.6], [0, 40, 3.6]], 0);
      M.box(0, 32.6, 0, 2, .45, 5.4, 1); for (const x of [-1, 1]) for (const z of [-2.7, 2.7]) M.line([[x, 33, z], [0, 40, 3.6]], 1);
      limb(M, [[0, 33.35, -1.7, .42], [0, 33.4, .5, .5], [0, 33.3, 2.4, .26]], 3, { n: 6, posts: 2 }); ball(M, [0, 33.45, -2.2], .42, 3, 6);      // under the sheet
      { const a = 1.9, r = 7.2, x = Math.sin(a) * r, z = -Math.cos(a) * r; M.loft([[7, .2], [9.4, 2.1], [19, 2.1], [19, 2.6], [19.8, 2.6]].map(([y, q]) => M.ring(x, y, z, q, 9)), 0, { posts: 3 }); M.loft([M.ring(x, 19.8, z, 2.9, 9), M.ring(x, 26.4, z, .05, 9)], 2, { posts: true }); M.line([[x + Math.sin(a) * 2.15, 13, z - Math.cos(a) * 2.15 - .5], [x + Math.sin(a) * 2.15, 15, z - Math.cos(a) * 2.15 - .5], [x + Math.sin(a) * 2.15, 15, z - Math.cos(a) * 2.15 + .5], [x + Math.sin(a) * 2.15, 13, z - Math.cos(a) * 2.15 + .5]], 4, true); }
      M.save('labTower'); MODELS.labTower.ball = [[-3.4, 36.6, 0], [3.4, 36.6, 0]]; MODELS.labTower.rod = [0, 50.3, 3.6]; }
    // ---------- The great castle ----------
    // Dracula's: a curtain wall round the top of a crag, a gatehouse to the front, a steep-roofed hall, and a crowd of tall crooked towers with red hats.
    { const M = BUILD.maker(), N = 10, rough = BUILD.stream(41);
      const tower = (x, z, r, y0, y1, hat, o = {}) => { const lx = o.lx || 0, lz = o.lz || 0, at = y => [x + lx * (y - y0) / 40, z + lz * (y - y0) / 40], R = (y, q) => { const [a, b] = at(y); return M.ring(a, y, b, q, N); }, big = r * 1.28;
          M.loft([R(y0, r * 1.14), R(y0 + 3, r), R(y1 - r * .9 - 3, r * .95), R(y1 - 3, big), R(y1, big)], 0, { hoops: [1, 2, 3, 4], posts: 2 });
          M.loft([R(y1 - .2, big * 1.16), R(y1 + hat * .3, r * .72), R(y1 + hat, .06)], 2, { hoops: [0, 1], posts: 1 }); const [a, b] = at(y1 + hat); M.line([[a, y1 + hat, b], [a, y1 + hat + 3.4, b]], 1);
          for (let i = 0; i < 4; i++) { const g = i / 4 * TAU + Math.PI / N, y = y1 - 2.5, [c, d] = at(y), u = Math.cos(g) * big * .985, v = Math.sin(g) * big * .985; pane(c + u, y, d + v, g, .55, 1.9, 4); }
          const floors = Math.max(1, Math.floor((y1 - y0 - 11) / 6.5)), on = (g, y) => { const [c, d] = at(y); return [c + Math.cos(g) * r * .985, y, d + Math.sin(g) * r * .985]; }; for (let f = 0; f < floors; f++) for (const v of [0, 2.3, 4.2]) { const y = y0 + 6 + f * 6.5, g = (o.a || 0) + f * 1.1 + v; if ((f * 7 + Math.round(v * 3)) % 5 === 4) continue; pane(...on(g, y), g, .6, 2.6, (f + Math.round(v)) % 3 ? 4 : 8); }
          for (let k = 0; k < (y1 - y0) / 2.2; k++) { const y = y0 + 4 + rough() * (y1 - y0 - 11), g = rough() * TAU, w = 1.1 / r; M.line([on(g, y), on(g + w, y), on(g + w, y + .7), on(g, y + .7)], 0, true); } };      // a few of its stones
      const pane = (x, y, z, a, w, h, ink) => { const c = Math.cos(a), s = Math.sin(a), o = (u, v) => [x + c * .1 - s * u, y + v, z + s * .1 + c * u]; M.line([o(-w, 0), o(-w, h * .62), o(0, h), o(w, h * .62), o(w, 0)], ink, true); };
      // the wall: eight sides, battlements, a tower at each corner
      const W = 8, RW = 33, post = i => { const a = (i + .5) / W * TAU - Math.PI / 2; return [Math.cos(a) * RW, Math.sin(a) * RW]; }, tall = [26, 21, 30, 23, 34, 22, 28, 26];
      for (let i = 0; i < W; i++) { const [x0, z0] = post(i), [x1, z1] = post(i + 1), L = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / L, nz = -(x1 - x0) / L, P = (u, y, d) => [mix(x0, x1, u) + nx * d, y, mix(z0, z1, u) + nz * d];
          M.loft([[P(0, -3, 1), P(1, -3, 1), P(1, -3, -1), P(0, -3, -1)], [P(0, 13, 1), P(1, 13, 1), P(1, 13, -1), P(0, 13, -1)]], 0, { posts: false }); for (let k = 0; k < 7; k++) { const u = (k + .5) / 7; M.loft([[P(u - .04, 13, 1.1), P(u + .04, 13, 1.1), P(u + .04, 13, -1), P(u - .04, 13, -1)], [P(u - .04, 15, 1.1), P(u + .04, 15, 1.1), P(u + .04, 15, -1), P(u - .04, 15, -1)]], 0); }
          for (let k = 0; k < 9; k++) { const u = .1 + rough() * .75, y = 1 + rough() * 9, side = nx * x0 + nz * z0 > 0 ? 1.05 : -1.05; M.line([P(u, y, side), P(u + .08, y, side), P(u + .08, y + .9, side), P(u, y + .9, side)], 0, true); } M.line([P(0, 11.4, 1.05), P(1, 11.4, 1.05)], 0); M.line([P(0, 11.4, -1.05), P(1, 11.4, -1.05)], 0);
          if (i !== W - 1) for (const u of [.18, .4, .6, .82]) { const q = P(u, 5, nx * 0 + (nx * x0 + nz * z0 > 0 ? 1 : -1)); pane(q[0], 5, q[2], Math.atan2(q[2], q[0]), .45, 3, 8); } }
      for (let i = 1; i < W - 1; i++) { const [x, z] = post(i); tower(x, z, 3.3 + (i % 3) * .4, -4, tall[i], 11 + (i % 3) * 2, { a: i }); }
      // the gatehouse, facing front
      for (const s of [-1, 1]) tower(s * 8.6, -31, 4.4, -5, 31, 16, { a: -Math.PI / 2 }); M.loft([[-3, -4.6, -34], [24, -4.6, -34]].map(([y]) => [[-5, y, -34.4], [5, y, -34.4], [5, y, -28], [-5, y, -28]]), 0);
      { const z = -34.5; M.line([[-3.4, 0, z], [-3.4, 7, z], [-2, 10, z], [0, 11.4, z], [2, 10, z], [3.4, 7, z], [3.4, 0, z]], 8); for (const x of [-2.2, -1.1, 0, 1.1, 2.2]) M.line([[x, 4, z], [x, 10.8 - Math.abs(x) * .6, z]], 8); for (const y of [5, 7, 9]) M.line([[-3, y, z], [3, y, z]].map(p => [p[0] * (y > 8 ? .8 : 1), p[1], p[2]]), 8);
        M.line([[0, 17.5, z], [-1.2, 19, z], [-2, 18.6, z], [-4.4, 20.6, z], [-3.4, 17.6, z], [-2.3, 17, z], [-1.4, 16.2, z], [0, 14.6, z], [1.4, 16.2, z], [2.3, 17, z], [3.4, 17.6, z], [4.4, 20.6, z], [2, 18.6, z], [1.2, 19, z]], 2, true); }      // a red bat over the gate
      // the hall
      { const w = 11, z0 = -12, z1 = 16, h = 30, up = 19; M.loft([[[-w, -2, z0], [w, -2, z0], [w, -2, z1], [-w, -2, z1]], [[-w, h, z0], [w, h, z0], [w, h, z1], [-w, h, z1]]], 0);
        M.faces([[-w - 1, h - 1.5, z0 - 1], [0, h + up, z0 - 1], [w + 1, h - 1.5, z0 - 1], [-w - 1, h - 1.5, z1 + 1], [0, h + up, z1 + 1], [w + 1, h - 1.5, z1 + 1]], [0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4, 0, 2, 1, 3, 4, 5]); for (let i = 0; i <= 6; i++) { const z = mix(z0 - 1, z1 + 1, i / 6); M.line([[-w - 1, h - 1.5, z], [0, h + up, z], [w + 1, h - 1.5, z]], 2); } M.line([[0, h + up, z0 - 1], [0, h + up, z1 + 1]], 2); for (const s of [-1, 1]) M.line([[s * (w + 1), h - 1.5, z0 - 1], [s * (w + 1), h - 1.5, z1 + 1]], 2);
        const z = z0 - .1; for (const q of [4.6, 1.6]) M.line(Array.from({ length: 16 }, (_, i) => [Math.cos(i / 16 * TAU) * q, 31 + Math.sin(i / 16 * TAU) * q, z]), 8, true); for (let i = 0; i < 8; i++) M.line([[Math.cos(i / 8 * TAU) * 1.6, 31 + Math.sin(i / 8 * TAU) * 1.6, z], [Math.cos(i / 8 * TAU) * 4.6, 31 + Math.sin(i / 8 * TAU) * 4.6, z]], 8);      // the rose window
        for (const x of [-7.5, -3.8, 0, 3.8, 7.5]) pane(x, 15, z, -Math.PI / 2, 1, 8, 4); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) pane(s * w, 14, z0 + 4 + i * 6.6, s > 0 ? 0 : Math.PI, 1.1, 10, 4); }
      tower(12, 14, 7.2, -2, 66, 30, { lx: 1.6, a: -1.2 }); tower(-13, 11, 5.4, -2, 50, 23, { lx: -2.4, a: -2 }); tower(-15, -8, 4.2, -2, 38, 17, { lx: -1.4, a: -1.6 }); tower(16, -8, 4.6, -2, 44, 20, { lx: 1.8, lz: -.8, a: -1.5 });
      { const a = -2.2, r = 9.4, x = 13.6 + Math.cos(a) * r, z = 14 + Math.sin(a) * r; M.loft([[38, .2], [42, 2.4], [55, 2.4], [55, 3], [56.5, 3]].map(([y, q]) => M.ring(x, y, z, q, 8)), 0, { posts: 2 }); M.loft([M.ring(x, 56.4, z, 3.4, 8), M.ring(x, 68, z, .05, 8)], 2, { posts: true }); pane(x + Math.cos(a) * 2.4, 47, z + Math.sin(a) * 2.4, a, .6, 2.6, 4); }      // a turret clinging to the tallest
      { const y = 40, n = 8, A = [-9, 12.2], B = [6.5, 13.6]; for (const v of [-1.3, 1.3]) { const top = [], bot = []; for (let i = 0; i <= n; i++) { const u = i / n, x = mix(A[0], B[0], u), z = mix(A[1], B[1], u) + v; top.push([x, y + 3.4, z]); bot.push([x, y - 5 * Math.pow(Math.abs(u * 2 - 1), 2.4) + 1, z]); } M.line(top, 0); M.line(bot, 0); const at = [...top, ...bot], tr = []; for (let i = 0; i < n; i++) tr.push(i, i + 1, n + 2 + i, i, n + 2 + i, n + 1 + i); M.faces(at, tr); } }      // a covered bridge between two of them
      M.save('vampCastle'); MODELS.vampCastle.peak = [15.8, 97, 14]; }
    // The bridge to its gate: one great pointed arch, high enough and wide enough to fly under, and narrow arches on tall piers to either side. The road is at 0 and it all hangs down from there.
    { const wall = (M, span, drop, pier, spring) => { const T = 3.4, a = span / 2, n = 9, arc = []; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; arc.push([u * a, -3 - spring * (1 - Math.pow(1 - Math.abs(u), .55)), 0]); }
          for (const z of [-T, T]) { const top = arc.map(p => [p[0], 0, z]), bot = arc.map(p => [p[0], p[1], z]); const tr = []; for (let i = 0; i < n; i++) tr.push(i, i + 1, n + 2 + i, i, n + 2 + i, n + 1 + i); M.faces([...top, ...bot], tr); M.line(bot, 0); M.line([[-a, 0, z], [a, 0, z]], 0); M.line([[-a, 1.5, z], [a, 1.5, z]], 0); for (let i = 0; i <= Math.round(span / 3); i++) { const x = -a + i / Math.round(span / 3) * span; M.line([[x, 0, z], [x, 1.5, z]], 0); } }
          M.faces([...arc.map(p => [p[0], p[1], -T]), ...arc.map(p => [p[0], p[1], T])], Array.from({ length: n }, (_, i) => [i, i + 1, n + 2 + i, i, n + 2 + i, n + 1 + i]).flat()); M.faces([[-a, 0, -T], [a, 0, -T], [a, 0, T], [-a, 0, T]], [0, 1, 2, 0, 2, 3]); for (const i of [2, 7]) M.line([[...arc[i].slice(0, 2), -T], [...arc[i].slice(0, 2), T]], 0);
          M.loft([[-drop, 1.25], [-3 - spring, 1], [0, 1]].map(([y, k]) => [[a - pier * k, y, -T * k], [a + pier * k, y, -T * k], [a + pier * k, y, T * k], [a - pier * k, y, T * k]]), 0); };
      { const M = BUILD.maker(); wall(M, 58, 75, 3.2, 22); for (const s of [-1, 1]) for (const z of [-3.4, 3.4]) { M.box(s * 29, 0, z, 1.4, 4.2, 1.4); M.line([[s * 29, 4.2, z], [s * 29, 6, z]], 1); M.line(Array.from({ length: 6 }, (_, i) => [s * 29 + Math.cos(i / 6 * TAU) * .8, 6.6, z + Math.sin(i / 6 * TAU) * .8]), 4, true); } M.save('bridgeSpan'); }
      { const M = BUILD.maker(); wall(M, 16, 75, 2, 9); M.save('bridgeArch'); } }
})();

// The foot: a bare right foot and as much leg as anybody needs, for coming down out of the sky without warning. Toes to the front, the sole at 0.
(() => {
    const { limb } = BUILD.kit, TAU = Math.PI * 2;
    for (const [name, S] of [['skyFootR', 1], ['skyFootL', -1]]) { const M = BUILD.maker(), n = 12, sec = (z, x, w, top, arch) => Array.from({ length: n }, (_, i) => { const q = (i + .5) / n * TAU, c = Math.cos(q), s = Math.sin(q), y = top / 2 + Math.sign(s) * Math.pow(Math.abs(s), .6) * top / 2; return [S * (x + c * w), y + (y < top * .3 && c < 0 ? arch * -c : 0), z]; });
        M.loft([sec(4.9, 0, .8, 1.7, 0), sec(4.3, 0, 1.75, 3.3, 0), sec(2.6, 0, 2.1, 4.9, .1), sec(.2, .15, 2, 4.7, .9), sec(-2.4, .1, 2.45, 3.7, 1), sec(-4.8, 0, 3, 2.7, .3), sec(-6.8, 0, 3.15, 1.9, 0), sec(-7.7, 0, 2.95, 1.5, 0)], 0, { hoops: [1, 3, 5, 6], posts: 2 });
        for (const [x, z, r, l] of [[-2.15, -7.2, .98, 3.1], [-.62, -7.4, .66, 2.75], [.52, -7.3, .6, 2.35], [1.52, -7.1, .55, 1.95], [2.42, -6.7, .5, 1.6]]) { const at = (u, y, k) => [S * (x - .06 * u), y, z - l * u, r * k]; limb(M, [at(0, r * 1.05, .95), at(.45, r * 1.15, .84), at(.8, r * 1.02, 1.05), at(.98, r * .9, .62)], 0, { n: 8, posts: 2, hoops: [1, 2, 3] });
            const w = r * .55, y = r * 1.95; M.line([[S * (x - w), y, z - l * .68], [S * (x + w), y, z - l * .68], [S * (x + w * .9), y - r * .35, z - l * .97], [S * (x - w * .9), y - r * .35, z - l * .97]], 1, true); }      // five toes, and their nails
        limb(M, [[0, 3.2, 1.5, 2.15], [0, 6.6, 1.7, 1.72], [0, 10, 1.7, 1.75], [0, 16, 1.9, 2.6], [0, 22, 2, 3.05], [0, 30, 1.6, 2.75], [0, 37, 1.1, 2.75], [0, 46, .9, 3.3], [0, 70, .5, 4.4], [0, 100, 0, 5]], 0, { n: 12, posts: 2 });
        for (const s of [-1, 1]) M.line(Array.from({ length: 9 }, (_, i) => [s * 1.95, 5 + Math.sin(i / 8 * TAU) * .75, 1.5 + Math.cos(i / 8 * TAU) * .75]), 0, true);
        for (const x of [-.7, .3, 1.2]) M.line([[S * x * .5, 4.75, -.6], [S * x, 3.45, -3], [S * x * 1.6, 2.35, -5.6]], 0); M.save(name); }
})();

// The village under the castle: crooked timbered houses that lean over the street, a leaning church, a gibbet, and the people who have had enough.
(() => {
    const { make, pose, stream } = BUILD, { section, limb, ball } = BUILD.kit, TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k;
    // A wall as four corners, bottom left, bottom right, top left, top right, seen from outside; gives points on it, a hair proud.
    const wall = (A, B, C, D) => { const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], g = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], n = [g[1] * e[2] - g[2] * e[1], g[2] * e[0] - g[0] * e[2], g[0] * e[1] - g[1] * e[0]], l = Math.hypot(...n) || 1; return (u, v, o = .07) => [0, 1, 2].map(i => mix(mix(A[i], B[i], u), mix(C[i], D[i], u), v) + n[i] / l * o); };
    const light = (M, P, u, v, w, h, ink) => { M.line([P(u - w, v), P(u - w, v + h), P(u + w, v + h), P(u + w, v)], ink, true); M.line([P(u, v), P(u, v + h)], ink); M.line([P(u - w, v + h * .5), P(u + w, v + h * .5)], ink); };
    const slab = (y, w, d, x, z) => [[x - w, y, z - d], [x + w, y, z - d], [x + w, y, z + d], [x - w, y, z + d]];      // front left, front right, back right, back left
    const MODELS_POT = {};
    const house = (name, seed, o) => make(name, M => { const r = stream(seed), L = o.lean, j = () => (r() - .5) * .35, W = o.w, D = o.d, H1 = 3.3, H2 = H1 + o.up, x2 = L * .5, x3 = L;
        const a = slab(-2, W, D, 0, 0), b = slab(H1, W * .97, D * .97, x2 * .4, 0), c = slab(H1 + .15, W * 1.16, D * 1.14, x2 * .5, 0), d = slab(H2, W * 1.22, D * 1.18, x3, 0); for (const q of [c, d]) for (const p of q) p[1] += j();
        M.loft([a, b], 0); M.loft([c, d], 0);
        const roofInk = o.roof, eave = W * 1.55, top = H2 + o.high, secs = [-D * 1.42, -D * .5, D * .5, D * 1.42].map((z, i) => { const sag = i === 1 || i === 2 ? -.7 - r() * .3 : 0, x = x3 + (i - 1.5) * .12 * L; return [[x - eave, H2 - .9 + j(), z], [x - eave * .6 + L * .15, H2 + o.high * .36 + sag * .5, z], [x + L * .75, top + sag, z], [x + eave * .6 + L * .15, H2 + o.high * .36 + sag * .5, z], [x + eave, H2 - .9 + j(), z]]; });
        const pts = secs.flat(), t = []; for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { const p = i * 5 + k; t.push(p, p + 1, p + 6, p, p + 6, p + 5); } for (const i of [0, 15]) t.push(i, i + 1, i + 3, i, i + 3, i + 4, i + 1, i + 2, i + 3); M.faces(pts, t);
        secs.forEach((q, i) => M.line(q, roofInk)); for (let k = 0; k < 5; k++) M.line(secs.map(q => q[k]), roofInk); for (const i of [0, 3]) M.line([secs[i][0], secs[i][4]], 0);
        for (const k of [0, 2]) for (const v of [.33, .66]) M.line(secs.map(q => q[k].map((p, n) => mix(p, q[k + 1][n], v) + (n === 1 ? .05 : 0))), roofInk);      // courses of slates
        const front = wall(b[0] && a[0], a[1], b[0], b[1]), up = wall(c[0], c[1], d[0], d[1]), back = wall(c[2], c[3], d[2], d[3]), left = wall(c[3], c[0], d[3], d[0]), right = wall(c[1], c[2], d[1], d[2]), low = [wall(a[3], a[0], b[3], b[0]), wall(a[1], a[2], b[1], b[2]), wall(a[2], a[3], b[2], b[3])], g0 = 2 / (H1 + 2);
        const door = o.flip ? .74 : .26; M.line([front(door - .13, g0), front(door - .13, g0 + .4), front(door, g0 + .5), front(door + .13, g0 + .4), front(door + .13, g0)], 8); M.line([front(door, g0), front(door, g0 + .5)], 8); light(M, front, 1 - door, g0 + .16, .14, .26, o.lit);
        for (const P of [up, back]) { for (const u of [0, .34, .66, 1]) M.line([P(u, 0), P(u, 1)], 0); M.line([P(0, .5), P(.34, .5)], 0); M.line([P(.66, .5), P(1, .5)], 0); M.line([P(0, 0), P(.34, .5)], 0); M.line([P(1, 0), P(.66, .5)], 0); light(M, P, .5, .26, .1, .5, o.lit); }
        for (const P of [left, right]) { for (const u of [.25, .5, .75]) M.line([P(u, 0), P(u, 1)], 0); M.line([P(0, 1), P(.25, 0)], 0); M.line([P(1, 1), P(.75, 0)], 0); light(M, P, .375, .3, .08, .42, o.lit); light(M, P, .625, .3, .08, .42, o.lit); } for (const P of low) light(M, P, .5, g0 + .16, .13, .26, o.lit);
        for (const [i, P] of [front, ...low].entries()) { const sill = g0 + .1, u0 = i ? .06 : 0; if (i) { M.line([P(0, sill), P(1, sill)], 0); for (const u of [.2, .8]) M.line([P(u, sill), P(u, 1)], 0); M.line([P(0, 1), P(.2, sill + .12)], 0); M.line([P(1, 1), P(.8, sill + .12)], 0); M.line([P(.2, .86), P(.8, .86)], 0); for (const u of [.18, .5, .82]) M.line([P(u, g0), P(u, sill)], 0); } else { const w = 1 - door, e = door < .5 ? 1 : 0; M.line([P(mix(w, e, .72), g0), P(mix(w, e, .72), 1)], 0); M.line([P(mix(w, door, .5), g0), P(mix(w, door, .5), 1)], 0); M.line([P(e, sill), P(mix(w, door, .5), sill)], 0); } }      // timbers and a stone footing on the ground floor
        if (o.up > 4) for (const P of [left, right]) { M.line([P(.25, .5), P(.75, .5)], 0); }
        for (const z of [-D * 1.42 - .06, D * 1.42 + .06]) { const y = H2 + o.high * .24, x = x3 + L * .12; M.line([[x - eave * .7, y, z], [x + eave * .7, y, z]], 0); for (const q of [-.42, .42]) M.line([[x + q * eave, H2 - .4, z], [x + q * eave, y, z]], 0); }      // and across the gables
        for (const z of [-D * 1.42 - .05, D * 1.42 + .05]) { const x = x3 + L * .2, y = H2 + o.high * .3, h = o.high * .26; M.line([[x - .55, y, z], [x - .55, y + h * .7, z], [x, y + h, z], [x + .55, y + h * .7, z], [x + .55, y, z]], o.lit, true); M.line([[x, y, z], [x, y + h, z]], o.lit); }      // a window in each gable
        { const x = x3 + W * (o.flip ? -.8 : .8), q = (y, dx, s) => slab(y, .55 * s, .55 * s, x + dx, D * .4); M.loft([q(H2 + .3, 0, 1.1), q(H2 + o.high * .6, L * .3, 1), q(top + .9, -L * .25, .95)], 0); M.loft([q(top + .9, -L * .25, 1.3), q(top + 1.4, -L * .28, 1.3)], 0); } MODELS_POT[name] = [x3 + W * (o.flip ? -.8 : .8) - L * .28, top + 1.4, D * .4]; });      // a crooked chimney
    house('crookHouse0', 11, { w: 2.7, d: 3, up: 3, high: 6.2, lean: .9, roof: 11, lit: 2 }); house('crookHouse1', 12, { w: 3.4, d: 2.8, up: 2.8, high: 5.2, lean: -.8, roof: 11, lit: 4, flip: true });
    house('crookHouse2', 13, { w: 2.3, d: 2.7, up: 5.4, high: 6.6, lean: 1.2, roof: 7, lit: 2, flip: true }); house('crookHouse3', 14, { w: 2.9, d: 3.4, up: 3.2, high: 7.4, lean: -1.2, roof: 7, lit: 2 });
    for (const k in MODELS_POT) MODELS[k].pot = MODELS_POT[k];      // where the smoke comes out

    // The haunted house: a tall old mansion gone crooked, its tower leaning out at the corner. Two slanting windows and a door with teeth make a face of it.
    make('hauntedHouse', M => {
        const a = slab(-3, 8, 6.5, 0, 0), b = slab(9.5, 8.3, 6.7, .5, 0); M.loft([a, b], 0); M.loft([slab(9.5, 9, 7.4, .5, 0), slab(10.2, 9, 7.4, .55, 0)], 0);
        const r0 = slab(10.2, 8.4, 6.8, .55, 0), r1 = slab(12.6, 7, 5.5, .75, 0), r2 = slab(15, 6.3, 4.9, 1, 0); M.loft([r0, r1, r2], 11); M.loft([slab(15, 6.7, 5.3, 1, 0), slab(15.5, 6.7, 5.3, 1, 0)], 0); for (const i of [0, 1, 2, 3]) for (const v of [.25, .5, .75]) M.line([r0, r1, r2].map(q => q[i].map((c, n) => mix(c, q[(i + 1) % 4][n], v))), 11);
        const top = slab(15.5, 6.5, 5.1, 1, 0); for (let i = 0; i < 4; i++) M.line(Array.from({ length: 15 }, (_, k) => top[i].map((c, n) => mix(c, top[(i + 1) % 4][n], k / 14) + (n === 1 && k % 2 ? 1.1 : 0))), 11);      // iron spikes along the roof
        const F = wall(a[0], a[1], b[0], b[1]), L = wall(a[3], a[0], b[3], b[0]), Rt = wall(a[1], a[2], b[1], b[2]), B = wall(a[2], a[3], b[2], b[3]), g = 3 / 12.5;
        for (const s of [-1, 1]) { const u = .335 + s * .165, q = (x, y) => F(u + s * x, y, .1); M.line([q(-.085, .69), q(.095, .74), q(.105, .95), q(-.075, .84)], 4, true); M.line([q(-.08, .765), q(.1, .845)], 4); M.line([q(.01, .716), q(.015, .895)], 4); M.line([q(-.12, .85), q(.13, 1)], 0); }      // eyes, and brows over them
        M.line([F(.25, g), F(.25, .46), F(.335, .53), F(.42, .46), F(.42, g)], 2); M.line(Array.from({ length: 9 }, (_, i) => F(.25 + i / 8 * .17, i % 2 ? .4 : .46, .1)), 1); M.line(Array.from({ length: 9 }, (_, i) => F(.25 + i / 8 * .17, i % 2 ? .33 : g, .1)), 1);      // the mouth
        for (const P of [F, L, Rt, B]) { M.line([P(0, .585), P(1, .585)], 0); for (const v of [.3, .4, .5]) for (const [u0, u1] of P === F ? [[0, .2], [.47, .66]] : [[0, .08], [.92, 1]]) M.line([P(u0, v), P(u1, v)], 0); }
        for (const P of [L, Rt, B]) for (const u of P === Rt ? [.55, .82] : [.24, .5, .76]) { light(M, P, u, .3, .06, .2, u === .5 ? 4 : 9); light(M, P, u, .68, .06, .2, u === .5 ? 9 : 4); }
        { const t = [[-3, 2.8, 5.6], [10, 2.85, 6.2], [19, 2.9, 7.4]].map(([y, w, x]) => slab(y, w, w, x, -5)); M.loft(t, 0); M.loft([slab(19, 3.5, 3.5, 7.4, -5), slab(19.7, 3.5, 3.5, 7.5, -5)], 0); const q = [[19.7, 3.2, 7.5], [22.5, 2, 8], [26, 1.4, 8.7]].map(([y, w, x]) => slab(y, w, w, x, -5)); M.loft(q, 11); M.loft([slab(26, 1.7, 1.7, 8.7, -5), slab(26.5, 1.7, 1.7, 8.8, -5)], 0); M.loft([slab(26.5, .5, .5, 8.8, -5), slab(31, .04, .04, 9.9, -5)], 11);
          for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const lo = wall(t[0][i], t[0][j], t[1][i], t[1][j]), hi = wall(t[1][i], t[1][j], t[2][i], t[2][j]); light(M, lo, .5, .32, .2, .22, 9); light(M, lo, .5, .7, .2, .2, 4); light(M, hi, .5, .12, .2, .28, 9); M.line([hi(.24, .55), hi(.24, .8), hi(.5, .94), hi(.76, .8), hi(.76, .55)], 2, true); M.line([hi(.5, .55), hi(.5, .94)], 2); M.line([lo(0, .985), lo(1, .985)], 0); } }
        for (const x of [-6, .8]) { M.loft([slab(-3, .28, .28, x, -9.4), slab(4, .28, .28, x + .1, -9.4)], 0); } { const p = [slab(4, 3.9, 1.9, -2.5, -8.3), slab(4.35, 3.9, 1.9, -2.5, -8.3), slab(5, 3, .9, -2.5, -7.4)]; M.loft(p, 11); } for (let i = 0; i < 3; i++) M.box(-2.6, -3 + i, -10.6 + i * .8, 4.6 - i * .5, 1, 1.1, 0);      // the porch and its steps
        for (const [x, z, y, l] of [[-4.2, 1.5, 19.6, -.5], [-2.4, 2, 18.4, .4]]) { M.loft([slab(13, .7, .7, x, z), slab(16.8, .65, .65, x + l, z), slab(y, .7, .7, x - l * .4, z)], 0); M.loft([slab(y, .95, .95, x - l * .4, z), slab(y + .5, .95, .95, x - l * .4, z)], 0); }
        M.line([[9.9, 31, -5], [10.1, 32.6, -5]], 1); M.line([[9.2, 32, -5], [11, 32.2, -5]], 1); });
    // The church: its tower leans, and the spire on it bends like a witch's hat.
    make('leanChurch', M => { const N = 4, tw = (y, w, x, z = -7) => slab(y, w, w, x, z);
        M.loft([tw(-2, 3.1, 0), tw(9, 2.8, .7), tw(9.4, 3.1, .75), tw(17, 2.9, 1.8), tw(17.6, 3.5, 1.9)], 0); M.loft([tw(17.6, 3.7, 1.9), tw(20, 2.2, 2.4), tw(26, 1.15, 3.1), tw(31, .55, 4.4), tw(34.5, .04, 6.2)], 2);
        const F = (x, y, z, w, h, nz, ink) => M.line([[x - w, y, z], [x - w, y + h * .6, z], [x, y + h, z], [x + w, y + h * .6, z], [x + w, y, z]], ink, true); for (const [z, q] of [[-7, -1], [-7, 1]]) for (const s of [-1, 1]) F(1.3 + s * 1.15, 11.4, z + q * 3.05, .75, 4, q, 8);
        for (const s of [-1, 1]) for (const v of [-1.15, 1.15]) { const x = 1.3 + s * 3.05; M.line([[x, 11.4, -7 + v - .75], [x, 13.8, -7 + v - .75], [x, 15.4, -7 + v], [x, 13.8, -7 + v + .75], [x, 11.4, -7 + v + .75]], 8, true); }
        M.line(Array.from({ length: 12 }, (_, i) => [.45 + Math.cos(i / 12 * TAU) * 1.35, 6.9 + Math.sin(i / 12 * TAU) * 1.35, -10.02]), 2, true); for (let i = 0; i < 4; i++) M.line([[.45 + Math.cos(i / 8 * TAU) * 1.35, 6.9 + Math.sin(i / 8 * TAU) * 1.35, -10.02], [.45 - Math.cos(i / 8 * TAU) * 1.35, 6.9 - Math.sin(i / 8 * TAU) * 1.35, -10.02]], 2);      // a red rose
        M.line([[-1.3, 0, -10.2], [-1.3, 2.6, -10.2], [0, 4.2, -10.2], [1.3, 2.6, -10.2], [1.3, 0, -10.2]], 8); M.line([[0, 0, -10.2], [0, 4.2, -10.2]], 8);
        M.loft([slab(-2, 4.2, 8, 0, 4), slab(6.2, 4.1, 8, .3, 4)], 0); const e = 5, y0 = 5.4, y1 = 13.4, P = [-4.4, 4, 12.6].map((z, i) => [[-e + .3, y0, z], [.9, y1 - (i === 1 ? .8 : 0), z], [e + .3, y0, z]]); M.faces(P.flat(), [0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4, 3, 4, 7, 3, 7, 6, 4, 5, 8, 4, 8, 7, 0, 2, 1, 6, 7, 8]); for (const q of P) M.line(q, 2); for (let k = 0; k < 3; k++) M.line(P.map(q => q[k]), 2); M.line([P[2][0], P[2][2]], 0); for (const k of [0, 1]) for (const v of [.33, .67]) M.line(P.map(q => q[k].map((p, n) => mix(p, q[k + 1][n], v))), 2);
        for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * 4.28 + .15, z = -.6 + i * 3.3; M.line([[x, 1, z - .55], [x, 3.4, z - .55], [x, 4.6, z], [x, 3.4, z + .55], [x, 1, z + .55]], 4, true); M.loft([slab(-2, .7, .4, s * 4.8, z + 1.65), slab(3.4, .5, .4, s * 4.7, z + 1.65), slab(4.6, .1, .4, s * 4.3, z + 1.65)], 0); }
        F(.3, 2, 12.1, 1.3, 3.8, 1, 2); M.line([[6.2, 34.3, -7], [6.5, 37.4, -7]], 1); M.line([[5.5, 36.3, -7], [7.3, 36.1, -7]], 1); });
    // A gibbet at the roadside, with somebody still in it.
    make('gibbet', M => { M.box(0, -1, 0, .45, 9, .45, 10); M.box(1.5, 7.4, 0, 3.4, .35, .35, 10); M.line([[0, 5.4, 0], [1.9, 7.4, 0]], 10); M.line([[2.8, 7.4, 0], [2.8, 6.4, 0]], 1);
        const C = (y, r) => M.ring(2.8, y, 0, r, 6), R = [C(6.4, .05), C(5.9, .65), C(3.4, .75), C(2.6, .2)]; for (const q of R.slice(1, 3)) M.line(q, 0, true); for (let i = 0; i < 6; i++) M.line(R.map(q => q[i]), 0);
        ball(M, [2.8, 5.35, 0], .3, 1, 6); for (const x of [-.11, .11]) M.line([[2.8 + x - .05, 5.4, -.3], [2.8 + x + .05, 5.4, -.3], [2.8 + x, 5.3, -.3]], 2, true); M.line([[2.8, 5.05, 0], [2.8, 4.1, 0]], 1); for (const y of [4.9, 4.7, 4.5]) M.line([[2.5, y - .06, -.1], [2.8, y, -.16], [3.1, y - .06, -.1]], 1); for (const s of [-1, 1]) { M.line([[2.8, 4.95, 0], [2.8 + s * .36, 4.7, 0], [2.8 + s * .4, 4.1, -.1]], 1); M.line([[2.8, 4.1, 0], [2.8 + s * .2, 3.7, -.3], [2.8 + s * .18, 3.1, -.1]], 1); } });

    // The mob: a man in a hat or a woman in a headscarf, striding along with a torch, a pitchfork or a scythe held up and the other fist shaking.
    const folk = (name, tool, scarf) => pose(name, 12, (M, u) => { const a = Math.sin(u * TAU), b = .07 * Math.abs(Math.cos(u * TAU)), y = v => v + b, H = [0, y(1.86), -.08];
        if (scarf) { M.loft([section(0, .18, 0, .5, .48, 8, 1), section(0, y(1.02), 0, .24, .2, 8, 1)], 0, { hoops: true, posts: 1 }); for (const s of [-1, 1]) limb(M, [[s * .16, .3, 0, .08], [s * .16, .06, -s * a * .42, .1], [s * .16, .05, -s * a * .42 - .24, .06]], 10, { n: 5 }); }
        else for (const s of [-1, 1]) { const f = s * a; limb(M, [[s * .14, y(.98), 0, .16], [s * .15, .54, -f * .24 - .06, .12], [s * .15, .12 + Math.max(0, -f * Math.cos(u * TAU) * s) * .1, -f * .5, .09]], 7, { n: 6 }); limb(M, [[s * .15, .1, -f * .5 + .1, .1], [s * .15, .08, -f * .5 - .26, .08]], 10, { n: 5 }); }
        M.loft([section(0, y(.92), 0, .28, .2, 8), section(0, y(1.25), 0, .25, .19, 8), section(0, y(1.58), -.03, .32, .2, 8), section(0, y(1.68), -.04, .14, .12, 8)], 0, { hoops: [0, 2], posts: 1 });
        ball(M, H, .17, 8, 7); if (scarf) M.loft([M.ring(0, y(1.78), -.02, .22, 7), M.ring(0, y(1.98), 0, .19, 7), M.ring(0, y(2.1), .02, .03, 7)], 2); else { M.loft([M.ring(0, y(1.96), -.08, .4, 9), M.ring(0, y(1.99), -.08, .4, 9)], 10); M.loft([M.ring(0, y(1.98), -.08, .19, 8), M.ring(0, y(2.24), -.06, .13, 8)], 10); }
        const jab = .16 * Math.sin(u * TAU * 2), hand = [.44, y(1.95 + jab), -.34], fist = [-.42, y(1.86 - jab), -.42]; limb(M, [[.3, y(1.56), 0, .1], [.46, y(1.55 + jab * .5), -.26, .085], [...hand, .07]], 0, { n: 5 }); limb(M, [[-.3, y(1.56), 0, .1], [-.46, y(1.42), -.26, .085], [...fist, .07]], 0, { n: 5 }); for (const h of [hand, fist]) ball(M, h, .085, 8, 5);
        const at = (v, dx = 0) => [hand[0] + dx, hand[1] + v, hand[2] - v * .16], bar = (v0, v1, w = .035, ink = 10) => limb(M, [[...at(v0), w], [...at(v1), w]], ink, { n: 4 });
        if (tool === 'torch') { bar(-.4, .55, .04); limb(M, [[...at(.5), .06], [...at(.8), .13]], 8, { n: 5 }); } else if (tool === 'fork') { bar(-1.3, .8); M.line([at(1.35, -.2), at(.9, -.2), at(.8, 0), at(.9, .2), at(1.35, .2)], 1); M.line([at(.8), at(1.4)], 1); } else { bar(-1.2, 1); M.line([at(1), [hand[0] - .5, hand[1] + 1.05, hand[2] - .3], [hand[0] - .95, hand[1] + .75, hand[2] - .4], [hand[0] - .5, hand[1] + .9, hand[2] - .3], at(.88)], 1, true); } });
    folk('mobTorch', 'torch'); folk('mobFork', 'fork'); folk('mobScythe', 'scythe'); folk('mobWife', 'torch', true); MODELS.mobTorch.flame = MODELS.mobWife.flame = [.44, 2.78, -.47];
})();

// The monsters of the place: the Count and his cape, werewolves howling and running, witches on broomsticks, and what comes up out of the graves.
(() => {
    const { pose } = BUILD, { section, limb, ball } = BUILD.kit, TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
    // The Count. From wrapped in his cape at the first frame to arms flung out and the cape spread like a bat's wings at the last. The cape is his own red, his suit purple, his face white.
    pose('count', 12, (M, u) => { const o = smooth(0, 1, u * 12 / 11), hand = s => [s * mix(.16, 1.62, o), mix(1.3, 1.98, o), mix(-.42, -.12, o)], el = s => [s * mix(.46, .92, o), mix(1.08, 1.6, o), mix(-.2, .02, o)];
        for (const s of [-1, 1]) { limb(M, [[s * .13, .98, 0, .14], [s * .15, .5, -.02, .1], [s * .15, .1, 0, .08]], 11, { n: 6 }); limb(M, [[s * .15, .08, .08, .09], [s * .16, .06, -.32, .05]], 11, { n: 5 }); limb(M, [[s * .27, 1.62, 0, .11], [...el(s), .09], [...hand(s), .055]], 11, { n: 6 }); const h = hand(s); ball(M, h, .075, 1, 5); for (let i = 0; i < 4; i++) { const a = -.5 + i * .33; M.line([h, [h[0] + s * (.2 * Math.cos(a)) * mix(.3, 1, o), h[1] + .2 * Math.sin(a) + .05, h[2] - .1]], 1); } }
        M.loft([section(0, .9, 0, .24, .17, 8), section(0, 1.2, 0, .22, .16, 8), section(0, 1.58, 0, .34, .2, 8), section(0, 1.72, 0, .12, .12, 8)], 11, { hoops: [0, 2], posts: 2 }); M.line([[-.13, 1.68, -.17], [0, 1.22, -.2], [.13, 1.68, -.17]], 1); for (const y of [1.3, 1.4, 1.5]) M.line([[-.015, y, -.215], [.015, y, -.215]], 1); M.line([[-.05, 1.6, -.22], [.05, 1.6, -.22], [0, 1.5, -.23]], 2, true);
        const Y = 1.95; M.loft([[-.24, .07], [-.14, .15], [.02, .19], [.14, .18], [.24, .08]].map(([y, r]) => M.ring(0, Y + y, -.02, r, 9)), 1, { hoops: [1, 2], posts: 3 });      // a long white face
        M.faces([[-.2, Y + .08, -.1], [0, Y + .06, -.215], [.2, Y + .08, -.1], [0, Y + .3, .02], [-.21, Y - .05, .1], [.21, Y - .05, .1]], [0, 1, 3, 1, 2, 3, 0, 3, 4, 2, 5, 3, 3, 5, 4]); M.line([[-.21, Y - .05, .1], [-.19, Y + .1, -.1], [-.08, Y + .17, -.18], [0, Y + .05, -.215], [.08, Y + .17, -.18], [.19, Y + .1, -.1], [.21, Y - .05, .1]], 11); for (const s of [-1, 0, 1]) M.line([[s * .1, Y + (s ? .16 : .05), -.2], [s * .08, Y + .3, .02], [s * .1, Y + .02, .19]], 11);      // hair in a widow's peak
        for (const s of [-1, 1]) { M.line([[s * .04, Y - .02, -.215], [s * .13, Y + .03, -.19], [s * .12, Y - .03, -.195]], 2, true); M.line([[s * .03, Y + .02, -.215], [s * .15, Y + .09, -.17]], 11); M.line([[s * .035, Y - .13, -.19], [s * .025, Y - .2, -.19]], 1); } M.line([[-.08, Y - .115, -.18], [0, Y - .135, -.19], [.08, Y - .115, -.18]], 2); M.line([[0, Y + .01, -.215], [0, Y - .07, -.245], [.03, Y - .08, -.21]], 1);
        // the cape: a net of nine cords from collar to hem
        const C = 9, R = 5, at = (i, j) => { const t = i / (C - 1) * 2 - 1, v = j / (R - 1), a = t * 2.45, r = mix(.3, .6, v), c = [Math.sin(a) * r, mix(1.66, .05, v), Math.cos(a) * r * (.9 + .1 * v) - .04], edge = Math.abs(t), sc = (i % 2 ? .24 : 0) * v, w = [t * mix(1.66, 1.4 + .25 * edge, v), mix(1.68 + .32 * Math.pow(edge, 1.4), .12 + edge * .62 + sc, v), .12 + .26 * (1 - edge * edge) - .16 * edge]; return [0, 1, 2].map(k => mix(c[k], w[k], o)); };
        const G = Array.from({ length: C }, (_, i) => Array.from({ length: R }, (_, j) => at(i, j))), P = G.flat(), t = []; for (let i = 0; i < C - 1; i++) for (let j = 0; j < R - 1; j++) { const q = i * R + j; t.push(q, q + 1, q + R + 1, q, q + R + 1, q + R); } M.faces(P, t); for (const q of G) M.line(q, 0); M.line(G.map(q => q[0]), 0); M.line(G.map(q => q[R - 1]), 0);
        const col = [-1, -.62, -.25, .25, .62, 1].map(v => [Math.sin(v * 2) * .27, 1.66, Math.cos(v * 2) * .2 - .02]), top = [-1, -.62, -.25, .25, .62, 1].map(v => [Math.sin(v * 1.75) * .46, 1.98 + .2 * Math.abs(v), Math.cos(v * 1.75) * .26 + .04]); M.faces([...col, ...top], [0, 1, 2, 3, 4].flatMap(i => [i, i + 1, i + 7, i, i + 7, i + 6])); M.line(top, 0); for (const i of [0, 1, 4, 5]) M.line([col[i], top[i]], 0); });      // and its stand-up collar

    // A werewolf: hips, chest, the line of the muzzle, then where the hands and feet are. Silver-grey, with yellow eyes and a red mouth.
    const wolfman = (M, o) => { const { hip, chest, neck, dir, jaw } = o, [dy, dz] = dir, up = [dz * -1, dy], on = (d, v, x = 0) => [x, neck[1] + dy * d + up[0] * v * 1, neck[2] + dz * d + up[1] * v];      // d along the muzzle, v towards the top of the head
        limb(M, [[hip[0], hip[1] - .1, hip[2] + .02, .24], [...hip, .3], [0, mix(hip[1], chest[1], .5), mix(hip[2], chest[2], .5) + .03, .27], [...chest, .46], [0, mix(chest[1], neck[1], .6), mix(chest[2], neck[2], .6), .34], [...neck, .24]], 0, { n: 9, posts: 2 });
        limb(M, [[...on(-.16, .02), .16], [...on(.06, .05), .25], [...on(.24, .06), .2], [...on(.32, 0), .125], [...on(.56, -.02), .095], [...on(.66, 0), .05]], 0, { n: 8, posts: 2 }); { const q = jaw, d = (a, x = 0) => on(.14 + a * Math.cos(q), -.1 - a * Math.sin(q), x); limb(M, [[...d(0), .1], [...d(.24), .07], [...d(.44), .04]], 0, { n: 6 }); M.line([on(.34, -.1, -.06), d(.24, -.05)], 2); M.line([on(.34, -.1, .06), d(.24, .05)], 2); for (const s of [-1, 1]) for (const a of [.4, .52]) M.line([on(a, -.09, s * .06), on(a + .02, -.2, s * .05)], 1); M.line([d(.1), d(.34)], 2); }
        for (const s of [-1, 1]) { const e = [on(.02, .22, s * .06), on(-.1, .2, s * .24), on(-.12, .56, s * .2)]; M.faces(e, [0, 1, 2]); M.line(e, 0, true); M.line([on(.25, .16, s * .08), on(.31, .13, s * .13), on(.21, .13, s * .17)], 4, true); }
        for (const [s, el, hand] of o.arms) { limb(M, [[s * .4, chest[1] + .08, chest[2], .19], [...el, .14], [...hand, .1]], 0, { n: 7 }); const v = [0, 1, 2].map(i => hand[i] - el[i]), l = Math.hypot(...v); ball(M, hand, .12, 0, 6); for (let i = -1; i < 2; i++) M.line([hand, [hand[0] + v[0] / l * .2 + i * .1, hand[1] + v[1] / l * .2, hand[2] + v[2] / l * .2 - .05], [hand[0] + v[0] / l * .34 + i * .11, hand[1] + v[1] / l * .3 - .05, hand[2] + v[2] / l * .3 - .16]], 1); }
        for (const [s, knee, hock, toe] of o.legs) { limb(M, [[s * .18, hip[1], hip[2], .23], [...knee, .17], [...hock, .09], [...toe, .1]], 0, { n: 7 }); limb(M, [[...toe, .1], [toe[0], toe[1] - .02, toe[2] - .26, .06]], 0, { n: 5 }); for (let i = -1; i < 2; i++) M.line([[toe[0] + i * .06, toe[1], toe[2] - .26], [toe[0] + i * .08, toe[1] - .06, toe[2] - .4]], 1); }
        limb(M, o.tail.map((p, i) => [...p, [.07, .13, .12, .02][i]]), 0, { n: 6 });
        for (let i = 0; i < 6; i++) { const u = i / 5, y = mix(hip[1], neck[1], u), z = mix(hip[2], neck[2], u), b = o.back; for (const x of [-.12, .1]) M.line([[x, y + b[0] * .34, z + b[1] * .34], [x * 1.4, y + b[0] * .52 - .06 * b[1], z + b[1] * .52 + .04]], 0); } };      // hackles
    pose('werewolfHowl', 16, (M, u) => { const h = smooth(.08, .3, u) * smooth(.95, .75, u), sh = h * .02 * Math.sin(u * TAU * 9), a = mix(-.15, 1.15, h) + sh, w = .03 * Math.sin(u * TAU);
        wolfman(M, { hip: [0, 1.12, .12], chest: [0, 1.78 + .06 * h, mix(-.14, .02, h)], neck: [0, 2.14 + .04 * h, mix(-.3, -.06, h)], dir: [Math.sin(a), -Math.cos(a)], jaw: mix(.2, .55, h), back: [0, 1], arms: [-1, 1].map(s => [s, [s * mix(.62, .78, h), 1.36, mix(-.2, .16, h)], [s * mix(.56, .84, h), 1.02 + w + .1 * h, mix(-.62, -.24, h)]]), legs: [-1, 1].map(s => [s, [s * .3, .72, -.24], [s * .3, .34, .22], [s * .3, .06, -.02]]), tail: [[0, 1.12, .3], [0, .9, .62], [w * 4, .62, .86], [w * 6, .5, 1.12]] }); });
    pose('werewolfRun', 12, (M, u) => { const a = u * TAU, g = Math.sin(a), bob = .1 * Math.sin(a + .6), leg = (p, reach, z0) => { const q = a + p; return [z0 - Math.cos(q) * reach, Math.max(0, Math.sin(q)) * .34 + .06]; };
        wolfman(M, { hip: [0, 1 + bob * .7, .72 - .08 * g], chest: [0, 1.12 + bob, -.32 - .06 * g], neck: [0, 1.4 + bob, -.72], dir: [-.14 + .1 * g, -.98], jaw: .34 + .12 * g, back: [1, .1], arms: [-1, 1].map(s => { const [z, y] = leg(s * .28, .72, -.6); return [s, [s * .42, .66 + y * .4, (z - .42) * .5 + .18], [s * .32, y + .06, z]]; }), legs: [-1, 1].map(s => { const [z, y] = leg(Math.PI * .8 + s * .3, .74, .66); return [s, [s * .3, .74 + y * .3, z * .55 + .06], [s * .28, .36 + y * .7, z + .34], [s * .28, y, z]]; }), tail: [[0, 1.04 + bob * .7, .96], [0, 1.1 + bob, 1.3], [0, 1.02 + bob * 1.6, 1.62], [0, 1 + bob * 2, 1.9]] }); }); MODELS.werewolfRun.stride = 5;

    // A witch on her broomstick, bent low over it, cloak and hat brim streaming, and her cat behind her hanging on. Purple is her own; her face and hands are green.
    pose('broomWitch', 12, (M, u) => { const a = u * TAU, w = (p, k = .07) => k * Math.sin(a - p); limb(M, [[0, .06, -1.9, .035], [0, 0, -.6, .04], [0, 0, 1.1, .045]], 10, { n: 5 }); M.loft([[1.05, .06], [1.2, .14], [1.7, .24], [2.3, .2 + w(1, .03)]].map(([z, r]) => Array.from({ length: 8 }, (_, i) => [Math.cos(i / 8 * TAU) * r, Math.sin(i / 8 * TAU) * r + w(z, .03), z])), 8, { hoops: [1, 2, 3], posts: 1 });
        for (const s of [-1, 1]) { limb(M, [[s * .14, .2, .3, .17], [s * .2, -.14, -.22, .12], [s * .16, -.5, .16, .08]], 0, { n: 6 }); limb(M, [[s * .16, -.52, .2, .09], [s * .16, -.62, -.06, .06], [s * .16, -.56, -.2, .02]], 11, { n: 5 }); limb(M, [[s * .24, .74, -.1, .1], [s * .3, .42, -.38, .08], [s * .06, .1, -.78, .05]], 0, { n: 6 }); ball(M, [s * .05, .06, -.82], .07, 3, 5); }
        limb(M, [[0, .12, .34, .26], [0, .42, .2, .2], [0, .78, -.1, .25], [0, .92, -.24, .1]], 0, { n: 8 }); ball(M, [0, 1.08, -.36], .19, 3, 8); M.line([[0, 1.1, -.54], [0, 1.02, -.8], [0, .98, -.52]], 3); M.line([[-.02, 1.04, -.54], [0, 1.02, -.8]], 3); M.line([[-.06, .97, -.52], [0, .9, -.6], [.06, .97, -.52]], 3); M.line([[0, .9, -.55], [0, .84, -.64]], 3); for (const s of [-1, 1]) M.line([[s * .05, 1.12, -.55], [s * .12, 1.15, -.52], [s * .1, 1.1, -.54]], 2, true);
        for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .1; M.line([[x, 1.16, -.22], [x * 1.2, 1.06 + w(1, .05), .1], [x * 1.4, 1.0 + w(2, .1), .46]], 8); }      // hair
        { const c = [0, 1.2, -.34], brim = M.ring(c[0], c[1], c[2], .42, 10).map(([x, y, z]) => [x, y + (z - c[2]) * .22 + Math.abs(x) * -.08 + w(3, .03) * (z > c[2] ? 1 : 0), z]); M.faces([c, ...brim], Array.from({ length: 10 }, (_, i) => [0, 1 + i, 1 + (i + 1) % 10]).flat()); M.line(brim, 0, true); M.loft([M.ring(0, 1.2, -.33, .2, 8), M.ring(0, 1.5, -.24, .12, 8), M.ring(0, 1.74, -.06, .07, 8), M.ring(0, 1.8 + w(4, .05), .18, .015, 8)], 0, { hoops: [1, 2], posts: 2 }); M.line(M.ring(0, 1.25, -.32, .195, 8), 8, true); }
        { const K = 5, J = 6, at = (i, j) => { const x = i / (K - 1) * 2 - 1, v = j / (J - 1); return [x * mix(.24, .78, v), mix(.86, .5, v) + w(v * 5 + x, .16 * v) - Math.abs(x) * .12, mix(-.06, 1.9, v)]; }, G = Array.from({ length: K }, (_, i) => Array.from({ length: J }, (_, j) => at(i, j))), t = []; for (let i = 0; i < K - 1; i++) for (let j = 0; j < J - 1; j++) { const q = i * J + j; t.push(q, q + 1, q + J + 1, q, q + J + 1, q + J); } M.faces(G.flat(), t); for (const q of G) M.line(q, 0); M.line(G.map(q => q[J - 1].map((v, k) => v + (k === 2 ? .1 : 0))), 0); M.line(G.map(q => q[3]), 0); }
        { const z = 1.42, y = .5 + w(5, .02); limb(M, [[0, y - .2, z + .2, .1], [0, y, z + .02, .12], [0, y + .1, z - .1, .07]], 1, { n: 6 }); ball(M, [0, y + .22, z - .14], .11, 1, 6); for (const s of [-1, 1]) { M.line([[s * .02, y + .31, z - .14], [s * .08, y + .43, z - .14], [s * .1, y + .27, z - .14]], 1); M.line([[s * .02, y + .24, z - .25], [s * .07, y + .25, z - .24]], 3); M.line([[s * .06, y, z - .1], [s * .06, y - .22, z - .16]], 1); } M.line([[0, y - .16, z + .3], [0, y + .1, z + .5], [w(6, .1), y + .34, z + .46]], 1); } });      // the cat

    // A dead man walking: bones and eyes, arms held out.
    pose('boneMan', 16, (M, u) => { const a = u * TAU, g = Math.sin(a), b = .05 * Math.abs(Math.cos(a)), y = v => v + b, tilt = .08 * Math.sin(a), bone = (p, q, r, ink = 0) => limb(M, [[...p, r * 1.5], [...p.map((v, i) => mix(v, q[i], .12)), r], [...p.map((v, i) => mix(v, q[i], .88)), r], [...q, r * 1.5]], ink, { n: 5, hoops: [0, 3] });
        bone([0, y(.98), 0], [tilt * .6, y(1.6), -.06], .05); for (let i = 0; i < 5; i++) { const v = i / 4, Y = y(1.18 + v * .36), w = .17 + .09 * Math.sin((v * .8 + .2) * Math.PI), x = tilt * (.2 + v * .4); M.line([[x, Y, .1], [x - w, Y - .02, .04], [x - w * .8, Y - .07, -.17], [x, Y - .06, -.21], [x + w * .8, Y - .07, -.17], [x + w, Y - .02, .04], [x, Y, .1]], 0); } M.line([[-.26 + tilt * .6, y(1.6), -.04], [.26 + tilt * .6, y(1.6), -.04]], 0);
        M.line([[-.18, y(1.06), 0], [-.1, y(.94), -.06], [0, y(.9), -.04], [.1, y(.94), -.06], [.18, y(1.06), 0], [0, y(1), .08]], 0, true);
        const h = [tilt, y(1.84), -.1]; ball(M, h, .16, 0, 8); limb(M, [[h[0], h[1] - .1, h[2] - .06, .1], [h[0], h[1] - .24, h[2] - .08, .075]], 0, { n: 6 }); for (const s of [-1, 1]) M.line(Array.from({ length: 5 }, (_, i) => [h[0] + s * .065 + Math.cos(i / 5 * TAU) * .045, h[1] + Math.sin(i / 5 * TAU) * .045, h[2] - .165]), 2, true); M.line([[h[0] - .06, h[1] - .16, h[2] - .165], [h[0] + .06, h[1] - .16, h[2] - .165]], 1); for (const x of [-.04, 0, .04]) M.line([[h[0] + x, h[1] - .13, h[2] - .165], [h[0] + x, h[1] - .19, h[2] - .165]], 1);
        for (const s of [-1, 1]) { const f = s * g, sh = [s * .26 + tilt * .6, y(1.58), -.04], el = [s * .3, y(1.42 + .04 * f), -.36], hd = [s * .24, y(1.5 + .07 * f), -.72]; bone(sh, el, .035); bone(el, hd, .03); for (let i = -1; i < 3; i++) M.line([hd, [hd[0] + i * .035, hd[1] + .01, hd[2] - .1], [hd[0] + i * .045, hd[1] - .06, hd[2] - .2]], 0);
            const k = [s * .13, .52 + .05 * Math.max(0, f), -.12 * f - .06], ft = [s * .13, .07 + .1 * Math.max(0, Math.cos(a) * -s), -.34 * f]; bone([s * .14, y(.96), 0], k, .045); bone(k, ft, .035); M.line([[ft[0], ft[1], ft[2] + .07], [ft[0], ft[1] - .04, ft[2] - .2], [ft[0] + s * .05, ft[1] - .04, ft[2] - .16], [ft[0], ft[1], ft[2] + .07]], 0); } });
    // A hand up out of the earth, clutching at the air.
    pose('graveHand', 12, (M, u) => { const a = u * TAU, sw = .12 * Math.sin(a), curl = .5 + .4 * Math.sin(a * 2); for (const s of [-1, 1]) limb(M, [[s * .07, -.5, 0, .05], [s * .05 + sw * .5, .5, 0, .035], [s * .05 + sw, .95, 0, .05]], 0, { n: 5 }); M.loft([M.ring(sw, .95, 0, .1, 6), M.ring(sw * 1.2, 1.22, -.02, .17, 6)], 0);
        for (let i = 0; i < 5; i++) { const x = (i - 2) * .085, t = i === 0 ? .7 : 1, c = curl * (1 + .15 * Math.sin(a * 2 + i)), p0 = [sw * 1.2 + x, 1.2, -.02], p1 = [sw * 1.2 + x * 1.5, 1.2 + .2 * t, -.03 - .06 * c], p2 = [sw * 1.2 + x * 1.7, 1.2 + (.38 - .1 * c) * t, -.05 - .22 * c], p3 = [sw * 1.2 + x * 1.75, 1.2 + (.52 - .32 * c) * t, -.08 - .32 * c]; limb(M, [[...p0, .035], [...p1, .032], [...p2, .028], [...p3, .012]], 0, { n: 4 }); } });
})();

// The wicker man, for the Meadow lands: a giant woven out of withies, with a blank face, a little door in his middle and brushwood round his feet. See wicker.js.
(() => {
    const { make } = BUILD, { limb, section } = BUILD.kit, TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k;
    make('wickerMan', M => {
        const cross = (rings, ink = 0) => { for (let i = 0; i < rings.length - 1; i++) { const a = rings[i], b = rings[i + 1], n = a.length; for (let k = 0; k < n; k++) M.line([a[k], b[(k + 1) % n]], ink); } };      // the weave, running round on the slant
        const woven = (pts, n, o = {}) => { const dense = []; for (let i = 0; i < pts.length - 1; i++) { const A = pts[i], B = pts[i + 1], q = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) / (o.gap || 1.7))); for (let k = 0; k < q; k++) dense.push(A.map((v, j) => mix(v, B[j], k / q))); } dense.push(pts[pts.length - 1]); const rings = dense.map((p, i) => BUILD.kit.ringOf(dense[Math.max(0, i - 1)], dense[Math.min(dense.length - 1, i + 1)], p, p[3], n, p[4] || p[3])); M.loft(rings, 0, { hoops: true, posts: 1 }); return rings; };
        for (const s of [-1, 1]) { woven([[s * 2.5, -1, 0, 1.55], [s * 2.4, 4.6, 0, 1.25], [s * 2, 9.6, 0, 1.75]], 9); woven([[s * 2.5, .2, 1, 1.2], [s * 2.7, .2, -2.6, .9]], 8, { gap: 1.4 });      // legs and great blunt feet
            woven([[s * 3.2, 18, 0, 1.35], [s * 6, 16.4, -.3, 1.15], [s * 8.4, 12.4, -.9, .95], [s * 9, 10.6, -1.2, 1.25]], 8, { gap: 1.5 }); for (let i = 0; i < 4; i++) M.line([[s * 9 + (i - 1.5) * .5, 10.2, -1.2], [s * 9.2 + (i - 1.5) * .8, 8.4, -1.7]], 0); }      // arms held out stiff, straws for fingers
        const sec = [[9, 3, 1.9], [10.6, 3.3, 2.1], [12.4, 3, 2], [14.2, 3.2, 2.1], [16, 3.8, 2.3], [17.8, 3.9, 2.2], [19.2, 2.2, 1.5]].map(([y, w, d]) => section(0, y, 0, w, d, 14, .8)); M.loft(sec, 0, { hoops: true, posts: 1 }); cross(sec);
        const hd = [[19.4, 1.1], [20.2, 1.9], [21.8, 2.3], [23.4, 2.25], [24.8, 1.6], [25.4, .5]].map(([y, r]) => M.ring(0, y, -.1, r, 12)); M.loft(hd, 0, { hoops: true, posts: 1 }); cross(hd);
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; M.line([[Math.cos(a) * 1.2, 25, Math.sin(a) * 1.2], [Math.cos(a) * 2.1, 26.4 + (i % 3) * .5, Math.sin(a) * 2.1]], 0); }      // a crown of loose ends
        for (const s of [-1, 1]) M.line([[s * .5, 22.5, -2.42], [s * 1.35, 22.8, -2.1], [s * 1.25, 21.9, -2.12], [s * .55, 21.8, -2.45]], 2, true); M.line([[-.9, 20.7, -2.15], [-.45, 21, -2.3], [0, 20.75, -2.35], [.45, 21, -2.3], [.9, 20.7, -2.15]], 2);      // a face, of sorts
        { const z = -2.2; M.line([[-1, 11, z - .05], [-1, 14.4, z], [1, 14.4, z], [1, 11, z - .05]], 10, true); for (const x of [-.5, 0, .5]) M.line([[x, 11, z - .05], [x, 14.4, z]], 10); }      // the little door in his middle
        for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = 5.4 + (i % 3) * .5; limb(M, [[Math.cos(a) * r, -.6, Math.sin(a) * r * .8, .2], [Math.cos(a + .25) * 2.2, 3 + (i % 4) * .4, Math.sin(a + .25) * 1.6, .12]], 10, { n: 4 }); } });      // brushwood stacked round his feet
})();

// The headless horseman, to sit on a horse: coat and boots, a high collar with nothing in it, one arm up to hold his pumpkin, his cape streaming out behind. The seat is at 0.
(() => {
    const { pose } = BUILD, { section, limb, ball } = BUILD.kit, TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k;
    pose('headless', 12, (M, u) => { const a = u * TAU, w = (p, k = .08) => k * Math.sin(a - p), b = .04 * Math.sin(a * 2);
        for (const s of [-1, 1]) { limb(M, [[s * .24, .1, .1, .22], [s * .66, -.22, -.42, .17], [s * .68, -.62, -.28, .13]], 7, { n: 7 }); limb(M, [[s * .68, -.6, -.28, .16], [s * .68, -1.12, -.05, .12], [s * .68, -1.22, -.34, .08]], 11, { n: 6 }); }
        M.loft([section(0, 0, .1, .3, .24, 9), section(0, .5 + b, .02, .27, .2, 9), section(0, 1.02 + b, -.1, .42, .24, 9), section(0, 1.16 + b, -.12, .2, .16, 9)], 0, { hoops: [0, 1, 2], posts: 1 }); for (const y of [.35, .6, .85]) M.line([[-.05, y + b, -.24 - (y - .35) * .2], [.05, y + b, -.24 - (y - .35) * .2]], 4);
        const neck = M.ring(0, 1.24 + b, -.12, .11, 8); M.loft([M.ring(0, 1.12 + b, -.12, .12, 8), neck], 2); { const C = [-1, -.5, 0, .5, 1].map(v => [v, Math.sin(v * 1.9), Math.cos(v * 1.9)]), lo = C.map(([, x, z]) => [x * .22, 1.12 + b, z * .2 - .12]), hi = C.map(([v, x, z]) => [x * .38, 1.5 + b + .08 * Math.abs(v), z * .3 - .08]); M.faces([...lo, ...hi], [0, 1, 2, 3].flatMap(i => [i, i + 1, i + 6, i, i + 6, i + 5])); M.line(hi, 0); for (const i of [0, 2, 4]) M.line([lo[i], hi[i]], 0); }
        limb(M, [[.4, 1 + b, -.1, .14], [.78, 1.18 + b, -.14, .11], [.84, 1.72 + b, -.3, .09]], 0, { n: 6 }); ball(M, [.84, 1.8 + b, -.32], .1, 1, 6); limb(M, [[-.4, 1 + b, -.1, .14], [-.52, .6 + b, -.34, .11], [-.16, .46 + b, -.86, .09]], 0, { n: 6 }); ball(M, [-.14, .45 + b, -.92], .1, 1, 6);
        const K = 5, J = 6, G = Array.from({ length: K }, (_, i) => Array.from({ length: J }, (_, j) => { const x = i / (K - 1) * 2 - 1, v = j / (J - 1); return [x * mix(.36, 1.05, v), mix(1.1, .72, v) + b + w(v * 5 + x, .24 * v) - Math.abs(x) * .2, mix(.1, 2.7, v) + (j === J - 1 && i % 2 ? -.35 : 0)]; })), t = []; for (let i = 0; i < K - 1; i++) for (let j = 0; j < J - 1; j++) { const q = i * J + j; t.push(q, q + 1, q + J + 1, q, q + J + 1, q + J); } M.faces(G.flat(), t); for (const q of G) M.line(q, 0); for (const j of [2, 4, J - 1]) M.line(G.map(q => q[j]), 0); }); MODELS.headless.palm = [.84, 1.9, -.32];
})();

// Death himself, seventeen high: a ragged robe with nothing under it, a skull in the shadow of the hood, and the scythe swinging slowly from side to side as he glides. He faces -z.
(() => {
    const { pose } = BUILD, { limb, ball } = BUILD.kit, TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k;
    pose('reaper', 24, (M, u) => { const a = u * TAU, swing = .5 * Math.sin(a), N = 16;
        const turn = ([x, y, z], k = 1) => { const q = swing * k, c = Math.cos(q), s = Math.sin(q); return [x * c - z * s, y, x * s + z * c]; };
        const robe = [[.3, 4.4, 4.8, 2.4], [2.4, 3.7, 3.9, 1.5], [5, 3, 2.9, .8], [8, 2.5, 2.1, .35], [10.6, 2.45, 1.7, .1], [12.2, 2.5, 1.35, 0], [13, 1.5, 1, -.05]].map(([y, w, d, back], j) => Array.from({ length: N }, (_, i) => { const e = i / N * TAU, low = Math.max(0, 1 - y / 9), fold = 1 + (i % 2 ? .13 : -.05) * low, sway = .55 * low * Math.sin(a - y * .5 + 1.2), x = Math.cos(e) * w * fold + sway, z = Math.sin(e) * d * fold + back + low * .5 * Math.sin(a * 1 + e); return turn([x, y + (j ? 0 : (i % 2 ? 1.5 : 0) + .4 * Math.sin(a * 2 + i * 2.4)), z], .35 * Math.min(1, y / 12)); }));
        M.loft(robe, 0, { hoops: [0, 1, 3, 5], posts: 1, caps: [false, true] });
        const neck = p => turn(p, .3), K = 11, hood = [[-2, 1.62, 2.15, 14.3], [-1.1, 1.85, 2.4, 14.3], [.2, 1.85, 2.3, 14.2], [1.4, 1.4, 1.75, 13.9], [2.1, .5, .8, 13.5]].map(([z, w, h, cy], j) => Array.from({ length: K }, (_, i) => { const e = Math.PI * (-.28 + 1.56 * i / (K - 1)), peak = Math.max(0, 1 - Math.abs(i - 5) / 2) * (j < 2 ? .55 : .2); return neck([Math.cos(e) * w, cy + Math.sin(e) * h + peak, z - (j < 2 ? peak * .8 : 0)]); }));
        const t = []; for (let j = 0; j < hood.length - 1; j++) for (let i = 0; i < K - 1; i++) { const q = j * K + i; t.push(q, q + 1, q + K + 1, q, q + K + 1, q + K); } M.faces(hood.flat(), t); for (const j of [0, 1, 3]) M.line(hood[j], 0); for (const i of [0, 2, 5, 8, 10]) M.line(hood.map(q => q[i]), 0);
        const R = [[12.75, .34, .5], [13.2, .55, .66], [13.75, .62, .7], [14.3, .92, .88], [15, .96, .95], [15.6, .7, .7], [15.95, .15, .15]], face = (e, y) => { let i = 0; while (i < R.length - 2 && R[i + 1][0] < y) i++; const k = (y - R[i][0]) / (R[i + 1][0] - R[i][0]), w = mix(R[i][1], R[i + 1][1], k) + .04, d = mix(R[i][2], R[i + 1][2], k) + .04; return neck([Math.sin(e) * w, y, -.55 - Math.cos(e) * d]); };
        M.loft(R.map(([y, w, d]) => Array.from({ length: 12 }, (_, i) => { const e = i / 12 * TAU; return neck([Math.sin(e) * w, y, -.55 - Math.cos(e) * d]); })), 1, { hoops: [3], posts: 3 });
        for (const s of [-1, 1]) { M.line([[.14, 14.32], [.62, 14.2], [.78, 14.55], [.55, 14.85], [.2, 14.7]].map(([e, y]) => face(s * e, y)), 3, true); M.line([[.32, 14.45], [.5, 14.55], [.36, 14.66]].map(([e, y]) => face(s * e, y)), 3, true); }      // two green lights in the sockets
        M.line([face(-.13, 13.92), face(0, 14.2), face(.13, 13.92)], 1, true); M.line([-.7, -.35, 0, .35, .7].map(e => face(e, 13.42)), 1); for (const e of [-.6, -.4, -.2, 0, .2, .4, .6]) M.line([face(e, 13.24), face(e, 13.6)], 1);
        const lo = [2, 8, -3.3], hi = [-1.4, 11.4, -3.4], D = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], l = Math.hypot(...D), at = v => turn(lo.map((c, i) => c + D[i] / l * v));
        limb(M, [[...at(-6), .13], [...at(5), .13], [...at(l + 7.2), .11]], 10, { n: 5 });
        const Z = -3.45, out = [[-6.7, 17], [-4.4, 19.8], [-.6, 21.7], [3.8, 21.6], [7.8, 19]].map(([x, y]) => turn([x, y, Z])), inn = [[-6, 16.2], [-4, 18.1], [-.4, 19.7], [3.7, 20.2], [7.8, 19]].map(([x, y]) => turn([x, y, Z])); M.faces([...out, ...inn], [0, 1, 2, 3].flatMap(i => [i, i + 1, i + 6, i, i + 6, i + 5])); M.line(out, 5); M.line(inn, 5); M.line([out[0], inn[0]], 5); M.line(out.map((p, i) => p.map((c, n) => mix(c, inn[i][n], .7))), 5);
        for (const [s, h] of [[1, lo], [-1, hi]]) { const S = turn([s * 1.7, 12.1, 0], .35), E = turn([s * 3.5, s > 0 ? 9 : 10.2, -1.1], .7), H = turn(h), W = E.map((c, i) => mix(c, H[i], .72)); limb(M, [[...S, .85], [...E, .95], [...W, 1.15]], 0, { n: 8 }); limb(M, [[...E.map((c, i) => mix(c, H[i], .5)), .2], [...H, .16]], 1, { n: 5 });
            ball(M, H, .34, 1, 6); for (let i = 0; i < 4; i++) { const p = at((s > 0 ? 0 : l) + (i - 1.5) * .3), out = turn([0, 0, -.36]); M.line([[p[0] + out[0], p[1], p[2] + out[2]], [p[0] - .3 * s, p[1] + .12, p[2] - .12], [p[0] - .32 * s, p[1] + .05, p[2] + .2]], 1); } } });
})();
