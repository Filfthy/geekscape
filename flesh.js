'use strict';
// Flesh and blood: what every living creature is made from. A skin drawn over a spine, legs that bend at the joints a real one has, and feet that stay where they are put.
// Everything faces -z and stands on y = 0. u is how far through a step it is, 0 to 1.
(() => {
    const TAU = Math.PI * 2, S = Math.sin, C = Math.cos, mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wave = (u, n = 1, p = 0) => S((u * n + p) * TAU);
    const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
    // A smooth line through these points, m pieces to each stretch. Anything beyond x, y, z (how thick it is) is smoothed along with them.
    const curve = (P, m) => { const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < m; k++) { const t = k / m; out.push(b.map((v, j) => .5 * (2 * v + (c[j] - a[j]) * t + (2 * a[j] - 5 * v + 4 * c[j] - d[j]) * t * t + (3 * v - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } out.push(P[P.length - 1].slice()); return out; };
    // The way a path lies at each of its points: along it, to its side and out of its back. side is roughly which way its side is to be: any way but along the path.
    const lie = (pts, side = [1, 0, 0]) => pts.map((p, i) => { const T = unit(less(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), X = unit(add(side, T, -dot(side, T))); return { c: p, T, X, N: cross(T, X) }; });
    // Skin over a path of [x, y, z, half its width, half its depth]. For a body laid out from head to tail its back is up; for a leg going down, its back is behind.
    // press squeezes a section out of round: given its angle, 0 at the side and a quarter turn at the back, how far out to go.
    const skin = (M, pts, { n = 8, ink = 0, side, posts = true, hoops = true, caps = [true, true], press } = {}) => { const L = lie(pts, side); M.loft(L.map(({ c, X, N }, k) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU, g = press ? press(q, k / (pts.length - 1)) : 1, a = C(q) * c[3] * g, b = S(q) * (c[4] ?? c[3]) * g; return [c[0] + X[0] * a + N[0] * b, c[1] + X[1] * a + N[1] * b, c[2] + X[2] * a + N[2] * b]; })), ink, { hoops, posts, caps }); return L; };
    // Where a foot is: standing for part of the step and going back under the body, then lifted and swung forward. Gives how high, how far back, and how far through the swing.
    const tread = (u, at, R, lift, stand = .6) => { const w = ((u + at) % 1 + 1) % 1; if (w < stand) return [0, -R + w / stand * 2 * R, 0]; const q = (w - stand) / (1 - stand), e = q * q * (3 - 2 * q); return [S(q * Math.PI) * lift, R - e * 2 * R, q]; };
    // The joint between two bones reaching from a to b, bent forward (1) or back (-1).
    const joint = (a, b, l1, l2, way = 1) => { const dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dy, dz) || 1, d = clamp(l, Math.abs(l1 - l2) * 1.02, (l1 + l2) * .998), k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)) * way, y = dy / l, z = dz / l; return [mix(a[0], b[0], l1 / (l1 + l2)), a[1] + y * k + z * -h, a[2] + z * k + y * h]; };
    // The same for an arm, which may bend any way: toward pole.
    const elbow = (a, b, l1, l2, pole) => { const D = less(b, a), l = Math.hypot(...D) || 1, d = clamp(l, Math.abs(l1 - l2) * 1.02, (l1 + l2) * .998), k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), T = D.map(v => v / l), P = unit(add(pole, T, -dot(pole, T))); return add(add(a, T, k), P, h); };
    // A horn, claw, tusk or tooth: a curve coming to a point.
    const horn = (M, pts, { n = 5, ink = 1, side, posts = true, m = 0, hoops } = {}) => { const P = m ? curve(pts, m) : pts; skin(M, P, { n, ink, side, posts, hoops: hoops ?? P.map((_, i) => i).filter(i => i < P.length - 1), caps: [true, false] }); };
    // A flat shape with both its sides solid, for ears, fins and plates.
    const leaf = (M, pts, ink = 0) => { const n = pts.length, at = M.p.length / 3; M.line(pts, ink, true); for (let i = 1; i < n - 1; i++) M.t.push(at, at + i, at + i + 1); };
    // A wing's or a jaw's row of teeth: along a line, n of them, each hanging by d.
    const teeth = (M, a, d, n, ink = 1) => { const out = []; for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2) * (a.length - 1), j = Math.min(a.length - 2, Math.floor(t)), f = t - j, p = add(a[j], less(a[j + 1], a[j]), f); out.push(i % 2 ? add(p, d, .6 + .4 * ((i >> 1) % 2)) : p); } M.line(out, ink); };
    BUILD.flesh = { curve, lie, skin, tread, joint, elbow, horn, leaf, teeth, add, less, dot, cross, unit, mix, clamp, wave, TAU };
})();
