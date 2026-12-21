'use strict';
// Steampunk: gears half sunk in the grass, brass pipes, chimney stacks, clockwork trees, the clocktower, the observatory and its orrery,
// airships, the iron walker, the ornithopter and the kneeling clockwork giant.
// Models stand on y = 0 and face -z. Line colours: 0 the thing's own, 1 white, 4 yellow (brass glints, lit windows).
(() => {
    const TAU = Math.PI * 2, { stream, pose, make, placed, tube, stack } = BUILD;
    // A gear in the x-y plane, facing z, centred on the origin: toothed rim, inner ring, spokes and hub.
    const teethRing = (R, n, d, z) => { const out = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, p = TAU / n; for (const [f, r] of [[0, R], [.14, R + d], [.44, R + d], [.58, R]]) out.push([Math.cos(a + f * p) * (f ? r : R), Math.sin(a + f * p) * (f ? r : R), z]); } return out; };
    const plain = (r, m, z) => Array.from({ length: m }, (_, i) => { const a = i / m * TAU; return [Math.cos(a) * r, Math.sin(a) * r, z]; });
    const cog = (M, R, n, th = .8, { spokes = 5, ink = 0, hub = true } = {}) => {
        const d = R * .13, m = n * 4, hole = R * .74;
        M.loft([teethRing(R, n, d, -th / 2), teethRing(R, n, d, th / 2)], ink, { caps: [false, false], posts: 4 });
        M.loft([teethRing(R, n, 0, th / 2), plain(hole, m, th / 2)], ink, { caps: [false, false], posts: 999, hoops: [1] });
        M.loft([teethRing(R, n, 0, -th / 2), plain(hole, m, -th / 2)], ink, { caps: [false, false], posts: 999, hoops: [1] });
        if (spokes) { for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU + .3; tube(M, [[Math.cos(a) * R * .16, Math.sin(a) * R * .16, 0, R * .06], [Math.cos(a) * hole, Math.sin(a) * hole, 0, R * .06]], ink, 4, { posts: 2 }); } }
        if (hub) tube(M, [[0, 0, -th, R * .17], [0, 0, th, R * .17]], ink, 8, { posts: 2 });
    };
    // A little cog for a leaf: just the toothed rim and a cross.
    const leaf = (M, R, n, ink) => { M.loft([teethRing(R, n, R * .2, -.12), teethRing(R, n, R * .2, .12)], ink, { caps: [false, false], posts: 999, hoops: [0] }); M.line([[-R * .8, 0, 0], [R * .8, 0, 0]], ink); M.line([[0, -R * .8, 0], [0, R * .8, 0]], ink); };
    const sphere = (M, x, y, z, r, ink = 0, n = 8, rows = 5) => M.loft(Array.from({ length: rows + 1 }, (_, j) => { const f = -Math.PI / 2 + j / rows * Math.PI; return M.ring(x, y + Math.sin(f) * r, z, Math.max(.02, Math.cos(f) * r), n); }), ink, { posts: 2, hoops: true });
    const wheel = (M, x, y, z, r, ink = 0) => { M.line(M.ring(x, y, z, r, 10), ink, true); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; M.line([[x, y, z], [x + Math.cos(a) * r, y, z + Math.sin(a) * r]], ink); } };
    const gauge = (M, x, y, z, r, ink = 0) => { const face = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; }); M.faces(face, Array.from({ length: 10 }, (_, i) => [0, i + 1, i + 2]).flat()); M.line(face, ink, true);
        M.line([[x, y, z - .05], [x + r * .6, y + r * .45, z - .05]], 1); for (let i = 0; i < 5; i++) { const a = Math.PI * (.1 + i * .2); M.line([[x - Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, z - .04], [x - Math.cos(a) * r * .95, y + Math.sin(a) * r * .95, z - .04]], ink); } };
    const lit = (M, x, y, z, w, h, nx, nz) => { const ex = -nz * w / 2, ez = nx * w / 2, o = .07; M.line([[x - ex + nx * o, y, z - ez + nz * o], [x + ex + nx * o, y, z + ez + nz * o], [x + ex + nx * o, y + h, z + ez + nz * o], [x - ex + nx * o, y + h, z - ez + nz * o]], 4, true); };

    // ---------- Gears in the grass ----------
    [[5, 14, .45], [7, 18, .5], [3.6, 11, .4]].forEach(([R, n, up], k) => make('cogStand' + k, M => placed(M, { y: R * up, lean: (k - 1) * .12 }, () => cog(M, R, n, .9))));
    make('cogFlat', M => placed(M, { y: .4, tip: Math.PI / 2 - .25 }, () => cog(M, 4.5, 14, .8, { spokes: 6 })));

    // ---------- Pipes ----------
    const flange = (M, x, y, z, r, axis = 'x') => { const ring = (o) => Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return axis === 'x' ? [x + o, y + Math.cos(a) * r, z + Math.sin(a) * r] : [x + Math.cos(a) * r, y + o, z + Math.sin(a) * r]; }); M.loft([ring(-.2), ring(.2)], 0, { posts: 2 }); };
    make('pipeArch0', M => { tube(M, [[-15, -1.6, 0, .55], [-12.5, .9, 0, .55], [-6, 1.1, 0, .55], [-3.2, 3.6, 0, .55], [0, 5, 0, .55], [3.2, 3.6, 0, .55], [6, 1.1, 0, .55], [12.5, .9, 0, .55], [15, -1.6, 0, .55]], 0, 8, { posts: 2, hoops: [0, 2, 6, 8] });
        flange(M, -9, 1, 0, .8); flange(M, 9, 1, 0, .8); M.line([[0, 5.5, 0], [0, 6.6, 0]], 0); wheel(M, 0, 6.6, 0, 1.1, 4);
        M.line([[-6.5, 1.6, 0], [-6.5, 2.9, 0]], 0); gauge(M, -6.5, 3.7, -.1, .8, 4); });
    make('pipeArch1', M => { tube(M, [[-12, -1.6, 0, .45], [-10, .8, 0, .45], [-2, .8, 0, .45], [0, .8, 1.5, .45], [2, .8, 3, .45], [9, .8, 3, .45], [11, -1.6, 3, .45]], 0, 8, { posts: 2, hoops: [0, 2, 5, 6] });
        tube(M, [[-5, .8, 0, .3], [-5, 4.5, 0, .3]], 0, 6, { posts: 2 }); wheel(M, -5, 4.7, 0, .8, 4); flange(M, 5, .8, 3, .7); });
    // A pipe that comes up out of the ground into a short stack with a cap, where steam vents.
    make('pipeVent', M => { tube(M, [[-9, -1.6, 0, .5], [-7, .9, 0, .5], [-1.2, .9, 0, .5], [0, 1.6, 0, .5], [0, 7, 0, .5]], 0, 8, { posts: 2, hoops: [0, 2, 4] });
        stack(M, [[7, .8], [7.6, .8], [7.6, .5], [8.4, .5]], 0, 8, { posts: 2 }); flange(M, 0, 3.5, 0, .75, 'y'); gauge(M, -3.5, 2.6, -.1, .65, 4); M.line([[-3.5, 1.3, 0], [-3.5, 1.95, 0]], 0); });

    // ---------- Chimneys and boilers ----------
    make('chimney', M => { stack(M, [[-.5, 2.3], [0, 2.3], [1, 2.1], [18, 1.35], [18.6, 1.75], [19.4, 1.75], [19.7, 1.4]], 0, 8, { posts: 2, hoops: true });
        for (const y of [5, 9, 13]) M.line(M.ring(0, y, 0, 2.1 - y * .042, 8), 0, true); M.line([[-.9, 0, -2.25], [-.9, 2, -2.1], [.9, 2, -2.1], [.9, 0, -2.25]], 4); });
    make('boiler', M => { tube(M, [[-5.2, 3.4, 0, .2], [-5, 3.4, 0, 1.4], [-4.3, 3.4, 0, 2.1], [4.3, 3.4, 0, 2.1], [5, 3.4, 0, 1.4], [5.2, 3.4, 0, .2]], 0, 12, { posts: 3, hoops: true });
        for (const x of [-4.6, 4.6]) for (const z of [-1.2, 1.2]) M.box(x, 0, z, .5, 1.6, .5);
        stack(M, [[5, .55], [10, .55], [10.4, .85], [11, .85]], 0, 8, { posts: 2 }, ); placed(M, { x: 2.5 }, () => stack(M, [[5.2, .55], [10.5, .55], [10.9, .85], [11.5, .85]], 0, 8, { posts: 2 }));
        sphere(M, -1.5, 5.4, 0, .9); gauge(M, -2.6, 3.6, -2.2, .7, 4); wheel(M, .8, 6.2, 0, .9, 4); M.line([[.8, 5.4, 0], [.8, 6.2, 0]], 0);
        M.line([[-5.25, 2.6, -.7], [-5.25, 2.6, .7], [-5.25, 4, .7], [-5.25, 4, -.7]], 4, true); });

    // ---------- Clockwork trees: copper branches with little cogs for leaves ----------
    for (let k = 0; k < 2; k++) make('clockTree' + k, M => { const r = stream(4411 + k * 77);
        tube(M, [[0, -.3, 0, .55], [0, 2.5, 0, .42], [.2, 5, .1, .3]], 0, 6, { posts: 2 });
        for (let i = 0; i < 5 + k; i++) { const a = i / (5 + k) * TAU + r(), up = 3.5 + r() * 2.5, out = 2.2 + r() * 1.8, ex = Math.cos(a) * out, ez = Math.sin(a) * out, ey = up + 1.5 + r() * 2;
            tube(M, [[0, up - 1, 0, .2], [ex * .55, up + .6, ez * .55, .14], [ex, ey, ez, .1]], 0, 4, { posts: 4, hoops: [0] });
            placed(M, { x: ex, y: ey + .55, z: ez, yaw: r() * TAU, s: .55 + r() * .3 }, () => leaf(M, 1, 7, i % 2 ? 4 : 0)); }
        placed(M, { y: 6.6, yaw: r() * TAU, s: .8 }, () => leaf(M, 1, 8, 4)); });

    // ---------- Two meshing gears on a frame, turning: the big one once a loop, the small one twice ----------
    pose('cogPair', 16, (M, u) => { for (const x of [-6.5, 6.5]) { M.box(x, 0, 0, .7, 8, 1.6); } M.box(0, 7.6, 0, 13.7, .8, 1.6); M.box(0, 0, 0, 14, .6, 3);
        placed(M, { x: -2.4, y: 7, z: -1.3, tip: 0, lean: 0 }, () => placed(M, { yaw: 0 }, () => { const from = M.p.length; cog(M, 4, 16, .8); spinZ(M, from, u * TAU); }));
        placed(M, { x: 3.65, y: 5.2, z: -1.3 }, () => { const from = M.p.length; cog(M, 2, 8, .8, { spokes: 4 }); spinZ(M, from, -u * TAU * 2 + .2); });
        tube(M, [[-2.4, 7, -.3, .25], [-2.4, 7, .6, .25]], 0, 6); });
    function spinZ(M, from, a) { const c = Math.cos(a), s = Math.sin(a); for (let i = from; i < M.p.length; i += 3) { const x = M.p[i], y = M.p[i + 1]; M.p[i] = x * c - y * s; M.p[i + 1] = x * s + y * c; } }

    // ---------- The clocktower: its minute hand goes round once a loop ----------
    pose('clocktower', 144, (M, u) => {      // u runs once round twelve hours
        M.box(0, 0, 0, 8, 4, 8); M.box(0, 4, 0, 6, 20, 6); M.box(0, 24, 0, 7.4, 7, 7.4); M.box(0, 31, 0, 8.2, .8, 8.2);
        M.loft([M.ring(0, 31.8, 0, 5.6, 4, TAU / 8), M.ring(0, 39, 0, 2.2, 4, TAU / 8), M.ring(0, 44, 0, .05, 4, TAU / 8)], 0, { posts: 1 }); M.line([[0, 44, 0], [0, 46.5, 0]], 4); sphere(M, 0, 46.8, 0, .35, 4, 6, 3);
        for (let f = 0; f < 4; f++) { const nx = [0, 1, 0, -1][f], nz = [-1, 0, 1, 0][f], rx = -nz, rz = nx, c = [nx * 3.78, 27.5, nz * 3.78], P = (a, r) => [c[0] - rx * Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] - rz * Math.cos(a) * r];
            M.line(Array.from({ length: 16 }, (_, i) => P(i / 16 * TAU, 2.7)), 4, true); M.line(Array.from({ length: 16 }, (_, i) => P(i / 16 * TAU, 2.45)), 0, true);
            for (let i = 0; i < 12; i++) M.line([P(i / 12 * TAU, 2.05), P(i / 12 * TAU, 2.4)], i % 3 ? 0 : 4);
            const mm = Math.PI / 2 - u * 12 * TAU, hh = Math.PI / 2 - u * TAU; M.line([P(0, 0), P(mm, 2.15)], 1); M.line([P(0, 0), P(hh, 1.35)], 1);
            for (const y of [7, 12, 17]) lit(M, nx * 3.02 + rx * -.9, y, nz * 3.02 + rz * -.9, .7, 2, nx, nz); lit(M, nx * 3.02 + rx * .9, 12, nz * 3.02 + rz * .9, .7, 2, nx, nz); }
        M.line([[-1, 0, -4.05], [-1, 2.8, -4.05], [0, 3.5, -4.05], [1, 2.8, -4.05], [1, 0, -4.05]], 4); });

    // ---------- The observatory: a drum, a dome with its slit, a brass telescope ----------
    make('observatory', M => { stack(M, [[0, 7], [6, 7], [6.4, 7.4]], 0, 16, { posts: 2 });
        M.loft(Array.from({ length: 6 }, (_, j) => { const f = j / 5 * Math.PI / 2; return M.ring(0, 6.4 + Math.sin(f) * 6.6, 0, Math.max(.05, Math.cos(f) * 6.6), 16); }), 0, { posts: 2, hoops: true });
        for (const s of [-1, 1]) M.line(Array.from({ length: 7 }, (_, j) => { const f = j / 6 * Math.PI / 2 * .95, r = Math.cos(f) * 6.65, a = -Math.PI / 2 + s * .17 / Math.max(.3, Math.cos(f)); return [Math.cos(a) * r, 6.4 + Math.sin(f) * 6.65, Math.sin(a) * r]; }), 4);
        tube(M, [[0, 9, 1, .8], [0, 12.4, -4.4, .75], [0, 14.6, -7.6, .62]], 0, 8, { posts: 2 }); M.line(M.ring(0, 14.6, -7.6, .9, 8), 4, true);
        M.line([[-1.1, 0, -7.05], [-1.1, 3.2, -7.05], [1.1, 3.2, -7.05], [1.1, 0, -7.05]], 4); for (const a of [-.7, .7]) lit(M, Math.sin(a) * 7.05, 3, -Math.cos(a) * 7.05, .8, 1.4, Math.sin(a), -Math.cos(a)); });

    // ---------- The orrery: brass arms carrying the planets round, whole turns each loop ----------
    pose('orrery', 16, (M, u) => { stack(M, [[0, 2.2], [.6, 2.2], [.9, 1.4], [3.5, .5], [4, .8]], 0, 8, { posts: 2 }); sphere(M, 0, 6.2, 0, 1.3, 4, 10, 6); M.line([[0, 4, 0], [0, 4.9, 0]], 4);
        [[3, 3, .4, 4.6], [-2, 5.2, .62, 4.9], [1, 7.4, .5, 5.2]].forEach(([k, r, pr, y], i) => { const a = u * TAU * k + i * 2.1, x = Math.cos(a) * r, z = Math.sin(a) * r;
            M.line([[0, y, 0], [x, y, z], [x, y + .9, z]], 4); sphere(M, x, y + .9 + pr, z, pr, 0, 8, 4); M.line(M.ring(0, y - .02, 0, r, 24), 0, true);
            if (i === 2) M.line(M.ring(x, y + .9 + pr, z, pr * 1.9, 12), 4, true); }); });

    // ---------- The airship: a ribbed gasbag, fins, a gondola with lit windows, propellers turning ----------
    pose('airship', 8, (M, u) => { const L = 15.5, R = 4.6, Y = 9, ring = z => { const t = z / L, r = R * Math.sqrt(Math.max(.002, 1 - t * t)) * (t > 0 ? 1 - t * .18 : 1); return Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return [Math.cos(a) * r, Y + Math.sin(a) * r, z]; }); };
        M.loft([-15.4, -14, -11.5, -8, -4, 0, 4, 8, 11.5, 14, 15.4].map(ring), 0, { posts: 2, hoops: [1, 3, 5, 7, 9] });
        for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const r0 = R * .62, P = [[dx * r0, Y + dy * r0, 9], [dx * (r0 + 3.4), Y + dy * (r0 + 3.4), 13.6], [dx * (r0 + 3.2), Y + dy * (r0 + 3.2), 16], [dx * r0 * .4, Y + dy * r0 * .4, 15.3]]; M.faces(P, [0, 1, 2, 0, 2, 3]); M.line(P, 1, true); }
        for (const z of [-8, 0, 8]) M.line(ring(z), 1, true);      // white bands round the bag
        M.box(0, 1.6, -1, 2.6, 2, 8.4, 1);
        for (let i = 0; i < 5; i++) for (const s of [-1, 1]) M.line([[s * 1.33, 2.1, -4.3 + i * 1.6], [s * 1.33, 2.1, -3.5 + i * 1.6], [s * 1.33, 3.05, -3.5 + i * 1.6], [s * 1.33, 3.05, -4.3 + i * 1.6]], 4, true);
        for (const [x, z] of [[-1.3, -5], [1.3, -5], [-1.3, 3], [1.3, 3]]) M.line([[x, 3.6, z], [x * 1.6, Y - R * .93, z * 1.05]], 0);
        for (const s of [-1, 1]) { const hx = s * 2.4, hy = 2.6, hz = 3.6; M.line([[s * 1.3, hy, hz - 1], [hx, hy, hz]], 0); for (let b = 0; b < 3; b++) { const a = u * TAU + b / 3 * TAU; M.line([[hx, hy, hz + .1], [hx + Math.cos(a) * 1.5, hy + Math.sin(a) * 1.5, hz + .1]], 4); } } });

    // ---------- The walker: an iron spider on six legs, a boiler for a body, smoke stack and lit portholes ----------
    pose('walker', 16, (M, u) => { const Y = 8.5, body = z => { const t = z / 4.6, r = 2.8 * Math.sqrt(Math.max(.004, 1 - t * t)); return Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return [Math.cos(a) * r * 1.05, Y + Math.sin(a) * r * .85, z]; }); };
        M.loft([-4.6, -4, -2.6, -1, 1, 2.6, 4, 4.6].map(body), 0);
        stack(M, [[Y + 1.6, .45, .45, 0, 1.4], [Y + 5, .45, .45, 0, 1.4], [Y + 5.4, .75, .75, 0, 1.4], [Y + 6, .75, .75, 0, 1.4]], 0, 8, { posts: 2 });
        for (const [x, y] of [[-.9, .3], [.9, .3], [0, -.7]]) M.line(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return [x + Math.cos(a) * .42, Y + y + Math.sin(a) * .42, -4.25 + Math.abs(x) * .3]; }), 4, true);
        [[-1, -2.4, 0], [1, 0, 0], [-1, 2.4, 0], [1, -2.4, 1], [-1, 0, 1], [1, 2.4, 1]].forEach(([s, z0, g]) => { const ph = u * TAU + g * Math.PI, fz = z0 * 1.35 - 1.7 * Math.cos(ph), lift = Math.max(0, -Math.sin(ph)) * 1.6, hip = [s * 2.3, Y - .3, z0],
            foot = [s * 7.4, lift, fz], knee = [s * 5.6, Y + 3 + lift * .4, (z0 + fz) / 2]; tube(M, [[...hip, .32], [...knee, .26]], 0, 4, { posts: 2 }); tube(M, [[...knee, .24], [...foot, .14]], 0, 4, { posts: 2 }); sphere(M, ...knee, .42, 4, 8, 4); M.line([[foot[0] - .5, foot[1], foot[2]], [foot[0] + .5, foot[1], foot[2]]], 0); }); });

    // ---------- The ornithopter: a little brass boat with great flapping canvas wings; it flies where other lands have a dragon ----------
    pose('ornithopter', 16, (M, u) => { const hull = z => { const t = (z + 5.6) / 11.2, w = 1.25 * Math.sin(Math.PI * Math.min(1, t * 1.15)), h = .9 + .4 * Math.sin(Math.PI * t); return [[-w * .5, -h, z], [-w, -.2, z], [-w, .5, z], [w, .5, z], [w, -.2, z], [w * .5, -h, z]]; };
        M.loft([-5.6, -4.4, -2.5, 0, 2.5, 4.4, 5.6].map(hull), 0, { posts: 1, hoops: [1, 3, 5] });
        M.line([[-.6, .5, -2.4], [-.5, 1.3, -1.9], [.5, 1.3, -1.9], [.6, .5, -2.4]], 4, true);
        for (let b = 0; b < 4; b++) { const a = u * TAU * 2 + b / 4 * TAU; M.line([[0, 0, -5.7], [Math.cos(a) * 1.7, Math.sin(a) * 1.7, -5.8]], 4); }
        const tail = [[0, .2, 5], [-2.6, .3, 8.6], [0, .4, 8], [2.6, .3, 8.6]]; M.faces(tail, [0, 1, 2, 0, 2, 3]); M.line(tail, 0, true); M.line([[0, .2, 5], [0, .4, 8]], 4);
        const lift = .55 * Math.sin(u * TAU), curl = .3 * Math.sin(u * TAU - .9);
        for (const s of [-1, 1]) { const turn = (p, o, a) => { const dx = p[0] - o[0], dy = p[1] - o[1], c = Math.cos(a * s), n = Math.sin(a * s); return [o[0] + dx * c - dy * n, o[1] + dx * n + dy * c, p[2]]; };
            const S = [s * 1.1, .5, -1.4], raw = [[s * 5.5, .8, -2.4], [s * 10.5, .9, -1.6], [s * 13.6, .6, .2], [s * 12.2, .3, 2.6], [s * 8.6, .3, 3.4], [s * 4.6, .3, 2.6], [s * 1.2, .4, 1.6]];
            let P = raw.map(p => turn(p, S, lift)); P = P.map((p, i) => i >= 2 && i <= 4 ? turn(p, P[1], curl) : p);
            const pts = [S, ...P]; M.faces(pts, Array.from({ length: pts.length - 2 }, (_, i) => [0, i + 1, i + 2]).flat()); M.line(pts, 0, true);
            for (let i = 1; i < pts.length - 1; i++) M.line([S, pts[i]], i === 1 || i === 2 ? 4 : 0); } });

    // ---------- The kneeling clockwork giant: an open chest with its gears, lamp eyes, steam pipes at the shoulders ----------
    make('clockGiant', M => { const limb = (a, b, w) => { tube(M, [[...a, w], [...b, w * .85]], 0, 6, { posts: 2 }); }, joint = (p, r) => sphere(M, ...p, r, 4, 8, 4);
        const rHip = [1.9, 6.6, 1.2], rKnee = [2.1, 1.1, -.2], rFoot = [2.1, .7, 5.2], lHip = [-1.9, 6.6, 1.2], lKnee = [-2.1, 6.4, -4.6], lFoot = [-2.1, .5, -5];
        limb(rHip, rKnee, 1.1); limb(rKnee, rFoot, .95); limb(lHip, lKnee, 1.1); limb(lKnee, lFoot, .95); joint(rKnee, 1.15); joint(lKnee, 1.15);
        M.box(2.1, 0, 5.6, 1.8, 1.3, 2.4); M.box(-2.1, 0, -5.6, 2, 1.3, 3);
        M.box(0, 6, 1, 4.8, 2.4, 3.2);
        M.loft([[[-2.8, 8.2, -1.6], [2.8, 8.2, -1.6], [2.8, 8.2, 2.6], [-2.8, 8.2, 2.6]], [[-3.8, 15.4, -1.9], [3.8, 15.4, -1.9], [3.8, 15.4, 2.9], [-3.8, 15.4, 2.9]]], 0, { posts: true });
        placed(M, { x: -.4, y: 12, z: -2.05 }, () => cog(M, 2.1, 12, .4, { ink: 4 })); placed(M, { x: 2, y: 9.8, z: -1.95 }, () => cog(M, 1.1, 8, .4, { ink: 4, spokes: 3 }));
        M.line([[-3, 9, -1.9], [-3, 14.6, -2.2], [3, 14.6, -2.2], [3, 9, -1.9]], 0, true);
        stack(M, [[15.4, .9, .9, 0, .5], [16.4, .9, .9, 0, .5], [16.4, 1.7, 1.6, 0, .5], [19.6, 1.6, 1.5, 0, .5], [20.2, 1, 1, 0, .5]], 0, 8, { posts: 2 });
        for (const x of [-.65, .65]) M.line(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return [x + Math.cos(a) * .38, 18 + Math.sin(a) * .38, -1.2]; }), 4, true);
        for (const x of [-3.3, 3.3]) tube(M, [[x, 15.2, 1.6, .38], [x, 18.6, 1.8, .38]], 0, 6, { posts: 2 });
        const lSh = [-4.3, 14.6, .4], lEl = [-4.9, 10.4, -2.6], lHand = [-2.6, 7.6, -4.4], rSh = [4.3, 14.6, .4], rEl = [5.1, 10.2, .6], rHand = [5, 5.6, -.4];
        limb(lSh, lEl, .85); limb(lEl, lHand, .75); limb(rSh, rEl, .85); limb(rEl, rHand, .75); for (const p of [lSh, rSh]) joint(p, 1.2); for (const p of [lEl, rEl]) joint(p, .9); joint(lHand, .9); joint(rHand, .9); });

    // ---------- The mooring mast: a lattice tower with a platform at the top ----------
    make('mast', M => { const H = 30, c = (y, w) => [[-w, y, -w], [w, y, -w], [w, y, w], [-w, y, w]], w = y => 2.8 - y / H * 1.8;
        M.loft([c(0, w(0)), c(H, w(H))], 0, { caps: [false, false] }); for (let y = 0; y < H; y += 5) { const a = c(y, w(y)), b = c(y + 5, w(y + 5)); for (let i = 0; i < 4; i++) { M.line([a[i], b[(i + 1) % 4]], 0); M.line([a[(i + 1) % 4], b[i]], 0); } M.line(b, 0, true); }
        stack(M, [[H, 2.4], [H + .5, 2.4]], 0, 10, { posts: 2 }); M.line([[0, H + .5, 0], [0, H + 3.4, 0]], 4); sphere(M, 0, H + 3.6, 0, .35, 4, 6, 3); });

    // ---------- A big pressure gauge on a post, fed by a pipe: white face, brass bezel, red needle ----------
    const dial = (M, needle) => { tube(M, [[0, -.5, .3, .3], [0, 3.1, .3, .3], [0, 3.3, .1, .3]], 0, 6, { posts: 2 }); tube(M, [[0, 1.2, .3, .22], [0, 1.2, 2.6, .22], [0, -.6, 2.6, .22]], 0, 6, { posts: 2 }); wheel(M, 0, 1.75, 1.6, .55, 4); M.line([[0, 1.2, 1.6], [0, 1.75, 1.6]], 0);
        const C = [0, 4.7, 0], P = (a, r, z = -.32) => [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r, z]; M.loft([Array.from({ length: 16 }, (_, i) => P(i / 16 * TAU, 1.55, .25)), Array.from({ length: 16 }, (_, i) => P(i / 16 * TAU, 1.55, -.25))], 0, { posts: 4 });
        M.faces(Array.from({ length: 16 }, (_, i) => P(i / 16 * TAU, 1.5, -.27)), Array.from({ length: 14 }, (_, i) => [0, i + 1, i + 2]).flat()); M.line(Array.from({ length: 16 }, (_, i) => P(i / 16 * TAU, 1.3)), 1, true);
        for (let i = 0; i <= 10; i++) { const a = Math.PI * 1.25 - i / 10 * Math.PI * 1.5; M.line([P(a, 1.05), P(a, i % 5 ? 1.2 : 1.28)], i > 7 ? 2 : 1); }
        if (needle) M.line([P(0, 0, -.36), P(Math.PI * .55, 1.1, -.36)], 2); };
    make('bigGauge', M => dial(M, true)); make('bigGaugeBare', M => dial(M, false));

    // ---------- The penny-farthing: a great front wheel and a little one behind, a rider in a top hat pedalling ----------
    pose('pennyFarthing', 12, (M, u) => { const W = [0, 1.6, -.4], B = [0, .42, 1.75], a = u * TAU;
        M.line(Array.from({ length: 18 }, (_, i) => { const b = i / 18 * TAU; return [0, W[1] + Math.sin(b) * 1.6, W[2] + Math.cos(b) * 1.6]; }), 0, true);
        for (let i = 0; i < 8; i++) { const b = a + i / 8 * TAU; M.line([W, [0, W[1] + Math.sin(b) * 1.55, W[2] + Math.cos(b) * 1.55]], 0); }
        M.line(Array.from({ length: 10 }, (_, i) => { const b = i / 10 * TAU; return [0, B[1] + Math.sin(b) * .42, B[2] + Math.cos(b) * .42]; }), 0, true); for (let i = 0; i < 4; i++) { const b = a * 4 + i / 4 * TAU; M.line([B, [0, B[1] + Math.sin(b) * .4, B[2] + Math.cos(b) * .4]], 0); }
        M.line([B, [0, 1.4, 1.6], [0, 2.6, 1.1], [0, 3.35, .2], [0, 3.3, -.35], W], 4); M.line([[-.45, 3.55, -.45], [.45, 3.55, -.45]], 4); M.line([[0, 3.35, -.35], [0, 3.55, -.45]], 4);
        const hip = [0, 3.55, .2], sh = [0, 4.55, -.1]; M.line([hip, sh], 1); tube(M, [[0, 3.7, .1, .28], [0, 4.5, -.1, .32]], 1, 6, { posts: 2 }); sphere(M, 0, 4.85, -.15, .22, 1, 6, 3); M.box(0, 5.02, -.15, .3, .38, .3, 1); M.line([[-.25, 5.04, -.4], [.25, 5.04, -.4], [.25, 5.04, .1], [-.25, 5.04, .1]], 1, true);
        for (const s of [-1, 1]) { M.line([[s * .15, 4.5, -.1], [s * .3, 4.0, -.35], [s * .42, 3.58, -.45]], 1);
            const c = a + (s > 0 ? 0 : Math.PI), foot = [s * .3, W[1] + Math.sin(c) * .38, W[2] + Math.cos(c) * .38], h = [s * .14, hip[1], hip[2]], mid = [(h[0] + foot[0]) / 2, (h[1] + foot[1]) / 2, (h[2] + foot[2]) / 2 - .45];
            M.line([h, mid, foot], 1); M.line([[0, W[1], W[2]], foot], 4); } });

    // ---------- The steam hammer: a great beam on a pivot, its hammer head swinging up slowly and crashing down on the anvil ----------
    // The beam pivots at (0, 7, 2); a steam cylinder above its tail drives it. Strike angle -.28, top of the swing .5.
    pose('steamHammer', 16, (M, u) => { const a0 = -.28, a1 = .5, sm = t => t * t * (3 - 2 * t), th = u < .78 ? a0 + (a1 - a0) * sm(u / .78) : a1 - (a1 - a0) * ((u - .78) / .22) ** 2;
        for (const x of [-1.7, 1.7]) { M.line([[x, 0, -.6], [x, 7, 2], [x, 0, 4.6]], 0); M.line([[x, 0, -.6], [x, 0, 4.6]], 0); M.line([[x, 3.5, .7], [x, 3.5, 3.3]], 0); }
        tube(M, [[-2.2, 7, 2, .35], [2.2, 7, 2, .35]], 4, 8, { posts: 2 });
        placed(M, { y: 7, z: 2, tip: th }, () => { M.box(0, -.45, -4, .9, .9, 17.2); M.box(0, -1.35, -10.2, 2.6, 2.7, 3, 2); M.line([[-1.31, -.6, -11.7], [1.31, -.6, -11.7]], 4); M.line([[0, 0, 4.4], [0, .9, 4.4]], 0); });
        for (const x of [-1.4, 1.4]) M.line([[x, 0, 7.4], [x, 15.4, 6.2]], 0); stack(M, [[10.8, 1.1, 1.1, 0, 6.2], [14, 1.1, 1.1, 0, 6.2], [14.4, 1.4, 1.4, 0, 6.2], [14.9, 1.4, 1.4, 0, 6.2]], 2, 10, { posts: 2 });
        for (const y of [11.8, 13]) M.line(M.ring(0, y, 6.2, 1.12, 10), 4, true); tube(M, [[0, 14.9, 6.2, .25], [0, 16.6, 6.2, .25], [0, 16.6, 7.6, .25]], 0, 6, { posts: 2 });
        const tail = [0, 7 + Math.sin(-th) * 4.4 + .9 * Math.cos(th), 2 + Math.cos(th) * 4.4]; M.line([[0, 10.8, 6.2], tail], 1); M.line([[.15, 10.8, 6.2], [tail[0] + .15, tail[1], tail[2]]], 1);
        M.box(0, 0, -7.6, 4.2, 1.6, 3.6); M.box(0, 1.6, -7.6, 2.8, 1.45, 2.4, 4); });

    // ---------- The mill: a long brick block under a pitched roof, rows of lit windows, and its chimney rising from a boiler house at one end ----------
    const wheelXY = (cx, cy, z, R, n = 16) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z]; });
    // an earth bank under a building: its top the building's footprint, sloping out as it goes down, drawn in green like the land, so a building on a slope stands on built-up ground
    const bank = (M, x, z, w, d) => M.box(x, -3, z, w + .3, 3, d + .3);      // a footing just into the ground; the ground itself is levelled under the building
    make('mill', M => { bank(M, 4, 0, 39, 12.8, 16); M.box(0, 0, 0, 30, 9, 12); for (const x of [-15, 15]) M.faces([[x, 9, -6], [x, 13.5, 0], [x, 9, 6]], [0, 1, 2]); M.faces([[-15, 9, -6], [15, 9, -6], [15, 13.5, 0], [-15, 13.5, 0]], [0, 1, 2, 0, 2, 3]); M.faces([[-15, 9, 6], [15, 9, 6], [15, 13.5, 0], [-15, 13.5, 0]], [0, 1, 2, 0, 2, 3]); M.line([[-15, 9, -6], [-15, 13.5, 0], [-15, 9, 6]], 0); M.line([[15, 9, -6], [15, 13.5, 0], [15, 9, 6]], 0); M.line([[-15, 13.5, 0], [15, 13.5, 0]], 0);
        for (const z of [-6.02, 6.02]) for (let i = 0; i < 8; i++) for (const y of [2, 5.4]) { const x = -12.6 + i * 3.6; M.line([[x - .7, y, z], [x + .7, y, z], [x + .7, y + 2, z], [x - .7, y + 2, z]], 4, true); }
        M.box(19, 0, 0, 8, 6, 9); M.faces([[15, 6, -4.5], [23, 6, -4.5], [23, 6, 4.5], [15, 6, 4.5]], [0, 1, 2, 0, 2, 3]); placed(M, { x: 20.5 }, () => stack(M, [[6, 1.7], [7, 1.7], [25, 1.15], [25.6, 1.5], [26.3, 1.5]], 0, 8, { posts: 2, hoops: true })); for (const y of [11, 16, 21]) M.line(M.ring(20.5, y, 0, 1.7 - (y - 7) * .03, 8), 0, true); });
    // ---------- The beam engine: a tall engine house, the great beam nodding on its wall, the pump rod going down one end and the flywheel turning at the other ----------
    pose('beamEngine', 16, (M, u) => { const a = Math.sin(u * TAU) * .22, piv = [0, 14, 0], end = sd => [piv[0] + sd * 9 * Math.cos(a), piv[1] + sd * 9 * Math.sin(a), 0];
        bank(M, 1.5, 0, 18, 8.8, 16); M.box(-1, 0, 0, 7, 13, 8); M.faces([[-4.5, 13, -4], [2.5, 13, -4], [2.5, 13, 4], [-4.5, 13, 4]], [0, 1, 2, 0, 2, 3]); for (const x of [-3, 1]) M.line([[x - .6, 3, -4.02], [x - .6, 8, -4.02], [x, 9, -4.02], [x + .6, 8, -4.02], [x + .6, 3, -4.02]], 4);
        const L = end(-1), R = end(1); for (const dz of [-.5, .5]) M.line([[L[0], L[1] + .4, dz], [piv[0], piv[1] + .9, dz], [R[0], R[1] + .4, dz], [R[0], R[1] - .4, dz], [piv[0], piv[1] - .2, dz], [L[0], L[1] - .4, dz]], 0, true); M.line([[0, 13, -.6], [0, 14.4, 0], [0, 13, .6]], 0);
        M.line([L, [L[0], 0, 0]], 0); M.box(L[0], 0, 0, 1.6, 2, 1.6);
        const fc = [10.5, 5.5, 1.4], th = u * TAU, pin = [fc[0] + Math.cos(th) * 2.2, fc[1] + Math.sin(th) * 2.2, 1.4]; M.loft([wheelXY(fc[0], fc[1], .9, 4.6, 18), wheelXY(fc[0], fc[1], 1.9, 4.6, 18)], 0, { caps: [false, false], hoops: false, posts: false }); for (const z of [.9, 1.9]) M.loft([wheelXY(fc[0], fc[1], z, 4.6, 18), wheelXY(fc[0], fc[1], z, .3, 18)], 0, { caps: [false, false], hoops: false, posts: false }); for (const z of [.86, 1.94]) { M.line(wheelXY(fc[0], fc[1], z, 4.6, 18), 0, true); M.line(wheelXY(fc[0], fc[1], z, 4, 18), 0, true); for (let i = 0; i < 6; i++) { const b = th + i / 6 * TAU; M.line([[fc[0], fc[1], z], [fc[0] + Math.cos(b) * 4, fc[1] + Math.sin(b) * 4, z]], 0); } }
        M.line([R, pin], 4); for (const x of [7.5, 13.5]) M.line([[x, 0, .4], [fc[0], fc[1], .4], [x, 0, 2.4]], 0); });
    // ---------- The waterwheel: a great spoked wheel turned by water pouring onto it from a trough, beside its mill house ----------
    pose('waterwheel', 24, (M, u) => { const R = 7.5, cy = 8, th = -u * TAU / 4; const ring = (r, z) => Array.from({ length: 24 }, (_, i) => { const a = th + i / 24 * TAU; return [Math.cos(a) * r, cy + Math.sin(a) * r, z]; });
        M.loft([ring(R, -1.3), ring(R, 1.3)], 0, { caps: [false, false], hoops: false, posts: false }); M.loft([ring(R - 1.2, -1.3), ring(R - 1.2, 1.3)], 0, { caps: [false, false], hoops: false, posts: false }); for (const z of [-1.3, 1.3]) M.loft([ring(R, z), ring(.7, z)], 0, { caps: [false, false], hoops: false, posts: false });
        for (let i = 0; i < 12; i++) { const b = th + i / 12 * TAU, o = [Math.cos(b) * R, cy + Math.sin(b) * R], n = [Math.cos(b) * (R - 1.2), cy + Math.sin(b) * (R - 1.2)]; M.faces([[o[0], o[1], -1.3], [o[0], o[1], 1.3], [n[0], n[1], 1.3], [n[0], n[1], -1.3]], [0, 1, 2, 0, 2, 3]); }
        tube(M, [[0, cy, -2.2, .7], [0, cy, 2.2, .7]], 0, 8, { posts: 2 }); for (const z of [-1.36, 1.36]) { M.line(wheelXY(0, cy, z, R, 24), 0, true); M.line(wheelXY(0, cy, z, R - 1.2, 24), 0, true); for (let i = 0; i < 8; i++) { const b = th + i / 8 * TAU; M.line([[0, cy, z], [Math.cos(b) * (R - 1.2), cy + Math.sin(b) * (R - 1.2), z]], 0); } }
        for (let i = 0; i < 12; i++) { const b = th + i / 12 * TAU; M.line([[Math.cos(b) * R, cy + Math.sin(b) * R, -1.3], [Math.cos(b) * R, cy + Math.sin(b) * R, 1.3], [Math.cos(b) * (R - 1.2), cy + Math.sin(b) * (R - 1.2), 1.3]], 0); }
        M.line([[0, cy, -2.2], [0, cy, 2.2]], 0); for (const z of [-2, 2]) M.line([[-2.5, 0, z], [0, cy, z], [2.5, 0, z]], 0);
        M.box(-8, cy + R + .2, 0, 13, 1.1, 2.6); M.box(-8, cy + R + .2, -1.25, 13, 1.8, .1); M.box(-8, cy + R + .2, 1.25, 13, 1.8, .1); for (const x of [-13, -7.5]) M.box(x, 0, 0, .8, cy + R + .2, .8);
        for (let k = 0; k < 4; k++) { const z = -.9 + k * .6, w = Math.sin(u * TAU * 2 + k * 1.7) * .15; M.line([[-1.5, cy + R + 1, z], [-.7 + w, cy + R - .2, z], [-.2 - w, cy + R - 1.6, z], [.4 + w, cy + R - 3.2, z]], 5); }
        bank(M, 1, 0, 32, 10, 16); M.box(12, 0, 0, 10, 8, 9); M.faces([[7, 8, -4.5], [12, 11.5, -4.5], [12, 11.5, 4.5], [7, 8, 4.5]], [0, 1, 2, 0, 2, 3]); M.faces([[17, 8, -4.5], [12, 11.5, -4.5], [12, 11.5, 4.5], [17, 8, 4.5]], [0, 1, 2, 0, 2, 3]); for (const z of [-4.5, 4.5]) { M.faces([[7, 8, z], [17, 8, z], [12, 11.5, z]], [0, 1, 2]); M.line([[7, 8, z], [12, 11.5, z], [17, 8, z]], 0); } M.line([[12, 11.5, -4.5], [12, 11.5, 4.5]], 0); for (const x of [7, 17]) M.line([[x, 8, -4.5], [x, 8, 4.5]], 0); for (const x of [10, 14]) M.line([[x - .6, 3, -4.52], [x + .6, 3, -4.52], [x + .6, 5, -4.52], [x - .6, 5, -4.52]], 4, true); M.line([[-16, .3, 0], [16, .3, 0]], 5); });
    // ---------- The gasometer: an iron frame of columns and rings, and inside it the great drum, rising and sinking as the gas comes and goes ----------
    pose('gasometer', 16, (M, u) => { const R = 9, H = 20, h = 7 + 11 * (.5 - .5 * Math.cos(u * TAU)), N = 10; for (let i = 0; i < N; i++) { const a = i / N * TAU; M.line([[Math.cos(a) * R, 0, Math.sin(a) * R], [Math.cos(a) * R, H, Math.sin(a) * R]], 0); }
        for (const y of [7, 13.5, 20]) M.line(M.ring(0, y, 0, R, N), 0, true); for (let i = 0; i < N; i++) for (const [y0, y1] of [[0, 7], [7, 13.5], [13.5, 20]]) { const a = i / N * TAU, b = (i + 1) / N * TAU; M.line([[Math.cos(a) * R, y0, Math.sin(a) * R], [Math.cos(b) * R, y1, Math.sin(b) * R]], 0); }
        stack(M, [[-2, R + .9], [0, R + .9]], 0, N); const ring = y => M.ring(0, y, 0, R - .6, 20); M.loft([ring(0), ring(h * .5), ring(h)], 8); M.loft([ring(h), M.ring(0, h + 1.1, 0, R * .6, 20), M.ring(0, h + 1.4, 0, .3, 20)], 8); });
    // ---------- A cast-iron lamp post ----------
    make('lampPost', M => { stack(M, [[0, .35], [.6, .35], [.8, .18], [6, .14], [6.2, .22]], 0, 6, { posts: 2 }); M.line([[0, 5.6, 0], [.9, 6.1, 0]], 0); M.box(0, 6.2, 0, .7, .9, .7, 4); M.line([[-.4, 7.1, -.4], [0, 7.6, 0], [.4, 7.1, .4]], 0); });

    // ---------- The great engine: a monumental machine of big upright gears, all meshing, in two layers inside a tall iron frame, a crank driving a piston at the top ----------
    // Each gear turns exactly one tooth over the cycle (it is driven from the first, which turns one tooth too), so the loop is seamless; teeth interleave where gears meet.
    pose('diffEngine', 32, (M, u) => { const D = .6, Z = .35;
        const tooth = (cx, cy, z, R, n, rot) => { const out = []; for (let t = 0; t < n; t++) { const a = rot + t / n * TAU, w = TAU / n; for (const [f, r] of [[0, R], [.12, R + D], [.45, R + D], [.57, R]]) out.push([cx + Math.cos(a + f * w) * r, cy + Math.sin(a + f * w) * r, z]); } return out; };
        const circ = (cx, cy, z, r, k, rot = 0) => Array.from({ length: k }, (_, i) => { const a = rot + i / k * TAU; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; });
        const G = [], add = (par, deg, R, z, ink, x, y, k = 12) => { const n = Math.max(6, Math.round(R * 5.2)); let cx = x, cy = y, rot; const K = par === null ? k : G[par].k;
            if (par === null) rot = u * TAU * k / n; else { const P = G[par], f = deg * Math.PI / 180, d = P.R + R + D; cx = P.x + Math.cos(f) * d; cy = P.y + Math.sin(f) * d; const wP = TAU / P.n, wC = TAU / n; rot = f + Math.PI - .785 * wC - (P.rot + .285 * wP - f) * (P.n / n); }
            G.push({ x: cx, y: cy, z, R, n, rot, ink, k: K }); };
        // front layer
        add(null, 0, 5.4, -2.6, 0, 0, 12.5); add(0, 28, 3, -2.6, 8); add(1, -35, 2, -2.6, 0); add(0, 152, 3.6, -2.6, 8); add(3, 228, 2.2, -2.6, 0); add(1, 96, 1.8, -2.6, 0); add(3, 96, 2.3, -2.6, 0); add(0, 262, 2.4, -2.6, 0);
        // back layer, its own train
        add(null, 0, 6, 2.6, 8, -4.5, 15); add(8, -8, 3.2, 2.6, 0); add(9, -62, 2.4, 2.6, 8); add(8, 205, 2.8, 2.6, 0); add(9, 70, 2, 2.6, 8);
        // small fast wheels on the front of each tower, whirring away
        for (const sx of [-1, 1]) { const b = G.length; add(null, 0, 1.4, -4.4, 4, sx * 14.5, 19, 14); add(b, sx > 0 ? -100 : -80, .95, -4.4, 8); add(b + 1, sx > 0 ? -60 : -120, 1.2, -4.4, 4); add(b + 2, -90, .8, -4.4, 8); add(b, 90, .9, -4.4, 8); }
        for (const g of G) { const f = tooth(g.x, g.y, g.z - Z, g.R, g.n, g.rot), b = tooth(g.x, g.y, g.z + Z, g.R, g.n, g.rot); M.loft([f, b], g.ink, { caps: [false, false], posts: false });
            M.loft([circ(g.x, g.y, g.z - Z + .12, g.R - .12, 20), circ(g.x, g.y, g.z + Z - .12, g.R - .12, 20)], g.ink, { hoops: false, posts: false });      // the solid disc sits just inside the tooth outline, so the two never fight
            const gcd = (a, b) => b ? gcd(b, a % b) : a, c = gcd(g.n, g.k); let k = 0; for (let d = 1; d <= c; d++) if (c % d === 0 && g.n % d === 0) { const sp = g.n / d; if (sp >= 3 && sp <= 8 && (!k || Math.abs(sp - 5) < Math.abs(k - 5))) k = sp; }      // spokes the gear brings back to the same places each loop
            for (const z of [g.z - Z - .1, g.z + Z + .1]) { M.line(circ(g.x, g.y, z, g.R * .62, g.n, g.rot), g.ink, true); M.line(circ(g.x, g.y, z, g.R * .16, g.n, g.rot), g.ink, true); for (let i = 0; i < k; i++) { const a = g.rot + i / k * TAU; M.line([[g.x + Math.cos(a) * g.R * .16, g.y + Math.sin(a) * g.R * .16, z], [g.x + Math.cos(a) * g.R * .62, g.y + Math.sin(a) * g.R * .62, z]], g.ink); } }
            M.line([[g.x, g.y, g.z - 1.1], [g.x, g.y, g.z + 1.1]], 4); }
        // the frame: a plinth, two towers, a top beam, cross braces behind
        M.box(0, 0, 0, 34, 1.6, 11); M.box(0, 1.6, 0, 31, .8, 9.5); // the ironwork, in red iron: two splayed lattice legs carrying a great arched truss, cresting and a finial along the arch, a frieze of roundels along the plinth
        const IR = 2, mix = (a, b, t) => a + (b - a) * t, leg = sx => { const at = (t, cx, cz) => { const y = 2.4 + t * 18, hx = mix(2.6, 1.2, t), hz = mix(4.2, 2.4, t), x = sx * mix(16.5, 13.5, t); return [x + cx * hx, y, cz * hz]; }, N = 7;
            for (const [cx, cz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) M.line(Array.from({ length: N + 1 }, (_, k) => at(k / N, cx, cz)), IR);
            for (let k = 0; k <= N; k++) { const t = k / N; M.line([at(t, -1, -1), at(t, 1, -1), at(t, 1, 1), at(t, -1, 1)], IR, true); if (k < N) { const t2 = (k + 1) / N, o = k % 2; for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) M.line(o ? [at(t, ...a), at(t2, ...b)] : [at(t, ...b), at(t2, ...a)], IR); } } };
        leg(-1); leg(1);
        const AX = 13.5, AY = 20.4, RISE = .85, arcP = (t, r) => { const a = Math.PI - t * Math.PI; return [Math.cos(a) * (AX + r), AY + Math.sin(a) * (AX + r) * RISE]; }, K = 22;
        for (const z of [-2.4, 2.4]) { M.line(Array.from({ length: K + 1 }, (_, k) => [...arcP(k / K, 1.2), z]), IR); M.line(Array.from({ length: K + 1 }, (_, k) => [...arcP(k / K, -1.2), z]), IR); for (let k = 0; k < K; k++) M.line([[...arcP(k / K, k % 2 ? 1.2 : -1.2), z], [...arcP((k + 1) / K, k % 2 ? -1.2 : 1.2), z]], IR); }
        for (let k = 0; k <= K; k += 2) for (const r of [1.2, -1.2]) M.line([[...arcP(k / K, r), -2.4], [...arcP(k / K, r), 2.4]], IR);
        for (let k = 1; k < K; k += 2) { const [x, y] = arcP(k / K, 1.2), [x2, y2] = arcP(k / K, 2.6); M.line([[x, y, -2.4], [x2, y2, -2.4]], 4); M.line(Array.from({ length: 6 }, (_, q) => { const a = q / 6 * TAU; return [x2 + Math.cos(a) * .35, y2 + Math.sin(a) * .35, -2.4]; }), 4, true); }
        { const [x, y] = arcP(.5, 1.2); M.line([[x, y, -2.4], [x, y + 4, -2.4]], 4); M.line([[x - 1.2, y + 1.6, -2.4], [x, y + 2.6, -2.4], [x + 1.2, y + 1.6, -2.4]], 4); sphere(M, x, y + 4.4, -2.4, .5, 4, 8, 4); }
        for (let i = 0; i < 15; i++) { const x = -15.4 + i * 2.2; M.line(Array.from({ length: 10 }, (_, q) => { const a = q / 10 * TAU; return [x + Math.cos(a) * .55, .8 + Math.sin(a) * .55, -5.53]; }), 4, true); M.line([[x - .55, .8, -5.53], [x + .55, .8, -5.53]], 4); }
        M.line([[-17, 1.6, -5.53], [17, 1.6, -5.53]], 4); M.line([[-17, .1, -5.53], [17, .1, -5.53]], 4);
        // a crank on the big front gear drives a piston up and down in a cylinder hung from the top beam
        const g0 = G[0], pa = g0.rot * g0.n / 1, pin = [g0.x + Math.cos(u * TAU) * 3, g0.y + Math.sin(u * TAU) * 3, -3.4], top = [g0.x, pin[1] + 7.2, -3.4];
        M.line([pin, top], 4); M.box(g0.x, top[1] - .2, -3.4, 1.4, 1.2, 1.4, 4); M.line([[g0.x, top[1] + 1, -3.4], [g0.x, 23, -3.4]], 4); stack(M, [[19.8, 1.2, 1.2, g0.x, -3.4], [23, 1.2, 1.2, g0.x, -3.4]], 0, 10, { posts: 2 }); M.line([[g0.x - .8, 23, -3.4], [g0.x - .8, 30.8, -2.4]], 2); M.line([[g0.x + .8, 23, -3.4], [g0.x + .8, 30.8, -2.4]], 2); });

    // ---------- Victorian town: a building block with a pitched roof (ridge along x), windows on the front (-z), and a stone foundation going down so it never floats ----------
    const block = (M, x, w, d, h, roof, { foot = 8, wins = 0, rows = 2, door = false, chim = 0, ink = 0, y0 = 0, wy = 1.4 } = {}) => { bank(M, x, 0, w, d, foot * 2); M.box(x, y0, 0, w, h, d, ink); const t = y0 + h, a = x - w / 2, b = x + w / 2;
        M.faces([[a, t, -d / 2], [b, t, -d / 2], [b, t + roof, 0], [a, t + roof, 0]], [0, 1, 2, 0, 2, 3]); M.faces([[a, t, d / 2], [b, t, d / 2], [b, t + roof, 0], [a, t + roof, 0]], [0, 1, 2, 0, 2, 3]); for (const e of [a, b]) { M.faces([[e, t, -d / 2], [e, t + roof, 0], [e, t, d / 2]], [0, 1, 2]); M.line([[e, t, -d / 2], [e, t + roof, 0], [e, t, d / 2]], ink); } M.line([[a, t + roof, 0], [b, t + roof, 0]], ink);
        for (let r = 0; r < rows; r++) for (let i = 0; i < wins; i++) { const wx = a + (i + .5) * w / wins, wy2 = y0 + wy + r * (h - wy - .2) / rows; if (door && r === 0 && i === Math.floor(wins / 2)) { M.line([[wx - .6, y0, -d / 2 - .03], [wx - .6, y0 + 2.4, -d / 2 - .03], [wx + .6, y0 + 2.4, -d / 2 - .03], [wx + .6, y0, -d / 2 - .03]], 4); continue; } M.line([[wx - .45, wy2, -d / 2 - .03], [wx + .45, wy2, -d / 2 - .03], [wx + .45, wy2 + 1.5, -d / 2 - .03], [wx, wy2 + 1.85, -d / 2 - .03], [wx - .45, wy2 + 1.5, -d / 2 - .03]], 4, true); }
        for (let c = 0; c < chim; c++) { const cx = a + (c + .5) * w / chim; M.box(cx, t + roof * .4, d * .12, 1.1, roof * .6 + 1.6, .9, 2); for (const o of [-.25, .25]) M.line([[cx + o, t + roof + 1.6, d * .12], [cx + o, t + roof + 2.2, d * .12]], 2); } };
    // the town hall: a long two-storey front with a pillared porch and a pediment over it, a balustrade along the roof
    make('townHall', M => { block(M, 0, 28, 11, 10, 3.5, { wins: 9, rows: 2, chim: 2 }); M.box(0, 0, -7.2, 10, .6, 3.4); for (let i = 0; i < 6; i++) { const x = -4.5 + i * 1.8; tube(M, [[x, .6, -8.4, .32], [x, 7.6, -8.4, .32]], 1, 6, { posts: 2 }); }
        M.box(0, 7.6, -7.2, 10.4, .8, 3.2, 1); M.faces([[-5.2, 8.4, -8.8], [5.2, 8.4, -8.8], [0, 10.6, -8.8]], [0, 1, 2]); M.line([[-5.2, 8.4, -8.8], [0, 10.6, -8.8], [5.2, 8.4, -8.8]], 1); M.line([[-1.2, 0, -5.53], [-1.2, 3.2, -5.53], [0, 3.9, -5.53], [1.2, 3.2, -5.53], [1.2, 0, -5.53]], 4);
        for (let i = 0; i <= 14; i++) M.line([[-14 + i * 2, 10, -5.6], [-14 + i * 2, 11, -5.6]], 1); M.line([[-14, 11, -5.6], [14, 11, -5.6]], 1); });
    // a row of shops: big lit shop windows below, striped awnings, two floors of rooms above, chimneys on the roof
    make('shopRow', M => { const n = 4, w = 6; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w; block(M, x, w - .05, 8, 8.5 + (i % 2) * .8, 2.6, { wins: 2, rows: 2, chim: 1, wy: 4.4 });
            M.line([[x - 2.4, .6, -4.04], [x + 1.2, .6, -4.04], [x + 1.2, 3.2, -4.04], [x - 2.4, 3.2, -4.04]], 4, true); M.line([[x + 1.6, 0, -4.04], [x + 1.6, 2.8, -4.04], [x + 2.6, 2.8, -4.04], [x + 2.6, 0, -4.04]], 4);
            const aw = [[x - 2.8, 3.8, -4], [x + 2.8, 3.8, -4], [x + 2.8, 3.2, -5.6], [x - 2.8, 3.2, -5.6]]; M.faces(aw, [0, 1, 2, 0, 2, 3]); M.line(aw, i % 2 ? 2 : 5, true); for (let k = 1; k < 6; k++) M.line([[x - 2.8 + k * .93, 3.8, -4], [x - 2.8 + k * .93, 3.2, -5.6]], i % 2 ? 2 : 5); } });
    // a terrace of brick houses: front doors, bay windows below, sash windows above, a chimney stack between each pair
    make('terrace', M => { const n = 5, w = 4.6; block(M, 0, n * w, 7.5, 7, 2.4, { wins: n * 2, rows: 1, chim: 3, wy: 3.8 }); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w; M.line([[x - 1.6, 0, -3.78], [x - 1.6, 2.2, -3.78], [x - .6, 2.2, -3.78], [x - .6, 0, -3.78]], 4); M.box(x + .9, 0, -4.2, 2, 2.4, .9); M.line([[x + .2, .7, -4.68], [x + 1.6, .7, -4.68], [x + 1.6, 2, -4.68], [x + .2, 2, -4.68]], 4, true); } });

    // ---------- The station: a Victorian terminus raised on brick arches to meet the viaduct. A glazed barrel vault on iron ribs over the platforms, a fan-glazed screen over the open end (-z, where the line leaves),
    // and at the far end a brick frontage with a tall arched window, turrets and a clock tower. The track runs along the middle, x = 0, at y = 0. ----------
    pose('railStation', 144, (M, u) => { const z0 = -22, z1 = 14, W = 10, SY = 6.5, arc = (z, r, k = 14) => Array.from({ length: k + 1 }, (_, i) => { const a = i / k * Math.PI; return [Math.cos(a) * r, SY + Math.sin(a) * r, z]; });
        // undercroft: brick arches down to the ground
        M.box(0, -14, (z0 + z1) / 2 + 2, 2 * W + 1, 14, z1 - z0 + 12); for (const x of [-W - .52, W + .52]) for (let z = z0 + 1; z < z1 + 6; z += 4.5) { const pts = [[x, -14, z], [x, -6, z]]; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI; pts.push([x, -6 + Math.sin(a) * 1.6, z + 1.6 - Math.cos(a) * 1.6]); } pts.push([x, -14, z + 3.2]); M.line(pts, 4); }
        // platforms and track
        M.box(-5.5, 0, (z0 + z1) / 2, 6.5, .7, z1 - z0 - 1); M.box(5.5, 0, (z0 + z1) / 2, 6.5, .7, z1 - z0 - 1); for (const x of [-.8, .8]) M.line([[x, .05, z0 - 2], [x, .05, z1]], 1);
        // columns along the platform edges and the iron ribs of the vault, glazing bars between
        for (let z = z0; z <= z1; z += 4) { for (const x of [-W, W]) tube(M, [[x, 0, z, .28], [x, SY, z, .22]], 0, 6, { posts: 2 }); M.line(arc(z, W), 0); M.line(arc(z, W - .7), 0); }
        for (let i = 1; i < 14; i++) { const a = i / 14 * Math.PI; M.line([[Math.cos(a) * W, SY + Math.sin(a) * W, z0], [Math.cos(a) * W, SY + Math.sin(a) * W, z1]], i % 2 ? 5 : 0); }
        M.line([[-W, SY, z0], [-W, SY, z1]], 0); M.line([[W, SY, z0], [W, SY, z1]], 0);
        // the end screen over the open end: a fan of glazing bars above the opening
        { const z = z0 - .1, hub = [0, SY + 1.5, z]; M.line([[-W, SY, z], [W, SY, z]], 0); for (let i = 1; i < 12; i++) { const a = i / 12 * Math.PI; M.line([hub, [Math.cos(a) * W, SY + Math.sin(a) * W, z]], 5); } M.line(arc(z, 3.2, 10).map(q => [q[0], q[1] - 1.5 + 1.5, q[2]]), 5); }
        // a gentle crest of a lantern along the top
        M.line([[0, SY + W + .8, z0 + 2], [0, SY + W + .8, z1 - 2]], 0); for (let z = z0 + 2; z <= z1 - 2; z += 4) M.line([[-.9, SY + W - .05, z], [0, SY + W + .8, z], [.9, SY + W - .05, z]], 0);
        // the frontage: brick, with a great arched window, two turrets and a clock tower
        const fz = z1 + 4; M.box(0, -14, fz, 2 * W + 8, 14 + 12, 7); M.faces([[-W - 4, 12, fz + 3.5], [W + 4, 12, fz + 3.5], [0, 16.5, fz + 3.5]], [0, 1, 2]); M.line([[-W - 4, 12, fz + 3.5], [0, 16.5, fz + 3.5], [W + 4, 12, fz + 3.5]], 0);
        { const pts = [[-3.5, 1.5, fz + 3.55], [-3.5, 7, fz + 3.55]]; for (let i = 0; i <= 10; i++) { const a = Math.PI - i / 10 * Math.PI; pts.push([Math.cos(a) * 3.5, 7 + Math.sin(a) * 3.5, fz + 3.55]); } pts.push([3.5, 1.5, fz + 3.55]); M.line(pts, 4); M.line([[0, 1.5, fz + 3.55], [0, 10.5, fz + 3.55]], 4); M.line([[-3.5, 6, fz + 3.55], [3.5, 6, fz + 3.55]], 4); }
        for (const x of [-W - 2.6, W + 2.6]) { M.box(x, 12, fz, 2.8, 5, 2.8); M.faces([[x - 1.4, 17, fz - 1.4], [x + 1.4, 17, fz - 1.4], [x + 1.4, 17, fz + 1.4], [x - 1.4, 17, fz + 1.4], [x, 20.5, fz]], [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4]); M.line([[x - 1.4, 17, fz - 1.4], [x, 20.5, fz], [x + 1.4, 17, fz - 1.4]], 0); M.line([[x + 1.4, 17, fz + 1.4], [x, 20.5, fz], [x - 1.4, 17, fz + 1.4]], 0); }
        for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const x = sx * (5.5 + i * 1.6); if (x * sx > W + 3) continue; M.line([[x - .45, 3, fz + 3.55], [x + .45, 3, fz + 3.55], [x + .45, 5, fz + 3.55], [x, 5.5, fz + 3.55], [x - .45, 5, fz + 3.55]], 4, true); M.line([[x - .45, 8, fz + 3.55], [x + .45, 8, fz + 3.55], [x + .45, 10, fz + 3.55], [x, 10.5, fz + 3.55], [x - .45, 10, fz + 3.55]], 4, true); }
        M.box(0, 12, fz + .5, 4, 11, 4); M.line(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return [Math.cos(a) * 1.4, 19 + Math.sin(a) * 1.4, fz + 2.55]; }), 4, true); for (let i = 0; i < 12; i += 3) { const t = i / 12 * TAU; M.line([[Math.sin(t) * 1.05, 19 + Math.cos(t) * 1.05, fz + 2.56], [Math.sin(t) * 1.3, 19 + Math.cos(t) * 1.3, fz + 2.56]], 4); } { const mm = u * 12 * TAU, hh = u * TAU; M.line([[0, 19, fz + 2.57], [Math.sin(mm) * 1.15, 19 + Math.cos(mm) * 1.15, fz + 2.57]], 1); M.line([[0, 19, fz + 2.57], [Math.sin(hh) * .75, 19 + Math.cos(hh) * .75, fz + 2.57]], 1); }
        M.faces([[-2, 23, fz - 1.5], [2, 23, fz - 1.5], [2, 23, fz + 2.5], [-2, 23, fz + 2.5], [0, 27, fz + .5]], [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4]); for (const [a, b] of [[[-2, 23, fz - 1.5], [2, 23, fz - 1.5]], [[2, 23, fz - 1.5], [2, 23, fz + 2.5]], [[2, 23, fz + 2.5], [-2, 23, fz + 2.5]], [[-2, 23, fz + 2.5], [-2, 23, fz - 1.5]]]) M.line([a, [0, 27, fz + .5], b], 0); });

    // ---------- The clock hall: a grand sandstone building the clock tower rises out of. Two long wings either side of the tower's base, a pavilion with a pyramid roof at each end,
    // arched windows on two floors, a cornice and pinnacles along the roofline. The tower itself is a separate model stood in the gap at x = 0. ----------
    make('clockHall', M => { for (const sx of [-1, 1]) { block(M, sx * 13.5, 19, 10, 11, 3, { wins: 6, rows: 2 }); M.line([[sx * 4, 11.3, -5.05], [sx * 23, 11.3, -5.05]], 0); for (let i = 0; i <= 6; i++) { const x = sx * (5 + i * 3); M.line([[x, 14, 0], [x, 15.4, 0]], 0); }
            const px = sx * 26, PW = 7; block(M, px, PW, 12, 14, 0, { wins: 2, rows: 3 }); M.faces([[px - PW / 2, 14, -6], [px + PW / 2, 14, -6], [px, 19.5, 0]], [0, 1, 2]); M.faces([[px - PW / 2, 14, 6], [px + PW / 2, 14, 6], [px, 19.5, 0]], [0, 1, 2]); M.faces([[px - PW / 2, 14, -6], [px - PW / 2, 14, 6], [px, 19.5, 0]], [0, 1, 2]); M.faces([[px + PW / 2, 14, -6], [px + PW / 2, 14, 6], [px, 19.5, 0]], [0, 1, 2]); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) M.line([[px + a * PW / 2, 14, b * 6], [px, 19.5, 0]], 0); M.line([[px, 19.5, 0], [px, 21, 0]], 4); }
        M.line([[-4, 0, -5.05], [-4, 11, -5.05]], 0); M.line([[4, 0, -5.05], [4, 11, -5.05]], 0);
        // detail on every face: arched windows on the backs and ends, doors, string courses, quoins at the corners, and a columned porch at the foot of the tower
        const win = (a, y, at, along, w = .55, h = 2) => { const P = (u, v) => along === 'x' ? [a + u, v, at] : [at, v, a + u]; const pts = [P(-w, y), P(-w, y + h)]; for (let i = 1; i < 6; i++) { const t = Math.PI - i / 6 * Math.PI; pts.push(P(Math.cos(t) * w, y + h + Math.sin(t) * w)); } pts.push(P(w, y + h), P(w, y)); M.line(pts, 4, true); M.line([P(-w - .25, y - .2), P(w + .25, y - .2)], 0); };
        for (const sx of [-1, 1]) { for (let i = 0; i < 6; i++) { const x = sx * (5.6 + i * 3); for (const y of [2, 6.5]) win(x, y, 5.05, 'x'); }
            const px = sx * 26; for (const zz of [6.05]) for (const dx of [-1.6, 1.6]) for (const y of [1.8, 6.2, 10.4]) win(px + dx, y, zz, 'x'); for (const dz of [-3.5, 0, 3.5]) for (const y of [1.8, 6.2, 10.4]) win(dz, y, px + sx * 3.55, 'z');
            for (const y of [5.2, 9.6]) { M.line([[sx * 4, y, -5.08], [sx * 22.5, y, -5.08]], 0); M.line([[sx * 4, y, 5.08], [sx * 22.5, y, 5.08]], 0); M.line([[px - 3.55, y + .2, -6.08], [px + 3.55, y + .2, -6.08], [px + 3.55, y + .2, 6.08], [px - 3.55, y + .2, 6.08]], 0, true); }
            for (const [cx, cz] of [[px - 3.5, -6], [px + 3.5, -6], [px - 3.5, 6], [px + 3.5, 6]]) for (let y = .6; y < 13.5; y += 1.4) M.line([[cx + (cx < px ? .7 : -.7) * ((y * 2.5 | 0) % 2 ? 1 : .55), y, cz + (cz < 0 ? -.03 : .03)], [cx, y, cz + (cz < 0 ? -.03 : .03)]], 0);
            { const dx = px, z = -6.08, pts = [[dx - 1, 0, z], [dx - 1, 2.6, z]]; for (let i = 1; i < 6; i++) { const t = Math.PI - i / 6 * Math.PI; pts.push([dx + Math.cos(t), 2.6 + Math.sin(t), z]); } pts.push([dx + 1, 2.6, z], [dx + 1, 0, z]); M.line(pts, 4); } }
        for (const x of [-3.4, -1.2, 1.2, 3.4]) tube(M, [[x, 0, -7.5, .32], [x, 5.4, -7.5, .28]], 0, 6, { posts: 2 }); M.box(0, 5.4, -6.6, 8.2, .8, 2.6); M.faces([[-4.1, 6.2, -7.9], [4.1, 6.2, -7.9], [0, 8.2, -7.9]], [0, 1, 2]); M.line([[-4.1, 6.2, -7.9], [0, 8.2, -7.9], [4.1, 6.2, -7.9]], 0);
        { const z = -5.2, pts = [[-1.3, 0, z], [-1.3, 3.2, z]]; for (let i = 1; i < 7; i++) { const t = Math.PI - i / 7 * Math.PI; pts.push([Math.cos(t) * 1.3, 3.2 + Math.sin(t) * 1.3, z]); } pts.push([1.3, 3.2, z], [1.3, 0, z]); M.line(pts, 4); M.line([[0, 0, z], [0, 4.5, z]], 4); } });

    // ---------- Smaller gear machines, from the same kit as the great engine: red iron lattice, brass gears that mesh and loop cleanly ----------
    const gearKit = (M, u) => { const D = .5, Z = .7, G = [];
        const tooth = (cx, cy, z, R, n, rot) => { const out = []; for (let t = 0; t < n; t++) { const a = rot + t / n * TAU, w = TAU / n; for (const [f, r] of [[0, R], [.12, R + D], [.45, R + D], [.57, R]]) out.push([cx + Math.cos(a + f * w) * r, cy + Math.sin(a + f * w) * r, z]); } return out; };
        const circ = (cx, cy, z, r, k, rot = 0) => Array.from({ length: k }, (_, i) => { const a = rot + i / k * TAU; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; });
        const add = (par, deg, R, z, ink, x, y, k = 12) => { const n = Math.max(6, Math.round(R * 5.2)); let cx = x, cy = y, rot; const K = par === null ? k : G[par].k;
            if (par === null) rot = u * TAU * k / n; else { const P = G[par], f = deg * Math.PI / 180, d = P.R + R + D; cx = P.x + Math.cos(f) * d; cy = P.y + Math.sin(f) * d; const wP = TAU / P.n, wC = TAU / n; rot = f + Math.PI - .785 * wC - (P.rot + .285 * wP - f) * (P.n / n); }
            G.push({ x: cx, y: cy, z, R, n, rot, ink, k: K }); return G.length - 1; };
        const draw = () => { const gcd = (a, b) => b ? gcd(b, a % b) : a; for (const g of G) { M.loft([tooth(g.x, g.y, g.z - Z, g.R, g.n, g.rot), tooth(g.x, g.y, g.z + Z, g.R, g.n, g.rot)], g.ink, { caps: [false, false], posts: false });
            M.loft([circ(g.x, g.y, g.z - Z + .05, g.R - .1, 18), circ(g.x, g.y, g.z + Z - .05, g.R - .1, 18)], g.ink, { hoops: false, posts: false }); M.loft([circ(g.x, g.y, g.z - .2, g.R - .1, 18), circ(g.x, g.y, g.z + .2, g.R - .1, 18)], g.ink, { hoops: false, posts: false });
            const c = gcd(g.n, g.k); let k = 0; for (let d = 1; d <= c; d++) if (c % d === 0) { const sp = g.n / d; if (sp >= 3 && sp <= 8 && (!k || Math.abs(sp - 5) < Math.abs(k - 5))) k = sp; }
            for (const z of [g.z - Z - .08, g.z + Z + .08]) { M.line(circ(g.x, g.y, z, g.R * .62, g.n, g.rot), g.ink, true); M.line(circ(g.x, g.y, z, g.R * .16, g.n, g.rot), g.ink, true); for (let i = 0; i < k; i++) { const a = g.rot + i / k * TAU; M.line([[g.x + Math.cos(a) * g.R * .16, g.y + Math.sin(a) * g.R * .16, z], [g.x + Math.cos(a) * g.R * .62, g.y + Math.sin(a) * g.R * .62, z]], g.ink); } }
            M.line([[g.x, g.y, g.z - 1.2], [g.x, g.y, g.z + 1.2]], 4); } };
        return { G, add, draw }; };
    // a lattice column between two centre points, w across and d deep, one diagonal to each panel; and a flat truss girder
    const column = (M, a, b, w, d, panels) => { const P = (t, sx, sz) => [mixv(a[0], b[0], t) + sx * w / 2, mixv(a[1], b[1], t), mixv(a[2], b[2], t) + sz * d / 2], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        for (const [sx, sz] of C) M.line([P(0, sx, sz), P(1, sx, sz)], 2); for (let f = 0; f < 4; f++) { const A = C[f], B = C[(f + 1) % 4]; for (const [E, F] of [[A, B], [B, A]]) { const G = [E[0] + (F[0] - E[0]) * .24, E[1] + (F[1] - E[1]) * .24]; M.faces([P(0, ...E), P(1, ...E), P(1, ...G), P(0, ...G)], [0, 1, 2, 0, 2, 3], 2); } } for (let i = 0; i <= panels; i++) M.line(C.map(([sx, sz]) => P(i / panels, sx, sz)), 2, true);
        for (let i = 0; i < panels; i++) for (let f = 0; f < 4; f++) { const A = C[f], B = C[(f + 1) % 4], t0 = i / panels, t1 = (i + 1) / panels; M.line(i % 2 ? [P(t0, ...A), P(t1, ...B)] : [P(t0, ...B), P(t1, ...A)], 2); } };
    const truss = (M, x0, y0, x1, y1, h, z, n) => { const pt = (t, up) => [mixv(x0, x1, t), mixv(y0, y1, t) + (up ? h : 0), z]; M.line([pt(0, 0), pt(1, 0)], 2); M.line([pt(0, 1), pt(1, 1)], 2); for (const up of [0, 1]) { const a = pt(0, up), b = pt(1, up), d = up ? -.32 : .32; M.faces([a, b, [b[0], b[1] + d, z], [a[0], a[1] + d, z]], [0, 1, 2, 0, 2, 3], 2); } for (let i = 0; i < n; i++) M.line([pt(i / n, i % 2), pt((i + 1) / n, 1 - i % 2)], 2); for (const t of [0, 1]) M.line([pt(t, 0), pt(t, 1)], 2); };
    const mixv = (a, b, t) => a + (b - a) * t;

    // The gear tower: two lattice columns, gears climbing the middle in a zigzag, a small arch and finial on top
    pose('gearTower', 32, (M, u) => { const K = gearKit(M, u); M.box(0, 0, 0, 13, 1.2, 5);
        for (const x of [-5.2, 5.2]) column(M, [x, 1.2, 0], [x, 21, 0], 1.6, 2.4, 7);
        { const N = 14, arc = (r, z) => Array.from({ length: N + 1 }, (_, i) => { const a = Math.PI - i / N * Math.PI; return [Math.cos(a) * r, 21 + Math.sin(a) * r * .7, z]; }); for (const z of [-1.2, 1.2]) { const o = arc(5.9, z), n = arc(4.5, z); M.line(o, 2); M.line(n, 2); for (let i = 0; i < N; i++) M.line([o[i], n[i + 1]], 2); } M.line([[0, 25.1, -1.2], [0, 28, -1.2]], 4); sphere(M, 0, 28.4, -1.2, .45, 4, 8, 4); M.line([[-1, 26, -1.2], [0, 27, -1.2], [1, 26, -1.2]], 4); }
        const a = K.add(null, 0, 2.4, -1.4, 0, 0, 4.2), b = K.add(a, 70, 1.8, -1.4, 8), c = K.add(b, 110, 2.2, -1.4, 0), d = K.add(c, 70, 1.6, -1.4, 8); K.add(d, 112, 1.4, -1.4, 0); K.add(a, 162, 1.1, -1.4, 4); K.add(c, 200, 1, -1.4, 4); K.draw(); });

    // The gear wall: a long low run of gears along a truss girder on short lattice legs, like a length of mill drive
    pose('gearWall', 32, (M, u) => { const K = gearKit(M, u); M.box(0, 0, 0, 34, 1, 5);
        for (const x of [-15.5, 0, 15.5]) column(M, [x, 1, 0], [x, 9.4, 0], 1.4, 2.4, 3); for (const z of [-1.2, 1.2]) truss(M, -16.2, 9.4, 16.2, 9.4, 1.6, z, 16);
        let g = K.add(null, 0, 2.2, -1.5, 0, -12.2, 5); const chain = [[1.6, 8], [2.6, 0], [1.4, 8], [2.2, 0], [1.8, 8]], ids = [g]; for (const [R, ink] of chain) ids.push(g = K.add(g, 0, R, -1.5, ink));
        K.add(ids[2], 62, 1, -1.5, 4); K.add(ids[4], -64, 1, -1.5, 4); K.add(ids[0], 118, 1.2, -1.5, 4); K.draw(); });

    // The winding gear: a lattice A-frame over a pit, a big wheel on top driven by two smaller gears, and a cage riding up and down on the cable
    pose('windingGear', 32, (M, u) => { const K = gearKit(M, u);
        for (const sx of [-1, 1]) { column(M, [sx * 7.5, 0, 0], [sx * 1.4, 19, 0], 1.4, 1.8, 7); column(M, [sx * 4.5, 0, 6], [sx * 1.6, 15, 1], 1, 1, 5); }
        truss(M, -2.2, 19, 2.2, 19, 1, -1.2, 3); truss(M, -2.2, 19, 2.2, 19, 1, 1.2, 3);
        const top = K.add(null, 0, 3.6, 0, 0, 0, 21.4, 12), s1 = K.add(top, 228, 1.4, 0, 8), s2 = K.add(s1, 250, 2.2, 0, 4); K.add(s2, 300, 1.2, 0, 0); K.draw();
        const cy = 7 + Math.sin(u * TAU) * 5; M.line([[-3.6, 21.4, 0], [-3.6, cy + 2.4, 0]], 4); M.line([[3.6, 21.4, 0], [3.6, -1, 0]], 4); M.box(-3.6, cy, 0, 2.2, 2.4, 2.2, 4); M.line([[-4.7, cy + 1.2, -1.11], [-2.5, cy + 1.2, -1.11]], 4);
        M.line([[-5, .05, -2.5], [5, .05, -2.5], [5, .05, 2.5], [-5, .05, 2.5]], 2, true); M.box(0, -2, 0, 10, 2.2, 5); });

    // The escapement clock: a clock movement made huge, its gears ticking round in steps in time with a long brass pendulum swinging below
    pose('escapement', 48, (M, u) => { const T = 6, f = u * T - Math.floor(u * T), e = f < .4 ? 0 : f > .6 ? 1 : (f - .4) / .2, ut = (Math.floor(u * T) + e * e * (3 - 2 * e)) / T, K = gearKit(M, ut);
        M.box(0, 0, 0, 11, 1, 4.6); for (const x of [-4.6, 4.6]) column(M, [x, 1, 0], [x, 19, 0], 1.3, 2.2, 7); for (const z of [-1.1, 1.1]) truss(M, -4.6, 19, 4.6, 19, 1.1, z, 6);
        const a = K.add(null, 0, 2.2, -1.2, 0, 0, 13.6), b = K.add(a, 150, 1.3, -1.2, 8), c = K.add(b, 80, 1.6, -1.2, 0); K.add(a, 30, 1.2, -1.2, 4); K.add(c, 10, 1, -1.2, 8); K.draw();
        const sw = Math.sin(u * TAU * 3) * .26, pv = [0, 18.2, .4], ang = (t, r) => [pv[0] + Math.sin(t) * r, pv[1] - Math.cos(t) * r, pv[2]];
        for (const d of [-.62, .62]) M.line([pv, ang(sw * .5 + d, 3.2)], 4); M.line([ang(sw * .5 - .62, 3.2), ang(sw * .5 - .62, 2.6)], 4); M.line([ang(sw * .5 + .62, 3.2), ang(sw * .5 + .62, 2.6)], 4); sphere(M, pv[0], pv[1], pv[2], .35, 4, 8, 4);
        const bob = ang(sw, 13.8); M.line([[pv[0] - .15, pv[1], 1], [bob[0] - .15, bob[1], 1]], 4); M.line([[pv[0] + .15, pv[1], 1], [bob[0] + .15, bob[1], 1]], 4);
        M.loft([wheelXY(bob[0], bob[1], .6, 1.5, 16), wheelXY(bob[0], bob[1], 1.4, 1.5, 16)], 4, { posts: false }); M.line(wheelXY(bob[0], bob[1], 1.45, 1, 16), 0, true); });

    // The flyball governor: a gear train in a low lattice frame driving a tall spindle, two brass balls whirling round on hinged arms at the top
    pose('flyball', 32, (M, u) => { const K = gearKit(M, u); M.box(0, 0, 0, 9, 1, 5); for (const x of [-3.6, 3.6]) column(M, [x, 1, 0], [x, 9.5, 0], 1.1, 2, 3); for (const z of [-1, 1]) truss(M, -3.6, 9.5, 3.6, 9.5, .9, z, 4);
        const a = K.add(null, 0, 1.6, -1.4, 0, -1.4, 4.6, 12); K.add(a, 0, 1.2, -1.4, 8); K.add(a, 105, .9, -1.4, 4); K.draw();
        M.line([[0, 10.4, 0], [0, 21.5, 0]], 4); M.box(0, 9.5, 0, 1.6, .9, 1.6, 4); sphere(M, 0, 22, 0, .45, 4, 8, 4);
        const th = u * TAU, cy = 15.2 + Math.sin(u * TAU * 2) * .25; M.loft([M.ring(0, cy - .4, 0, .7, 8), M.ring(0, cy + .4, 0, .7, 8)], 4, { posts: false });
        for (const sd of [0, Math.PI]) { const c = Math.cos(th + sd), sn = Math.sin(th + sd), bx = c * 3.6, bz = sn * 3.6, by = 17.4; M.line([[c * .3, 20.6, sn * .3], [bx, by, bz]], 4); M.line([[c * .7, cy, sn * .7], [bx * .5, (by + cy) / 2 + .2, bz * .5]], 4); sphere(M, bx, by, bz, 1, 4, 10, 5); } });

    // The big wheel: a giant spoked iron wheel on lattice legs, cars hanging level from its rim, turned by a gear train in an engine frame at its foot
    pose('bigWheel', 32, (M, u) => { const N = 8, R = 14, cy = 17, a0 = u * TAU / N, K = gearKit(M, u);
        M.box(0, 0, 0, 22, .8, 9); for (const sz of [-1, 1]) for (const sx of [-1, 1]) column(M, [sx * 8.5, .8, sz * 3.8], [sx * .9, cy, sz * 2.4], 1, 1, 6);
        M.line([[0, cy, -2.8], [0, cy, 2.8]], 2); for (const z of [-1.5, 1.5]) { M.line(wheelXY(0, cy, z, .8, 8), 2, true);
            const ring = (r) => Array.from({ length: N * 3 }, (_, i) => { const a = a0 + i / (N * 3) * TAU; return [Math.cos(a) * r, cy + Math.sin(a) * r, z]; }), o = ring(R), n = ring(R - 1.3); M.line(o, 2, true); M.line(n, 2, true); for (let i = 0; i < N * 3; i++) { const j = (i + 1) % (N * 3), mo = (A, B) => [A[0] + (B[0] - A[0]) * .3, A[1] + (B[1] - A[1]) * .3, z]; M.faces([o[i], o[j], mo(o[j], n[j]), mo(o[i], n[i])], [0, 1, 2, 0, 2, 3], 2); M.faces([n[i], n[j], mo(n[j], o[j]), mo(n[i], o[i])], [0, 1, 2, 0, 2, 3], 2); }
            for (let i = 0; i < N * 3; i++) M.line([o[i], n[(i + 1) % (N * 3)]], 2); for (let i = 0; i < N; i++) { const a = a0 + i / N * TAU; M.line([[Math.cos(a) * .8, cy + Math.sin(a) * .8, z], [Math.cos(a) * (R - 1.3), cy + Math.sin(a) * (R - 1.3), z]], 2); } }
        for (let i = 0; i < N; i++) { const a = a0 + i / N * TAU, px = Math.cos(a) * R, py = cy + Math.sin(a) * R; M.line([[px, py, -1.5], [px, py, 1.5]], 2); M.line([[px, py, 0], [px, py - 1, 0]], 4); M.box(px, py - 3.2, 0, 2.2, 2.2, 2, 0); M.faces([[px - 1.3, py - 1, -1.2], [px + 1.3, py - 1, -1.2], [px + 1.3, py - 1, 1.2], [px - 1.3, py - 1, 1.2]], [0, 1, 2, 0, 2, 3]); }
        M.box(14.5, .8, 0, 6, 6.4, 4, 2); const g = K.add(null, 0, 2, -2.3, 0, 14.5, 4.6, 12); K.add(g, 120, 1.2, -2.3, 8); K.add(g, 200, 1, -2.3, 4); K.draw(); M.line([[14.5, 4.6, -2.3], [0, cy, -2.3]], 4); M.line([[15.3, 4.6, -2.3], [.6, cy, -2.3]], 4); });
})();
