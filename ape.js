'use strict';
// The great ape, and the gorillas of the jungle on the same bones: huge in the shoulder and low in the hip, walking on his knuckles, and rearing up to beat his chest.
(() => {
    const { pose, make, placed } = BUILD, { curve, skin, lie, tread, joint, elbow, horn, leaf, add, less, unit, cross, mix, clamp, wave, TAU } = BUILD.flesh, S = Math.sin, C = Math.cos, STAND = .64, R = 1.15, SKIN = 4;
    const ease = (a, b, t) => { const q = clamp((t - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, hump = (t, a, b, c, d) => ease(a, b, t) * (1 - ease(c, d, t)), mid = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
    const BEATS = 11, DRUM = [.33, .7];
    // How he stands. deed: how far through his show he is, or nothing when walking. on is for one who is up already and only drumming.
    const stance = (u, deed, on) => {
        const show = deed !== undefined, up = on ? 1 : show ? hump(deed, 0, .13, .87, .97) : 0, roar = on || !show ? 0 : Math.max(hump(deed, .13, .19, .28, .33), hump(deed, .71, .76, .84, .88)), drum = on ? 1 : show ? hump(deed, .3, .35, .68, .73) : 0, beat = on ? u * 4 : show ? (deed - DRUM[0]) / (DRUM[1] - DRUM[0]) * BEATS : 0;
        const bob = .08 * wave(u, 2, .1) * (1 - up), sway = .12 * wave(u, 1, .05) * (1 - up) + .1 * S(beat * Math.PI) * drum, th = mix(.5, 1.28, up) + roar * .2, D = [0, S(th), -C(th)], hip = [sway * .6, mix(2.95, 3.05, up) + bob, mix(1.6, 1.75, up)], at = (t, x = 0, out = 0) => [hip[0] + x + sway * t * .5, hip[1] + D[1] * t * 3.7 - D[2] * out, hip[2] + D[2] * t * 3.7 + D[1] * out];
        return { show, up, roar, drum, beat, th, hip, at, chest: roar * .1 }; };
    const NECK = 1.0;
    function body(M, u, deed, on) {
        const Q = stance(u, deed, on), { at, hip, up, roar, drum, beat } = Q, show = Q.show || on, foot0 = show ? 0 : u;
        const L = skin(M, curve([[...at(NECK + .06, 0, -.02), .6, .62], [...at(.9, 0, .05), 1.32, 1], [...at(.72, 0, .02), 1.68, 1.3 + Q.chest], [...at(.48, 0, -.08), 1.52, 1.36 + Q.chest], [...at(.24, 0, -.14), 1.28, 1.3], [...at(.02, 0, 0), 1.08, 1.12], [...at(-.16, 0, .05), .55, .6]], 2), { n: 12, posts: 2, hoops: [0, 12] });
        const on1 = (k, q, m = 1.012) => { const j = Math.min(L.length - 2, Math.floor(k)), f = k - j, a = L[j], b = L[j + 1], c = mid(a.c, b.c, f), N = unit(mid(a.N, b.N, f)); return add(add(c, a.X, C(q) * c[3] * m), N, S(q) * c[4] * m); };      // a point on his hide: how far down, and how far round from his side, half way round being his back
        // The great plates of his chest, and the cleft between them down to his belly.
        for (let k = 1; k < 12; k++) M.line(Array.from({ length: 11 }, (_, i) => on1(k, -.5 + i / 10 * (Math.PI + 1), 1.004)), 0);
        const front = (k, a) => on1(k, -Math.PI / 2 + a);
        for (const s of [-1, 1]) { M.line(curve([[1.75, .1], [1.7, .5], [2.3, .86], [3.4, .98], [4.4, .8], [4.95, .42], [4.75, .1]], 2).map(([k, a]) => front(k, s * a)), SKIN, true); M.line([[5.3, .62], [6.4, .72], [7.6, .66], [8.8, .5]].map(([k, a]) => front(k, s * a)), SKIN); }
        M.line([5, 6, 7, 8, 9].map(k => front(k, 0)), SKIN); for (const k of [5.9, 7, 8.1]) M.line([-.42, 0, .42].map(a => front(k, a)), SKIN);
        for (const s of [-1, 1]) {
            // Legs: short, bent and set wide, on long flat feet with a great toe held apart.
            const [y, z, q] = tread(foot0, s > 0 ? .5 : 0, R * .8, .62, STAND), hp = add(hip, [s * .62, .02, 0]), an = [s * 1.12, .42 + y, 1.75 + z], kn0 = joint(hp, an, 1.55, 1.4, 1), kn = add(kn0, [s * .42, 0, 0]), tip = S(q * Math.PI) * .3;
            skin(M, [[...add(hp, [-s * .1, .5, 0]), .5, .6], [...add(hp, [s * .12, 0, 0]), .82, .95], [...add(mid(hp, kn, .5), [s * .06, 0, 0]), .74, .82], [...kn, .54, .58], [...mid(kn, an, .4), .5, .55], [...an, .36, .4]], { n: 8, posts: 2 });
            const ft = (x, h, dz) => [an[0] + s * x, y + Math.max(.02, h + tip * dz * .5), an[2] + dz]; M.loft([[.34, .44, .5], [.42, .42, 0], [.5, .34, -.6], [.5, .2, -1.05]].map(([w, h, dz]) => [[-w, 0], [-w * .85, h], [w * .85, h], [w, 0]].map(([x, v]) => ft(x, v, dz))), SKIN, { posts: true }); for (const x of [-.25, 0, .25]) M.line([ft(x, .33, -.62), ft(x * 1.05, .2, -1.06), ft(x * 1.05, .02, -1.06)], SKIN); skin(M, [[...ft(-.42, .2, -.15), .15], [...ft(-.78, .16, -.62), .13]], { n: 5, hoops: [1], ink: SKIN });
            // Arms: longer than his legs and thicker. The knuckles are planted, or thrown wide, or beating on his chest.
            const sh = at(.84, s * 1.42, -.12), [ay, az] = tread(foot0, s > 0 ? .22 : .72, R, .7, STAND), plant = [s * 1.55, .62 + ay, -1.35 + az], wide = add(sh, [s * 2.65, mix(-.2, 1.5, roar), -.9]), hang = add(sh, [s * 1.1, -1.6, -2]);
            const hit = Math.pow(Math.max(0, S((beat + (s > 0 ? 0 : 1)) * Math.PI)), 1.6), pat = on1(3.9, -Math.PI / 2 + s * .5, 1), out = add(sh, [s * .9, -.5, -2.3]); let hand = mix ? mid(plant, hang, up) : plant; hand = mid(hand, wide, roar); hand = mid(hand, mid(out, add(pat, [0, .1, -.42]), hit), drum);
            const el = elbow(sh, hand, 1.95, 1.85, [s * (1 + up * .8), -.35 - up * .5, 1.1 - up * .9]), D = unit(less(hand, el)), side = unit(add([s * .2, 0, 1], D, -D[2])), wr = add(hand, D, -.05);
            skin(M, [[...add(sh, [-s * .5, .35, 0]), .62], [...add(sh, [s * .08, .12, 0]), .86, .9], [...mid(sh, el, .45), .72, .74], [...el, .56], [...mid(el, wr, .35), .64], [...mid(el, wr, .75), .5], [...wr, .36]], { n: 8, posts: 2, side });
            // The shag hanging from his forearm.
            { const X = unit(cross(D, side)), sg = X[1] < 0 ? 1 : -1; M.line([.12, .24, .36, .48, .6, .72, .84].map((t, i) => add(add(mid(el, wr, t), X, sg * (i % 2 ? .92 : .56)), D, i % 2 ? .1 : 0)), 0); }
            // The hand, shut in a fist.
            const X = unit(cross(D, [s, 0, .01])), Y = unit(cross(D, X)), h = (a, b, c) => add(add(add(hand, D, a), X, b), Y, c), box = (a, w, d) => [[-w, -d * .6], [-w * .6, -d], [w * .6, -d], [w, -d * .6], [w, d * .6], [w * .6, d], [-w * .6, d], [-w, d * .6]].map(([x, c]) => h(a, x, c)); M.loft([box(-.12, .34, .3), box(.1, .5, .4), box(.5, .52, .42), box(.64, .42, .32)], SKIN, { posts: 4, hoops: [1, 2, 3] });
            for (const x of [-.26, 0, .26]) for (const c of [-1, 1]) M.line([h(.14, x, c * .405), h(.5, x, c * .425), h(.645, x * .85, c * .325), h(.645, x * .85, 0)], SKIN); skin(M, [[...h(.05, -.42, -.2), .15], [...h(.36, -.5, -.42), .15], [...h(.56, -.22, -.5), .12]], { n: 5, ink: SKIN, side: D }); }
    }
    // The head: a low brow like a shelf, small burning eyes under it, a broad flat nose, a heavy muzzle, and a crest running up to a peak behind.
    const level = (y, w, front, back, flat = .62) => Array.from({ length: 12 }, (_, i) => { const q = (i + .5) / 12 * TAU, c = C(q), s = S(q); return [Math.sign(c) * Math.pow(Math.abs(c), .8) * w * (s < 0 ? mix(1, .86, Math.abs(s)) : 1), y, s < 0 ? -front * Math.pow(Math.abs(s), flat) : back * Math.pow(s, .8)]; });
    function head(M, t) {
        const lift = t * .22, bare = mix(.02, 1, ease(.05, .4, t)), HG = [0, -.2, .05], tilt = p => { const y = p[1] - HG[1], z = p[2] - HG[2]; return [p[0], HG[1] + y * C(lift) - z * S(lift), HG[2] + z * C(lift) + y * S(lift)]; }, l = (pts, ink, shut) => M.line(pts.map(tilt), ink, shut);
        M.loft([level(-.62, .5, .5, .5), level(-.38, .62, 1.12, .62), level(-.12, .7, 1.08, .72), level(.12, .74, .86, .78), level(.32, .76, .74, .82), level(.5, .76, .84, .84), level(.8, .68, .6, .86), level(1.08, .5, .26, .8), level(1.27, .24, -.02, .62)].map(r => r.map(tilt)), 0, { posts: 2, hoops: [1, 3, 5, 8] });
        M.loft([[-.76, .36, -.3, .3], [-.6, .47, -.68, .8], [-.22, .5, -.9, 1], [.22, .5, -.9, 1], [.6, .47, -.68, .8], [.76, .36, -.3, .3]].map(([x, y, z, k]) => [[.12, .1], [.05, -.07], [-.1, -.08], [-.1, .12]].map(([b, c]) => tilt([x, y + b * k, z + c * k]))), 0, { posts: true });      // the brow
        for (const s of [-1, 1]) { l([[.14, .24], [.3, .32], [.46, .25], [.3, .17]].map(([x, y]) => [s * x, y, -.86 + x * .22]), 4, true); l([[.3, .3], [.3, .19]].map(([x, y]) => [s * x, y, -.81]), 2);
            l(Array.from({ length: 7 }, (_, i) => { const q = i / 7 * TAU; return [s * (.19 + C(q) * .12), -.09 + S(q) * .085, -1.14 + Math.abs(C(q)) * .02]; }), SKIN, true); l([[s * .1, .2, -.92], [s * .2, .05, -1.07], [s * .38, -.06, -1.05], [s * .46, -.26, -1.02]], SKIN); l([[s * .56, .12, -.74], [s * .64, -.12, -.8], [s * .6, -.36, -.88]], SKIN);
            leaf(M, [[.7, .34, .1], [.94, .44, .26], [.98, .16, .3], [.76, .02, .14]].map(([x, y, z]) => tilt([s * x, y, z])), 0); }
        // The lower jaw, dropping open; big square teeth, and four long fangs.
        const g = .04 + t * .72, J = (x, y, z) => [x, HG[1] + y * C(g) + z * S(g), HG[2] + z * C(g) - y * S(g)], jaw = (z, w, a, b) => [[w, b], [w * .95, mix(a, b, .4)], [w * .55, a], [-w * .55, a], [-w * .95, mix(a, b, .4)], [-w, b]].map(([x, y]) => J(x, y, z)); M.loft([jaw(.1, .66, -.55, -.12), jaw(-.45, .64, -.72, -.2), jaw(-.95, .54, -.7, -.2), jaw(-1.16, .34, -.52, -.22)], 0, { posts: true });
        l([-1, -.6, -.2, .2, .6, 1].map(x => [x * .56, -.37 - .02 * (1 - x * x), -1.13 + x * x * .3]), SKIN);
        for (const s of [-1, 1]) { horn(M, [tilt([s * .38, -.36, -1.02]).concat(.085), tilt([s * .38, -.36 - .42 * bare, -1.02 - .04 * bare]).concat(.01)], { n: 4 }); horn(M, [J(s * .27, -.2, -1.06).concat(.08), J(s * .28, -.2 + .4 * bare, -1.06 - .04 * bare).concat(.01)], { n: 4 }); }
        for (const [n, f] of [[5, x => tilt([x * .3, -.37, -1.1])], [5, x => J(x * .2, -.2, -1.1)]]) { const up = f(0)[1] > J(0, -.2, -1.1)[1] || f(0)[1] === tilt([0, -.37, -1.1])[1]; M.line(Array.from({ length: n * 2 }, (_, i) => { const x = (Math.floor((i + 1) / 2) / n) * 2 - 1, p = f(x); return i % 4 === 1 || i % 4 === 2 ? [p[0], p[1] + (up ? -.13 : .13) * bare, p[2]] : p; }), 1); }
        M.line([J(-.3, -.16, -.4), J(-.26, -.1, -.8), J(0, -.08, -.92), J(.26, -.1, -.8), J(.3, -.16, -.4)], 2); }
    pose('bigApe', 32, (M, u) => body(M, u)); MODELS.bigApe.stride = 2 * R / STAND; pose('bigApeDeed', 88, (M, t) => body(M, 0, t)); pose('bigApeHead', 10, head);
    const neck = (u, deed, on) => { const Q = stance(u, deed, on); return add(Q.at(NECK + .08, 0, -.1), [0, .32, -.3]); };
    BUILD.ape = { neck, stance, BEATS, DRUM };
    // And the gorillas of the jungle, head and all.
    const whole = (M, u, on, jaw, tip) => { body(M, u, undefined, on); const n = neck(u, undefined, on), H = BUILD.maker(); head(H, jaw); const at = M.p.length / 3; for (let i = 0; i < H.p.length; i += 3) { const y = H.p[i + 1], z = H.p[i + 2]; M.p.push(n[0] + H.p[i], n[1] + y * C(tip) - z * S(tip), n[2] + z * C(tip) + y * S(tip)); } for (let i = 0; i < H.e.length; i += 3) M.e.push(H.e[i] + at, H.e[i + 1] + at, H.e[i + 2]); for (const i of H.t) M.t.push(i + at); };
    const c = MODELS.gorilla.c, stride = MODELS.gorilla.stride; pose('gorilla', 16, (M, u) => whole(M, u, false, .02, -.05 + .03 * wave(u, 2))); pose('gorillaBeat', 32, (M, u) => whole(M, u, true, .35 + .3 * wave(u, 1), .28)); MODELS.gorilla.c = MODELS.gorillaBeat.c = c; MODELS.gorilla.stride = 2 * R / STAND;
})();
