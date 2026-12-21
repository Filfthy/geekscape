'use strict';
// The Board: the parts of a circuit board, made big enough to fly among, and the little robots that live there.
// Models face -z and stand on y = 0. Line colours: 0 the thing's own, 1 white, 2 red, 3 green, 4 yellow, 5 cyan, 6 magenta, 7 blue, 8 orange.
(() => {
    const TAU = Math.PI * 2, { stream, make, pose, placed, tube, stack } = BUILD;
    const fin = (M, pts, ink = 0) => { const t = []; for (let i = 1; i < pts.length - 1; i++) t.push(0, i, i + 1); M.faces(pts, t); M.line(pts, ink, true); };
    const circle = (M, x, y, z, r, n, ink, plane = 'y') => M.line(Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a) * r, s = Math.sin(a) * r; return plane === 'y' ? [x + c, y, z + s] : plane === 'z' ? [x + c, y + s, z] : [x, y + c, z + s]; }), ink, true);
    const rect = (M, x, y, z, w, d, ink) => M.line([[x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2]], ink, true);
    // A row of bent legs down one side of a chip: out from the body, down to the board, a little foot.
    const legs = (M, w, d, h, n, side, ink = 1) => { for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5; let p; if (side === 'x') p = s => [s * w / 2, u * d]; else p = s => [u * w, s * d / 2];
        for (const s of side === 'both' ? [] : [-1, 1]) { const [x, z] = p(s), ox = side === 'x' ? s * .7 : 0, oz = side === 'x' ? 0 : s * .7; M.line([[x, h * .45, z], [x + ox * .5, h * .45, z + oz * .5], [x + ox * .7, 0, z + oz * .7], [x + ox, 0, z + oz]], ink); } } };

    // ---------- Chips ----------
    // A square chip with legs on all four sides, a dot by the first leg, and its maker's mark.
    for (const [k, W, n] of [[0, 9, 10], [1, 14, 14], [2, 6, 7]]) make('chipQuad' + k, M => { M.box(0, 0, 0, W, 1.3, W); legs(M, W, W, 1.3, n, 'x'); legs(M, W, W, 1.3, n, 'z'); circle(M, -W * .32, 1.32, -W * .32, W * .05, 7, 1); rect(M, 0, 1.32, W * .1, W * .5, W * .22, 0); M.line([[-W * .25, 1.32, -W * .12], [W * .1, 1.32, -W * .12]], 0); });
    // A long chip with legs down both long sides and a notch at one end.
    for (const [k, L, n] of [[0, 14, 9], [1, 9, 6]]) make('chipLong' + k, M => { const w = 4.2; M.box(0, 0, 0, w, 1.6, L); legs(M, w, L, 1.6, n, 'x'); M.line(Array.from({ length: 7 }, (_, i) => { const a = Math.PI * i / 6; return [Math.cos(a) * .7, 1.62, -L / 2 + Math.sin(a) * .7]; }), 1); rect(M, 0, 1.62, 1, 2, L * .4, 0); });
    // A processor with no legs to be seen: a wide flat package and a lid on it.
    make('chipFlat', M => { M.box(0, 0, 0, 18, .9, 18); M.box(0, .9, 0, 12, 1.1, 12, 1); circle(M, -7.6, .92, -7.6, .45, 6, 4); for (let i = -3; i <= 3; i++) M.line([[i * 1.6, .92, 7], [i * 1.6, .92, 8.6]], 4); });
    // Small parts, two contacts each.
    make('smdPart', M => { M.box(0, 0, 0, 2.4, 1, 1.3); M.box(-1.35, 0, 0, .5, 1.05, 1.35, 1); M.box(1.35, 0, 0, .5, 1.05, 1.35, 1); });
    make('smdRow', M => { for (let i = 0; i < 5; i++) { const z = (i - 2) * 2.2; M.box(0, 0, z, 2.4, .9, 1.2); M.line([[-1.2, .9, z - .6], [-1.2, .9, z + .6]], 1); M.line([[1.2, .9, z - .6], [1.2, .9, z + .6]], 1); } });

    // ---------- Round things ----------
    // A can capacitor: a sleeve with a stripe down one side and a scored cross on the top.
    for (const [k, R, H] of [[0, 1.6, 6], [1, 1.1, 3.6], [2, 2.4, 8.5]]) make('capCan' + k, M => { stack(M, [[0, R * 1.05], [.3, R], [H - .5, R], [H - .35, R * .93], [H, R * .93]], 0, 14, { posts: 2, hoops: [0, 2, 4] }); M.line([[R * 1.01, .4, 0], [R * 1.01, H - .5, 0]], 1); M.line([[R * 1.01, .4, .35], [R * 1.01, H - .5, .35]], 1); M.line([[-R * .8, H + .01, 0], [R * .8, H + .01, 0]], 1); M.line([[0, H + .01, -R * .8], [0, H + .01, R * .8]], 1); M.line([[-R * .55, H + .01, -R * .55], [R * .55, H + .01, R * .55]], 1); });
    // A resistor lying on two bent legs, with its coloured bands.
    for (const [k, b] of [[0, [2, 7, 8, 4]], [1, [8, 6, 2, 4]], [2, [3, 1, 8, 4]]]) make('resistor' + k, M => { const L = 6, r = .75, y = 1.6; M.loft([[-L / 2, .7], [-L / 2 + .7, 1], [-L / 2 + 1.3, .85], [L / 2 - 1.3, .85], [L / 2 - .7, 1], [L / 2, .7]].map(([x, w]) => Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return [x, y + Math.cos(a) * w * r / .9, Math.sin(a) * w * r / .9]; })), 0, { hoops: [0, 5], posts: 2 });
        b.forEach((ink, i) => { const x = -L / 2 + 1.6 + i * (i === 3 ? 1.1 : .75); circle(M, x, y, 0, r * 1.02, 8, ink, 'x'); }); for (const s of [-1, 1]) M.line([[s * L / 2, y, 0], [s * (L / 2 + 1), y, 0], [s * (L / 2 + 1), 0, 0]], 1); });
    // A choke: a square base and a wound ring on it.
    make('choke', M => { M.box(0, 0, 0, 5, .8, 5); stack(M, [[.8, 2.3], [1.5, 2.5], [2.6, 2.5], [3.3, 2.3]], 0, 14, { posts: 1, hoops: [0, 3] }); stack(M, [[3.3, 1.1], [1, 1.1]], 0, 10, { posts: false, caps: [false, false] }); });
    // A toroid lying flat, wire wound round and round it.
    make('toroid', M => { const R = 3, r = 1, n = 22; for (const q of [-1, 1]) circle(M, 0, 1 + q * r * .9, 0, R, 20, 0); circle(M, 0, 1, 0, R + r, 20, 0); circle(M, 0, 1, 0, R - r, 20, 0); for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); M.line(Array.from({ length: 7 }, (_, j) => { const b = j / 6 * TAU; return [c * (R + Math.cos(b) * r * 1.03), 1 + Math.sin(b) * r * 1.03, s * (R + Math.cos(b) * r * 1.03)]; }), 8); } });
    // A crystal in its can.
    make('crystal', M => { stack(M, [[0, 2.6, 1.1], [1.4, 2.6, 1.1], [1.6, 2.4, .9]], 0, 12, { posts: 3 }); M.line([[-1.4, 1.62, 0], [1.4, 1.62, 0]], 1); });
    // A row of header pins in a black strip, and a jumper on two of them.
    make('header', M => { M.box(0, 0, 0, 1.6, 1, 12); for (let i = 0; i < 10; i++) { const z = -5.4 + i * 1.2; M.line([[0, 1, z], [0, 3.2, z]], 4); } M.box(0, 1, -4.8, 1.8, 2.4, 2.6, 2); });
    // A memory stick standing in its slot: chips down one face and gold fingers at the foot.
    make('ramStick', M => { M.box(0, 0, 0, 2, 1.6, 15); M.box(0, 1.6, 0, .35, 5, 14, 3); for (let i = 0; i < 4; i++) { const z = -5.1 + i * 3.4; M.box(.35, 2.4, z, .4, 2.6, 2.6, 0); } for (let i = 0; i < 18; i++) M.line([[-.2, 1.65, -6.6 + i * .78], [-.2, 2.2, -6.6 + i * .78]], 4); for (const z of [-7.6, 7.6]) M.box(0, 0, z, 2.2, 3.2, .7, 0); });
    // A heat sink: a plate with a row of thin fins standing on it.
    for (const [k, W, D, H, n] of [[0, 12, 10, 6, 9], [1, 22, 14, 9, 14], [2, 8, 8, 4, 7]]) make('heatsink' + k, M => { M.box(0, 0, 0, W, .8, D); for (let i = 0; i < n; i++) { const x = -W / 2 + .4 + i * (W - .8) / (n - 1); fin(M, [[x, .8, -D / 2], [x, H, -D / 2], [x, H, D / 2], [x, .8, D / 2]], 0); } });
    // A heat sink with a fan lying on top of it, turning.
    pose('fanSink', 16, (M, u) => { const W = 12, H = 5; M.box(0, 0, 0, W, .8, W); for (let i = 0; i < 8; i++) { const x = -W / 2 + .5 + i * (W - 1) / 7; fin(M, [[x, .8, -W / 2], [x, H, -W / 2], [x, H, W / 2], [x, .8, W / 2]], 0); }
        rect(M, 0, H + .1, 0, W, W, 1); rect(M, 0, H + 1.4, 0, W, W, 1); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) M.line([[a * W / 2, H + .1, b * W / 2], [a * W / 2, H + 1.4, b * W / 2]], 1); circle(M, 0, H + 1.4, 0, W * .46, 24, 1);
        circle(M, 0, H + 1.2, 0, 1.3, 10, 0); for (let i = 0; i < 7; i++) { const a = (i / 7 + u) * TAU; fin(M, [[Math.cos(a) * 1.3, H + 1, Math.sin(a) * 1.3], [Math.cos(a + .5) * W * .43, H + 1.15, Math.sin(a + .5) * W * .43], [Math.cos(a + .9) * W * .42, H + .9, Math.sin(a + .9) * W * .42], [Math.cos(a + .4) * 1.3, H + .8, Math.sin(a + .4) * 1.3]], 5); } });
    // The tower cooler for the processor: a tall stack of fins on heat pipes, a fan on its front.
    make('towerCooler', M => { const W = 16, D = 9, H = 24; for (let i = 0; i < 22; i++) { const y = 4 + i * (H - 4) / 21; rect(M, 0, y, 0, W, D, i % 5 ? 0 : 1); } fin(M, [[-W / 2, 4, -D / 2], [W / 2, 4, -D / 2], [W / 2, H, -D / 2], [-W / 2, H, -D / 2]], 0); fin(M, [[-W / 2, 4, D / 2], [W / 2, 4, D / 2], [W / 2, H, D / 2], [-W / 2, H, D / 2]], 0);
        for (const x of [-5, -2, 2, 5]) tube(M, [[x, 1, 0, .5], [x, H + 1.2, 0, .5]], 8, 6, { hoops: false }); M.box(0, 0, 0, W * .7, 1.2, D * 1.1);
        const fz = -D / 2 - .9; rect(M, 0, H / 2 + 2, fz, W, 0, 1); M.line([[-W / 2, 4, fz], [W / 2, 4, fz], [W / 2, H, fz], [-W / 2, H, fz]], 1, true); circle(M, 0, (H + 4) / 2, fz, 7.4, 28, 1, 'z'); circle(M, 0, (H + 4) / 2, fz, 1.6, 10, 5, 'z'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; M.line([[Math.cos(a) * 1.6, (H + 4) / 2 + Math.sin(a) * 1.6, fz], [Math.cos(a + .6) * 7, (H + 4) / 2 + Math.sin(a + .6) * 7, fz]], 5); } });
    // The coin cell in its holder.
    make('coinCell', M => { stack(M, [[0, 9], [.8, 9], [.8, 8.2], [3.2, 8.2]], 0, 26, { posts: 3, hoops: [0, 1, 3] }); M.line([[-2.5, 3.21, 0], [2.5, 3.21, 0]], 1); M.line([[0, 3.21, -2.5], [0, 3.21, 2.5]], 1); M.line([[-9.5, 0, -3], [-9.5, 3.6, -3], [3, 3.6, -3]], 1); M.line([[-9.5, 0, 3], [-9.5, 3.6, 3], [3, 3.6, 3]], 1); M.line([[-9.5, 3.6, -3], [-9.5, 3.6, 3]], 1); });
    // A socket full of little holes.
    make('socketPlate', M => { M.box(0, 0, 0, 30, 1, 30); for (let i = -6; i <= 6; i++) { M.line([[i * 2, 1.02, -13], [i * 2, 1.02, 13]], 0); M.line([[-13, 1.02, i * 2], [13, 1.02, i * 2]], 0); } rect(M, 0, 1.02, 0, 27, 27, 1); });

    // ---------- Things that move ----------
    // A little robot bug: a shell on six legs walking in two tripods, two feelers, and a lamp for an eye.
    pose('roboBug', 8, (M, u) => { const lift = (q, p) => Math.max(0, Math.sin((u + p) * TAU)) * .35, sw = p => Math.cos((u + p) * TAU) * .25;
        stack(M, [[.55, .2, .3, 0, .9], [.75, .55, .85, 0, .1], [1, .5, .8, 0, 0], [1.2, .3, .5, 0, -.1], [1.25, .05, .1, 0, -.1]], 0, 10, { posts: 2 }); M.box(0, .55, -1.2, .7, .45, .5, 0); circle(M, 0, .78, -1.47, .14, 6, 4, 'z');
        for (const s of [-1, 1]) { M.line([[s * .2, 1, -1.3], [s * .45, 1.5, -1.9], [s * .55, 1.6, -2.2]], 1); for (let i = 0; i < 3; i++) { const p = ((i + (s > 0 ? 1 : 0)) % 2) * .5, z = -.55 + i * .6 + sw(p); M.line([[s * .45, .7, -.55 + i * .6], [s * 1.05, 1 + lift(0, p), z], [s * 1.45, lift(0, p) * .6, z]], 1); } }
        M.line([[-.3, 1.21, .2], [.3, 1.21, .2]], 5); M.line([[-.25, 1.16, .5], [.25, 1.16, .5]], 5); });
    MODELS.roboBug.stride = 1.5;
    // A small drone, its four rotors a blur.
    pose('drone', 4, (M, u) => { M.box(0, -.2, 0, 1.2, .5, 1.6); circle(M, 0, -.25, -.85, .15, 6, 2, 'z'); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { M.line([[a * .5, .1, b * .6], [a * 1.6, .25, b * 1.6]], 0); circle(M, a * 1.6, .35, b * 1.6, .95, 12, 1); const q = u * TAU + a * b; M.line([[a * 1.6 - Math.cos(q) * .9, .4, b * 1.6 - Math.sin(q) * .9], [a * 1.6 + Math.cos(q) * .9, .4, b * 1.6 + Math.sin(q) * .9]], 5); } for (const s of [-1, 1]) M.line([[s * .4, -.2, -.5], [s * .5, -.8, -.6], [s * .5, -.8, .6], [s * .4, -.2, .5]], 0); });

    // ---------- Trees at the wrong resolution ----------
    // The same trees as everywhere else, but drawn in blocks, as if the world had not finished loading them.
    const cube = (M, x, y, z, c, ink = 0) => M.box(x, y, z, c, c, c, ink);
    make('voxelOak', M => { const r = stream(6100), c = 1.5; for (let y = 0; y < 4; y++) cube(M, 0, y * c, 0, c, 10); for (let i = -2; i <= 2; i++) for (let j = -1; j <= 2; j++) for (let k = -2; k <= 2; k++) { const d = Math.hypot(i, (j - .5) * 1.25, k); if (d > 2.4 || d < 1.2 && r() < .8 || r() < .18) continue; cube(M, i * c, (4.5 + j) * c, k * c, c); } });
    make('voxelPine', M => { const r = stream(6200), c = 1.4; for (let y = 0; y < 2; y++) cube(M, 0, y * c, 0, c, 10); for (let l = 0; l < 6; l++) { const w = Math.max(0, 2 - Math.floor(l / 2)); for (let i = -w; i <= w; i++) for (let k = -w; k <= w; k++) { if (Math.abs(i) + Math.abs(k) > w + .5 || (i || k) && r() < .15) continue; cube(M, i * c, (2 + l) * c, k * c, c); } } cube(M, 0, 8 * c, 0, c * .7); });
    // ---------- The giant ----------
    // A huge figure built of chips and boards, down on one knee, a ribbon cable from its back into the board.
    make('chipGiant', M => {
        const chip = (x, y, z, w, h, d, o = {}) => placed(M, { x, y, z, ...o }, () => { M.box(0, 0, 0, w, h, d); if (o.pins) for (let i = 0; i < o.pins; i++) { const u = (i + .5) / o.pins - .5; for (const s of [-1, 1]) M.line([[s * w / 2, h * .5, u * d], [s * (w / 2 + .18), h * .5, u * d], [s * (w / 2 + .18), h * .15, u * d]], 1); } });
        chip(0, 6.1, .3, 3.2, 3.4, 1.9, { pins: 6 }); chip(0, 4.9, .3, 2.6, 1.3, 1.7, { pins: 4 });       // the chest and the belly
        chip(0, 9.6, 0, 1.6, 1.8, 1.6, { pins: 4, tip: .25 }); M.line([[-.45, 10.55, -.85], [.45, 10.55, -.85]], 4); circle(M, 0, 10.2, -.82, .16, 6, 5, 'z');      // the head, looking down at the board
        chip(0, 9.4, .1, .6, .4, .6);
        for (const s of [-1, 1]) chip(s * 2.1, 8.3, .3, 1.4, 1, 1.4, { pins: 3 });      // shoulders
        chip(-2.3, 5.1, -.4, .9, 3.2, .9, { tip: -.5, pins: 4 }); chip(-2.3, 3, -1.9, .8, 2.2, .8, { tip: -1.1 }); chip(-2.3, 2.6, -3.5, 1.1, .7, 1.4);      // one arm reaching down, its hand flat on the board
        chip(2.4, 5.2, .4, .9, 3.2, .9, { lean: -.25, pins: 4 }); chip(2.6, 3.8, -.6, .8, 2.2, .8, { tip: -1.3 }); chip(2.8, 4.2, -2.3, 1, 1, 1.2);      // the other on its knee
        chip(-1, 2.2, .2, 1.3, 2.6, 1.2, { tip: .2, pins: 4 }); chip(-1, 0, -1.8, 1.2, 2.4, 1.2, { tip: 1.45 }); chip(-1, 0, -3.3, 1.3, .8, 2);      // a leg forward, the foot flat
        chip(1.1, 2.4, .5, 1.3, 2.4, 1.2, { tip: -1.2, pins: 4 }); chip(1.1, 0, 1.8, 1.2, 2.4, 1.2); chip(1.1, 0, 3.4, 1.1, .5, 1.6);      // the other knee down, its shin along the ground
        for (let i = 0; i < 6; i++) { const x = -.75 + i * .3; M.line([[x, 7.5, 1.3], [x, 6.5, 3.4], [x * 1.4, 2.5, 6], [x * 2.2, .2, 9.5], [x * 2.6, 0, 13]], 4); }      // the ribbon cable
        circle(M, 0, 6.9, -.62, .5, 8, 5, 'z'); circle(M, 0, 6.9, -.62, .25, 6, 5, 'z');      // a light in its chest
    });
})();
