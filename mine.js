'use strict';
// The mining moon: drill rigs, the headframe and its winding wheel, dome habitats, tracked ore haulers, conveyor trestles,
// ore heaps and the great bucket-wheel excavator.
// Models stand on y = 0 and face -z. Line colours: 0 the thing's own, 1 white, 2 red, 4 yellow, 5 cyan, 8 orange.
(() => {
    const TAU = Math.PI * 2, { pose, make, placed, tube, stack } = BUILD;
    // A lattice leg-frame: four corner posts tapering from a wide foot to a narrow top, braced in X's between levels.
    const lattice = (M, y0, y1, w0, w1, levels, ink = 0) => {
        const at = (y, k) => { const t = (y - y0) / (y1 - y0), w = w0 + (w1 - w0) * t; return [[-w, y, -w], [w, y, -w], [w, y, w], [-w, y, w]][k]; };
        for (let k = 0; k < 4; k++) M.line([at(y0, k), at(y1, k)], ink);
        for (let l = 0; l <= levels; l++) { const y = y0 + (y1 - y0) * l / levels; M.line([0, 1, 2, 3].map(k => at(y, k)), ink, true); }
        for (let l = 0; l < levels; l++) { const a = y0 + (y1 - y0) * l / levels, b = y0 + (y1 - y0) * (l + 1) / levels; for (let k = 0; k < 4; k++) { M.line([at(a, k), at(b, (k + 1) % 4)], ink); M.line([at(a, (k + 1) % 4), at(b, k)], ink); } }
    };
    // A spoked wheel in the x-y plane, turned by `turn`.
    const wheel = (M, x, y, z, r, spokes, turn, ink = 0, w = .35) => {
        for (const dz of [-w, w]) M.line(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU + turn; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z + dz]; }), ink, true);
        for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU + turn; M.line([[x, y, z], [x + Math.cos(a) * r, y + Math.sin(a) * r, z]], ink); }
    };

    // The drill rig: a lattice derrick on a deck, its drill string rising and plunging, a little control cabin beside.
    pose('drillRig', 16, (M, u) => {
        M.box(0, 0, 0, 7, 1.2, 7); lattice(M, 1.2, 19, 2.6, .7, 6); M.box(0, 19, 0, 2, .8, 2, 4);
        const dip = 2.6 * (.5 - .5 * Math.cos(u * TAU)); M.line([[0, 19, 0], [0, 15.5 - dip, 0]], 1); M.box(0, 13.6 - dip, 0, .9, 1.9, .9, 4);
        tube(M, [[0, 13.6 - dip, 0, .25], [0, 1.2, 0, .25]], 0, 6, { posts: 3 }); M.box(4.9, 0, 1.5, 3, 2.6, 2.6); M.line([[3.4, 1.4, 1], [3.4, 2.1, 1], [3.4, 2.1, 2], [3.4, 1.4, 2]], 4, true);
        M.line([[0, 19.8, 0], [0, 21.4, 0]], 2); });
    // The headframe over a mine shaft: two legs and a back-stay, the sheave wheel turning at the top, the winding house behind.
    pose('headframe', 16, (M, u) => {
        for (const x of [-3, 3]) { M.line([[x, 0, -1.5], [x * .45, 22, 0]]); M.line([[x, 0, 1.5], [x * .45, 22, 0]]); for (const y of [6, 12, 18]) { const t = y / 22; M.line([[x * (1 - .55 * t), y, -1.5 * (1 - t)], [x * (1 - .55 * t), y, 1.5 * (1 - t)]]); } }
        M.line([[-3, 0, 12], [-1.35, 22, 0]]); M.line([[3, 0, 12], [1.35, 22, 0]]); M.line([[-1.35, 22, 0], [1.35, 22, 0]]);
        placed(M, { y: 22.8, yaw: Math.PI / 2 }, () => wheel(M, 0, 0, 0, 2.6, 6, u * TAU, 4, .3)); M.line([[0, 22.8 - 2.6, 0], [0, 2, 0]], 1);
        M.box(0, 0, 17, 6, 4.2, 5); placed(M, { z: 17 }, () => stack(M, [[4.2, .4], [8, .4]], 0, 6)); M.line([[-2.4, 1.4, 14.45], [-2.4, 2.9, 14.45], [-.6, 2.9, 14.45], [-.6, 1.4, 14.45]], 4, true);
        M.line([[0, 22.8, 1], [0, 3.6, 14.5]], 1); });
    // A dome habitat: a ribbed dome on a low ring wall, round windows, an airlock tunnel and a mast on top.
    make('habDome', M => {
        stack(M, [[0, 7], [1.2, 7]], 0, 14, { posts: 2 }); M.loft([[1.2, 1], [2.8, .96], [4.4, .84], [5.8, .62], [6.8, .34], [7.2, .1]].map(([y, w]) => M.ring(0, y, 0, 7 * w, 14)), 0, { posts: 1, hoops: [1, 3] });
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; M.line(Array.from({ length: 6 }, (_, j) => { const b = j / 6 * TAU; return [Math.cos(a) * 6.75 + Math.cos(b) * .5 * Math.sin(a), 2.4 + Math.sin(b) * .5, Math.sin(a) * 6.75 - Math.cos(b) * .5 * Math.cos(a)]; }), 4, true); }
        tube(M, [[0, 1.3, -6, 1.3], [0, 1.3, -10, 1.3]], 0, 8, { posts: 2, hoops: true }); M.line([[-.6, .3, -10.05], [-.6, 2, -10.05], [.6, 2, -10.05], [.6, .3, -10.05]], 4, true);
        M.line([[0, 7.2, 0], [0, 10, 0]], 1); M.line([[0, 10, 0], [1.2, 9.2, 0]], 2); });
    // The ore hauler: a squat tracked crawler, its treads running, a tipper bed heaped with ore, a cab up front.
    pose('hauler', 12, (M, u) => {
        for (const x of [-2.4, 2.4]) { const tr = (y, z) => [x, y, z]; M.line([tr(.2, -4.2), tr(0, -3.2), tr(0, 3.2), tr(.2, 4.2), tr(1.6, 4.6), tr(2.2, 3.8), tr(2.2, -3.8), tr(1.6, -4.6)], 0, true);
            M.line([[x, 1.1, -3.4], [x, 1.1, 3.4]], 0); for (let i = 0; i < 9; i++) { const z = -4 + ((i + u) / 9) * 8; M.line([[x, 0, z], [x, .25, z]], 4); }
            for (const z of [-3.2, 0, 3.2]) M.line(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU + u * TAU; return [x + (x > 0 ? .05 : -.05), 1.1 + Math.sin(a) * .8, z + Math.cos(a) * .8]; }), 0, true); }
        M.box(0, 2.2, .8, 5.4, 1, 7.4); M.loft([[[-2.6, 3.2, -2.6], [2.6, 3.2, -2.6], [2.6, 3.2, 4.4], [-2.6, 3.2, 4.4]], [[-3, 5.6, -2.9], [3, 5.6, -2.9], [3, 5.6, 4.8], [-3, 5.6, 4.8]]], 0, { caps: [true, false] });
        M.line([[-2.4, 5.6, -2], [-1, 6.8, -.5], [.6, 6.4, 1.6], [2.2, 5.6, 3.6]], 8); M.line([[-2, 5.6, 2.8], [-.2, 6.9, 2], [1.8, 6.1, .2]], 8);
        M.box(-1.2, 3.2, -3.9, 2.6, 2.4, 2); M.line([[-2.4, 4.1, -4.95], [-2.4, 5.2, -4.95], [0, 5.2, -4.95], [0, 4.1, -4.95]], 4, true); M.line([[1.9, 3.2, -4.6], [1.9, 4.4, -4.6]], 2); });
    // A conveyor trestle: an A-frame on its foot, carrying the belt, which runs along z between the trestles.
    make('trestle', M => { for (const x of [-1.6, 1.6]) M.line([[x * 1.5, 0, 0], [x * .7, 6, 0]]); M.line([[-2.1, 3, 0], [2.1, 3, 0]]); M.line([[-1.4, 6, 0], [1.4, 6, 0]], 4); M.line([[-1.4, 6, 0], [-1.4, 6.6, 0]]); M.line([[1.4, 6, 0], [1.4, 6.6, 0]]); });
    // A heap of ore: a lumpy cone with a few rocks rolled off its foot.
    make('oreHeap', M => { const r = BUILD.stream(7); M.loft([0, 1.8, 3.6, 5].map((y, k) => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, w = [7, 4.8, 2.4, .4][k] * (1 + (r() - .5) * .25); return [Math.cos(a) * w, y, Math.sin(a) * w]; })), 0, { posts: 2 });
        for (let i = 0; i < 4; i++) { const a = r() * TAU, d = 7.6 + r() * 2; M.box(Math.cos(a) * d, 0, Math.sin(a) * d, .8, .6, .7, 8); } });
    // The bucket-wheel excavator: a great boom on a crawler body, the bucket wheel turning at its tip, a counterweight boom behind.
    pose('bucketWheel', 16, (M, u) => {
        for (const x of [-5, 5]) { M.box(x, 0, 0, 3, 2.6, 16); M.line([[x, 1.3, -8.05], [x, 1.3, 8.05]], 4); }
        M.box(0, 2.6, 0, 10, 2, 12); stack(M, [[4.6, 5], [6.2, 5], [9, 3.6]], 0, 10, { posts: 2 }); M.box(0, 9, 1, 5, 3.4, 5); M.line([[-2.5, 10.4, -1.55], [-2.5, 11.6, -1.55], [2.5, 11.6, -1.55], [2.5, 10.4, -1.55]], 4, true);
        for (const x of [-1.1, 1.1]) { M.line([[x, 7, -3], [x, 9, -32]]); M.line([[x, 11, -3], [x, 9, -32]]); for (let i = 1; i < 6; i++) { const z = -3 - i * 5, y = 7 + i * .35, t = i / 6; M.line([[x, y, z], [x, 11 - t * 2 + .0 * i, z]]); } }
        for (let i = 0; i < 6; i++) M.line([[-1.1, 7 + i * .35, -3 - i * 5], [1.1, 7 + i * .35, -3 - i * 5]]);
        M.line([[0, 16, 1], [0, 11, -3]], 1); M.line([[0, 16, 1], [0, 9.2, -30]], 1); M.line([[0, 16, 1], [0, 10, 16]], 1); stack(M, [[14, .4], [16.5, .4]], 0, 6);
        for (const x of [-1.1, 1.1]) M.line([[x, 9, 4], [x, 9, 15]]); M.box(0, 6.5, 15.5, 4.4, 3.4, 3.2);
        placed(M, { z: -33, y: 9, yaw: Math.PI / 2 }, () => { wheel(M, 0, 0, 0, 7, 10, -u * TAU / 10, 0, 1.2);
            for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - u * TAU / 10, c = Math.cos(a), s = Math.sin(a), R = 7, d = 1.6; M.line([[c * R, s * R, -1.2], [c * (R + d) - s * .8, s * (R + d) + c * .8, -1.2], [c * (R + d) - s * .8, s * (R + d) + c * .8, 1.2], [c * R, s * R, 1.2]], 4); } }); });
})();
