'use strict';
// Every horse in the world, on one body: the wild herds, the one that walks, the headless horseman's and the coach's, the water horse, and the ones the Valkyries ride.
(() => {
    const { pose } = BUILD, TAU = Math.PI * 2, S = Math.sin, C = Math.cos, mix = (a, b, k) => a + (b - a) * k, STAND = .62;
    const ring = (a, b, c, r, n) => { const t = b.map((v, i) => v - a[i]), L = Math.hypot(...t) || 1, T = t.map(v => v / L), fl = Math.hypot(T[2], T[1]) || 1, F = [0, -T[2] / fl, T[1] / fl], X = [F[1] * T[2] - F[2] * T[1], F[2] * T[0], -F[1] * T[0]]; return Array.from({ length: n }, (_, i) => { const q = i / n * TAU, c0 = C(q) * r, d0 = S(q) * r; return [0, 1, 2].map(k => c[k] + X[k] * c0 + F[k] * d0); }); };
    // k its size, dy its height off the ground, bob how far it has risen (left out, it does its own), low how far the neck is stretched out, walk for a walk instead of a gallop, mane and tail and eye their colours, fire for a mane of flames.
    BUILD.steed = (M, u, { k = 1, dy = 0, bob, low = 0, walk = false, mane = 4, eye = 1, fire = false } = {}) => {
        const a = u * TAU, own = bob === undefined, b = own ? walk ? .03 * S(a * 2) : .1 * S(a) : bob, nod = own ? walk ? .07 * S(a * 2 + .6) : .16 * S(a + .9) : .06 * S(a + .9), pitch = own && !walk ? .07 : 0;
        const at = p => [p[0] * k, p[1] * k + dy, p[2] * k], line = (pts, ink, shut) => M.line(pts.map(at), ink, shut), limb = (pts, n) => { const q = pts.map(p => [...at(p), p[3] * k]); M.loft(q.map((p, i) => ring(q[Math.max(0, i - 1)], q[Math.min(q.length - 1, i + 1)], p, p[3], n)), 0, { hoops: true, posts: 2 }); };
        const along = (p, ang, l) => [p[0], p[1] - C(ang) * l, p[2] - S(ang) * l], Y = (y, z) => y + b + pitch * S(a + 1.4) * -z;
        limb([[0, Y(2.42, -1.55), -1.55, .3], [0, Y(2.32, -1.2), -1.2, .5], [0, Y(2.24, -.5), -.5, .56], [0, Y(2.28, .3), .3, .5], [0, Y(2.38, .95), .95, .55], [0, Y(2.36, 1.45), 1.45, .3]], 10);
        const n0 = [0, Y(2.5, -1.2), -1.15], n1 = [0, Y(3.12, -1.7) + nod * .5 - low * .3, -1.72 - low * .22], n2 = [0, Y(3.66, -2) + nod - low * .72, -2.06 - low * .5]; limb([[...n0, .44], [...n1, .3], [...n2, .21]], 8);
        const h = (y, z) => [0, n2[1] + y - nod * .35 * -z, n2[2] + z]; limb([[...h(.1, .1), .15], [...h(.04, -.2), .22], [...h(-.2, -.55), .15], [...h(-.36, -.82), .12]], 7);
        for (const s of [-1, 1]) { const e = h(.16, .02), q = h(.06, -.26); line([[s * .05, e[1], e[2]], [s * .13, e[1] + .3, e[2] - .02], [s * .17, e[1] - .02, e[2] + .06]], 0); line([[s * .22, q[1] + .06, q[2] + .06], [s * .22, q[1] + .02, q[2] - .09], [s * .22, q[1] - .05, q[2]]], eye, true); }
        const crest = v => { const l = v < .5 ? [n0, n1, v * 2] : [n1, n2, v * 2 - 1], r = v < .5 ? mix(.44, .3, v * 2) : mix(.3, .21, v * 2 - 1); return [0, mix(l[0][1], l[1][1], l[2]) + r * .72, mix(l[0][2], l[1][2], l[2]) + r * .66]; };
        if (fire) { const lick = (p, y, len, w, ink) => { const f = v => .13 * S(a * 2 - v * 4 + p[2] * 3); line([[p[0], p[1], p[2] - w], [p[0] + f(1), p[1] + y * .5, p[2] + len * .5], [p[0] + f(2), p[1] + y, p[2] + len], [p[0] - f(1), p[1] + y * .25, p[2] + len * .45], [p[0], p[1], p[2] + w]], ink); };
            for (let i = 0; i < 6; i++) { const v = i / 5, p = [0, n0[1] + (n2[1] - n0[1]) * v + .3 * (1 - v * .35), n0[2] + (n2[2] - n0[2]) * v + .2]; lick(p, .3 + .14 * (i % 2), .75 + .2 * (i % 2), .12, i % 2 ? 4 : 8); } for (let i = 0; i < 3; i++) lick([(i - 1) * .1, Y(2.5, 1.45), 1.48], [.1, -.25, -.6][i], [1.7, 1.9, 1.4][i], .1, [8, 4, 2][i]); }
        else { line(Array.from({ length: 6 }, (_, i) => crest(i / 5)), mane); const f = (v, w) => w * S(a * (walk ? 1 : 2) - v);      // hair: along the crest, falling to the side at a walk and streaming at a gallop
            for (let i = 0; i < 7; i++) { const p = crest(i / 6), s = i % 2 ? 1 : -1; line(walk ? [p, [s * .3, p[1] - .2, p[2] + .12], [s * .36, p[1] - .62, p[2] + .2 + f(i, .04)]] : [p, [s * .12, p[1] + .1 + f(i, .06), p[2] + .4], [s * .18, p[1] - .02 + f(i + 1.2, .12), p[2] + .82]], mane); }
            for (let i = 0; i < 4; i++) { const s = (i - 1.5) * .1, y = Y(2.5, 1.45), z = 1.42; line(walk ? [[s * .4, y, z], [s, y + .02, z + .34], [s * 1.5, y - .62, z + .6 + f(i, .05)], [s * 1.2, y - 1.42, z + .52 + f(i + 1, .1)]] : [[s * .4, y, z], [s, y + .24 + f(i * .4, .06), z + .6], [s * 1.8, y + .12 + f(i * .4 + 1.1, .13), z + 1.3], [s * 2.4, y - .26 + f(i * .4 + 2.2, .2), z + 2]], mane); } }
        const step = off => { const w = (u + off) % 1, q = w < STAND ? w / STAND : (w - STAND) / (1 - STAND), e = q * q * (3 - 2 * q); return w < STAND ? [.36 - .72 * q, 0] : [-.36 + .72 * e, S(q * Math.PI)]; };      // how far forward a leg is, and how much it is bent
        for (const s of [-1, 1]) { const f = a + (s > 0 ? 0 : .75), g = f + Math.PI * .95, [wf, bf] = step(s > 0 ? .75 : .25), [wh, bh] = step(s > 0 ? .5 : 0);
            { const A = walk ? wf : .15 + .85 * S(f), B = walk ? .04 + bf * .95 : Math.max(0, C(f)) * 1.5 + .06, sh = [s * .3, Y(2.2, -1.1), -1.1], kn = along(sh, A, 1), fe = along(kn, A - B, .82), ho = along(fe, A - B * 1.25 + .2, .3); limb([[...sh, .3], [sh[0], (sh[1] + kn[1]) / 2, (sh[2] + kn[2]) / 2, .2], [...kn, .13], [...fe, .09], [...ho, .13]], 6); }
            { const A = walk ? .3 + wh * .9 : .3 + .7 * S(g), B = walk ? .75 + bh * .5 : .75 + Math.max(0, C(g)) * .75, hp = [s * .3, Y(2.35, 1), 1], st = along(hp, A, .85), hk = along(st, A - B, .85), fe = along(hk, A - B * .45 + .1, .62), ho = along(fe, A - B * .45 - .1, .24); limb([[...hp, .4], [hp[0], (hp[1] + st[1]) / 2, (hp[2] + st[2]) / 2, .31], [...st, .22], [...hk, .13], [...fe, .09], [...ho, .13]], 6); } }
    };
    // The wild herds, at a gallop, in the colour they always were; and the same horse at a walk.
    const coat = MODELS.horse.c; pose('horse', 16, (M, u) => BUILD.steed(M, u)); MODELS.horse.stride = 6.2; MODELS.horse.c = coat;
    pose('horseWalk', 16, (M, u) => BUILD.steed(M, u, { walk: true })); MODELS.horseWalk.stride = 2.5; MODELS.horseWalk.c = coat;
    // The steed: a black horse at full gallop with a burning mane and tail and red eyes, for the headless horseman and the coach.
    pose('nightmare', 16, (M, u) => BUILD.steed(M, u, { fire: true, eye: 2 })); MODELS.nightmare.stride = 5.2;
    // The Nøkk, the water horse: neck stretched out, its mane and long tail streaming back like spray.
    pose('nokkHorse', 16, (M, u) => BUILD.steed(M, u, { k: .66, low: 1, mane: 0, eye: 5 })); MODELS.nokkHorse.stride = 1.94;
})();
