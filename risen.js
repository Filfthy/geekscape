'use strict';
// The giant who will not lie down: a man's bones, seventeen times over a skull's half-width, in the pieces that move. His chest faces down (-y) with the neck towards -z; arm bones run from the joint towards -z.
(() => {
    const { make, pose, stream } = BUILD, { limb, ball } = BUILD.kit, { bone, flow, hand } = BUILD.bones, TAU = Math.PI * 2, S = Math.sin, C = Math.cos, mix = (a, b, k) => a + (b - a) * k;
    const back = (M, z, y, r, spike) => { limb(M, [[0, y, z - r * .8, r * .8], [0, y, z - r * .5, r], [0, y, z + r * .5, r], [0, y, z + r * .8, r * .8]], 0, { n: 7, posts: 2, hoops: [1, 2] }); M.loft([[[-r * .2, y + r * .8, z - r * .4], [r * .2, y + r * .8, z - r * .4], [r * .2, y + r * .8, z + r * .6], [-r * .2, y + r * .8, z + r * .6]], [[-r * .1, y + r * .8 + spike, z + r * .6], [r * .1, y + r * .8 + spike, z + r * .6], [r * .1, y + r * .8 + spike, z + r * 1.1], [-r * .1, y + r * .8 + spike, z + r * 1.1]]], 0, { hoops: [1], posts: 1 }); };
    make('risenVert', M => { back(M, 0, 0, 4.4, 5); for (const s of [-1, 1]) limb(M, [[s * 3.4, .6, 0, 1.3], [s * 8.6, 0, 1.6, .5]], 0, { n: 4, posts: 1, hoops: [1] }); });
    // The chest: ten pairs of ribs round to the breastbone, collarbones and shoulder blades.
    make('risenChest', M => {
        const N = 10, Z = i => mix(-22, 25, i / 9), W = [11, 16, 19.5, 22, 23.5, 24, 23.5, 22, 19, 14], D = [13, 17, 20, 22.5, 24, 24.5, 24, 21, 15, 9];
        for (let i = 0; i < N; i++) { back(M, Z(i), 0, 3.7, 4.4); const w = W[i], d = D[i], z = Z(i), end = i < 7 ? [2.6, -d, z + 3 - i * 1.1] : [w * .62, -d * 1.05, z + 7];
            for (const s of [-1, 1]) limb(M, flow([[s * 2, .6, z, 1.1], [s * w * .55, 1.6, z + 2.4, 1.5], [s * w * .97, -d * .34, z + 6, 1.5], [s * w * .84, -d * .78, z + 8.4, 1.35], [s * end[0], end[1], end[2] + 2, 1]], 9), 0, { n: 4, posts: 1, hoops: [3, 6, 9] }); }
        M.loft([[-22, 4.4, -11.6], [-15, 3.4, -15.6], [-4, 3, -20.6], [6, 3.2, -24], [13, 1, -25]].map(([z, w, y]) => [[-w, y + .8, z], [w, y + .8, z], [w, y - 1, z], [-w, y - 1, z]]), 0, { hoops: [0, 1, 2, 3, 4], posts: 1 });      // the breastbone
        for (const s of [-1, 1]) { bone(M, [s * 3.6, -11.4, -22], [s * 27, 0, -19], 1.5, { n: 6 });      // the collarbone
            M.loft([[[s * 9, 3.4, -17], [s * 26, 2.4, -20], [s * 25, 2, -13], [s * 13, 4, 12]], [[s * 9, 5.2, -17], [s * 27, 4.4, -20], [s * 25.6, 3.8, -13], [s * 13, 5.6, 12]]], 0, { posts: 1 }); ball(M, [s * 28, 0, -17], 3.3, 0, 7); } });      // the shoulder blade, and the ball of the joint
    MODELS.risenChest.neck = [0, 1, -26]; MODELS.risenChest.waist = [0, 0, 29]; MODELS.risenChest.arm = [28, 0, -17];
    make('risenHips', M => { back(M, -8, 9, 4.6, 4); limb(M, [[0, 8, -4, 5], [0, 6, 6, 5.4], [0, 1, 14, 3]], 0, { n: 7, posts: 2, hoops: [1] }); for (const s of [-1, 1]) { const P = (x, y, z) => [s * x, y, z]; M.loft([[P(4, 10, -4), P(20, 12, -15), P(27, 2, -9), P(24, -9, 1), P(13, -12, 7), P(4, 4, 11)], [P(4, 7, -3), P(18.5, 8.6, -13), P(24.4, 0, -8), P(21.6, -9, 1.6), P(12, -10, 6), P(4, 1, 10)]], 0, { posts: 1 }); bone(M, P(23, -5, 2), P(34, -40, -4), 2.8, { n: 6 }); } });
    make('risenUpper', M => { ball(M, [0, 0, -.4], 3.5, 0, 7); bone(M, [0, 0, 0], [0, 0, -48], 2.5, { n: 7 }); });
    make('risenFore', M => { ball(M, [0, 0, 0], 3.1, 0, 7); bone(M, [-1.7, 0, 0], [-1.9, 0, -41], 1.6, { n: 6 }); bone(M, [1.7, .4, 0], [1.9, .2, -41], 1.35, { n: 6 }); });
    // The hands: fingers towards -z, palm down, from open at frame 0 to a claw half way round and back.
    [-1, 1].forEach(s => pose(s < 0 ? 'risenHandL' : 'risenHandR', 12, (M, u) => { const Q = 15, at = p => [s * p[0] * Q, p[2] * Q, -p[1] * Q]; at.size = Q; hand(M, at, .06 + .62 * (1 - C(u * TAU)) / 2, 1.1); ball(M, [0, 0, .5], 3, 0, 6); }));
    // The ground he has broken out of: slabs of crust thrown up round a hole.
    make('risenEarth', M => { const r = stream(8400); for (let i = 0; i < 13; i++) { const a = (i + r() * .4) / 13 * TAU, R = 30 + r() * 7, w = 6 + r() * 4, h = 9 + r() * 10, l = 5 + r() * 5, c = C(a), s = S(a), P = (d, o, y) => [c * d - s * o, y, s * d + c * o]; M.loft([[P(R, -w, -4), P(R, w, -4), P(R + 5, w * .9, -4), P(R + 5, -w * .9, -4)], [P(R + l, -w * .5, h), P(R + l, w * .6, h * .8), P(R + l + 4, w * .5, h * .8), P(R + l + 4, -w * .4, h)]], 0, { posts: 1 }); } });
})();
