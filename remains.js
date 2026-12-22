'use strict';
// What is left of the giants of Boneyard: ribs and tusks as tall as houses, backbones half in the ground, great skulls, hands reaching up out of the earth.
// Models stand on y = 0 and face -z; whatever goes into the ground goes well below it. Clean lines only: a bone is a few long edges and its knuckles.
(() => {
    const { make, pose, stream } = BUILD, { limb, ball } = BUILD.kit, TAU = Math.PI * 2, S = Math.sin, C = Math.cos, WHITE = 1, RED = 2, GOLD = 4, CYAN = 5, mix = (a, b, k) => a + (b - a) * k, mixP = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), smooth = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
    // A long bone with a knuckle at either end; r is the thickness of its shaft.
    const bone = (M, a, b, r, o = {}) => limb(M, [[0, 1.15], [.07, 1.7], [.2, 1.05], [.5, .8], [.8, 1.05], [.93, 1.65], [1, 1.1]].map(([t, w]) => [...mixP(a, b, t), r * w]), o.ink || 0, { n: o.n || 6, posts: o.posts || 2, hoops: [1, 5] });
    // A smooth run of points through a few given ones.
    const flow = (pts, n) => Array.from({ length: n + 1 }, (_, k) => { const u = k / n * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(u)), f = u - i, P = j => pts[Math.max(0, Math.min(pts.length - 1, j))]; return P(0).map((_, q) => { const a = P(i - 1)[q], b = P(i)[q], c = P(i + 1)[q], d = P(i + 2)[q]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }); });

    // ---------- The skull ----------
    // A man's skull, one unit from its middle to its crown, looking along -z. It is a solid shape with its lines drawn on it by hand, and none of them cross the eyes, the nose or the teeth.
    const RINGS = [[1.02, .02, .02, .02], [.99, .3, .3, .36], [.86, .56, .53, .7], [.62, .72, .66, .93], [.36, .77, .7, 1], [.14, .75, .69, .97], [-.06, .72, .66, .88], [-.24, .66, .66, .66], [-.42, .5, .66, .4], [-.56, .39, .65, .2], [-.78, .35, .61, .08]];      // height, half width, how far forward, how far back
    const ring = y => { let i = 0; while (i < RINGS.length - 2 && RINGS[i + 1][0] > y) i++; const a = RINGS[i], b = RINGS[i + 1], k = Math.max(0, Math.min(1, (a[0] - y) / (a[0] - b[0]))); return [1, 2, 3].map(q => mix(a[q], b[q], k)); };
    const onSkull = (a, y, out = 0) => { const [w, f, b] = ring(y), s = S(a), c = C(a), e = .86, p = (v, q) => Math.sign(v) * Math.pow(Math.abs(v), q); return [p(s, e) * (w + out), y, -p(c, e) * ((c > 0 ? f : b) + out)]; };      // a is the way round, from the front
    const front = (x, y, out = .012) => { let lo = 0, hi = Math.PI / 2; const X = Math.abs(x); for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (onSkull(m, y)[0] < X) lo = m; else hi = m; } const p = onSkull(lo, y, out); return [Math.sign(x) * p[0], y, p[2]]; };
    const EYE = [[.12, .06], [.17, .2], [.32, .25], [.48, .2], [.55, .05], [.47, -.12], [.3, -.16], [.16, -.09]], NOSE = [[0, -.06], [.07, -.14], [.13, -.29], [.05, -.33], [0, -.28], [-.05, -.33], [-.13, -.29], [-.07, -.14]];
    const inEye = (x, y, m = 1.12) => { const dx = (Math.abs(x) - .335) / (.235 * m), dy = (y - .045) / (.225 * m); return dx * dx + dy * dy < 1; }, blank = p => p[2] < 0 && (inEye(p[0], p[1]) || Math.abs(p[0]) < .17 && p[1] < -.02 && p[1] > -.38 || Math.abs(p[0]) < .4 && p[1] < -.5);
    const skull = (M, o = {}) => {
        const N = 16, faces = RINGS.map(r => Array.from({ length: N }, (_, i) => onSkull(i / N * TAU, r[0]))); M.loft(faces, 0, { hoops: false, posts: 99 });
        const run = pts => { let r = []; for (const p of pts) { if (blank(p)) { if (r.length > 1) M.line(r, 0); r = []; } else r.push(p); } if (r.length > 1) M.line(r, 0); };
        for (const a of [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(k => k / 4 * TAU)) run(Array.from({ length: 25 }, (_, i) => onSkull(a, mix(1.02, -.5, i / 24), .006)));      // over the crown and down the sides
        for (const [y, from] of [[-.08, .42], [-.5, .36]]) run(Array.from({ length: 21 }, (_, i) => onSkull(mix(from, 1 - from, i / 20) * TAU, y, .006)));      // round the back of the base
        for (const y of [.86, .62, .38]) run(Array.from({ length: 33 }, (_, i) => onSkull(i / 32 * TAU, y, .006)));
        for (const s of [-1, 1]) { const E = EYE.map(([x, y]) => front(s * x, y, .02)); M.line(E, o.eye ?? 0, true);
            limb(M, [[s * .1, .2, -.7, .035], [s * .22, .3, -.71, .065], [s * .42, .33, -.63, .07], [s * .62, .22, -.45, .06], [s * .7, .08, -.24, .03]], 0, { n: 4, posts: 1, hoops: [2] });      // the brow
            limb(M, [[s * .26, -.26, -.67, .05], [s * .48, -.24, -.6, .085], [s * .7, -.16, -.36, .075], [s * .78, -.1, -.05, .05], [s * .74, -.06, .2, .03]], 0, { n: 4, posts: 1, hoops: [1, 2] }); }      // the cheekbone
        M.line(NOSE.map(([x, y]) => front(x, y, .02)), 0, true);
        for (const y of [-.5, -.76]) M.line(Array.from({ length: 11 }, (_, i) => front(mix(-.36, .36, i / 10), y, .02)), WHITE); for (let i = 0; i <= 8; i++) { const x = mix(-.34, .34, i / 8); M.line([front(x, -.5, .02), front(x, -.76, .02)], WHITE); }      // the upper teeth
    };
    // Its lower jaw, hinged at its own origin, which goes at JAW on the skull.
    const JAW = [0, -.2, .02], jawbone = M => {
        const U = [[.68, .06, 0], [.66, -.3, -.02], [.56, -.62, -.12], [.42, -.78, -.42], [.2, -.86, -.66], [0, -.88, -.7], [-.2, -.86, -.66], [-.42, -.78, -.42], [-.56, -.62, -.12], [-.66, -.3, -.02], [-.68, .06, 0]];
        M.loft(U.map(([x, y, z], i) => { const h = [.05, .1, .13, .15, .16, .16, .16, .15, .13, .1, .05][i], l = Math.hypot(x, z + .1) || 1, nx = x / l * .07, nz = (z + .1) / l * .07; return [[x - nx, y - h, z - nz], [x + nx, y - h, z + nz], [x + nx, y + h, z + nz], [x - nx, y + h, z - nz]]; }), 0, { hoops: [2, 5, 8], posts: 1 });
        const T = i => { const a = mix(-1, 1, i / 8), x = .34 * a; return [x, -.72 + .03 * a * a, -.73 + .16 * a * a]; }; for (const up of [0, .2]) M.line(Array.from({ length: 9 }, (_, i) => { const p = T(i); return [p[0], p[1] + up, p[2]]; }), WHITE); for (let i = 0; i <= 8; i++) { const p = T(i); M.line([p, [p[0], p[1] + .2, p[2]]], WHITE); } };
    BUILD.bones = { bone, flow, skull, jawbone, JAW, front, onSkull };
    make('giantSkull', M => skull(M)); make('giantJaw', M => jawbone(M)); MODELS.giantSkull.jaw = JAW; MODELS.giantSkull.eyes = [-1, 1].map(s => front(s * .335, .045, .05));
    // Two lying in the sand: one sunk to the cheeks and looking up a little, one on its side.
    const turned = (pts, tip, roll, up) => { const c = C(tip), s = S(tip), d = C(roll), e = S(roll); for (let i = 0; i < pts.length; i += 3) { let [x, y, z] = [pts[i], pts[i + 1], pts[i + 2]]; [y, z] = [y * c - z * s, y * s + z * c]; [x, y] = [x * d - y * e, x * e + y * d]; pts[i] = x; pts[i + 1] = y + up; pts[i + 2] = z; } };
    const sockets = []; [[.3, .12, .34], [-.1, 1.05, .52], [.16, -.42, .42]].forEach(([tip, roll, up], k) => make('sunkSkull' + k, M => { skull(M, { eye: 0 }); turned(M.p, tip, roll, up); const E = MODELS.giantSkull.eyes.flat(); turned(E, tip, roll, up); sockets[k] = [E.slice(0, 3), E.slice(3)]; })); sockets.forEach((e, k) => { MODELS['sunkSkull' + k].eyes = e; });

    // ---------- Ribs ----------
    // A chest half in the ground, thirty high at scale one: the backbone along the top, the ribs coming down round either side into the sand.
    const vertebra = (M, c, r, spike) => { const [x, y, z] = c; limb(M, [[x, y, z - r * .75, r * .8], [x, y, z - r * .5, r], [x, y, z + r * .5, r], [x, y, z + r * .75, r * .8]], 0, { n: 8, posts: 4, hoops: [1, 2] }); if (spike) { M.loft([[[x - r * .22, y + r * .8, z - r * .5], [x + r * .22, y + r * .8, z - r * .5], [x + r * .22, y + r * .8, z + r * .6], [x - r * .22, y + r * .8, z + r * .6]], [[x - r * .1, y + r * .8 + spike, z + r * .5], [x + r * .1, y + r * .8 + spike, z + r * .5], [x + r * .1, y + r * .8 + spike, z + r * 1.1], [x - r * .1, y + r * .8 + spike, z + r * 1.1]]], 0); } };
    const rib = (M, s, H, W, z, r, o = {}) => { const e = o.end ?? 1, P = flow([[s * 1, H, z, r * .9], [s * W * .5, H + W * .16, z + 1, r * 1.1], [s * W * .92, H * .82, z + 2, r * 1.05], [s * W * 1.04, H * .46, z + 2.6, r * .95], [s * W * .92, H * .12, z + 2.2, r * .85], [s * W * .74, -4, z + 1.4, r * .75]], 12); limb(M, e < 1 ? P.slice(0, Math.max(4, Math.round(13 * e))) : P, 0, { n: 4, posts: 1, hoops: e < 1 ? [0, Math.round(13 * e) - 1] : [4, 8] }); };
    [0, 1, 2].forEach(k => make('greatRibs' + k, M => { const r = stream(8100 + k * 7), n = [9, 7, 8][k], gap = 9.5, len = (n - 1) * gap;
        for (let i = 0; i < n; i++) { const u = i / (n - 1), z = u * len - len / 2, H = 30 * (.62 + .38 * S(Math.PI * (.12 + .78 * u))), W = 17 * (.6 + .4 * S(Math.PI * (.1 + .75 * u))); vertebra(M, [0, H, z], 2.1, 4 + 2 * S(Math.PI * u)); if (i < n - 1) vertebra(M, [0, mix(H, 30 * (.62 + .38 * S(Math.PI * (.12 + .78 * (i + 1) / (n - 1)))), .5), z + gap / 2], 1.9, 0);
            for (const s of [-1, 1]) if (r() > [0, .2, .1][k]) rib(M, s, H, W, z, .95, { end: r() < [.12, .3, .2][k] ? .35 + r() * .3 : 1 }); } }));
    // Ribs alone, standing out of the sand in two curving rows where the backbone has gone.
    [0, 1].forEach(k => make('ribRow' + k, M => { const r = stream(8200 + k), n = 7; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const u = i / (n - 1), z = (u - .5) * 58, H = 24 * (.55 + .45 * S(Math.PI * (.1 + .8 * u))) * (.85 + r() * .25), W = 15 * (.7 + .3 * S(Math.PI * u)); limb(M, flow([[s * W * .8, -4, z, 1.15], [s * W * 1.1, H * .35, z + r() * 1.5, 1.1], [s * W, H * .72, z + 1.5, .9], [s * W * .5, H * .98, z + 2.4, .6], [s * W * .2, H, z + 2.8, .2]], 10), 0, { n: 4, posts: 1, hoops: [3, 7] }); } }));
    // A tusk out of the ground, twenty high.
    [0, 1, 2].forEach(k => make('greatTusk' + k, M => { const b = [.9, 1.35, .55][k]; limb(M, flow([[0, -4, 0, 1.7], [0, 3, -1.2 * b, 1.6], [0, 9, -4.4 * b, 1.35], [0, 15, -7 * b, 1], [0, 19.6, -7.2 * b, .5], [0, 22, -5.4 * b, .04]], 12), 0, { n: 8, posts: 2, hoops: [3, 4, 7] }); }));
    // A backbone snaking in and out of the sand.
    [0, 1].forEach(k => make('spineRow' + k, M => { const n = 17, P = i => { const u = i / (n - 1); return [9 * S(u * (k ? 5.4 : 4)), 1.2 + 5.2 * S(u * Math.PI * (k ? 3 : 1) - (k ? .6 : 0)), (u - .5) * 92]; }; limb(M, Array.from({ length: n }, (_, i) => [...P(i), 1.9 * (1 - .028 * i)]), 0, { n: 6, posts: 2, hoops: false }); for (let i = 0; i < n; i++) { const c = P(i), r = 2.9 * (1 - .028 * i); if (c[1] < -3) continue; vertebra(M, c, r, 5.4 * (1 - .05 * i)); for (const s of [-1, 1]) limb(M, [[c[0] + s * r * .8, c[1] + r * .2, c[2], r * .3], [c[0] + s * r * 2.3, c[1] - r * .1, c[2] + r * .7, r * .16]], 0, { n: 4, posts: 1, hoops: [1] }); } }));

    // ---------- The hand ----------
    // A right hand from the wrist at its origin, fingers along +y, palm to -z; one unit is the length of the palm. curl 0 is open, 1 a fist.
    const hand = (M, at, curl = 0, spread = 1) => { const F = [[-.36, 1, .95, -.2], [-.12, 1.08, 1.08, -.05], [.12, 1.02, 1, .08], [.34, .9, .8, .24]];      // where each finger starts, how far up, how long, how it leans
        const J = []; for (const [x, y, l, lean] of F) { let p = [x, y, 0], a = -.08 + curl * .5; const pts = [p], tilt = lean * spread; for (const part of [.5, .34, .26]) { const L = l * part; p = [p[0] + S(tilt) * L * C(a), p[1] + C(a) * C(tilt) * L, p[2] - S(a) * L]; pts.push(p); a += .12 + curl * 1.25; } J.push([[x * .5, .16, 0], ...pts]); }
        { let p = [-.3, .3, -.04]; const pts = [[-.16, .1, 0], p]; let a = 1.05 * spread - curl * .4, b = .25 + curl * .5; for (const L of [.42, .36, .28]) { p = [p[0] - S(a) * C(b) * L, p[1] + C(a) * C(b) * L, p[2] - S(b) * L]; pts.push(p); a -= .22; b += .1 + curl * .6; } J.push(pts); }
        for (const x of [-.16, 0, .16]) ball(M, at([x, .02, 0]).slice(0, 3), at.size * .1, 0, 5);
        for (const pts of J) for (let i = 0; i < pts.length - 1; i++) { const a = at(pts[i]), b = at(pts[i + 1]), w = at.size * [.07, .075, .062, .052, .045][i]; if (i < pts.length - 2) bone(M, a, b, w, { n: 4, posts: 1 }); else limb(M, [[...a, w * 1.2], [...mixP(a, b, .6), w * .9], [...b, .01]], 0, { n: 4, posts: 1, hoops: [0] }); } };
    BUILD.bones.hand = hand; BUILD.bones.vertebra = vertebra;
    // One reaching up out of the ground, twenty odd high, and its other clutching at the sky.
    [0, .32].forEach((curl, k) => make('graspHand' + k, M => { const s = 11, at = p => [p[0] * s, p[1] * s + 9, p[2] * s]; at.size = s; hand(M, at, curl, k ? 1.25 : 1); for (const x of [-1.7, 1.7]) bone(M, [x * 1.5, -9, 1], [x, 9, 0], 1, { n: 6 }); }));
    // A dead tree the size these ones need: a bare trunk and a few heavy crooked arms.
    [0, 1].forEach(k => make('gallowsTree' + k, M => { const r = stream(8300 + k * 5), grow = (p, d, l, w, deep) => { const q = p.map((v, i) => v + d[i] * l), m = p.map((v, i) => v + d[i] * l * .5 + (i === 1 ? 0 : (r() - .5) * l * .22)); limb(M, [[...p, w], [...m, w * .82], [...q, deep ? w * .62 : .03]], 0, { n: 5, posts: deep > 1 ? 1 : 2, hoops: [0] }); if (deep) { const n = deep > 2 ? 3 : 2, a0 = r() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU + r() * .6, t = .55 + r() * .5, e = [d[0] * .45 + C(a) * t, d[1] * .45 + .35 + r() * .3, d[2] * .45 + S(a) * t], L = Math.hypot(...e); grow(q, e.map(v => v / L), l * (.62 + r() * .2), w * .6, deep - 1); } } }; grow([0, -1, 0], [.08 * (k ? 1 : -1), .99, .05], 9, 1.05, 3); }));
})();
