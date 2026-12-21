'use strict';
// The caves' formations: stalagmites rising from the floor, stalactites hanging from the roof, cave mushrooms,
// and the timber sets that hold up a mine tunnel. Plain lines, no light: it is a vector screen, not a torch.
// Models stand on y = 0 and face -z; a stalactite hangs from y = 0 downwards. Line colours: 0 own, 1 white, 4 yellow, 5 cyan.
(() => {
    const TAU = Math.PI * 2, { make, pose, stream, stack } = BUILD;
    // A lumpy cone, wandering a little as it narrows, from foot y0 to tip y1 (y1 below y0 for one that hangs).
    function drip(M, r, y0, y1, R, n, ox = 0, oz = 0) {
        const rows = []; let cx = 0, cz = 0;
        for (let i = 0; i <= n; i++) { const t = i / n, y = y0 + (y1 - y0) * t, k = Math.pow(1 - t, 1.25) * (1 + (r() - .5) * .35); cx += (r() - .5) * R * .22; cz += (r() - .5) * R * .22; rows.push([y, Math.max(.04, R * k), Math.max(.04, R * k * (.8 + r() * .35)), ox + cx * t, oz + cz * t]); }
        if (y1 < y0) rows.reverse();
        stack(M, rows, 0, 7, { caps: [true, true], hoops: [1, 3, 5], posts: 1 });
    }
    const H = [6, 9, 13, 18], R = [1.5, 1.9, 2.3, 2.8];
    for (let k = 0; k < 4; k++) make('stalagmite' + k, M => { const r = stream(310 + k); drip(M, r, -1, H[k], R[k], 8); if (k > 1) { const a = r() * TAU, d = R[k] * 1.3; drip(M, r, -1, H[k] * .45, R[k] * .55, 5, Math.cos(a) * d, Math.sin(a) * d); } });
    for (let k = 0; k < 4; k++) make('stalactite' + k, M => { const r = stream(330 + k); drip(M, r, 1.5, -H[k] * 1.1, R[k], 8); });

    // A cave mushroom: a pale stem and a broad flat cap with gills underneath.
    for (let k = 0; k < 3; k++) make('caveShroom' + k, M => {
        const h = [2.6, 4, 5.5][k], c = [2.2, 3.2, 4.4][k];
        stack(M, [[-.3, .45], [h * .5, .32], [h, .42]], 1, 7, { caps: [false, false], hoops: false, posts: 1 });
        stack(M, [[h, .4], [h + .15, c], [h + .55, c * .92], [h + 1, c * .62], [h + 1.3, c * .2], [h + 1.36, .02]], 0, 12, { caps: [true, false], hoops: [1, 3], posts: 1 });
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; M.line([[Math.cos(a) * .45, h + .05, Math.sin(a) * .45], [Math.cos(a) * c * .97, h + .12, Math.sin(a) * c * .97]], 0); }
    });

    // A timber set over a mine tunnel: two props, a cap across, braces in the corners and a lamp hung from the middle.
    make('pitProp', M => {
        for (const s of [-1, 1]) { M.box(s * 7.6, -1, 0, .8, 12.6, .8); M.line([[s * 7.2, 8.6, 0], [s * 4.6, 11.2, 0]], 0); }
        M.box(0, 11, 0, 16.4, .9, .9);
        M.line([[0, 11, 0], [0, 9.6, 0]], 1); M.box(0, 8.6, 0, .7, 1, .7, 4);
    });
    MODELS.pitProp.under = 11;
    // A column where a stalactite and a stalagmite have met: thick at the floor and the roof, waisted between, 40 high (scaled to fit).
    make('caveColumn', M => { const r = stream(350), rows = []; for (let i = 0; i <= 12; i++) { const t = i / 12, y = -1 + t * 42, w = 1.1 + 3.4 * Math.pow(Math.abs(t - .55) * 2, 2.2); rows.push([y, w * (1 + (r() - .5) * .25), w * (1 + (r() - .5) * .25), (r() - .5) * .5, (r() - .5) * .5]); } stack(M, rows, 0, 9, { caps: [false, false], hoops: [0, 3, 5, 7, 9, 12], posts: 1 }); });
    // A mine cart: a flared tub on four wheels, heaped with ore. 4 long, facing -z.
    make('mineCart', M => {
        M.loft([M.ring(0, .9, 0, 1.6, 4, Math.PI / 4, 2.3), M.ring(0, 2.6, 0, 2, 4, Math.PI / 4, 2.8)], 0, { caps: [true, false], hoops: true, posts: 1 });
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = [sx * 1.15, .55, sz * 1.2]; M.line(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU; return [c[0], c[1] + Math.sin(a) * .5, c[2] + Math.cos(a) * .5]; }), 0); M.line([[c[0], c[1] - .5, c[2]], [c[0], c[1] + .5, c[2]]], 0); }
        const r = stream(360); for (let i = 0; i < 7; i++) { const x = (r() - .5) * 2.2, z = (r() - .5) * 3, y = 2.5 + r() * .6, q = .35 + r() * .3; M.line([[x - q, y, z], [x, y + q, z - q * .6], [x + q, y, z], [x, y - q * .2, z + q * .7], [x - q, y, z]], 4); }
    });
    // A length of track: two rails and the sleepers under them, 5 long.
    make('railPiece', M => { for (const x of [-.95, .95]) M.line([[x, .25, -2.5], [x, .25, 2.5]], 1); for (let k = 0; k < 4; k++) { const z = -1.9 + k * 1.25; M.line([[-1.4, .05, z], [1.4, .05, z], [1.4, .05, z + .35], [-1.4, .05, z + .35]], 0, true); } });

    // The great door of a dwarf hall, cut in a face of rock: a pointed arch with two leaves, runes round it, steps up to it.
    make('dwarfDoor', M => {
        M.box(0, -2, 6, 64, 72, 12);      // the face of rock runs on up into the roof
        const arch = (w, h, z, ink) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = Math.PI * t; pts.push([-Math.cos(a) * w, h + Math.sin(a) * w * 1.25, z]); } M.line([[-w, 0, z], ...pts, [w, 0, z]], ink); };
        arch(9, 15, -.05, 0); arch(10.6, 15, -.05, 4); arch(12.6, 15, -.05, 0);
        M.line([[0, 0, -.1], [0, 26, -.1]], 0); for (const s of [-1, 1]) { for (const y of [4, 10, 16]) M.line([[s * .8, y, -.1], [s * 7.6, y, -.1], [s * 7.6, y + 4.4, -.1], [s * .8, y + 4.4, -.1]], 0, true); M.line([[s * 2.2, 11.5, -.15], [s * 2.2, 13.6, -.15]], 4); }
        for (let i = 0; i < 22; i++) { const a = Math.PI * (i + .5) / 22, R = 11.6, x = -Math.cos(a) * R, y = 15 + Math.sin(a) * R * 1.25, k = i % 3; M.line(k === 0 ? [[x - .5, y - .5, -.12], [x + .5, y + .5, -.12], [x + .5, y - .5, -.12]] : k === 1 ? [[x, y - .6, -.12], [x, y + .6, -.12], [x + .5, y + .2, -.12]] : [[x - .5, y + .5, -.12], [x, y - .5, -.12], [x + .5, y + .5, -.12]], 5); }
        for (let k = 0; k < 4; k++) M.box(0, -2 + k * .7 - 1.4, -2 - (3 - k) * 1.6, 30 - k * 3, 1.4, 1.7);
        for (const s of [-1, 1]) { M.box(s * 22, -2, -1.5, 6, 30, 3); for (const y of [2, 26]) M.box(s * 22, y, -2, 7.4, 1.4, 4); }
        M.line([[-32, 32, -.05], [32, 32, -.05]], 0); for (let i = 0; i < 9; i++) M.line([[-28 + i * 7, 29, -.1], [-26 + i * 7, 31, -.1], [-24 + i * 7, 29, -.1]], 5);
    });
    // A squared pillar of a dwarf hall: plinth, fluted shaft, capital. 28 high.
    // The same pillar at sixteen heights, for standing floor to roof: the frame picks the height, the shaft 26 to 93.5 long, a broad abacus on the capital to bear on the rock.
    pose('dwarfPillarTall', 16, (M, u) => { const H = 26 + u * 72; M.box(0, -1, 0, 5, 2.2, 5); M.box(0, 1.2, 0, 3.4, H, 3.4); M.box(0, 1.2 + H, 0, 5, 3, 5); M.box(0, 4.2 + H, 0, 6.6, 1.6, 6.6);
        for (const s of [-1, 1]) for (const q of [-.85, 0, .85]) { M.line([[s * 1.72, 2, q], [s * 1.72, H + .6, q]], 0); M.line([[q, 2, s * 1.72], [q, H + .6, s * 1.72]], 0); }
        for (const y of [1.2 + H * .25, 1.2 + H * .7]) M.line([[-1.72, y, -1.72], [1.72, y, -1.72], [1.72, y, 1.72], [-1.72, y, 1.72]], 4, true); });
    make('dwarfPillar', M => { M.box(0, -1, 0, 5, 2.2, 5); M.box(0, 1.2, 0, 3.4, 23.8, 3.4); M.box(0, 25, 0, 5, 3, 5); for (const s of [-1, 1]) for (const q of [-.85, 0, .85]) { M.line([[s * 1.72, 2, q], [s * 1.72, 24.4, q]], 0); M.line([[q, 2, s * 1.72], [q, 24.4, s * 1.72]], 0); } for (const y of [7, 18]) M.line([[-1.72, y, -1.72], [1.72, y, -1.72], [1.72, y, 1.72], [-1.72, y, 1.72]], 4, true); });
    // A rope bridge slung between two rock towers 50 apart: planks sagging in a curve, two hand ropes and the uprights between.
    // A rope bridge across a crevasse, at the level of the floor. Each side: a lip of solid rock out to a sheer wall 26 down, with the crevasse 24 across
    // between the walls; on the lips, a pair of posts staked down with stays behind; between them planks hung from two ropes, with hand ropes above. It spans x, 60 from post to post.
    make('caveBridge', M => {
        const r = stream(371), Z = 17, zs = Array.from({ length: Z }, (_, i) => -32 + i * 5), jag = zs.map(() => (r() - .5) * 2.2);
        for (const s of [-1, 1]) { const lip = zs.map((z, i) => [s * (12.5 + jag[i] * s), .06, z]), out = zs.map(z => [s * 27, .06, z]), foot = zs.map((z, i) => [s * (11 + jag[i] * s * .6 + (r() - .5) * 1.5), -26, z]);
            const at = M.p.length / 3; for (const q of [...lip, ...out, ...foot]) M.p.push(...q);
            for (let i = 0; i < Z - 1; i++) { const a = at + i, b = at + Z + i, c = at + 2 * Z + i; M.t.push(a, a + 1, b, a + 1, b + 1, b, a, c, a + 1, a + 1, c, c + 1); }      // the lip and the wall, solid
            M.line(lip, 0); M.line(foot, 0); for (let i = 0; i < Z; i += 2) M.line([lip[i], foot[i]], 0);
            for (const z of [-1.5, 1.5]) { M.box(s * 30, -1, z, .7, 4.8, .7, 0); M.line([[s * 30, 3.6, z], [s * 34.5, .2, z * 1.6]], 0); M.box(s * 34.5, -.6, z * 1.6, .5, 1, .5, 0); }      // posts, stays and stakes
            M.line([[s * 30, 3.8, -1.5], [s * 30, 3.8, 1.5]], 0); }
        const E = 28.5, sag = x => .6 - 6 * (1 - (x / E) ** 2) ** 1.5, N = 40;
        for (let i = 0; i <= N; i++) { const x = -E + i * 2 * E / N, y = sag(x); M.line([[x, y, -1.3], [x, y, 1.3]], 4); if (i % 3 === 0) for (const z of [-1.4, 1.4]) M.line([[x, y, z], [x, y + 2.3 + .5 * (1 - (x / E) ** 2), z]], 0); }
        for (const z of [-1.4, 1.4]) { M.line(Array.from({ length: N + 1 }, (_, i) => { const x = -E + i * 2 * E / N; return [x, sag(x), z]; }), 0);
            M.line([[-30, 3.6, z], ...Array.from({ length: N + 1 }, (_, i) => { const x = -E + i * 2 * E / N; return [x, sag(x) + 2.3 + .5 * (1 - (x / E) ** 2), z]; }), [30, 3.6, z]], 0); }
    });
    // A shaft of daylight down through a hole in the roof: tall thin lines, motes hanging in it. H high, 12 across.
    for (const [k, H] of [[0, 40], [1, 70], [2, 110], [3, 160], [4, 230]].map(([k, H]) => [k, H])) make('sunShaft' + k, M => {
        const r = stream(380 + k); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + r() * .3, d = 3 + r() * 9; M.line([[Math.cos(a) * d, 0, Math.sin(a) * d], [Math.cos(a) * d * 1.15, H, Math.sin(a) * d * 1.15]], 0); }
        for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r() * 9, y = r() * H * .9, x = Math.cos(a) * d, z = Math.sin(a) * d; M.line([[x - .25, y, z], [x + .25, y, z]], 1); }
        M.line(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU; return [Math.cos(a) * 12, .1, Math.sin(a) * 12]; }), 3);
    });
    // A cave mouth: a face of rock 170 across and about 80 high, leaning back into the mountain, with a rounded opening 64 across and 25 high
    // cut through it, a rim of jutting rocks round the opening and teeth of rock hanging from its lip. Faces -z.
    make('caveMouth', M => {
        const r = stream(390), NX = 22, NY = 11, RX = 31, RY = 25, P = [], at = (i, j) => i * (NY + 1) + j;
        for (let i = 0; i <= NX; i++) for (let j = 0; j <= NY; j++) {
            const u = i / NX * 2 - 1, x = u * 85, top = 82 * (1 - .55 * Math.abs(u) ** 1.7) + (r() - .5) * 12, v = j / NY; let y = v * top;
            const e = Math.hypot(x / RX, y / RY); if (e < 1.12) { const k = 1.12 / Math.max(e, .001); y = Math.min(top, y * k); if (Math.abs(x) * k < RX * 1.12) { const nx = x * k; P.push([nx, y, y * .3 + (r() - .5) * 2.5]); continue; } }
            P.push([x, y, y * .3 + (j && j < NY ? (r() - .5) * 4 : 0) - (1 - Math.abs(u)) * 2]);
        }
        const inHole = (i, j) => { const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)].map(k => P[k]), cx = q.reduce((a, b) => a + b[0], 0) / 4, cy = q.reduce((a, b) => a + b[1], 0) / 4; return Math.hypot(cx / RX, cy / RY) < 1.1; };
        const tris = []; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) if (!inHole(i, j)) tris.push(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i, j + 1));
        M.faces(P, tris);
        for (let i = 0; i <= NX; i++) for (let j = 0; j < NY; j++) if (!(i < NX && inHole(i, j)) || !(i > 0 && inHole(i - 1, j))) { if ((i < NX && !inHole(i, j)) || (i > 0 && !inHole(i - 1, j))) M.line([P[at(i, j)], P[at(i, j + 1)]], 0); }
        for (let j = 0; j <= NY; j++) for (let i = 0; i < NX; i++) if ((j < NY && !inHole(i, j)) || (j > 0 && !inHole(i, j - 1))) M.line([P[at(i, j)], P[at(i + 1, j)]], 0);
        const rim = Array.from({ length: 25 }, (_, k) => { const a = Math.PI * k / 24, w = 1.1 + (r() - .5) * .12; return [-Math.cos(a) * RX * w, Math.sin(a) * RY * w, Math.sin(a) * RY * w * .3 - 1.5]; }); M.line(rim, 0);
        for (let k = 1; k < 24; k += 2) { const [x, y, z] = rim[k]; if (y < 10) continue; const L = 3 + r() * 5, w = 1 + r() * 1.2; M.line([[x - w, y, z], [x + (r() - .5), y - L, z - .3], [x + w, y, z]], 0); }      // teeth of rock from the lip
        for (let k = 0; k < 9; k++) { const a = Math.PI * (k + .5) / 9, x = -Math.cos(a) * RX * 1.35, y = Math.sin(a) * RY * 1.35, z = y * .3 - 2.5, q = 2.5 + r() * 2.5; M.line([[x - q, y, z], [x - q * .4, y + q * .9, z - .8], [x + q * .7, y + q * .6, z - .6], [x + q, y - q * .3, z], [x - q, y, z]], 0); }      // boulders jutting round it
    });
    // Falls from the roof to the floor, 40 high (scaled to fit), a curtain bellying forward, 8 across at the top and 22 at the foot, a pool round its foot.
    const curtain = (r, y, k) => { const t = y / 40, w = 4 + 10 * (1 - t) ** 2, x = (k / 10 * 2 - 1) * w; return [x + Math.sin(y * .31 + k * 1.7) * .5, y, -Math.sin(Math.PI * t) * 3.2 - (1 - t) ** 3 * 6 + Math.cos(k * 2.1) * .4]; };      // spreading forward into a mound at its foot
    const pool = (M, ink) => { M.line(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU; return [Math.cos(a) * 13, .15, Math.sin(a) * 7 - 3]; }), ink); M.line(Array.from({ length: 19 }, (_, i) => { const a = i / 18 * TAU; return [Math.cos(a) * 8.5, .15, Math.sin(a) * 4.5 - 3]; }), ink); };
    // Frozen: flowstone ice, ribbed and bulging, icicles hanging from its ledges.
    make('frozenFall', M => { const r = stream(400), P = [], at = (k, j) => k * 17 + j;
        for (let k = 0; k <= 10; k++) for (let j = 0; j <= 16; j++) P.push(curtain(r, 40 - j * 2.5, k));
        const tris = []; for (let k = 0; k < 10; k++) for (let j = 0; j < 16; j++) tris.push(at(k, j), at(k + 1, j), at(k + 1, j + 1), at(k, j), at(k + 1, j + 1), at(k, j + 1)); M.faces(P, tris);
        for (let k = 0; k <= 10; k++) M.line(Array.from({ length: 17 }, (_, j) => P[at(k, j)]), 0);
        for (let j = 2; j <= 16; j += 3) M.line(Array.from({ length: 11 }, (_, k) => P[at(k, j)]), 0);
        for (let i = 0; i < 16; i++) { const k = Math.floor(r() * 10), j = 2 + Math.floor(r() * 12), q = P[at(k, j)], L = 1.5 + r() * 3.5; M.line([[q[0] - .45, q[1], q[2] - .3], [q[0], q[1] - L, q[2] - .5], [q[0] + .45, q[1], q[2] - .3]], 0); }
        pool(M, 0); });
    // Molten: strands of lava pouring, each a run of dashes moving down; a seething pool below.
    pose('lavaFall', 12, (M, u) => { const r = stream(401);
        for (let k = 0; k <= 10; k++) { const sp = .8 + r() * .5, ph = r(); for (let n = 0; n < 7; n++) { const y0 = 40 * (1 - ((n + u * sp + ph) % 7) / 7), y1 = Math.max(0, y0 - 4.6); M.line([curtain(r, y0, k), curtain(r, (y0 + y1) / 2, k), curtain(r, y1, k)], k % 3 ? 0 : 4); }
            for (let n = 0; n < 4; n++) { const kk = k + .5; if (kk > 10) break; const y0 = 40 * (1 - ((n * 1.75 + u * sp * 1.3 + ph + .5) % 7) / 7), y1 = Math.max(0, y0 - 5); M.line([curtain(r, y0, kk), curtain(r, y1, kk)], 0); } }
        M.line(Array.from({ length: 11 }, (_, k) => curtain(r, 40, k)), 0); for (const k of [0, 10]) M.line(Array.from({ length: 11 }, (_, j) => curtain(r, 40 - j * 4, k)), 0); pool(M, 0);
        for (let n = 0; n < 8; n++) { const a = n / 8 * TAU + u * TAU / 8, d = 3 + 6 * ((n * .37 + u) % 1); M.line([[Math.cos(a) * d - .6, .2, Math.sin(a) * d * .5 - 3], [Math.cos(a) * d + .6, .2, Math.sin(a) * d * .5 - 3]], 4); } });
    // A giant centipede in pieces, each faced -z and laid one behind another along the way it has come, so the body bends as it goes: the head with its poison claws and feelers; body plates, each with a neck front and back to meet its neighbours and a pair of jointed legs; and the tail with its long trailing legs. A full step of the legs in each cycle.
    const plate = (M, w, h, y0) => { const rings = [[-.87, .5, .5], [-.6, .95, .9], [0, 1.05, 1], [.6, .95, .9], [.87, .5, .5]].map(([z, kw, kh]) => Array.from({ length: 8 }, (_, j) => { const a = (j + .5) / 8 * TAU, c = Math.cos(a), sn = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** .7 * w * kw, y0 + Math.max(-.55, sn) * h * kh, z]; }));
        M.loft(rings, 0, { caps: [false, false], hoops: [1, 3], posts: 2 }); };
    const legPair = (M, w, u, back) => { for (const sd of [-1, 1]) { const pl = u * TAU + (sd > 0 ? Math.PI : 0), f = -Math.sin(pl) * .55, lift = Math.max(0, Math.cos(pl)) * .45, b = back ? 1.6 : 1;
        M.line([[sd * w * .9, .55, 0], [sd * (w + 1.2 * b), 1.05 + lift * .45, f * .4 + (back ? .5 : 0)], [sd * (w + 2.5 * b), lift * .45, f + (back ? 1.6 : 0)], [sd * (w + 2.25 * b), 0, f + .35 + (back ? 1.9 : 0)]], 0); } };
    for (let k = 0; k < 3; k++) pose('centiSeg' + k, 12, (M, u) => { const w = [1.45, 1.25, 1.05][k]; plate(M, w, .55, .95); legPair(M, w, u, false); });
    pose('centiHead', 12, (M, u) => { const ph = u * TAU, op = .5 + .5 * Math.sin(ph * 2);
        M.loft([[.5, .45, .45], [0, 1, .85], [-.7, .9, .75], [-1.05, .45, .4]].map(([z, kw, kh]) => Array.from({ length: 8 }, (_, j) => { const a = (j + .5) / 8 * TAU; return [Math.cos(a) * 1.15 * kw, .9 + Math.max(-.6, Math.sin(a)) * .55 * kh, z]; })), 0, { caps: [false, true], hoops: [1, 2], posts: 2 });
        for (const sd of [-1, 1]) { M.line([[sd * .55, .45, -.5], [sd * (.95 + op * .25), .4, -1.3], [sd * (.25 + op * .35), .35, -1.85]], 0);      // the poison claws, opening and closing
            M.line(Array.from({ length: 7 }, (_, q0) => { const q = q0 / 6, a = .3 + .25 * q + .12 * Math.sin(ph * 2 + sd + q * 2); return [sd * (.4 + 4.4 * q * Math.sin(a)), 1.1 + Math.sin(q * Math.PI) * .8 + q * .1, -.8 - 4.4 * q * Math.cos(a)]; }), 0);      // the feelers, waving
            M.line([[sd * .5, 1.3, -.75], [sd * .62, 1.3, -.6]], 0); } });
    pose('centiTail', 12, (M, u) => { const ph = u * TAU; plate(M, .85, .45, .8); legPair(M, .85, u, true); });
    // A giant cave spider, faced -z: a head and an abdomen, eyes and fangs, and eight legs arching high at the knee, walking four at a time.
    const blob = (M, cx, cy, cz, rx, ry, rz, n = 8) => M.loft([-.85, -.45, 0, .45, .85].map(v => { const k = Math.sqrt(1 - v * v); return Array.from({ length: n }, (_, j) => { const a = j / n * TAU; return [cx + Math.cos(a) * rx * k, cy + v * ry, cz + Math.sin(a) * rz * k]; }); }), 0, { hoops: [1, 2, 3], posts: true });
    pose('caveSpider', 12, (M, u) => { const ph = u * TAU;
        blob(M, 0, 1.45, -.55, .85, .55, .95); blob(M, 0, 1.7, 1.55, 1.25, 1, 1.55);
        for (let i = 0; i < 3; i++) { const z = 1.1 + i * .55, w = .75 - i * .2; M.line([[-w, 2.55 - i * .1, z], [0, 2.7 - i * .12, z - .35], [w, 2.55 - i * .1, z]], 0); }      // chevrons on the abdomen
        for (const s of [-1, 1]) { M.line([[s * .22, 1.85, -1.3], [s * .3, 1.9, -1.4]], 0); M.line([[s * .25, 1.2, -1.4], [s * .3, .7, -1.55], [s * .15, .45, -1.45]], 0);      // eyes, fangs
            for (let i = 0; i < 4; i++) { const pl = ph + (i % 2 ? Math.PI : 0) + (s > 0 ? Math.PI : 0), swing = Math.sin(pl) * .28, lift = Math.max(0, Math.cos(pl)) * .6, a = (-1.05 + i * .7) + swing, ca = Math.cos(a), sa = Math.sin(a);
                const hip = [s * .7, 1.35, -.55 + sa * .5], knee = [s * (.7 + ca * 2.3), 3 + lift * .5, -.55 + sa * 2.6], foot = [s * (.7 + ca * 4.9), lift * .6, -.55 + sa * 5.2], tip = [s * (.7 + ca * 5.3), 0, -.55 + sa * 5.7];
                M.line([hip, knee, foot, tip], 0); } } });
    // A web spun across a corner of the cave: spokes, a spiral, and strands out to its anchors. It hangs in x and y, facing -z; 9 across the spiral, 13 to the anchors.
    // A natural bridge of rock across a cavern, from x -1 to 1 (scaled to the span): arching up a little in the middle and thinning there, thick and broad where it grows out of the walls, a few stalactites hanging under it.
    for (let k = 0; k < 3; k++) make('rockArch' + k, M => { const r = stream(421 + k), N = 16, rise = .08 + .04 * k, rings = [], low = [];
        for (let i = 0; i <= N; i++) { const x = -1 + 2 * i / N, e = x * x, cy = rise * (1 - e), th = .085 + .11 * e + (r() - .5) * .015, wd = .11 + .13 * e + (r() - .5) * .02; low.push([x, cy - th * .9]);
            rings.push(Array.from({ length: 7 }, (_, j) => { const a = j / 7 * TAU, w = 1 + (r() - .5) * .3; return [x + (r() - .5) * .012, cy + Math.sin(a) * th * w, Math.cos(a) * wd * w]; })); }
        M.loft(rings, 0, { caps: [true, true], hoops: rings.map((_, i) => i).filter(i => i % 2 === 0), posts: true });
        for (let j = 0; j < 4; j++) { const [x, y] = low[3 + Math.floor(r() * (N - 6))], z = (r() - .5) * .08, l = .03 + r() * .05; M.loft([M.ring(x, y + .02, z, .018, 5, 0), M.ring(x, y - l, z, .002, 5, 0)], 0, { caps: [false, false], hoops: false, posts: true }); } });
    // The timber frame where a mine track goes into the rock: two posts and a cap beam with braces in its corners, on a sill, 7 high, the track running through it along z.
    make('railPortal', M => { M.box(-2.3, 0, 0, .55, 7, .55); M.box(2.3, 0, 0, .55, 7, .55); M.box(0, 6.4, 0, 5.8, .7, .7); M.box(0, -.15, 0, 5.4, .3, .6);
        for (const sx of [-1, 1]) M.line([[sx * 2.05, 5, 0], [sx * 1.1, 6.4, 0]], 0); M.line([[-2, 6.8, 0], [-1.2, 7.1, .2], [-.2, 6.9, -.1], [.8, 7.15, .15], [2, 6.85, 0]], 0); });
    // One pool of a rimstone terrace: water level at y 0, an oval longer across (x) than down the slope (z), its rim standing proud round the front (+z, downhill) and both sides, the rim's face running down below to meet whatever lies beneath; the open back, at -z, is where the water laps against the rising floor.
    for (let k = 0; k < 3; k++) make('rimPool' + k, M => { const w = 2.8 + k * .8, b = 1.3 + k * .3, cb = 1.5 + k * .3, N = 24, open = .85,
            at = (a, grow) => { const rr = (1 + .07 * Math.sin(5 * a + k * 1.7)) * grow, z = Math.cos(a); return [w * Math.sin(a) * rr, 0, (z >= 0 ? b : cb) * z * rr]; },
            water = Array.from({ length: N }, (_, i) => at(i / N * TAU, 1)), rim = Array.from({ length: 17 }, (_, i) => -(Math.PI - open) + 2 * (Math.PI - open) * i / 16);
        const band = y => [...rim.map(a => { const q = at(a, 1.16); return [q[0], y, q[2]]; }), ...rim.slice().reverse().map(a => { const q = at(a, 1); return [q[0], y, q[2]]; })];
        M.loft([band(.45), band(-3)], 0, { caps: [false, false], hoops: [0], posts: 8 });
        M.loft([water], 5, { caps: [true, false], hoops: true, posts: false });
        for (const f of [.7, .42, .16]) M.line([...water, water[0]].map(q => [q[0] * f, .03, q[2] * f]), 5); });
    // Basalt: a pack of hexagonal columns standing shoulder to shoulder, stepped up towards the back (+z, against the wall), a few of their tops glowing with the heat underneath.
    for (let k = 0; k < 3; k++) make('basaltCluster' + k, M => { const r = stream(401 + k), rad = [2, 2, 3][k], S = 1.74;
        for (let q = -rad; q <= rad; q++) for (let t = Math.max(-rad, -q - rad); t <= Math.min(rad, -q + rad); t++) { const x = (q + t / 2) * S, z = t * S * .866; if (r() < .12 && Math.abs(q) + Math.abs(t) > 1) continue;
            const h = Math.max(1.2, 3 + (z / (rad * S * .866) + 1) * (2.5 + k) + (r() - .5) * 3.5); M.loft([M.ring(x, -.6, z, 1, 6, 0), M.ring(x, h, z, 1, 6, 0)], 0, { caps: [false, true], hoops: true, posts: true });
            if (r() < .18) M.line([...M.ring(x, h + .04, z, .55, 6, 0), M.ring(x, h + .04, z, .55, 6, 0)[0]], 4); } });
    // A block of old ice with something frozen in it: edges only, so what is inside shows; three tiers, narrowing to the top, and a few cracks across its faces. Fits a mammoth at the same size.
    make('mammothIce', M => { const r = stream(381), J = () => (r() - .5) * .5, tier = (w, d, y) => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => [x + J(), y + J() * .6, z + J()]);
        const T = [tier(2.6, 4.9, -.3), tier(2.85, 5.1, 3.9), tier(2.1, 4.3, 6.8)]; for (const t of T) M.line([...t, t[0]], 0); for (let k = 0; k < 4; k++) M.line(T.map(t => t[k]), 0);
        for (let c = 0; c < 7; c++) { const k = Math.floor(r() * 4), a = T[0][k], b = T[0][(k + 1) % 4], u = .2 + r() * .6, v = .2 + r() * .6, p = (t, s) => [a[0] + (b[0] - a[0]) * t, -.3 + s * 6.6, a[2] + (b[2] - a[2]) * t]; M.line([p(u, v), p(u + (r() - .5) * .3, v + .12), p(u + (r() - .5) * .4, v + .25)], 0); } });
    make('caveWeb', M => { const r = stream(391), S = 11, sp = Array.from({ length: S }, (_, j) => j / S * TAU + (r() - .5) * .3), turns = 9, pts = [];
        for (let j = 0; j < S; j++) { const L = 9.2 + r() * .8; M.line([[0, 0, 0], [Math.cos(sp[j]) * L, Math.sin(sp[j]) * L, 0]], 0); }
        for (let k = 0; k <= S * turns; k++) { const j = k % S, rr = .8 + 8.4 * k / (S * turns) + (r() - .5) * .25; pts.push([Math.cos(sp[j]) * rr, Math.sin(sp[j]) * rr, 0]); } M.line(pts, 0);
        for (let j = 0; j < S; j += 3) { const a = sp[j]; M.line([[Math.cos(a) * 9.6, Math.sin(a) * 9.6, 0], [Math.cos(a + .15) * 13, Math.sin(a + .15) * 13, 0]], 0); } });
})();
