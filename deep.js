'use strict';
// The Deep: kelp and coral, the things lying on the sea bed, and the creatures, all made here and added to MODELS.
// Models face -z. Line colours: 0 the thing's own, 1 white, 2 red, 3 green, 4 yellow, 5 cyan, 6 magenta, 7 blue, 8 orange, 9 sea green, 10 bark.
(() => {
    const TAU = Math.PI * 2, { stream, make, pose, placed, tube, stack } = BUILD, wave = (u, k = 1, p = 0) => Math.sin((u * k + p) * TAU);
    const fin = (M, pts, ink = 0) => { const t = []; for (let i = 1; i < pts.length - 1; i++) t.push(0, i, i + 1); M.faces(pts, t); M.line(pts, ink, true); };
    const eye = (M, x, y, z, r = .07, ink = 4) => { for (const s of [-1, 1]) M.line(Array.from({ length: 5 }, (_, i) => [s * x, y + Math.sin(i / 5 * TAU) * r, z + Math.cos(i / 5 * TAU) * r]), ink, true); };
    const trunk = (M, rows, n = 9, ink = 0, o) => M.loft(rows.map(([z, w, lo, hi]) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + .2; return [Math.cos(a) * w, (lo + hi) / 2 + Math.sin(a) * (hi - lo) / 2, z]; })), ink, o);
    const circle = (M, x, y, z, r, n, ink, plane = 'y') => M.line(Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a) * r, s = Math.sin(a) * r; return plane === 'y' ? [x + c, y, z + s] : plane === 'z' ? [x + c, y + s, z] : [x, y + c, z + s]; }), ink, true);

    // ---------- Things that grow ----------
    // Giant kelp: a few tall stems rising from one holdfast, leaves all the way up, swaying together.
    for (let k = 0; k < 3; k++) pose('kelp' + k, 8, (M, u) => { const r = stream(5100 + k), n = 2 + k % 2 + (k === 2 ? 1 : 0);
        for (let s = 0; s < n; s++) { const a = r() * TAU, d = s ? .5 + r() * 1.1 : 0, x0 = Math.cos(a) * d, z0 = Math.sin(a) * d, H = 15 + r() * 11, ph = r(), N = 9, pts = [];
            for (let i = 0; i <= N; i++) { const v = i / N, sw = Math.pow(v, 1.5) * (1.2 + H * .09), w = (u - v * .55 + ph) * TAU; pts.push([x0 + sw * Math.sin(w), v * H, z0 + sw * .55 * Math.cos(w) + v * 1.2]); }
            M.line(pts, 0); M.line([[x0 - .7, 0, z0], [x0 + .7, 0, z0]], 10); M.line([[x0, 0, z0 - .7], [x0, 0, z0 + .7]], 10);
            for (let i = 1; i < N; i++) { const p = pts[i], q = pts[i + 1], side = i % 2 ? 1 : -1, L = 1.5 + r() * 1.3, b = a + side * 1.3 + .4 * wave(u, 1, i * .13), tip = [p[0] + Math.cos(b) * L, p[1] - .35 + L * .25, p[2] + Math.sin(b) * L]; fin(M, [p, tip, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]], 0); }
            M.line([pts[N], [pts[N][0] + .3, pts[N][1] + 1.4, pts[N][2]]], 4);
        } });
    // A tuft of sea grass.
    pose('seagrass', 6, (M, u) => { const r = stream(5200); for (let i = 0; i < 11; i++) { const a = r() * TAU, d = r() * .9, h = 1.4 + r() * 1.8, ph = r(), x = Math.cos(a) * d, z = Math.sin(a) * d; M.line([0, .33, .66, 1].map(v => [x + v * v * .55 * Math.sin((u + ph - v * .4) * TAU), v * h, z + v * v * .3 * Math.cos((u + ph) * TAU)]), 0); } });
    // Staghorn coral: stems that fork and fork again.
    for (let k = 0; k < 3; k++) make('coralBranch' + k, M => { const r = stream(5300 + k);
        const grow = (p, dir, len, depth) => { const e = [p[0] + dir[0] * len, p[1] + dir[1] * len, p[2] + dir[2] * len]; if (depth > 1) tube(M, [[...p, .1 + depth * .07], [...e, .06 + depth * .06]], 0, 4, { hoops: false }); else M.line([p, e], 0);
            if (depth > 0) for (let i = 0; i < 2 + (r() < .4); i++) { const a = r() * TAU, t = .35 + r() * .35, d = [dir[0] + Math.cos(a) * t, dir[1] + .15, dir[2] + Math.sin(a) * t], l = Math.hypot(...d); grow(e, d.map(v => v / l), len * (.62 + r() * .2), depth - 1); }
            else M.line([e, [e[0], e[1] + .12, e[2]]], 1); };
        for (let i = 0; i < 4 + k; i++) { const a = i / (4 + k) * TAU + r(), t = .25 + r() * .35, d = [Math.cos(a) * t, 1, Math.sin(a) * t], l = Math.hypot(...d); grow([Math.cos(a) * .3, 0, Math.sin(a) * .3], d.map(v => v / l), 1.3 + r() * .6, 3); } });
    // Brain coral: a low dome with winding furrows.
    make('coralBrain', M => { const R = 2.2; stack(M, [[-.3, R * 1.02], [.5, R], [1.2, R * .82], [1.75, R * .5], [2, R * .12]], 0, 14, { posts: 2, hoops: [0, 4] }); for (let k = 0; k < 5; k++) { const y = .3 + k * .36, w = Math.sqrt(Math.max(0, 1 - Math.pow((y + .3) / 2.3, 2))) * R * 1.02; M.line(Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU, q = w * (1 + .07 * Math.sin(a * 9 + k * 2)); return [Math.cos(a) * q, y + .14 * Math.sin(a * 13 + k), Math.sin(a) * q]; }), k % 2 ? 4 : 0, true); } });
    // A sea fan: a flat lattice on a short stalk.
    for (let k = 0; k < 2; k++) make('coralFan' + k, M => { const r = stream(5400 + k), W = 2.6 + k * .8, H = 3.2 + k, edge = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (.08 + .84 * i / 12); return [Math.cos(a) * W * (.9 + r() * .2), .7 + Math.sin(a) * H * (.9 + r() * .2), 0]; });
        M.line([[0, 0, 0], [0, .7, 0]], 10); fin(M, [[0, .7, 0], ...edge], 0); for (let i = 0; i < edge.length; i += 2) M.line([[0, .7, 0], edge[i]], 0); for (const f of [.4, .7]) M.line(edge.map(q => [q[0] * f, .7 + (q[1] - .7) * f, 0]), 0); });
    // Table coral: flat plates, one above another.
    make('coralTable', M => { tube(M, [[0, -.3, 0, .35], [0, 1.6, 0, .25]], 10, 5, { hoops: false }); for (const [y, r] of [[1.6, 3], [2.1, 2], [2.45, 1.1]]) stack(M, [[y, .2], [y + .15, r], [y + .25, r * .97]], 0, 14, { posts: 2 }); });
    // Tube sponges, open at the top.
    make('tubeSponge', M => { const r = stream(5500); for (let i = 0; i < 6; i++) { const a = i * 2.4, d = i ? .6 + r() * .5 : 0, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 1.6 + r() * 2.6, w = .32 + r() * .2; stack(M, [[-.2, w * .8, w * .8, x, z], [h * .5, w, w, x + d * .1, z], [h, w * 1.15, w * 1.15, x + d * .2, z]], 0, 7, { caps: [true, false], hoops: [2] }); circle(M, x + d * .2, h, z, w * .7, 7, 1); } });
    // An anemone: a short column, its tentacles stirring.
    pose('anemone', 8, (M, u) => { stack(M, [[-.2, .55], [.7, .5], [.9, .62]], 0, 9, { posts: 3 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r0 = .55 * (i % 2 ? .6 : 1), w = .35 * wave(u, 1, i * .19); M.line([0, .35, .7, 1].map(v => [Math.cos(a) * (r0 + v * .9 + w * v), .9 + v * (1.2 - v * .5) + w * v * .5, Math.sin(a) * (r0 + v * .9 + w * v)]), i % 3 ? 0 : 1); } });
    // A giant clam that opens and closes slowly, with a pearl.
    pose('giantClam', 12, (M, u) => { const open = .12 + .55 * (.5 - .5 * Math.cos(u * TAU)), n = 9, shell = (up) => { const rows = []; for (let j = 0; j <= 4; j++) { const v = j / 4, row = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n, rr = (.3 + v * 1.7) * (1 + (j === 4 ? .12 * (i % 2 ? 1 : -1) : 0)); row.push([Math.cos(a) * rr * 1.25, 0, -Math.sin(a) * rr * .9 + .9]); } rows.push(row); } return rows.map(r => r.map(([x, y, z]) => { const t = up ? open : -.05, zz = z - .9; return [x, Math.sin(t) * -zz + .02 + (up ? 0 : -Math.abs(zz) * .25), .9 + Math.cos(t) * zz]; })); };
        for (const up of [false, true]) { const rows = shell(up); M.loft(rows, up ? 0 : 0, { caps: [false, false], hoops: [4], posts: 2 }); } circle(M, 0, .25, .2, .22, 8, 1, 'z'); circle(M, 0, .25, .2, .22, 8, 1, 'x'); });
    make('urchin', M => { stack(M, [[-.2, .3], [.3, .55], [.75, .3]], 0, 8, { hoops: false }); const r = stream(5600); for (let i = 0; i < 26; i++) { const y = r() * 1.4 - .3, a = r() * TAU, c = Math.sqrt(1 - y * y * .3); M.line([[Math.cos(a) * .4 * c, .3 + y * .3, Math.sin(a) * .4 * c], [Math.cos(a) * 1.3 * c, .3 + y * 1.1, Math.sin(a) * 1.3 * c]], 0); } });
    make('starfish', M => { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? .35 : 1.4; p.push([Math.cos(a) * r, .12, Math.sin(a) * r]); } fin(M, [[0, .2, 0], ...p, p[0]], 0); for (let i = 0; i < 10; i += 2) M.line([[0, .22, 0], p[i]], 1); });
    // Black smokers: knobbly chimneys round the vents.
    for (let k = 0; k < 2; k++) make('smoker' + k, M => { const r = stream(5700 + k); for (let i = 0; i < 2 + k; i++) { const a = i * 2.2, d = i ? 1.6 : 0, x = Math.cos(a) * d, z = Math.sin(a) * d, h = (7 - i * 1.8) * (1 + k * .3), rows = []; for (let j = 0; j <= 6; j++) rows.push([j / 6 * h - .3, (.9 - j * .08) * (1 + (r() - .5) * .35), undefined, x + (r() - .5) * .2, z + (r() - .5) * .2]); stack(M, rows.map(q => [q[0], q[1], q[1], q[3], q[4]]), 0, 7, { caps: [true, false], hoops: [0, 3, 6], posts: 2 }); circle(M, rows[6][3], h - .3, rows[6][4], .45, 7, 8); } });

    // ---------- Things lying on the bed ----------
    // The great diving helmet, half sunk: a lit window at the front and on each side, a collar of bolts, the hose trailing off.
    make('diverHelm', M => { const R = 6; stack(M, [[0, R * 1.35], [1.2, R * 1.25], [2.2, R * .98], [3, R * 1.02], [5, R], [7.5, R * .92], [9.7, R * .7], [11.3, R * .36], [11.9, .9]], 0, 18, { posts: 2 });
        for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; circle(M, Math.cos(a) * R * 1.0, 2.6, Math.sin(a) * R * 1.0, .22, 5, 4, 'y'); }
        circle(M, 0, 6.6, -R * .99, 2.4, 20, 0, 'z'); circle(M, 0, 6.6, -R * 1.02, 2.0, 20, 4, 'z'); for (const x of [-1.2, 0, 1.2]) M.line([[x, 4.8, -R * 1.03], [x, 8.4, -R * 1.03]], 0); M.line([[-1.8, 6.6, -R * 1.03], [1.8, 6.6, -R * 1.03]], 0);
        for (const s of [-1, 1]) { circle(M, s * R * .97, 6.8, -.6, 1.4, 14, 0, 'x'); circle(M, s * R * 1.0, 6.8, -.6, 1.1, 14, 4, 'x'); }
        stack(M, [[11.6, .7], [12.4, .7], [12.4, 1.1], [12.8, 1.1]], 8, 8); tube(M, [[0, 8, R * .95, .9], [0, 6, R * 1.5, .85], [2, 1.5, R * 1.9, .8], [6, .6, R * 2.3, .75], [11, .4, R * 2.6, .7]], 8, 7, { hoops: false }); });
    // A diving bell, with lit windows, hanging from its cable.
    make('divingBell', M => { stack(M, [[0, 2.3], [.3, 2.4], [2.6, 2.1], [4.2, 1.5], [4.9, .7], [5.1, .2]], 0, 14, { caps: [false, true], posts: 2 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; circle(M, Math.cos(a) * 2.18, 2.4, Math.sin(a) * 2.18, .38, 8, 4, Math.abs(Math.cos(a)) > .7 ? 'x' : 'z'); } circle(M, 0, 5.4, 0, .4, 8, 0, 'z'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; M.line([[Math.cos(a) * 2.3, .05, Math.sin(a) * 2.3], [Math.cos(a) * 2.3, -.4, Math.sin(a) * 2.3]], 0); } });
    // A little yellow research submarine, its propeller turning.
    pose('miniSub', 16, (M, u) => { trunk(M, [[-3.6, .2, -.2, .2], [-3.1, 1, -1, 1], [-1.8, 1.4, -1.4, 1.4], [1.5, 1.35, -1.35, 1.35], [3.2, .8, -.8, .8], [4.1, .25, -.25, .25]], 12, 0, { posts: 3, hoops: [1, 2, 3, 4] }); M.box(0, 1.1, -.4, 1.4, 1.5, 2.2); circle(M, 0, .1, -3.25, .6, 10, 5, 'z');
        for (const s of [-1, 1]) { circle(M, s * 1.38, .3, -.8, .35, 8, 5, 'x'); circle(M, s * 1.38, .3, .5, .35, 8, 5, 'x'); fin(M, [[s * 1, 0, 2.4], [s * 2, 0, 3.6], [s * .7, 0, 3.6]], 0); } fin(M, [[0, .8, 2.6], [0, 1.9, 3.8], [0, .5, 3.8]], 0);
        for (let i = 0; i < 4; i++) { const a = u * TAU + i / 4 * TAU; fin(M, [[0, 0, 4.2], [Math.cos(a) * 1.1, Math.sin(a) * 1.1, 4.25], [Math.cos(a + .5) * 1, Math.sin(a + .5) * 1, 4.3]], 1); } M.line([[.6, 1.85, -.6], [.6, 2.9, -.6], [1, 2.9, -.6]], 1); });
    make('anchorBig', M => { placed(M, { lean: 1.25, y: .6 }, () => { tube(M, [[0, -2.5, 0, .25], [0, 4, 0, .22]], 0, 6, { hoops: false }); tube(M, Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.12 + .76 * i / 8); return [Math.cos(a) * 2.6, -.4 + Math.sin(a) * 2.6 + 2.6 - 2.6, 0, .2]; }).map(([x, y, z, w]) => [x, y - .2, z, w]), 0, 5, { hoops: false }); for (const s of [-1, 1]) fin(M, [[s * 2.4, -1.1, 0], [s * 2.9, -.3, 0], [s * 2, -.6, 0]], 0); tube(M, [[0, 3.3, -2, .16], [0, 3.3, 2, .16]], 10, 5, { hoops: false }); circle(M, 0, 4.6, 0, .55, 10, 0, 'z'); }); for (let i = 0; i < 9; i++) circle(M, 3 + i * .9, .25, 1.5 + Math.sin(i) * .6, .45, 6, 0, i % 2 ? 'z' : 'x'); });
    make('amphora', M => { stack(M, [[-.2, .1], [.1, .45], [.9, .7], [1.8, .55], [2.3, .25], [2.8, .22], [3, .32]], 8, 9, { caps: [true, false], posts: 3 }); for (const s of [-1, 1]) M.line([[s * .22, 2.7, 0], [s * .7, 2.7, 0], [s * .55, 1.9, 0]], 8); });
    // The bones of a whale on the sea floor.
    make('whaleBones', M => { const N = 22, at = i => { const v = i / (N - 1); return [Math.sin(v * 2.4) * 2.4, .8 + Math.sin(v * Math.PI) * .9, -14 + v * 30]; };
        for (let i = 0; i < N; i++) { const [x, y, z] = at(i); placed(M, { x, y, z }, () => M.box(0, -.35, 0, .9 - i * .025, .7, .6)); if (i > 2 && i < 13) { const w = 2.6 * Math.sin((i - 2) / 11 * Math.PI) + .6; for (const s of [-1, 1]) M.line([[x, y, z], [x + s * w * .7, y + w * .45, z + .3], [x + s * w, y - .2, z + .6], [x + s * w * .9, -.2, z + .7]], 0); } }
        placed(M, { z: -17, yaw: .1 }, () => { for (const s of [-1, 1]) tube(M, [[s * .6, .5, 2, .35], [s * 1.6, .4, -1, .3], [s * 1.4, .3, -4.5, .2], [s * .3, .2, -6, .12]], 0, 5, { hoops: false }); stack(M, [[0, 1.6, 1.2, 0, 2.4], [1.4, 1.2, .9, 0, 2.4], [1.9, .5, .4, 0, 2.4]], 0, 9); }); for (const s of [-1, 1]) fin(M, [[s * 1.5, .3, -9], [s * 5, .2, -7.5], [s * 4.4, .2, -6.4], [s * 1.5, .3, -7.5]], 0); });

    // ---------- Creatures ----------
    // Hammerhead shark.
    pose('shark', 12, (M, u) => { const s = t => .35 * t * t * Math.sin(u * TAU - t * 2.2), rows = [[-3.2, .25, -.15, .25], [-2.6, .55, -.45, .5], [-1.2, .75, -.7, .75], [.6, .65, -.55, .7], [2, .35, -.3, .4], [3, .14, -.12, .15]].map(([z, w, lo, hi]) => { const k = s((z + 3.2) / 6.2); return [z, w, lo, hi].map((v, i) => i === 0 ? v : v) .concat([k]); });
        M.loft(rows.map(([z, w, lo, hi, k]) => Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU + .2; return [Math.cos(a) * w + k, (lo + hi) / 2 + Math.sin(a) * (hi - lo) / 2, z]; })), 0, { hoops: [1, 2, 3, 4] });
        const e = s(1), h = s(0); M.loft([[[-1.9 + h, -.05, -3.5], [1.9 + h, -.05, -3.5], [1.9 + h, .1, -3.5], [-1.9 + h, .1, -3.5]], [[-1.9 + h, -.05, -3.05], [1.9 + h, -.05, -3.05], [1.9 + h, .1, -3.05], [-1.9 + h, .1, -3.05]]], 0); eye(M, 1.92, 0, -3.28, .09, 1);
        fin(M, [[s(.4), .7, -.9], [s(.5), 2.2, .1], [s(.55), .7, .5]], 0); fin(M, [[e, 0, 3], [e + s(1.3) * .4, 1.6, 4], [e, .2, 3.6], [e + s(1.3) * .4, -.9, 3.9]], 0); for (const q of [-1, 1]) fin(M, [[q * .7 + s(.3), -.4, -1.3], [q * 2.2 + s(.3), -.9, -.4], [q * .6 + s(.3), -.45, -.3]], 0); });
    // Giant squid: the body goes first, the arms trailing, pulsing as it swims.
    pose('squid', 12, (M, u) => { const p = .5 - .5 * Math.cos(u * TAU), w = 1 - .32 * p; trunk(M, [[-7, .1, -.1, .1], [-6.2, 1 * w, -1 * w, 1 * w], [-3, 1.5 * w, -1.5 * w, 1.5 * w], [0, 1.25 * w, -1.25 * w, 1.25 * w], [.8, .8, -.8, .8], [1.8, .95, -.95, .95]], 10, 0, { hoops: [1, 2, 3, 5] }); for (const s of [-1, 1]) { fin(M, [[0, 0, -6.6], [s * 2.6 * w, 0, -5.6], [s * .9, 0, -4.2]], 0); eye(M, .9, .2, 1.3, .32, 4); }
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, spread = .5 + 1.4 * p; M.line([0, .25, .5, .75, 1].map(v => [Math.cos(a) * (.7 + v * spread) + .4 * v * Math.sin(u * TAU + i), Math.sin(a) * (.7 + v * spread) * .8, 2 + v * (7 - 2 * p)]), 0); }
        for (const s of [-1, 1]) M.line(Array.from({ length: 8 }, (_, i) => { const v = i / 7; return [s * (.3 + v * 1.2) + .8 * v * Math.sin(u * TAU * 1 + v * 3), -.2 + .5 * v * Math.cos(u * TAU + v * 2), 2 + v * 14]; }), 1); });
    // An octopus sitting on its rock, arms curling.
    pose('octopus', 12, (M, u) => { stack(M, [[.3, .9, 1], [1.2, 1.25, 1.35], [2.3, 1.1, 1.2], [3, .55, .6], [3.2, .1, .1]].map(([y, a, b]) => [y, a, b, 0, .5]), 0, 10, { posts: 2 }); eye(M, .7, 1.2, -.55, .16, 4); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; M.line(Array.from({ length: 7 }, (_, j) => { const v = j / 6, c = (1 + v * 2.6), b = a + .9 * v * v * Math.sin(u * TAU + i * .8); return [Math.cos(b) * c * .9, .35 + .5 * Math.sin(v * 3 + i) * v + (j === 6 ? .4 * Math.sin(u * TAU + i) : 0), Math.sin(b) * c * .9]; }), 0); } });
    // An anglerfish, its lure out in front.
    pose('angler', 8, (M, u) => { trunk(M, [[-1.3, .6, -.7, .4], [-.6, 1.1, -1.1, 1], [.4, 1, -.9, .9], [1.3, .5, -.4, .5], [2, .15, -.12, .15]], 10, 0, { hoops: [1, 2, 3] }); fin(M, [[0, 0, 1.9], [.5 * Math.sin(u * TAU), .9, 2.8], [.5 * Math.sin(u * TAU), -.8, 2.8]], 0); M.line(Array.from({ length: 9 }, (_, i) => [((i % 2) - .5) * .25 * 0 + Math.cos(Math.PI * i / 8) * .95, -.15 - (i % 2) * .3, -1.25 - Math.sin(Math.PI * i / 8) * .2]), 1); eye(M, .75, .5, -.8, .12, 1);
        const lure = [0, 1.5 + .2 * Math.sin(u * TAU), -2.6]; M.line([[0, .95, -.5], [0, 2.1, -1.4], lure], 0); circle(M, ...lure, .22, 6, 4, 'z'); circle(M, ...lure, .22, 6, 4, 'x'); });
    // Small fish for the shoals: a few lines each.
    pose('minnow', 4, (M, u) => { const t = .25 * Math.sin(u * TAU); M.line([[0, 0, -1], [0, .32, -.1], [t * .5, .05, .7], [0, -.25, -.1]], 0, true); M.line([[t * .5, .05, .7], [t, .4, 1.15], [t, -.3, 1.1], [t * .5, .05, .7]], 0); M.line([[0, .32, -.1], [0, .5, .25], [0, .25, .4]], 0); });
    pose('reefFish', 4, (M, u) => { const t = .3 * Math.sin(u * TAU); fin(M, [[0, 0, -1], [0, .9, -.1], [0, .7, .5], [t * .5, 0, .75], [0, -.7, .4], [0, -.8, -.1]], 0); M.line([[t * .5, 0, .75], [t, .55, 1.3], [t, -.5, 1.3], [t * .5, 0, .75]], 0); M.line([[0, .85, -.3], [0, -.75, -.3]], 1); M.line([[0, .75, .2], [0, -.6, .2]], 1); });
    // A seahorse, bobbing, its little fin a blur.
    // A seahorse, upright: a ringed body with its belly forward, a long snout, a crown of spikes, the tail curled under, and the fin on its back fluttering.
    pose('seahorse', 8, (M, u) => { const b = .06 * wave(u), c = .08 * wave(u, 1, .25), at = (y, z, r) => [0, y + b, z, r];
        tube(M, [at(2.8, -.08, .17), at(2.52, .14, .27), at(2.22, .23, .31), at(1.85, .08, .36), at(1.4, -.06, .42), at(1, .02, .34), at(.68, .18, .24), at(.42, .3 + c, .16), at(.22, .24 + c, .11), at(.1, .02 + c, .08), at(.16, -.2 + c, .06), at(.34, -.24 + c, .05), at(.44, -.08 + c, .04)], 0, 7, { posts: 2 });      // body and tail, ringed
        tube(M, [at(3, .1, .08), at(2.92, .04, .25), at(2.74, -.12, .27), at(2.6, -.36, .14), at(2.6, -.75, .09), at(2.6, -1.05, .1)], 0, 7, { posts: 2 });      // the head and its long snout
        for (const [y, z] of [[3.1, .05], [3.02, .25], [3.04, -.12]]) M.line([[0, 2.96 + b, .1], [z * .4, y + .14 + b, z]], 1);      // the crown
        for (let i = 0; i < 7; i++) { const t = i / 6, y = 1.75 - t * .7, z = .3 + Math.sin(t * Math.PI) * .12, f = .22 * wave(u, 4, i * .12); M.line([[0, y + b, z], [f, y + .1 + b, z + .55 + Math.sin(t * Math.PI) * .2]], 4); }      // the fin on its back
        for (const s of [-1, 1]) M.line([[s * .22, 2.4 + b, .15], [s * (.42 + .1 * wave(u, 3)), 2.5 + b, .32], [s * .25, 2.3 + b, .3]], 4);      // little fins behind the head
        eye(M, .17, 2.72 + b, -.12, .07, 4); });
    // A crab, sidling.
    pose('crab', 8, (M, u) => { stack(M, [[0, .2, .2], [.25, 1, .7], [.55, .85, .6], [.65, .2, .2]].map(([y, a, b]) => [y + .5, a, b]), 0, 10, { posts: 2 }); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const z = -.45 + i * .3, f = .25 * Math.sin(u * TAU + i * 1.6 + (s > 0 ? Math.PI : 0)); M.line([[s * .8, .75, z], [s * 1.6, 1.25 + f, z + f * .3], [s * 2.1, 0, z + .2]], 0); } M.line([[s * .5, .8, -.6], [s * .9, .9, -1.3], [s * .6, 1, -1.8]], 0); fin(M, [[s * .6, 1, -1.8], [s * .9, 1.3, -2.3], [s * .4, 1.05, -2.2]], 0); M.line([[s * .25, 1.15, -.55], [s * .3, 1.5, -.6]], 1); } });
    MODELS.deepTurtle = MODELS.seaTurtle;
})();
