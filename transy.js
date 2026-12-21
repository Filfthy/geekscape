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
