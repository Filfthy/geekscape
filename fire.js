'use strict';
// The fire lands' dark works: the great black tower with fire in its crown, fortress walls and their gate, watchtowers on the crags,
// and the war camp: hide tents, bonfires, banners on poles, stake barricades and a siege tower.
// Models stand on y = 0 and face -z. Line colours: 0 the thing's own, 1 white, 2 red, 4 yellow, 8 orange.
(() => {
    const TAU = Math.PI * 2, { pose, make } = BUILD;
    const oct = (M, y, r, n = 8, rot = Math.PI / 8) => M.ring(0, y, 0, r, n).map((p, i) => { const a = rot + i / n * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
    // fire: tongues that rise and fall, a loop in u; orange outer and yellow inner
    const fire = (M, x, y, z, s, u, seed = 0) => { for (let i = 0; i < 5; i++) { const a = seed + i / 5 * TAU, cx = x + Math.cos(a) * s * .35, cz = z + Math.sin(a) * s * .35, h = s * (1.5 + .5 * Math.sin(u * TAU * 2 + i * 1.7 + seed)), lean = Math.sin(u * TAU + i) * s * .15, w = s * .32;
            M.line([[cx - w, y, cz], [cx - w * .5 + lean * .5, y + h * .55, cz], [cx + lean, y + h, cz], [cx + w * .5 + lean * .5, y + h * .55, cz], [cx + w, y, cz]], i % 2 ? 4 : 8);
            M.line([[cx, y, cz - w], [cx + lean * .5, y + h * .5, cz - w * .5], [cx + lean, y + h, cz], [cx + lean * .5, y + h * .5, cz + w * .5], [cx, y, cz + w]], i % 2 ? 8 : 4); } };
    const bowl = (M, x, y, z, r) => { M.loft([M.ring(x, y, z, r * .45, 10), M.ring(x, y + r * .7, z, r, 10)], 0, { caps: [true, false], posts: 2 }); M.line([[x, y, z], [x, y - r, z]], 0); };
    const spike = (M, base, tip, r) => { const n = 4, ring = Array.from({ length: n }, (_, i) => { const a = i / n * TAU + .4; return [base[0] + Math.cos(a) * r, base[1], base[2] + Math.sin(a) * r]; }); M.loft([ring, ring.map(() => tip)], 0, { caps: [false, false] }); };

    // ---------- The black tower: a stepped bastion, a tapering buttressed shaft slit with red windows, a crown of curving horns and a great brazier burning between them ----------
    pose('darkTower', 24, (M, u) => {
        M.loft([oct(M, 0, 17), oct(M, 7, 14.5), oct(M, 9, 12)], 0, { caps: [false, true] }); M.loft([oct(M, 9, 10), oct(M, 34, 8), oct(M, 58, 6.2), oct(M, 61, 7.4)], 0, { caps: [false, true], hoops: [0, 1, 2, 3] });
        for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i / 8 * TAU, c = Math.cos(a), s = Math.sin(a); M.faces([[c * 10, 9, s * 10], [c * 14.5, 9, s * 14.5], [c * 8.6, 30, s * 8.6], [c * 8, 30, s * 8]], [0, 1, 2, 0, 2, 3]); M.line([[c * 14.5, 9, s * 14.5], [c * 8.6, 30, s * 8.6]], 0);
            for (const y of [16, 26, 38, 48]) { const r = 10 - (y - 9) / 49 * 3.8 + .05, b = a + TAU / 16; M.line([[Math.cos(b) * r, y, Math.sin(b) * r], [Math.cos(b) * r, y + 3.4, Math.sin(b) * r]], 2); } }
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3, c = Math.cos(a), s = Math.sin(a), path = [[6.4, 61], [9.6, 66], [12.6, 73], [13.8, 81], [12.4, 89], [9.6, 95]], rings = path.map(([r, y], k) => { const w = 1.5 * (1 - k / path.length) + .1; return [[c * (r - w), y, s * (r - w)], [c * r - s * w, y, s * r + c * w], [c * (r + w), y, s * (r + w)], [c * r + s * w, y, s * r - c * w]]; });
            M.loft(rings, 0, { caps: [false, true], hoops: [0], posts: true }); }
        bowl(M, 0, 63, 0, 5.4); fire(M, 0, 66.5, 0, 6.2, u); fire(M, 0, 66.5, 0, 3.8, u, 1.1);
        for (const [y, r] of [[22, 9.2], [42, 7.6]]) { M.loft([oct(M, y, r + 1.4), oct(M, y + 1.6, r + 1.4)], 0, { caps: [true, true] }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, c = Math.cos(a), sn = Math.sin(a); spike(M, [c * (r + 1.2), y + .2, sn * (r + 1.2)], [c * (r + 4.2), y - 2.6, sn * (r + 4.2)], .35); } }
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3 + TAU / 10, c = Math.cos(a), sn = Math.sin(a); spike(M, [c * 6.6, 61, sn * 6.6], [c * 10.4, 72, sn * 10.4], .7); } });

    // ---------- Fortress wall: a length of black wall with sloping buttresses and a row of iron spikes along its top ----------
    make('fortWall', M => { const L = 20, H = 13; M.loft([[[-L, 0, -4], [L, 0, -4], [L, 0, 4], [-L, 0, 4]], [[-L, H, -2.6], [L, H, -2.6], [L, H, 2.6], [-L, H, 2.6]]], 0);
        for (const x of [-14, 0, 14]) M.loft([[[x - 2, 0, -4], [x + 2, 0, -4], [x + 2, 0, -7], [x - 2, 0, -7]], [[x - 1.4, H - 2, -2.8], [x + 1.4, H - 2, -2.8], [x + 1.4, H - 2, -3.1], [x - 1.4, H - 2, -3.1]]], 0, { caps: [false, true] });
        for (let x = -L + 1.5; x < L; x += 3) for (const z of [-2.2, 2.2]) spike(M, [x, H, z], [x, H + 3.2, z * 1.15], .4); M.line([[-L, H * .5, -3.31], [L, H * .5, -3.31]], 0); });
    // ---------- The gate: two great spiked towers either side of tall iron doors, fire burning on each tower ----------
    pose('fortGate', 16, (M, u) => { const H = 13;
        for (const sx of [-1, 1]) { const x = sx * 13; M.loft([[[x - 6, 0, -7], [x + 6, 0, -7], [x + 6, 0, 7], [x - 6, 0, 7]], [[x - 4.5, 30, -5], [x + 4.5, 30, -5], [x + 4.5, 30, 5], [x - 4.5, 30, 5]], [[x - 5.5, 32, -6], [x + 5.5, 32, -6], [x + 5.5, 32, 6], [x - 5.5, 32, 6]]], 0);
            for (const [dx, dz] of [[-5, -5], [5, -5], [5, 5], [-5, 5]]) spike(M, [x + dx, 32, dz], [x + dx * 1.35, 40, dz * 1.35], .8); for (const y of [12, 20]) M.line([[x - 1, y, -6.4], [x - 1, y + 3, -6.4], [x + 1, y + 3, -6.4], [x + 1, y, -6.4]], 2);
            bowl(M, x, 33, 0, 2.6); fire(M, x, 35, 0, 2.6, u, sx); }
        M.loft([[[-7, 18, -4], [7, 18, -4], [7, 18, 4], [-7, 18, 4]], [[-7, 26, -4], [7, 26, -4], [7, 26, 4], [-7, 26, 4]]], 0); for (let x = -6; x <= 6; x += 3) spike(M, [x, 26, -3], [x, 29.5, -3.4], .45);
        for (const sx of [-1, 1]) { M.faces([[0, 0, -2], [sx * 7, 0, -2], [sx * 7, 18, -2], [0, 18, -2]], [0, 1, 2, 0, 2, 3]); M.line([[0, 0, -2.05], [sx * 7, 0, -2.05], [sx * 7, 18, -2.05], [0, 18, -2.05]], 0, true); for (const y of [3, 7, 11, 15]) M.line([[0, y, -2.08], [sx * 7, y, -2.08]], 2); for (const x of [2.3, 4.7]) M.line([[sx * x, 0, -2.08], [sx * x, 18, -2.08]], 0); } });
    // ---------- A watchtower: a slim black tower on a rocky foot, spiked parapet and a brazier ----------
    pose('watchTower', 16, (M, u) => { M.loft([oct(M, 0, 6, 6, .3), oct(M, 4, 4.4, 6, .7), oct(M, 6, 3.2, 6, .1)], 0, { caps: [false, true] }); M.loft([oct(M, 6, 2.6, 6, 0), oct(M, 26, 2, 6, 0), oct(M, 28, 3.2, 6, 0)], 0, { caps: [false, true] });
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, c = Math.cos(a), s = Math.sin(a); spike(M, [c * 3, 28, s * 3], [c * 4.2, 33, s * 4.2], .35); M.line([[c * 2.25, 16 - i % 2 * 4, s * 2.25], [c * 2.25, 18 - i % 2 * 4, s * 2.25]], 2); }
        bowl(M, 0, 28.6, 0, 1.6); fire(M, 0, 29.8, 0, 1.8, u); });
    // ---------- The war camp ----------
    make('hideTent', M => { M.loft([M.ring(0, 0, 0, 4, 7), M.ring(0, 6.5, 0, .4, 7)], 0, { caps: [false, true] }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .3; M.line([[Math.cos(a) * .3, 6.3, Math.sin(a) * .3], [Math.cos(a) * -1, 8.6, Math.sin(a) * -1]], 0); } M.line([[-1.2, 0, -3.62], [0, 2.6, -2.2], [1.2, 0, -3.62]], 8); });
    pose('bonfire', 16, (M, u) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; M.line([[Math.cos(a) * 1.8, 0, Math.sin(a) * 1.8], [Math.cos(a) * .2, 2.2, Math.sin(a) * .2]], 0); } M.line(M.ring(0, .05, 0, 2.6, 9), 0, true); fire(M, 0, .4, 0, 2.2, u); });
    pose('warBanner', 16, (M, u) => { M.line([[0, 0, 0], [0, 12, 0]], 0); M.line([[0, 12, 0], [0, 13.4, 0]], 4); spike(M, [0, 12, 0], [0, 13.8, 0], .25); const C = 6, R = 4, P = (i, j) => [i * .9, 11.5 - j * 1.6 - i * .15, Math.sin(u * TAU - i * .9) * .35 * i / C * 2];
        for (let j = 0; j <= R; j++) M.line(Array.from({ length: C + 1 }, (_, i) => P(i, j)), 2); for (let i = 1; i <= C; i++) M.line(Array.from({ length: R + 1 }, (_, j) => P(i, j)), 2);
        const pts = [], tris = []; for (let j = 0; j <= R; j++) for (let i = 0; i <= C; i++) pts.push(P(i, j)); for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) { const a = j * (C + 1) + i; tris.push(a, a + 1, a + C + 2, a, a + C + 2, a + C + 1); } M.faces(pts, tris); });
    make('stakes', M => { for (let i = 0; i < 9; i++) { const x = (i - 4) * 1.6; spike(M, [x, 0, 0], [x, 4.2, -2.4], .28); } M.line([[-7, 1.4, -.8], [7, 1.4, -.8]], 0); });
    make('siegeTower', M => { M.loft([[[-4, 1.6, -4], [4, 1.6, -4], [4, 1.6, 4], [-4, 1.6, 4]], [[-3, 24, -3], [3, 24, -3], [3, 24, 3], [-3, 24, 3]]], 0); for (const y of [7, 13, 19]) { const w = 4 - (y - 1.6) / 22.4; M.line([[-w, y, -w - .05], [w, y, -w - .05], [w, y, w + .05], [-w, y, w + .05]], 0, true); }
        for (const x of [-4.3, 4.3]) for (const z of [-2.6, 2.6]) { M.line(Array.from({ length: 10 }, (_, k) => { const a = k / 10 * TAU; return [x, 1.6 + Math.cos(a) * 1.6, z + Math.sin(a) * 1.6]; }), 0, true); M.line([[x, 1.6, z - 1.6], [x, 1.6, z + 1.6]], 0); }
        M.faces([[-3, 24, -3], [3, 24, -3], [3, 18, -9], [-3, 18, -9]], [0, 1, 2, 0, 2, 3]); M.line([[-3, 24, -3], [-3, 18, -9], [3, 18, -9], [3, 24, -3]], 0); for (let x = -3; x <= 3; x += 1.5) spike(M, [x, 24, 3], [x, 26.5, 3.4], .3); });
})();
