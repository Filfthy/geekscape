'use strict';
// The Jungle's trees, ruins and creatures, all made here and added to MODELS.
// Giant emergent trees on buttress roots, canopy trees hung with vines, tree ferns, bananas and banyans; the great stepped temple,
// smaller ruined temples, colossal stone heads and carved stelae; a cliff with its waterfall; macaws, monkeys, crocodiles and the giant snake.
// Models stand on y = 0 and face -z. Line colours: 0 the thing's own, 1 white, 2 red, 3 green, 4 yellow, 5 cyan, 6 magenta, 7 blue, 8 orange, 9 teal, 10 bark, 11 violet.
(() => {
    const TAU = Math.PI * 2, { stream, pose, make, placed, tube, stack, leaves, pane, gable } = BUILD, mix = (a, b, t) => a + (b - a) * t;
    const limb = (M, a, b, w0, w1) => tube(M, [[...a, w0], [mix(a[0], b[0], .45), mix(a[1], b[1], .6), mix(a[2], b[2], .45), (w0 + w1) / 2], [...b, w1]], 10, 4, { hoops: false });
    const vine = (M, r, x, y, z, l, ink = 3) => M.line([[x, y, z], [x + (r() - .5) * .5, y - l * .5, z + (r() - .5) * .5], [x + (r() - .5) * .8, y - l, z + (r() - .5) * .8]], ink);
    const bloom = (M, x, y, z, w, ink) => { M.line([[x - w, y, z], [x + w, y, z]], ink); M.line([[x, y - w, z], [x, y + w, z]], ink); M.line([[x, y, z - w], [x, y, z + w]], ink); };      // a flower: a small bright star of three strokes
    // A leaf: its outline from [along, half-width] pairs (both as fractions of its length), mirrored about a midrib that rises and droops, and filled.
    const blade = (M, at, a, len, lift, droop, shape, ink = 0, rib = true) => {
        const P = (t, w) => [at[0] + Math.cos(a) * len * t - Math.sin(a) * w * len, at[1] + len * (lift * Math.sin(t * 2.2) - droop * t * t), at[2] + Math.sin(a) * len * t + Math.cos(a) * w * len];
        const n = shape.length, L = shape.map(([t, w]) => P(t, w)), R = shape.map(([t, w]) => P(t, -w)), mid = P(shape.reduce((s, q) => s + q[0], 0) / n, 0), tris = [];
        for (let i = 0; i < n - 1; i++) tris.push(0, 1 + i, 2 + i, 0, 1 + n + i, 2 + n + i);
        M.faces([mid, ...L, ...R], tris); M.line(L, ink); M.line(R, ink); if (rib) M.line([0, .25, .5, .75, 1].map(t => P(mix(shape[0][0], shape[n - 1][0], t), 0)), ink);
    };

    // ---------- Trees and plants ----------
    // Canopy trees: a crown of broad flattened lumps on spreading limbs, vines hanging from its rim; two of them in flower.
    for (let k = 0; k < 4; k++) make('canopyTree' + k, M => {
        const r = stream(5100 + k), H = [15, 18, 13, 20][k], n = [5, 6, 4, 6][k], a0 = r() * TAU, lx = (r() - .5) * 1.6, lz = (r() - .5) * 1.6, top = [lx, H * .72, lz], ends = [];
        tube(M, [[0, -.6, 0, .8], [lx * .3, H * .35, lz * .3, .55], [...top, .42]], 10, 6, { hoops: [0] });
        for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU + (r() - .5) * .5, d = 3 + r() * 2.2, e = [lx + Math.cos(a) * d, H + r() * 2, lz + Math.sin(a) * d]; limb(M, top, e, .32, .14); leaves(M, r, e[0], e[1] + .5, e[2], 2.7 + r() * .8, 0, 6, .55); ends.push(e); }
        leaves(M, r, lx, H + 2.7, lz, 3.3, 0, 7, .6);
        for (let i = 0; i < 6; i++) { const e = ends[i % n], a = r() * TAU; vine(M, r, e[0] + Math.cos(a) * 2.2, e[1] - .9, e[2] + Math.sin(a) * 2.2, 3 + r() * H * .55); }
        if (k === 1 || k === 3) for (let i = 0; i < 18; i++) { const e = ends[i % n], a = r() * TAU, d = i % 3 ? 2.7 + r() * .3 : r() * .8; bloom(M, e[0] + Math.cos(a) * d, e[1] + (i % 3 ? .8 + r() * .5 : 2.4), e[2] + Math.sin(a) * d, .48, k === 1 ? 2 : 6); }
    });
    // Mangroves: a short trunk held up off the mud on a cage of arching stilt roots that plunge into the water, a low spreading crown of leaf lumps,
    // and thin aerial roots dropping straight down from the limbs. Its roots reach to y -.8 so they sink below the water line.
    for (let k = 0; k < 3; k++) make('mangrove' + k, M => {
        const r = stream(5900 + k), H = [7, 8.5, 6][k], n = [6, 7, 6][k], lx = (r() - .5) * 1.2, lz = (r() - .5) * 1.2, top = [lx, H * .62, lz], ends = [];
        tube(M, [[0, 1.6, 0, .3], [lx * .4, H * .35, lz * .4, .26], [...top, .2]], 10, 5, { hoops: [0] });
        for (let i = 0; i < n; i++) { const a = i / n * TAU + (r() - .5) * .5, y0 = 1.5 + r() * 1.7, R = 1.7 + r() * 1.5, c = Math.cos(a), sn = Math.sin(a), pts = [];
            for (let j = 0; j <= 6; j++) { const t = j / 6, rr = R * (1 - (1 - t) ** 2), y = mix(y0, -.8, t * t) + Math.sin(t * Math.PI) * .45; pts.push([c * (.15 + rr), y, sn * (.15 + rr)]); }
            M.line(pts, 10); }      // the stilt roots, arching out and down into the water
        const m = [3, 4, 3][k], a0 = r() * TAU;
        for (let i = 0; i < m; i++) { const a = a0 + i / m * TAU + (r() - .5) * .5, d = 2.2 + r() * 1.4, e = [lx + Math.cos(a) * d, H + r() * 1.2, lz + Math.sin(a) * d]; limb(M, top, e, .2, .1); leaves(M, r, e[0], e[1] + .4, e[2], 2.3 + r() * .6, 0, 5, .5); ends.push(e); }
        leaves(M, r, lx, H + 1.8, lz, 2.7, 0, 6, .55);
        for (let i = 0; i < 2; i++) { const e = ends[i % m], t = .45 + r() * .4, x = mix(top[0], e[0], t), y = mix(top[1], e[1], t) - .2, z = mix(top[2], e[2], t); M.line([[x, y, z], [x + (r() - .5) * .3, y * .5, z + (r() - .5) * .3], [x + (r() - .5) * .4, -.8, z + (r() - .5) * .4]], 10); }      // aerial roots
    });
    // Emergent trees, standing high over the canopy: a tall pale trunk on buttress roots, the limbs spreading wide at the top under a flat umbrella of leaves.
    for (let k = 0; k < 3; k++) make('kapok' + k, M => {
        const r = stream(5200 + k), H = [44, 52, 38][k], n = 10, fl = Array.from({ length: n }, () => .85 + r() * .3);
        M.loft([[-1, 2.1], [2, 1.5], [8, 1.25], [H * .5, 1], [H * .82, .72]].map(([y, w]) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [Math.cos(a) * w * fl[i], y, Math.sin(a) * w * fl[i]]; })), 10, { hoops: [0, 4], posts: 2 });
        const b0 = r() * TAU; for (let i = 0; i < 5; i++) { const a = b0 + i / 5 * TAU + (r() - .5) * .4, out = 5 + r() * 2.5, up = 6 + r() * 3, c = Math.cos(a), s = Math.sin(a);
            const P = [[c * 1.2, up, s * 1.2], [c * 2.2, up * .45, s * 2.2], [c * out * .7, up * .1, s * out * .7], [c * out, -.4, s * out], [c * 1.2, -.4, s * 1.2]]; M.faces(P, [0, 1, 4, 1, 2, 4, 2, 3, 4]); M.line(P.slice(0, 4), 10); }
        const top = [0, H * .8, 0], a0 = r() * TAU;
        for (let i = 0; i < 6; i++) { const a = a0 + i / 6 * TAU + (r() - .5) * .4, d = 7 + r() * 4, e = [Math.cos(a) * d, H * .93 + r() * 2, Math.sin(a) * d]; tube(M, [[...top, .7], [Math.cos(a) * d * .45, H * .87, Math.sin(a) * d * .45, .45], [...e, .22]], 10, 4, { hoops: false }); leaves(M, r, e[0], e[1] + 1, e[2], 4.7 + r(), 0, 7, .4); }
        leaves(M, r, 0, H + 1.6, 0, 6, 0, 9, .38);
        for (let i = 0; i < 7; i++) { const a = r() * TAU, d = 4 + r() * 6; vine(M, r, Math.cos(a) * d, H * .9, Math.sin(a) * d, 8 + r() * 16); }
    });
    // Tree ferns: a thin shaggy trunk with a crown of arching fronds.
    for (let k = 0; k < 2; k++) make('treeFern' + k, M => {
        const r = stream(5300 + k), H = [5.5, 7.5][k], lean = (r() - .5) * 1.4;
        tube(M, [[0, -.4, 0, .34], [lean * .4, H * .5, 0, .27], [lean, H, 0, .32]], 10, 5, { hoops: false });
        for (let i = 0; i < 6; i++) { const y = H * (.15 + i * .13), x = lean * y / H; M.line([[x - .3, y, 0], [x + .3, y + .15, 0]], 10); }
        for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + r() * .3, l = 3 + r(), at = (t, s) => [lean + Math.cos(a) * l * t - Math.sin(a) * s, H + 1.5 * Math.sin(t * 2.4) - .4 * t, Math.sin(a) * l * t + Math.cos(a) * s];
            M.line([0, .25, .5, .75, 1].map(t => at(t, 0)), 0); for (const t of [.2, .35, .5, .65, .8]) { const w = .55 * Math.sin(t * 3.1); M.line([at(t + .08, -w), at(t, 0), at(t + .08, w)], 0); } }
    });
    // Bananas: broad paddle leaves, some torn, from a short stem; the second with a bunch of fruit and its purple flower hanging below.
    for (let k = 0; k < 2; k++) make('banana' + k, M => {
        const r = stream(5400 + k), H = 2.6 + k * .9;
        stack(M, [[-.3, .4], [H * .6, .34], [H, .28]], 0, 6, { hoops: [0] });
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r() * .4, len = 3.8 + r(); blade(M, [Math.cos(a) * .2, H, Math.sin(a) * .2], a, len, .22 + r() * .12, .3 + r() * .25, [[0, 0], [.06, .12], [.3, .18], [.6, .18], [.86, .12], [1, 0]]);
            if (i % 2) for (const t of [.4, .62]) { const P = w => [Math.cos(a) * len * t - Math.sin(a) * w * len, H + len * (.28 * Math.sin(t * 2.2) - .42 * t * t), Math.sin(a) * len * t + Math.cos(a) * w * len]; M.line([P(.02), P(.17)], 0); } }
        if (k) { const a = r() * TAU, x = Math.cos(a) * .7, z = Math.sin(a) * .7; M.line([[0, H, 0], [x, H + .3, z], [x * 1.4, H - .8, z * 1.4]], 0); stack(M, [[H - .8, .5, .5, x * 1.4, z * 1.4], [H - 2, .55, .55, x * 1.5, z * 1.5], [H - 2.6, .35, .35, x * 1.5, z * 1.5]], 4, 7, { hoops: true }); stack(M, [[H - 2.6, .3, .3, x * 1.5, z * 1.5], [H - 3.3, .32, .32, x * 1.5, z * 1.5], [H - 3.8, .02, .02, x * 1.5, z * 1.5]], 6, 6, { hoops: true }); }
    });
    // A banyan: several trunks rising into one wide crown, roots hanging from its limbs all the way to the ground.
    make('banyan', M => {
        const r = stream(5500), H = 13, ends = [];
        for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + r() * .5, d = i ? 2 + r() * 1.5 : 0; tube(M, [[Math.cos(a) * d, -.5, Math.sin(a) * d, .9], [Math.cos(a) * d * .5, H * .5, Math.sin(a) * d * .5, .7], [0, H * .8, 0, .6]], 10, 6, { hoops: false }); }
        const a0 = r() * TAU; for (let i = 0; i < 7; i++) { const a = a0 + i / 7 * TAU, d = 8 + r() * 4, e = [Math.cos(a) * d, H + r() * 2, Math.sin(a) * d]; tube(M, [[0, H * .8, 0, .55], [Math.cos(a) * d * .5, H * .95, Math.sin(a) * d * .5, .4], [...e, .25]], 10, 4, { hoops: false }); leaves(M, r, e[0], e[1] + 1, e[2], 4 + r(), 0, 8, .5); ends.push([a, d]); }
        leaves(M, r, 0, H + 2.5, 0, 5, 0, 8, .55);
        for (let i = 0; i < 28; i++) { const [a, d0] = ends[i % 7], d = d0 * (.35 + r() * .6), b = a + (r() - .5) * .5, x = Math.cos(b) * d, z = Math.sin(b) * d, y = H * .93 + (d / d0) * 1.5; M.line([[x, y, z], [x + (r() - .5) * .3, y * .5, z + (r() - .5) * .3], [x + (r() - .5) * .5, -.3, z + (r() - .5) * .5]], 10); }
    });
    // Elephant ears: big heart-shaped leaves hanging from tall stalks.
    make('elephantEar', M => {
        const r = stream(5600);
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + r() * .5, h = 1.8 + r() * 1.3, top = [Math.cos(a) * .7, h, Math.sin(a) * .7]; M.line([[0, 0, 0], [Math.cos(a) * .35, h * .6, Math.sin(a) * .35], top], 0);
            blade(M, top, a, 1.7 + r() * .6, .05, .75, [[0, 0], [-.18, .3], [.06, .56], [.42, .56], [.76, .32], [1, 0]]); }
    });

    // ---------- The ruins ----------
    // A stepped temple: tiers with upright walls, each with a moulding round it; a stair up the middle of the front; a shrine on top under a pierced roof comb.
    // Overgrown: vines down the walls and greenery on the ledges, and on a ruin, a tree rooted in its top.
    const temple = (M, r, o) => {
        const { tiers, w0, step, h, stairW, ruin } = o, top = tiers * h, wt = w0 - tiers * step, zb = -(w0 + h * 1.8), zt = -wt;
        for (let i = 0; i < tiers; i++) { const w = w0 - i * step, y = i * h; if (ruin && i >= tiers - 2 && i % 2) { M.box(w * .2, y, w * .1, w * 1.6, h, w * 1.8); continue; } M.box(0, y, 0, w * 2, h, w * 2);
            for (const s of [-1, 1]) { M.line([[-w - .02, y + h * .72, s * w], [w + .02, y + h * .72, s * w]].map(([x, yy, z]) => [x, yy, z + s * .02]), 0); M.line([[s * (w + .02), y + h * .72, -w], [s * (w + .02), y + h * .72, w]], 0); } }
        // the stair: a ramp standing out from the front, with its steps and the low walls either side
        const P = [[-stairW, -.2, zb], [stairW, -.2, zb], [stairW, top, zt], [-stairW, top, zt], [-stairW, -.2, zt], [stairW, -.2, zt]];
        M.faces(P, [0, 1, 2, 0, 2, 3, 0, 3, 4, 1, 2, 5]); M.line([P[4], P[0], P[3]], 0); M.line([P[5], P[1], P[2]], 0); M.line([P[0], P[1]], 0);
        const steps = Math.round(top / .3); for (let i = 1; i < steps; i++) { const y = i * top / steps, z = mix(zb, zt, y / top); M.line([[-stairW + .25, y, z - .01], [stairW - .25, y, z - .01]], 0); }
        for (const s of [-1, 1]) M.line([[s * (stairW - .25), -.2, zb - .02], [s * (stairW - .25), top, zt - .02]], 0);
        // the shrine on top, its three doorways, the roof and the roof comb with its openings
        const sw = wt * .8, sd = wt * .7, sh = h * 2.4; M.box(0, top, 0, sw * 2, sh, sd * 2);
        for (const x of [-sw * .55, 0, sw * .55]) M.line([[x - sw * .14, top, -sd - .03], [x - sw * .14, top + sh * .62, -sd - .03], [x + sw * .14, top + sh * .62, -sd - .03], [x + sw * .14, top, -sd - .03]], 0);
        if (!ruin) { M.box(0, top + sh, 0, sw * 2.15, h * .35, sd * 2.15); const cy = top + sh + h * .35, ch = h * 2.2; M.box(0, cy, sd * .2, sw * 1.6, ch, sd * .35);
            for (const x of [-.5, 0, .5]) for (const y of [.25, .6]) { const X = x * sw * 1.1, Y = cy + ch * y, q = sw * .13; M.line([[X - q, Y, sd * .2 - sd * .18 - .03], [X - q, Y + ch * .22, sd * .2 - sd * .18 - .03], [X + q, Y + ch * .22, sd * .2 - sd * .18 - .03], [X + q, Y, sd * .2 - sd * .18 - .03]], 0, true); } }
        else { tube(M, [[0, top + sh - .3, 0, .5], [.6, top + sh + 2.5, .3, .4], [.2, top + sh + 5, 0, .32]], 10, 5, { hoops: false }); for (let i = 0; i < 5; i++) leaves(M, r, (r() - .5) * 6, top + sh + 5 + r() * 2, (r() - .5) * 6, 2.4 + r(), 3, 7, .55);
            for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, x = s * (sw * .6 + r() * sw * .4), z = (r() - .5) * sd * 2; M.line([[x * .6, top + sh, z * .6], [x, top + sh * .4, z * 1.02], [x * 1.4, top - h * (1 + r() * tiers * .6), z * 1.4]], 10); } }
        // greenery: vines down the walls, and clumps of leaves on the ledges
        for (let i = 0; i < tiers * 4; i++) { const t = Math.floor(r() * tiers), w = w0 - t * step, y = (t + 1) * h, side = Math.floor(r() * 4), u = (r() * 2 - 1) * w * .85, at = [[u, -w - .05], [w + .05, u], [u, w + .05], [-w - .05, u]][side];
            if (side === 0 && Math.abs(u) < stairW + .4) continue; vine(M, r, at[0], y, at[1], h * (.6 + r() * 1.8)); if (r() < .4) leaves(M, r, at[0] * .97, y + .3, at[1] * .97, h * (.5 + r() * .4), 3, 6, .6); }
    };
    make('stepTemple', M => temple(M, stream(5700), { tiers: 8, w0: 8, step: .75, h: .9, stairW: 1.25 }));
    for (let k = 0; k < 2; k++) make('ruinTemple' + k, M => temple(M, stream(5710 + k), { tiers: 5 - k, w0: 5.5, step: .8, h: 1, stairW: 1, ruin: true }));

    // A colossal stone head in a helmet: broad nose, full lips, heavy-lidded eyes, flaps over the ears. Every feature lies on the stone's surface.
    {   const ROWS = [[0, 2, 1.8], [1, 2.7, 2.4], [2.5, 3, 2.7], [4, 3.05, 2.75], [4.55, 3.2, 2.9], [5.4, 3.25, 2.95], [6.3, 2.85, 2.55], [7, 1.85, 1.65], [7.35, .2, .2]];
        const at = y => { let i = 0; while (i < ROWS.length - 2 && ROWS[i + 1][0] < y) i++; const [y0, a0, b0] = ROWS[i], [y1, a1, b1] = ROWS[i + 1], t = Math.max(0, Math.min(1, (y - y0) / (y1 - y0))); return [mix(a0, a1, t), mix(b0, b1, t)]; };
        const front = (x, y, out = .03) => { const [a, b] = at(y); return [x, y, -b * Math.sqrt(Math.max(0, 1 - (x / a) ** 2)) - out]; };
        const side = (s, z, y, out = .03) => { const [a, b] = at(y); return [s * (a * Math.sqrt(Math.max(0, 1 - (z / b) ** 2)) + out), y, z]; };
        make('stoneHead', M => {
            const r = stream(5800), n = 18;
            M.loft(ROWS.map(([y, a, b]) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU; return [Math.cos(q) * a, y, Math.sin(q) * b]; })), 0, { hoops: [4, 5], posts: 3 });
            for (const s of [-1, 1]) {
                const cx = s * 1.15, eye = Array.from({ length: 13 }, (_, i) => { const q = i / 12 * TAU; return front(cx + Math.cos(q) * .58, 3.5 + Math.sin(q) * (Math.sin(q) > 0 ? .26 : .16)); }); M.line(eye, 0);
                M.line(Array.from({ length: 7 }, (_, i) => { const q = i / 6 * Math.PI; return front(cx + Math.cos(q) * .62, 3.62 + Math.sin(q) * .1); }), 0);      // the heavy upper lid
                M.line(Array.from({ length: 7 }, (_, i) => front(cx + (i / 6 - .5) * 1.5, 4.02 + Math.sin(i / 6 * Math.PI) * .16)), 0);      // the brow
                M.line(Array.from({ length: 9 }, (_, i) => { const q = i / 8 * TAU; return front(cx + Math.cos(q) * .12, 3.47 + Math.sin(q) * .12, .05); }), 0);      // the drilled pupil
                M.line([front(s * .24, 3.55, .06), front(s * .36, 2.75, .32), front(s * .72, 2.3, .26), front(s * .58, 2.05, .14), front(s * .2, 2.12, .22), front(0, 2.08, .24)], 0);      // the side of the nose and its nostril wing
                M.line([front(s * .62, 2.22, .2), front(s * .42, 2.2, .22), front(s * .34, 2.32, .26)], 0);
                for (const [z0, z1] of [[-1.7, 1.2]]) { M.line([side(s, z0, 2), side(s, z0, 4.55), side(s, z1, 4.55), side(s, z1, 2.2), side(s, z0, 2)], 0); M.line(Array.from({ length: 10 }, (_, i) => { const q = i / 9 * TAU; return side(s, -.25 + Math.cos(q) * .55, 3.3 + Math.sin(q) * .55, .06); }), 0); }      // ear flap and the round ear ornament
            }
            M.line(Array.from({ length: 11 }, (_, i) => { const x = (i / 10 - .5) * 2.1; return front(x, 1.62 + .16 * Math.cos(x * 1.4) - (Math.abs(x) > .9 ? .12 : 0), .08); }), 0);      // upper lip
            M.line(Array.from({ length: 11 }, (_, i) => { const x = (i / 10 - .5) * 2.1; return front(x, 1.52 - (Math.abs(x) > .9 ? .1 : 0), .05); }), 0);      // the mouth
            M.line(Array.from({ length: 11 }, (_, i) => { const x = (i / 10 - .5) * 1.9; return front(x, 1.45 - .42 * Math.cos(x * 1.55), .08); }), 0);      // lower lip
            for (let i = -3; i <= 3; i++) M.line([front(i * .55, 4.58, .05), front(i * .56, 5.38, .05)], 0);      // the helmet's band, ribbed
            M.line(Array.from({ length: 9 }, (_, i) => front((i / 8 - .5) * 3.6, 5.9 + Math.sin(i / 8 * Math.PI) * .7, .04)), 0);
            for (let i = 0; i < 9; i++) { const a = r() * TAU, y = 5 + r() * 1.8, [A, B] = at(y); vine(M, r, Math.cos(a) * A * 1.02, y, Math.sin(a) * B * 1.02, 1 + r() * 2.2); }
        });
    }
    // Stelae: carved standing stones, a grid of glyphs down the front.
    for (let k = 0; k < 2; k++) make('stela' + k, M => {
        const r = stream(5900 + k), H = [6, 7.6][k], W = 1.15, D = .42; M.box(0, -.5, 0, W * 2, H + .5, D * 2); M.box(0, H, 0, W * 2.25, .45, D * 2.3);
        for (let row = 0; row < 6; row++) for (const c of [-1, 1]) { const x = c * W * .48, y = H - .55 - row * (H - 1) / 6, q = W * .4, z = -D - .03, g = (H - 1) / 6 * .42; M.line([[x - q, y - g, z], [x - q, y + g, z], [x + q, y + g, z], [x + q, y - g, z]], 0, true);
            const kind = Math.floor(r() * 4); if (kind === 0) M.line(Array.from({ length: 7 }, (_, i) => [x + Math.cos(i / 6 * TAU) * q * .4, y + Math.sin(i / 6 * TAU) * g * .5, z]), 0); else if (kind === 1) { M.line([[x - q * .6, y, z], [x + q * .6, y, z]], 0); M.line([[x - q * .6, y + g * .45, z], [x + q * .6, y + g * .45, z]], 0); } else if (kind === 2) { M.line([[x - q * .5, y - g * .5, z], [x + q * .5, y + g * .5, z]], 0); M.line([[x - q * .5, y + g * .5, z], [x + q * .5, y - g * .5, z]], 0); } else M.line([[x - q * .5, y - g * .5, z], [x - q * .5, y + g * .4, z], [x + q * .4, y + g * .4, z], [x + q * .4, y - g * .2, z], [x, y - g * .2, z]], 0); }
        for (let i = 0; i < 3; i++) vine(M, r, (r() - .5) * W * 2, H + .4, -D - .05, 1 + r() * 2.5);
    });

    // ---------- The waterfall ----------
    // A curved cliff, open to the front, a notch in its rim where the water pours over; greenery along the top and vines down its face.
    {   const R = 14, H0 = 22, N = 17, A = 1.55, MID = (N - 1) / 2, Hof = (i, r) => { const e = Math.abs(i - MID) / MID; return Math.abs(i - MID) <= 1 ? H0 - 2.2 : H0 * (1 - .55 * e ** 2.2) + (r() - .5) * 5; };
        // A crag: a sheer faceted face inside the horseshoe, a ledge along the top, and behind, a long slope down to the ground, so from behind it is a hill.
        make('fallCliff', M => {
            const r = stream(6000), hs = Array.from({ length: N }, (_, i) => Hof(i, r)), th = i => -A + i / (N - 1) * 2 * A, pt = (i, d, y) => [Math.sin(th(i)) * (R + d), y, Math.cos(th(i)) * (R + d)];
            const LV = [0, .3, .62, 1], jut = Array.from({ length: N }, (_, i) => LV.map((f, k) => k === 0 || k === 3 || Math.abs(i - MID) <= 1 ? 0 : (r() - .5) * 2.4));
            const sec = i => { const h = hs[i]; return [...LV.map((f, k) => pt(i, jut[i][k], k === 0 ? -1 : h * f)), pt(i, 4 + r() * 2, h + .6), pt(i, 12 + r() * 3, h * .62 + r() * 2), pt(i, 18 + r() * 3, h * .25), pt(i, 25 + r() * 3, -1)]; };
            const S = Array.from({ length: N }, (_, i) => sec(i)), K = S[0].length, P = S.flat(), tris = [];
            for (let i = 0; i < N - 1; i++) for (let k = 0; k < K - 1; k++) { const a = i * K + k, b = a + K; tris.push(a, a + 1, b + 1, a, b + 1, b); }
            for (const i of [0, N - 1]) for (let k = 1; k < K - 1; k++) tris.push(i * K, i * K + k, i * K + k + 1);      // the ends closed
            M.faces(P, tris);
            for (let k = 1; k < K; k++) M.line(S.map(c => c[k]), 0);      // the top edge, the ledge, the slope's contours and its foot
            M.line(S.map(c => c[0]), 0);
            for (const i of [0, N - 1]) M.line(S[i], 0);
            for (let i = 1; i < N - 1; i++) { if (Math.abs(i - MID) <= 1) continue; M.line(S[i].slice(0, 4), 0); for (let k = 0; k < 3; k++) if (r() < .6) M.line(r() < .5 ? [S[i][k], S[i + 1][k + 1]] : [S[i][k + 1], S[i + 1][k]], 0); }      // the face broken into facets
            for (let i = 0; i < N; i += 3) M.line(S[i].slice(4), 0);      // down the back slope
            for (const s of [-1, 1]) M.line([pt(MID + s * 1.1, .5, H0 - 1.9), pt(MID + s * .9, 6, H0 - 1.6), pt(MID + s * 1.2, 13, H0 * .62 + .8)], 5);      // the stream that feeds it, coming over the top
            for (let i = 0; i < N; i++) { if (Math.abs(i - MID) <= 1) continue; leaves(M, r, ...pt(i, 3 + r() * 4, hs[i] + 1.2), 2.6 + r() * 1.2, 3, 7, .55); if (r() < .5) leaves(M, r, ...pt(i, 14 + r() * 6, hs[i] * .5 + 1.5), 2.4 + r(), 3, 6, .5); if (i % 2) vine(M, r, ...pt(i, jut[i][3] - .05, hs[i]), 3 + r() * 8); }
        });
        // The falling water: streaks pouring off the lip and down the face, the edges of the fall, and rings spreading from where it lands.
        pose('fallWater', 16, (M, u) => {
            const top = H0 - 2, z0 = R - .4, X = 2.9, zAt = y => z0 - 2.4 * (1 - y / top) ** 1.6;
            M.faces([[-X, top, z0], [X, top, z0], [X * 1.35, 0, zAt(0)], [-X * 1.35, 0, zAt(0)]], [0, 1, 2, 0, 2, 3]);
            for (const s of [-1, 1]) M.line(Array.from({ length: 7 }, (_, j) => { const y = top * (1 - j / 6); return [s * X * mix(1, 1.35, j / 6), y, zAt(y) - .05]; }), 5);
            M.line([[-X, top, z0 - .05], [X, top, z0 - .05]], 1);
            for (let c = 0; c < 13; c++) { const x = (c / 12 - .5) * 2 * X * .9, ph = (c * .37) % 1; for (let j = 0; j < 5; j++) { const f = ((j + u + ph) / 5) % 1, y = top * (1 - f), l = top * .09, y1 = Math.max(0, y - l), sx = mix(1, 1.35, f); M.line([[x * sx, y, zAt(y) - .08], [x * mix(1, 1.35, 1 - y1 / top), y1, zAt(y1) - .08]], c % 3 ? 1 : 5); } }
            for (let k = 0; k < 3; k++) { const f = (k + u) / 3, rr = 2 + f * 9; M.line(Array.from({ length: 17 }, (_, i) => { const q = i / 16 * TAU; return [Math.cos(q) * rr * 1.2, .15, zAt(0) - 1 + Math.sin(q) * rr * .7]; }), f < .7 ? 1 : 5); }
            for (let k = 0; k < 6; k++) { const q = k / 6 * TAU, f = (u + k / 6) % 1, x = Math.cos(q) * X * 1.2, z = zAt(0) + Math.sin(q) * 1.2; M.line([[x * (1 + f), .3 + f * 3.5, z - f], [x * (1 + f * 1.1), .3 + f * 3.5 + 1, z - f * 1.1]], 1); }
        });
    }

    // ---------- Creatures ----------
    // A scarlet ibis in flight: neck stretched out, the long bill curving down, legs trailing behind, broad wings beating; all its own red.
    pose('ibisFly', 8, (M, u) => {
        const f = Math.sin(u * TAU), up = f * .8, fold = (1 - f) * .1;
        tube(M, [[0, 0, -.45, .17], [0, .02, -.05, .25], [0, 0, .4, .17], [0, -.02, .7, .05]], 0, 6, { hoops: [1] });      // the body
        tube(M, [[0, .02, -.45, .08], [0, .05, -.85, .055], [0, .06, -1.05, .07]], 0, 5, { hoops: false });      // the neck and head
        M.line([[0, .06, -1.12], [0, .03, -1.4], [0, -.06, -1.62], [0, -.2, -1.78]], 0);      // the down-curved bill
        for (const s of [-1, 1]) { M.line([[s * .05, -.08, .45], [s * .06, -.1, .95], [s * .06, -.06, 1.2]], 0);      // legs trailing
            const root0 = [s * .14, .06, -.3], root1 = [s * .12, .04, .3], wrist = [s * (.8 - fold), up * .55 + .1, -.25], tip = [s * (1.55 - fold * 3), up + .08, .2], trail = [s * (.95 - fold * 2), up * .6 - .02, .5];
            M.faces([root0, wrist, tip, trail, root1], [0, 1, 4, 1, 3, 4, 1, 2, 3]); M.line([root0, wrist, tip, trail, root1], 0); } });
    // A scarlet ibis perched: body tipped forward, neck in an S, the curved bill, standing on its long legs.
    make('ibisPerch', M => {
        tube(M, [[0, .95, .45, .07], [0, 1.05, .15, .22], [0, 1.15, -.25, .19], [0, 1.25, -.4, .09]], 0, 6, { hoops: [1] });
        tube(M, [[0, 1.25, -.4, .07], [0, 1.55, -.42, .055], [0, 1.75, -.55, .06]], 0, 5, { hoops: false });
        M.line([[0, 1.75, -.62], [0, 1.68, -.85], [0, 1.52, -1.02], [0, 1.32, -1.1]], 0);
        for (const s of [-1, 1]) M.line([[s * .07, 1, .05], [s * .08, .5, .1], [s * .08, 0, .05], [s * .08, 0, -.2]], 0); });

    // A macaw in flight: long pointed tail, wings beating; the body the bird's own colour, yellow coverts and blue flight feathers.
    pose('macaw', 8, (M, u) => {
        const f = Math.sin(u * TAU), up = f * .95, fold = (1 - f) * .12;
        tube(M, [[0, .02, -1.05, .2], [0, .06, -.55, .3], [0, 0, .25, .25], [0, -.05, .75, .12]], 0, 6, { hoops: [1] });
        tube(M, [[0, .08, -1.02, .21], [0, .16, -1.35, .23], [0, .12, -1.62, .13]], 0, 6, { hoops: false });
        M.line([[0, .26, -1.6], [0, .2, -1.86], [0, .02, -1.92], [0, -.1, -1.74], [0, .02, -1.62]], 1, true);      // the hooked pale beak
        for (const s of [-1, 1]) { M.line(Array.from({ length: 6 }, (_, i) => [s * .19, .18 + Math.sin(i / 5 * TAU) * .1, -1.42 + Math.cos(i / 5 * TAU) * .12]), 1, true);      // the bare white face
            const root0 = [s * .18, .1, -.6], root1 = [s * .16, .05, .3], wrist = [s * (.95 - fold), up * .55 + .12, -.55], tip = [s * (1.9 - fold * 3), up + .1, .2], trail = [s * (1.15 - fold * 2), up * .6 - .02, .62];
            M.faces([root0, wrist, tip, trail, root1], [0, 1, 4, 1, 3, 4, 1, 2, 3]); M.line([root0, wrist, tip], 0); M.line([tip, trail, root1], 7);
            const band = [root0, wrist].map(p => p.map((v, i) => i === 2 ? v + .28 : v)); M.line([[s * .17, .08, -.3], [s * (.9 - fold), up * .55 + .08, -.27]], 4);
            for (let j = 1; j < 5; j++) { const t = j / 5, a = [mix(.17, .9 - fold, t) * s, mix(.08, up * .55 + .08, t), -.27], b = [mix(root1[0], tip[0], t * .85 + .1), mix(root1[1], tip[1], t * .85 + .1), mix(root1[2], tip[2], t) + .25]; M.line([a, b], 7); } }
        M.faces([[-.13, 0, .6], [.13, 0, .6], [0, -.12, 2.7]], [0, 1, 2]); M.line([[-.13, 0, .6], [0, -.12, 2.7], [.13, 0, .6]], 0); M.line([[-.09, -.02, 1.6], [0, -.12, 2.7], [.09, -.02, 1.6]], 7);
    });

    // A monkey sitting in the trees, its long tail hanging and swinging, looking about; and one in the middle of a leap, stretched out.
    const monkey = (M, o) => {
        const { lean = 0, tail = 0, look = 0, leap = 0 } = o;
        placed(M, { tip: lean }, () => {
            stack(M, [[0, .32, .26], [.45, .4, .32], [.95, .34, .28], [1.25, .22, .2]], 0, 7, { hoops: [1] });
            placed(M, { y: 1.5, yaw: look }, () => { stack(M, [[-.32, .2], [-.1, .32], [.15, .33], [.36, .22], [.45, .02]], 0, 8, { hoops: [2] }); M.line(Array.from({ length: 9 }, (_, i) => { const q = i / 8 * TAU; return [Math.cos(q) * .2, -.04 + Math.sin(q) * .16, -.31]; }), 1, true); for (const s of [-1, 1]) M.line(Array.from({ length: 6 }, (_, i) => [s * .34, Math.sin(i / 5 * TAU) * .09, Math.cos(i / 5 * TAU) * .09]), 0, true); });
        });
        if (leap) { for (const s of [-1, 1]) { M.line([[s * .3, 1.15, -.1], [s * .4, 1.35, -.9], [s * .35, 1.4, -1.6]], 0); M.line([[s * .25, .1, 0], [s * .35, -.1, .7], [s * .3, -.05, 1.4]], 0); } }
        else for (const s of [-1, 1]) { M.line([[s * .32, 1.1, -.05], [s * .5, .7, -.35], [s * .35, .35, -.4]], 0); M.line([[s * .28, .1, -.05], [s * .45, .35, -.55], [s * .3, -.05, -.6]], 0); }
        M.line(Array.from({ length: 12 }, (_, i) => { const t = i / 11, a = tail + t * 2.2; return leap ? [Math.sin(t * 3) * .3, .2 + t * 1.6 * Math.sin(a * .5), .3 + t * 2.4] : [Math.sin(a) * t * .9, .1 - t * 2.4 + Math.sin(t * Math.PI) * .2, .3 + t * .7 + (1 - Math.cos(a)) * t * .5]; }), 0);
    };
    pose('monkeySit', 16, (M, u) => monkey(M, { lean: .1 + .05 * Math.sin(u * TAU), tail: Math.sin(u * TAU) * .6, look: Math.sin(u * TAU * 2) * .7 * (u > .5 ? 1 : -.4) }));
    make('monkeyLeap', M => monkey(M, { lean: -1.25, leap: 1 }));
    // A gibbon swinging arm over arm along a vine: one hand holds while the body swings beneath it and the other reaches on ahead; long arms, legs tucked, a white ring round the face.
    pose('gibbonSwing', 16, (M, u) => { const h = (u * 2) % 1, sd = u < .5 ? -1 : 1, L = 2.2, A = 1.5, hz = L * (h - .5), ysh = -Math.sqrt(A * A - hz * hz), th = .3 * Math.sin(h * TAU), at = d => [0, ysh - Math.cos(th) * d, Math.sin(th) * d];
        tube(M, [[...at(-.08), .2], [...at(.25), .33], [...at(.55), .3], [...at(.75), .12]], 0, 7, { hoops: false });
        const c = at(-.36); tube(M, [[c[0], c[1] - .26, c[2], .1], [c[0], c[1] - .12, c[2], .27], [c[0], c[1] + .1, c[2], .26], [c[0], c[1] + .27, c[2], .07]], 0, 7, { hoops: false });
        M.line(Array.from({ length: 10 }, (_, i) => { const q = i / 10 * TAU; return [Math.cos(q) * .19, c[1] + Math.sin(q) * .19, c[2] - .26]; }), 1, true); for (const e of [-1, 1]) M.line([[e * .11, c[1] + .05, c[2] - .28], [e * .04, c[1] + .05, c[2] - .29]], 1);
        tube(M, [[sd * .26, ysh + .02, 0, .09], [sd * .32, ysh * .5, hz * .5 + .1, .07], [sd * .06, -.06, hz, .05]], 0, 4, { hoops: false }); M.line([[sd * .06, 0, hz], [sd * .06, .1, hz - .08], [sd * .06, .04, hz - .16]], 0);
        const fz = L * (.5 - h), fy = -.55 * Math.sin(h * Math.PI); tube(M, [[-sd * .26, ysh + .02, 0, .09], [-sd * .34, (ysh + fy) * .5 - .15, fz * .5, .07], [-sd * .06, fy, fz, .05]], 0, 4, { hoops: false });
        const H = at(.68), sw = Math.sin(h * TAU) * .12; for (const e of [-1, 1]) tube(M, [[e * .14, H[1], H[2], .11], [e * .22, H[1] - .08, H[2] - .45 + sw, .09], [e * .16, H[1] + .22, H[2] - .62 + sw, .06]], 0, 4, { hoops: false }); });
    // A slender young tree for the orangutan to rock: a straight trunk and a small crown.
    make('swayTree', M => { const r = stream(6100); tube(M, [[0, 0, 0, .32], [0, 6, 0, .24], [0, 12.5, 0, .14]], 10, 5, { hoops: [0] }); leaves(M, r, 0, 13.3, 0, 2.6, 0, 6, .55); leaves(M, r, .9, 12.2, .5, 1.8, 0, 5, .55); leaves(M, r, -.8, 11.8, -.4, 1.6, 0, 5, .55); });
    // An orangutan hugging a trunk (the trunk on the y axis, the ape on its +z side): long arms up round it, legs gripping below, broad cheek pads, shaggy hair hanging from the arms.
    make('orangClimb', M => { tube(M, [[0, -.72, .7, .14], [0, -.42, .76, .54], [0, .08, .74, .6], [0, .48, .64, .42], [0, .68, .55, .1]], 0, 7, { hoops: false });
        tube(M, [[0, .62, .42, .1], [0, .76, .38, .3], [0, 1.0, .38, .3], [0, 1.18, .42, .08]], 0, 7, { hoops: false }); M.line(Array.from({ length: 12 }, (_, i) => { const q = i / 12 * TAU; return [Math.cos(q) * .45, .86 + Math.sin(q) * .3, .1]; }), 0, true); for (const e of [-1, 1]) M.line([[e * .14, .95, .06], [e * .06, .95, .05]], 1);
        for (const e of [-1, 1]) { tube(M, [[e * .38, .45, .56, .13], [e * .62, 1.1, .32, .1], [e * .3, 1.72, .06, .08]], 0, 4, { hoops: false }); M.line([[e * .3, 1.72, .06], [e * .1, 1.78, -.24], [-e * .05, 1.72, -.26]], 0);
            tube(M, [[e * .25, -.55, .6, .14], [e * .58, -.92, .32, .11], [e * .27, -1.32, .06, .08]], 0, 4, { hoops: false }); M.line([[e * .27, -1.32, .06], [e * .1, -1.36, -.24], [-e * .05, -1.32, -.26]], 0);
            for (let j = 0; j < 3; j++) M.line([[e * (.46 + j * .05), .62 + j * .16, .48 - j * .06], [e * (.55 + j * .05), .3 + j * .16, .52 - j * .06]], 0); } });
    // A great hornbill flying: broad fingered wings with a band across them, a long tail, and the huge curved yellow bill with its casque on top.
    pose('hornbillFly', 8, (M, u) => { const f = Math.sin(u * TAU), up = f * .9;
        tube(M, [[0, 0, -.5, .2], [0, .02, -.05, .3], [0, 0, .45, .2], [0, 0, .7, .1]], 0, 6, { hoops: false }); tube(M, [[0, .05, -.5, .13], [0, .12, -.85, .15], [0, .14, -1.0, .13]], 0, 6, { hoops: false });
        tube(M, [[0, .1, -1.05, .11], [0, .07, -1.5, .07], [0, -.04, -1.92, .02]], 4, 5, { hoops: false }); tube(M, [[0, .27, -1.0, .05], [0, .34, -1.22, .08], [0, .27, -1.45, .04]], 4, 5, { hoops: false });
        const tl = [[-.16, 0, .6], [.16, 0, .6], [.22, -.02, 1.55], [-.22, -.02, 1.55]]; M.faces(tl, [0, 1, 2, 0, 2, 3]); M.line(tl, 0, true); M.line([[-.2, -.01, 1.2], [.2, -.01, 1.2]], 7);
        for (const s of [-1, 1]) { const r0 = [s * .18, .05, -.3], w = [s * 1.1, up * .5 + .05, -.38], tp = [s * 2.4, up, -.1], tb = [s * 2.25, up * .95, .35], tr = [s * 1.0, up * .45, .42], r1 = [s * .18, .03, .3];
            M.faces([r0, w, tp, tb, tr, r1], [0, 1, 5, 1, 4, 5, 1, 2, 4, 2, 3, 4]); M.line([r0, w, tp, tb, tr, r1], 0); M.line([[s * .55, up * .26 + .05, .3], [s * 1.75, up * .74, .32]], 7);
            for (let j = 0; j < 3; j++) M.line([[s * 2.2, up * .93, -.05 + j * .14], [s * (2.75 - j * .08), up * 1.12, -.02 + j * .17]], 0); } });
    // A monkey swimming: only its head above the water, the long drooping nose of the swamp monkeys, ears, and the eyes.
    make('monkeyHead', M => { const rings = [-.3, -.18, 0, .18, .3, .38].map((y, j) => M.ring(0, y + .1, 0, [.12, .3, .36, .32, .22, .06][j], 8)); M.loft(rings, 0, { caps: [true, true], hoops: [2] });
        tube(M, [[0, .12, -.32, .1], [0, .05, -.48, .11], [0, -.08, -.52, .08]], 0, 6, { hoops: false });      // the nose
        for (const s of [-1, 1]) { M.line(Array.from({ length: 6 }, (_, i) => [s * (.36 + Math.cos(i / 6 * TAU) * .08), .16 + Math.sin(i / 6 * TAU) * .1, .02]), 0, true); M.line([[s * .1, .24, -.31], [s * .17, .22, -.29]], 1); } });

    // A crocodile: the flat armoured body, the tail sweeping side to side; yellow eyes up on top of the head, white teeth along the jaw.
    // As it swims, only the eyes, the snout and the ridges of its back show above the water. Snapping, it lunges up, jaws wide.
    const croc = (M, u, gape) => {
        const sway = z => z > -.5 ? Math.sin(u * TAU - z * .7) * .9 * ((z + .5) / 6) ** 1.3 : 0, ring = (z, w, lo, hi) => Array.from({ length: 9 }, (_, i) => { const q = i / 9 * TAU + .2; return [sway(z) + Math.cos(q) * w, (lo + hi) / 2 + Math.sin(q) * (hi - lo) / 2, z]; });
        M.loft([[-2.2, .62, .05, .62], [-1.6, .8, -.05, .68], [-.5, 1.15, -.15, .8], [.8, 1.15, -.15, .78], [1.8, .85, -.05, .62], [3.2, .55, .05, .5], [4.6, .28, .1, .36], [5.6, .05, .2, .26]].map(([z, w, lo, hi]) => ring(z, w, lo, hi)), 0, { hoops: [1, 3, 5], posts: 3 });
        for (const s of [-1, 1]) M.line(Array.from({ length: 13 }, (_, i) => { const z = -1.6 + i * .58, up = i % 2 ? .12 : 0; return [sway(z) + s * .32, .76 + up - Math.max(0, z - 2) * .1, z]; }), 0);      // the ridged armour down the back
        M.line(Array.from({ length: 8 }, (_, i) => { const z = 2.4 + i * .45; return [sway(z), .58 + (i % 2 ? .2 : 0) - i * .04, z]; }), 0);
        for (const [zh, s] of [[-1.3, -1], [-1.3, 1], [1.6, -1], [1.6, 1]]) { const k = s * Math.sin(u * TAU + (zh < 0 ? 0 : Math.PI)) * .3; M.line([[s * .9, .2, zh], [s * 1.45, .05, zh + .3 + k], [s * 1.5, -.15, zh + .8 + k]], 0); }
        // the head on its hinge: the upper jaw and skull lift as it opens, the lower jaw drops a little
        const hinge = (x, y, z, a) => { const dy = y - .3, dz = z + 2.15; return [x, .3 + dy * Math.cos(a) - dz * Math.sin(a), -2.15 + dz * Math.cos(a) + dy * Math.sin(a)]; };      // turned about the hinge at the back of the jaws
        const jaw = (top, a) => {
            const P = [[-2.15, .58], [-2.8, .5], [-3.6, .36], [-4.3, .3], [-4.6, .16]].map(([z, w]) => Array.from({ length: 7 }, (_, i) => { const q = i / 6 * Math.PI; return hinge(Math.cos(q) * w, top ? .3 + Math.sin(q) * .32 : .3 - Math.sin(q) * .16, z, a); }));
            M.loft(P, 0, { hoops: [0], posts: 3, caps: [false, true] });
            for (const k of [0, 6]) M.line(Array.from({ length: 9 }, (_, i) => { const t = i / 8, A = P[0][k], B = P[3][k]; return [mix(A[0], B[0], t) * .97, mix(A[1], B[1], t) + (top ? -1 : 1) * (i % 2 ? .1 : 0), mix(A[2], B[2], t)]; }), 1);      // a row of teeth along each side
            if (top) { for (const s of [-1, 1]) M.line(Array.from({ length: 6 }, (_, i) => { const q = i / 5 * TAU; return hinge(s * .3, .72 + Math.sin(q) * .1, -2.4 + Math.cos(q) * .14, a); }), 4, true);
                M.line([hinge(-.12, .58, -4.35, a), hinge(.12, .58, -4.35, a)], 0); }
        };
        jaw(true, gape); jaw(false, -gape * .35);
    };
    pose('crocSwim', 12, (M, u) => croc(M, u, 0));
    pose('crocSnap', 12, (M, u) => croc(M, u * .5, .75 * Math.sin(Math.min(1, u * 1.6) * Math.PI) ** .6));

    // The giant snake: a thick body laid in curves that stay put on the ground as it slides forward through them, the head held a little up, tongue flickering.
    // Over one loop it moves one wave's length (its stride), so the curves stand still under it.
    {   const LEN = 44, LAM = 15, AMP = 4.4, N = 48;
        pose('anaconda', 24, (M, u) => {
            const P = []; for (let i = 0; i <= N; i++) { const s = i / N * LEN, fade = Math.min(1, s / 9), w = 1.15 * (s < 2.5 ? .62 + s * .15 : s > LEN * .62 ? Math.max(.06, 1 - (s - LEN * .62) / (LEN * .38) * .95) : 1); P.push([AMP * fade * Math.sin(TAU * (s / LAM - u)), w + (s < 7 ? ((7 - s) / 7) ** 1.5 * 6.5 : 0), s - 5, w]); }      // the head reared up off the ground
            tube(M, P, 0, 8, { hoops: Array.from({ length: 8 }, (_, k) => 4 + k * 5), posts: 2 });
            for (let i = 3; i < N - 6; i += 3) { const p = P[i], q = P[i + 1], dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz), sx = -dz / l, sz = dx / l, w = p[3], c = [p[0], p[1] + w * .97, p[2]];      // the markings: dark-edged ovals in two rows
                for (const side of [(i % 2) * 2 - 1]) M.line(Array.from({ length: 9 }, (_, j) => { const q2 = j / 8 * TAU, o = side * w * .42; return [c[0] + sx * (o + Math.cos(q2) * w * .28) + dx / l * Math.sin(q2) * w * .5, c[1] - Math.abs(o) * .25, c[2] + sz * (o + Math.cos(q2) * w * .28) + dz / l * Math.sin(q2) * w * .5]; }), 10); }
            const h = P[0]; for (const s of [-1, 1]) M.line(Array.from({ length: 6 }, (_, j) => [h[0] + s * h[3] * .72, h[1] + .3 + Math.sin(j / 5 * TAU) * .16, h[2] + .9 + Math.cos(j / 5 * TAU) * .16]), 4, true);
            const out = Math.max(0, Math.sin(u * TAU * 4)), tl = .2 + out * 2.4, f = out * .35, tip = [h[0], h[1] - .2, h[2] - .7 - tl]; M.line([[h[0], h[1] - .2, h[2] - .7], tip], 2); for (const s of [-1, 1]) M.line([tip, [tip[0] + s * f, tip[1] - .1 * out, tip[2] - f * 1.4]], 2);      // the tongue flicking out and back, its fork closing as it goes in
        });
        MODELS.anaconda.stride = LAM;
    }
    // ---------- River and trees ----------
    const body = (M, rows, n = 8, ink = 0) => M.loft(rows.map(([z, w, lo, hi]) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + .2; return [Math.cos(a) * w, (lo + hi) / 2 + Math.sin(a) * (hi - lo) / 2, z]; })), ink);
    const flat = (M, pts, ink = 0) => { const t = []; for (let i = 1; i < pts.length - 1; i++) t.push(0, i, i + 1); M.faces(pts, t); M.line(pts, ink, true); };
    // The pink river dolphin: a long thin beak, a round bulging forehead, no fin but a low ridge along the back, and big paddle flippers.
    pose('boto', 8, (M, u) => { const s = t => .22 * t * t * Math.sin(u * TAU - t * 2);
        body(M, [[-2.45, .04, -.1, 0], [-2, .07, -.15, .04], [-1.62, .1, -.17, .08], [-1.45, .27, -.3, .28], [-1.15, .37, -.38, .52], [-.6, .43, -.48, .47], [.2, .45, -.5, .43], [1, .3, -.32, .3], [1.75, .11, -.12, .12]].map(([z, w, lo, hi]) => { const k = s((z + 2.45) / 4.2); return [z, w, lo + k, hi + k]; }));
        const t = s(1.05), tl = s(1.3) - t; flat(M, [[0, t, 1.7], [.5, t + tl * .4, 1.95], [.95, t + tl, 2.4], [.35, t + tl * .7, 2.25], [0, t + tl * .4, 2.08], [-.35, t + tl * .7, 2.25], [-.95, t + tl, 2.4], [-.5, t + tl * .4, 1.95]]);      // tail flukes
        flat(M, [[0, .44 + s(.6), -.2], [0, .6 + s(.75), .3], [0, .55 + s(.9), .7], [0, .38 + s(.95), .95]]);      // the low ridge on its back
        for (const q of [-1, 1]) flat(M, [[q * .38, -.28, -.85], [q * 1.05, -.6, -.2], [q * .95, -.55, .15], [q * .4, -.32, -.2]]);
        for (const q of [-1, 1]) M.line(Array.from({ length: 5 }, (_, i) => [q * .26, .14 + Math.sin(i / 5 * TAU) * .04, -1.5 + Math.cos(i / 5 * TAU) * .04]), 10, true); });
    // A three-toed sloth hanging under a branch that grows out of a tree trunk (the trunk stands at x = 0); it creeps one hooked hand at a time, its round masked face turned to look at you.
    pose('sloth', 16, (M, u) => { const r = stream(5900);
        tube(M, [[-.6, -.2, 0, .34], [1.6, .05, .05, .26], [3.4, .15, -.05, .2], [5.4, .4, .05, .13]], 10, 5, { hoops: false });
        { const e = [6.1, 1.05, .3]; tube(M, [[5.4, .4, .05, .1], [...e, .05]], 10, 4, { hoops: false }); leaves(M, r, e[0], e[1] + .1, e[2], .8, 0, 5, .45); }
        const sw = .04 * Math.sin(u * TAU), cx = 2.9 + sw, cy = -.72, y = x => .05 + (x - 1.6) * .056;      // the body's middle, and the branch's height along it
        placed(M, { x: cx, y: cy, yaw: -Math.PI / 2 }, () => body(M, [[-.8, .16, -.14, .16], [-.55, .34, -.3, .3], [0, .4, -.36, .34], [.5, .36, -.3, .3], [.75, .24, -.2, .22]], 8));
        const limb = (a, h, out) => { const m = [(a[0] + h[0]) / 2, (a[1] + h[1]) / 2 - .12, (a[2] + h[2]) / 2 + out]; tube(M, [[...a, .14], [...m, .11], [...h, .08]], 0, 5, { hoops: false }); for (const c of [-.06, 0, .06]) M.line([[h[0] + c, h[1] - .05, h[2]], [h[0] + c, h[1] + .2, h[2] + .03], [h[0] + c + .02, h[1] + .26, h[2] - .1]], 1); };      // three hooked claws over the branch
        const step = (ph, x0) => { const w = (u + ph) % 1, g = w < .25 ? w / .25 : 0, e = g * g * (3 - 2 * g), x = x0 + (w < .25 ? -.3 + e * .6 : .3 - (w - .25) / .75 * .6); return [x, y(x) - .02 + Math.sin(g * Math.PI) * .25]; };
        for (const [s, ph, x0, ax] of [[-1, 0, 3.75, .55], [1, .5, 3.75, .55], [-1, .25, 2.05, -.55], [1, .75, 2.05, -.55]]) { const [hx, hy] = step(ph, x0); limb([cx + ax, cy + .22, s * .3], [hx, hy, s * .13], s * .2); }
        placed(M, { x: cx + 1.05, y: cy - .12, z: 0, yaw: Math.PI / 2 + .2 * Math.sin(u * TAU * .5) }, () => { body(M, [[.22, .2, -.22, .22], [0, .3, -.3, .3], [-.22, .26, -.26, .26], [-.3, .14, -.14, .14]], 8);
            M.line(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return [Math.cos(a) * .25, Math.sin(a) * .25, -.27]; }), 1, true);      // the pale face
            for (const q of [-1, 1]) { M.line([[q * .04, .08, -.31], [q * .12, .01, -.32], [q * .22, -.05, -.3]], 10); M.line(Array.from({ length: 5 }, (_, i) => [q * .11 + Math.cos(i / 5 * TAU) * .035, .02 + Math.sin(i / 5 * TAU) * .035, -.33]), 1, true); }      // the dark mask through the eyes
            M.line([[-.07, -.12, -.31], [0, -.15, -.32], [.07, -.12, -.31]], 10); }); });
    // A capybara: a big barrel of a rodent with a blunt square head, little ears and short legs, grazing; the head dips to the grass and comes up chewing.
    pose('capybara', 16, (M, u) => { const g = Math.max(0, Math.sin(u * TAU)), nod = .15 + .75 * g * g, chew = .03 * Math.sin(u * TAU * 6);
        body(M, [[1.3, .2, .45, .8], [1.05, .46, .3, 1.02], [.4, .54, .24, 1.08], [-.3, .5, .28, 1.04], [-.82, .36, .42, .98]], 8);
        for (const [x, z] of [[-.3, -.5], [.3, -.5], [-.34, .85], [.34, .85]]) { M.line([[x - .06, .4, z], [x - .04, 0, z + .04]], 0); M.line([[x + .06, .4, z], [x + .04, 0, z + .04]], 0); M.line([[x - .07, 0, z - .06], [x + .07, 0, z - .06]], 0); }      // short legs
        placed(M, { y: .86, z: -.72, tip: -nod }, () => { body(M, [[.05, .27, -.12, .3], [-.35, .29, -.18, .32], [-.7, .26, -.2 + chew, .3], [-.92, .2, -.16 + chew, .22]], 8);
            M.line([[-.1, -.2 + chew, -.93], [.1, -.2 + chew, -.93]], 10); for (const q of [-1, 1]) { M.line([[q * .07, .1, -.94], [q * .11, .06, -.94]], 10); M.line(Array.from({ length: 5 }, (_, i) => [q * .27, .2 + Math.sin(i / 5 * TAU) * .05, -.3 + Math.cos(i / 5 * TAU) * .05]), 10, true); M.line([[q * .17, .3, .02], [q * .22, .44, .06], [q * .27, .3, .1]], 0); } }); });      // nose, nostrils, eyes high up, little round ears

    // A giant water lily pad: a great flat disc with its rim turned up all round like a tray, veins running out from the middle.
    make('lilyPad', M => { const R = 1, n = 20, ring = (r, y) => Array.from({ length: n }, (_, k) => { const a = k / n * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; }), base = ring(R, .02);
        const pts = [[0, .02, 0], ...base], t = []; for (let k = 0; k < n; k++) t.push(0, 1 + k, 1 + (k + 1) % n); M.faces(pts, t);
        M.loft([ring(R, .02), ring(R * 1.04, .16)], 0, { caps: [false, false] });
        for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * TAU; M.line([[0, .03, 0], [Math.cos(a) * R * .92, .03, Math.sin(a) * R * .92]], 0); }
        M.line([[Math.cos(.15) * R * .4, .03, Math.sin(.15) * R * .4], [Math.cos(.15) * R * 1.04, .16, Math.sin(.15) * R * 1.04]], 0); });      // and the notch in the rim
    // Its flower: a white cup of pointed petals with a pink heart, sitting on the water.
    make('lilyFlower', M => { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, b = a + TAU / 16, c = a - TAU / 16; M.line([[Math.cos(c) * .12, .05, Math.sin(c) * .12], [Math.cos(a) * .4, .38, Math.sin(a) * .4], [Math.cos(b) * .12, .05, Math.sin(b) * .12]], 1); }
        M.line(Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * TAU) * .11, .2, Math.sin(i / 6 * TAU) * .11]), 6, true); M.line([[0, .05, 0], [0, .26, 0]], 6); });

    // A river steamer: a flat white hull, two decks under a red-trimmed roof, a tall thin funnel, and a big red paddle wheel turning at the stern.
    pose('riverSteamer', 12, (M, u) => {
        const Z = [-7.5, -6, -3, 3, 6.4], W = [.2, 1.6, 2.3, 2.3, 2.1];
        M.loft(Z.map((z, k) => [[-W[k], 1.3, z], [-W[k] * .9, 0, z], [W[k] * .9, 0, z], [W[k], 1.3, z]]), 0, { caps: [false, true] });      // the hull
        M.box(0, 1.3, .6, 4, 2, 9.6, 0); M.box(0, 3.3, .6, 4.8, .12, 11, 2);      // the lower cabin and the deck above, edged in red
        for (let k = 0; k < 6; k++) pane(M, 2.01, 1.75, -3.3 + k * 1.6, .8, .9, 'x', 4), pane(M, -2.01, 1.75, -3.3 + k * 1.6, .8, .9, 'x', 4);      // lit windows down both sides
        for (const x of [-2.3, 2.3]) for (let k = 0; k < 6; k++) M.line([[x, 3.42, -4.6 + k * 2.1], [x, 5.1, -4.6 + k * 2.1]], 0);      // posts on the upper deck
        for (const x of [-2.3, 2.3]) M.line([[x, 4, -4.9], [x, 4, 6]], 0);      // its rail
        M.box(0, 3.42, -3.6, 2.6, 1.9, 2.4, 0); pane(M, 0, 4.1, -4.81, 1.8, .7, 'z', 4);      // the pilot house
        M.box(0, 5.32, .6, 5.2, .12, 11.6, 2);      // the roof
        tube(M, [[0, 5.4, -.6, .42], [0, 10.2, -.6, .38]], 0, 8, { hoops: false }); tube(M, [[0, 10.2, -.6, .38], [0, 10.6, -.6, .6], [0, 10.9, -.6, .58]], 2, 8, { hoops: false });      // the funnel, with a red crown
        M.line([[0, 1.4, -7.4], [0, 4.6, -7.2], [0, 5.4, -4.9]], 0); M.line([[0, 4.6, -7.2], [0, 4.6, -8]], 2);      // jackstaff and its pennant
        const cy = 1.7, cz = 8.2, R = 2.3, th = u * TAU / 8;
        for (const x of [-2.1, 2.1]) { M.line(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return [x, cy + Math.sin(a) * R, cz + Math.cos(a) * R]; }), 2, true); M.line([[x, 1.3, 6.4], [x, cy, cz]], 0); }
        for (let k = 0; k < 8; k++) { const a = th + k / 8 * TAU, y = cy + Math.sin(a) * R, z = cz + Math.cos(a) * R; M.line([[-2.1, y, z], [2.1, y, z]], 2); M.line([[-2.1, cy, cz], [-2.1, y, z]], 2); M.line([[2.1, cy, cz], [2.1, y, z]], 2); } });      // the paddle wheel: rims, spokes and paddles

    // Stilt houses standing in the shallows: a plank floor on tall poles, wooden walls, a steep thatched roof, a ladder down to the water.
    const stiltHouse = (M, w, d, h) => { const F = 2.2;
        M.box(0, F - .2, 0, w + 1.8, .2, d + 1.6, 0); M.box(0, F, 0, w, h, d, 0); gable(M, w, d, F + h, h * 1.05, .8, 4);
        pane(M, 0, F, -d / 2, 1, 1.6, 'z', 10); for (const sx of [-1, 1]) pane(M, sx * w / 2, F + h * .4, 0, .9, .7, 'x', 4);
        for (const x of [-(w + 1.8) / 2, 0, (w + 1.8) / 2]) for (const z of [-(d + 1.6) / 2, (d + 1.6) / 2]) M.line([[x, F - .2, z], [x, -6, z]], 10);      // the stilts
        for (const x of [-(w + 1.8) / 2, (w + 1.8) / 2]) for (const z of [-(d + 1.6) / 2, (d + 1.6) / 2]) M.line([[x, F, z], [x, F + .9, z]], 10);
        M.line([[-(w + 1.8) / 2, F + .9, -(d + 1.6) / 2], [(w + 1.8) / 2, F + .9, -(d + 1.6) / 2]], 10);      // a porch rail
        const lz = -(d + 1.6) / 2 - .1; for (const x of [-.4, .4]) M.line([[x, F - .2, lz], [x, -.6, lz - .9]], 10); for (let k = 1; k < 5; k++) { const t = k / 5; M.line([[-.4, F - .2 - t * (F + .4), lz - t * .9], [.4, F - .2 - t * (F + .4), lz - t * .9]], 10); } };      // the ladder
    make('stiltHouse0', M => stiltHouse(M, 4, 5, 2.2));
    make('stiltHouse1', M => stiltHouse(M, 5, 6.5, 2.4));
    make('stiltHouse2', M => stiltHouse(M, 3.4, 4, 2));

    // A round plank deck built round a tree trunk high in the canopy, posts and a rail round its edge.
    make('canopyDeck', M => { const n = 8, R = 2.6, ring = (r, y) => Array.from({ length: n }, (_, k) => { const a = (k + .5) / n * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
        const top = ring(R, 0), bot = ring(R, -.3); M.faces([[0, 0, 0], ...top], Array.from({ length: n }, (_, k) => [0, 1 + k, 1 + (k + 1) % n]).flat()); M.loft([bot, top], 0, { caps: [false, false] });
        for (const [x, y, z] of top) M.line([[x, 0, z], [x, 1.1, z]], 0); M.line(ring(R, 1.1), 0, true);
        for (const [x, , z] of bot) M.line([[x, -.3, z], [x * .25, -2.2, z * .25]], 0); });      // braces down to the trunk


    // A toucan in its bounding flight: two quick flaps then a glide, wings held out. Dark body, yellow bib, blue eye ring, and the great orange bill with its red tip.
    pose('toucan', 16, (M, u) => {
        const f = u < .5 ? Math.sin(u * 4 * TAU) : 0, up = f * .8, fold = u < .5 ? (1 - Math.cos(u * 4 * TAU)) * .08 : 0;
        tube(M, [[0, .05, -.95, .26], [0, .08, -.5, .34], [0, 0, .3, .28], [0, -.04, .75, .14]], 0, 6, { hoops: [1] });
        tube(M, [[0, .14, -.98, .24], [0, .22, -1.2, .26], [0, .16, -1.42, .22]], 0, 6, { hoops: false });
        tube(M, [[0, .2, -1.4, .2], [0, .12, -1.85, .16], [0, .02, -2.3, .1], [0, -.04, -2.62, .03]], 8, 6, { hoops: false });      // the bill
        M.line([[0, .32, -1.45], [0, .27, -1.95], [0, .14, -2.4], [0, -.02, -2.64]], 4); M.line([[-.06, -.02, -2.36], [0, -.06, -2.64], [.06, -.02, -2.36]], 2);      // a yellow ridge, a red tip
        for (const s of [-1, 1]) { M.line(Array.from({ length: 7 }, (_, i) => [s * .2, .26 + Math.sin(i / 6 * TAU) * .08, -1.22 + Math.cos(i / 6 * TAU) * .08]), 7, true);      // the blue eye ring
            M.line([[s * .2, .1, -1.38], [s * .3, -.08, -1.05], [s * .32, -.12, -.72], [s * .26, .02, -.62], [s * .22, .12, -.9], [s * .2, .1, -1.38]], 4);      // the yellow bib
            const root0 = [s * .2, .12, -.55], root1 = [s * .18, .06, .25], wrist = [s * (.85 - fold), up * .5 + .14, -.45], tip = [s * (1.55 - fold * 3), up + .1, .15], trail = [s * (1 - fold * 2), up * .55, .5];
            M.faces([root0, wrist, tip, trail, root1], [0, 1, 4, 1, 3, 4, 1, 2, 3]); M.line([root0, wrist, tip, trail, root1], 0); }
        M.faces([[-.16, 0, .6], [.16, 0, .6], [.2, -.06, 1.9], [-.2, -.06, 1.9]], [0, 1, 2, 0, 2, 3]); M.line([[-.16, 0, .6], [-.2, -.06, 1.9], [.2, -.06, 1.9], [.16, 0, .6]], 0); M.line([[-.12, -.08, .62], [0, -.12, .9], [.12, -.08, .62]], 2);      // the long square tail, red beneath
    });

    // An old propeller airliner come down in the jungle long ago: nose in the ground, one wing snapped and lying apart, the tail broken off and rolled over, vines grown across it.
    make('planeWreck', M => { const r = stream(81), hoop = (y, z, R, n = 10, j = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, q = R * (1 + (j ? (r() - .5) * j : 0)); return [Math.cos(a) * q, y + Math.sin(a) * q, z]; });
        const cy = z => z < -4 ? .5 + (z + 8) * .175 : z < 0 ? 1.2 + (z + 4) * .1 : 1.6 + z * .04;      // the fuselage's middle, low at the buried nose
        M.loft([hoop(cy(-8), -8, .45), hoop(cy(-7), -7, 1), hoop(cy(-5.5), -5.5, 1.35), hoop(cy(0), 0, 1.35), hoop(cy(5), 5, 1.35)], 0, { hoops: [1, 2] });
        M.line(hoop(cy(5), 5.05, 1.36, 12, .3), 0, true);      // the torn end
        M.line(hoop(cy(-4.6), -4.6, 1.37, 10), 2, true); M.line(hoop(cy(-4.2), -4.2, 1.37, 10), 2, true);      // a faded red band
        for (const s of [-1, 1]) { M.line([[s * .2, cy(-6.4) + .95, -6.3], [s * .85, cy(-6.4) + .7, -6.4], [s * .9, cy(-6.8) + .35, -6.85], [s * .25, cy(-6.8) + .6, -6.95]], 5, true);      // the cockpit windows
            for (let z = -3.2; z < 4.5; z += 1.25) pane(M, s * 1.36, cy(z) + .05, z, .45, .5, 'x', 5); }
        const wing = (x0, x1, y0, y1, c0, c1) => { const P = [[x0, y0, c0[0]], [x1, y1, c1[0]], [x1, y1, c1[1]], [x0, y0, c0[1]]]; M.faces(P, [0, 1, 2, 0, 2, 3]); M.line(P, 0, true); return P; };
        wing(-1.2, -12, .85, .3, [-1.6, 1.2], [-.6, .6]);      // the left wing, its tip resting on the ground
        { const P = [[1.2, .85, -1.6], [4.5, .8, -1.3], [4.9, .78, -.5], [4.2, .8, .1], [4.7, .8, .8], [1.2, .85, 1.2]]; M.faces(P, [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5]); M.line(P, 0, true); }      // the right wing's snapped stub
        { const P = [[7, .15, 1.2], [15, .1, 4.2], [14.6, .1, 5.3], [6.6, .15, 3.1], [7.3, .2, 2.5], [6.8, .2, 1.9]]; M.faces(P, [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5]); M.line(P, 0, true); }      // and the rest of it lying in the undergrowth
        const nacelle = (x, y0, y1) => { M.loft([-3.2, -2.6, 0, 1.5].map((z, i) => { const y = y0 + (y1 - y0) * (z + 3.2) / 4.7, R = [.35, .6, .6, .3][i]; return Array.from({ length: 8 }, (_, k) => { const a = k / 8 * TAU; return [x + Math.cos(a) * R, y + Math.sin(a) * R, z]; }); }), 0, { hoops: [1] });
            for (let b = 0; b < 3; b++) { const a = b / 3 * TAU + .4 + r(), bend = .3 + r() * .6; M.line([[x, y0, -3.3], [x + Math.cos(a) * .9, y0 + Math.sin(a) * .9, -3.3 - .05], [x + Math.cos(a + .25) * 1.5, y0 + Math.sin(a + .25) * 1.5, -3.3 + bend]], 1); } };      // three bent propeller blades
        nacelle(-4.5, .95, 1.05); nacelle(3.4, .45, 1.1);
        const roll = 1.15, cr = Math.cos(roll), sr = Math.sin(roll), T = ([x, y, z]) => [x * cr - (y - 1.25) * sr + 2.6, x * sr + (y - 1.25) * cr + 1.25, z + 1.5];      // the tail, broken off and rolled on to its side
        const thoop = (z, R) => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU; return T([Math.cos(a) * R, 1.25 + Math.sin(a) * R, z]); });
        M.loft([thoop(8.5, 1.25), thoop(11.5, .95), thoop(14.5, .35)], 0, { hoops: [1] }); M.line(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, q = 1.27 * (1 + (r() - .5) * .3); return T([Math.cos(a) * q, 1.25 + Math.sin(a) * q, 8.45]); }), 0, true);
        { const P = [[0, 2.1, 11.6], [0, 4.6, 13.9], [0, 4.6, 14.9], [0, 1.6, 14.6]].map(T); M.faces(P, [0, 1, 2, 0, 2, 3]); M.line(P, 0, true); M.line([[0, 3.2, 13.1], [0, 3.2, 14.75]].map(T), 2); }      // the fin, with a red stripe
        { const P = [[.3, 1.25, 12.9], [3, 1.25, 14.2], [3, 1.25, 14.9], [.3, 1.25, 14.6]].map(T); M.faces(P, [0, 1, 2, 0, 2, 3]); M.line(P, 0, true); }
        for (const z of [-2.2, 1.4, 3.8]) { const pts = [[1.9, 0, z + .5], [1.45, cy(z) - .5, z + .2]]; for (let k = 0; k <= 8; k++) { const a = -.35 + k / 8 * (Math.PI + .7); pts.push([Math.cos(a) * 1.45, cy(z) + Math.sin(a) * 1.45, z + Math.sin(k * 1.7) * .15]); } pts.push([-1.9, 0, z - .4]); M.line(pts, 3);      // vines grown over it
            for (let k = 2; k < pts.length - 1; k += 2) { const [x, y, zz] = pts[k]; M.line([[x, y, zz], [x * 1.25, y + .25, zz + .3]], 3); } }
        for (const x of [-3, -6.5, -9.5]) { const y = .85 + (.3 - .85) * (-x - 1.2) / 10.8; M.line([[x, y, .9], [x + .1, y - .1, 1.6], [x - .2, 0, 2.1]], 3); M.line([[x + .4, y, -.9], [x + .2, y - .2, -1.6], [x + .5, 0, -2.2]], 3); } });

    // A macaw perched: sitting up, the long tail hanging, the head turning to look about.
    pose('macawSit', 8, (M, u) => { const t = Math.sin(u * TAU) * .35, c = Math.cos(t), sn = Math.sin(t), H = ([x, y, z]) => [x * c - (z + .1) * sn, y, x * sn + (z + .1) * c - .1];      // the head turns
        tube(M, [[0, -.05, .32, .18], [0, .4, .12, .3], [0, .85, 0, .26]], 0, 6, { hoops: [1] });
        tube(M, [[0, .85, 0, .26], [0, 1.15, -.1, .24], [0, 1.32, -.12, .14]].map(([x, y, z, w]) => [...H([x, y, z]), w]), 0, 6, { hoops: false });
        M.line([[0, 1.3, -.3], [0, 1.22, -.56], [0, 1.02, -.58], [0, .96, -.4], [0, 1.08, -.32]].map(H), 1, true);      // the hooked pale beak
        for (const s of [-1, 1]) { M.line(Array.from({ length: 6 }, (_, i) => H([s * .2, 1.13 + Math.sin(i / 6 * TAU) * .08, -.24 + Math.cos(i / 6 * TAU) * .09])), 1, true);
            M.line([[s * .27, .85, .02], [s * .31, .4, .2], [s * .2, -.1, .42]], 7); M.line([[s * .26, .7, .06], [s * .3, .45, .17]], 4); M.line([[s * .08, -.05, .1], [s * .1, -.15, -.05], [s * .1, -.15, .2]], 1); }      // folded wings, a yellow band, the feet
        const sw = Math.sin(u * TAU + 1) * .06, P = [[-.12, -.05, .32], [.12, -.05, .32], [.05 + sw, -1.9, .78], [-.05 + sw, -1.9, .78]]; M.faces(P, [0, 1, 2, 0, 2, 3]); M.line(P, 0, true); M.line([[0, -.1, .34], [sw, -1.9, .78]], 7); });      // the long tail

    // A heliconia clump: big paddle leaves on long stalks, and three stems of zigzag red bracts tipped with yellow; BUILD.heliconiaTips are the bract mouths a hummingbird feeds at, each with the way out.
    { const r = stream(91), tips = [];
      make('heliconia', M => { for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + r() * .5, c = Math.cos(a), s = Math.sin(a), h = 1.1 + r() * .9, out = .4 + r() * .3, base = [c * out, h, s * out], tip = [c * (out + 2.6), h + 1.9 + r() * .6, s * (out + 2.6)], w = .75, nx = -s * w, nz = c * w, mid = [(base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2, (base[2] + tip[2]) / 2];
              M.line([[c * .1, 0, s * .1], base], 0); const P = [base, [mid[0] + nx, mid[1], mid[2] + nz], tip, [mid[0] - nx, mid[1], mid[2] - nz]]; M.faces(P, [0, 1, 2, 0, 2, 3]); M.line(P, 0, true); M.line([base, tip], 0); }
          for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + .5, c = Math.cos(a), s = Math.sin(a), x0 = c * .8, z0 = s * .8, top = 4.2 + k * .35; M.line([[x0 * .3, 0, z0 * .3], [x0, top, z0]], 3);
              for (let b = 0; b < 5; b++) { const y = top - 1.9 + b * .42, side = b % 2 ? 1 : -1, ox = -s * side, oz = c * side, L = .85 - b * .08, root = [x0, y, z0], end = [x0 + ox * L, y + .3, z0 + oz * L], low = [x0 + ox * L * .55, y - .08, z0 + oz * L * .55];
                  M.faces([root, end, low], [0, 1, 2]); M.line([root, low, end, root], 2); M.line([end, [end[0] - ox * .15, end[1] + .1, end[2] - oz * .15]], 4); if (b === 2 || b === 3) tips.push([end[0], end[1], end[2], ox, oz]); } } });
      BUILD.heliconiaTips = tips; }
    // A hummingbird hovering, nose up, its wings a blur either side, needle beak forward.
    make('hummingbird', M => { const tub = (pts, ink) => M.loft(pts.map(([y, z, R]) => Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU; return [Math.cos(a) * R, y + Math.sin(a) * R, z]; })), ink, { hoops: false });
        tub([[0, -.25, .1], [.02, 0, .15], [0, .25, .11], [-.03, .42, .04]], 0); tub([[.08, -.3, .1], [.12, -.44, .09], [.12, -.5, .03]], 0);
        M.line([[0, .12, -.52], [0, .06, -1.1]], 1); M.line([[-.08, 0, -.32], [0, -.08, -.25], [.08, 0, -.32], [0, .02, -.42]], 2, true);      // the beak, the ruby throat
        { const P = [[-.05, -.03, .4], [.05, -.03, .4], [.16, -.1, .72], [0, -.08, .66], [-.16, -.1, .72]]; M.faces(P, [0, 1, 2, 0, 2, 3, 0, 3, 4]); M.line(P, 0, true); }
        for (const s of [-1, 1]) for (const [tx, ty, tz] of [[.78, .22, -.42], [.72, .34, .32]]) M.line([[s * .1, .08, -.05], [s * tx * .5, ty * .7 + .1, tz * .5 - .12], [s * tx, ty, tz], [s * tx * .55, ty * .6, tz * .6 + .1]], 5, true); });      // the wing-blur, forward and back strokes

    // Glowing fungi: a cluster of luminous mushrooms on pale stalks, and a fallen log with glowing shelf fungi along it.
    const cap = (M, x, y, z, R, n = 8) => { M.loft([[0, 1], [.35, .92], [.7, .62], [.95, .15]].map(([h, w]) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [x + Math.cos(a) * R * w, y + h * R * .7, z + Math.sin(a) * R * w]; })).reverse(), 0, { hoops: [0, 2] }); };
    make('glowShrooms', M => { const r = stream(77); for (let k = 0; k < 8; k++) { const a = r() * TAU, d = k ? .3 + r() * .9 : 0, x = Math.cos(a) * d, z = Math.sin(a) * d, h = .35 + r() * .8, R = .18 + r() * .28, lean = (r() - .5) * .3;
        M.line([[x, 0, z], [x + lean * .5, h * .6, z], [x + lean, h, z]], 1); cap(M, x + lean, h, z, R); } });
    make('glowLog', M => { const r = stream(78); M.loft([-3.2, -1, 1, 3.2].map((x, i) => Array.from({ length: 8 }, (_, k) => { const a = k / 8 * TAU, R = [.55, .6, .58, .5][i]; return [x, .5 + Math.sin(a) * R, Math.cos(a) * R]; })), 10, { hoops: [0, 3] });
        for (let k = 0; k < 9; k++) { const x = -2.8 + k * .7 + (r() - .5) * .3, side = r() < .5 ? -1 : 1, y = .5 + (r() - .2) * .4, R = .25 + r() * .25, P = Array.from({ length: 7 }, (_, i) => { const a = i / 6 * Math.PI; return [x + Math.cos(a) * R, y, side * (.55 + Math.sin(a) * R * .9)]; }); M.faces(P, [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6]); M.line(P, 0); M.line([P[0], P[6]], 0); }      // shelf fungi along both sides
        for (let k = 0; k < 4; k++) { const x = -2 + k * 1.3 + r() * .4; M.line([[x, .95, (r() - .5) * .3], [x + .05, 1.35, 0]], 1); cap(M, x + .05, 1.35, 0, .16, 6); } });

    // The kapok: a giant standing out over the canopy, a pale straight trunk on great buttress roots, a wide flat crown of long limbs, a nest of sticks in the fork.
    make('kapok', M => { const r = stream(5300), H = 44, top = [.5, H * .82, .3];
        tube(M, [[0, -.6, 0, 2], [0, 9, 0, 1.35], [.3, H * .5, .15, 1.1], [...top, .9]], 10, 8, { hoops: [0, 1] });
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r() * .3, c = Math.cos(a), sn = Math.sin(a), L = 4.5 + r() * 2.5, P = [[c * 1.1, 8 + r() * 2, sn * 1.1], [c * (1.6 + L * .25), 3.2, sn * (1.6 + L * .25)], [c * (1.3 + L), -.2, sn * (1.3 + L)], [c * 1.3, -.2, sn * 1.3]];
            M.faces(P, [0, 1, 3, 1, 2, 3]); M.line(P, 10, true); M.line([[c * 1.4, 4.5, sn * 1.4], [c * (1.3 + L * .55), 1.2, sn * (1.3 + L * .55)]], 10); }      // the buttresses, fins of root
        const ends = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r() * .4, d = 10 + r() * 4, rise = 3 + r() * 3, c = Math.cos(a), sn = Math.sin(a), mid = [top[0] + c * d * .45, top[1] + rise * .7, top[2] + sn * d * .45], e = [top[0] + c * d, top[1] + rise, top[2] + sn * d];
            tube(M, [[...top, .7], [...mid, .45], [...e, .22]], 10, 5, { hoops: false }); ends.push(e);
            for (const t of [.55, 1]) { const q = t < 1 ? mid : e; BUILD.leaves(M, r, q[0], q[1] + 1.2, q[2], t < 1 ? 3.4 : 4.4, 0, 7, .42); } }      // flat clumps along each limb
        const nx = top[0] + 1.6, nz = top[2] - .4, ny = top[1] + 1.4; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, b = a + 1.9; M.line([[nx + Math.cos(a) * 1.6, ny + (k % 2) * .25, nz + Math.sin(a) * 1.6], [nx + Math.cos(b) * 1.5, ny + .3, nz + Math.sin(b) * 1.5]], 10); }
        BUILD.kapokNest = [nx, ny + .35, nz]; });

    // A zipline rider hanging from the trolley on the cable: arms up to the bar, legs dangling a little ahead, a white helmet.
    make('zipRider', M => { M.line(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU; return [0, .05 + Math.sin(a) * .22, Math.cos(a) * .22]; }), 1); M.line([[0, -.15, 0], [0, -.95, 0]], 1);
        M.line([[0, -1.2, 0], [0, -2.15, .1]], 0); for (const s of [-1, 1]) { M.line([[s * .28, -1.3, 0], [s * .18, -.7, -.05], [s * .06, -.25, 0]], 0); M.line([[s * .14, -2.15, .1], [s * .17, -2.55, -.4], [s * .17, -3.1, -.25]], 0); }
        M.line([[-.28, -1.3, 0], [.28, -1.3, 0]], 0); M.line(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU; return [Math.cos(a) * .2, -.98 + Math.sin(a) * .2, 0]; }), 1); });

    // A ruined gateway swallowed by a strangler fig: two stone pillars and a lintel, a broken tower above, the fig growing out of its top, roots pouring down over the stones to the ground.
    make('figGate', M => { const r = stream(5400);
        for (const sx of [-1, 1]) { M.box(sx * 2.6, 0, 0, 1.6, 5.2, 1.8); for (const y of [1.3, 2.6, 3.9]) M.line([[sx * 2.6 - .8, y, -.9], [sx * 2.6 + .8, y, -.9], [sx * 2.6 + .8, y, .9], [sx * 2.6 - .8, y, .9]], 0, true); }
        M.box(0, 5.2, 0, 7, 1.1, 2); M.box(0, 6.3, 0, 4.4, 2, 1.8); M.line([[-2.2, 8.3, -.9], [-1.4, 8.9, -.9], [-.6, 8.4, -.9], [.4, 9.1, -.9], [1.3, 8.5, -.9], [2.2, 8.8, -.9]], 0);      // the tower broken off
        M.line([[-1.8, 0, -.9], [-1.8, 5.2, -.9]], 0); M.line([[1.8, 0, -.9], [1.8, 5.2, -.9]], 0);
        for (const sx of [-1, 1]) { M.box(sx * 5.6, 0, 0, 4.4, 2.8, 1.4); const top = [[3.4, 2.8], [4.3, 3.3], [5.1, 2.7], [6.2, 3.1], [7.2, 2.2], [7.8, 1.6]].map(([x, y]) => [sx * x, y, -.7]); M.line(top, 0); M.line([[sx * 3.4, 1.4, -.7], [sx * 7.8, 1.4, -.7]], 0); for (const x of [4.6, 6.4]) M.line([[sx * x, 0, -.7], [sx * x, 1.4, -.7]], 0); }      // broken walls running off either side
        const base = [.2, 8.2, .3]; tube(M, [[...base, 1], [.4, 11, .25, .75], [.6, 13.5, .1, .55]], 10, 7, { hoops: [0] });      // the fig's trunk
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + r() * .4, d = 4.5 + r() * 2, e = [.6 + Math.cos(a) * d, 15 + r() * 2, .1 + Math.sin(a) * d]; tube(M, [[.6, 13, .1, .38], [mix(.6, e[0], .5), mix(13, e[1], .7), mix(.1, e[2], .5), .25], [...e, .12]], 10, 4, { hoops: false }); BUILD.leaves(M, r, e[0], e[1] + .8, e[2], 2.8 + r() * .7, 3, 7, .5); }
        const roots = [[-1, -1, 2.3], [1, -1, 3], [-1, 1, 2.6], [1, 1, 2.4], [-1, 0, 3.5]];      // [side, front or back or the outer side, x on the pillar]
        for (const [sx, fz, px] of roots) { const w = r() * .3, pts = fz ? [[base[0] + sx * .5, 8.2, base[2] + fz * .4, .32], [sx * (px - .4), 8.4, fz * 1.05, .26], [sx * px, 6.4, fz * 1.12, .23], [sx * (px + w * .5), 3.4, fz * 1.02, .2], [sx * (px + w), 1, fz * 1.06, .18], [sx * (px + .4 + w), -.2, fz * 1.8, .16]]
                : [[base[0] + sx * .6, 8.2, base[2], .32], [sx * 2.4, 8.3, 0, .28], [sx * 3.5, 6.4, .1, .25], [sx * 3.46, 4.2, -.1 + w, .22], [sx * 3.6, 3.1, .2, .2], [sx * 4.2, 2.9, .3, .18]];
            tube(M, pts, 10, 5, { hoops: false }); } });

    // A dugout canoe, three paddlers in it stroking in turn, each on their own side.
    pose('dugout', 12, (M, u) => { const sec = (z, w, d, k = 1) => [[-w, .45, z], [-w * .8, .1 * k, z], [0, -d, z], [w * .8, .1 * k, z], [w, .45, z]];
        M.loft([sec(-4.6, .05, .1, .2), sec(-3.6, .5, .4), sec(0, .72, .55), sec(3.6, .5, .4), sec(4.6, .05, .1, .2)], 10, { caps: true, hoops: [2] });
        const tops = [2, 4, 5], box = (y0, y1, w0, w1, d, z) => [[y0, w0], [y1, w1]].map(([y, w]) => [[-w, y, z - d], [w, y, z - d], [w, y, z + d], [-w, y, z + d]]);
        for (let i = 0; i < 3; i++) { const z = -2.6 + i * 2.6, sd = i % 2 ? 1 : -1, ph = u * TAU + i * 2.1, sn = Math.sin(ph), lean = .12 * Math.cos(ph);
            M.loft(box(.3, 1.35, .3, .36, .2, z + lean * .5), tops[i], { caps: true });      // the body, sitting
            M.loft([[1.42, .1], [1.6, .24], [1.85, .25], [2.05, .16], [2.12, .04]].map(([y, r]) => Array.from({ length: 6 }, (_, j) => { const a = j / 6 * TAU; return [Math.cos(a) * r, y, z + lean + Math.sin(a) * r]; })), 1, { caps: true, hoops: [2] });      // the head
            const zb = z - .3 - Math.cos(ph), B = [sd * 1.05, .05 - .5 * sn, zb], G = [sd * .2, 1.75 + .12 * sn, z * .75 + zb * .25 - .15], H = G.map((v, k) => v + (B[k] - G[k]) * .4), dl = Math.hypot(B[0] - G[0], B[1] - G[1], B[2] - G[2]), D = [0, 1, 2].map(k => (G[k] - B[k]) / dl);
            M.line([G, B], 1); M.line([[-sd * .34, 1.28, z + lean], G], tops[i]); M.line([[sd * .34, 1.28, z + lean], H], tops[i]);      // the paddle, a hand on its grip and a hand low down
            const up = .7, w = .15; M.line([[B[0], B[1], B[2] - w], [B[0] + D[0] * up, B[1] + D[1] * up, B[2] + D[2] * up - w * .7], [B[0] + D[0] * up, B[1] + D[1] * up, B[2] + D[2] * up + w * .7], [B[0], B[1], B[2] + w]], 1, true); } });      // its blade

    // A rafflesia: a vast red flower lying on the forest floor, five thick petals spotted white, a cup in the middle with spikes standing in its disc.
    make('rafflesia', M => { const r = stream(5480), P = (rr, a) => [Math.cos(a) * rr, .12 + .3 * Math.pow(rr / 3.8, 2), Math.sin(a) * rr];
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3, lobe = [[1.3, -.5], [2.6, -.56], [3.4, -.42], [3.8, -.18], [3.9, 0], [3.8, .18], [3.4, .42], [2.6, .56], [1.3, .5]].map(([rr, d]) => P(rr, a + d)), c = P(1.2, a);
            M.faces([c, ...lobe], lobe.map((_, j) => j < lobe.length - 1 ? [0, j + 1, j + 2] : []).flat()); M.line(lobe, 0);
            for (const [rr, d] of [[2.2, -.22], [2.4, .25], [3.1, -.08], [3.2, .26], [1.9, .05]]) { const q = P(rr, a + d), sz = .16 + r() * .08; M.line(Array.from({ length: 5 }, (_, j) => { const b = j / 5 * TAU; return [q[0] + Math.cos(b) * sz, q[1] + .03, q[2] + Math.sin(b) * sz]; }), 1, true); } }      // the white spots
        const ring = (y, rr) => Array.from({ length: 10 }, (_, j) => { const a = j / 10 * TAU; return [Math.cos(a) * rr, y, Math.sin(a) * rr]; });
        M.loft([ring(0, 1.5), ring(.5, 1.65), ring(.72, 1.25)], 0, { hoops: [1, 2] }); M.faces(ring(.45, 1.35), [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 7, 0, 7, 8, 0, 8, 9]);      // the cup, and its disc
        for (let j = 0; j < 9; j++) { const a = j / 9 * TAU, rr = j % 3 ? .75 : .35; M.line([[Math.cos(a) * rr, .45, Math.sin(a) * rr], [Math.cos(a) * rr, .8, Math.sin(a) * rr]], 4); } });      // spikes in the disc

    // A hippo lying in the river, its back and the top of its head out of the water (y 0 is the water line); through the cycle it rears its head and yawns, the jaws gaping, tusks showing.
    pose('hippo', 16, (M, u) => { const al = .95 * Math.pow(Math.sin(Math.PI * u), 2), hy = -.2, hz = .9, up = ([x, y, z], a) => { const c = Math.cos(a), sn = Math.sin(a), dy = y - hy, dz = z - hz; return [x, hy + dy * c - dz * sn, hz + dy * sn + dz * c]; };
        const ell = (cz, cy, rx, ry, rz) => [-.9, -.55, -.15, .25, .62, .9].map(t => Array.from({ length: 10 }, (_, j) => { const a = j / 10 * TAU, k = Math.sqrt(1 - t * t); return [Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, cz + t * rz]; }));
        M.loft(ell(4.4, -.7, 1.9, 1.6, 3.1), 0, { caps: true, hoops: [2, 3] });      // the back
        const sec = (z, w, top, lo) => [[-w, lo, z], [-w, (lo + top) / 2, z], [-w * .7, top, z], [w * .7, top, z], [w, (lo + top) / 2, z], [w, lo, z]];
        const U = [sec(1.3, 1, .8, hy), sec(.3, .9, .82, hy), sec(-.8, .75, .58, hy), sec(-1.6, .92, .58, hy), sec(-2.3, .82, .42, hy), sec(-2.55, .45, .25, hy)].map(r => r.map(q => up(q, al)));
        M.loft(U, 0, { caps: true, hoops: [1, 3] });      // the head and upper jaw
        const L = [sec(1, .9, hy, -1), sec(-.5, .7, hy, -.95), sec(-1.6, .85, hy, -.85), sec(-2.4, .7, hy, -.6)].map(r => r.map(q => up(q, -al * .5))); M.loft(L, 0, { caps: true }); M.line([[-.4, hy - .05, .4], [-.5, hy - .05, -1.2], [0, hy - .05, -1.8], [.5, hy - .05, -1.2], [.4, hy - .05, .4]].map(q => up(q, -al * .5)), 2);      // the lower jaw, and the tongue in it
        M.line([U[1][0], U[2][0], U[3][0], U[4][0], U[5][0], U[5][5], U[4][5], U[3][5], U[2][5], U[1][5]], 2); M.line([L[0][2], L[1][2], L[2][2], L[3][2], L[3][3], L[2][3], L[1][3], L[0][3]], 2);      // the inside of the mouth
        for (const sd of [-1, 1]) { const t0 = up([sd * .62, hy + .02, -2.05], -al * .5); M.line([t0, up([sd * .58, hy + .55, -2.15], -al * .5)], 1); for (const x of [.22, .42]) M.line([up([sd * x, hy, -2.25], -al * .5), up([sd * x, hy + .22, -2.27], -al * .5)], 1); const t1 = up([sd * .55, hy - .02, -2.1], al); M.line([t1, up([sd * .52, hy - .32, -2.15], al)], 1);      // tusks, below and above
            const e = up([sd * .55, .95, .45], al); M.line(Array.from({ length: 6 }, (_, j) => { const a = j / 6 * TAU; return [e[0] + Math.cos(a) * .2, e[1] + Math.sin(a) * .16, e[2]]; }), 1, true);      // an eye up on its turret
            const ea = up([sd * .62, 1.05, 1.15], al); M.line([[ea[0] - sd * .05, ea[1] - .1, ea[2]], [ea[0] + sd * .18, ea[1] + .3, ea[2] + .1], [ea[0] + sd * .3, ea[1] - .05, ea[2] + .05]], 0);      // an ear
            const n = up([sd * .32, .6, -2.05], al); M.line(Array.from({ length: 5 }, (_, j) => { const a = j / 5 * TAU; return [n[0] + Math.cos(a) * .1, n[1] + .02, n[2] + Math.sin(a) * .14]; }), 0, true); } });      // a nostril
    // An anaconda swimming: a long body in a travelling S-wave lying half in the water (y 0 is the waterline), the head raised a little, yellow eyes on top, a forked tongue that flicks now and then, dark spots along the back.
    pose('riverSnake', 16, (M, u) => { const N = 26, path = [];
        for (let i = 0; i < N; i++) { const t = i / (N - 1), z = -6 + 13 * t, A = .35 + 1.25 * t, w = t < .05 ? .36 + t * 3 : t < .6 ? .52 : .52 - (t - .6) / .4 * .44; path.push([A * Math.sin(TAU * (z / 6 - u)), .02, z, w]); }
        tube(M, path, 0, 7, { hoops: [0, 3, 6, 9, 12, 15, 18, 21] });
        const dir = i => { const a = path[Math.max(0, i - 1)], b = path[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]); return [(a[0] - b[0]) / l, (a[2] - b[2]) / l]; };      // forward, towards the head
        for (let i = 2; i < N - 3; i += 2) { const [fx, fz] = dir(i), P = path[i], b = (i % 4 ? 1 : -1) * P[3] * .45; M.line(Array.from({ length: 5 }, (_, k) => { const a = k / 5 * TAU; return [P[0] - fz * b + fx * Math.cos(a) * .26 - fz * Math.sin(a) * .13, P[1] + P[3] * .88, P[2] + fx * b + fz * Math.cos(a) * .26 + fx * Math.sin(a) * .13]; }), 8, true); }      // dark spots along the back
        const [fx, fz] = dir(0), P0 = path[0], at = (a, b, c) => [P0[0] + fx * a - fz * b, .2 + c, P0[2] + fz * a + fx * b];      // along the head, to its right, up
        M.loft([[-.2, .46, .3], [.45, .6, .33], [1.1, .56, .3], [1.65, .38, .2], [2, .14, .09]].map(([a, w, h]) => Array.from({ length: 8 }, (_, k) => { const th = k / 8 * TAU; return at(a, Math.cos(th) * w, Math.sin(th) * h); })), 0, { caps: [false, true], hoops: [0, 2, 4] });
        for (const q of [-1, 1]) { M.line(Array.from({ length: 5 }, (_, k) => { const th = k / 5 * TAU; return at(.95 + Math.cos(th) * .12, q * .31 + Math.sin(th) * .08, .31); }), 4, true); M.line([at(1.82, q * .09, .12), at(1.9, q * .1, .13)], 8); }      // eyes on top, nostrils
        const out = Math.max(0, Math.sin(u * TAU * 2 - 1)) ** 2 * .7, T0 = at(1.85, 0, -.04), T1 = at(1.98 + out, 0, -.06); M.line([T0, T1], 2); for (const q of [-1, 1]) M.line([T1, at(1.98 + out * 1.25, q * out * .18, -.07)], 2); });      // the tongue, flicking

    // An explorers' camp facing the river (-z): two canvas ridge tents, a ring of stones round a fire whose flames flicker, a table with a lantern on it, crates stacked by the tents, a flag on a pole.
    pose('jungleCamp', 8, (M, u) => {
        const tent = (cx, cz, L, W, H) => { const end = e => [[cx - W / 2, 0, cz + e * L / 2], [cx, H, cz + e * L / 2], [cx + W / 2, 0, cz + e * L / 2]];
            const A = end(-1), B = end(1); M.faces([A[0], A[1], B[1], B[0]], [0, 1, 2, 0, 2, 3]); M.faces([A[2], A[1], B[1], B[2]], [0, 1, 2, 0, 2, 3]); M.faces(A, [0, 1, 2]); M.faces(B, [0, 1, 2]);
            M.line(A, 0); M.line(B, 0); M.line([A[1], B[1]], 0); M.line([A[0], B[0]], 0); M.line([A[2], B[2]], 0);
            M.line([[cx, 0, cz - L / 2 - .01], [cx, H * .8, cz - L / 2 - .01], [cx - W * .22, 0, cz - L / 2 - .01]], 10);      // the flap thrown open
            for (const e of [-1, 1]) M.line([[cx, H, cz + e * L / 2], [cx, H + .35, cz + e * (L / 2 + .2)], [cx, 0, cz + e * (L / 2 + 1.1)]], 1); };      // pole tops and guy ropes
        tent(-4.2, .5, 4.2, 3.2, 2.3); tent(2.8, 2.6, 3.4, 2.6, 1.9);
        for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; M.box(Math.cos(a) * .95, 0, -3.2 + Math.sin(a) * .95, .36, .22, .36, 10); }      // the ring of stones
        for (const a of [.4, 2.2]) M.line([[Math.cos(a) * .8, .12, -3.2 + Math.sin(a) * .8], [-Math.cos(a) * .8, .12, -3.2 - Math.sin(a) * .8]], 10);      // crossed logs
        for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + u * 2.3, h = 1 + .55 * Math.sin(u * TAU * 3 + j * 1.7) ** 2, r = .45, x = Math.cos(a) * r * .5, z = -3.2 + Math.sin(a) * r * .5;
            M.line([[x + Math.cos(a) * .25, .2, z + Math.sin(a) * .25], [x * .5, .2 + h * .55, z], [x * .2 + Math.sin(u * TAU + j) * .12, .2 + h, -3.2 + (z + 3.2) * .2]], j % 2 ? 8 : 2); M.line([[x * .5, .2 + h * .55, z], [x - Math.cos(a) * .25, .2, z - Math.sin(a) * .25]], j % 2 ? 8 : 2); }      // the flames, flickering
        M.line([[-.6, .2, -3.2], [0, .6 + .3 * Math.sin(u * TAU * 2), -3.2], [.6, .2, -3.2]], 4);
        M.box(3.6, .85, -2.2, 2.4, .12, 1.3, 10); for (const [x, z] of [[2.55, -2.75], [4.65, -2.75], [2.55, -1.65], [4.65, -1.65]]) M.line([[x, 0, z], [x, .85, z]], 10);      // the table
        M.box(4.1, .97, -2.2, .3, .45, .3, 4); M.line([[3.95, 1.42, -2.2], [4.1, 1.6, -2.2], [4.25, 1.42, -2.2]], 4);      // a lantern on it
        M.box(-7, 0, -.8, 1.1, .8, 1.1, 10); M.box(-7, 0, .5, 1.1, .8, 1.1, 10); M.box(-7, .8, -.15, 1, .7, 1, 10);      // crates
        M.line([[-1.2, 0, 3.6], [-1.2, 4.2, 3.6]], 0); M.faces([[-1.2, 4.2, 3.6], [-1.2, 3.4, 3.6], [-1.2 + .9 + .15 * Math.sin(u * TAU), 3.8, 3.6 + .1 * Math.sin(u * TAU)]], [0, 1, 2]); M.line([[-1.2, 4.2, 3.6], [-1.2 + .9 + .15 * Math.sin(u * TAU), 3.8, 3.6 + .1 * Math.sin(u * TAU)], [-1.2, 3.4, 3.6]], 2); });      // a pennant on a pole

    // A dugout drawn up on the bank, empty, its paddles laid across it.
    make('dugoutBeached', M => { const sec = (z, w, d, k = 1) => [[-w, .45, z], [-w * .8, .1 * k, z], [0, -d, z], [w * .8, .1 * k, z], [w, .45, z]];
        M.loft([sec(-4.6, .05, .1, .2), sec(-3.6, .5, .4), sec(0, .72, .55), sec(3.6, .5, .4), sec(4.6, .05, .1, .2)], 10, { caps: true, hoops: [2] });
        for (const [z, a] of [[-1.2, .5], [1.4, -.4]]) { const dx = Math.cos(a), dz = Math.sin(a); M.line([[-dx * 1.1, .5, z - dz * 1.1], [dx * 1.3, .5, z + dz * 1.3]], 1); M.faces([[dx * 1.3, .5, z + dz * 1.3], [dx * 1.3 - dz * .2, .5, z + dz * 1.3 + dx * .2], [dx * 2.1 - dz * .2, .5, z + dz * 2.1 + dx * .2], [dx * 2.1, .5, z + dz * 2.1]], [0, 1, 2, 0, 2, 3]); M.line([[dx * 1.3, .5, z + dz * 1.3], [dx * 2.2, .5, z + dz * 2.2]], 1); } });      // two paddles laid across it

    // A peacock: a blue body and a crested head, the long train lifting into a great fan of green feathers tipped with eyes, swaying gently, then folding away.
    pose('peacock', 32, (M, u) => {
        const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, o = ss(0, .18, u) * (1 - ss(.72, .9, u)), sw = Math.sin(u * TAU * 3) * .07 * o, norm = v => { const l = Math.hypot(...v); return v.map(c => c / l); };
        const body = [[-.32, .05], [-.2, .15], [0, .2], [.18, .18], [.34, .08]].map(([z, r]) => Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * TAU) * r * .85, .55 + Math.sin(i / 6 * TAU) * r, z]));
        M.loft(body, 7, { hoops: [2], posts: 2 });
        tube(M, [[0, .62, -.22, .07], [0, .85, -.28, .055], [0, 1.03, -.32, .05]], 7, 5); M.box(0, .98, -.36, .1, .11, .15, 7); M.line([[0, 1.04, -.44], [0, 1.02, -.52]], 4);
        for (const dx of [-.04, 0, .04]) { const t = [dx * 2, 1.26, -.33]; M.line([[dx, 1.09, -.35], t], 5); M.line([[t[0] - .025, t[1], t[2]], [t[0], t[1] + .04, t[2]], [t[0] + .025, t[1], t[2]], [t[0], t[1] - .03, t[2]]], 5, true); }      // the crest
        for (const q of [-1, 1]) M.line([[q * .07, .42, 0], [q * .08, .2, .02], [q * .08, 0, -.04], [q * .08, 0, -.14]], 10);      // legs
        const N = 19, B = [0, .5, .3], tips = [], mids = [];
        for (let j = 0; j < N; j++) { const a = (j / (N - 1) - .5) * Math.PI * .95 + sw, Dc = norm([Math.sin(a) * .12, -.2, 1]), Do = norm([Math.sin(a), Math.cos(a), .2]), D = norm(Dc.map((c, i) => mix(c, Do[i], o))), L = mix(1.3, 1.55, o);
            tips.push(B.map((c, i) => c + D[i] * L)); mids.push(B.map((c, i) => c + D[i] * L * .62)); }
        for (let j = 0; j < N - 1; j++) M.faces([B, tips[j], tips[j + 1]], [0, 1, 2]);
        for (let j = 0; j < N; j++) { const T = tips[j], D = norm(T.map((c, i) => c - B[i])), nb = tips[j < N - 1 ? j + 1 : j - 1], tn = norm(nb.map((c, i) => (c - T[i]) * (j < N - 1 ? 1 : -1)));
            M.line([B, T], 3); M.line([T.map((c, i) => c + D[i] * .1), T.map((c, i) => c + tn[i] * .07), T.map((c, i) => c - D[i] * .06), T.map((c, i) => c - tn[i] * .07)], 5, true); }      // feathers, each tipped with an eye
        M.line(tips, 3); M.line(mids, 9); });

    // A clay lick: a steep bank of red earth at the river's edge, stepped in two ledges where the parrots cling, roots and ferns along the top.
    // CLAY gives the ledge heights at any x across the face, so the parrots can be set on them.
    BUILD.CLAY = { l1: x => 3.2 + .5 * Math.sin(x * .6), l2: x => 6.4 + .5 * Math.sin(x * .8 + 1), top: x => 9 + .5 * Math.sin(x * .5 + 2), xs: Array.from({ length: 21 }, (_, i) => -13 + i * 1.3) };
    make('clayBank', M => { const C = BUILD.CLAY, r = stream(7100);
        const rings = C.xs.map(x => { const a = C.l1(x), b = C.l2(x), t = C.top(x); return [[x, -1.5, -1.6], [x, a, -.9], [x, a, -.3], [x, b, .1], [x, b, .6], [x, t, 1.1], [x, t, 8], [x, -1.5, 8]]; });
        M.loft(rings, 0, { hoops: [0, rings.length - 1], posts: true });
        for (const x of [-10.2, -6.1, -1.4, 2.9, 8.3]) { const w = (r() - .5) * 1.6; M.line([[x, C.top(x) - .2, 1.1], [x + w * .4, C.l2(x) + .1, .58]], 0); if (r() < .6) M.line([[x + w * .5, C.l2(x) - .1, .1], [x + w, C.l1(x) + .1, -.32]], 0); }      // a few gullies, wandering down the face
        for (let i = 0; i < 9; i++) { const x = -12 + i * 3 + r() * 1.5, t = C.top(x); M.line([[x, t, 1.12], [x + r() * .4, t - 1.5 - r() * 2, 1.0 - r() * .3]], 3); }      // roots hanging over the lip
        for (let i = 0; i < 8; i++) { const x = -11.5 + i * 3.2 + r(), z = 2.5 + r() * 4, t = C.top(x); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; M.line([[x, t, z], [x + Math.cos(a) * 1.4, t + .9, z + Math.sin(a) * 1.4]], 3); } } });      // ferns along the top

    // A giant otter swimming: a long sleek body rippling as it goes, a broad head with whiskers, the front paws paddling, the flat tail sculling.
    pose('giantOtter', 16, (M, u) => { const P = [[-.95, .1, .03], [-.82, .15, .11], [-.62, .11, .14], [-.3, .05, .2], [0, .02, .21], [.3, 0, .18], [.55, -.02, .12], [.85, -.02, .08], [1.2, 0, .05]];
        const path = P.map(([z, y, w], i) => [Math.sin(u * TAU - i * .7) * .05 * (i / 8), y + Math.sin(u * TAU - i * .9) * .05, z, w]); tube(M, path, 0, 6);
        const hd = path[1]; for (const s of [-1, 1]) { M.line([[hd[0] + s * .08, hd[1] + .1, hd[2] + .05], [hd[0] + s * .1, hd[1] + .16, hd[2] + .07]], 0); M.line([[hd[0] + s * .07, hd[1] + .07, hd[2] - .07], [hd[0] + s * .07, hd[1] + .09, hd[2] - .07]], 1);      // ears and eyes
            for (const a of [-.15, 0, .15]) M.line([[path[0][0] + s * .04, path[0][1], path[0][2] + .02], [path[0][0] + s * .3, path[0][1] + a * .4, path[0][2] + .08 + a * .3]], 1); }      // whiskers
        M.line([[hd[0], hd[1] - .08, hd[2] + .02], [path[2][0], path[2][1] - .12, path[2][2]]], 1);      // the pale throat
        for (const s of [-1, 1]) { const ph = u * TAU + (s > 0 ? Math.PI : 0), b = path[2], c = path[6]; M.line([[b[0] + s * .12, b[1] - .05, b[2] + .05], [b[0] + s * .22, b[1] - .18, b[2] - .05 + Math.sin(ph) * .12]], 0);
            M.line([[c[0] + s * .1, c[1] - .03, c[2]], [c[0] + s * .2, c[1] - .12, c[2] + .12 + Math.sin(ph) * .1], [c[0] + s * .08, c[1] - .14, c[2] + .2 + Math.sin(ph) * .1]], 0); } });      // paddling paws and webbed hind feet
    // A giant otter reared up out of the water to look about: chest out, the pale throat patch showing, head turning.
    pose('otterUp', 16, (M, u) => { const t = Math.sin(u * TAU) * .5, c = Math.cos(t), sn = Math.sin(t), R = ([x, y, z]) => [x * c - z * sn, y, x * sn + z * c];
        tube(M, [[0, -.6, .15, .14], [0, -.2, .08, .2], [0, .25, .02, .18], [0, .55, 0, .13]], 0, 6); const H = [[0, .62, -.02, .12], [0, .72, -.12, .11], [0, .7, -.28, .05]].map(([x, y, z, w]) => [...R([x, y, z]), w]); tube(M, H, 0, 6);
        for (const s of [-1, 1]) { M.line([R([s * .09, .8, -.05]), R([s * .11, .86, -.02])], 0); M.line([R([s * .07, .76, -.2]), R([s * .07, .78, -.2])], 1); for (const a of [-.1, .05]) M.line([R([s * .03, .7, -.3]), R([s * .28, .7 + a, -.34])], 1);
            M.line([[s * .15, .28, -.1], [s * .16, .12, -.2], [s * .1, .05, -.22]], 0); }
        M.line([[0, .55, -.14], [-.08, .35, -.17], [0, .2, -.2], [.08, .35, -.17], [0, .55, -.14]], 1); });      // the throat patch

    // A giant fallen tree lying across a river: a thick trunk with its plate of torn-up roots at one end, broken limbs at the other, moss and vines hanging beneath, ferns along the top.
    make('riverLog', M => { const r = stream(8810), L = 38, rad = z => mix(.95, 1.75, (z + L / 2) / L);
        tube(M, Array.from({ length: 9 }, (_, i) => { const z = -L / 2 + i / 8 * L; return [Math.sin(i * 1.3) * .2, rad(z), z, rad(z)]; }), 0, 9, { hoops: [0, 8] });
        for (let i = 0; i < 7; i++) { const z = -L / 2 + 2 + i * 5.3 + r() * 2, a = r() * TAU, w = rad(z); M.line([[Math.cos(a) * w, w + Math.sin(a) * w, z], [Math.cos(a + .5) * w, w + Math.sin(a + .5) * w, z + 1.2]], 0); }      // cracks in the bark
        const ring = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, k = 3.6 + r() * 1.3; return [Math.cos(a) * k, 1.8 + Math.sin(a) * k * .85, L / 2 + .5]; });      // the root plate
        M.faces([[0, 1.8, L / 2 + .5], ...ring], ring.flatMap((_, i) => [0, i + 1, (i + 1) % 14 + 1])); M.line(ring, 10, true);
        for (const [x, y] of ring) { const e = 1.25 + r() * .35; M.line([[x * .4, 1.8 + (y - 1.8) * .4, L / 2 + .55], [x, y, L / 2 + .5], [x * e, 1.8 + (y - 1.8) * e - r() * 1.2, L / 2 + .2 + r() * 1.2]], 10); }
        for (const [a, b, c] of [[1, 2.4, -.6], [-.9, 2.8, .3], [.2, 3.4, .9]]) tube(M, [[0, 1.1, -L / 2 + 1.5, .5], [a * 2, 1.1 + b * .7, -L / 2 - c, .35], [a * 3.4, 1.1 + b * 1.2, -L / 2 - c * 2, .18]], 0, 5, { hoops: [0, 2] });      // broken limbs at the crown
        for (const [z, a] of [[-6, .7], [3, -.9], [11, .3]]) { const w = rad(z); tube(M, [[Math.sin(a) * w * .6, w + Math.cos(a) * w * .6, z, .4], [Math.sin(a) * (w + 1.8), w + Math.cos(a) * (w + 1.8), z - .8, .28]], 0, 5, { hoops: [1] }); }      // snapped-off branch stubs
        for (let i = 0; i < 10; i++) { const z = -L / 2 + 3 + r() * (L - 6), x = (r() - .5) * 1, d = 1.4 + r() * 2.6; M.line([[x, rad(z) * .2, z], [x + (r() - .5) * .3, rad(z) * .2 - d, z + (r() - .5) * .3]], 3); }      // moss and vines hanging beneath
        for (let i = 0; i < 7; i++) { const z = -L / 2 + 4 + r() * (L - 8), y = rad(z) * 2; for (const sd of [-1, 1]) M.line([[0, y, z], [sd * .6, y + .65, z + (r() - .5) * .4]], 3); } });      // ferns along the top

    // A blue morpho butterfly: big rounded fore and hind wings, black edged with white spots near the tips, beating slowly.
    pose('morpho', 16, (M, u) => { const a = mix(.12, 1.2, .5 + .5 * Math.cos(u * TAU)), c = Math.cos(a), sn = Math.sin(a);
        M.line([[0, 0, -.28], [0, 0, .32]], 10); for (const s of [-1, 1]) M.line([[0, .02, -.28], [s * .12, .12, -.55], [s * .16, .15, -.6]], 10);      // body and feelers
        for (const s of [-1, 1]) { const W = P => P.map(([x, z]) => [s * x * c, x * sn, z]);
            const fore = W([[.02, -.16], [.35, -.42], [.72, -.4], [.82, -.18], [.6, .04], [.02, .06]]), hind = W([[.02, .04], [.5, .06], [.66, .3], [.45, .5], [.15, .42], [.02, .26]]);
            for (const w of [fore, hind]) { M.faces(w, [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5]); M.line(w, 0, true); }
            const inner = W([[.12, -.12], [.38, -.32], [.64, -.3], [.7, -.14], [.52, .0]]); M.line(inner, 0);      // the black margin
            for (const [x, z] of [[.68, -.3], [.62, -.16]]) { const [P] = W([[x, z]]); M.line([P, [P[0] + s * .03 * c, P[1] + .03 * sn, P[2] + .02]], 1); } } });      // white spots near the tips

    // A white-water raft: a fat inflatable tube with cross tubes, six helmeted paddlers on its sides stroking together.
    pose('whiteRaft', 16, (M, u) => { const ell = (a, b, y, n = 16) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return [Math.sin(t) * b, y, Math.cos(t) * a]; });
        const ot = ell(2.3, 1.05, .5), ob = ell(2.25, 1, .05), it = ell(1.75, .55, .5), fl = ell(1.75, .55, .15);
        M.faces([...ot, ...ob], ot.flatMap((_, i) => { const j = (i + 1) % 16; return [i, j, 16 + j, i, 16 + j, 16 + i]; })); M.faces([...ot, ...it], ot.flatMap((_, i) => { const j = (i + 1) % 16; return [i, j, 16 + j, i, 16 + j, 16 + i]; })); M.faces(fl, fl.slice(2).flatMap((_, i) => [0, i + 1, i + 2]));
        M.line(ot, 0, true); M.line(ob, 0, true); M.line(it, 0, true); for (const z of [-.8, .8]) M.line([[-.95, .42, z], [.95, .42, z]], 0);      // the tube and cross tubes
        const ph = u * TAU, sn = Math.sin(ph), cs = Math.cos(ph);
        for (const sx of [-1, 1]) for (const z of [-1.2, 0, 1.15]) { const x = sx * .78, lean = .15 * sn;
            M.box(x * .9, .55, z - lean * .5, .34, .55, .3, 2); M.box(x * .9, 1.12, z - lean, .26, .27, .26, 1);      // life jacket and helmet
            const grip = [x * .62, 1.3, z + .1 - .4 * sn], blade = [x * 1.65, .05 + .4 * Math.max(0, cs), z - .75 * sn]; M.line([[x * .9, 1, z - lean], grip, blade], 1); M.line([blade, [blade[0] + sx * .12, blade[1] - .35, blade[2] - .05]], 1); } });      // paddle

    // A drowned log lying in the river, half under, a few snapped-off branch stubs standing up from it.
    make('baskLog', M => { tube(M, [[0, 0, -7, .72], [.15, .05, -2, .8], [-.1, 0, 3, .74], [0, -.05, 7, .62]], 0, 7, { hoops: [0, 3] });
        for (const [z, a, h] of [[-4.5, .5, 1.6], [1, -.6, 1.2], [5, .3, 1]]) M.line([[Math.sin(a) * .6, .5, z], [Math.sin(a) * (.6 + h * .5), .5 + h, z + .3]], 0);
        for (const z of [-5.6, -.8, 3.6]) M.line([[-.72, .2, z], [-.3, .66, z + .6], [.3, .7, z + 1.4]], 0); });      // cracks in the bark
    // A river turtle: a high domed shell with its plates marked, head out with yellow spots, legs splayed.
    make('riverTurtle', M => { const ring = (y, rx, rz) => Array.from({ length: 10 }, (_, i) => { const a = (i + .5) / 10 * TAU; return [Math.cos(a) * rx, y, Math.sin(a) * rz]; });
        M.loft([ring(.1, .56, .76), ring(.3, .52, .7), ring(.48, .34, .46), ring(.56, .1, .14)], 0, { caps: true, hoops: [1] });
        M.line([[0, .56, -.46], [0, .58, .44]], 0); for (const z of [-.25, .1]) M.line([[-.34, .46, z], [0, .55, z + .1], [.34, .46, z]], 0);      // the plates
        tube(M, [[0, .22, -.62, .13], [0, .3, -.9, .14], [0, .3, -1.08, .1]], 0, 5); for (const sx of [-1, 1]) M.line([[sx * .12, .34, -.95], [sx * .13, .3, -.85]], 4);      // head and its yellow spots
        for (const sx of [-1, 1]) for (const z of [-.45, .45]) M.line([[sx * .45, .14, z], [sx * .75, .02, z + Math.sign(z) * .15], [sx * .82, .0, z + Math.sign(z) * .05]], 0);
        M.line([[0, .14, .74], [0, .08, .95]], 0); });

    // A swing tree: a big tree on the riverbank leaning out over the water, a long limb reaching out to tie a rope to, a plank platform nailed up its trunk and a ladder to it.
    make('swingTree', M => { tube(M, [[0, -1, 1.4, 1.15], [0, 3, 1, .95], [0, 7, .2, .8], [0, 10.6, -1, .62], [0, 13, -1.6, .5]], 0, 7, { hoops: [1, 3] });      // the trunk, leaning out
        tube(M, [[0, 9.6, -.6, .5], [.2, 10.6, -3, .38], [-.1, 10.9, -5.2, .3], [0, 10.7, -7, .2]], 0, 6, { hoops: false });      // the limb with the rope
        for (const [a, l] of [[.9, 4], [-1, 3.6], [2.4, 3.2]]) tube(M, [[0, 11.8, -1.3, .32], [Math.sin(a) * l * .6, 13.4, -1.3 + Math.cos(a) * l * .6, .2], [Math.sin(a) * l, 14.6, -1.3 + Math.cos(a) * l, .08]], 0, 5, { hoops: false });
        for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, x = Math.sin(a) * 3.2, z = -1.3 + Math.cos(a) * 3.2, y = 14.4 + (i % 2) * .8; M.line(Array.from({ length: 7 }, (_, j) => { const b = j / 7 * TAU; return [x + Math.cos(b) * 1.7, y + Math.sin(b) * .8, z + Math.sin(b * 2) * .5]; }), 3, true); }      // clumps of leaves
        for (let i = 0; i < 5; i++) M.line([[-.6 + i * .3, 10.6 - (i % 2) * .2, -2 - i * .6], [-.5 + i * .3, 7.8 - (i % 3), -2.2 - i * .6]], 3);      // hanging vines
        const plat = [[-1.6, 3, -.9], [1.6, 3, -.9], [1.6, 3, 1.8], [-1.6, 3, 1.8]]; M.faces(plat, [0, 1, 2, 0, 2, 3]); M.line(plat, 10, true); for (let i = 1; i < 5; i++) M.line([[-1.6 + i * .64, 3.02, -.9], [-1.6 + i * .64, 3.02, 1.8]], 10);
        for (const sx of [-1.5, 1.5]) M.line([[sx, 3, -.8], [sx * .4, 1.6, .9]], 10);      // braces
        for (const sx of [-.35, .35]) M.line([[sx, 0, 2.9], [sx, 3, 1.85]], 10); for (let i = 1; i < 6; i++) { const t = i / 6; M.line([[-.35, t * 3, 2.9 - t * 1.05], [.35, t * 3, 2.9 - t * 1.05]], 10); } });      // the ladder

    // A tepui: a table mountain standing up out of the jungle, sheer red sandstone walls all round, banded and cracked, a flat top with its own little forest, and a notch in the rim where a river pours off into the air.
    make('tepui', M => { const r = stream(7700), n = 26, lob = [r() * TAU, r() * TAU], out = Array.from({ length: n }, (_, i) => { const a = i / n * TAU - Math.PI / 2, R = i === 0 ? 40 : 44 + Math.sin(a * 2 + lob[0]) * 6 + Math.sin(a * 3 + lob[1]) * 4 + (r() - .5) * 4; return [Math.cos(a) * R, Math.sin(a) * R]; }), top = out.map((_, i) => i === 0 ? 44 : i % 7 === 3 ? 44.5 + r() : 47 + r() * 2.5);      // broad and low; the notch faces the way (-z)
        const base = out.map(([x, z]) => [x * 1.05, -26, z * 1.05]), rim = out.map(([x, z], i) => [x * .97, top[i], z * .97]);
        for (let i = 0; i < n; i++) { const j = (i + 1) % n; M.faces([base[i], base[j], rim[j], rim[i]], [0, 1, 2, 0, 2, 3]); }
        const mid = [0, 48, 0]; M.faces([mid, ...rim], rim.flatMap((_, i) => [0, i + 1, (i + 1) % n + 1])); M.line(rim, 0, true);      // the walls and the flat top
        for (let i = 0; i < n; i++) { const j = (i + 1) % n, t = r(); if (i % 3 === 0) M.line([rim[i], [base[i][0] * .995, 6 + r() * 14, base[i][2] * .995]], 0); if (t < .6) { const u = .2 + r() * .6, m = [mix(rim[i][0], rim[j][0], u), mix(top[i], top[j], u) - .5, mix(rim[i][2], rim[j][2], u)], d = 8 + r() * 22; M.line([m, [m[0] * 1.012 + (r() - .5) * 2, m[1] - d * .5, m[2] * 1.012 + (r() - .5) * 2], [m[0] * 1.024, m[1] - d, m[2] * 1.024]], 0); } }      // great clefts and cracks down the walls, none regular
        for (const y of [14, 24, 33, 40]) { const pts = out.map(([x, z]) => { const k = mix(1.05, .97, (y + 26) / 74) * 1.004; return [x * k, y + (r() - .5) * 2.4, z * k]; }); for (let i = 0; i < n; i++) if (r() < .7) M.line([pts[i], pts[(i + 1) % n]], 0); }      // broken bands in the rock
        const foot = out.map(([x, z]) => [x * 1.035, 8, z * 1.035]), skirt = out.map(([x, z]) => [x * 1.4, -16, z * 1.4]); for (let i = 0; i < n; i++) { const j = (i + 1) % n; M.faces([foot[i], foot[j], skirt[j], skirt[i]], [0, 1, 2, 0, 2, 3]); if (i % 2) M.line([foot[i], skirt[i]], 3); }
        M.line(foot, 3, true); for (let c = 0; c < 30; c++) { const i = Math.floor(r() * n), u = .25 + r() * .6, [x, z] = out[i], k = mix(1.035, 1.4, u), y = mix(8, -16, u), w = 2.2 + r() * 2; M.line(Array.from({ length: 7 }, (_, q) => { const b = q / 7 * TAU; return [x * k + Math.cos(b) * w, y + 1 + Math.abs(Math.sin(b)) * w * .7, z * k + Math.sin(b) * w]; }), 3, true); }      // the forested slope round its foot
        for (let c = 0; c < 22; c++) { const a = r() * TAU, d = 4 + r() * 30, x = Math.cos(a) * d, z = Math.sin(a) * d, w = 2 + r() * 2.5;
            M.line(Array.from({ length: 7 }, (_, i) => { const b = i / 7 * TAU; return [x + Math.cos(b) * w, 48.3 + Math.abs(Math.sin(b)) * w * .7, z + Math.sin(b) * w]; }), 3, true); M.line([[x, 48.1, z], [x, 48.3 + w * .3, z]], 3); } });      // the forest on top

    // A living root bridge: the aerial roots of two great fig trees trained across a stream until they grew into one, a sagging deck of twisted roots laid with flat stones, root handrails, roots knotted between them, and roots spreading up into the trees at each end.
    const rootSpan = (M, L) => { const r = stream(7900 + L), H = L / 2, D = L * .055, sag = x => -(1 - (x / H) ** 2) * D, n = Math.round(L / 1.8);
        for (let k = 0; k < 6; k++) { const z0 = -.75 + k * .3, ph = r() * TAU, rad = .1 + r() * .08; tube(M, Array.from({ length: n + 1 }, (_, i) => { const x = -H - .6 + i / n * (L + 1.2); return [x, sag(x) + Math.sin(x * 1.1 + ph) * .06, z0 + Math.sin(x * .9 + ph) * .1, rad]; }), 0, 4, { hoops: false }); }      // the deck of roots
        for (let x = -H + 1.6; x < H - 1.4; x += 1.4 + (r() - .5) * .3) { const y = sag(x) + .14; M.faces([[x - .5, y, -.6], [x + .5, y, -.6], [x + .5, y, .6], [x - .5, y, .6]], [0, 1, 2, 0, 2, 3]); M.line([[x - .5, y, -.6], [x + .5, y, -.6], [x + .5, y, .6], [x - .5, y, .6]], 3, true); }      // flat mossy stones laid on it
        for (const sz of [-1, 1]) { for (let k = 0; k < 2; k++) { const ph = r() * TAU; tube(M, Array.from({ length: n + 1 }, (_, i) => { const x = -H - .6 + i / n * (L + 1.2); return [x, sag(x) * .85 + 1.25 + k * .18 + Math.sin(x * 1.3 + ph) * .05, sz * (.95 + Math.sin(x + ph) * .06), .07]; }), 0, 4, { hoops: false }); }      // the handrails
            for (let x = -H + .8; x < H - .6; x += 1.3 + (r() - .5) * .4) { const d = (r() - .5) * 1.2; M.line([[x, sag(x) + .05, sz * .8], [x + d * .5, sag(x) * .92 + .7, sz * .9], [x + d, sag(x + d) * .85 + 1.3, sz * .97]], 0); } }      // roots knotted between
        for (const ex of [-1, 1]) for (let k = 0; k < 8; k++) { const z = -1 + k * .29, up = k % 2 === 0; M.line([[ex * (H + .4), up ? 1 : .1, z], [ex * (H + 1.2 + r()), up ? 2.5 + r() * 2 : -1 - r(), z * 1.3], [ex * (H + 2.4 + r()), up ? 5 + r() * 3 : -D - 3, z * 1.6]], 0); } };      // spreading up into the trees and down into the banks
    for (const L of [20, 35, 50, 65, 80]) make('rootSpan' + L, M => rootSpan(M, L));
    // A villager walking, a basket on her head steadied with one hand, a red wrap.
    pose('villagerWalk', 16, (M, u) => { const a = Math.sin(u * TAU), b = .03 * Math.abs(Math.cos(u * TAU)), hip = [0, .85 + b, 0], sh = [0, 1.38 + b, 0];
        M.line([hip, sh], 0); M.box(0, 1.42 + b, 0, .2, .22, .2, 0); M.line([[-.16, 1.36 + b, 0], [.16, 1.36 + b, 0]], 0);
        M.line([[-.16, 1.36 + b, 0], [-.22, 1.62 + b, -.02], [-.12, 1.74 + b, 0]], 0); M.line([[.16, 1.36 + b, 0], [.2, 1.1 + b, -.2 * a], [.2, .86 + b, -.3 * a]], 0);      // one hand up at the basket, the other swinging
        M.line(Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * TAU) * .22, 1.66 + b, Math.sin(i / 6 * TAU) * .22]), 4, true); M.line(Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * TAU) * .28, 1.86 + b, Math.sin(i / 6 * TAU) * .28]), 4, true); for (let i = 0; i < 6; i += 2) M.line([[Math.cos(i / 6 * TAU) * .22, 1.66 + b, Math.sin(i / 6 * TAU) * .22], [Math.cos(i / 6 * TAU) * .28, 1.86 + b, Math.sin(i / 6 * TAU) * .28]], 4);      // the basket
        M.line([[-.14, 1.05 + b, 0], [-.2, .5 + b, 0], [.2, .5 + b, 0], [.14, 1.05 + b, 0]], 2, true);      // the red wrap
        for (const q of [-1, 1]) { const st = .28 * a * q; M.line([[q * .07, .6 + b, 0], [q * .08, .3, -st * .5 + .02], [q * .08, 0, -st]], 0); } });

    // Market boats: long flat wooden boats heaped with fruit, bananas, melons and baskets, a vendor in a straw hat sculling at the stern; one kind has a red awning.
    for (let v = 0; v < 3; v++) pose('marketBoat' + v, 12, (M, u) => { const r = stream(8100 + v * 7), sec = (z, w, d, k = 1) => [[-w, .45, z], [-w * .85, .12 * k, z], [0, -d, z], [w * .85, .12 * k, z], [w, .45, z]];
        M.loft([sec(-4.4, .08, .1, .2), sec(-3.4, .7, .38), sec(0, .95, .5), sec(3.2, .75, .4), sec(4.2, .1, .1, .2)], 0, { caps: true, hoops: [2] });
        const ringAt = (x, y, z, rad, ink) => M.line(Array.from({ length: 6 }, (_, i) => [x + Math.cos(i / 6 * TAU) * rad, y, z + Math.sin(i / 6 * TAU) * rad]), ink, true);
        for (let z = -2.8; z < 2; z += 1.15) { const kind = Math.floor(r() * 4), x0 = (r() - .5) * .5;
            if (kind === 0) for (let b = 0; b < 3; b++) { const x = x0 - .35 + b * .35; M.line([[x - .25, .6, z - .1], [x - .1, .78, z], [x + .1, .82, z + .05], [x + .25, .7, z + .1]], 4); M.line([[x - .2, .66, z + .15], [x, .86, z + .2], [x + .22, .78, z + .25]], 4); }      // bananas
            else if (kind === 1) { for (const [dx, dz, dy] of [[-.25, -.2, 0], [.25, -.2, 0], [0, .2, 0], [0, -.05, .22]]) ringAt(x0 + dx, .62 + dy, z + dz, .2, r() < .5 ? 2 : 8); }      // oranges and red fruit, heaped
            else if (kind === 2) { for (const dx of [-.3, .3]) { const c = [x0 + dx, .78, z]; M.loft([[.5, .1], [.68, .3], [.86, .32], [1.02, .2]].map(([y, rad]) => Array.from({ length: 6 }, (_, j) => [c[0] + Math.cos(j / 6 * TAU) * rad * 1.2, y, c[2] + Math.sin(j / 6 * TAU) * rad])), 3, { caps: true, hoops: [1] }); } }      // melons
            else { M.loft([[[x0 - .4, .45, z - .35], [x0 + .4, .45, z - .35], [x0 + .4, .45, z + .35], [x0 - .4, .45, z + .35]], [[x0 - .45, .95, z - .4], [x0 + .45, .95, z - .4], [x0 + .45, .95, z + .4], [x0 - .45, .95, z + .4]]], 10, { caps: [true, false] }); for (const dx of [-.15, .15]) ringAt(x0 + dx, 1.05, z, .14, r() < .5 ? 4 : 2); } }      // a basket with fruit on top
        if (v === 2) { for (const [x, z] of [[-.75, -2.6], [.75, -2.6], [-.75, 1.6], [.75, 1.6]]) M.line([[x, .4, z], [x, 2.1, z]], 10);      // the awning
            M.loft([-2.8, -1.4, 0, 1.4, 1.8].map(z => Array.from({ length: 7 }, (_, i) => { const a = i / 6 * Math.PI; return [-Math.cos(a) * .95, 2.05 + Math.sin(a) * .4, z]; })), 2, { caps: false, hoops: [0, 4] }); }
        const sw = Math.sin(u * TAU), z = 3.15;
        M.loft([[[-.3, .35, z - .2], [.3, .35, z - .2], [.3, .35, z + .2], [-.3, .35, z + .2]], [[-.34, 1.35, z - .2], [.34, 1.35, z - .2], [.34, 1.35, z + .2], [-.34, 1.35, z + .2]]], 5, { caps: true });      // the vendor
        M.loft([[1.4, .1], [1.55, .2], [1.75, .21], [1.92, .12]].map(([y, rad]) => Array.from({ length: 6 }, (_, j) => [Math.cos(j / 6 * TAU) * rad, y, z + Math.sin(j / 6 * TAU) * rad])), 1, { caps: true });
        M.loft([Array.from({ length: 8 }, (_, j) => [Math.cos(j / 8 * TAU) * .62, 1.9, z + Math.sin(j / 8 * TAU) * .62]), Array.from({ length: 8 }, () => [0, 2.3, z])], 4, { caps: [true, false], hoops: true });      // the straw hat
        const hand = [.32 + .15 * sw, 1.05, z + .35], tip = [.55 + .9 * sw, -.5, z + 1.9]; M.line([[.3, 1.25, z], hand], 5); M.line([[-.3, 1.25, z], [.1 + .15 * sw, 1, z + .4]], 5); M.line([[hand[0] - .3, hand[1] + .35, hand[2] - .4], tip], 10); });      // sculling the oar

    // A pterosaur, soaring: a long beak and a swept-back crest, leathery wings from its long fourth finger back to its ankles, beating slowly now and then.
    pose('pterosaur', 16, (M, u) => { const f = Math.sin(u * TAU), ring = (z, rx, ry, y = 0) => Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * TAU) * rx, y + Math.sin(i / 6 * TAU) * ry, z]);
        M.loft([ring(-2.2, .2, .22, .15), ring(-1.2, .42, .4), ring(0, .58, .5), ring(1.3, .4, .36, -.05), ring(2.6, .08, .08, -.1)], 0, { caps: true, hoops: [2] });      // the body
        M.loft([ring(-2.2, .26, .3, .2), ring(-2.9, .3, .36, .3), ring(-6.4, .02, .03, .05)].map((r, i) => i === 2 ? r : r), 0, { caps: true, hoops: [1] });      // the head and the long beak
        M.faces([[0, .5, -2.8], [0, 1.5, -1.2], [0, .45, -2]], [0, 1, 2]); M.line([[0, .5, -2.8], [0, 1.5, -1.2], [0, .45, -2]], 4, true);      // the crest
        M.line([[-.22, .42, -3.05], [-.3, .45, -2.8]], 4); M.line([[.22, .42, -3.05], [.3, .45, -2.8]], 4);      // its eyes
        for (const sd of [-1, 1]) { const S = [sd * .45, .1, -1], E = [sd * 2.6, .35 + f * .45, -.7], W = [sd * 3.9, .45 + f * .8, -1.2], T = [sd * 7.6, .15 + f * 1.5, .7], A = [sd * 1, -.25, 2.3], H = [sd * .4, -.1, 1.2], mid = [sd * 4.2, f * .7 - .05, 1.6];
            M.faces([S, E, W, T, mid, A, H], [0, 1, 6, 1, 5, 6, 1, 2, 5, 2, 4, 5, 2, 3, 4]); M.line([S, E, W, T], 0); M.line([T, mid, A, H], 2);      // the wing, its bones along the front and the soft edge behind
            M.line([W, [W[0] + sd * .2, W[1] + .1, W[2] - .5]], 0); M.line([H, A, [A[0] + sd * .15, A[1] - .1, A[2] + .7]], 0); } });      // a thumb claw, the legs trailing

    // A raptor, sprinting: body level, stiff tail straight out behind, head low and forward, long legs reaching, a hooked claw raised on each foot, stripes down its back.
    pose('riverRaptor', 12, (M, u) => { const bob = .08 * Math.cos(u * TAU * 2), sw = .12 * Math.sin(u * TAU), ring = (z, rx, ry, y, x = 0) => Array.from({ length: 6 }, (_, i) => [x + Math.cos(i / 6 * TAU) * rx, y + Math.sin(i / 6 * TAU) * ry, z]);
        M.loft([ring(-1.15, .26, .3, 1.85 + bob), ring(-.5, .42, .45, 1.7 + bob), ring(.35, .44, .44, 1.65 + bob), ring(1.2, .3, .3, 1.72 + bob, sw * .3), ring(2.6, .14, .14, 1.8 + bob, sw), ring(4.1, .03, .03, 1.86 + bob, sw * 1.8)], 0, { caps: true, hoops: [2] });      // body and tail
        M.loft([ring(-1.05, .2, .24, 1.9 + bob), ring(-1.65, .17, .2, 2.28 + bob), ring(-1.9, .26, .32, 2.42 + bob), ring(-2.45, .2, .26, 2.36 + bob), ring(-2.95, .1, .14, 2.28 + bob)], 0, { caps: true, hoops: [2] });      // the neck and head
        M.line([[-2.98, 2.24 + bob, -.08], [-2.4, 2.22 + bob, -.2], [-2, 2.3 + bob, -.24]], 1); M.line([[-2.98, 2.24 + bob, .08], [-2.4, 2.22 + bob, .2], [-2, 2.3 + bob, .24]], 1);      // the jaw line, teeth showing
        for (const sd of [-1, 1]) M.line([[sd * .25, 2.56 + bob, -2.05], [sd * .26, 2.54 + bob, -2.22]], 4);      // eyes
        for (let i = 0; i < 4; i++) { const z = -.6 + i * .55; M.line([[-.3, 1.95 + bob, z], [0, 2.12 + bob, z + .1], [.3, 1.95 + bob, z]], 4); }      // stripes over the back
        for (const sd of [-1, 1]) { M.line([[sd * .3, 1.55 + bob, -.7], [sd * .4, 1.25 + bob, -1], [sd * .34, 1.35 + bob, -1.3]], 0); M.line([[sd * .34, 1.35 + bob, -1.3], [sd * .3, 1.2 + bob, -1.4]], 1);      // the little arms and claws
            const ph = (u + (sd > 0 ? .5 : 0)) % 1, st = ph < .5, q = st ? ph / .5 : (ph - .5) / .5, fz = st ? mix(-1.2, 1.6, q) : mix(1.6, -1.2, q * q * (3 - 2 * q)), fy = st ? 0 : Math.sin(q * Math.PI) * .7;
            const H = [sd * .32, 1.55 + bob, .3], F = [sd * .3, fy, fz], A = [sd * .3, fy + .45, fz + .32], K = [sd * .36, (H[1] + A[1]) / 2 + .05, Math.min(H[2], A[2]) - .55];
            M.loft([ring(H[2] - .05, .3, .32, H[1], H[0]), ring(K[2], .17, .18, K[1], K[0])], 0, { caps: [false, true], hoops: [0] }); M.line([K, A, F], 0); M.line([F, [F[0], F[1], F[2] - .42]], 0); } });      // the legs

    // A jungle elephant walking: a round body and domed head, big ears swaying, short ivory tusks, legs like pillars stepping one after another, the tail swinging. 'Link' holds its trunk out level to take the tail of the one in front.
    for (const mode of ['walk', 'link', 'stand']) { const link = mode === 'link', stand = mode === 'stand', name = { walk: 'jungleElephant', link: 'jungleElephantLink', stand: 'jungleElephantStand' }[mode];      // stand: legs planted, the trunk lifting up over the head and down again as u goes 0 to 1
        pose(name, 16, (M, u) => { const bob = .05 * Math.cos(u * TAU * 2), ring = (z, rx, ry, y, x = 0) => Array.from({ length: 8 }, (_, i) => [x + Math.cos(i / 8 * TAU) * rx, y + Math.sin(i / 8 * TAU) * ry, z]);
            M.loft([ring(-1.35, .7, .8, 2 + bob), ring(-.9, .95, 1.05, 2.02 + bob), ring(0, 1, 1.05, 1.98 + bob), ring(.9, .98, 1, 1.98 + bob), ring(1.45, .8, .85, 1.98 + bob), ring(1.75, .42, .48, 2.04 + bob)], 0, { caps: true, hoops: [1, 3] });      // the body
            M.loft([ring(-1.2, .55, .62, 2.3 + bob), ring(-1.65, .62, .72, 2.36 + bob), ring(-2.02, .46, .56, 2.2 + bob), ring(-2.2, .3, .34, 2.02 + bob)], 0, { caps: true, hoops: [1] });      // the head
            const sw = .12 * Math.sin(u * TAU), L = Math.sin(u * Math.PI), T = stand ? [[0, 1.98, -2.2, .27], [0, mix(1.45, 2.65, L), mix(-2.42, -2.6, L), .22], [0, mix(.9, 3.3, L), mix(-2.5, -2.45, L), .16], [0, mix(.45, 3.8, L), mix(-2.42, -2.12, L), .11], [0, mix(.3, 4.02, L), mix(-2.28, -1.85, L), .08]] : link ? [[0, 1.98 + bob, -2.2, .27], [0, 1.85 + bob, -2.55, .22], [0, 1.85 + bob, -2.95, .16], [0, 1.95 + bob, -3.3, .11], [0, 1.82 + bob, -3.42, .08]]
                : [[0, 1.98 + bob, -2.2, .27], [sw * .3, 1.45 + bob, -2.42, .22], [sw * .7, .9, -2.5, .16], [sw, .45, -2.42, .11], [sw * 1.1, .3, -2.28, .08]];
            tube(M, T, 0, 6, { hoops: false });      // the trunk
            for (const sd of [-1, 1]) { const f = .06 * Math.sin(u * TAU + (sd > 0 ? 1 : 0)), E = [[sd * .55, 2.8 + bob, -1.62], [sd * (1.25 + f), 2.75 + bob, -1.3 + f], [sd * (1.42 + f), 2.05 + bob, -1.18 + f * 2], [sd * (1.05 + f), 1.42 + bob, -1.3 + f * 2], [sd * .6, 1.65 + bob, -1.62]];
                M.faces(E, [0, 1, 2, 0, 2, 3, 0, 3, 4]); M.line(E, 0, true); M.line([[sd * .62, 2.6 + bob, -1.6], [sd * 1.15, 2.4 + bob, -1.36 + f], [sd * 1.08, 1.75 + bob, -1.38 + f * 2]], 0);      // the ears
                M.line([[sd * .26, 1.78 + bob, -2.05], [sd * .32, 1.42 + bob, -2.42], [sd * .22, 1.36 + bob, -2.72]], 1);      // a tusk
                M.line([[sd * .44, 2.48 + bob, -1.98], [sd * .46, 2.42 + bob, -2.08]], 1); }      // an eye
            const ts = .18 * Math.sin(u * TAU * 2 + .5); M.line([[0, 2.32 + bob, 1.72], [ts * .5, 1.85 + bob, 1.86], [ts, 1.38 + bob, 1.92]], 0); M.line([[ts - .08, 1.3 + bob, 1.92], [ts, 1.22 + bob, 1.94], [ts + .08, 1.3 + bob, 1.92]], 0);      // the tail and its tuft
            for (const [x, z, off, front] of [[-.55, 1.05, 0, false], [-.55, -.85, .25, true], [.55, 1.05, .5, false], [.55, -.85, .75, true]]) { const ph = stand ? .375 : (u + off) % 1, st = ph < .75, q = st ? ph / .75 : (ph - .75) / .25,
                    fz = z + (st ? mix(-.45, .45, q) : mix(.45, -.45, q * q * (3 - 2 * q))), fy = st ? 0 : Math.sin(q * Math.PI) * .32, kn = st ? 0 : Math.sin(q * Math.PI) * (front ? -.22 : .22);
                tube(M, [[x, 1.55 + bob, z, .44], [x, (1.55 + fy) / 2 + .1, (z + fz) / 2 + kn, .38], [x, fy + .14, fz, .4], [x, fy, fz, .46]], 0, 5, { hoops: [2] }); } });      // the legs, one after another
        MODELS[name].stride = 1.2; }

    // A free-standing natural arch of mossy rock, its legs going down into the ground at either side, vines hanging from its underside. One for each span.
    for (const S of [40, 50, 60, 70, 80]) make('jungleArch' + S, M => { let seed = S * 4271; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5, U = S * .55, D = 12, n = 20, rings = [];
        for (let i = 0; i <= n; i++) { const th = -.2 + (Math.PI + .4) * i / n + (i % n ? rnd() * .07 : 0), cx = S / 2 * Math.cos(th), cy = U * Math.sin(th), nl = Math.hypot(Math.cos(th) * U, Math.sin(th) * S / 2), nx = Math.cos(th) * U / nl, ny = Math.sin(th) * S / 2 / nl, r = 4.5 + 3 * (1 - Math.max(0, Math.sin(th))) + rnd() * 2.6, d = D / 2 * (1 + (1 - Math.max(0, Math.sin(th))) * .4);
            rings.push(Array.from({ length: 8 }, (_, k) => { const ph = k / 8 * Math.PI * 2, a = Math.cos(ph) * r + rnd() * 2, b = Math.sin(ph) * d + rnd() * 2; return [cx + nx * a + rnd() * 1.6, cy + ny * a + rnd() * .8, b]; })); }
        M.loft(rings, 0, { caps: true, hoops: Array.from({ length: n - 1 }, (_, i) => i + 1) });
        for (let k = 0; k < 14; k++) { const th = .35 + (Math.PI - .7) * (k + .5) / 14 + rnd() * .1, cx = S / 2 * Math.cos(th), cy = U * Math.sin(th) - 4.5 - 3 * (1 - Math.sin(th)), z = rnd() * D * .8, l = 3 + Math.abs(rnd()) * 12;      // vines hanging from the underside
            M.line([[cx, cy, z], [cx + rnd() * .8, cy - l * .5, z + rnd() * .6], [cx + rnd(), cy - l, z + rnd()]], 3); } });

    // A howdah for a festival elephant, set on its back at y 0: a gold-railed seat under a peaked canopy on four posts, a cloth draped down both flanks fringed in gold, and the mahout sitting on the neck.
    make('howdah', M => {
        for (const sd of [-1, 1]) { const C = [[sd * .78, .02, -1], [sd * .78, .02, 1.15], [sd * 1.22, -1.3, 1.3], [sd * 1.22, -1.3, -1.15]]; M.faces(C, [0, 1, 2, 0, 2, 3]); M.line(C, 0, true);
            M.line(Array.from({ length: 11 }, (_, i) => [sd * 1.23, -1.3 - (i % 2) * .22, -1.15 + i / 10 * 2.45]), 4); M.line([[sd * 1.0, -.62, -1.08], [sd * 1.0, -.62, 1.22]], 4); }      // the cloth on each flank, a gold band and fringe
        const B = [[-.72, 0, -.55], [.72, 0, -.55], [.72, 0, .85], [-.72, 0, .85]], T = B.map(([x, y, z]) => [x, .55, z]); M.faces([...B, ...T], [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]); M.line(T, 4, true); M.line(B, 4, true);      // the seat box, gold-railed
        const R = B.map(([x, y, z]) => [x, 1.7, z]); for (let i = 0; i < 4; i++) M.line([T[i], R[i]], 4); const peak = [0, 2.35, .15]; M.faces([...R, peak], [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4]); M.line(R, 0, true); for (const c of R) M.line([c, peak], 0); M.line([peak, [0, 2.75, .15]], 4);      // the canopy and its finial
        M.line(Array.from({ length: 7 }, (_, i) => { const a = i / 6 * TAU; return [Math.cos(a) * .17, .95 + Math.sin(a) * .17, .15]; }), 1);      // a passenger's head under the canopy
        M.line([[0, .05, -1.35], [0, .6, -1.4]], 1); M.line(Array.from({ length: 7 }, (_, i) => { const a = i / 6 * TAU; return [Math.cos(a) * .15, .78 + Math.sin(a) * .15, -1.42]; }), 1); M.line([[-.32, -.25, -1.3], [0, .05, -1.35], [.32, -.25, -1.3]], 1); });      // the mahout on the neck

    // A piranha mid-leap: a deep, flat-sided silver body with a red belly, an underbite of white teeth and a forked tail. u runs through the leap, nose up rising, nose down falling.
    pose('piranha', 8, (M, u) => { const a = .75 - 1.5 * u, ca = Math.cos(a), sa = Math.sin(a), R = ([x, y, z]) => [x, y * ca - z * sa, y * sa + z * ca];
        const rings = [[-.55, .05, .02], [-.42, .2, .02], [-.2, .3, .01], [.05, .3, 0], [.28, .2, .02], [.42, .07, .02]].map(([z, r, dy]) => Array.from({ length: 6 }, (_, i) => R([Math.cos(i / 6 * TAU) * r * .42, Math.sin(i / 6 * TAU) * r + dy, z])));
        M.loft(rings, 0, { hoops: [2, 3] });
        const tail = [[0, 0, .4], [0, .26, .66], [0, .05, .56], [0, -.26, .66]].map(R); M.faces(tail, [0, 1, 2, 0, 2, 3]); M.line(tail, 0, true);
        const fin = [[0, .28, -.05], [0, .42, .12], [0, .22, .22]].map(R); M.faces(fin, [0, 1, 2]); M.line(fin, 0, true);
        M.line([[-.07, -.16, -.38], [-.09, -.22, -.2], [-.09, -.24, .05], [-.07, -.18, .26]].map(R), 2); M.line([[.07, -.16, -.38], [.09, -.22, -.2], [.09, -.24, .05], [.07, -.18, .26]].map(R), 2);      // the red belly
        M.line([[-.07, -.04, -.57], [-.05, .01, -.53], [-.03, -.04, -.55], [0, .01, -.52], [.03, -.04, -.55], [.05, .01, -.53], [.07, -.04, -.57]].map(R), 1);      // the teeth
        for (const x of [-.11, .11]) M.line([[x, .1, -.38], [x, .14, -.34], [x, .1, -.3], [x, .06, -.34], [x, .1, -.38]].map(R), 4); });      // eyes

    // A paper sky lantern: a tall tapering paper shade open at the bottom, a small flame burning inside.
    make('skyLantern', M => { const sq = (y, w) => [[-w, y, -w], [w, y, -w], [w, y, w], [-w, y, w]], B = sq(0, .42), T = sq(1.15, .55);
        M.faces([...B, ...T], [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7, 4, 5, 6, 4, 6, 7]); M.line(B, 0, true); M.line(T, 0, true); for (let i = 0; i < 4; i++) M.line([B[i], T[i]], 0);
        M.line([[-.42, 0, 0], [.42, 0, 0]], 0); M.line([[0, .05, 0], [0, .35, 0]], 4); M.line([[-.08, .12, 0], [0, .35, 0], [.08, .12, 0]], 4); });

    // A jungle railway: a red steel truss carrying the line high across the way, and timber trestle bents of every height striding away across the valley on either side, each with its own stretch of deck, ties and rails.
    make('trussSpan', M => { M.box(0, -1.5, 0, 44, .7, 5, 10); for (const z of [-.75, .75]) M.line([[-22, .05, z], [22, .05, z]], 1);      // the deck, ties and rails
        for (const z of [-2.5, 2.5]) { const top = x => [x, 5.6, z]; M.box(0, -1.6, z, 44, .9, .45, 2); M.line([[-22, -.7, z], top(-17.6), top(17.6), [22, -.7, z]], 2);      // chords and end posts
            for (let i = -3; i <= 3; i++) { const x = i * 4.4 * 1.333; M.line([[x, -.7, z], top(x)], 2); if (i < 3) M.line([[x, -.7, z], top(x + 5.87)], 2); if (i > -3) M.line([[x, -.7, z], top(x - 5.87)], 2); } }      // verticals and diagonals
        for (let i = -3; i < 3; i++) { const a = i * 5.87, b = a + 5.87; M.line([[a, 5.6, -2.5], [b, 5.6, 2.5]], 2); M.line([[a, 5.6, 2.5], [b, 5.6, -2.5]], 2); } M.line([[-17.6, 5.6, -2.5], [-17.6, 5.6, 2.5]], 2); M.line([[17.6, 5.6, -2.5], [17.6, 5.6, 2.5]], 2); });      // bracing across the top
    for (let H = 6; H <= 54; H += 6) make('trestle' + H, M => { M.box(0, -1.5, 0, 12.2, .7, 5, 10); for (const z of [-.75, .75]) M.line([[-6.1, .05, z], [6.1, .05, z]], 1); for (const z of [-2.5, 2.5]) M.line([[-6.1, -.5, z], [6.1, -.5, z]], 10);      // its stretch of deck, ties, rails and guard timbers
        const foot = -1.5 - H, sp = z => z * (1 + H * .045); M.box(0, -2.2, 0, .8, .7, 6, 10); M.box(0, foot, 0, .8, .7, sp(6.4), 10);      // cap and sill
        for (const z of [-2.6, -.9, .9, 2.6]) tube(M, [[0, -2, z, .3], [0, foot + .4, sp(z), .34]], 10, 4);      // the posts, splayed
        const at = (y, z) => { const t = (-2 - y) / (-2 - foot); return [0, y, mix(z, sp(z), t)]; }; for (let y = -2 - 6; y > foot + 1; y -= 6) M.line([at(y, -2.6), at(y, 2.6)], 10);      // girts
        for (let y = -2; y > foot + 1; y -= 6) { const y2 = Math.max(foot + .5, y - 6); M.line([at(y, -2.6), at(y2, 2.6)], 10); M.line([at(y, 2.6), at(y2, -2.6)], 10); } });      // and cross-bracing

})();
