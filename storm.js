'use strict';
// What goes round in the bone storm, who sits in the middle of it, and the pieces of the great scorpion that it leaves behind.
(() => {
    const { make, pose, tube, person } = BUILD, { limb } = BUILD.kit, { oxSkull } = BUILD.skeletons, TAU = Math.PI * 2, S = Math.sin, C = Math.cos, mix = (a, b, k) => a + (b - a) * k, ease = v => v * v * (3 - 2 * v);
    // ---------- Loose bones ----------
    const knuckled = (M, r, n, hoops, posts = 1) => limb(M, [[0, .9], [.03, 1.5], [.1, 1.7], [.2, 1.05], [.5, .8], [.8, 1.05], [.9, 1.6], [.97, 1.4], [1, .8]].map(([t, w]) => [0, 0, -t, r * w]), 0, { n, posts, hoops });
    make('stormBit0', M => limb(M, [[-.5, 1], [-.44, 1.8], [-.32, 1], [.32, 1], [.44, 1.8], [.5, 1]].map(([z, w]) => [0, 0, z, .06 * w]), 0, { n: 4, posts: 1, hoops: [1, 4] }));
    make('stormBit1', M => tube(M, [[-.5, -.28, 0, .03], [-.42, .1, .02, .05], [0, .3, 0, .055], [.42, .1, -.02, .045], [.52, -.2, 0, .015]], 0, 4, { hoops: false }));
    make('stormBit2', M => { limb(M, [[0, 0, .26, .17], [0, 0, 0, .13], [0, 0, -.26, .17]], 0, { n: 6, posts: 1, hoops: [0, 2] }); M.line([[0, .14, .2], [0, .62, .3], [0, .5, .02], [0, .13, -.12]], 0); for (const s of [-1, 1]) M.line([[s * .13, .04, .18], [s * .56, .16, .2], [s * .13, .04, -.1]], 0); });
    make('stormBit3', M => tube(M, [[0, 0, .6, .11], [0, -.16, .2, .1], [0, -.12, -.25, .075], [0, .16, -.62, .04], [0, .42, -.76, .005]], 0, 5, { hoops: [0, 1, 2], posts: 1 }));
    // ---------- The scorpion, each piece from its joint towards -z and one long ----------
    make('stormThigh', M => { knuckled(M, .078, 7, [0, 2, 4, 6, 8], 1); for (const t of [.3, .5, .7]) M.line([[0, .06, -t + .06], [0, .17, -t - .02], [0, .06, -t - .06]], 0); });
    make('stormShin', M => { knuckled(M, .06, 6, [0, 2, 6, 8], 1); for (const t of [.26, .42, .58, .74]) M.line([[0, .045, -t + .05], [0, .16, -t - .03], [0, .045, -t - .05]], 0); });
    make('stormFoot', M => { limb(M, [[0, 1], [.05, 1.6], [.14, 1.1], [.5, .8], [.85, .5], [1, .02]].map(([t, w]) => [0, 0, -t, .062 * w]), 0, { n: 6, posts: 1, hoops: [1, 2, 3, 4] }); for (const s of [-1, 1]) M.line([[s * .05, .01, -.3], [s * .17, .03, -.44], [s * .045, 0, -.46]], 0); });
    make('stormTail', M => { limb(M, [[0, .92], [.08, 1.15], [.3, .82], [.7, .82], [.92, 1.12], [1, .9]].map(([t, w]) => [0, 0, -t, .2 * w]), 0, { n: 7, posts: 1, hoops: [0, 1, 2, 3, 4, 5] }); M.faces([[0, .16, -.12], [0, .62, -.22], [0, .5, -.6], [0, .16, -.84]], [0, 1, 2, 0, 2, 3]); M.line([[0, .16, -.12], [0, .62, -.22], [0, .5, -.6], [0, .16, -.84]], 0); for (const s of [-1, 1]) { const P = [[s * .16, .02, -.2], [s * .56, .1, -.3], [s * .46, .02, -.56], [s * .16, 0, -.76]]; M.faces(P, [0, 1, 2, 0, 2, 3]); M.line(P, 0); } });
    make('stormSting', M => limb(M, [[0, 0, 0, .2], [0, .06, -.14, .32], [0, .08, -.42, .36], [0, 0, -.7, .27], [0, -.22, -.95, .17], [0, -.6, -1.14, .11], [0, -1.02, -1.16, .06], [0, -1.34, -1.02, .004]], 0, { n: 8, posts: 1, hoops: [0, 1, 2, 3, 4, 5, 6] }));
    // A length of its chest: three pairs of ribs down from the back to a breastbone, one half-width of it to the unit, .5 to -.5 long.
    make('stormChest', M => { limb(M, [[.52, .8], [.44, 1.1], [.3, .8], [0, .8], [-.3, .8], [-.44, 1.1], [-.52, .8]].map(([z, w]) => [0, 0, z, .14 * w]), 0, { n: 6, posts: 1, hoops: [0, 1, 5, 6] }); for (const z of [.33, 0, -.33]) { M.line([[0, .12, z + .1], [0, .5, z + .16], [0, .12, z - .1]], 0); for (const s of [-1, 1]) tube(M, [[s * .1, .02, z, .06], [s * .62, .16, z, .062], [s * 1.0, -.1, z - .02, .062], [s * .92, -.5, z - .05, .056], [s * .46, -.74, z - .07, .05], [s * .08, -.78, z - .08, .045]], 0, 4, { hoops: false }); }
        const B = z => [[-.13, -.74, z], [.13, -.74, z], [.16, -.84, z], [-.16, -.84, z]]; M.loft([B(.46), B(-.52)], 0, { hoops: true, posts: 1 }); });
    make('stormHead', M => { oxSkull(M, .72); for (const s of [-1, 1]) tube(M, [[s * .22, .2, -1.25, .1], [s * .5, .02, -1.55, .1], [s * .5, -.42, -1.8, .08], [s * .18, -.78, -1.86, .01]], 0, 5, { hoops: [0, 1, 2], posts: 1 }); }); MODELS.stormHead.eyes = [-1, 1].map(s => [s * .47, .66, -.05]);
    for (const [k, s] of [['L', -1], ['R', 1]]) {
        const fang = (M, a, l, d) => M.line([[a[0] - .0, a[1], a[2] + .05], [a[0] + d, a[1], a[2] - l * .3], [a[0], a[1], a[2] - .06]], 0);
        make('stormHand' + k, M => { limb(M, [[0, 0, 0, .1], [0, 0, -.06, .17], [s * .03, 0, -.22, .2], [s * .08, 0, -.4, .19], [s * .2, 0, -.58, .14], [s * .3, 0, -.82, .115], [s * .28, 0, -1.08, .08], [s * .12, 0, -1.34, .004]], 0, { n: 7, posts: 1, hoops: [0, 1, 2, 3, 4, 5, 6] }); for (let i = 0; i < 5; i++) fang(M, [s * (.13 + .05 * S(i / 4 * Math.PI)), 0, -.64 - i * .13], .2, -s * .09); });
        make('stormThumb' + k, M => { limb(M, [[0, 0, 0, .08], [-s * .03, 0, -.07, .12], [-s * .13, 0, -.3, .1], [-s * .13, 0, -.55, .07], [s * .02, 0, -.86, .004]], 0, { n: 6, posts: 1, hoops: [0, 1, 2, 3] }); for (let i = 0; i < 4; i++) fang(M, [-s * (.05 - .02 * i), 0, -.24 - i * .13], .2, s * .08); });
    }
    // ---------- Those who are not put out by it ----------
    // In a deck chair under a parasol, with a pot of tea: a sip, and then the cup held up to us as we go by.
    pose('stormTea', 32, (M, u) => {
        const v = u * 2 % 1, sip = u < .5 ? ease(Math.min(1, v * 4)) * ease(Math.min(1, (1 - v) * 4)) : 0, up = u >= .5 ? ease(Math.min(1, v * 4)) * ease(Math.min(1, (1 - v) * 4)) : 0, cup = [.36, .95, -.06].map((a, i) => a + ([.07, 1.28, .14][i] - a) * sip + ([.44, 1.42, .04][i] - a) * up);
        person(M, { hip: [0, .5, .1], lean: [0, .3], head: [.25 * S(u * TAU) - .3 * up, -.28 * sip + .06], hands: [[-.44, .8, .06], [cup[0], cup[1] + .02, cup[2] + .05]], feet: [[-.12, .12, -.74], [.16, .3 + .03 * S(u * TAU * 4), -.76]] });
        const ring = (y, r, z = cup) => Array.from({ length: 7 }, (_, i) => [z[0] + C(i / 7 * TAU) * r, z[1] + y, z[2] + S(i / 7 * TAU) * r]); M.loft([ring(0, .05), ring(.06, .08), ring(.13, .09)], 5, { posts: 1, hoops: [0, 2] }); M.line([[cup[0] + .08, cup[1] + .11, cup[2]], [cup[0] + .15, cup[1] + .08, cup[2]], [cup[0] + .07, cup[1] + .03, cup[2]]], 5);
        for (let i = 0; i < 2; i++) M.line([0, 1, 2, 3].map(j => [cup[0] + .03 * S(u * TAU * 3 + j * 1.6 + i * 2) + (i - .5) * .05, cup[1] + .17 + j * .07, cup[2]]), 1);
        // The chair: two frames that cross, and striped cloth between them.
        const W = .42, cloth = [[1.28, .72], [.92, .56], [.56, .36], [.38, .06], [.42, -.3], [.52, -.6]]; for (const s of [-1, 1]) { M.line([[s * W, .02, -.42], [s * W, 1.34, .76]], 4); M.line([[s * W, .02, .62], [s * W, .54, -.64]], 4); M.line([[s * W, .02, .62], [s * W, .82, .3]], 4); } for (const p of [[1.34, .76], [.54, -.64], [.02, -.42], [.02, .62]]) M.line([[-W, ...p], [W, ...p]], 4);
        for (let i = 0; i < 6; i++) { const x = -W * .92 + i / 5 * W * 1.84; M.line(cloth.map(([y, z]) => [x, y, z]), i % 2 ? 1 : 2); } const T = []; for (let i = 0; i < cloth.length - 1; i++) T.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); M.faces(cloth.flatMap(([y, z]) => [[-W * .95, y - .02, z], [W * .95, y - .02, z]]), T);
        // A parasol, and a little round table with the pot.
        const P = [-.78, 0, .5], top = [P[0] + .34, 2.75, P[2] - .2], rim = Array.from({ length: 10 }, (_, i) => [top[0] + C(i / 10 * TAU) * 1.12, 2.3 - .06 * S(u * TAU * 2 + i), top[2] + S(i / 10 * TAU) * 1.12]); M.line([P, top], 4); M.line(rim, 6, true); rim.forEach((p, i) => M.line([top, p], i % 2 ? 6 : 4)); M.faces([top, ...rim], rim.map((_, i) => [0, i + 1, (i + 1) % 10 + 1]).flat());
        const t = [.92, 0, -.3], disc = (y, r) => Array.from({ length: 9 }, (_, i) => [t[0] + C(i / 9 * TAU) * r, y, t[2] + S(i / 9 * TAU) * r]); M.loft([disc(.72, .34), disc(.76, .34)], 4, { posts: 3, hoops: true }); for (const a of [0, 2.1, 4.2]) M.line([[t[0], .72, t[2]], [t[0] + C(a) * .3, 0, t[2] + S(a) * .3]], 4); M.loft([disc(.76, .09), disc(.84, .16), disc(.96, .15), disc(1.04, .06)], 5, { posts: 3, hoops: true }); M.line([[t[0] - .15, .86, t[2]], [t[0] - .27, .95, t[2]], [t[0] - .31, 1.05, t[2]]], 5); M.line([[t[0] + .15, .98, t[2]], [t[0] + .27, .97, t[2]], [t[0] + .24, .86, t[2]], [t[0] + .15, .84, t[2]]], 5);
    });
    // Still pedalling.
    pose('stormRider', 24, (M, u) => {
        const A = [0, .8, -.2], B = [0, .25, .95], a = u * TAU, hoop = (c, r, n) => M.line(Array.from({ length: n }, (_, i) => [0, c[1] + S(i / n * TAU) * r, c[2] + C(i / n * TAU) * r]), 2, true); hoop(A, .8, 18); hoop(B, .25, 10); for (let i = 0; i < 8; i++) M.line([A, [0, A[1] + S(a + i / 8 * TAU) * .79, A[2] + C(a + i / 8 * TAU) * .79]], 4); for (let i = 0; i < 4; i++) M.line([B, [0, B[1] + S(a * 4 + i / 4 * TAU) * .24, B[2] + C(a * 4 + i / 4 * TAU) * .24]], 4);
        M.line([B, [0, .72, .88], [0, 1.3, .56], [0, 1.6, .12], [0, 1.62, -.16], A], 4); M.line([[-.3, 1.86, -.3], [.3, 1.86, -.3]], 4); M.line([[0, 1.62, -.16], [0, 1.86, -.3]], 4);
        const foot = s => { const c = a + (s > 0 ? 0 : Math.PI); return [s * .14, A[1] + S(c) * .15 + .08, A[2] + C(c) * .15]; }; person(M, { hip: [0, 1.68, .1], lean: [.03 * S(a), -.16], head: [.3 * S(a), .06 * S(a * 2)], hands: [[-.28, 1.88, -.3], [.28, 1.88, -.3]], feet: [foot(-1), foot(1)] });
        M.box(.02 * S(a), 2.68, -.09, .22, .3, .22, 1); M.line([[-.19, 2.68, -.28], [.19, 2.68, -.28], [.19, 2.68, .1], [-.19, 2.68, .1]], 1, true);
    });
})();
