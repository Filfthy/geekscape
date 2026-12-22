'use strict';
// The Fjords' things: wooden houses and boathouses by the water, a white church and a stave church, a jetty,
// a coastal ship, kayaks, and the stone troll who stands wading in the fjord.
(() => {
    const TAU = Math.PI * 2, { stream, pose, make, gable, pane, placed, tube } = BUILD;

    // ---------- Gannets ----------
    // A gannet gliding and flapping: white, long narrow pointed wings, a pointed tail, a dagger bill and a yellow head.
    pose('gannetFly', 8, (M, u) => { const f = Math.sin(u * TAU), wy = f * .45;
        tube(M, [[0, 0, -1.05, .02], [0, 0, -.78, .08], [0, .02, -.5, .16], [0, 0, .05, .2], [0, 0, .55, .1], [0, 0, .75, .04]], 0, 6, { hoops: false });
        M.line(Array.from({ length: 8 }, (_, i) => { const q = i / 8 * TAU; return [Math.cos(q) * .15, .02 + Math.sin(q) * .15, -.55]; }), 4, true); M.line([[-.1, 0, .6], [0, 0, 1.15], [.1, 0, .6]], 0);
        for (const s of [-1, 1]) { const r0 = [s * .14, .03, -.3], w = [s * .95, wy * .5, -.32], tp = [s * 2.15, wy * 1.1, .2], tr = [s * .95, wy * .5, .05], r1 = [s * .14, .02, .15];
            M.faces([r0, w, tp, tr, r1], [0, 1, 4, 1, 3, 4, 1, 2, 3]); M.line([r0, w, tp, tr, r1], 0); M.line([[s * 1.75, wy * .9, .02], tp, [s * 1.75, wy * .9, .16]], 7); } });
    // A gannet diving: folded into a dart, bill straight down, wings swept back along the body.
    make('gannetDive', M => { tube(M, [[0, -1.15, 0, .02], [0, -.88, 0, .08], [0, -.6, 0, .16], [0, 0, 0, .18], [0, .55, 0, .1], [0, .85, 0, .03]], 0, 6, { hoops: false });
        M.line(Array.from({ length: 8 }, (_, i) => { const q = i / 8 * TAU; return [Math.cos(q) * .15, -.65, Math.sin(q) * .15]; }), 4, true);
        for (const s of [-1, 1]) { const a = [s * .12, -.35, 0], b = [s * .5, .45, .04], c = [s * .3, 1.15, .06], d = [s * .08, .55, 0]; M.faces([a, b, c, d], [0, 1, 3, 1, 2, 3]); M.line([a, b, c, d], 0, true); } });

    // ---------- Houses by the water ----------
    // A wooden house, gable end to the front: white trim at the corners and round the windows, a door, a chimney.
    // turf: a grass roof, drawn green, as on the old cabins.
    const house = (M, { w, d, h, up, turf, win }) => {
        M.box(0, 0, 0, w, h, d, 0); gable(M, w, d, h, up, .45, turf ? 3 : 0);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.line([[sx * (w / 2 + .03), 0, sz * (d / 2 + .03)], [sx * (w / 2 + .03), h, sz * (d / 2 + .03)]], 1);      // white corner boards
        M.line([[-w / 2 - .03, h, -d / 2 - .03], [w / 2 + .03, h, -d / 2 - .03]], 1);
        pane(M, 0, 0, -d / 2, 1.2, 2.3, 'z', 1);      // the door
        for (const x of win === 1 ? [-w * .28, w * .28] : [-w * .3, 0, w * .3]) if (Math.abs(x) > .9) pane(M, x, h > 4.5 ? h * .2 : h * .45, -d / 2, .9, 1.1, 'z', 4);
        if (h > 4.5) for (const x of [-w * .22, w * .22]) pane(M, x, h * .64, -d / 2, .8, 1, 'z', 4);
        if (h + up > 6.2) pane(M, 0, h + up * .3, -d / 2, .7, .9, 'z', 4);      // a little window up in the gable
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) pane(M, s * w / 2, h * .45, (i - 1) * d * .3, .9, 1.1, 'x', 4);
        M.box(w * .22, h + up * .4, d * .15, .7, up * .75 + .6, .7, 0);      // the chimney
        if (turf) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = (i / 3 - .5) * d * .9; M.line([[s * .3, h + up - .05, z], [s * (w / 2 + .3), h - .2, z + .25]], 3); }      // grass on the roof
    };
    make('fjordHouse0', M => house(M, { w: 7, d: 9, h: 3.4, up: 2.6, win: 2 }));
    make('fjordHouse1', M => house(M, { w: 6.5, d: 8, h: 5.4, up: 2.8, win: 2 }));
    make('fjordHouse2', M => house(M, { w: 5, d: 6, h: 2.8, up: 2.2, turf: true, win: 1 }));
    // A boathouse: long and low, standing on posts at the water's edge, the big doors facing the water.
    make('boathouse', M => {
        const w = 5.5, d = 10, h = 3.2; M.box(0, .8, 0, w, h, d, 0); gable(M, w, d, h + .8, 2.6, .4, 0);
        for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) M.line([[sx * w * .45, -2.2, sz * d * .45], [sx * w * .45, .8, sz * d * .45]], 10);      // the posts it stands on
        M.line([[-1.8, .8, -d / 2 - .04], [-1.8, 3.4, -d / 2 - .04], [1.8, 3.4, -d / 2 - .04], [1.8, .8, -d / 2 - .04]], 1); M.line([[0, .8, -d / 2 - .04], [0, 3.4, -d / 2 - .04]], 1);
        for (let i = 0; i < 5; i++) M.line([[-w / 2 - .03, .8 + i * .7, -d / 2], [-w / 2 - .03, .8 + i * .7, d / 2]], 0);      // the boards along its side
    });
    // A jetty: planks on posts, running out over the water, with a rowing boat tied up.
    make('jetty', M => {
        const L = 22, w = 2.6; for (let i = 0; i <= 11; i++) { const z = -i * L / 11; M.line([[-w / 2, 1, z], [w / 2, 1, z]], 0); for (const s of [-1, 1]) if (i % 2 === 0) M.line([[s * w / 2, 1, z], [s * w / 2, -3, z]], 10); }
        for (const s of [-1, 1]) M.line([[s * w / 2, 1, 0], [s * w / 2, 1, -L]], 0);
        M.line([[3.1, .3, -8.6], [3.9, .3, -10], [4.1, .3, -14], [3.9, .3, -18], [3.1, .3, -19.4], [2.3, .3, -18], [2.1, .3, -14], [2.3, .3, -10]], 2, true); M.line([[2.2, .3, -12], [4, .3, -12]], 2); M.line([[2.2, .3, -16], [4, .3, -16]], 2); M.line([[3.1, .3, -8.6], [1.3, 1, -9.5]], 1);      // the boat, and its rope
    });
    // A white wooden church, its tower and spire at the front.
    make('fjordChurch', M => {
        const w = 7, d = 13, h = 4.6; M.box(0, 0, 1.5, w, h, d, 0); gable(M, w, d, h, 3.2, .4, 0, 0, 1.5);
        M.box(0, 0, -6.2, 3.4, 9, 3.4, 0); const P = [[-1.9, 9, -7.9], [1.9, 9, -7.9], [1.9, 9, -4.5], [-1.9, 9, -4.5]], tip = [0, 17, -6.2]; M.faces([...P, tip], [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4]); for (const p of P) M.line([p, tip], 0); M.line(P, 0, true);
        M.line([[0, 17, -6.2], [0, 18.6, -6.2]], 4); M.line([[-.5, 18, -6.2], [.5, 18, -6.2]], 4);      // a gold cross on top
        pane(M, 0, 0, -7.9, 1.3, 2.6, 'z', 4); pane(M, 0, 6.2, -7.9, 1, 1.3, 'z', 4);
        for (const s of [-1, 1]) for (let i = 0; i < 4; i++) pane(M, s * w / 2, 1.4, -2.5 + i * 2.6, .9, 2, 'x', 4);
    });
    // A stave church: roof over roof, dark wood, carved dragon heads reaching out from the gables, a small spire on top.
    make('staveChurch', M => {
        const tiers = [[9, 9, 0, 3.2, 2], [6.4, 6.4, 3.2, 3, 2.1], [4, 4, 6.2, 2.6, 2], [2.2, 2.2, 8.8, 2, 1.6]];
        for (const [w, d, y, h, up] of tiers) { M.box(0, y, 0, w, h, d, 0); gable(M, w + 1, d + 1, y + h, up, .2, 0); placed(M, { yaw: Math.PI / 2 }, () => gable(M, d + 1, w + 1, y + h - .01, up, .2, 0)); }
        const top = 8.8 + 2 + 1.6, tip = [0, top + 4, 0]; M.line([[0, top, 0], tip], 0);
        for (const [w, , y, h, up] of tiers.slice(0, 3)) for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const e = (w + 1) / 2 + .2, b = [ax * e, y + h + up, az * e], m = [ax * (e + 1), y + h + up + .9, az * (e + 1)], hd = [ax * (e + 1.5), y + h + up + .7, az * (e + 1.5)]; M.line([b, m, hd], 4); M.line([m, [ax * (e + 1.25), y + h + up + 1.25, az * (e + 1.25)]], 4); }      // the dragon heads, gold
        pane(M, 0, 0, -4.5, 1.4, 2.4, 'z', 8); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI - Math.PI / 2, r = 4.8; M.line([[Math.sin(a) * r, 0, -4.5 - Math.cos(a) * .01], [Math.sin(a) * r, 1.4, -4.5]], 10); }
    });

    // ---------- On the water ----------
    // A coastal ship: black hull, white decks stacked up, a red funnel; lit windows in rows.
    make('coastShip', M => {
        const L = 42, B = 8.5, hull = z => { const t = (z + L / 2) / L, w = B / 2 * (t < .18 ? Math.sqrt(t / .18) : t > .9 ? 1 - (t - .9) / .1 * .25 : 1); return w; };
        const rings = [-3, 1.8, 3.2].map(y => Array.from({ length: 13 }, (_, i) => { const z = -L / 2 + i / 12 * L, w = hull(z) * (y < 0 ? .7 : 1); return [[-w, y, z], [w, y, z]]; }));
        for (const [k, R] of rings.entries()) { M.line(R.map(p => p[0]), 0); M.line(R.map(p => p[1]), 0); M.line([R[0][0], R[0][1]], 0); M.line([R[12][0], R[12][1]], 0); if (k) for (let i = 0; i < 13; i += 2) for (const s of [0, 1]) M.line([rings[k - 1][i][s], R[i][s]], 0); }
        const P = [], T = []; for (let i = 0; i < 13; i++) for (const k of [0, 1, 2]) P.push(...rings[k][i]); for (let i = 0; i < 12; i++) for (let k = 0; k < 2; k++) for (const s of [0, 1]) { const a = (i * 3 + k) * 2 + s, b = ((i + 1) * 3 + k) * 2 + s; T.push(a, b, b + 2, a, b + 2, a + 2); }
        for (const i of [0, 12]) for (let k = 0; k < 2; k++) { const a = (i * 3 + k) * 2; T.push(a, a + 1, a + 3, a, a + 3, a + 2); }      // the stern plate, and the stem
        for (let i = 0; i < 12; i++) { const a = (i * 3 + 2) * 2, b = a + 6; T.push(a, a + 1, b + 1, a, b + 1, b); } M.faces(P, T);      // the deck over the hull, bow to stern
        for (let x = -2; x <= 2.1; x += 1) M.line([[x, 2.1, L / 2 + .02], [x, 2.7, L / 2 + .02]], 4);      // lit windows across her stern
        for (const [y, len, z0] of [[3.2, 26, -9], [5.6, 20, -7], [8, 13, -5]]) { M.box(0, y, z0 + len / 2 - 4, B * .82, 2.4, len, 1); for (const s of [-1, 1]) for (let i = 0; i < Math.floor(len / 2); i++) M.line([[s * B * .41 * 1.01, y + 1, z0 - 3.5 + i * 2], [s * B * .41 * 1.01, y + 1.6, z0 - 3.5 + i * 2]], 4); for (let x = -2.6; x <= 2.7; x += 1.3) for (const z of [z0 - 4.02, z0 + len - 3.98]) M.line([[x, y + 1, z], [x, y + 1.6, z]], 4); }
        M.box(0, 10.4, 1, 2.6, 4, 3.6, 2); M.box(0, 14.4, 1, 2.7, .6, 3.7, 0);      // the red funnel with its black top
        M.line([[0, 3.2, L / 2 - 1], [0, 9, L / 2 - 4]], 0); M.line([[0, 3.2, -L / 2 + 2], [0, 12, -L / 2 + 8]], 0);      // mast and stay
    });
    // A kayak and its paddler, the paddle dipping one side and then the other.
    pose('kayak', 12, (M, u) => {
        const L = 5.2, hull = Array.from({ length: 9 }, (_, i) => { const z = (i / 8 - .5) * L, w = .38 * Math.sin(Math.PI * i / 8) + .02; return [w, z]; });
        for (const s of [-1, 1]) M.line(hull.map(([w, z]) => [s * w, .25, z]), 0); M.line(hull.map(([, z]) => [0, .45 - Math.abs(z) * .02, z]), 0);
        M.line([[0, .45, -.2], [0, 1.5, -.1]], 1); const hd = [0, 1.8, -.1]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = (i + 1) / 6 * TAU; M.line([[hd[0] + Math.cos(a) * .22, hd[1] + Math.sin(a) * .22, hd[2]], [hd[0] + Math.cos(b) * .22, hd[1] + Math.sin(b) * .22, hd[2]]], 1); }
        const a = Math.sin(u * TAU) * .9, c = Math.cos(a), s = Math.sin(a), half = 1.3, mid = [0, 1.15, -.45], e = [c * half, s * half * .55, Math.sin(u * TAU * 2) * .15];
        M.line([[mid[0] - e[0], mid[1] - e[1], mid[2] - e[2]], [mid[0] + e[0], mid[1] + e[1], mid[2] + e[2]]], 4);
        const sh = [[-.35, 1.45, -.1], [.35, 1.45, -.1]]; M.line(sh, 1); for (const k of [0, 1]) { const g = [mid[0] + (k ? 1 : -1) * e[0] * .4, mid[1] + (k ? 1 : -1) * e[1] * .4, mid[2] + (k ? 1 : -1) * e[2] * .4]; M.line([sh[k], [(sh[k][0] + g[0]) / 2, (sh[k][1] + g[1]) / 2 - .12, (sh[k][2] + g[2]) / 2 - .15], g], 1); }      // shoulders, and arms to the paddle
        for (const k of [-1, 1]) { const tip = [mid[0] + k * e[0], mid[1] + k * e[1], mid[2] + k * e[2]]; M.line([tip, [tip[0] + k * .25, tip[1] - .08, tip[2] - .1]], 2); }
    });

    // A longship under oar: dragon prow, curled stern, a red and white striped square sail, a row of shields along each side,
    // and the oars sweeping together, dipping in on the stroke and lifting clear on the way back.
    const shipBody = (M, sailUp, ghost = false) => {
        const Z = [-9, -7.2, -4.5, 0, 4.5, 7.2, 9], W = [.08, 1, 1.75, 2, 1.75, 1, .08], H = [2.8, 2.1, 1.7, 1.55, 1.7, 2.1, 2.8];
        M.loft(Z.map((z, k) => [[-W[k], H[k], z], [-W[k] * .85, H[k] * .5, z], [-W[k] * .4, H[k] * .12, z], [0, -.2, z], [W[k] * .4, H[k] * .12, z], [W[k] * .85, H[k] * .5, z], [W[k], H[k], z]]), 0, { caps: [false, false] });
        tube(M, [[0, 2.7, -8.9, .24], [0, 4, -9.7, .22], [0, 5.3, -9.7, .2], [0, 6.1, -9.2, .22]], 0, 5, { hoops: false });      // the prow, rising to the dragon's neck
        tube(M, [[0, 6.1, -9.2, .3], [0, 6.3, -9.9, .26], [0, 6.15, -10.6, .17]], 4, 5, { hoops: false });      // the head, gold
        M.line([[0, 6.25, -10.6], [0, 6.45, -11.2]], 4); M.line([[0, 6.05, -10.6], [0, 5.75, -11.1]], 4); M.line([[0, 6.5, -9.5], [0, 7.2, -9]], 4); M.line([[0, 6.45, -9.3], [0, 7, -8.6]], 4);      // jaws and horns
        tube(M, [[0, 2.7, 8.9, .22], [0, 4, 9.6, .2], [0, 4.9, 9.3, .15], [0, 5, 8.6, .1]], 0, 5, { hoops: false });      // the stern, curling back on itself
        M.line([[0, 1.2, -.4], [0, 11.6, -.4]], 10); M.line([[-4.8, 10.8, -.4], [4.8, 10.8, -.4]], 10);      // mast and yard
        if (ghost) { const sail = (x, y) => [x, y, -.45 - .7 * Math.sin((y - 4) / 6.8 * Math.PI) * Math.cos(x / 4.8 * Math.PI / 2)], cols = 6, rows = 3, rag = [0, .9, 2.1, .4, 1.6, .2, 1.2], P = [], T = [], holes = ['1,1', '4,1', '2,2', '5,0'];      // a ghost's sail: in rags, holed, the foot torn away
            for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) P.push(sail(-4.6 + i / cols * 9.2, 10.7 - j / rows * 6.6 + (j === rows ? rag[i] : 0)));
            for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (!holes.includes(i + ',' + j)) { const a = j * (cols + 1) + i; T.push(a, a + 1, a + cols + 2, a, a + cols + 2, a + cols + 1); } M.faces(P, T);
            M.line([0, 1, 2, 3, 4, 5, 6, 13, 20, 27, 26, 25, 24, 23, 22, 21, 14, 7, 0].map(k => P[k]), 0); for (const h of holes) { const [i, j] = h.split(',').map(Number), a = j * (cols + 1) + i; M.line([a, a + 1, a + cols + 2, a + cols + 1].map(k => P[k]), 0, true); }
            return; }
        if (sailUp) {
        const sail = (x, y) => [x, y, -.45 - .9 * Math.sin((y - 4) / 6.8 * Math.PI) * Math.cos(x / 4.8 * Math.PI / 2)], cols = 6, rows = 3, P = [], T = [];
        for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) P.push(sail(-4.6 + i / cols * 9.2, 10.7 - j / rows * 6.6));
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i; T.push(a, a + 1, a + cols + 2, a, a + cols + 2, a + cols + 1); } M.faces(P, T);
        M.line([0, 1, 2, 3, 4, 5, 6, 13, 20, 27, 26, 25, 24, 23, 22, 21, 14, 7, 0].map(k => P[k]), 1);      // the sail's edge
        for (let i = 0; i < 4; i++) { const x = -4.6 + (i * 2 + 1) * 9.2 / 7; for (let k = -1; k <= 1; k++) M.line(Array.from({ length: 7 }, (_, j) => sail(x + k * .38, 10.7 - j / 6 * 6.6)), 2); }      // red stripes, each a band of three strokes
        } else { tube(M, [[-4.6, 10.55, -.4, .32], [0, 10.5, -.4, .38], [4.6, 10.55, -.4, .32]], 1, 6, { hoops: [0, 1, 2] }); for (const x of [-2.6, 0, 2.6]) M.line(Array.from({ length: 7 }, (_, i) => { const a = i / 6 * TAU; return [x, 10.5 + Math.sin(a) * .4, -.4 + Math.cos(a) * .4]; }), 2); }      // the sail furled on its yard, tied with red bands
        const shield = (s, z, ink) => { const x = s * (1.98 + .05), y = 1.15; M.line(Array.from({ length: 9 }, (_, k) => { const a = k / 8 * TAU; return [x, y + Math.sin(a) * .45, z + Math.cos(a) * .45]; }), ink); M.line([[x, y - .45, z], [x, y + .45, z]], ink); M.line([[x, y, z - .45], [x, y, z + .45]], ink); };
        for (const s of [-1, 1]) for (let k = 0; k < 9; k++) shield(s, -4.8 + k * 1.2, [4, 2, 1][k % 3]);
    };
    pose('longship', 12, (M, u) => {
        shipBody(M, true);
        const sweep = Math.sin(u * TAU) * .42, dip = .3 + .14 * Math.cos(u * TAU), L = 6.2;
        for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const z = -4.2 + k * 1.2, w = 1.95 - Math.abs(z) * .03, piv = [s * w, 1.65, z + .6], d = [s * Math.cos(sweep) * Math.cos(dip), -Math.sin(dip), Math.sin(sweep) * Math.cos(dip)], tip = piv.map((v, i) => v + d[i] * L), mid = piv.map((v, i) => v + d[i] * (L - 1.3));
            M.line([[piv[0] - d[0] * 1.2, piv[1] - d[1] * 1.2 + .3, piv[2] - d[2] * 1.2], tip], 10); M.line([[mid[0], mid[1] + .22, mid[2]], [tip[0], tip[1] + .22, tip[2]], [tip[0], tip[1] - .22, tip[2]], [mid[0], mid[1] - .22, mid[2]]], 10); }      // oars, and their blades
    });
    // The draugr's ship: a longship of the dead, sail in rags, a crew of skeletons pulling slowly at the oars.
    pose('ghostLongship', 12, (M, u) => {
        shipBody(M, true, true);
        const sweep = Math.sin(u * TAU) * .3, dip = .3 + .1 * Math.cos(u * TAU), L = 6.2;
        for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const z = -3.6 + k * 1.44, w = 1.95 - Math.abs(z) * .03, piv = [s * w, 1.65, z + .6], d = [s * Math.cos(sweep) * Math.cos(dip), -Math.sin(dip), Math.sin(sweep) * Math.cos(dip)], tip = piv.map((v, i) => v + d[i] * L);
            M.line([[piv[0] - d[0] * 1.2, piv[1] - d[1] * 1.2 + .3, piv[2] - d[2] * 1.2], tip], 0);      // the oar
            const bx = s * 1.05, bz = z + .3 - sweep * .5, hand = [piv[0] - d[0] * 1.1, piv[1] - d[1] * 1.1 + .3, piv[2] - d[2] * 1.1];
            M.line(Array.from({ length: 7 }, (_, i) => { const a = i / 6 * TAU; return [bx + Math.cos(a) * .22, 2.75 + Math.sin(a) * .26, bz]; }), 1);      // a skull
            M.line([[bx, 2.48, bz], [bx, 1.6, bz + .15]], 1); for (const y of [2.25, 2.05, 1.85]) M.line([[bx - .28, y, bz + .05], [bx, y + .06, bz], [bx + .28, y, bz + .05]], 1);      // the spine and ribs
            M.line([[bx, 2.35, bz], hand], 1); }      // a bony arm on the oar
    });
    // A portaledge: a big-wall climbers' hanging tent. A slung platform with a box tent on it, lamp-lit doorway facing out, straps up to the anchor and a haul bag hanging below. -z is the wall side.
    make('portaledge', M => { const X = 1.1, Z0 = 0, Z1 = 1.4, floor = [[-X, 0, Z0], [X, 0, Z0], [X, 0, Z1], [-X, 0, Z1]];
        M.faces(floor, [0, 1, 2, 0, 2, 3]); M.line(floor, 1, true);
        const top = [[-X, 1.15, Z0], [X, 1.15, Z0], [X, .95, Z1], [-X, .95, Z1]], P = [...floor, ...top]; M.faces(P, [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7, 4, 5, 6, 4, 6, 7]);      // the tent, closed all round
        M.line(top, 0, true); for (let i = 0; i < 4; i++) M.line([floor[i], top[i]], 0);
        M.line([[-.4, .05, Z1 + .01], [-.4, .55, Z1 + .01], [-.25, .72, Z1 + .01], [0, .78, Z1 + .01], [.25, .72, Z1 + .01], [.4, .55, Z1 + .01], [.4, .05, Z1 + .01]], 4); M.line([[0, .1, Z1 + .01], [0, .74, Z1 + .01]], 4);      // the lit doorway
        const hang = [0, 2.5, .25]; for (const c of floor) M.line([c, hang], 1); M.line([hang, [0, 9, .1]], 1);      // straps to the anchor, the rope above
        M.line([[0, 0, .7], [0, -1, .7]], 1); M.box(0, -1.55, .7, .5, .55, .5, 2); });      // the haul bag

    // A longship drawn up on the shore: sail furled, oars shipped.
    make('longshipMoored', M => shipBody(M, false));
    // A Viking longhouse: low timber walls bowed out like a hull, a great turf roof sweeping down almost to the ground, crossed dragon heads at each gable.
    make('longhouse', M => { const D = 9, N = 5, zs = Array.from({ length: N }, (_, k) => -D + k / (N - 1) * 2 * D), wd = z => 2.9 * (1 - .16 * (z / D) ** 2), rd = z => 5.3 - .5 * (z / D) ** 2;
        M.loft(zs.map(z => { const w = wd(z); return [[-w, 0, z], [-w, 1.55, z], [w, 1.55, z], [w, 0, z]]; }), 0, { caps: [true, true] });      // the walls
        M.loft(zs.map(z => { const w = wd(z) + .45, r = rd(z); return [[-w, 1.25, z], [0, r, z], [w, 1.25, z]]; }), 3, { caps: [true, true] });      // the turf roof
        for (const s of [-1, 1]) { const z = s * D, r = rd(z); M.line([[0, r - .2, z + s * .05], [-.5, r + .6, z + s * .3], [-.9, r + 1.4, z + s * .2], [-.7, r + 1.7, z + s * .5]], 4); M.line([[0, r - .2, z + s * .05], [.5, r + .6, z + s * .3], [.9, r + 1.4, z + s * .2], [.7, r + 1.7, z + s * .5]], 4); }      // crossed dragon heads on the gables
        pane(M, 0, 0, -D * (1 - .002), 1.1, 1.45, 'z', 4); pane(M, 0, 0, D * (1 - .002), 1.1, 1.45, 'z', 4);      // a door at each end
        for (const s of [-1, 1]) { const x = s * wd(0) * 1.003; M.line([[x, .5, -3], [x, .5, 3]], 10); }      // a strake along each side
        tube(M, [[1.2, rd(-2) * .9, -2, .22], [1.2, rd(-2) * .9 + 1.1, -2, .18]], 10, 5, { hoops: false }); });      // the smoke hole's chimney
    // A rack for drying fish: three A-frame poles, two bars, and rows of fish hanging head down.
    make('fishRack', M => { const L = 5;
        for (const z of [-L, 0, L]) { M.line([[-1.2, 0, z], [0, 3.4, z], [1.2, 0, z]], 10); }
        M.line([[0, 3.4, -L - .4], [0, 3.4, L + .4]], 10); M.line([[0, 2.3, -L - .2], [0, 2.3, L + .2]], 10);
        for (const y of [3.4, 2.3]) for (let k = 0; k < 9; k++) { const z = -L + .5 + k * (2 * L - 1) / 8; M.line([[0, y, z], [0, y - .45, z + .1], [0, y - .8, z], [0, y - .95, z + .14], [0, y - .95, z - .14], [0, y - .8, z], [0, y - .45, z - .1], [0, y, z]], 1); } });
    // A puffin: a stout little body, a round head, a huge striped beak of red and yellow, orange feet trailing, short wings whirring.
    pose('puffin', 6, (M, u) => { const f = Math.sin(u * TAU), up = f * .5;
        tube(M, [[0, 0, .7, .08], [0, .02, .35, .26], [0, .04, -.2, .3], [0, .1, -.55, .22]], 0, 6, { hoops: [1, 2] });
        tube(M, [[0, .12, -.55, .2], [0, .18, -.78, .21], [0, .16, -.95, .14]], 0, 6, { hoops: false });
        M.line([[0, .3, -.95], [0, .12, -1.32], [0, -.02, -.95]], 2, true); M.line([[0, .26, -1.02], [0, .05, -1.02]], 4); M.line([[0, .2, -1.13], [0, .09, -1.13]], 4);      // the beak, red with yellow bands
        for (const s of [-1, 1]) { M.line(Array.from({ length: 5 }, (_, i) => [s * .15, .22 + Math.sin(i / 5 * TAU) * .05, -.84 + Math.cos(i / 5 * TAU) * .05]), 1, true);      // eyes
            M.line([[s * .2, .1, -.35], [s * .75, .1 + up * .7, -.2], [s * 1.15, .08 + up, .05], [s * .7, .05 + up * .5, .2], [s * .2, .05, .1]], 0);      // short pointed wings
            M.line([[s * .08, -.18, .45], [s * .1, -.2, .8], [s * .16, -.16, .9], [s * .04, -.2, .9]], 8); } });      // orange feet trailing
    // A rock shelf jutting from partway up a cliff face, broad enough for a little farm: its back runs into the cliff, its underside tapers away.
    make('cliffLedge', M => { const r = stream(7480), ring = (y, j) => [[-9 + j * .6, y, -7 + j], [-4, y, -8.4 + j * 1.1], [2, y, -8 + j], [7.5 - j * .5, y, -6.5 + j * .8], [9.5 - j * .5, y, 1], [9, y, 9], [-9.5, y, 9], [-10 + j * .5, y, 0]];
        M.loft([ring(-14, 6), ring(-6, 2.5), ring(-1.5, .6), ring(.3, 0)], 0, { caps: [false, true] });
        for (let i = 0; i < 5; i++) { const x = -7 + r() * 14, y0 = -1.8 - r() * 3; M.line([[x, y0, -7.6 + Math.abs(x) * .05], [x + (r() - .5) * 1.4, y0 - 3 - r() * 3, -6.6]], 0); }      // cracks under the lip
        for (let i = 0; i < 7; i++) { const x = -8 + i * 2.6; M.line([[x, .3, -6.6 - (i % 2) * .3], [x, 1.3, -6.6 - (i % 2) * .3]], 10); } M.line([[-8, 1.1, -6.6], [7.6, 1.1, -6.9]], 10);      // a fence along the edge
        const J = [[.3, 0], [-1.5, .6], [-6, 2.5], [-14, 6]], face = y => { for (let i = 1; i < J.length; i++) if (y >= J[i][0]) { const t = (y - J[i - 1][0]) / (J[i][0] - J[i - 1][0]); return -8.2 + (J[i - 1][1] + (J[i][1] - J[i - 1][1]) * t) * 1.08 - .15; } return -8.2 + 6 * 1.08 - .15; };
        for (const x of [-6.4, -5.6]) M.line(Array.from({ length: 12 }, (_, k) => { const y = .3 - k * 1.3; return [x, y, face(y)]; }), 10); for (let y = -.5; y > -14; y -= .9) M.line([[-6.4, y, face(y)], [-5.6, y, face(y)]], 10); });      // and the ladder down the face, the only way up
    // A fish-farm pen: a floating ring with a handrail on posts round it, the net hanging down inside.
    make('fishPen', M => { const n = 28, R = 7, ring = (r, y) => Array.from({ length: n }, (_, k) => { const a = k / n * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
        M.line(ring(R, .15), 0, true); M.line(ring(R + .5, .15), 0, true); M.line(ring(R + .25, 1.1), 0, true);
        for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; M.line([[Math.cos(a) * (R + .25), .15, Math.sin(a) * (R + .25)], [Math.cos(a) * (R + .25), 1.1, Math.sin(a) * (R + .25)]], 0); }
        M.line([[0, .15, 0], [0, 2.4, 0]], 0); M.line(ring(.25, 2.4), 2, true); });      // and a little marker post in the middle
    // The farm's feed barge: a squat hull with a cabin, a tall feed silo and a mast.
    make('feedBarge', M => { M.box(0, -.4, 0, 6, 1.8, 11, 0); M.box(0, 1.4, 2.6, 5, 2.6, 4.6, 0); M.box(0, 1.4, -2.4, 3.6, 4.8, 3.6, 2);
        for (let k = 0; k < 3; k++) pane(M, -1.5 + k * 1.5, 2.4, .3 - .01, .9, .8, 'z', 4); for (const x of [-2.51, 2.51]) for (let k = 0; k < 2; k++) pane(M, x, 2.4, 1.6 + k * 2, .9, .8, 'x', 4);
        M.line([[1.6, 4, 3.6], [1.6, 7.5, 3.6]], 0); M.line([[1, 6.8, 3.6], [2.2, 6.8, 3.6]], 0); M.line([[-2.9, 1.4, -5.4], [2.9, 1.4, -5.4]], 2); });
    // A cable-car station: a squat house with a big open front where the cable comes in round its wheel.
    make('cableStation', M => { M.box(0, 0, 1.5, 7, 4.2, 6, 0); gable(M, 7, 6, 4.2, 1.4, .4, 0, 0, 1.5); M.box(0, 3, -2.2, 6, 3.4, 1.6, 2);
        M.line(Array.from({ length: 12 }, (_, k) => { const a = k / 12 * TAU; return [Math.cos(a) * 2.2, 4.6 + Math.sin(a) * .1, -2.2 + Math.sin(a) * 2.2]; }), 1, true);      // the bull wheel
        for (let k = 0; k < 3; k++) pane(M, -2 + k * 2, 1.4, -1.51, 1.2, 1.2, 'z', 4); pane(M, 0, 0, 4.51, 1.4, 2.2, 'z', 4); });
    // A cable-car cabin: a box with big windows all round, hung from its arm.
    make('gondola', M => { M.box(0, -4.2, 0, 3, 2.6, 4, 0); M.box(0, -1.6, 0, 3.2, .25, 4.2, 2);
        for (const x of [-1.51, 1.51]) for (let k = 0; k < 2; k++) pane(M, x, -3.4, -.9 + k * 1.8, 1.3, 1.3, 'x', 4); for (const z of [-2.01, 2.01]) pane(M, 0, -3.4, z, 2, 1.3, 'z', 4);
        M.line([[0, -1.35, 0], [0, 0, 0]], 1); M.line([[-.6, 0, 0], [.6, 0, 0]], 1); });
    // A skerry light: a little red iron tower with a white band on its rock, the lantern on top, and the keeper's white cottage beside it.
    make('skerryLight', M => { const r = stream(57), rock = (w, y) => M.ring(0, y, 0, w, 9).map(([x, v, z]) => [x * (.85 + r() * .3), v, z * (.85 + r() * .3)]);
      M.loft([rock(9, -3), rock(8, .6), rock(6, 1.6), rock(3, 2.1)], 0);
      M.loft([[2, 1.3], [5, 1.15], [8.5, 1]].map(([y, w]) => M.ring(0, y, 0, w, 8)), 2); M.line(M.ring(0, 4.6, 0, 1.17, 8), 1, true); M.line(M.ring(0, 5.6, 0, 1.13, 8), 1, true);      // the red tower, its white band
      M.loft([M.ring(0, 8.5, 0, 1.6, 10), M.ring(0, 8.75, 0, 1.6, 10)], 0); M.line(M.ring(0, 9.5, 0, 1.6, 10), 0, true); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; M.line([[Math.cos(a) * 1.6, 8.75, Math.sin(a) * 1.6], [Math.cos(a) * 1.6, 9.5, Math.sin(a) * 1.6]], 0); }      // the gallery and its rail
      M.loft([M.ring(0, 8.75, 0, .75, 8), M.ring(0, 10.2, 0, .75, 8)], 4); M.loft([M.ring(0, 10.2, 0, 1, 8), M.ring(0, 10.8, 0, .5, 8), M.ring(0, 11.1, 0, .04, 8)], 2);      // the lantern, the red cap
      M.box(4.2, 1.6, 1.2, 3.4, 2.2, 3, 1); gable(M, 3.4, 3, 3.8, 1.3, .25, 2, 4.2, 1.2); pane(M, 4.2, 2.3, -.31, .8, .8, 'z', 4); pane(M, 2.49, 2.3, 1.2, .8, .8, 'x', 4);
    });
    // A slab of smooth shore rock carved with figures and painted red: elk with their antlers, boats with their crews, hunters, a sun. It slopes down towards the water at -z.
    make('carvingSlab', M => { const r = stream(64), top = (u, v) => [u, .64 + v * .22, v], N = 14, edge = (k, s) => { const a = k / N * TAU, q = 1 + (r() - .5) * .18 * s; return [Math.cos(a) * 7.5 * q, Math.sin(a) * 5.2 * q]; };
        const outline = Array.from({ length: N }, (_, k) => edge(k, 1)); M.loft([outline.map(([u, v]) => [u * 1.06, -.4, v * 1.06]), outline.map(([u, v]) => [u, .2 + v * .22, v]), outline.map(([u, v]) => [u * .97, .6 + v * .22, v * .97])], 0, { hoops: [1, 2] });
        const L = pts => M.line(pts.map(([u, v]) => top(u, v)), 2);
        const elk = (u, v, s, d = 1) => { const x = q => u + q * s * d; L([[x(-.8), v], [x(.8), v + .05]]); for (const q of [-.65, -.45, .55, .75]) L([[x(q), v + (q > 0 ? .04 : 0)], [x(q + .05), v - .75 * s]]); L([[x(.8), v + .05], [x(1.1), v + .6 * s], [x(1.45), v + .5 * s]]);
            L([[x(1.1), v + .6 * s], [x(.95), v + 1.1 * s], [x(.75), v + 1.3 * s]]); L([[x(.95), v + 1.1 * s], [x(1.2), v + 1.35 * s]]); L([[x(1.15), v + .65 * s], [x(1.35), v + 1.05 * s], [x(1.55), v + 1.2 * s]]); L([[x(-.8), v], [x(-1), v - .25 * s]]); };
        const boat = (u, v, s, crew) => { L(Array.from({ length: 9 }, (_, i) => { const t = i / 8 * 2 - 1; return [u + t * 1.6 * s, v - .35 * s * (1 - t * t)]; })); L([[u - 1.6 * s, v], [u - 1.9 * s, v + .4 * s]]); L([[u + 1.6 * s, v], [u + 1.85 * s, v + .45 * s], [u + 2.05 * s, v + .35 * s]]); for (let i = 0; i < crew; i++) { const x = u + (i - (crew - 1) / 2) * .38 * s; L([[x, v - .25 * s], [x, v + .35 * s]]); } };
        const man = (u, v, s, bow) => { L([[u, v], [u, v + .7 * s]]); L([[u - .3 * s, v - .55 * s], [u, v], [u + .3 * s, v - .55 * s]]); L(Array.from({ length: 7 }, (_, i) => { const a = i / 6 * TAU; return [u + Math.cos(a) * .14 * s, v + .85 * s + Math.sin(a) * .14 * s]; })); if (bow) { L([[u, v + .5 * s], [u + .55 * s, v + .55 * s]]); L(Array.from({ length: 6 }, (_, i) => { const a = -.9 + i / 5 * 1.8; return [u + .55 * s + Math.cos(a) * .4 * s, v + .55 * s + Math.sin(a) * .4 * s]; })); } else L([[u - .35 * s, v + .75 * s], [u, v + .5 * s], [u + .35 * s, v + .75 * s]]); };
        elk(-3.6, 1.6, .9); elk(-1.2, 2.4, .75); elk(-4.2, -1.2, .7, -1); boat(2.6, 2.2, .9, 4); boat(1.2, -2.6, .75, 3); man(-1.5, -1.6, 1, true); man(.4, .1, .9, false); man(4.6, -.8, .8, false);
        L(Array.from({ length: 11 }, (_, i) => { const a = i / 10 * TAU; return [4.4 + Math.cos(a) * .6, 1.4 + Math.sin(a) * .6]; })); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; L([[4.4 + Math.cos(a) * .8, 1.4 + Math.sin(a) * .8], [4.4 + Math.cos(a) * 1.1, 1.4 + Math.sin(a) * 1.1]]); } });      // and the sun
    // A base jumper in free fall, belly down, arms and legs spread; and the same jumper under an open canopy, a ram-air wing of cells on its lines.
    make('skydiver', M => { M.line([[0, 0, -.75], [0, 0, .35]], 0); for (const s of [-1, 1]) { M.line([[0, 0, -.55], [s * .55, .1, -.75], [s * 1, .2, -1.05]], 0); M.line([[0, 0, .35], [s * .4, .1, .9], [s * .6, .2, 1.35]], 0); }
        M.line(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU; return [Math.cos(a) * .2, .05 + Math.sin(a) * .06, -.98 + Math.sin(a) * .2]; }), 1); });
    make('paraCanopy', M => { const n = 7, W = 3.6, C = 1.4, arc = x => 4.8 + .7 * Math.cos(x / W * Math.PI / 2), row = z => Array.from({ length: n + 1 }, (_, i) => { const x = (i / n * 2 - 1) * W; return [x, arc(x) + (z < 0 ? .15 : 0), z]; });
        const F = row(-C), B = row(C), P = [...F, ...B.slice().reverse()], tris = []; for (let i = 0; i < n; i++) { const a = i, b = i + 1, c = 2 * n + 1 - (i + 1), d = 2 * n + 1 - i; tris.push(a, b, c, a, c, d); } M.faces(P, tris); M.line(F, 0); M.line(B, 0); M.line([F[0], B[0]], 0); M.line([F[n], B[n]], 0);
        for (let i = 1; i < n; i++) M.line([F[i], B[i]], 0);      // the cells
        for (const i of [0, 2, 5, 7]) for (const q of [F[i], [B[i][0], B[i][1], 0]]) M.line([q, [0, .1, 0]], 1);      // the lines down to the harness
        M.line([[0, .1, 0], [0, -1.2, 0]], 1); M.line([[-.25, -2, .2], [0, -1.2, 0], [.25, -2, .2]], 1); M.line(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU; return [Math.cos(a) * .18, .35 + Math.sin(a) * .18, 0]; }), 1); });
    // A floatplane: a high-winged bush plane on two floats, the propeller turning.
    pose('floatplane', 8, (M, u) => { const ring = (z, w, h, y = 0, n = 8) => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * TAU; return [Math.cos(a) * w, y + Math.sin(a) * h, z]; });
        M.loft([ring(-4.4, .45, .45, .1), ring(-3.8, .8, .85, .1), ring(-1, .85, 1, .15), ring(1.5, .6, .7, .3), ring(4.4, .12, .2, .6)], 0, { hoops: [1, 2], caps: true });
        for (const sx of [-1, 1]) M.line([[sx * .82, .45, -3.2], [sx * .86, .55, -1.3], [sx * .8, .1, -1.3], [sx * .78, .05, -3.1]], 5, true);      // the cabin windows
        const W = [[-6.6, 1.15, -2.3], [6.6, 1.15, -2.3], [6.6, 1.05, -.6], [-6.6, 1.05, -.6]]; M.faces(W, [0, 1, 2, 0, 2, 3]); M.line(W, 0, true); M.line([[-6.6, 1.1, -1.9], [6.6, 1.1, -1.9]], 1);      // the wing, a white stripe along it
        for (const sx of [-1, 1]) { M.line([[sx * .7, -.4, -2], [sx * 3.2, 1.05, -1.7]], 1); M.line([[sx * .7, -.4, -1.2], [sx * 3.2, 1.05, -1]], 1);
            M.loft([[-4.2, .05, .02], [-3.4, .3, .3], [-1, .36, .38], [2.2, .28, .3], [3.2, .1, .12]].map(([z, w, h]) => ring(z, w, h, -2.5, 6).map(([x, y, zz]) => [x + sx * 1.6, y, zz])), 1, { hoops: [2] });      // the floats
            for (const z of [-2.6, .2]) M.line([[sx * 1.6, -2.15, z], [sx * .6, -.55, z * .7]], 1); }
        const fin = [[0, .5, 3.4], [0, 2.4, 4.3], [0, 2.4, 4.7], [0, .6, 4.5]]; M.faces(fin, [0, 1, 2, 0, 2, 3]); M.line(fin, 0, true); const tp = [[-2.3, .55, 3.9], [2.3, .55, 3.9], [2.3, .55, 4.6], [-2.3, .55, 4.6]]; M.faces(tp, [0, 1, 2, 0, 2, 3]); M.line(tp, 0, true);
        for (const s of [0, .5]) { const a = (u + s) * TAU, c = Math.cos(a), d = Math.sin(a); M.line([[c * .12, .1 + d * .12, -4.6], [c * 1.2, .1 + d * 1.2, -4.62]], 1); }
        M.line(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return [Math.cos(a) * 1.2, .1 + Math.sin(a) * 1.2, -4.64]; }), 1, true); });
    // A kraken's tentacle rising out of the water, curling over towards its front (-z), the curl slowly tightening and easing; suckers along the inside.
    pose('krakenArm', 16, (M, u) => { const N = 16, Len = 19, c = .75 + .25 * Math.sin(u * TAU), pts = [], sk = []; let y = -3, z = 0;
        for (let i = 0; i <= N; i++) { const t = i / N, th = .25 * t + c * 4.4 * Math.pow(t, 2.4), w = .07 + 1.45 * Math.pow(1 - t, .9), x = .9 * Math.sin(u * TAU + t * 3) * Math.pow(t, 1.5);
            pts.push([x, y, z, w]); if (i > 1 && i < N - 1) sk.push([x, y, z, w, th]); y += Math.cos(th) * Len / N; z -= Math.sin(th) * Len / N; }
        tube(M, pts, 0, 6, { hoops: [0] });
        for (const [x, y, z, w, th] of sk) { const ny = -Math.sin(th), nz = -Math.cos(th), r = Math.max(.12, w * .32); M.line(Array.from({ length: 5 }, (_, j) => { const a = j / 5 * TAU; return [x + Math.cos(a) * r, y + ny * w * 1.02 + Math.sin(a) * r * Math.cos(th), z + nz * w * 1.02 - Math.sin(a) * r * Math.sin(th) * 0]; }), 1, true); } });      // suckers on the inner side
    // The kraken's head breaking the surface: a great dome, and an eye either side of its front, yellow with a slit.
    make('krakenHead', M => { const ring = (y, r) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r * 1.15]; });
        M.loft([ring(-4, 6.4), ring(-.5, 6.8), ring(3, 6.5), ring(6.2, 5.3), ring(8.8, 3.3), ring(10.2, .6)], 0, { caps: true, hoops: [1, 3], posts: 3 });
        for (const sd of [-1, 1]) { const a = sd * .62, R = 6.75 * Math.hypot(Math.sin(a), Math.cos(a) * 1.15) / Math.hypot(Math.sin(a), Math.cos(a)), nx = Math.sin(a), nz = -Math.cos(a) * 1.15, nl = Math.hypot(nx, nz), cx = Math.sin(a) * 6.7, cz = -Math.cos(a) * 6.7 * 1.15, cy = 1.6, tx = Math.cos(a), tz = Math.sin(a) * 1.15, tl = Math.hypot(tx, tz);
            const E = (f, g, out = .15) => [cx + tx / tl * f + nx / nl * out, cy + g, cz + tz / tl * f + nz / nl * out];
            M.line(Array.from({ length: 10 }, (_, j) => { const b = j / 10 * TAU; return E(Math.cos(b) * 1.9, Math.sin(b) * 1.35); }), 4, true); M.line(Array.from({ length: 8 }, (_, j) => { const b = j / 8 * TAU; return E(Math.cos(b) * 1.05, Math.sin(b) * .7); }), 4, true);
            M.line([E(-1, 0, .2), E(1, 0, .2)], 4); M.line([E(-2.4, 1.5), E(-.9, 2.25), E(.9, 2.25), E(2.4, 1.4)], 0); } });
    // A tall ship: a three-masted square-rigger under full sail, jibs out on the bowsprit, a yellow stripe and gunports along her side, a red pennant at each masthead.
    make('tallShip', M => { const sec = (z, w, h, k = 1) => [[-w, h, z], [-w * .92, h * .45, z], [-w * .5 * k, 0, z], [w * .5 * k, 0, z], [w * .92, h * .45, z], [w, h, z]];
        const hull = [sec(-12, .2, 3.6, .3), sec(-10.5, 1.5, 3.3, .6), sec(-7, 2.3, 3.1), sec(0, 2.5, 3), sec(7, 2.4, 3.1), sec(10.5, 2.1, 3.6), sec(11.6, 1.8, 3.8, .8)]; M.loft(hull, 0, { caps: true, hoops: [0, 6] });
        for (const sd of [-1, 1]) { M.line([[sd * 1.4, 2.4, -10.6], [sd * 2.25, 2.3, -7], [sd * 2.45, 2.25, 0], [sd * 2.35, 2.3, 7], [sd * 2.05, 2.6, 10.5]], 4); for (let z = -7; z <= 8; z += 2.5) { const w = sd * (2.45 - Math.abs(z) * .012) * 1.01; M.line([[w, 1.75, z - .35], [w, 1.75, z + .35], [w, 2.05, z + .35], [w, 2.05, z - .35]], 4, true); } }      // the stripe and the gunports
        M.line([[0, 3.4, -11.6], [0, 5.6, -17]], 0);      // the bowsprit
        const masts = [[-6.2, 17], [0, 19.5], [6, 15.5]];
        for (const [z, H] of masts) { M.line([[0, 3, z], [0, H, z]], 0); const yards = [[H * .32, 4.2], [H * .58, 3.4], [H * .8, 2.5]];
            for (let i = 0; i < 3; i++) { const [y, w] = yards[i], y2 = i < 2 ? yards[i + 1][0] - .5 : H - .9, top = y2 - .1, b = (top - y) * .25, wt = i < 2 ? yards[i + 1][1] : w * .7;
                M.line([[-w - .4, y, z], [w + .4, y, z]], 0);      // the yard
                const S = [[-wt, top, z], [wt, top, z], [w * .98, (y + top) / 2, z - b], [w, y + .2, z - b * .4], [-w, y + .2, z - b * .4], [-w * .98, (y + top) / 2, z - b]]; M.faces(S, [0, 1, 2, 0, 2, 5, 5, 2, 3, 5, 3, 4]); M.line(S, 1, true); }
            M.line([[0, H, z], [0, H - .5, z + 2.2], [0, H - 1, z]], 2, true); M.line([[0, H * .32, z + 4], [0, H, z]], 0); }      // the pennant; a stay running aft
        for (const [ty, by] of [[13, 5.4], [10, 4.6]]) { const J = [[0, ty, -6.4], [0, by + .3, -17 + (5.6 - by) * 2.4], [0, 3.8, -11.8]]; M.faces(J, [0, 1, 2]); M.line(J, 1, true); } });      // two jibs
    // ---------- High on the cliffs ----------
    // A tiny figure standing on the edge, arms up: someone has climbed all that way.
    const figure = (M, x, y, z, ink, up) => { M.line([[x, y, z], [x - .25, y + .9, z], [x, y + 1.7, z], [x + .25, y + .9, z], [x, y, z]], ink); M.line([[x - .55, y + (up ? 2.3 : 1), z], [x, y + 1.55, z], [x + .55, y + (up ? 2.3 : 1), z]], ink); M.line(Array.from({ length: 7 }, (_, k) => { const a = k / 6 * TAU; return [x + Math.cos(a) * .22, y + 2 + Math.sin(a) * .22, z]; }), ink); };
    // A pulpit of rock: a great square block standing out from the cliff top, its flat top level with the lip, a sheer face dropping far below.
    make('rockPulpit', M => {
        const r = stream(7400), ring = (y, j) => [[-6.2 + j, y, -5 + j * .4], [-2, y, -5.4 + j * .3], [2.4, y, -5.2 + j * .5], [6.1 - j, y, -4.8 + j * .4], [6.4 - j * .5, y, 2], [6, y, 9], [-6, y, 9], [-6.5 + j * .5, y, 1.5]];
        M.loft([ring(-36, 2.4), ring(-22, 1.2), ring(-9, .4), ring(.3, 0)], 0, { caps: [false, true] });
        for (let i = 0; i < 6; i++) { const x = -5 + r() * 10, y0 = -4 - r() * 26; M.line([[x, y0, -5.3], [x + (r() - .5) * 1.5, y0 - 3 - r() * 4, -5.3], [x + (r() - .5) * 2, y0 - 8 - r() * 4, -5.2]], 0); }      // cracks down the face
        M.line([[-6.2, .32, -5], [6.1, .32, -4.8]], 1); figure(M, .8, .3, -3.6, 2, true);
    });
    // A boulder wedged in a crack at the cliff top, hanging over the drop, with someone standing on it.
    make('wedgedBoulder', M => { const r = stream(7450);
        for (const s of [-1, 1]) { const ring = (y, j) => { const a = s * (1.55 + (y + 34) / 34 * .25 + j * .3), b = s * (6.5 + j); return [[a, y, -4.2 + j * .3], [(a + b) / 2, y, -4.6 + j * .4 + r() * .4], [b, y, -4 + j * .2], [b, y, 8], [a, y, 8]]; };
            M.loft([ring(-34, 1.6), ring(-20, .9), ring(-8, .3), ring(.3, 0)], 0, { caps: [false, true] });
            for (let i = 0; i < 3; i++) { const x = s * (3 + r() * 3), y0 = -5 - r() * 22; M.line([[x, y0, -4.5], [x + (r() - .5) * 1.4, y0 - 4 - r() * 4, -4.4]], 0); } }      // cracks down each face
        const R = 2, cy = -2.3, cz = -2.8, lat = [-.8, -.4, 0, .4, .8].map(t => t * Math.PI / 2);
        M.loft(lat.map(f => Array.from({ length: 9 }, (_, k) => { const a = k / 9 * TAU; return [Math.cos(a) * Math.cos(f) * R * (1 + .08 * Math.sin(3 * a)), cy + Math.sin(f) * R, cz + Math.sin(a) * Math.cos(f) * R]; })), 0, { caps: [true, true] });      // the boulder, a little lumpy
        figure(M, 0, cy + R * .95, cz, 2, true); });
    // A tongue of rock jutting straight out from the cliff top over the drop, thin and level, tipped up a little at the end.
    make('rockTongue', M => {
        const sec = (z, w, t, y) => [[-w, y, z], [-w * .8, y + t * .5, z], [0, y + t * .62, z], [w * .8, y + t * .5, z], [w, y, z], [w * .7, y - t * .5, z], [0, y - t * .6, z], [-w * .7, y - t * .5, z]];
        M.loft([sec(8, 3.4, 3.2, -1.6), sec(0, 2.6, 2.6, -1.3), sec(-6, 2.1, 1.9, -1), sec(-11, 1.7, 1.4, -.6), sec(-14.5, 1.3, 1, .1)], 0, { caps: [false, true] });
        M.loft([[[-3.4, -1.6, 8], [3.4, -1.6, 8], [2.6, -2.6, 0], [-2.6, -2.6, 0]], [[-4.5, -20, 9], [4.5, -20, 9], [3.8, -20, 1.5], [-3.8, -20, 1.5]]], 0, { caps: [false, false] });      // the rock it grows from, back into the cliff
        figure(M, 0, .65, -13.6, 4, true);
    });
    // A sea eagle: broad fingered wings held out flat, white head and tail, a yellow hooked beak; a slow beat now and then.
    pose('seaEagle', 12, (M, u) => {
        const beat = Math.sin(u * TAU) * .22, body = [[0, 0, -1.1], [.32, 0, -.5], [.36, 0, .3], [.2, 0, 1], [-.2, 0, 1], [-.36, 0, .3], [-.32, 0, -.5]];
        M.faces(body, [0, 1, 6, 1, 2, 5, 1, 5, 6, 2, 3, 4, 2, 4, 5]); M.line(body, 0, true);
        M.line([[0, .05, -1.1], [.2, .08, -1.5], [0, .1, -1.8], [-.2, .08, -1.5], [0, .05, -1.1]], 1); M.line([[0, .08, -1.8], [0, -.05, -2.05], [0, -.15, -1.9]], 4);      // white head, yellow beak
        M.line([[.2, 0, 1], [.5, 0, 1.9], [0, 0, 2.05], [-.5, 0, 1.9], [-.2, 0, 1]], 1);      // white tail, fanned
        for (const s of [-1, 1]) { const y = k => Math.sin(beat * (k / 3)) * k * s * s, W = [[.3, 0, -.6], [1.6, y(1.6) * .5, -.75], [3, y(3) * .5, -.55], [3.9, y(3.9) * .5, -.2], [3.6, y(3.6) * .5, .5], [2.2, y(2.2) * .5, .55], [.35, 0, .5]].map(([x, yy, z]) => [s * x, yy, z]);
            M.faces(W, [0, 1, 6, 1, 5, 6, 1, 2, 5, 2, 4, 5, 2, 3, 4]); M.line(W, 0, true); for (let f = 0; f < 4; f++) { const b = [s * (3.3 + f * .12), y(3.4) * .5, -.35 + f * .22], t = [s * (4.4 + f * .05), y(4.4) * .5, -.45 + f * .35]; M.line([b, t], 0); } }      // the fingered tips
    });
    MODELS.fjordWhale = MODELS.whale;      // the whale that breaches in the fjord: the same beast, its own name so it can keep closer in

    // ---------- The troll ----------
    // A great stone troll standing knee-deep in the fjord: hunched, long-armed, with a huge nose and small eyes,
    // moss and young pines growing on his head and shoulders. He breathes, slowly, and his eyes glint.
    {   const rings = (M, list, ink, n = 10) => M.loft(list.map(([y, rx, rz, x = 0, z = 0]) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [x + Math.cos(a) * rx, y, z + Math.sin(a) * rz]; })), ink, { caps: [true, true], hoops: true, posts: true });
        const limb = (M, pts, ink) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); const ux = dx / L, uy = dy / L, uz = dz / L, px = Math.abs(uy) < .9 ? [-uz, 0, ux] : [1, 0, 0], pl = Math.hypot(...px), p = px.map(v => v / pl), q = [uy * p[2] - uz * p[1], uz * p[0] - ux * p[2], ux * p[1] - uy * p[0]];
            M.loft([a, b].map((c, k) => { const r = k ? b[3] : a[3]; return Array.from({ length: 8 }, (_, j) => { const t = j / 8 * TAU; return [c[0] + (p[0] * Math.cos(t) + q[0] * Math.sin(t)) * r, c[1] + (p[1] * Math.cos(t) + q[1] * Math.sin(t)) * r, c[2] + (p[2] * Math.cos(t) + q[2] * Math.sin(t)) * r]; }); }), ink, { caps: [true, true], hoops: true, posts: true }); } };
        const pine = (M, x, y, z, h) => { M.line([[x, y, z], [x, y + h, z]], 10); for (let i = 0; i < 3; i++) { const yy = y + h * (.3 + i * .22), w = h * (.32 - i * .08); M.line([[x - w, yy, z], [x, yy + h * .24, z], [x + w, yy, z]], 3); M.line([[x, yy, z - w], [x, yy + h * .24, z], [x, yy, z + w]], 3); } };
        pose('stoneTroll', 8, (M, u) => {
            const br = Math.sin(u * TAU) * .35, r = stream(7300);
            for (const s of [-1, 1]) limb(M, [[s * 4.2, -2, 0, 3.4], [s * 4.6, 9, .5, 3.2], [s * 4.4, 15, -.6, 3.6]], 0);      // legs, the water at his knees
            rings(M, [[14, 6.5, 5], [19, 8.8, 6.8], [25 + br, 10.2, 8, 0, -.8], [30 + br, 9.8, 7.8, 0, -3], [33 + br, 7.6, 6.4, 0, -5.2]], 0, 12);      // the body, hunched far forward
            const hy = 31.6 + br, hz = -10; rings(M, [[hy - 2.4, 4.4, 4.2, 0, hz + .6], [hy + 1.4, 6.2, 5.6, 0, hz - .4], [hy + 4.6, 5.8, 5.2, 0, hz], [hy + 7, 3.6, 3.4, 0, hz + .4]], 0, 10);      // the head, slung low before the shoulders
            limb(M, [[0, hy + 2.4, hz - 5.4, 1.5], [0, hy + .2, hz - 9.4, 2.3], [0, hy - 2.8, hz - 10.6, 2.6], [0, hy - 4.6, hz - 9.8, 1.4]], 0);      // the great drooping nose
            for (const s of [-1, 1]) { pane(M, s * 2.3, hy + 3.1, hz - 5.6, .8, .5, 'z', 5); M.line([[s * 1.1, hy + 4.1, hz - 5.7], [s * 3.6, hy + 4.7, hz - 5.3]], 0); }      // small glinting eyes under heavy brows
            M.line([[-3.4, hy - 2.2, hz - 4.6], [-1.4, hy - 3.2, hz - 5.6], [1.4, hy - 3.2, hz - 5.6], [3.4, hy - 2.2, hz - 4.6]], 0); for (const s of [-1, 1]) M.line([[s * 2.2, hy - 2.9, hz - 5.2], [s * 2.4, hy - 1.4, hz - 5.3]], 1);      // the mouth, and two tusks
            for (const s of [-1, 1]) { limb(M, [[s * 5.6, hy + 3.6, hz + .4, 1.1], [s * 8, hy + 6.2, hz + 1.6, .45]], 0); }      // ears like horns
            for (const s of [-1, 1]) limb(M, [[s * 10.6, 30 + br, -3.6, 2.9], [s * 14, 21 + br * .5, -6.2, 2.4], [s * 13, 10.5, -11.4, 2.2], [s * 12.4, 5.2, -13.2, 3.2]], 0);      // the long bent arms, great fists near the water
            for (const s of [-1, 1]) for (let i = 0; i < 4; i++) M.line([[s * (10.6 + i * .9), 4.6, -15.4], [s * (10.8 + i * 1), 2.4, -15.8]], 0);
            for (let i = 0; i < 9; i++) { const a = (r() - .5) * 2.4, d = r(); const x = Math.sin(a) * (4 + d * 4.5), z = -1.5 + Math.cos(a) * 3 * d; pine(M, x, 33 + br + (1 - d) * 1.2, z, 2.6 + r() * 2.4); }      // young pines on his shoulders and back
            for (let i = 0; i < 5; i++) { const x = (r() - .5) * 6; pine(M, x, hy + 6.6 - Math.abs(x) * .3, hz + (r() - .5) * 2, 1.6 + r() * 1.6); }
            for (let i = 0; i < 12; i++) { const a = r() * TAU, y = 15 + r() * 16; M.line([[Math.cos(a) * 8.2, y, Math.sin(a) * 6.6 - 1], [Math.cos(a + .25) * 8.4, y + 1.5, Math.sin(a + .25) * 6.8 - 1]], 3); }      // moss on the stone
            for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = (i / 3 + u) * TAU; M.line(Array.from({ length: 13 }, (_, j) => { const t = j / 12 * TAU; return [s * 4.3 + Math.cos(t) * (4 + (i + u) * 2.5), .75, Math.sin(t) * (4 + (i + u) * 2.5)]; }), 1); }      // rings spreading on the water round his legs (he stands a little sunk: the water is here)
        });
    }
    // A double-ended car ferry: an open car deck between low bulwarks, cars and a lorry in two lanes, a tall side tower with rows of lit windows, the bridge spanning the deck on a pillar, a yellow funnel, ramps raised at both ends.
    make('carFerry', M => { const sec = w => [[-w, 1.6], [-w * .96, .2], [-w * .72, -.8], [0, -1.05], [w * .72, -.8], [w * .96, .2], [w, 1.6]];
        M.loft([[-11, 1.7], [-9.5, 2.7], [-6, 3.2], [0, 3.3], [6, 3.2], [9.5, 2.7], [11, 1.7]].map(([z, w]) => sec(w).map(([x, y]) => [x, y, z])), 0, { caps: true, hoops: [0, 3, 6] });
        M.line([[-1.7, .9, -11], [-2.7, .9, -9.5], [-3.2, .9, -6], [-3.3, .9, 0], [-3.2, .9, 6], [-2.7, .9, 9.5], [-1.7, .9, 11]], 2); M.line([[1.7, .9, -11], [2.7, .9, -9.5], [3.2, .9, -6], [3.3, .9, 0], [3.2, .9, 6], [2.7, .9, 9.5], [1.7, .9, 11]], 2);      // a red stripe round the hull
        M.box(-3, 1.6, 0, .3, 1, 18, 0);      // the port bulwark
        M.box(2.6, 1.6, 0, 1.2, 5, 13, 0); for (const X of [1.98, 3.22]) { for (const y of [2.9, 3.7, 4.4, 5.2]) M.line([[X, y, -6], [X, y, 6]], 5); for (let z = -5.5; z <= 5.6; z += 1.1) M.line([[X, 2.9, z], [X, 3.7, z]], 5), M.line([[X, 4.4, z], [X, 5.2, z]], 5); }      // the side tower and its windows
        M.box(-2.85, 1.6, 0, .5, 5, .6, 0); M.box(0, 6.6, 0, 6.8, 1.5, 2.6, 0); for (const z of [-1.31, 1.31]) M.line([[-3.2, 7.4, z], [3.2, 7.4, z]], 5); for (const x of [-3.41, 3.41]) M.line([[x, 7.4, -1.1], [x, 7.4, 1.1]], 5);      // the bridge across the deck on its pillar, windows all round
        M.line([[0, 8.1, 0], [0, 10.2, 0]], 0); M.line([[-.8, 9.6, 0], [.8, 9.6, 0]], 0);      // the mast
        M.box(2.6, 6.6, 4.2, 1, 2, 1.6, 4); M.line([[2.09, 8, 3.4], [3.11, 8, 3.4], [3.11, 8, 5], [2.09, 8, 5]], 0, true);      // the funnel, a dark band at its top
        for (const e of [-1, 1]) M.faces([[-1.6, 1.7, e * 11], [1.6, 1.7, e * 11], [1.6, 2.7, e * 11.9], [-1.6, 2.7, e * 11.9]], [0, 1, 2, 0, 2, 3]), M.line([[-1.6, 1.7, e * 11], [-1.6, 2.7, e * 11.9], [1.6, 2.7, e * 11.9], [1.6, 1.7, e * 11]], 0);      // the ramps, raised
        const C = [2, 4, 7, 1, 8, 5, 2, 7, 4, 1]; let n = 0;
        for (const x of [-1.95, -.35]) for (let z = -8; z < 7.5; z += 2.9) { const c = C[n++ % C.length]; if (x < -1 && z > -1 && z < 1) continue; M.box(x, 1.6, z, 1.2, .55, 2.3, c); M.box(x, 2.15, z + .15, 1.05, .42, 1.2, c); }      // two lanes of cars, a gap by the bridge pillar
        M.box(1.1, 1.6, -5, 1.4, 1.9, 5.5, 8); M.box(1.1, 1.6, -8.4, 1.3, 1.3, 1.4, 8); });      // a lorry in the inner lane

    // A hydro power station on its quay at the foot of a cliff, facing the water (-z): a tall concrete hall on a plinth that goes down into the fjord, tall lit windows, a door, two great pipe mouths in its back wall, a transformer yard to one side, the tailrace arch under the front.
    make('powerStation', M => { M.box(0, -5, .6, 16, 5, 10.2, 0); M.box(0, 0, 0, 14, 9.5, 8, 0); M.line([[-7, 10.1, -4], [7, 10.1, -4], [7, 10.1, 4], [-7, 10.1, 4]], 0, true); for (const [a, b] of [[[-7, 9.5, -4], [-7, 10.1, -4]], [[7, 9.5, -4], [7, 10.1, -4]], [[7, 9.5, 4], [7, 10.1, 4]], [[-7, 9.5, 4], [-7, 10.1, 4]]]) M.line([a, b], 0);      // plinth, hall and parapet
        for (let j = 0; j < 5; j++) { const x = -4.8 + j * 2.4; M.line([[x - .55, 2.2, -4.01], [x + .55, 2.2, -4.01], [x + .55, 8.2, -4.01], [x - .55, 8.2, -4.01]], 5, true); M.line([[x - .55, 5.2, -4.01], [x + .55, 5.2, -4.01]], 5); }      // tall windows
        M.line([[5.6, 0, -4.01], [5.6, 2.4, -4.01], [6.6, 2.4, -4.01], [6.6, 0, -4.01]], 4);      // a door
        M.line(Array.from({ length: 9 }, (_, k) => { const a = k / 8 * Math.PI; return [Math.cos(a) * 2.2, -1.2 + Math.sin(a) * 1.4, -4.61]; }), 0);      // the tailrace arch
        for (const x of [-3, 3]) M.line(Array.from({ length: 10 }, (_, k) => { const a = k / 10 * TAU; return [x + Math.cos(a) * 1.15, 3.2 + Math.sin(a) * 1.15, 4.01]; }), 0, true);      // the pipe mouths
        for (const z of [-2, 1]) { M.box(9.5, 0, z, 2, 2.2, 1.8, 0); for (const x of [8.9, 9.5, 10.1]) M.line([[x, 2.2, z], [x, 3.1, z]], 4), M.line([[x - .15, 2.8, z], [x + .15, 2.8, z]], 4); }      // the transformers, insulators on top
        M.line([[8, 0, -3.5], [11, 0, -3.5], [11, 0, 2.5], [8, 0, 2.5]], 4); });      // the yard's fence line
    // The valve house at the top of the pipes: a small concrete hut with a door and a little window.
    make('valveHouse', M => { M.box(0, 0, 0, 6, 3.6, 4.6, 0); M.line([[-3.2, 3.6, -2.5], [3.2, 3.6, -2.5], [3.2, 3.6, 2.5], [-3.2, 3.6, 2.5]], 0, true); M.line([[-.6, 0, -2.31], [-.6, 2.2, -2.31], [.6, 2.2, -2.31], [.6, 0, -2.31]], 4); M.line([[1.6, 1.6, -2.31], [2.4, 1.6, -2.31], [2.4, 2.4, -2.31], [1.6, 2.4, -2.31]], 5, true); });

    // A submarine, bow to -z, its hull's centre line at y 0: a long round hull tapering to the tail, the conning tower with diving planes and periscope masts, a cross of tail fins round the propeller, a white number on the tower.
    pose('submarine', 8, (M, u) => { const ring = (z, r) => Array.from({ length: 10 }, (_, k) => { const a = k / 10 * TAU; return [Math.cos(a) * r, Math.sin(a) * r * .95, z]; });
        M.loft([[-17, .35], [-16.2, 1.2], [-14.6, 1.7], [-11, 1.9], [0, 1.9], [8, 1.85], [12.5, 1.4], [15.5, .8], [17, .35]].map(([z, r]) => ring(z, r)), 0, { caps: true, hoops: [1, 3, 5, 7], posts: 3 });
        M.line([[0, 1.9, -15.5], [0, 1.9, 12]], 0);      // the deck line
        const T = [[-1.1, 1.7, -8.6], [1.1, 1.7, -8.6], [1.1, 1.7, -3], [-1.1, 1.7, -3]].map(([x, y, z]) => [x, y, z]), top = T.map(([x, y, z]) => [x * .85, 6.3, z + (z < -6 ? .9 : -.4)]);
        M.faces([...T, ...top], [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7, 4, 5, 6, 4, 6, 7]); for (let k = 0; k < 4; k++) M.line([T[k], top[k]], 0); M.line(top, 0, true); M.line(T, 0, true);      // the conning tower
        for (const q of [-1, 1]) { M.faces([[q * .9, 4.6, -7.2], [q * 3.2, 4.6, -6.9], [q * 3.2, 4.6, -6.1], [q * .9, 4.6, -5.4]], [0, 1, 2, 0, 2, 3]); M.line([[q * .9, 4.6, -7.2], [q * 3.2, 4.6, -6.9], [q * 3.2, 4.6, -6.1], [q * .9, 4.6, -5.4]], 0); }      // diving planes on the tower
        for (const [x, z, h] of [[0, -6.4, 9.6], [.35, -5.4, 8.8], [-.35, -4.6, 8.2]]) M.line([[x, 6.3, z], [x, h, z]], 0); M.line([[-.25, 9.6, -6.4], [.25, 9.6, -6.4], [.25, 9.3, -6.75]], 0);      // the periscopes and masts
        for (const [x, y] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const r = .9, P = [[x * .8, y * .8, 12.8], [x * 3.4, y * 3.4, 14.2], [x * 3.4, y * 3.4, 15.4], [x * .5, y * .5, 15.8]]; M.faces(P, [0, 1, 2, 0, 2, 3]); M.line(P, 0); }      // the tail fins
        const sp = u * TAU / 7; for (let b = 0; b < 7; b++) { const a = b / 7 * TAU + sp; M.line([[0, 0, 17.1], [Math.cos(a) * 1.4, Math.sin(a) * 1.4, 17.4]], 0); }      // the propeller
        for (const q of [-1, 1]) { const x = q * 1.0 + (q < 0 ? -.01 : .01); M.line([[x, 3.6, -6.6], [x, 4.4, -6.6 + q * .3], [x, 3.6, -6.6 + q * .6]], 1); M.line([[x, 3.6, -5.4], [x, 4.4, -5.4], [x, 4.4, -5.0], [x, 3.6, -5.0], [x, 3.6, -5.4]], 1); } });      // a white number on the tower

    // A fisherman in a little red rowing boat, oars shipped, sitting out over the side in his yellow oilskins with a rod, the tip nodding and the float bobbing.
    pose('fishingDory', 16, (M, u) => {
        const L = 5.4, N = 9, rings = [], bob = Math.sin(u * TAU);
        for (let i = 0; i < N; i++) { const f = i / (N - 1), e = 2 * f - 1, z = e * L / 2, w = 1.1 * Math.pow(Math.sin(Math.PI * f), .7) + .05, top = .75 + .28 * e * e, bot = .05 + .22 * e * e, mid = (top + bot) / 2;
            rings.push([[w, top, z], [w * .82, mid, z], [0, bot, z], [-w * .82, mid, z], [-w, top, z]]); }
        M.loft(rings, 0, { hoops: false, posts: false });
        for (const k of [0, 1, 3, 4]) M.line(rings.map(r => r[k]), 0);      // gunwales and chines
        for (const i of [2, 4, 6]) for (const k of [[0, 1], [4, 3]]) M.line([rings[i][k[0]], rings[i][k[1]]], 0);      // ribs
        for (const i of [3, 5]) M.line([rings[i][0], rings[i][4]], 0);      // thwarts
        M.line([rings[0][2], [0, rings[0][0][1] + .3, rings[0][0][2] - .12]], 0); M.line([rings[N - 1][2], [0, rings[N - 1][0][1] + .3, rings[N - 1][0][2] + .12]], 0);      // stem and stern posts
        for (const q of [-1, 1]) { const x = q * .95; M.line([[x, .86, -1.7], [x, .86, 1.9]], 10); M.line([[x - q * .02, .86, 1.9], [x - q * .14, .86, 2.6], [x + q * .14, .86, 2.6], [x + q * .02, .86, 1.9]], 10); }      // the oars, shipped
        M.line([[0, 1.0, 2.45], [0, 1.75, 2.45]], 10); M.box(0, 1.6, 2.45, .13, .17, .13, 8);      // a lantern on a pole at the stern
        const z0 = .6; M.box(0, .78, z0, .5, .7, .55, 4); M.box(0, 1.48, z0, .34, .34, .34, 1);      // body in oilskins, and his head
        const brim = Array.from({ length: 8 }, (_, i) => [Math.cos(i / 8 * TAU) * .36, 1.84 - (Math.cos(i / 8 * TAU) < 0 ? .1 : 0), z0 + Math.sin(i / 8 * TAU) * .36]); M.line(brim, 4, true); M.box(0, 1.82, z0, .3, .2, .3, 4);      // his sou'wester
        const hand = [.6, 1.12 + bob * .03, z0], tip = [2.5, 2.15 + bob * .18, z0 - .25], flt = [2.95, .2 + Math.sin(u * TAU * 2) * .05, z0 - .4];
        for (const q of [-1, 1]) M.line([[.05, 1.35, z0 + q * .27], [.38, 1.12, z0 + q * .2], hand], 4);      // arms out to the rod
        M.line([[.15, .95, z0], hand, tip], 10); M.line([tip, flt], 1);      // rod and line
        M.line([[flt[0], flt[1] + .14, flt[2]], [flt[0] + .07, flt[1], flt[2]], [flt[0], flt[1] - .06, flt[2]], [flt[0] - .07, flt[1], flt[2]]], 8, true); });      // the float

    // A salmon, leaping: a deep body, a forked tail, a fin on its back.
    make('leapSalmon', M => {
        const rings = [[-.62, .02], [-.45, .11], [-.15, .17], [.15, .15], [.4, .07], [.5, .04]].map(([z, r]) => Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * TAU) * r * .55, Math.sin(i / 6 * TAU) * r, z]));
        M.loft(rings, 0, { hoops: [1, 2, 3], posts: 1 }); const tail = [[0, 0, .48], [0, .28, .8], [0, .04, .66], [0, -.28, .8]]; M.faces(tail, [0, 1, 2, 0, 2, 3]); M.line(tail, 0, true);
        const fin = [[0, .16, -.12], [0, .32, .04], [0, .14, .14]]; M.faces(fin, [0, 1, 2]); M.line(fin, 0, true); M.line([[-.06, .06, -.42], [.06, .06, -.42]], 1); });

    // A cruise liner, towering in the fjord: a blue hull with a sharp bow, seven white decks stepping back from the bridge, rows of lit windows, orange lifeboats along her sides, a blue funnel aft.
    make('cruiseShip', M => {
        const L = 72, B = 12, hull = z => { const t = (z + L / 2) / L; return B / 2 * (t < .2 ? Math.sqrt(t / .2) : t > .93 ? 1 - (t - .93) / .07 * .2 : 1); };
        const rings = [-3, 1.5, 4.2].map(y => Array.from({ length: 17 }, (_, i) => { const z = -L / 2 + i / 16 * L, w = hull(z) * (y < 0 ? .75 : 1); return [[-w, y + (i === 0 ? .8 : 0), z], [w, y + (i === 0 ? .8 : 0), z]]; }));
        for (const [k, R] of rings.entries()) { M.line(R.map(p => p[0]), 0); M.line(R.map(p => p[1]), 0); M.line([R[0][0], R[0][1]], 0); M.line([R[16][0], R[16][1]], 0); if (k) for (let i = 0; i < 17; i += 4) for (const s of [0, 1]) M.line([rings[k - 1][i][s], R[i][s]], 0); }
        const P = [], T = []; for (let i = 0; i < 17; i++) for (const k of [0, 1, 2]) P.push(...rings[k][i]); for (let i = 0; i < 16; i++) for (let k = 0; k < 2; k++) for (const s of [0, 1]) { const a = (i * 3 + k) * 2 + s, b = ((i + 1) * 3 + k) * 2 + s; T.push(a, b, b + 2, a, b + 2, a + 2); }
        for (const i of [0, 16]) for (let k = 0; k < 2; k++) { const a = (i * 3 + k) * 2; T.push(a, a + 1, a + 3, a, a + 3, a + 2); }      // the stern plate, and the stem
        for (let i = 0; i < 16; i++) { const a = (i * 3 + 2) * 2, b = a + 6; T.push(a, a + 1, b + 1, a, b + 1, b); } M.faces(P, T);      // the deck over the hull, bow to stern
        for (const s of [0, 1]) M.line([rings[0][16][s], rings[1][16][s], rings[2][16][s]], 0); for (let x = -3.6; x <= 3.7; x += 1.2) M.line([[x, 2.2, L / 2 + .02], [x, 3.1, L / 2 + .02]], 4);      // her stern: the corners and a row of lit windows
        for (const s of [-1, 1]) M.line(Array.from({ length: 13 }, (_, i) => { const z = -L / 2 + 6 + i * 5; return [s * hull(z) * 1.01, 2.4, z]; }), 1);      // a white band along the hull
        const H = 2.2; for (let d = 0; d < 7; d++) { const y = 4.2 + d * H, front = -L / 2 + 14 + d * 2.2, back = L / 2 - 5 - (d > 4 ? (d - 4) * 6 : 0), len = back - front, w = B * (d < 6 ? .92 : .7);
            M.box(0, y, (front + back) / 2, w, H, len, 1);
            for (const s of [-1, 1]) for (let z = front + 1.2; z < back - .8; z += 1.9) M.line([[s * w / 2 * 1.01, y + .7, z], [s * w / 2 * 1.01, y + 1.5, z]], 4);      // lit windows
            for (let x = -w / 2 + 1; x < w / 2 - .5; x += 1.6) { M.line([[x, y + .7, front - .02], [x, y + 1.5, front - .02]], 4); M.line([[x, y + .7, back + .02], [x, y + 1.5, back + .02]], 4); } }
        const top = 4.2 + 7 * H; M.box(0, top - 2 * H, -L / 2 + 24.6, B + 3, .5, 3, 1);      // bridge wings
        for (const s of [-1, 1]) for (let i = 0; i < 7; i++) M.box(s * (B * .46 + .5), 6.6, -L / 2 + 22 + i * 5.4, .9, .9, 3.6, 8);      // lifeboats along her sides
        M.box(0, top, 13.5, 4.4, 5.5, 8, 7); M.box(0, top + 5.5, 13.5, 4.5, .5, 8.1, 0);      // the funnel, blue with a dark cap
        M.box(0, top, -L / 2 + 30, 1.4, 3, 1.4, 1); M.box(0, top + 3, -L / 2 + 30, 3.4, .5, .9, 1); });      // the radar mast

    // A sauna on the shore: a little red timber hut with a turf roof and a stove pipe, a glowing window, and a plank jetty on posts running out over the fjord to a ladder.
    make('saunaJetty', M => {
        M.box(0, -2.5, 0, 3.2, 2.5, 3, 0); M.box(0, 0, 0, 3.2, 2.2, 3, 0);      // footing and walls
        const roof = [[-1.9, 2.1, -1.8], [1.9, 2.1, -1.8], [1.9, 2.1, 1.8], [-1.9, 2.1, 1.8]], ridge = [[-1.9, 3.3, 0], [1.9, 3.3, 0]];
        M.faces([...roof, ...ridge], [0, 1, 5, 0, 5, 4, 3, 2, 5, 3, 5, 4]); M.line([roof[0], ridge[0], roof[3]], 3); M.line([roof[1], ridge[1], roof[2]], 3); M.line(ridge, 3); M.line([roof[0], roof[1]], 3); M.line([roof[3], roof[2]], 3);
        for (const s of [-1, 1]) M.faces([[s * 1.6, 2.2, -1.5], [s * 1.6, 2.2, 1.5], [s * 1.6, 3.15, 0]], [0, 1, 2]);      // gable ends
        M.line([[-.4, 0, -1.51], [-.4, 1.8, -1.51], [.4, 1.8, -1.51], [.4, 0, -1.51]], 1); M.line([[.8, .9, -1.51], [1.3, .9, -1.51], [1.3, 1.4, -1.51], [.8, 1.4, -1.51]], 8, true);      // door and glowing window
        M.line([[1, 2.6, .6], [1, 4.1, .6]], 1);      // the stove pipe
        for (const s of [-1, 1]) { M.line([[s * .8, .3, -1.5], [s * .8, .3, -10]], 10); for (const z of [-3, -6, -9.6]) M.line([[s * .8, .3, z], [s * .8, -3, z]], 10); }      // jetty sides and posts
        for (let z = -2; z > -10; z -= .8) M.line([[-.8, .3, z], [.8, .3, z]], 10);      // planks
        for (const s of [-1, 1]) M.line([[1.2 + s * .25, .3, -9.6], [1.2 + s * .25, -2.2, -9.6]], 1); for (let y = 0; y > -2.2; y -= .5) M.line([[.95, y, -9.6], [1.45, y, -9.6]], 1); });      // the ladder
    // Bathers: running out along the jetty, leaping off the end, swimming back to the ladder.
    const batherFig = (M, sh, hip, armL, armR, legL, legR, hy) => { M.box(0, hy, 0, .24, .26, .24, 0); M.line([[0, hy, 0], hip], 0); M.line([armL, sh, armR], 0); M.line([legL[0], hip, legR[0]], 0); M.line([legL[0], legL[1]], 0); M.line([legR[0], legR[1]], 0); M.line([[hip[0] - .12, hip[1] + .02, hip[2]], [hip[0] + .12, hip[1] + .02, hip[2]]], 2); };
    pose('batherRun', 8, (M, u) => { const a = Math.sin(u * TAU), b = Math.cos(u * TAU), sh = [0, 1.3, 0], hip = [0, .85, 0];
        batherFig(M, sh, hip, [-.2, 1.05, -a * .35], [.2, 1.05, a * .35], [[-.1, .45, a * .3], [-.1, b > 0 ? .15 : 0, a * .45]], [[.1, .45, -a * .3], [.1, b < 0 ? .15 : 0, -a * .45]], 1.42); });
    make('batherJump', M => batherFig(M, [0, 1.3, 0], [0, .85, 0], [-.45, 1.75, 0], [.45, 1.75, 0], [[-.25, .45, 0], [-.4, .05, 0]], [[.25, .45, 0], [.4, .05, 0]], 1.42));
    pose('batherSwim', 8, (M, u) => { const a = Math.sin(u * TAU) * .35; M.box(0, .05, 0, .24, .26, .24, 0);
        for (const s of [-1, 1]) M.line([[s * .15, .05, .1], [s * (.35 + a * .3), .05, -.2 - a], [s * .1, .05, -.45 - a * .5]], 0); });

    // An ice climber, facing the wall: helmet, bright jacket, an ice axe in each hand swinging in turn, crampons kicking in.
    pose('iceClimber', 16, (M, u) => { const a = .5 + .5 * Math.sin(u * TAU), b = 1 - a, hip = [0, .9, .05], sh = [0, 1.42, -.02];
        M.box(0, 1.5, -.02, .26, .26, .26, 0); M.box(0, 1.73, -.02, .3, .07, .3, 1); M.line([hip, sh], 0); M.line([[-.22, 1.38, -.02], [.22, 1.38, -.02]], 0);      // helmet, body, shoulders
        for (const [s, r] of [[-1, a], [1, b]]) { const hand = [s * .3, 1.55 + r * .55, -.22 - r * .08]; M.line([[s * .22, 1.38, -.02], [s * .3, 1.3 + r * .2, -.15], hand], 0);      // arms
            M.line([[hand[0], hand[1] - .12, hand[2] + .04], [hand[0], hand[1] + .3, hand[2] - .02], [hand[0], hand[1] + .3, hand[2] - .2]], 1); }      // the axes
        for (const [s, r] of [[-1, b], [1, a]]) { const knee = [s * .16, .55 + r * .15, -.18], foot = [s * .2, .12 + r * .25, -.3]; M.line([[s * .1, .9, .05], knee, foot], 0); M.line([foot, [foot[0], foot[1] - .04, foot[2] - .12]], 1); } });      // legs and crampons

    // A rescue helicopter: a red cabin with white bands, an open side door with the winch arm over it, a slim tail boom with a fin and tail rotor, four main blades turning.
    pose('rescueHeli', 16, (M, u) => { const ring = (z, w, h, y, n = 8) => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * TAU; return [Math.cos(a) * w, y + Math.sin(a) * h, z]; });
        M.loft([ring(-6.2, .3, .35, 1.4), ring(-5.4, 1.05, 1.05, 1.55), ring(-3.4, 1.5, 1.55, 1.7), ring(.8, 1.5, 1.55, 1.7), ring(3, 1, 1.1, 2.1), ring(6.5, .38, .42, 2.6), ring(10.2, .25, .3, 2.8)], 0, { hoops: [1, 3, 4], caps: true });
        for (const sx of [-1, 1]) M.line([[sx * .7, 2.1, -5.7], [sx * 1.25, 2.75, -4.6], [sx * 1.4, 2.7, -3.6], [sx * 1.45, 1.6, -3.6], [sx * 1.15, 1.2, -5.2]], 5, true);      // the windscreen
        for (const z of [-2.4, 2.2]) M.line(ring(z, 1.53, 1.58, 1.7, 8), 1, true);      // white bands
        M.line([[1.52, .6, -2], [1.52, 2.8, -2], [1.52, 2.8, .4], [1.52, .6, .4]], 1); M.line([[1.5, 3.25, -.8], [2.9, 3.35, -.8], [2.9, 3.1, -.8]], 1);      // the open door and the winch arm
        M.box(0, 3.15, -.4, 1.6, .7, 4.2, 0); M.line([[0, 3.85, -.6], [0, 4.25, -.6]], 1);      // engine housing and rotor mast
        const fin = [[0, 2.7, 9.2], [0, 5, 10.3], [0, 5, 10.9], [0, 2.7, 10.4]]; M.faces(fin, [0, 1, 2, 0, 2, 3]); M.line(fin, 0, true); M.line([[-1.4, 2.9, 9.6], [1.4, 2.9, 9.6]], 0);
        for (const sx of [-1, 1]) { M.box(sx * 1.55, .55, -1.8, .5, .5, 2.6, 0); M.line([[sx * 1.6, .25, -3.6], [sx * 1.6, .25, -3.2]], 1); M.line([[sx * 1.75, .3, -1], [sx * 1.75, 0, -1]], 1); }      // sponsons and wheels
        for (let b = 0; b < 4; b++) { const a = (u / 4 + b / 4) * TAU, c = Math.cos(a), d = Math.sin(a); M.line([[c * .4, 4.25, -.6 + d * .4], [c * 7.6, 4.3, -.6 + d * 7.6]], 1); }      // main rotor
        for (let b = 0; b < 2; b++) { const a = (u / 2 + b / 2) * TAU; M.line([[.45, 4.1, 10.5], [.45, 4.1 + Math.cos(a) * 1.3, 10.5 + Math.sin(a) * 1.3]], 1); } });      // tail rotor

    // A troll asleep in the cliff: a great stone face half sunk in the rock, heavy brows, big ears, a long nose, a crack of a mouth with tusks, moss for a beard and a little pine on its brow; its yellow eyes open as the pose runs.
    pose('trollFace', 16, (M, u) => { const e = u * 16 / 15, ring = (y, rx, rz, cz, n = 8) => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * TAU; return [Math.cos(a) * rx, y, cz + Math.sin(a) * rz]; });
        tube(M, [[-8.5, 5.2, .6, .8], [-4.2, 6, -1.3, 1.15], [0, 5.5, -1, .9], [4.2, 6, -1.3, 1.15], [8.5, 5.2, .6, .8]], 0, 6);      // the brow
        M.loft([ring(5, .8, .7, -1.3), ring(2.4, 1.3, 1.1, -2.4), ring(-.3, 2.2, 1.5, -3.4), ring(-1.5, 2.5, 1.2, -2.8), ring(-1.9, 1.6, .6, -2)], 0, { caps: true });      // the nose
        for (const sx of [-1, 1]) { const cx = sx * 4.2, cy = 3.5, h = 1.05 * e;
            M.line([[cx - 1.7, cy, -.4], [cx - .8, cy + 1.1, -.7], [cx + .8, cy + 1.1, -.7], [cx + 1.7, cy, -.4], [cx + .8, cy - 1, -.6], [cx - .8, cy - 1, -.6]], 0, true);      // the socket
            const eye = [[cx - 1.25, cy, -.9], [cx - .6, cy + h, -.95], [cx + .6, cy + h, -.95], [cx + 1.25, cy, -.9], [cx + .6, cy - h * .7, -.95], [cx - .6, cy - h * .7, -.95]]; M.faces(eye, [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5]); M.line(eye, 4, true);
            const ear = [[sx * 9, 4.2, .4], [sx * 12.2, 7, 1.4], [sx * 10.6, 1.4, .8], [sx * 9.2, 1.2, .4]]; M.faces(ear, [0, 1, 2, 0, 2, 3]); M.line(ear, 0, true); M.line([[sx * 9.6, 3.4, .2], [sx * 11.2, 5.6, .9]], 0);
            M.line([[sx * 7.2, 1.8, -.3], [sx * 6.6, -.6, -.8], [sx * 5, -2.4, -1]], 0);      // cheekbone
            M.line([[sx * 2.4, -5.6, -1.5], [sx * 2.7, -3.9, -1.7], [sx * 2.1, -4.1, -1.6]], 1);      // tusks
            M.line([[sx * .7, -1.6, -3], [sx * 1.3, -1.3, -2.8]], 0); }      // nostrils
        M.line([[-7.5, -4.4, -.6], [-5.4, -5.3, -1.1], [-3.2, -4.6, -1.3], [-1.1, -5.4, -1.5], [1.1, -4.8, -1.5], [3.2, -5.5, -1.3], [5.4, -4.7, -1.1], [7.5, -4.2, -.6]], 0);      // the mouth
        const out = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * TAU, r = 1 + .07 * Math.sin(i * 2.7) + .05 * Math.cos(i * 5.1); return [Math.cos(a) * 9.6 * r, .4 + Math.sin(a) * 9.4 * r, .8]; }); M.line(out, 0, true);      // where the head meets the rock
        for (let i = 0; i < 9; i++) { const x = -5 + i * 1.25, y = -8.6 - (i % 2) * .4; M.line([[x, y, -.4], [x + .2, y - 2.2 - (i % 3), -.2]], 3); }      // a beard of moss
        for (let i = 0; i < 7; i++) { const x = -6 + i * 2; M.line([[x, 6.9 + (i % 2) * .4, -1], [x + .3, 7.7 + (i % 3) * .3, -.8]], 3); }      // moss on the brow
        M.line([[2.2, 7, -.8], [2.2, 10, -.8]], 10); for (let t = 0; t < 3; t++) { const y = 7.8 + t * .7, w = .9 - t * .25; M.line([[2.2 - w, y, -.8], [2.2, y + .7, -.8], [2.2 + w, y, -.8]], 3); } });      // a little pine

    // A midsummer bonfire: a tall tower of logs stacked crosswise, narrowing as it rises, on a ring of stones.
    make('midsummerPyre', M => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = (i + 1) / 12 * TAU; M.line([[Math.cos(a) * 4.6, .2, Math.sin(a) * 4.6], [Math.cos(b) * 4.6, .2, Math.sin(b) * 4.6]], 0); M.box(Math.cos(a) * 4.6, 0, Math.sin(a) * 4.6, .7, .45, .7, 0); }      // the stone ring
        for (let l = 0; l < 14; l++) { const w = 3.2 - l * .17, y = l * .62, along = l % 2 === 0; for (const o of [-1, 1]) { if (along) M.box(0, y, o * (w - .25), w * 2 + .5, .55, .5, 10); else M.box(o * (w - .25), y, 0, .5, .55, w * 2 + .5, 10); } } });      // log upon log, crosswise
    // A midsummer dancer, arms out to hold hands in the ring, stepping sideways round the fire.
    pose('ringDancer', 8, (M, u) => { const a = Math.sin(u * TAU), b = Math.abs(Math.cos(u * TAU)), sh = [0, 1.3, 0], hip = [0, .85, 0];
        batherFig(M, sh, hip, [-.8, 1.12 + .08 * a, 0], [.8, 1.12 - .08 * a, 0], [hip, [-.22 - .14 * a, .02 * b, 0]], [hip, [.22 - .14 * a, .02 * (1 - b), 0]], 1.52);
        const sk = [[-.32, .55, 0], [.32, .55, 0], [.14, 1.05, 0], [-.14, 1.05, 0]]; M.faces(sk, [0, 1, 2, 0, 2, 3]); M.line(sk, 0, true); });      // a bunad skirt

    // A mountain railway's electric loco: a green body with rounded cab ends, lit windows, a white band, bogies and a pantograph on the roof.
    make('flamLoco', M => { const sec = (z, w, h, y0 = .6) => [[-w, y0, z], [w, y0, z], [w, y0 + h * .82, z], [w * .7, y0 + h, z], [-w * .7, y0 + h, z], [-w, y0 + h * .82, z]];
        M.loft([sec(-5, .9, 2.4, 1), sec(-4.6, 1.25, 3), sec(4.6, 1.25, 3), sec(5, .9, 2.4, 1)], 0, { caps: true });
        for (const z of [-4.75, 4.75]) M.line([[-.75, 2.3, z * 1.01], [.75, 2.3, z * 1.01], [.6, 3.1, z * 1.005], [-.6, 3.1, z * 1.005]], 4, true);      // cab windows
        for (const sx of [-1, 1]) { M.line([[sx * 1.27, 1.9, -4.4], [sx * 1.27, 1.9, 4.4]], 1); for (const z of [-2.6, 0, 2.6]) M.line([[sx * 1.27, 2.3, z - .8], [sx * 1.27, 2.3, z + .8], [sx * 1.27, 3, z + .8], [sx * 1.27, 3, z - .8]], 4, true); }
        for (const z of [-3, 3]) { M.box(0, .15, z, 2.1, .45, 2.4, 0); for (const sx of [-1, 1]) for (const dz of [-.7, .7]) M.line(M.ring(sx * 1.08, .3, z + dz, .3, 'x', 8), 0, true); }      // bogies
        M.line([[0, 3.6, -1.2], [.7, 4.4, 0], [0, 5.1, 1.1], [-.7, 4.4, 0], [0, 3.6, -1.2]], 1); M.line([[-.9, 5.1, 1.1], [.9, 5.1, 1.1]], 1); });      // pantograph
    // And a carriage to go behind it: a long green coach with a rounded roof, a row of lit windows each side, a white band and doors.
    make('flamCar', M => { const sec = (z) => [[-1.25, .6, z], [1.25, .6, z], [1.25, 3.05, z], [.85, 3.5, z], [-.85, 3.5, z], [-1.25, 3.05, z]];
        M.loft([sec(-6), sec(6)], 0, { caps: true });
        for (const sx of [-1, 1]) { M.line([[sx * 1.27, 1.95, -5.8], [sx * 1.27, 1.95, 5.8]], 1); for (let i = 0; i < 6; i++) { const z = -4.4 + i * 1.75; M.line([[sx * 1.27, 2.2, z - .6], [sx * 1.27, 2.2, z + .6], [sx * 1.27, 2.95, z + .6], [sx * 1.27, 2.95, z - .6]], 4, true); }
            for (const z of [-5.5, 5.5]) M.line([[sx * 1.27, .7, z - .35], [sx * 1.27, 2.95, z - .35], [sx * 1.27, 2.95, z + .35], [sx * 1.27, .7, z + .35]], 0, true); }      // doors at each end
        for (const z of [-4.2, 4.2]) { M.box(0, .15, z, 2.1, .45, 2, 0); for (const sx of [-1, 1]) for (const dz of [-.6, .6]) M.line(M.ring(sx * 1.08, .3, z + dz, .3, 'x', 8), 0, true); } });
    // A railway tunnel mouth: a stone face with a round-headed arch, its keystone and a dark way in.
    make('tunnelArch', M => { const arch = [[-2.4, 0, 0], ...Array.from({ length: 11 }, (_, i) => { const a = Math.PI - i / 10 * Math.PI; return [Math.cos(a) * 2.4, 3.6 + Math.sin(a) * 2.4, 0]; }), [2.4, 0, 0]];
        M.faces(arch, arch.slice(1, -1).map((_, i) => [0, i + 1, i + 2]).flat()); M.line(arch, 0);      // the dark hole
        const out = [[-5, 0, .1], [-5, 7.6, .1], [5, 7.6, .1], [5, 0, .1]]; M.line(out, 0); M.line([[-5.4, 7.6, -.3], [5.4, 7.6, -.3], [5.4, 8.3, -.3], [-5.4, 8.3, -.3]], 0, true);      // the face and its coping
        const ring2 = Array.from({ length: 11 }, (_, i) => { const a = Math.PI - i / 10 * Math.PI; return [Math.cos(a) * 3.1, 3.6 + Math.sin(a) * 3.1, -.05]; }); M.line(ring2, 0); for (let i = 1; i < 10; i++) M.line([ring2[i], arch[i + 1]], 0);      // voussoirs
        for (const y of [1.6, 3.4, 5.4]) { M.line([[-5, y, .05], [-3.3, y, .05]], 0); M.line([[3.3, y, .05], [5, y, .05]], 0); } });      // courses of stone

    // ---------- The Fossegrim ----------
    // A wet black boulder at the foot of a waterfall, for him to sit on.
    make('fossRock', M => { const r = stream(7300), n = 9, k = Array.from({ length: n }, () => .82 + r() * .3), ring = (y, w) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [Math.cos(a) * w * k[i], y, Math.sin(a) * w * k[(i + 3) % n]]; });
        M.loft([ring(-1.6, 1.8), ring(.3, 1.6), ring(.9, 1.25), ring(1.2, .7)], 0, { caps: true, hoops: [1] }); });
    // The Fossegrim, the fiddler of the falls: sitting on his rock with his long hair down his back, a red Hardanger fiddle under his chin, sawing away with the bow, one foot swinging.
    pose('fossegrim', 16, (M, u) => { const b = Math.sin(u * TAU), add = (a, c, k = 1) => [a[0] + c[0] * k, a[1] + c[1] * k, a[2] + c[2] * k];
        const sh = [0, .6, .02], Ls = [-.17, .58, 0], Rs = [.17, .58, 0], hy = .66; M.line([[0, 0, 0], sh], 0); M.line([Ls, Rs], 0);
        M.box(-.05, hy, -.02, .24, .26, .24, 0); for (const x of [-.09, 0, .09]) M.line([[x - .03, hy + .24, .08], [x - .02, hy + .05, .16], [x * 1.3, .42, .14 + Math.abs(x)]], 0);      // head over the fiddle; long hair
        M.line([[-.13, 0, 0], [.13, 0, 0]], 0); M.line([[-.13, 0, 0], [-.15, .02, -.42], [-.16, -.42, -.48]], 0); M.line([[.13, 0, 0], [.15, .02, -.42], [.16 - .03 * b, -.42, -.45 - .08 * b]], 0);      // sitting, one foot swinging
        const A = [-.8, .1, -.6], P = [.52, .49, -.7], C = [-.14, .6, -.14], at = (t, w) => add(add(C, A, t), P, w), wide = t => t < -.03 ? .11 - Math.max(0, -t - .12) * .5 : t < .05 ? .075 : .095;
        const outline = []; for (let i = 0; i <= 8; i++) { const t = -.2 + i * .05; outline.push(at(t, wide(t))); } for (let i = 8; i >= 0; i--) { const t = -.2 + i * .05; outline.push(at(t, -wide(t))); }
        M.line(outline, 2, true); M.line([at(.2, .03), at(.44, .02), at(.44, -.02), at(.2, -.03)], 2); M.line(Array.from({ length: 5 }, (_, i) => { const a = i / 5 * TAU; return add(at(.48, 0), [Math.cos(a) * .04, Math.sin(a) * .04, 0]); }), 2, true);      // the fiddle, its neck and scroll
        M.line([at(-.16, 0), at(.44, 0)], 1); M.line([at(-.1, .04), at(-.1, -.04)], 1);      // the strings and the bridge
        const Bd = [.64, .12, -.76], Cp = at(-.07, 0), off = .22 + .44 * (b + 1) / 2, F = add(Cp, Bd, off), Tp = add(Cp, Bd, off - .8); M.line([F, Tp], 4); M.line([add(F, [0, .04, 0]), add(Tp, [0, .04, 0])], 4);      // the bow, going to and fro
        M.line([Rs, [(Rs[0] + F[0]) / 2 + .1, (Rs[1] + F[1]) / 2 - .16, (Rs[2] + F[2]) / 2 + .06], F], 0); M.line([Ls, [-.36, .38, -.2], at(.34, 0)], 0); });

    // ---------- Thor ----------
    // Thor in his chariot, riding the sky: two white goats galloping on the air in front, curled horns and beards; a gold chariot with wheels spinning; and Thor standing in it, red-bearded, his red cloak streaming, the reins in one fist and his hammer raised in the other.
    pose('thorChariot', 16, (M, u) => { const add = (a, c, k = 1) => [a[0] + c[0] * k, a[1] + c[1] * k, a[2] + c[2] * k], g = Math.sin(u * TAU), bob = .06 * Math.sin(u * TAU * 2);
        const fl = [[-.7, 0, .7], [.7, 0, .7], [.75, 0, -.55], [-.75, 0, -.55]]; M.faces(fl, [0, 1, 2, 0, 2, 3]); M.line(fl, 0, true);      // the chariot's floor
        const rim = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8); return [-Math.cos(a) * .78, .85 - Math.sin(a) * .05, -.55 - Math.sin(a) * .35]; }); M.line(rim, 0); M.line([rim[0], [-.75, .7, .7]], 0); M.line([rim[8], [.75, .7, .7]], 0);
        const front = [...rim.map(q => [q[0], 0, q[2]]).reverse(), ...rim]; M.faces(front, rim.flatMap((_, i) => i < 8 ? [i, i + 1, 17 - i, i, 17 - i, 16 - i] : []).map(i => i)); for (const q of rim) M.line([q, [q[0], 0, q[2]]], 0);      // its curved front
        for (const sx of [-1, 1]) { const c = [sx * .85, .3, .25], sp = u * TAU / 3; M.line(Array.from({ length: 12 }, (_, i) => add(c, [0, Math.cos(i / 12 * TAU) * .62, Math.sin(i / 12 * TAU) * .62])), 0, true);
            for (let i = 0; i < 3; i++) { const a = sp + i / 3 * Math.PI; M.line([add(c, [0, Math.cos(a) * .62, Math.sin(a) * .62]), add(c, [0, -Math.cos(a) * .62, -Math.sin(a) * .62])], 0); } }      // the wheels, spinning
        M.line([[-.25, 0, -.62], [-.32, .7, -1.9], [-.3, .9, -2.4]], 0); M.line([[.25, 0, -.62], [.32, .7, -1.9], [.3, .9, -2.4]], 0);      // the shafts
        const hip = [0, .95, .05], sh = [0, 1.75, .05]; M.line([[-.12, 0, .1], hip, [.12, 0, .05]], 5); M.line([hip, sh], 5); M.box(-.13, 1.72, -.13, .5, .32, .4, 5); M.line([[-.22, 1.7, .05], [.22, 1.7, .05]], 5);      // Thor: legs, body, broad shoulders
        M.box(0, 1.92, 0, .26, .3, .26, 5); M.line([[-.15, 2.22, -.15], [0, 2.38, 0], [.15, 2.22, .15]], 1); M.line([[.15, 2.22, -.15], [0, 2.38, 0], [-.15, 2.22, .15]], 1);      // head and iron helmet
        M.line([[-.13, 1.98, -.14], [-.08, 1.72, -.2], [0, 1.6, -.18], [.08, 1.72, -.2], [.13, 1.98, -.14]], 2); M.line([[0, 1.95, -.15], [0, 1.65, -.19]], 2);      // the red beard
        const cl = [[-.22, 1.72, .15], [-.35 - .05 * g, 1.1, .7 + .1 * g], [-.2, .6, 1.25 + .15 * g], [.2, .65, 1.3 - .15 * g], [.35 + .05 * g, 1.1, .75 - .1 * g], [.22, 1.72, .15]]; M.line(cl, 2); for (let i = 1; i < 5; i++) M.line([[(i - 2.5) * .08, 1.7, .16], cl[i]], 2);      // the cloak streaming
        const hand = [-.3, 1.55, -.55], hp = [.46, 2.32 + .08 * g, -.06 - .12 * g]; M.line([[-.22, 1.7, .05], [-.35, 1.4, -.25], hand], 5); M.line([[.22, 1.7, .05], [.44, 2, .02], hp], 5);      // reins hand; hammer hand raised
        M.line([add(hp, [0, -.06, 0]), add(hp, [.02, .24, .03])], 1); M.box(hp[0] + .02, hp[1] + .22, hp[2] - .1, .36, .2, .22, 1);      // the hammer
        for (const sx of [-.42, .42]) { const z0 = -2.9, leg = (k, front) => { const ph = u * TAU + (front ? 0 : Math.PI) + (sx > 0 ? .5 : 0), sw = Math.sin(ph) * .4; return front ? [[sx, .92, z0 - .55], [sx + .02, .55, z0 - .75 - sw * .6], [sx, .3 + Math.max(0, Math.cos(ph)) * .2, z0 - .7 - sw]] : [[sx, .95, z0 + .55], [sx, .6, z0 + .75 - sw * .4], [sx, .25, z0 + .45 - sw]]; };
            const b = [[sx, .95 + bob, z0 + .65, .2], [sx, 1.02 + bob, z0, .27], [sx, 1.0 + bob, z0 - .6, .24], [sx, 1.35 + bob, z0 - .9, .13], [sx, 1.5 + bob, z0 - 1.15, .12], [sx, 1.4 + bob, z0 - 1.45, .07]]; tube(M, b, 1, 6, { hoops: [1, 2] });      // a goat
            for (const f of [1, 0]) { const L = leg(0, f); M.line(L.map(q => [q[0], q[1] + bob, q[2]]), 1); M.line([[sx - .03, L[0][1] + bob, L[0][2]], [sx - .06, L[1][1] + bob, L[1][2] + .05], [sx - .03, L[2][1] + bob, L[2][2] + .06]], 1); }      // galloping legs
            for (const hx of [-.07, .07]) M.line([[sx + hx, 1.6 + bob, z0 - 1.1], [sx + hx * 3, 1.85 + bob, z0 - .9], [sx + hx * 4, 1.8 + bob, z0 - .55], [sx + hx * 3, 1.6 + bob, z0 - .5]], 4);      // curled horns
            M.line([[sx, 1.33 + bob, z0 - 1.45], [sx, 1.12 + bob, z0 - 1.4]], 1); M.line([[sx, 1.1 + bob, z0 + .65], [sx, 1.3 + bob, z0 + .85]], 1);      // beard and tail
            M.line([hand, [sx, 1.45 + bob, z0 - 1.05]], 4); }      // the reins
    });

    // A skater: leaning into the stride, one leg gliding and the other pushing out behind, arms swinging, a red scarf streaming and a bobble hat.
    pose('skater', 16, (M, u) => { const a = Math.sin(u * TAU), L = Math.max(0, a), Rr = Math.max(0, -a), hip = [0, .92, 0], sh = [0, 1.42, -.28];
        const sec = (c, w, d) => [[c[0] - w, c[1], c[2] - d], [c[0] + w, c[1], c[2] - d], [c[0] + w, c[1], c[2] + d], [c[0] - w, c[1], c[2] + d]];
        M.loft([sec(hip, .16, .12), sec([0, 1.15, -.13], .19, .13), sec(sh, .22, .12)], 0, { caps: true });      // the body
        const hex = (y, rad, z = -.34) => Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * TAU) * rad, y, z + Math.sin(i / 6 * TAU) * rad]); M.loft([hex(1.4, .07, -.3), hex(1.55, .12), hex(1.68, .11)], 0, { caps: true });      // the head
        M.loft([hex(1.66, .125), hex(1.76, .09, -.33), hex(1.8, .03, -.32)], 2, { caps: true }); M.line([[-.04, 1.83, -.32], [.04, 1.83, -.32]], 1);      // a bobble hat
        M.line([[-.14, 1.47, -.28], [.14, 1.47, -.28]], 2); M.line([[.08, 1.47, -.2], [.18, 1.42, .15 + .05 * a], [.22, 1.38, .45 + .08 * a]], 2);      // the scarf, its end streaming back
        M.line([[-.25, 1.38, -.28], [-.38, 1.12, -.2 - .3 * a], [-.34, .9, -.15 - .45 * a]], 0); M.line([[.25, 1.38, -.28], [.38, 1.12, -.2 + .3 * a], [.34, .9, -.15 + .45 * a]], 0);      // arms swinging
        for (const [sd, e] of [[-1, L], [1, Rr]]) { const ft = [sd * (.12 + .5 * e), .04 + .1 * e, .05 + .35 * e], kn = [sd * (.1 + .25 * e), .5, -.12 + .1 * e];
            M.line([[sd * .1, hip[1], hip[2]], kn, ft], 0); M.line([[ft[0], 0, ft[2] - .28], [ft[0], 0, ft[2] + .26]], 1); } });      // legs, and the blades
    // A frozen inlet: a sheet of ice with a ragged edge, cracks across it and the curling tracks of skates.
    make('skateIce', M => { const r = stream(9300), n = 22, pts = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, rad = 14 * (.82 + r() * .3); return [Math.cos(a) * rad, 0, Math.sin(a) * rad]; });
        M.faces([[0, 0, 0], ...pts], pts.flatMap((_, i) => [0, i + 1, (i + 1) % n + 1])); M.line(pts, 1, true);
        for (let k = 0; k < 5; k++) { const cx = (r() - .5) * 8, cz = (r() - .5) * 8, rx = 3 + r() * 5, rz = 2 + r() * 4, a0 = r() * TAU, len = 2 + r() * 3; M.line(Array.from({ length: 12 }, (_, i) => { const a = a0 + i / 11 * len; return [cx + Math.cos(a) * rx, .02, cz + Math.sin(a) * rz]; }), 5); }      // skate tracks
        for (let k = 0; k < 4; k++) { let x = (r() - .5) * 10, z = (r() - .5) * 10; const P = [[x, .02, z]]; for (let i = 0; i < 4; i++) { x += (r() - .5) * 5; z += (r() - .5) * 5; P.push([x, .02, z]); } M.line(P, 1); } });      // cracks
    // An ice-fishing hut: a little red hut with a snowy roof, and a fisherman on a bucket beside his hole in the ice, rod out.
    make('iceHut', M => { M.box(0, 0, 0, 1.8, 1.5, 1.6, 2); gable(M, 1.8, 1.6, 1.5, .7, .15, 1); M.line([[-.35, 0, -.81], [-.35, 1.1, -.81], [.35, 1.1, -.81], [.35, 0, -.81]], 4);
        M.box(1.6, 0, -1, .4, .45, .4, 5); M.loft([[[1.42, .45, -1.15], [1.78, .45, -1.15], [1.78, .45, -.85], [1.42, .45, -.85]], [[1.45, 1.05, -1.2], [1.75, 1.05, -1.2], [1.75, 1.05, -.9], [1.45, 1.05, -.9]]], 0, { caps: true });      // the fisherman sitting on a bucket
        M.box(1.6, 1.05, -1.08, .26, .28, .26, 0); M.line([[1.45, .85, -1.3], [1.6, .7, -1.7], [1.9, .9, -2.5]], 0); M.line([[1.9, .9, -2.5], [1.95, 0, -2.6]], 1);      // his head, his rod and its line
        M.line(Array.from({ length: 8 }, (_, i) => [1.95 + Math.cos(i / 8 * TAU) * .3, .02, -2.6 + Math.sin(i / 8 * TAU) * .3]), 5, true); });      // the hole

    // A paraglider: a long curved canopy in one bright colour, its cells marked, the lines fanning down to the pilot sitting in his harness, legs out in front.
    pose('paraglider', 16, (M, u) => { const sway = Math.sin(u * TAU) * .12, n = 9, arc = i => { const a = (i / (n - 1) - .5) * 2.3; return [Math.sin(a) * 5.2, 6.4 + Math.cos(a) * 1.4 - 1.4 * (1 - Math.cos(a)) * .4, 0]; };
        const LE = Array.from({ length: n }, (_, i) => { const q = arc(i); return [q[0], q[1], -1.1]; }), TE = Array.from({ length: n }, (_, i) => { const q = arc(i); return [q[0] * .96, q[1] - .1, 1.1]; });
        M.faces([...LE, ...TE], Array.from({ length: n - 1 }, (_, i) => [i, i + 1, n + i + 1, i, n + i + 1, n + i]).flat()); M.line(LE, 0); M.line(TE, 0); for (let i = 0; i < n; i++) M.line([LE[i], TE[i]], 0);      // the canopy and its cells
        M.line([[LE[0][0], LE[0][1], 0], [-.1, 1.2, 0]], 1); M.line([[LE[n - 1][0], LE[n - 1][1], 0], [.1, 1.2, 0]], 1); for (const i of [2, 4, 6]) M.line([[LE[i][0], LE[i][1], -.4], [LE[i][0] > 0 ? .1 : -.1, 1.2, 0]], 1);      // the lines
        const P = [sway, 0, 0]; M.loft([[[P[0] - .22, .55, -.2], [P[0] + .22, .55, -.2], [P[0] + .22, .55, .22], [P[0] - .22, .55, .22]], [[P[0] - .24, 1.25, -.05], [P[0] + .24, 1.25, -.05], [P[0] + .24, 1.25, .25], [P[0] - .24, 1.25, .25]]], 2, { caps: true });      // the pilot in his harness
        M.box(P[0], 1.25, .05, .26, .28, .26, 4); M.line([[P[0] - .12, .6, -.15], [P[0] - .14, .45, -.75], [P[0] - .12, .1, -.95]], 2); M.line([[P[0] + .12, .6, -.15], [P[0] + .14, .45, -.75], [P[0] + .12, .1, -.95]], 2);      // helmet, legs out in front
        M.line([[P[0] - .22, 1.15, 0], [-.1, 1.2, 0]], 2); M.line([[P[0] + .22, 1.15, 0], [.1, 1.2, 0]], 2); });      // hands on the brakes

    // The Midgard Serpent, coiled down the length of a wide sound: four great loops rising out of the water and arching high over the way, so we fly right through them, a fin of spines along its back; at the far end its neck rears up beside the way and its head looks down at us, jaws working.
    for (const side of [1, -1]) pose('worldSerpent' + (side > 0 ? 0 : 1), 24, (M, u) => { const turns = 4, L = 136, A = 22, cy = -2, N = turns * 24, ph = u * TAU;
        const at = t => { const th = -Math.PI / 2 + t * turns * TAU + .22 * Math.sin(ph - t * TAU * 2) * side, B = 24 + .9 * Math.sin(ph * 2 - t * 9); return [side * A * Math.cos(th), cy + B * Math.sin(th), L / 2 - t * L, th]; };
        const rad = t => 2.4 + 1.5 * Math.min(1, t / .3), path = []; for (let i = 0; i <= N; i++) { const t = i / N, q = at(t); path.push([q[0], q[1], q[2], rad(t)]); }
        tube(M, path, 0, 8, { posts: 2 });      // the coils
        for (let i = 2; i < N; i += 3) { const t = i / N, q = at(t), r = rad(t), ox = Math.cos(q[3]) * side, oy = Math.sin(q[3]), b0 = at(t - .006), b1 = at(t + .006);      // a spine standing out from the back of each coil
            const base0 = [b0[0] + ox * r * .9, b0[1] + oy * r * .9, b0[2]], base1 = [b1[0] + ox * r * .9, b1[1] + oy * r * .9, b1[2]], tip = [q[0] + ox * (r + 2.6), q[1] + oy * (r + 2.6), q[2] + 1.2];
            M.faces([base0, base1, tip], [0, 1, 2, 0, 2, 1]); M.line([base0, tip, base1], 8); }
        M.line(path.filter((_, i) => i % 2 === 0).map(([x, y, z, r]) => { const d = Math.hypot(x, y - cy) || 1; return [x - x / d * r * .95, y - (y - cy) / d * r * .95, z]; }), 4);      // the pale belly on the inside of the coils
        const sw = .12 * Math.sin(ph), nk = [[side * 21, -10, -72, 3.9], [side * 21.5, 4, -78, 3.9], [side * 21, 18, -84, 3.7], [side * 19.5, 30, -87, 3.4], [side * (18 + sw * 6), 39, -86, 3.1]]; tube(M, nk, 0, 8, { posts: 2 });      // the neck rising out of the water
        for (let i = 0; i < nk.length - 1; i++) { const a = nk[i], b = nk[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; M.faces([[m[0], m[1] + 1, m[2] - 2.6], [m[0], m[1] - 1, m[2] - 3], [m[0], m[1] + 1.5, m[2] - 6.2]], [0, 1, 2, 0, 2, 1]); M.line([[m[0], m[1] + 1, m[2] - 2.6], [m[0], m[1] + 1.5, m[2] - 6.2], [m[0], m[1] - 1, m[2] - 3]], 8); }      // spines down the back of the neck
        const H = nk[nk.length - 1], yaw = -side * .45 + sw, pitch = .5, jaw = .3 + .14 * Math.sin(ph * 2), cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        const X = ([x0, y0, z0]) => { const x = x0 * 1.7, y = y0 * 1.7, z = z0 * 1.7, y1 = y * cp - z * sp, z1 = y * sp + z * cp; return [H[0] + x * cyw + z1 * syw, H[1] + y1, H[2] - x * syw + z1 * cyw]; }, ring = (z, w, h, y = 0) => Array.from({ length: 8 }, (_, i) => X([Math.cos(i / 8 * TAU) * w, y + Math.sin(i / 8 * TAU) * h, z]));
        M.loft([ring(-1.5, 3.2, 3), ring(1.5, 3.6, 3.1, .6), ring(4.5, 3, 2.4, .8), ring(8, 2.1, 1.4, .6), ring(10.5, 1.2, .8, .4)], 0, { caps: true, hoops: [1, 3] });      // the skull and upper jaw
        const J = ([x, y, z]) => X([x, y * Math.cos(jaw) - z * Math.sin(jaw) - 1.2, y * Math.sin(jaw) + z * Math.cos(jaw) + .5]), jr = (z, w, h) => Array.from({ length: 8 }, (_, i) => J([Math.cos(i / 8 * TAU) * w, -Math.abs(Math.sin(i / 8 * TAU)) * h, z]));
        M.loft([jr(0, 2.6, 1.2), jr(4, 2.2, 1), jr(8, 1.5, .7), jr(10, .9, .4)], 0, { caps: true });      // the lower jaw, opening and closing
        for (let k = 0; k < 6; k++) for (const sd of [-1, 1]) { const z = 3 + k * 1.3, w = 2.4 - k * .22; M.line([X([sd * w, -.5, z]), X([sd * w, -1.5, z + .3])], 1); M.line([J([sd * (w - .1), 0, z]), J([sd * (w - .1), 1, z + .3])], 1); }      // fangs
        for (const sd of [-1, 1]) { M.faces([X([sd * 2.3, 2.2, 1.6]), X([sd * 1.6, 2.6, 2.6]), X([sd * 1.2, 2.3, 1.4])], [0, 1, 2, 0, 2, 1]); M.line([X([sd * 2.3, 2.2, 1.6]), X([sd * 1.6, 2.6, 2.6]), X([sd * 1.2, 2.3, 1.4])], 4, true);      // burning yellow eyes
            tube(M, [[...X([sd * 2, 2.6, -.5]), 1], [...X([sd * 3.2, 4.2, -3.5]), .7], [...X([sd * 3.6, 4.6, -6.5]), .15]], 4, 5); M.line([X([sd * 1.2, 1.3, 9.6]), X([sd * 1, 1.6, 9])], 0); }      // swept-back horns, nostrils
    });

    // A Valkyrie on her winged horse, galloping through the air: the white horse stretched out, legs reaching and tucking, great feathered wings beating slowly; on its back the rider leans forward in gold mail, a winged helm, braids and a red cape streaming, spear levelled, a round shield on her arm.
    pose('valkyrie', 16, (M, u) => { const ph = u * TAU, b = .1 * Math.sin(ph * 2), fl = t => Math.sin(ph * 2 + t), hx = n => Array.from({ length: 8 }, (_, i) => i / 8 * TAU + .2);
        const row = (z, w, lo, hi) => hx().map(a => [Math.cos(a) * w, (lo + hi) / 2 + b + Math.sin(a) * (hi - lo) / 2, z]); M.loft([row(1.15, .16, 1.32, 1.6), row(.85, .3, 1.12, 1.74), row(.1, .33, 1.06, 1.8), row(-.55, .31, 1.09, 1.84), row(-.9, .2, 1.28, 1.76)], 0, { caps: true, hoops: [2] });      // the body
        tube(M, [[0, 1.62 + b, -.85, .2], [0, 1.86 + b, -1.3, .16], [0, 2 + b, -1.62, .13]], 0, 6); M.loft([row(-1.55, .13, 1.88, 2.16), row(-1.85, .12, 1.84, 2.08), row(-2.15, .09, 1.8, 1.98), row(-2.32, .06, 1.8, 1.92)], 0, { caps: true });      // neck stretched out, the long head
        for (const q of [-1, 1]) { M.line([[q * .07, 2.12 + b, -1.55], [q * .09, 2.3 + b, -1.45], [q * .05, 2.13 + b, -1.45]], 0); M.line([[q * .12, 2.02 + b, -1.78], [q * .13, 2.04 + b, -1.86]], 5); }      // ears; eyes
        for (let i = 0; i < 5; i++) { const t = i / 4, base = [0, 1.78 + .3 * t + b, -.9 - .6 * t]; M.line([base, [(i % 2 ? .1 : -.1), base[1] + .1 + .05 * fl(i), base[2] + .45], [(i % 2 ? .14 : -.14), base[1] + .05 * fl(i + 2), base[2] + .8]], 1); }      // the mane streaming
        for (const sx of [-.06, 0, .06]) M.line([[sx, 1.5 + b, 1.12], [sx * 2, 1.45 + .06 * fl(sx * 9), 1.7], [sx * 3, 1.32 + .1 * fl(sx * 9 + 1), 2.25], [sx * 4, 1.2 + .12 * fl(sx * 9 + 2), 2.8]], 1);      // the tail streaming
        for (const [sd, front, of] of [[-1, 1, 0], [1, 1, .35], [-1, 0, Math.PI], [1, 0, Math.PI + .35]]) { const S = [sd * .2, 1.3 + b, front ? -.72 : .78], g = Math.sin(ph + of), a1 = front ? -.5 - .75 * g : .45 - .7 * g, a2 = a1 + (front ? 1.1 + .5 * g : -1 + .4 * g);      // legs galloping through the air
            const K = [S[0], S[1] - .55 * Math.cos(a1), S[2] - .55 * Math.sin(a1)], F = [K[0], K[1] - .55 * Math.cos(a2), K[2] - .55 * Math.sin(a2)]; tube(M, [[...S, .11], [...K, .08], [...F, .06]], 0, 5); M.line([F, [F[0], F[1] - .08, F[2] - .1]], 1); }
        const flap = .1 + .6 * Math.sin(ph); for (const sd of [-1, 1]) { const W = (s, c) => { const a = flap * (.5 + .8 * s), r = .25 + s * 3.4 * Math.cos(a * .4), up = s * 3.4 * Math.sin(a); return [sd * (.22 + r * Math.cos(a * .6)), 1.78 + b + up, -.42 + c * (1 - s * .4) + s * .25]; };      // the great wings, beating slowly
            const lead = [[0, -.4], [.3, -.62], [.65, -.62], [1, -.3]], trail = [[1, -.3], [.88, .05], [.74, .3], [.58, .48], [.4, .58], [.2, .55], [0, .4]], outline = [...lead, ...trail.slice(1)].map(([s, c]) => W(s, c)), mid = W(.35, 0);
            M.faces([mid, ...outline], outline.map((_, i) => [0, i + 1, ((i + 1) % outline.length) + 1]).flat().concat(outline.map((_, i) => [0, ((i + 1) % outline.length) + 1, i + 1]).flat())); M.line(outline, 1, true);
            for (const [s, c] of trail.slice(1, -1)) M.line([W(s * .55, c * .4), W(s, c)], 5); }      // feather lines
        const R = [0, 1.86 + b, -.12]; M.loft([[[-.2, R[1], R[2] + .1], [.2, R[1], R[2] + .1], [.18, R[1], R[2] - .2], [-.18, R[1], R[2] - .2]], [[-.22, R[1] + .7, R[2] - .35], [.22, R[1] + .7, R[2] - .35], [.2, R[1] + .7, R[2] - .6], [-.2, R[1] + .7, R[2] - .6]]], 4, { caps: true });      // the rider in gold mail, leaning forward
        const Hd = [0, R[1] + .95, R[2] - .58]; M.loft([[-.13, -.13, .13, .13].map((x, i) => [x, Hd[1] - .12, Hd[2] + [-.13, .13, .13, -.13][i]]), [-.15, -.15, .15, .15].map((x, i) => [x, Hd[1] + .08, Hd[2] + [-.15, .15, .15, -.15][i]]), [-.05, -.05, .05, .05].map((x, i) => [x, Hd[1] + .22, Hd[2] + [-.05, .05, .05, -.05][i]])], 1, { caps: true });      // the helm
        for (const sd of [-1, 1]) { M.line([[sd * .15, Hd[1] + .05, Hd[2]], [sd * .42, Hd[1] + .32, Hd[2] + .2], [sd * .3, Hd[1] + .12, Hd[2] + .25], [sd * .38, Hd[1] + .22, Hd[2] + .3]], 1); M.line([[sd * .1, Hd[1] - .1, Hd[2] + .12], [sd * .12, Hd[1] - .45, Hd[2] + .35 + .05 * fl(sd)], [sd * .14, Hd[1] - .7, Hd[2] + .5 + .08 * fl(sd + 1)]], 4);      // wings on the helm, braids
            M.line([[sd * .2, R[1] + .05, R[2]], [sd * .34, R[1] - .3, R[2] - .2], [sd * .3, R[1] - .55, R[2] - .05]], 4); }      // her legs astride
        const C = i => { const t = i / 4; return [[-.22 - t * .2, R[1] + .65 - t * .55 + .1 * fl(i), R[2] - .3 + t * 1.6], [.22 + t * .2, R[1] + .65 - t * .55 + .1 * fl(i + .5), R[2] - .3 + t * 1.6]]; }, cape = Array.from({ length: 5 }, (_, i) => C(i)).flat(); M.faces(cape, [0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6, 5, 7, 6, 6, 7, 8, 7, 9, 8].concat([0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5, 4, 6, 5, 5, 6, 7, 6, 8, 7, 7, 8, 9])); M.line([cape[0], cape[2], cape[4], cape[6], cape[8], cape[9], cape[7], cape[5], cape[3], cape[1]], 2);      // the red cape streaming
        M.line([[.24, R[1] + .55, R[2] - .45], [.3, R[1] + .9, R[2] - 2.3]], 1); M.faces([[.3, R[1] + .9, R[2] - 2.3], [.26, R[1] + .95, R[2] - 2], [.34, R[1] + .85, R[2] - 2.02]], [0, 1, 2, 0, 2, 1]); M.line([[.3, R[1] + .9, R[2] - 2.55], [.24, R[1] + .97, R[2] - 2.25], [.36, R[1] + .83, R[2] - 2.25], [.3, R[1] + .9, R[2] - 2.55]], 1);      // the spear levelled
        const sh = Array.from({ length: 8 }, (_, i) => [-.42, R[1] + .45 + Math.sin(i / 8 * TAU) * .3, R[2] - .4 + Math.cos(i / 8 * TAU) * .3]); M.faces([[-.43, R[1] + .45, R[2] - .4], ...sh], sh.map((_, i) => [0, i + 1, (i + 1) % 8 + 1]).flat().concat(sh.map((_, i) => [0, (i + 1) % 8 + 1, i + 1]).flat())); M.line(sh, 2, true); M.line([[-.43, R[1] + .45, R[2] - .4], [-.44, R[1] + .5, R[2] - .42]], 4); });      // the round shield, red-rimmed


    // A natural rock arch flung right across the sound: thick and rough at the crown, rising into each cliff wall at its ends. One for every span, wall to wall.
    for (let S = 40; S <= 180; S += 10) make('rockArch' + S, M => { let seed = S * 7919; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5, U = Math.min(44, Math.max(28, S * .45)), T = 15, D = 21, n = 16, rings = [];
        for (let i = 0; i <= n; i++) { const x0 = (i / n - .5) * S, e = Math.abs(2 * x0 / S), lump = rnd() * 4, wide = D * (1 + rnd() * .3), yu = U * Math.max(0, 1 - e ** 3) + (i % n ? rnd() * 3 : 0), yt = U + T + e * e * 20 + lump, j = (a = 2.4) => rnd() * a, x = () => x0 + (i % n ? rnd() * S / n * .7 : 0);      // lumpy, and each facet a little askew
            rings.push([[x(), yu - 1.5 + j(), j()], [x(), yu + j(), -wide * .42 + j()], [x(), (yu + yt) / 2 + j(4), -wide / 2 + j()], [x(), yt - 2 + j(), -wide * .34 + j()], [x(), yt + 1.4 + j(), j()], [x(), yt - 2 + j(), wide * .34 + j()], [x(), (yu + yt) / 2 + j(4), wide / 2 + j()], [x(), yu + j(), wide * .42 + j()]]); }
        M.loft(rings, 0, { caps: true, hoops: Array.from({ length: n - 1 }, (_, i) => i + 1) });
        for (let k = 0; k < 7; k++) { const x0 = (rnd() * .6) * S, e = Math.abs(2 * x0 / S), yu = U * Math.max(0, 1 - e ** 3), z = rnd() * D * .5, l = 3 + Math.abs(rnd()) * 8, w = 1 + Math.abs(rnd()) * 1.4;      // rough points of rock hanging from the underside
            M.line([[x0 - w, yu + .5, z], [x0 + rnd(), yu - l, z + rnd()], [x0 + w, yu + .5, z]], 0); M.line([[x0, yu + .5, z - w], [x0 + rnd(), yu - l, z + rnd()]], 0); } });

})();
