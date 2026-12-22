'use strict';
// He who sleeps under the sea, awake: a swollen, soft-headed thing as tall as a tower, his face a beard of writhing arms, with a bat's wings folded on his back. And the arms of whatever it is he calls up.
(() => {
    const { pose, make } = BUILD, { curve, skin, tread, joint, elbow, horn, leaf, add, less, dot, unit, cross, mix, clamp, wave, TAU } = BUILD.flesh, S = Math.sin, C = Math.cos, STAND = .64, R = 1.75, WING = 11, LONG = 5.3;
    const ease = (a, b, t) => { const q = clamp((t - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, hump = (t, a, b, c, d) => ease(a, b, t) * (1 - ease(c, d, t)), mid = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
    // How he stands. deed: how far through his show, or nothing when walking.
    const stance = (u, deed) => {
        const show = deed !== undefined, up = show ? hump(deed, 0, .15, .86, .97) : 0, wide = show ? hump(deed, .03, .24, .84, .96) : 0, call = show ? hump(deed, .15, .36, .8, .92) : 0, low = show ? hump(deed, .02, .13, .17, .32) : 0, roar = show ? hump(deed, .17, .25, .4, .48) : 0;
        const bob = .14 * wave(u, 2, .1) * (1 - up), sway = .22 * wave(u, 1, .05) * (1 - up), th = mix(1, 1.42, up) + roar * .1, D = [0, S(th), -C(th)], hip = [sway * .7, 4.75 + bob + up * .35, 1.25 - up * .3], at = (t, x = 0, out = 0) => [hip[0] + x + sway * t * .5, hip[1] + D[1] * t * LONG - D[2] * out, hip[2] + D[2] * t * LONG + D[1] * out];
        return { show, up, wide, call, low, roar, th, hip, at, D }; };
    function body(M, u, deed) {
        const Q = stance(u, deed), { at, hip, up, wide, call, low, roar } = Q, beat = Q.show ? wave(deed, 4) * wide : 0, step = Q.show ? 0 : u, breath = .05 * (Q.show ? wave(deed, 3) : wave(u, 1));
        const L = skin(M, curve([[...at(1.1, 0, -.1), .85, .85], [...at(.95, 0, .1), 1.75, 1.3], [...at(.76, 0, .05), 2.35, 1.72 + breath], [...at(.5, 0, -.2), 2.2, 1.95 + breath], [...at(.24, 0, -.42), 2.25, 2.15], [...at(.02, 0, -.15), 1.85, 1.75], [...at(-.16, 0, .1), .8, .9]], 2), { n: 12, posts: 2, hoops: [0, 12] });
        const on = (k, a, m = 1.006) => { const q = Math.PI / 2 + a, j = Math.min(L.length - 2, Math.floor(k)), f = k - j, A = L[j], B = L[j + 1], c = mid(A.c, B.c, f), N = unit(mid(A.N, B.N, f)); return add(add(c, A.X, C(q) * c[3] * m), N, S(q) * c[4] * m); };      // a point on his hide: how far down, and how far round from the middle of his back
        for (let k = 1; k < 12; k++) M.line(Array.from({ length: 11 }, (_, i) => on(k, mix(-2.1, 2.1, i / 10))), 0);
        // The folds of his belly, and a crest of fins down his back.
        for (const [k, w] of [[4, .55], [5.2, .72], [6.5, .8], [7.8, .72], [9, .5]]) M.line([-1, -.5, 0, .5, 1].map(a => on(k + .5 * (1 - a * a), Math.PI + a * w, 1.01)), 4);
        for (let i = 0; i < 5; i++) { const k = 3.2 + i * 1.75, h = [.85, 1.05, .95, .75, .5][i], a = on(k, 0), b = on(k + 1.15, 0), o = L[Math.floor(k)].N; leaf(M, [a, add(add(a, o, h), less(b, a), 1.1), add(add(b, o, h * .28), less(b, a), .5), b], 11); }
        for (const s of [-1, 1]) {
            // Legs like a beast's on its toes: knee forward, hock back, and a broad webbed foot.
            const [y, z, q] = tread(step, s > 0 ? .5 : 0, R, 1.2, STAND), hp = add(hip, [s * 1, .1, 0]), ft = [s * 1.75, y, .55 + z], roll = S(q * Math.PI) * .5, hock = add(ft, [-s * .06, 1.55 + roll * .5, 1.25 + roll * .3]), kn = add(joint(hp, hock, 2.5, 2.35, 1), [s * .5, 0, 0]), an = add(ft, [0, .5, .35]);
            skin(M, [[...add(hp, [-s * .15, .8, .1]), .85, 1], [...add(hp, [s * .2, 0, 0]), 1.35, 1.5], [...mid(hp, kn, .55), 1.15, 1.25], [...kn, .78, .84], [...mid(kn, hock, .45), .74, .82], [...hock, .46, .52], [...mid(hock, an, .55), .4, .44], [...an, .52, .5]], { n: 8, posts: 2 });
            const toe = [-.75, 0, .75].map(a => { const d = [S(a + s * .12), 0, -C(a + s * .12)], g = k => add(an, d, k), f = (k, h) => { const p = g(k); p[1] = Math.max(y * .55 + .06, ft[1] + h - roll * k * .5); return p; }, tip = f(1.62, .2); skin(M, [[...f(.05, .5), .36, .4], [...f(.75, .42), .3, .28], [...tip, .2, .18]], { n: 6, posts: 2 }); horn(M, [[...tip, .15], [...f(2.02, .24), .1], [...f(2.35, .02), .01]], { n: 4 }); return tip; });
            for (const [a, b] of [[0, 1], [1, 2]]) M.line([toe[a], add(mid(mid(toe[a], toe[b], .5), an, .3), [0, -.1, 0]), toe[b]], 0);
            horn(M, [[...add(an, [0, -.05, .3]), .2], [...add(ft, [0, .12, 1.15]), .01]], { n: 4 });
            // Arms: long and heavy, swinging as he comes; then held low and lifted slowly to the sky, calling.
            const sh = at(.86, s * 2.15, .1), swing = wave(step, 1, s * .25), rest = add(sh, [s * 1.35, -3.7 + .35 * swing, -2.2 - .9 * swing]), down = add(sh, [s * 2.4, -4, -1.5]), high = add(sh, [s * (2.9 + .3 * wave(call * 2 + (deed || 0) * 3, 1)), 3.7 + .5 * wave((deed || 0) * 3, 1, s * .1), -1.6]);
            const hand = mid(mid(rest, down, Math.max(low, call)), high, call), el = elbow(sh, hand, 2.75, 2.65, mid([s * .9, -.3, 1], [s, -.9, .3], call)), D = unit(less(hand, el)), side = unit(add([s * .2, 0, 1], D, -dot([s * .2, 0, 1], D)));
            skin(M, [[...add(sh, [-s * .9, .4, 0]), .85], [...add(sh, [s * .1, .15, 0]), 1.12, 1.16], [...mid(sh, el, .42), .86, .9], [...el, .6], [...mid(el, hand, .3), .74], [...mid(el, hand, .72), .52], [...hand, .36]], { n: 8, posts: 2, side });
            { const out = unit(cross(D, side)), g = dot(out, [s * .3, -1, .8]) > 0 ? 1 : -1; for (const [t, h] of [[.08, 1.5], [.36, 1.25]]) { const a = add(mid(el, hand, t), out, g * .55), b = add(mid(el, hand, t + .24), out, g * .5); leaf(M, [a, add(add(mid(el, hand, t - .06), out, g * (h + .2)), D, -.2), b], 11); } }      // fins on his forearms
            // A hand: a broad palm, four long jointed fingers and a thumb, each ending in a claw.
            const palm = mid([0, -.35, -1], [-s * .35, .2, -1], call), Pn = unit(add(palm, D, -dot(palm, D))), Px = cross(D, Pn), h = (a, b, c) => add(add(add(hand, D, a), Px, b), Pn, c), grip = mix(.62, .3, call) + .16 * wave(Q.show ? deed * 5 : u, 1, s * .2);
            skin(M, [[...h(-.1, 0, 0), .36, .3], [...h(.45, 0, 0), .62, .3], [...h(.95, 0, .02), .64, .24]], { n: 8, posts: 2, side: Px });
            for (let k = 0; k < 4; k++) { const b = (k - 1.5) * .36, sp = (k - 1.5) * .24, l = [1, 1.15, 1.1, .9][k], bend = (n, len) => [len * C(grip * n), len * S(grip * n)], j0 = [.9, b, 0], w1 = bend(.6, .75 * l), j1 = [j0[0] + w1[0], b + sp * .75, w1[1]], w2 = bend(1.7, .62 * l), j2 = [j1[0] + w2[0], j1[1] + sp * .4, j1[2] + w2[1]], w3 = bend(2.6, .62 * l), j3 = [j2[0] + w3[0], j2[1] + sp * .1, j2[2] + w3[1]];
                skin(M, [[...h(...j0), .19], [...h(...j1), .17], [...h(...j2), .12]], { n: 5, posts: 2, side: Px }); horn(M, [[...h(...j2), .12], [...h(...j3), .01]], { n: 4, side: Px }); }
            const inn = dot(Px, [-s, 0, 0]) > 0 ? 1 : -1, t0 = h(.35, inn * .5, .05), t1 = h(.75, inn * 1.02, .4), t2 = h(1.2, inn * 1.05, .85); skin(M, [[...t0, .2], [...t1, .15]], { n: 5, posts: 2, side: Pn }); horn(M, [[...t1, .13], [...t2, .01]], { n: 4, side: Pn });
            // Wings: folded high behind him as he walks, and opened over the whole sky when he stops.
            const root = at(.84, s * .85, 1.35), w = (fold, open) => add(root, mid([s * fold[0], fold[1], fold[2]], [s * open[0], open[1] + beat * open[0] * .12, open[2] - Math.abs(open[0]) * beat * .03], wide));
            const E = w([1.7, 3.1, 1.3], [3.4, 2.7, .9]), W = w([1.25, 5.6, 1.7], [6.1, 6, 1]), low2 = at(.2, s * .95, 1.6), tips = [w([2.5, 3.6, 2.4], [13.8, 6.6, 1.7]), w([2.9, 1.2, 2.8], [13, 1.4, 2.2]), w([2.7, -1, 2.8], [9.8, -2.6, 2.3]), w([1.9, -2.6, 2.5], [5.8, -4.6, 2])], bend = tips.map((p, i) => add(mid(W, p, .5), [s * mix(.35, .5, wide), mix(.3, .55, wide) * (i < 2 ? 1 : .4), .55]));
            skin(M, [[...root, .5], [...mid(root, E, .5), .4], [...E, .42], [...mid(E, W, .5), .3], [...W, .34]], { n: 6, posts: 2, ink: WING, side: [0, 0, 1] }); horn(M, [[...W, .24], [...add(W, [s * .1, .75, -.35]), .13], [...add(W, [s * .25, 1.15, -.95]), .01]], { n: 4 });
            tips.forEach((p, i) => skin(M, [[...W, .17], [...bend[i], .13], [...p, .03]], { n: 4, posts: 2, ink: WING, hoops: [1], side: [0, 0, 1] }));
            const sag = tips.map((p, i) => { const n = i < 3 ? tips[i + 1] : low2; return add(mid(p, n, .5), less(W, mid(p, n, .5)), .2); }), bone = i => i < 4 ? bend[i] : mid(W, low2, .5), P = [W, E, root, low2, ...tips, ...bend, bone(4), ...sag];
            M.line(tips.flatMap((p, i) => [p, sag[i]]).concat([low2]), WING); for (let i = 0; i < 4; i++) M.line([mid(bend[i], bone(i + 1), .5), sag[i]], WING);
            const T = []; for (let i = 0; i < 4; i++) { const a = 4 + i, b = i < 3 ? 5 + i : 3, ba = 8 + i, bb = 9 + i, m = 13 + i; T.push(0, ba, bb, ba, a, m, ba, m, bb, bb, m, b); } T.push(0, 12, 1, 1, 12, 3, 1, 3, 2); M.faces(P, T);
        }
    }
    // His head, on its neck: a great soft sac lolling back, slanting eyes under a heavy brow, and round his mouth the arms, which hang writhing until he roars and flings them wide.
    function head(M, u, deed) {
        const Q = stance(u, deed), open = Q.roar, puff = .06 * wave(Q.show ? deed * 6 : u * 2, 1);
        const sac = skin(M, curve([[0, 3.9, 3.35, .5, .45], [0, 4.05, 2.35, 1.4 + puff, 1.25], [0, 3.35, 1.15, 2.02 + puff, 1.8 + puff], [0, 2.05, .2, 1.95, 1.8], [0, .85, -.2, 1.42, 1.42], [0, -.25, -.35, 1.12, 1.12], [0, -1.05, -.2, .78, .8]], 2), { n: 12, posts: 2, side: [1, 0, 0] });
        const on = (k, a, m = 1.01) => { const q = Math.PI / 2 + a, j = Math.min(sac.length - 2, Math.floor(k)), f = k - j, A = sac[j], B = sac[j + 1], c = mid(A.c, B.c, f), N = unit(mid(A.N, B.N, f)); return add(add(c, A.X, C(q) * c[3] * m), N, S(q) * c[4] * m); };
        // which way is his face from the sac's middle?
        const F = Math.sign(on(7, 0)[2] - on(7, Math.PI)[2]) < 0 ? 0 : Math.PI, face = (k, a, m) => on(k, F + a, m);
        for (const s of [-1, 1]) {
            // brow: a thick ridge slanting down to the middle
            const B = [[6.75, .06, 1.02], [6.2, .4, 1.07], [5.75, .8, 1.04], [5.7, 1.2, .96]].map(([k, a, m]) => face(k, s * a, m)); skin(M, B.map((p, i) => [...p, [.26, .36, .3, .16][i]]), { n: 6, posts: 2, side: [s * .3, 1, 0] });
            // eyes
            const e = [[7.62, .2], [7.1, .42], [6.5, .86], [6.8, 1.02], [7.35, .86], [7.75, .5]].map(([k, a]) => face(k, s * a, 1.03)); M.line(e, 4, true); M.line([face(6.82, s * .64, 1.04), face(7.15, s * .72, 1.05), face(7.6, s * .6, 1.04), face(7.25, s * .52, 1.05)], 2, true); M.line([face(8.1, s * .3, 1.02), face(8.05, s * .7, 1.02), face(7.4, s * 1.2, 1.02)], 0);
            M.line([face(4.6, s * .35), face(3.6, s * .5), face(2.6, s * .42)], 0);      // veins over the sac
        }
        // The mouth: a ring of teeth.
        const mo = (a, r, z = 0) => [C(a) * r, -.62 + S(a) * r * .9, -1.42 - z], big = mix(.34, .82, open); M.line(Array.from({ length: 12 }, (_, i) => mo(i / 12 * TAU, big)), 2, true); M.line(Array.from({ length: 20 }, (_, i) => mo(i / 20 * TAU, i % 2 ? big * .52 : big * .98, .04)), 1, true); M.faces(Array.from({ length: 12 }, (_, i) => mo(i / 12 * TAU, big * 1.02, -.02)), Array.from({ length: 10 }, (_, i) => [0, i + 1, i + 2]).flat());
        // The arms of his face.
        const N = 9, w = Q.show ? deed * 6 : u * 2;
        for (let i = 0; i < N; i++) {
            const a = Math.PI / 2 + (i + .5) / N * TAU, over = Math.PI / 2 + mix(.19, .81, i / (N - 1)) * TAU, rx = C(a), ry = S(a), len = (3.9 + [1.2, .3, 1.5, .7, 1.9][i % 5]) * mix(1, .86, open), base = [rx * .72, -.55 + ry * .62, -1.12 - .1 * ry], hang = -Math.PI / 2 + clamp(rx, -1, 1) * .3, way = mix(hang, over - TAU, open), G = [C(way), S(way), 0], X = [-S(way), C(way), 0], n = 9, pts = [], r0 = .4 + .07 * (i % 3);
            let p = base.slice(); for (let k = 0; k <= n; k++) { const t = k / n; pts.push([...p, mix(r0, .05, Math.pow(t, .8))]); const turn = mix(ease(-.15, .34, t) * 1.5 + .15 * ry * ease(0, .3, t) - ease(.62, 1, t) * (1.5 + .6 * (i % 2)), ease(-.2, .4, t) * 1.15 - ease(.55, 1, t) * 2.1, open) + .3 * wave(w, 1, i * .37 - t * .7) * t, lat = (.2 + .75 * t) * wave(w, 1, i * .23 - t * .9) * .62 + mix(rx * .1, 0, open); const d = unit(add(add([0, 0, -C(turn)], G, S(turn)), X, lat * mix(1, .7, open) * (i % 2 ? 1 : -1))); p = add(p, d, len / n); }
            skin(M, pts, { n: 6, posts: 2, side: X, hoops: [1, 3, 5, 7], caps: [false, false] });
        }
    }
    pose('cthulhu', 32, (M, u) => body(M, u)); MODELS.cthulhu.stride = 2 * R / STAND; pose('cthulhuDeed', 88, (M, t) => body(M, 0, t)); pose('cthulhuHead', 32, (M, u) => head(M, u)); pose('cthulhuHeadDeed', 88, (M, t) => head(M, 0, t));
    BUILD.dreamer = { stance, neck: (u, deed) => stance(u, deed).at(1.12, 0, -.75) };

    // One of the great arms from below, ten high, bending over towards -z, its underside set with suckers.
    pose('deepArm', 24, (M, u) => {
        const n = 21, pts = []; let p = [0, -1.6, 0]; for (let k = 0; k <= n; k++) { const t = 1 - Math.pow(1 - k / n, 1.35); pts.push([...p, mix(1.12, .07, Math.pow(t, .85))]); const lean = -.28 + .5 * t + ease(.45, .8, t) * 1.05 + ease(.72, 1, t) * 2.3 + .16 * wave(u, 1, -t * .8), lat = .32 * wave(u, 1, .2 - t * 1.1) * (.2 + t); p = add(p, unit([lat, C(lean), -S(lean)]), 14.9 * (Math.pow(1 - k / n, 1.35) - Math.pow(Math.max(0, 1 - (k + 1) / n), 1.35))); }
        const L = skin(M, pts, { n: 8, posts: 2, side: [1, 0, 0], caps: [false, false] }), under = L.map(q => dot(q.N, [0, 0, -1]) + (q.T[2] < -.5 ? dot(q.N, [0, -1, 0]) : 0) > 0 ? 1 : -1);
        for (let k = 1; k < n - 3; k++) for (const s of [-1, 1]) { const q = L[k], r = q.c[3], c = add(add(q.c, q.N, under[k] * r * .93), q.X, s * r * .42), w = r * .3; M.line(Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU; return add(add(c, q.X, C(a) * w), q.T, S(a) * w); }), 6, true); }
    });
})();
