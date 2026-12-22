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

    // Dressed stone: a tapering block of any outline, its courses drawn round it and the joints between the stones staggered from one course to the next.
    // It carries on well below the ground, wider and rougher, so there are always foundations under it on a slope.
    const stone = (M, ring, ys, n, from = -1e9) => { const R = ys.map(ring), S = R[0].length; M.loft(R, 0, { caps: [false, true], hoops: true, posts: true });
        for (let i = 0; i + 1 < ys.length; i++) if (ys[i] >= from) for (let f = 0; f < S; f++) { const g = (f + 1) % S, k = Array.isArray(n) ? n[f % n.length] : n, at = (P, t) => P[f].map((v, e) => v + (P[g][e] - v) * t); for (let j = i % 2 ? .5 : 1; j < k; j++) M.line([at(R[i], j / k), at(R[i + 1], j / k)], 0); } };
    const slab = (x, z, w, d) => y => [[x - w(y), y, z - d(y)], [x + w(y), y, z - d(y)], [x + w(y), y, z + d(y)], [x - w(y), y, z + d(y)]], FOOT = [-30, -20, -10], slit = (M, x, y, z, h, out = 0) => M.line([[x - .5, y, z], [x, y + h, z + out], [x + .5, y, z]], 2, true);
    // ---------- Fortress wall: courses of great stones on foundations, sloping buttresses, glowing slits and a row of iron spikes along the top ----------
    make('fortWall', M => { const L = 20, H = 17, deep = y => y < 0 ? 4.6 - y * .16 : 4.6 - y * .09; stone(M, slab(0, 0, () => L, deep), [...FOOT, 0, 4.25, 8.5, 12.75, H], [5, 1]);
        for (const x of [-10, 10]) stone(M, y => { const w = 2.4 - Math.max(0, y) * .05, o = y < 0 ? 9 - y * .16 : 9 - y * .36; return [[x - w, y, -o], [x + w, y, -o], [x + w, y, -2], [x - w, y, -2]]; }, [...FOOT, 0, 5, 10, 14.5], 1);
        for (const x of [-16, -4, 4, 16]) for (const z of [-1, 1]) slit(M, x, 9.6, z * 3.85, 2.6, -z * .2);
        for (let x = -L + 2; x < L; x += 4) spike(M, [x, H, -2.4], [x, H + 4.6, -4.2], .55); });
    // ---------- Corner tower: a stout eight-sided drum on a spreading foot, a crown of iron horns curving out round a fire ----------
    pose('fortTower', 16, (M, u) => { const r = y => y < 0 ? 9.4 - y * .2 : 9.4 - y * .085; stone(M, y => oct(M, y, r(y), 8, TAU / 16), [...FOOT, 0, 5, 10, 15, 20, 25, 30], 2); M.loft([oct(M, 30, 6.8, 8, TAU / 16), oct(M, 33, 9, 8, TAU / 16), oct(M, 35.5, 9, 8, TAU / 16)], 0, { caps: [false, true] });
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, c = Math.cos(a), q = Math.sin(a); spike(M, [c * 8, 35.5, q * 8], [c * 11.5, 44, q * 11.5], .9); if (i % 2) for (const y of [11, 21]) { const d = (r(y) + .1) * Math.cos(TAU / 16), e = (r(y + 3) + .1) * Math.cos(TAU / 16); M.line([[c * d - q * .55, y, q * d + c * .55], [c * e, y + 3, q * e], [c * d + q * .55, y, q * d - c * .55]], 2, true); } }
        bowl(M, 0, 36, 0, 3.6); fire(M, 0, 38.4, 0, 3.8, u); });
    // ---------- The keep inside: three great steps of stone, a barred door, rows of burning windows, horns at every corner and a tall spire with a fire at its tip ----------
    pose('fortKeep', 16, (M, u) => { const tier = (w, y0, y1, n, low = []) => stone(M, slab(0, 0, y => y < y0 ? w - (y - y0) * .16 : w - (y - y0) * .07, y => y < y0 ? w - (y - y0) * .16 : w - (y - y0) * .07), [...low, ...Array.from({ length: Math.round((y1 - y0) / 5) + 1 }, (_, i) => y0 + (y1 - y0) * i / Math.round((y1 - y0) / 5))], n);
        tier(20, 0, 25, 4, FOOT); tier(14.5, 25, 45, 3); tier(9, 45, 65, 2);
        for (const [w, y, h] of [[18.2, 25, 10], [13, 45, 9], [7.6, 65, 11]]) for (const sx of [-1, 1]) for (const sz of [-1, 1]) spike(M, [sx * (w - .8), y, sz * (w - .8)], [sx * (w + 3), y + h, sz * (w + 3)], 1.2);
        for (const [w, y, xs] of [[20, 13, [-12, 12]], [14.5, 31, [-7, 0, 7]], [9, 51, [-3.5, 3.5]]]) { const y0 = y < 25 ? 0 : y < 45 ? 25 : 45; for (let f = 0; f < 4; f++) { const c = Math.cos(f * TAU / 4), q = Math.sin(f * TAU / 4); for (const x of xs) { const P = [[x - 1.1, y], [x - 1.1, y + 4], [x, y + 6], [x + 1.1, y + 4], [x + 1.1, y]].map(([X, Y]) => { const d = -(w - (Y - y0) * .07 + .12); return [X * c - d * q, Y, X * q + d * c]; }); M.line(P, 2, true); } } }
        const D = y => -(20 - y * .07 + .15); M.line([[-5, 0, D(0)], [-5, 8, D(8)], [0, 12.5, D(12.5)], [5, 8, D(8)], [5, 0, D(0)]], 4, true); for (const x of [-2.5, 0, 2.5]) M.line([[x, 0, D(0)], [x, 12.5 - Math.abs(x) * 1.75, D(10)]], 4); for (const y of [4, 8]) M.line([[-5, y, D(y)], [5, y, D(y)]], 4);
        M.loft([oct(M, 65, 4.6), oct(M, 84, 1.6), oct(M, 86, 3.4)], 0, { caps: [false, true], hoops: true, posts: true }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, c = Math.cos(a), q = Math.sin(a); spike(M, [c * 3, 86, q * 3], [c * 4.6, 94, q * 4.6], .5); } fire(M, 0, 87, 0, 3.4, u); });
    // ---------- The gate: two great spiked towers either side of tall iron doors, fire burning on each tower ----------
    pose('fortGate', 16, (M, u) => { const H = 13;
        for (const sx of [-1, 1]) { const x = sx * 13; stone(M, slab(x, 0, y => y < 0 ? 6 - y * .16 : 6 - y * .05, y => y < 0 ? 7 - y * .16 : 7 - y * .067), [...FOOT, 0, 5, 10, 15, 20, 25, 30], 2); M.loft([[[x - 4.5, 30, -5], [x + 4.5, 30, -5], [x + 4.5, 30, 5], [x - 4.5, 30, 5]], [[x - 5.5, 32, -6], [x + 5.5, 32, -6], [x + 5.5, 32, 6], [x - 5.5, 32, 6]]], 0);
            for (const [dx, dz] of [[-5, -5], [5, -5], [5, 5], [-5, 5]]) spike(M, [x + dx, 32, dz], [x + dx * 1.35, 40, dz * 1.35], .8); for (const y of [12, 20]) M.line([[x - 1, y, -6.4], [x - 1, y + 3, -6.4], [x + 1, y + 3, -6.4], [x + 1, y, -6.4]], 2);
            bowl(M, x, 33, 0, 2.6); fire(M, x, 35, 0, 2.6, u, sx); }
        M.loft([[[-7, 18, -4], [7, 18, -4], [7, 18, 4], [-7, 18, 4]], [[-7, 26, -4], [7, 26, -4], [7, 26, 4], [-7, 26, 4]]], 0); for (let x = -6; x <= 6; x += 3) spike(M, [x, 26, -3], [x, 29.5, -3.4], .45);
        for (const sx of [-1, 1]) { M.faces([[0, 0, -2], [sx * 7, 0, -2], [sx * 7, 18, -2], [0, 18, -2]], [0, 1, 2, 0, 2, 3]); M.line([[0, 0, -2.05], [sx * 7, 0, -2.05], [sx * 7, 18, -2.05], [0, 18, -2.05]], 0, true); for (const y of [3, 7, 11, 15]) M.line([[0, y, -2.08], [sx * 7, y, -2.08]], 2); for (const x of [2.3, 4.7]) M.line([[sx * x, 0, -2.08], [sx * x, 18, -2.08]], 0); } });
    // ---------- A watchtower: a slim black tower on a rocky foot, spiked parapet and a brazier ----------
    pose('watchTower', 16, (M, u) => { stone(M, y => oct(M, y, y < 0 ? 5.6 - y * .2 : 5.6 - y * .4, 6, 0), [-24, -16, -8, 0, 3, 6], 2); M.loft([oct(M, 6, 2.6, 6, 0), oct(M, 26, 2, 6, 0), oct(M, 28, 3.2, 6, 0)], 0, { caps: [false, true] });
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
