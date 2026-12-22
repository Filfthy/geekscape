'use strict';
// The great lizard: tall as a tower and heavy with it, a wall of jagged plates down his back, dragging a tail as long as he is. When he stops, the plates light from the tail up, and then he breathes.
// He is made of three pieces, so that his head can turn and his plates can glow: the body, the head and the plates.
(() => {
    const { pose } = BUILD, F = BUILD.flesh, { curve, skin, lie, tread, joint, elbow, horn, leaf, teeth, add, less, unit, cross, mix, clamp, wave, TAU } = F, S = Math.sin, C = Math.cos, STAND = .62, R = 1.7;
    const hump = (t, a, b, c, d) => { const k = (x, y, v) => { const q = clamp((v - x) / (y - x), 0, 1); return q * q * (3 - 2 * q); }; return k(a, b, t) * (1 - k(c, d, t)); };
    // His spine, from the back of the head down to the tip of the tail. deed is how far through his great breath he is, or nothing when he is walking.
    const spine = (u, deed) => {
        const on = deed !== undefined, back = on ? hump(deed, .02, .22, .33, .4) : 0, fore = on ? hump(deed, .35, .43, .84, .98) : 0, up = .16 * wave(u, 2, .1), w = on ? deed * 2.2 : u, lash = on ? hump(deed, 0, .12, .85, 1) : 0, sw = p => mix(wave(u, 1, p), wave(w, 1, p) * 1.2, lash), hip = .24 * wave(u, 1, .02);
        const lean = back * .32 - fore * .34, turn = (x, y, z) => { const dy = y - 5, dz = z - 1; return [x, 5 + dy * C(lean) - dz * S(lean) + up, 1 + dz * C(lean) + dy * S(lean)]; }, body = [[.02, 10.3, -1.75, .86, .95], [.02, 9.5, -1.35, 1.15, 1.2], [0, 8.4, -.85, 1.62, 1.5], [0, 7.1, -.35, 1.98, 1.85], [0, 5.9, .2, 2.12, 2.05], [0, 4.85, 1.15, 2, 1.95]];
        const P = body.map(([x, y, z, a, b], i) => { const t = i / 5; return [...turn(x - hip * (1 - 1.7 * t), y, z), a * (1 + .05 * back), b * (1 + .09 * back)]; });
        const T = [[3.05, 3.6, 1.45, 1.35], [2.05, 5.5, 1.08, .98], [1.25, 7.5, .78, .7], [.75, 9.6, .52, .47], [.48, 11.7, .32, .3], [.42, 13.7, .15, .15]]; T.forEach(([y, z, a, b], i) => { const t = (i + 1) / 6, k = t * t * 2.6; P.push([hip * .7 * (1 - t) + sw(-.12 - t * .5) * k, y + up * (1 - t) + lash * t * t * .9 * (1 + wave(w * 1.5, 1, t * .6)), z - Math.abs(sw(-.12 - t * .5)) * k * .12, a, b]); });
        return curve(P, 2); };
    const hips = (u, sd, deed) => { const hip = .24 * wave(u, 1, .02); return [hip * .7 + sd * 1.42, 5.05 + .16 * wave(u, 2, .1), 1.05]; };
    function body(M, u, deed) {
        const P = spine(u, deed), on = deed !== undefined, back = on ? hump(deed, .02, .22, .33, .4) : 0, fore = on ? hump(deed, .35, .43, .84, .98) : 0;
        const L = skin(M, P, { n: 12, posts: 2, press: (q, t) => S(q) < -.3 ? .95 : 1 });
        // The scales of his belly: bars across the front, from the throat to between his legs.
        for (let i = 1; i < 11; i++) { const j = i * 1.0, k = Math.floor(j), l = L[k], m = L[k + 1], c = l.c.map((v, a) => (v + m.c[a]) / 2); M.line([-.95, -.5, 0, .5, .95].map(a => { const q = -Math.PI / 2 + a * .62; return add(add(c, l.X, C(q) * c[3] * 1.01), l.N, S(q) * c[4] * .985); }), 0); }
        // Gills at the side of his neck.
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const l = L[1 + i * .5 | 0], c = add(l.c, l.T, i * .24 - .1); M.line([-.5, -.15, .2].map(a => { const q = (s > 0 ? 0 : Math.PI) + s * a; return add(add(c, l.X, C(q) * l.c[3] * 1.03), l.N, S(q) * l.c[4] * 1.03); }), 0); }
        for (const s of [-1, 1]) {
            const [y, z, q] = tread(u, s > 0 ? .5 : 0, R, 1.15, STAND), hip = hips(u, s, deed), an = [s * 1.95, .85 + y, .75 + z + q * (1 - q) * 1.2], tip = S(q * Math.PI) * .5, kn = joint(hip, an, 2.55, 2.35, 1), mid = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
            const th = mid(hip, kn, .5), ca = mid(kn, an, .35), sh = mid(kn, an, .75);
            skin(M, [[...add(hip, [-s * .12, .75, -.1]), .8, .95], [...add(hip, [s * .1, .1, 0]), 1.22, 1.42], [...add(th, [s * .12, .1, 0]), 1.18, 1.36], [...add(kn, [s * .05, .12, .1]), .96, 1.05], [...add(ca, [0, 0, .14]), .9, .98], [...sh, .72, .74], [...an, .74, .78]], { n: 10, posts: 2 });
            // The foot: a broad flat wedge, four great toes and their claws.
            const f = (x, y0, dz) => [an[0] + x * s, y + Math.max(0, y0 + (dz < 0 ? -tip * -dz * .28 : tip * .3)), an[2] + dz], wedge = [[.72, .95, .72], [.86, .72, 0], [.98, .5, -.75], [1.02, .32, -1.2]];
            M.loft(wedge.map(([w, h, dz]) => [[-w, 0], [-w * .92, h * .6], [-w * .45, h], [w * .45, h], [w * .92, h * .6], [w, 0]].map(([x, v]) => f(x, v, dz))), 0, { posts: true, hoops: [1, 3] });
            for (const [x, a, l] of [[-.78, -.3, .72], [-.27, -.08, .95], [.27, .1, .95], [.78, .34, .72]]) { const p = f(x, .26, -1.05), e = f(x + S(a) * l, .2, -1.1 - C(a) * l), c = f(x + S(a) * (l + .5), .02, -1.1 - C(a) * (l + .55)); skin(M, [[...p, .27, .25], [...e, .2, .18]], { n: 6, posts: true, hoops: [1] }); horn(M, [[...e, .15], [...c, .02]], { n: 4 }); } }
        // His arms: thick at the shoulder, held out before him with the hands hanging, and thrown wide as he breathes.
        for (const s of [-1, 1]) { const l = L[3], m = L[4], sw = wave(u, 1, s > 0 ? .5 : 0) * .28, sh = add(add(l.c, l.X, s * l.c[3] * .84), l.N, -.42), wide = back * 1.1 + fore * .7, hand = add(sh, [s * (.55 + wide * 1.5), -1.65 + wide * 1.1, -2.15 + sw + back * 1.2 - fore * .3]), el = elbow(sh, hand, 1.55, 1.5, [s * .9, -.8, .9]), mid = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
            skin(M, [[...add(sh, [-s * .3, .25, .1]), .5], [...sh, .72, .78], [...mid(sh, el, .5), .56, .62], [...el, .46], [...mid(el, hand, .35), .46], [...hand, .3]], { n: 8, posts: 2, side: [s * .3, 0, 1] });
            const D = unit(less(hand, el)), side = unit(cross(D, [0, 1, 0])), dn = unit(cross(side, D)), at = (a, b, c) => add(add(add(hand, D, a), side, b), dn, c); skin(M, [[...at(-.1, 0, 0), .3, .24], [...at(.42, 0, 0), .42, .24]], { n: 6, posts: true, side });
            for (const [b, a] of [[-.33, -.5], [-.11, -.16], [.11, .16], [.33, .5]]) { const p = at(.42, b, 0), e = at(.42 + .5 * C(a), b + S(a) * .5, -.12), c = at(.42 + .8 * C(a), b + S(a) * .75, -.55); skin(M, [[...p, .13], [...e, .1]], { n: 5, hoops: [1], side }); horn(M, [[...e, .09], [...c, .01]], { n: 4, side }); } }
    }
    pose('megaLizard', 32, (M, u) => body(M, u)); MODELS.megaLizard.stride = 2 * R / STAND;
    pose('megaLizardDeed', 48, (M, t) => body(M, 0, t));
    // The plates down his back, in three rows, the middle one tallest, each jagged like a maple leaf.
    const N = 17, plate = (P, L, i) => { const t = i / (N - 1), v = 1.1 + t * (P.length - 3.4), k = Math.floor(v), f = v - k, a = L[k], b = L[k + 1], mid = j => mix(a.c[j], b.c[j], f), c = [mid(0), mid(1), mid(2)], T = unit(a.T.map((q, j) => mix(q, b.T[j], f))), Nn = unit(a.N.map((q, j) => mix(q, b.N[j], f))), big = .36 + 2.75 * Math.pow(S(Math.PI * Math.pow(clamp(t * .93 + .05, 0, 1), .72)), 1.6); return { c: add(c, Nn, mid(4) * .93), T, N: Nn, X: a.X, w: mid(3), big }; };
    const LEAF = [[-.42, -.08], [-.52, .3], [-.28, .34], [-.4, .66], [-.1, .66], [.12, 1.08], [.24, .68], [.52, .74], [.42, .38], [.62, .3], [.44, -.08]];
    const outline = (p, k, dx = 0) => LEAF.map(([a, b]) => add(add(add(p.c, p.X, dx), p.T, a * p.big * k * .78), p.N, b * p.big * k - (dx ? Math.abs(dx) * .28 : 0)));
    const plates = (M, u, deed) => { const P = spine(u, deed), L = lie(P); for (let i = 0; i < N; i++) { const p = plate(P, L, i); leaf(M, outline(p, 1), 0); M.line([add(p.c, p.N, -.05), add(add(p.c, p.T, .08 * p.big), p.N, p.big * .8)], 0); if (i > 1 && i < N - 5 && i % 2) for (const s of [-1, 1]) { const q = { ...p, N: unit(add(p.N, p.X, s * .55)) }; leaf(M, [[-.5, -.1], [-.3, .5], [0, .95], [.26, .45], [.5, -.1]].map(([a, b]) => add(add(add(q.c, q.X, s * q.w * .55), q.T, a * q.big * .42), q.N, b * q.big * .5 - q.w * .16)), 0); } } };
    pose('megaLizardPlates', 32, (M, u) => plates(M, u)); pose('megaLizardDeedPlates', 48, (M, t) => plates(M, 0, t));
    // The head: a heavy brow, a short blunt muzzle, and jaws that open as far as gape.
    const sec = (z, lo, hi, w, top) => [[w * .9, lo], [w * 1.04, mix(lo, hi, .38)], [w * .92, mix(lo, hi, .72)], [top, hi], [-top, hi], [-w * .92, mix(lo, hi, .72)], [-w * 1.04, mix(lo, hi, .38)], [-w * .9, lo]].map(([x, y]) => [x, y, z]);
    const HINGE = [0, -.28, -.35];
    pose('megaLizardHead', 12, (M, t) => {
        const up = t * .2, tilt = q => { const dy = q[1] - HINGE[1], dz = q[2] - HINGE[2]; return [q[0], HINGE[1] + dy * C(up) - dz * S(up), HINGE[2] + dz * C(up) + dy * S(up)]; };
        const U = [sec(.95, -.75, .7, .82, .42), sec(.3, -.6, 1, 1.02, .5), sec(-.35, -.3, 1.16, 1.08, .52), sec(-1.05, -.3, 1.02, .98, .5), sec(-1.35, -.32, .72, .88, .42), sec(-2.1, -.36, .6, .8, .36), sec(-2.75, -.36, .5, .68, .3), sec(-3.05, -.25, .22, .5, .2)].map(r => r.map(tilt)); M.loft(U, 0, { posts: true });
        const g = .1 + t * .85, J = (x, y, z) => [x, HINGE[1] + y * C(g) + z * S(g), HINGE[2] + z * C(g) - y * S(g)], low = (z, w, d, h) => [[w, 0], [w * .95, -d * .55], [w * .45, -d], [-w * .45, -d], [-w * .95, -d * .55], [-w, 0]].map(([x, y]) => J(x, y + h, z)); M.loft([low(.35, .82, .75, -.05), low(-.8, .84, .72, 0), low(-1.8, .72, .56, .02), low(-2.45, .52, .4, .06), low(-2.6, .34, .24, .08)], 0, { posts: true });
        for (const s of [-1, 1]) { teeth(M, [[s * .9, -.29, -.75], [s * .82, -.34, -1.7], [s * .66, -.36, -2.65]].map(tilt), [0, -.34, 0], 8); teeth(M, [J(s * .74, 0, -.75), J(s * .66, .02, -1.7), J(s * .44, .07, -2.4)], [0, .32 * C(g), .32 * -S(g) * -1], 7);
            horn(M, [[...tilt([s * .5, -.34, -2.84]), .1], [...tilt([s * .5, -.82, -2.86]), .01]], { n: 4 }); horn(M, [[...J(s * .36, .05, -2.46), .09], [...J(s * .38, .5, -2.5), .01]], { n: 4 });
            // The brow, a ridge of bone over the eye, and the eye itself burning under it.
            M.loft([[-.1, 1.02, 1.05, .8, .98], [-.75, 1.02, 1.2, .72, 1.12], [-1.3, .8, .88, .62, .98], [-1.75, .6, .62, .54, .72]].map(([z, a, b, c, w]) => [[s * .42, a, z], [s * w * .72, b, z], [s * w * 1.06, mix(b, c, .45), z], [s * w * .98, c, z]].map(tilt)), 0, { posts: true, hoops: [1, 2] });
            M.line([[1.1, .56, -.6], [1.08, .7, -.95], [.98, .56, -1.3], [1.06, .38, -1.02], [1.11, .42, -.72]].map(([x, y, z]) => tilt([s * x, y, z])), 4, true); M.line([[1.09, .66, -.93], [1.1, .42, -.93]].map(([x, y, z]) => tilt([s * x, y, z])), 2);
            M.line([[.2, .36, -3], [.34, .3, -2.98], [.3, .16, -3.03], [.18, .2, -3.07]].map(([x, y, z]) => tilt([s * x, y, z])), 0, true); }
        M.line([J(-.32, .08, -.7), J(-.34, .16, -1.5), J(-.16, .18, -2.05), J(.16, .18, -2.05), J(.34, .16, -1.5), J(.32, .08, -.7)], 2);
    });
    const topAt = (u, deed) => { const P = spine(u, deed); return P[0]; }, table = (n, fn) => Array.from({ length: n + 1 }, (_, k) => fn(k / n)), at = (T, u) => { const v = clamp(u, 0, .99999) * (T.length - 1), i = Math.floor(v); return T[i].map((q, k) => mix(q, T[i + 1][k], v - i)); }, plain = [table(32, u => topAt(u)), table(48, t => topAt(0, t))];
    const rows = [table(32, u => { const P = spine(u), L = lie(P); return Array.from({ length: N }, (_, i) => outline(plate(P, L, i), 1.02)).flat(2); }), table(48, t => { const P = spine(0, t), L = lie(P); return Array.from({ length: N }, (_, i) => outline(plate(P, L, i), 1.02)).flat(2); })];
    BUILD.lizard = { neck: (u, deed) => deed ? at(plain[1], u) : at(plain[0], u), rows: (u, deed) => at(rows[deed ? 1 : 0], u), N, K: LEAF.length, HINGE };
})();
