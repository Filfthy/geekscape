'use strict';
// The great wanderers, who turn up in any land: a giant ape, a great lizard, a lord of the deep who walks on land, and a pixel creature high in the sky.
(() => {
    const TAU = Math.PI * 2, { pose, tube } = BUILD, mix = (a, b, t) => a + (b - a) * t, wave = (u, k = 1, p = 0) => Math.sin((u * k + p) * TAU), STAND = .6;
    // A leg that walks: the foot stands for 60% of the step, moving back under the body, then lifts and swings forward.
    function foot(u, at, R, lift) { const w = (u + at) % 1, stand = w < STAND, q = stand ? w / STAND : (w - STAND) / (1 - STAND), e = q * q * (3 - 2 * q); return stand ? [0, -R + q * 2 * R] : [Math.sin(q * Math.PI) * lift, R - e * 2 * R]; }
    // The knee between hip and foot, bent forward.
    function knee(hip, ft, a, b) { const dy = ft[1] - hip[1], dz = ft[2] - hip[2], d = Math.min(Math.hypot(dy, dz), (a + b) * .995), k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k)), l = Math.hypot(dy, dz) || 1, ny = dy / l, nz = dz / l; return [(hip[0] + ft[0]) / 2, hip[1] + ny * k - nz * h, hip[2] + nz * k + ny * h]; }
    // A leg bone: its rings always lie square to the side (x), so they cannot flip or twist as the leg swings through upright
    function limb(M, a, b, ra, rb, hoops) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1, t = d.map(v => v / L), side = [1, 0, 0], f = [side[1] * t[2] - side[2] * t[1], side[2] * t[0] - side[0] * t[2], side[0] * t[1] - side[1] * t[0]], fl = Math.hypot(...f) || 1, F = f.map(v => v / fl), S = [t[1] * F[2] - t[2] * F[1], t[2] * F[0] - t[0] * F[2], t[0] * F[1] - t[1] * F[0]];
        const ring = (c, r) => Array.from({ length: 8 }, (_, i) => { const q = i / 8 * TAU, cs = Math.cos(q) * r, sn = Math.sin(q) * r; return [c[0] + S[0] * cs + F[0] * sn, c[1] + S[1] * cs + F[1] * sn, c[2] + S[2] * cs + F[2] * sn]; });
        M.loft([ring(a, ra), ring(b, rb)], 0, { hoops, posts: 2 }); }
    function legs(M, u, o) {
        for (const s of [-1, 1]) { const [y, z] = foot(u, s > 0 ? .5 : 0, o.R, o.lift), hip = [s * o.wide, o.hip, o.z], ft = [s * o.wide * (o.spread || 1.1), y + o.heel, o.z + z], kn = knee(hip, ft, o.a, o.b);
            limb(M, [hip[0], hip[1] + o.r * .3, hip[2]], kn, o.r, o.r * .8, [1]); limb(M, kn, ft, o.r * .8, o.r * .55, [1]);
            if (o.haunch !== 0) { const R = o.r * (o.haunch || 1.12), c = [s * o.wide * .72, hip[1] + o.r * .1, hip[2]]; M.loft(Array.from({ length: 7 }, (_, k) => { const fk = -Math.PI / 2 + (k + .5) / 7 * Math.PI, rr = Math.cos(fk) * R; return Array.from({ length: 10 }, (_, i) => { const q = i / 10 * TAU; return [c[0] + Math.cos(q) * rr, c[1] + Math.sin(fk) * R * .85, c[2] + Math.sin(q) * rr * 1.15]; }); }), 0, { hoops: false, posts: false }); M.line(Array.from({ length: 12 }, (_, i) => { const q = i / 12 * TAU; return [c[0] + s * R * .25, c[1] + Math.sin(q) * R * .85, c[2] + Math.cos(q) * R * 1.12]; }), 0, true); M.line(Array.from({ length: 7 }, (_, i) => { const q = -Math.PI / 2 + i / 6 * Math.PI; return [c[0] + s * Math.cos(q) * R * .98, c[1] + Math.sin(q) * R * .84, c[2]]; }), 0); }
            for (const g of [-.45, 0, .45]) M.line([[ft[0], ft[1] - o.heel * .6, ft[2]], [ft[0] + Math.sin(g) * o.toes, y + .05, ft[2] - Math.cos(g) * o.toes]], 1); }
    }
    // Points along a path, by how far along it, straight between its points.
    const along = (pts, t) => { const n = pts.length - 1, v = Math.min(.9999, Math.max(0, t)) * n, i = Math.floor(v), f = v - i; return pts[i].map((q, k) => mix(q, pts[i + 1][k], f)); };

    // ---------- The great lizard ----------
    function lizard(M, u) {
        const bob = .15 * wave(u, 2), sway = wave(u);
        legs(M, u, { wide: 1.15, hip: 5.1 + bob, z: .9, R: 1.6, lift: 1, heel: .5, a: 2.9, b: 2.6, r: 1.3, toes: 1.1, haunch: 0, spread: 1.35 });
        const tail = [[0, 5.1 + bob, 1.3, 1.6], [.4 * wave(u, 1, -.15), 4.4 + bob * .5, 3.4, 1.05], [.9 * wave(u, 1, -.3), 3.2, 5.6, .75], [1.4 * wave(u, 1, -.45), 1.8, 7.8, .45], [1.8 * wave(u, 1, -.6), .8, 9.9, .2], [2 * wave(u, 1, -.7), .5, 11.3, .05]];
        const body = [[0, 4.6 + bob, 1.5, 1.45], [0, 5.3 + bob, 1.1, 1.95], [0, 6.3 + bob, .3, 1.8], [0, 7.7 + bob, -.6, 1.55], [0, 8.7 + bob, -1, 1.05]];
        const hx = .15 * sway, head = [[0, 8.6 + bob, -1, .95], [hx * .6, 9.35 + bob, -1.5, .9], [hx, 9.8 + bob, -2.2, .8], [hx, 9.85 + bob, -3, .62], [hx, 9.7 + bob, -3.75, .46], [hx, 9.55 + bob, -4.35, .26]];
        tube(M, tail, 0, 8, { posts: 2 }); tube(M, body, 0, 9, { posts: 3 }); tube(M, head, 0, 8, { posts: 2 });
        // The jaws, gaping and roaring: the lower jaw swings open from its hinge, both rows of teeth jagged and white, and the eyes glow under a heavy brow.
        { const g = .5 + .2 * wave(u, 1, .3), H = [hx, 9.05 + bob, -1.75], d = [0, -Math.sin(g), -Math.cos(g)], n = [0, Math.cos(g), -Math.sin(g)], JL = 2.6, J = t => H.map((q, k) => q + d[k] * t * JL);
          tube(M, [[...J(0), .55], [...J(.5), .45], [...J(1), .2]], 0, 7, { posts: 2 });
          for (const s of [-1, 1]) { const up = [], lo = []; for (let k = 0; k <= 9; k++) { const t = .12 + .85 * k / 9, [x, y, z, w] = along(head.slice(2), t), tip = k % 2 ? .32 : 0; up.push([x + s * w * .62, y - w * .78 - tip, z]);
              const tj = .1 + .85 * k / 9, q = J(tj), wj = .5 - .3 * tj, tl = k % 2 ? 0 : .28; lo.push([q[0] + s * wj * .62 + n[0] * wj * .7, q[1] + n[1] * (wj * .7 + tl), q[2] + n[2] * (wj * .7 + tl)]); }
            M.line(up, 1); M.line(lo, 1);
            M.line([[hx + s * .4, 10.35 + bob, -1.95], [hx + s * .72, 10.25 + bob, -2.5], [hx + s * .5, 10.05 + bob, -3]], 0);      // the brow
            M.line([[hx + s * .6, 10.02 + bob, -2.45], [hx + s * .66, 9.88 + bob, -2.65], [hx + s * .6, 10.02 + bob, -2.85], [hx + s * .54, 10.16 + bob, -2.65]], 4, true);      // an eye
            M.line([[hx + s * .14, 9.78 + bob, -4.5], [hx + s * .2, 9.7 + bob, -4.42]], 0); } }      // a nostril
        // Three rows of jagged spines from the tail's tip up to the head.
        const spine = [...tail.slice().reverse(), ...body.slice(1), head[1]]; for (let i = 0; i < 26; i++) { const t = (i + .5) / 26, [x, y, z, w] = along(spine, t), h = w * (1.1 + .5 * Math.sin(t * Math.PI)), lean = .35;
            M.line([[x, y + w * .85, z + w * .5], [x, y + w * .85 + h, z + h * lean], [x, y + w * .85, z - w * .5]], 5);
            if (i % 2 === 0 && w > .5) for (const s of [-1, 1]) M.line([[x + s * w * .45, y + w * .7, z + w * .35], [x + s * w * .62, y + w * .7 + h * .6, z + h * .5 * lean], [x + s * w * .45, y + w * .7, z - w * .35]], 5); }
        for (const s of [-1, 1]) { const sh = [s * 1.35, 8 + bob, -1], el = [s * 1.75, 6.9 + bob, -1.85], ha = [s * 1.45, 6.6 + bob + .15 * wave(u, 1, s * .25), -2.85];
            tube(M, [[...sh, .42], [...el, .34]], 0, 6, { hoops: [0, 1], posts: 2 }); tube(M, [[...el, .34], [...ha, .26]], 0, 6, { hoops: [1], posts: 2 }); for (const g of [-.3, 0, .3]) M.line([ha, [ha[0] + g * .5, ha[1] - .45, ha[2] - .45]], 1); }
    }
    pose('megaLizard', 24, lizard); MODELS.megaLizard.stride = 2 * 1.6 / STAND;
    // The devil: a huge red fiend striding on long legs, bat wings half-spread and slowly beating, horns curling back, a spade-tipped tail lashing and a trident in his right hand.
    function devil(M, u) {
        const bob = .18 * wave(u, 2), sw = wave(u), flap = .5 + .5 * wave(u, 1, .2);
        legs(M, u, { wide: 1.15, hip: 6.4 + bob, z: 0, R: 1.4, lift: 1.1, heel: .6, a: 3.2, b: 3.1, r: .95, toes: .9 });
        tube(M, [[0, 6.3 + bob, .1, 1.25], [0, 8 + bob, 0, 1.45], [0, 9.9 + bob, -.15, 1.9], [0, 11.1 + bob, -.1, 1.65], [0, 11.9 + bob, 0, .7]], 0, 9, { posts: 3 });
        const head = [[0, 12 + bob, -.1, .85], [0, 12.8 + bob, -.3, 1], [0, 13.6 + bob, -.45, .8], [0, 14.2 + bob, -.5, .45]]; tube(M, head, 0, 8, { posts: 2 });
        M.line([[0, 12.15 + bob, -.85], [0, 11.4 + bob, -.75]], 0);
        for (const s of [-1, 1]) { tube(M, [[s * .55, 13.7 + bob, -.35, .32], [s * 1.25, 14.5 + bob, -.15, .24], [s * 1.6, 15.6 + bob, .3, .15], [s * 1.25, 16.4 + bob, .7, .04]], 0, 6, { posts: 2 });
            M.line([[s * .2, 13.25 + bob, -1.18], [s * .62, 13.42 + bob, -1.05], [s * .5, 13.15 + bob, -1.1]], 4, true);
            M.line([[s * .12, 12.55 + bob, -1.2], [s * .45, 12.65 + bob, -1.05], [s * .62, 12.95 + bob, -.85]], 1); M.line([[s * .32, 12.62 + bob, -1.13], [s * .3, 12.35 + bob, -1.1], [s * .26, 12.6 + bob, -1.12]], 1);
            const sh = [s * 2.05, 11 + bob, -.1], el = [s * 2.6, 9.1 + bob, -.6 - s * sw * .5], ha = [s * 2.35, 7.7 + bob, -1.5 - s * sw * .6];
            tube(M, [[...sh, .55], [...el, .42]], 0, 6, { hoops: [0, 1], posts: 2 }); tube(M, [[...el, .42], [...ha, .32]], 0, 6, { hoops: [1], posts: 2 }); for (const g of [-.35, 0, .35]) M.line([ha, [ha[0] + g * .6, ha[1] - .7, ha[2] - .4]], 1);
            if (s > 0) { M.line([[ha[0], ha[1] - 4.5, ha[2]], [ha[0], ha[1] + 7.5, ha[2]]], 1); const t = [ha[0], ha[1] + 7.5, ha[2]]; M.line([[t[0] - .9, t[1] + 1.6, t[2]], [t[0] - .9, t[1], t[2]], [t[0] + .9, t[1], t[2]], [t[0] + .9, t[1] + 1.6, t[2]]], 1); M.line([t, [t[0], t[1] + 2, t[2]]], 1); }
            const lift = (flap - .5) * 1.6, R = [s * 1, 10.8 + bob, .9], W = [s * 4.4, 13.4 + bob + lift * .6, 2.1], T = [[s * 8.2, 12.2 + bob + lift, 2.8], [s * 7.4, 9.6 + bob + lift * .8, 3.1], [s * 5.4, 8 + bob + lift * .5, 2.7]], B = [s * 1.3, 8.6 + bob, 1.1];
            M.line([R, W], 0); for (const q of T) M.line([W, q], 0); M.line([W, T[0], [s * 7.2, 11 + bob + lift * .9, 2.9], T[1], [s * 6, 9 + bob + lift * .65, 2.9], T[2], [s * 3.4, 8.7 + bob + lift * .3, 2], B], 0);
            M.faces([R, W, T[0], [s * 7.2, 11 + bob + lift * .9, 2.9], T[1], [s * 6, 9 + bob + lift * .65, 2.9], T[2], [s * 3.4, 8.7 + bob + lift * .3, 2], B], [0, 1, 8, 1, 2, 3, 1, 3, 4, 1, 4, 5, 1, 5, 6, 1, 6, 7, 1, 7, 8]); }
        const tl = [[0, 6.4 + bob, .9, .45], [.5 * wave(u, 1, -.15), 5.4, 2.6, .35], [1.2 * wave(u, 1, -.3), 3.9, 4.1, .25], [1.8 * wave(u, 1, -.45), 2.9, 5.8, .15], [2.2 * wave(u, 1, -.6), 3.2, 7.2, .08]];
        tube(M, tl, 0, 6, { posts: 2 }); const e = tl[tl.length - 1]; M.faces([[e[0], e[1] + .9, e[2] + .4], [e[0] - .7, e[1], e[2] + .9], [e[0], e[1] - .3, e[2] + 2], [e[0] + .7, e[1], e[2] + .9]], [0, 1, 2, 0, 2, 3]); M.line([[e[0], e[1] + .9, e[2] + .4], [e[0] - .7, e[1], e[2] + .9], [e[0], e[1] - .3, e[2] + 2], [e[0] + .7, e[1], e[2] + .9]], 0, true);
    }
    pose('devil', 24, devil); MODELS.devil.stride = 2 * 1.4 / STAND;
    // The crystal golem: a hulk of faceted blocks on heavy angular legs, crystal points bursting from its shoulders and back, a gem for a head with glowing eye slits,
    // cracks of light across its chest, and great shard fists swinging as it lumbers.
    function golem(M, u) {
        const bob = .22 * Math.abs(wave(u)), sw = wave(u);
        const blk = (pts, ink = 0, n = 4, rot = Math.PI / 4) => tube(M, pts, ink, n, { posts: 1, rot });
        const gem = (c, r, ink = 0) => { const mid = Array.from({ length: 6 }, (_, i) => { const q = i / 6 * TAU; return [c[0] + Math.cos(q) * r, c[1], c[2] + Math.sin(q) * r]; }); M.loft([mid.map(() => [c[0], c[1] - r * .95, c[2]]), mid, mid.map(() => [c[0], c[1] + r * .95, c[2]])], ink, { caps: [false, false], hoops: true, posts: true }); };
        const shard = (b, t, r, ink, n = 4) => { const d = [t[0] - b[0], t[1] - b[1], t[2] - b[2]], L = Math.hypot(...d) || 1, a = Math.abs(d[1] / L) < .9 ? [0, 1, 0] : [1, 0, 0], x = [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]], xl = Math.hypot(...x), X = x.map(v => v / xl), Y = [d[1] * X[2] - d[2] * X[1], d[2] * X[0] - d[0] * X[2], d[0] * X[1] - d[1] * X[0]].map(v => v / L);
            const ring = Array.from({ length: n }, (_, i) => { const q = i / n * TAU + .3; return [0, 1, 2].map(k => b[k] + (X[k] * Math.cos(q) + Y[k] * Math.sin(q)) * r); }); M.loft([ring, ring.map(() => t)], ink, { caps: [true, false], hoops: true, posts: true }); };
        for (const sd of [-1, 1]) { const [y, z] = foot(u, sd > 0 ? .5 : 0, 1.3, 1), hip = [sd * 1.7, 6 + bob, 0], ft = [sd * 1.9, y + .7, z], kn = knee(hip, ft, 3.1, 3);
            blk([[hip[0] * .8, hip[1] + .6, hip[2], 1.35], [...kn, 1.05]]); blk([[...kn, 1.1], [kn[0], (kn[1] + ft[1]) / 2, (kn[2] + ft[2]) / 2, 1.15], [ft[0], ft[1] + .2, ft[2], .95]]); gem(hip, 1.65); gem(kn, 1.45); gem([ft[0], ft[1] + .35, ft[2]], 1.15); shard([kn[0], kn[1], kn[2] - .6], [kn[0], kn[1] + .3, kn[2] - 2], .5, 6);
            M.loft([[[ft[0] - .9, y, ft[2] + .9], [ft[0] + .9, y, ft[2] + .9], [ft[0] + .9, y, ft[2] - 1.1], [ft[0] - .9, y, ft[2] - 1.1]], [[ft[0] - .6, y + .9, ft[2] + .5], [ft[0] + .6, y + .9, ft[2] + .5], [ft[0] + .5, y + .5, ft[2] - 2], [ft[0] - .5, y + .5, ft[2] - 2]]], 0, { caps: [true, true], hoops: true, posts: true }); }
        blk([[0, 5.3 + bob, 0, 1.9], [0, 6.6 + bob, 0, 2.3]], 0, 6, 0);
        tube(M, [[0, 6.6 + bob, 0, 2.2], [0, 9 + bob, -.2, 3.3], [0, 11.4 + bob, -.1, 4.1], [0, 12.6 + bob, .1, 2.7]], 0, 6, { posts: 1, rot: 0 });
        M.line([[-1.6, 11.2 + bob, -3.4], [-.6, 10.1 + bob, -3.2], [-1.1, 9.1 + bob, -2.8], [-.1, 8 + bob, -2.4]], 5); M.line([[1.9, 10.9 + bob, -3.3], [1, 9.8 + bob, -3.1], [1.5, 8.9 + bob, -2.8]], 5); M.line([[-.6, 10.1 + bob, -3.2], [.6, 9.6 + bob, -3.1], [1, 9.8 + bob, -3.1]], 5);
        { const H = [0, 13.6 + bob, -.4]; const gem = [[0, 1.7, 0], [0, -1.1, 0]], mid = Array.from({ length: 6 }, (_, i) => { const q = i / 6 * TAU; return [H[0] + Math.cos(q) * 1.25, H[1] + .2, H[2] + Math.sin(q) * 1.05]; }); M.loft([mid.map(() => [H[0], H[1] - 1.1, H[2]]), mid, mid.map(() => [H[0], H[1] + 1.7, H[2]])], 0, { caps: [false, false], hoops: true, posts: true });
          for (const sd of [-1, 1]) M.line([[sd * .25, H[1] + .35, H[2] - 1.02], [sd * .85, H[1] + .5, H[2] - .62]], 4); }
        for (const sd of [-1, 1]) { const S = [sd * 3.9, 11.6 + bob, 0]; shard([S[0], S[1] + .4, S[2]], [sd * 4.9, 15.2 + bob, .4], .9, 6); shard([S[0] - sd * .9, S[1] + .6, S[2] + .5], [sd * 3.5, 14.6 + bob, 1.4], .7, 1); shard([S[0] + sd * .2, S[1] + .2, S[2] - .6], [sd * 5.6, 13.4 + bob, -.4], .6, 5);
            const swing = -sd * sw, E = [sd * 4.6, 8.6 + bob, swing * .9], W = [sd * 4.7, 6 + bob, -.3 + swing * 1.8];
            blk([[S[0] * .85, S[1] + .3, S[2], 1.3], [...E, 1.05]]); blk([[...E, 1.05], [...W, 1.15]]); gem(S, 1.75); gem(E, 1.4); gem([W[0], W[1] + .2, W[2]], 1.2);
            M.loft([[[W[0] - 1, W[1], W[2] - 1], [W[0] + 1, W[1], W[2] - 1], [W[0] + 1, W[1], W[2] + 1], [W[0] - 1, W[1], W[2] + 1]], [[W[0] - 1.2, W[1] - 2, W[2] - 1.2], [W[0] + 1.2, W[1] - 2, W[2] - 1.2], [W[0] + 1.2, W[1] - 2, W[2] + 1.2], [W[0] - 1.2, W[1] - 2, W[2] + 1.2]], [[W[0] - .5, W[1] - 2.8, W[2] - .5], [W[0] + .5, W[1] - 2.8, W[2] - .5], [W[0] + .5, W[1] - 2.8, W[2] + .5], [W[0] - .5, W[1] - 2.8, W[2] + .5]]], 0, { caps: [true, true], hoops: true, posts: true });
            for (const dx of [-.7, 0, .7]) shard([W[0] + dx, W[1] - 1.5, W[2] - 1.1], [W[0] + dx * 1.2, W[1] - 1.3, W[2] - 2.3], .32, 1); }
        for (let i = 0; i < 6; i++) { const y = 7.4 + i * .95 + bob, x = (i % 2 ? .9 : -.9) * (1 + i * .1); shard([x, y, 2.4 + i * .25], [x * 1.6, y + 1.6, 4.6 + i * .3], .55, i % 3 === 1 ? 1 : 6); }
    }
    pose('crystalGolem', 24, golem); MODELS.crystalGolem.stride = 2 * 1.3 / STAND;

    // ---------- The sleeper, awake and walking ----------
    function sleeper(M, u) {
        const bob = .12 * wave(u, 2), flap = 1.1 * wave(u, 1, .2);
        legs(M, u, { wide: 1.4, hip: 6 + bob, z: .4, R: 1.8, lift: 1.1, heel: .55, a: 3.2, b: 3, r: .7, toes: 1.1 });
        tube(M, [[0, 5.8 + bob, .5, 1.5], [0, 7.4 + bob, .2, 1.95], [0, 9.2 + bob, -.3, 2.1], [0, 10.4 + bob, -.6, 1.6]], 0, 9, { posts: 3 });
        // The great soft head, leaning back, and the eyes.
        tube(M, [[0, 10.3 + bob, -.7, 1.3], [0, 11.2 + bob, -.6, 1.65], [0, 12.4 + bob, -.25, 1.75], [0, 13.5 + bob, .15, 1.35], [0, 14.2 + bob, .45, .65], [0, 14.5 + bob, .55, .05]], 0, 10, { posts: true });
        for (const s of [-1, 1]) M.line([[s * .7, 11.6 + bob, -2.12], [s * .98, 11.4 + bob, -2.02], [s * .7, 11.2 + bob, -2.12], [s * .42, 11.4 + bob, -2.16]], 2, true);
        // The tentacles of the face, curling and swaying.
        for (let i = 0; i < 8; i++) { const a = (i / 7 - .5) * 2.3, R = 1.25, x0 = Math.sin(a) * R, z0 = -.75 - Math.cos(a) * R, y0 = 10.9 + bob - Math.cos(a) * .35, len = [3.4, 4.4, 5.2, 5.8, 5.8, 5.2, 4.4, 3.4][i], out = Math.sin(a), pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8, sway = .45 * wave(u, 1, i * .19 + t * .8) * t, curl = t > .7 ? (t - .7) / .3 : 0; pts.push([x0 + out * t * .9 + sway + out * curl * .8, y0 - len * t + curl * curl * 1.1, z0 - 1.1 * t - .3 * Math.sin(t * Math.PI) + curl * .6 * wave(u, 1, i * .31), .34 * (1 - t) + .03]); } const cx = Math.cos(a), cz = -Math.sin(a), edge = k => pts.map(([x, y, z, r]) => [x + cx * r * k, y, z + cz * r * k]); M.line(edge(1).concat(edge(-1).reverse()), 0); for (let k = 1; k < 7; k += 2) { const [x, y, z, r] = pts[k]; M.line([[x + cx * r, y, z + cz * r], [x, y - .05, z - r * .7], [x - cx * r, y, z - cz * r]], 0); } }      // a beard of tentacles hanging from an arc round the lower face, the long ones in the middle, the tips curling
        // Long arms, with claws.
        for (const s of [-1, 1]) { const reach = .5 + .5 * wave(u, 1, s * .25), sh = [s * 2, 9.8 + bob, -.4], el = [s * 2.9, 8 + bob, -1.3 - .3 * reach], wr = [s * 2.6, 7.2 + bob, -3 - .5 * reach], pa = [s * 2.45, 6.9 + bob, -3.75 - .5 * reach], curl = .55 + .25 * wave(u, 1, s * .25 + .3);
            tube(M, [[...sh, .5], [...el, .42]], 0, 6, { hoops: [0, 1], posts: 2 }); tube(M, [[...el, .42], [...wr, .32]], 0, 6, { hoops: [1], posts: 2 }); tube(M, [[...wr, .34], [...pa, .4]], 0, 6, { hoops: [0, 1], posts: 3 });      // the forearm, then a broad palm
            // Four long fingers spread from the palm and curl down, each ending in a white claw; and a thumb on the inside.
            for (let k = 0; k < 4; k++) { const g = (k - 1.5) * .3, a = [pa[0] + s * g * .8, pa[1], pa[2] - .25], b = [a[0] + s * g * .6, a[1] - .15, a[2] - .85], c = [b[0] + s * g * .3, b[1] - .55 * curl - .2, b[2] - .55 + .35 * curl], t = [c[0], c[1] - .45 * curl - .15, c[2] + .25 * curl - .05];
                tube(M, [[...a, .13], [...b, .11], [...c, .08]], 0, 5, { hoops: [1], posts: 2 }); M.line([c, t], 1); }
            const th = [pa[0] - s * .45, pa[1] - .1, pa[2] - .1], tt = [th[0] - s * .25, th[1] - .55, th[2] - .5]; tube(M, [[...th, .13], [...tt, .09]], 0, 5, { posts: 2 }); M.line([tt, [tt[0] - s * .05, tt[1] - .35, tt[2] - .05]], 1); }
        // Wings like a bat's, beating slowly: bones, and the skin between them dark.
        for (const s of [-1, 1]) { const root = [s * .9, 10.2 + bob, 1.1], elbow = [s * 4.4, 13.6 + flap + bob, 2.3], tips = [[s * 7.6, 11.4 + flap, 3.1], [s * 7.2, 8.7 + flap * .7, 3.3], [s * 5.6, 6.9 + flap * .4, 3.1]], low = [s * 1.1, 7.6 + bob, 1.3];
            M.line([root, elbow], 0); for (const q of tips) M.line([elbow, q], 0); M.line([elbow, ...tips.map((q, k) => [mix(q[0], k < 2 ? tips[k + 1][0] : low[0], .5) * .97, mix(q[1], k < 2 ? tips[k + 1][1] : low[1], .5) + .7, mix(q[2], k < 2 ? tips[k + 1][2] : low[2], .5)]).flatMap((m, k) => [tips[k], m]), low], 0);
            M.faces([root, elbow, ...tips, low], [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5]); }
    }
    pose('cthulhu', 24, sleeper); MODELS.cthulhu.stride = 2 * 1.8 / STAND;

    // ---------- The pixel creature in the sky ----------
    // Square blocks in rows, as on an old screen, the eyes left blank; its arms and feet flick between two stances.
    const FRAMES = [['..X.....X..', '...X...X...', '..XXXXXXX..', '.XX.XXX.XX.', 'XXXXXXXXXXX', 'X.XXXXXXX.X', 'X.X.....X.X', '...XX.XX...'], ['..X.....X..', 'X..X...X..X', 'X.XXXXXXX.X', 'XXX.XXX.XXX', 'XXXXXXXXXXX', '.XXXXXXXXX.', '..X.....X..', '.X.......X.']];
    pose('skyInvader', 8, (M, u) => { const rows = FRAMES[u < .5 ? 0 : 1]; rows.forEach((row, r) => [...row].forEach((c, k) => { { const lit = c === 'X', x = lit ? k - 5 : 0, y = lit ? (rows.length - 1 - r) * 1 : 3, h = lit ? .45 : 0; M.line([[x - h, y - h, 0], [x + h, y - h, 0], [x + h, y + h, 0], [x - h, y + h, 0]], 0, true); for (const j of [-.22, 0, .22]) M.line([[x - h, y + j, 0], [x + h, y + j, 0]], 0); } })); });      // flat lit pixels, as on a screen, each filled with scan lines, so the empty ones (the eyes) show as holes from any side

    // ---------- The giant ape: the troop's own build, made huge ----------
    MODELS.bigApe = MODELS.gorilla; MODELS.bigApeBeat = MODELS.gorillaBeat;
    // ---------- The frost giant: a Jötunn of ice, wading the fjord; a long icy beard, a crown of ice spikes, white furs over his shoulders and round his waist, an uprooted pine for a club over one shoulder ----------
    function frostGiant(M, u) {
        const bob = .18 * wave(u, 2), sw = wave(u), ring = (rad, y, z = 0, n = 12, sq = 1) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU; return [Math.cos(q) * rad, y, z + Math.sin(q) * rad * sq]; });
        legs(M, u, { wide: 1.25, hip: 6.2 + bob, z: 0, R: 1.4, lift: 1, heel: .6, a: 3.1, b: 3, r: 1.15, toes: .9 });
        tube(M, [[0, 6.1 + bob, .1, 1.5], [0, 7.6 + bob, 0, 1.65], [0, 9.6 + bob, -.1, 2.2], [0, 11 + bob, 0, 1.95], [0, 11.8 + bob, .05, .95]], 0, 10, { posts: 3 });
        M.loft([ring(1.75, 7.4 + bob), ring(2.2, 5.6 + bob).map((q, i) => [q[0], q[1] - [0, .5, .2, .8, .1, .6][i % 6], q[2]])], 1, { caps: false, hoops: [0, 1] });      // the fur round his waist, ragged at the hem
        M.line(ring(1.78, 7.45 + bob), 4, true); M.line([[-.35, 7.15 + bob, -1.8], [.35, 7.15 + bob, -1.8], [.35, 7.75 + bob, -1.78], [-.35, 7.75 + bob, -1.78]], 4, true);      // a belt and its buckle
        tube(M, [[0, 11.5 + bob, -.1, 1.2], [0, 12.5 + bob, -.3, 1.32], [0, 13.5 + bob, -.35, 1.18], [0, 14.2 + bob, -.3, .62]], 0, 8, { posts: 2 });
        for (const s of [-1, 1]) { M.line([[s * .22, 13.08 + bob, -1.6], [s * .7, 13.2 + bob, -1.45]], 5); M.line([[s * .05, 13.45 + bob, -1.62], [s * .45, 13.62 + bob, -1.55], [s * .9, 13.5 + bob, -1.3]], 1); }      // eyes of ice under a heavy white brow
        { const jaw = [[-1.15, 12.7 + bob, -.95], [-.7, 12.3 + bob, -1.45], [0, 12.2 + bob, -1.6], [.7, 12.3 + bob, -1.45], [1.15, 12.7 + bob, -.95]], tip = [0, 9 + bob, -2.6], mid = [[-1.3, 10.6 + bob, -2.1], [1.3, 10.6 + bob, -2.1]];
            const P = [...jaw, mid[1], tip, mid[0]]; M.faces(P, [0, 1, 7, 1, 2, 6, 1, 6, 7, 2, 3, 6, 3, 5, 6, 3, 4, 5]); M.line(P, 1, true);
            for (let i = 0; i < 5; i++) { const t = (i + .5) / 5, a = [mix(-.95, .95, t), 12.25 + bob, -1.55], b = [mix(-.8, .8, t) * .6, 9.5 + bob + Math.abs(t - .5) * 1.4, -2.45]; M.line([a, [mix(a[0], b[0], .5) + (i % 2 ? .14 : -.14), mix(a[1], b[1], .5), -2.2], b], 1); }      // the long beard, strands of ice
            M.line([[-.55, 12.75 + bob, -1.55], [0, 12.58 + bob, -1.66], [.55, 12.75 + bob, -1.55]], 1); }      // the mouth, a white moustache over it
        M.line(ring(1.05, 13.9 + bob, -.3, 10), 5, true); for (let i = 0; i < 10; i++) { const q = i / 10 * TAU, c = Math.cos(q), d = Math.sin(q), hgt = i % 2 ? .8 : 1.6; M.line([[c * 1.05, 13.9 + bob, -.3 + d * 1.05], [c * 1.25, 13.9 + hgt + bob, -.3 + d * 1.25], [c * .85, 13.9 + bob, -.3 + d * .85]], 5); }      // the crown of ice spikes
        for (let i = 0; i < 9; i++) { const q = (i / 8 - .5) * Math.PI * 1.3, c = Math.sin(q), d = Math.cos(q); M.line([[c * 1.15, 13.7 + bob, -.3 + d * 1.1], [c * 1.6, 12.6 + bob, .4 + d * 1.2], [c * 1.9 + (i % 2) * .2, 11.3 + bob, .9 + d * 1.1]], 1); }      // wild white hair down his back
        M.loft([ring(1.35, 11.75 + bob, .1, 12), ring(2.75, 11.15 + bob, .1, 12, .8), ring(2.6, 9.7 + bob, .15, 12, .85).map((q, i) => [q[0], q[1] - [0, .4, .15, .6, .25, .5][i % 6], q[2]])], 1, { caps: false, hoops: [1, 2] });      // a fur mantle over his shoulders, ragged at the hem
        for (const s of [-1, 1]) { const sh = [s * 2.2, 10.95 + bob, -.05];
            const el = s < 0 ? [s * 2.8, 9.1 + bob, -.4 + sw * .65] : [s * 3.05, 9.5 + bob, -1.15], ha = s < 0 ? [s * 2.65, 7.35 + bob, -1.15 + sw * 1.2] : [s * 2.45, 11.05 + bob, -1.7];
            tube(M, [[...sh, .66], [...el, .52]], 0, 6, { hoops: [0, 1], posts: 2 }); tube(M, [[...el, .52], [...ha, .42]], 0, 6, { hoops: [1], posts: 2 });
            M.loft([ring(.42, ha[1] - .45, ha[2], 6).map(q => [q[0] + ha[0], q[1], q[2]]), ring(.55, ha[1], ha[2], 6).map(q => [q[0] + ha[0], q[1], q[2]]), ring(.4, ha[1] + .45, ha[2], 6).map(q => [q[0] + ha[0], q[1], q[2]])], 0, { caps: true, hoops: [1] }); }      // the fists
        { const a = [2.5, 10.6 + bob, -2.5], b = [1.85, 14 + bob, 4.9]; tube(M, [[...a, .26], [mix(a[0], b[0], .5), mix(a[1], b[1], .5), mix(a[2], b[2], .5), .4], [...b, .62]], 10, 6, { hoops: [0, 2], posts: 2 });      // the pine trunk over his shoulder
            for (let i = 0; i < 7; i++) { const q = i / 7 * TAU; M.line([b, [b[0] + Math.cos(q) * 1.3, b[1] + Math.sin(q) * 1.1 + .3, b[2] + 1 + (i % 2) * .5], [b[0] + Math.cos(q + .4) * 1.9, b[1] + Math.sin(q + .4) * 1.5, b[2] + 1.6]], 10); }      // its roots
            for (const t of [.2, .45]) { const c = [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; M.line([c, [c[0] + .9, c[1] + .5, c[2] - .3]], 10); for (const g of [-.3, 0, .3]) M.line([[c[0] + .45, c[1] + .25, c[2] - .15], [c[0] + .75 + g, c[1] + .85, c[2] - .2]], 3); } }      // broken limbs with a few needles left
    }
    pose('frostGiant', 24, frostGiant); MODELS.frostGiant.stride = 2 * 1.4 / STAND;
})();
