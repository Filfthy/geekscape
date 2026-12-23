'use strict';
// Tall tales of the west: a hare with antlers, and the riders who drive a burning herd across the sky for ever.
(() => {
    const { pose } = BUILD, { skin, horn, leaf, add, mix, clamp, wave, TAU } = BUILD.flesh, S = Math.sin, C = Math.cos, Q0 = BUILD.beast, WHITE = 1, RED = 2, GOLD = 4, PINK = 6, ORANGE = 8, BROWN = 10;
    const both = f => { f(-1); f(1); };
    // ---------- The jackalope ----------
    const HARE = { gait: 'bound', R: .5, lift: .34, bob: .16, pitch: .2, flex: .3, foot: 'paw', nod: .03, n: 12, trunk: [[-.66, .87, .13, .17], [-.54, .86, .21, .26], [-.34, .84, .27, .32], [-.08, .82, .31, .37], [.18, .81, .35, .42], [.44, .8, .38, .46], [.67, .75, .34, .41], [.82, .69, .24, .28], [.93, .64, .1, .12]],
        fore: { x: .15, y: .7, z: -.36, r: .07, h: .11, long: .2, wide: .1, top: .12 }, hind: { x: .25, y: .72, z: .55, r: .1, h: .11, long: .44, wide: .12, k: 1.25, lean: .8, a: .3, slack: 1.12, top: .13 },
        head: { y: 1.06, z: -.7, tilt: .1, rings: [[.18, -.03, .13, .15], [.04, .02, .2, .22], [-.1, .03, .22, .23], [-.22, 0, .18, .18], [-.32, -.04, .13, .13], [-.4, -.06, .07, .08]], n: 10 } };
    Q0.herd('jackalope', 16, 3.6, (M, u) => { const Q = Q0.beast(M, u, HARE), { H, B, on } = Q, f = .12 * wave(u, 1, .6);
        both(s => { leaf(M, [[.07, .16, .06], [.13, .5 + f, .26], [.24, .92 + f, .5], [.35, .98 + f, .56], [.37, .6 + f, .36], [.2, .13, .13]].map(([x, y, z]) => H(s * x, y, z)), 0); M.line([H(s * .13, .2, .09), H(s * .24, .55 + f, .3), H(s * .31, .88 + f, .5)], PINK);
            // the antlers: a beam that goes back, out and then up, and four points on each
            const beam = [[.07, .2, -.04, .05], [.14, .46, .02, .046], [.3, .74, .1, .04], [.42, 1.06, .06, .03], [.44, 1.42, -.06, .008]], tine = (a, b, r) => horn(M, [[...H(s * a[0], a[1], a[2]), r], [...H(s * (a[0] + b[0]) / 2 + s * .02, (a[1] + b[1]) / 2 + .02, (a[2] + b[2]) / 2 - .03), r * .75], [...H(s * b[0], b[1], b[2]), .006]], { n: 5, ink: GOLD }); horn(M, beam.map(([x, y, z, r]) => [...H(s * x, y, z), r]), { n: 6, ink: GOLD }); tine([.12, .38, 0], [.13, .58, -.34], .036); tine([.24, .64, .07], [.2, .92, -.26], .034); tine([.36, .88, .09], [.62, 1.2, .02], .03); tine([.41, 1.02, .07], [.36, 1.34, .3], .026);
            for (const y of [-.05, -.085, -.12]) M.line([H(s * .07, y, -.37), H(s * .38, y * 1.9 + .06, -.3)], WHITE); M.line([H(s * .045, -.135, -.4), H(s * .03, -.22, -.39), H(s * .004, -.22, -.39), H(s * .004, -.135, -.405)], WHITE); });
        Q.eye(.19, .06, -.17, .06, 2); M.line([H(-.04, -.02, -.41), H(.04, -.02, -.41), H(0, -.08, -.42)], PINK, true);
        // rows of fur along him, a white belly, and a white tail
        for (const [k, n, q0] of [[1.4, 5, .2], [2.6, 6, 0], [3.8, 6, .25], [5, 6, 0], [6, 5, .2]]) for (let i = 0; i < n; i++) { const a = -1.15 + (i + .5 + q0) / n * 2.3; M.line([on(k, a - .1, 1.01), on(k + .32, a, 1.05), on(k, a + .1, 1.01)], 0); } for (const [k, a] of [[1.6, 2.5], [2.8, 2.7], [4.2, 2.6], [1.6, -2.5], [2.8, -2.7], [4.2, -2.6]]) M.line([on(k, a, 1.015), on(k + .7, a + .15 * Math.sign(a), 1.02), on(k + 1.3, a, 1.015)], WHITE);
        const t = B([0, .86, .96]); skin(M, [[...add(t, [0, -.1, -.08]), .08], [...t, .17], [...add(t, [0, .09, .12]), .15], [...add(t, [0, .15, .24]), .05]], { n: 8, posts: true, ink: 1 }); }, [1, .5, .12]);

    // ---------- The riders ----------
    // A horse with a burning mane, a dead man in a good hat, and a rope going round over his head once in every stride.
    pose('skyRider', 16, (M, u) => { BUILD.steed(M, u, { fire: true }); const y0 = 2.92 + .14 * wave(u, 1, .05), b = .09 * wave(u, 1, .1), hip = [0, y0 + .3 + b, .1], sh = [0, y0 + .86 + b * 1.3, -.12], head = [0, y0 + 1.22 + b * 1.4, -.24], fist = [.42, y0 + 1.68 + b, -.12];
        BUILD.cowboy(M, { hip, sh, head, feet: [[-.5, y0 - .62 + b * .4, -.2], [.5, y0 - .62 + b * .4, -.2]], hands: [[-.14, y0 + .52 + b, -.6], fist], pole: [[-.7, -.6, .5], [.8, .1, -.2]], inks: { coat: 0, legs: 0, boots: 1, face: WHITE }, hat: WHITE, tip: .12 }); both(s => { M.line(Array.from({ length: 6 }, (_, i) => { const q = i / 6 * TAU; return [head[0] + s * .075 + C(q) * .05, head[1] + .04 + S(q) * .055, head[2] - .19]; }), RED, true); }); for (let i = -2; i <= 2; i++) M.line([[head[0] + i * .035, head[1] - .08, head[2] - .165 + Math.abs(i) * .012], [head[0] + i * .035, head[1] - .15, head[2] - .14 + Math.abs(i) * .012]], RED);
        both(s => leaf(M, [[s * .12, y0 + 1, -.02], [s * .34, y0 + .8, .1], [s * .46, y0 + .3 + .1 * S(u * TAU), 1.05], [s * .15, y0 + .42 - .1 * S(u * TAU), 1.2]], 0));
        const a = u * TAU, c = [.3 + .5 * C(a), y0 + 3 + .12 * S(a * 2), -.2 + .5 * S(a)], loop = Array.from({ length: 16 }, (_, i) => { const q = i / 16 * TAU; return [c[0] + C(q) * 1.55, c[1] + .28 * S(q + a), c[2] + S(q) * 1.55]; }); M.line(loop, GOLD, true); M.line([fist, [fist[0] + .1 * C(a), fist[1] + .7, fist[2] + .1 * S(a)], loop[0]], GOLD); }); MODELS.skyRider.stride = MODELS.horse.stride;
})();
