'use strict';
// The planets: the shape of the ground, its colours, and what stands on it.
// Everything here comes from the planet's seed and a position, so any spot can be worked out
// on its own, in any order, and is always the same.
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const mix = (a, b, t) => a + (b - a) * t, HOUSED = /^(crystalHenge|geodeHalf|crystalVault0|leviathan|skullCairn|ossuary|spineTower|ribTower|femurTower|boneWall|boneGateway|boneKeep|crystalVault1|crystalVault2|crystalPylon|crystalHut|crystalTower|crystalLamp|geodeSlice|prismBeam|crystalSpire|fortGate|fortWall|fortTower|fortKeep|watchTower|hideTent|siegeTower|gearTower|gearWall|windingGear|escapement|flyball|bigWheel|cottage|terrace|shopRow|townHall|mill|boiler|house|hut|barn|farm|igloo|longhouse|chapel|church|inn)/;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;

const INK = { A: BUILD.BONE.map(v => v * 1.2), w: [1, 1, 1], r: [1, .12, .08], g: [.1, 1, .2], y: [1, .95, .15], c: [.1, .95, 1], m: [1, .15, 1], u: [.12, .5, 1], o: [1, .5, .08], t: [.04, .72, .46], b: [.62, .4, .22], n: [.06, .34, .62], v: [.66, .42, 1], k: [.98, .7, .56], h: [1, .98, .9], a: [.62, .7, .2], j: [1, .66, .1], q: [.95, .3, .08], d: [.86, .4, .24], e: [.12, .62, .3], l: [1, .8, .46], i: [.1, .78, .9], F: [.55, .84, 1], f: [1, .42, .5], s: [.04, .3, .95], z: [.56, .3, 1], Y: [.1, .5, .42], D: [.6, .55, .72] };      // D: Transylvania's grey-lilac dead wood      // Y: Transylvania's dark pine
// K: the Boneyard's hot orange
INK.V = [.62, .55, .68]; INK.Q = [.5, .84, .34];
// G: the mining moon's pale grey dust
INK.G = [.7, .74, .8]; INK.K = [1, .44, .12]; INK.B = [1, .86, .3]; INK.C = [.25, .95, .78]; INK.R = [1, .32, .3];      // Steampunk: the green land, bright brass, verdigris, red lacquer and brick

function hash(x, y, s) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function randomFrom(seed) { // a stream of numbers from 0 to 1
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function noise(x, y, s) { // smooth, -1 to 1
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const a = hash(ix, iy, s), b = hash(ix + 1, iy, s), c = hash(ix, iy + 1, s), d = hash(ix + 1, iy + 1, s);
    return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}
const ridge = (x, y, s) => 1 - Math.abs(noise(x, y, s));
// The land from the Boring Edition's free flight: mesas, scarps, craters, broken ridges and long deep canyons.
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
function landform(x, z, s) {
    let h = 2.3 * Math.sin(x * .0038 + z * .0013) + 1.85 * Math.cos(z * .0044 - x * .0011) + 1.2 * Math.sin((x - z) * .0026) + .48 * Math.sin(x * .016 + z * .01) + .32 * Math.sin(x * .027 - z * .02)
        + .78 * (Math.pow(Math.abs(Math.sin(x * .02 + z * .012)), 5) - .34) + .52 * (Math.pow(Math.abs(Math.sin(x * .014 - z * .023 + 1.2)), 6) - .31);
    const ix = Math.floor(x / 158), iz = Math.floor(z / 158);
    for (let i = ix - 1; i <= ix + 1; i++) for (let j = iz - 1; j <= iz + 1; j++) {
        const q = k => hash(i, j, s + k), type = q(11); if (type >= .96) continue;
        const dx = x - (i + .16 + q(29) * .68) * 158, dz = z - (j + .16 + q(43) * .68) * 158; if (dx * dx + dz * dz > 17000) continue;
        const a = q(59) * TAU, ca = Math.cos(a), sa = Math.sin(a), lx = dx * ca + dz * sa, lz = -dx * sa + dz * ca;
        if (type < .3) h += crater(dx, dz, 50 + q(71) * 52, 3.4 + q(83) * 3.8, 1.6 + q(97) * 2.6);
        else if (type < .57) { const d = Math.hypot(lx / (29 + q(71) * 32), lz / (25 + q(83) * 30)), H = 5.4 + q(97) * 6.9; h += d >= 1.18 ? 0 : d <= .5 ? H : d <= .88 ? H * (1 - ease((d - .5) / .38)) : H * .11 * Math.max(0, 1 - (d - .88) / .3) ** 2; }     // a mesa
        else if (type < .81) { // a scarp
            const L = 64 + q(71) * 62, w = 13 + q(83) * 13, H = 5.2 + q(97) * 5.4; if (Math.abs(lx) >= L || Math.abs(lz) >= w * 1.55) continue;
            const fade = ease(1 - Math.abs(lx) / L), shelf = lz <= -w * .5 ? 1 : lz < w * .08 ? 1 - ease((lz + w * .5) / (w * .58)) : 0, back = 1 - smooth(-w * 1.1, -w * 1.55, lz), foot = Math.max(0, 1 - Math.max(0, lz - w * .08) / (w * .44));
            h += H * fade * (shelf * back + .075 * foot * back);
        } else { // a broken ridge
            const L = 54 + q(71) * 52, w = 8 + q(83) * 10, d = Math.abs(lz) / w; if (Math.abs(lx) >= L || d >= 1.4) continue; const p = q(107) * TAU;
            h += (3.8 + q(97) * 5) * ease(1 - Math.abs(lx) / L) * (d < .38 ? 1 : 1 - ease((d - .38) / 1.02)) * clamp(.68 + .32 * Math.sin(lx * .055 + p) + .14 * Math.sin(lx * .11 - p * .7), .3, 1.05);
        }
    }
    return h;
}
// That land half as big again across and nearly twice as high, with rolling hills between, so there is always a rise ahead.
function country(x, z, s) { return landform(x / 1.4, z / 1.4, s) * 1.85 + noise(x / 170, z / 170, s + 5) * 10 + noise(x / 75, z / 75, s + 6) * 3.2; }
// Steep wooded hills standing up out of the swamp, kept back from the channels so there is always a way between them.
const KNOLL = 118;
function knoll(i, j, s) { const q = k => hash(i, j, s + k); if (q(401) > .62) return null; const x = (i + .2 + q(402) * .6) * KNOLL, z = (j + .2 + q(403) * .6) * KNOLL; if (Math.abs(noise(x / 210, z / 210, s + 3)) < .2) return null; return { x, z, r: 25 + q(404) * 25, h: 15 + q(405) * q(405) * 40 }; }
function knolls(x, z, s) { let h = 0; const ci = Math.floor(x / KNOLL), cj = Math.floor(z / KNOLL);
    for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const K = knoll(i, j, s); if (!K) continue; const dx = x - K.x, dz = z - K.z; if (dx * dx + dz * dz > K.r * K.r * 1.7) continue; const d = Math.hypot(dx, dz) / (K.r * (1 + .24 * noise(x / 24, z / 24, s + 8))); h = Math.max(h, K.h * (.82 * smooth(1, .5, d) + .18 * smooth(.6, 0, d))); } return h; }
function crater(dx, dz, r, depth, rim) { const q = Math.hypot(dx, dz) / r; if (q >= 1.16) return 0; const k = Math.max(0, 1 - Math.abs(q - .94) / .15); return (q < 1 ? -depth * Math.pow(1 - q * q, 1.65) : 0) + rim * k * k * (3 - 2 * k); }
function canyons(x, z, s) { // long winding cuts with stepped walls, a few of them very deep
    let h = 0; const ix = Math.floor(x / 560), iz = Math.floor(z / 560);
    for (let i = ix - 1; i <= ix + 1; i++) for (let j = iz - 1; j <= iz + 1; j++) {
        const r = k => hash(i, j, s + k); if (r(211) > .72) continue;
        const a = r(229) * TAU, ca = Math.cos(a), sa = Math.sin(a), dx = x - (i + .16 + r(223) * .68) * 560, dz = z - (j + .16 + r(227) * .68) * 560, lx = dx * ca + dz * sa, lz = -dx * sa + dz * ca, major = r(257) < .24;
        const L = major ? 430 + r(233) * 155 : 230 + r(233) * 175, along = Math.abs(lx) / L; if (along >= 1.1) continue;
        const w = major ? 52 + r(239) * 34 : 30 + r(239) * 25, p = r(251) * TAU, u = lx / L, q = Math.abs(lz - Math.sin(u * Math.PI * 1.55 + p) * w * .34 - Math.sin(u * Math.PI * 3.35 - p * .57) * w * .11) / w; if (q >= 1.02) continue;
        const cut = q <= .3 ? 1 : q <= .48 ? mix(1, .86, ease((q - .3) / .18)) : q <= .67 ? mix(.86, .61, ease((q - .48) / .19)) : .61 * (1 - ease((q - .67) / .35));
        h -= (major ? 28 + r(241) * 20 : 12 + r(241) * 11) * cut * (1 - ease((along - .84) / .26)) * (.91 + .09 * Math.sin(u * Math.PI * 5.2 + p * 1.7));
    }
    return h;
}
// The long winding dune crests from Vector Space's ground assault.
function fbm(x, y, s, n) { let sum = 0, amp = 1, total = 0; for (let k = 0; k < n; k++) { sum += (noise(x, y, s + k) * .5 + .5) * amp; total += amp; amp *= .5; x *= 2.03; y *= 2.03; } return sum / total; }
function dunes(x, z, s) { const c = .5 + .5 * Math.sin((x * .8 + z * .6) / 20 + fbm(x / 110, z / 110, s, 3) * 6 + s % 7); return 8 * c * c * c + 4 * smooth(.45, .85, fbm(x / 160, z / 160, s + 20, 2)); }

// Islands: broad ones with beaches all round and hills inside, some a ring of sand about a lagoon, and small ones scattered between. The sea bed shelves away from each.
function isles(x, z, s, o) {
    let h = o.deep + noise(x / 60, z / 60, s + 2) * 1.6; const wob = noise(x / 95, z / 95, s + 3) * .3 + noise(x / 33, z / 33, s + 4) * .1;
    for (const [C, share, r0, r1, big] of [[o.cell, o.share, o.r[0], o.r[1], true], [235, o.small, 18, 46, false]]) { const ci = Math.floor(x / C), cj = Math.floor(z / C), t = big ? 0 : 50;
        for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const q = k => hash(i, j, s + 600 + t + k); if (q(1) > share) continue; const r = r0 + q(2) * (r1 - r0), long = 1 + q(3) * .5, a = q(4) * TAU, dx = x - (i + .25 + q(5) * .5) * C, dz = z - (j + .25 + q(6) * .5) * C, c = Math.cos(a), n = Math.sin(a), d = Math.hypot((dx * c + dz * n) / long, -dx * n + dz * c) / r + wob; if (d > 1.5) continue;
            const W = o.water, kind = q(7); let y; if (big && kind > .78) y = W + (d < 1.02 ? 3.2 * Math.exp(-(((d - .82) / .13) ** 2)) - 2.6 * smooth(.82, .6, d) - .6 : -.6) - 5 * smooth(1, 1.4, d);      // an atoll
            else { const H = big ? (kind < .3 ? 36 + q(8) * 26 : 12 + q(8) * 18) : 2 + q(8) * 7; y = W - .9 + 2.6 * smooth(1, .88, d) - (o.deep < W - 1 ? (W - o.deep - 1) * smooth(1.02, 1.5, d) : 0) + H * Math.pow(smooth(.9, .05, d), kind < .3 ? 1.5 : 1) * (.72 + .28 * noise(x / 58, z / 58, s + 9)) + (d < .8 ? noise(x / 40, z / 40, s + 11) * 2.2 * smooth(.85, .6, d) : 0); if (big && kind < .3) y -= H * .5 * smooth(.13, .03, d); }
            h = Math.max(h, y); } }
    return h;
}

// ---------- Models made here ----------
// The rocks are the game's own rock, squashed and turned the way the Boring Edition scatters it, with faces so nothing shows through.
const asteroids = [], boulders = [], ROCK = MODELS.rock.p[0], SIDES = [0, 1, 2, 3, 4, 5].flatMap(i => { const j = (i + 1) % 6; return [i, j, 6 + j, i, 6 + j, 6 + i]; }).concat([1, 2, 3, 4].flatMap(i => [0, i, i + 1, 6, 6 + i, 7 + i]));
for (let k = 0; k < 8; k++) {
    const r = randomFrom(700 + k), m = [1.05 + r() * 1.25, .55 + r() * .62, .95 + r() * 1.1], a = (r() - .5) * .28, b = (r() - .5) * .24, p = [];
    for (let i = 0; i < 36; i += 3) { const x = ROCK[i] * m[0], y = ROCK[i + 1] * m[1], z = ROCK[i + 2] * m[2], y1 = y * Math.cos(a) - z * Math.sin(a), z1 = y * Math.sin(a) + z * Math.cos(a); p.push(x * Math.cos(b) - y1 * Math.sin(b), x * Math.sin(b) + y1 * Math.cos(b), z1); }
    MODELS['rock' + k] = { n: 12, p: [p], e: MODELS.rock.e, t: SIDES, c: 0 }; boulders.push('rock' + k);
}
for (let k = 0; k < 4; k++) {
    const r = randomFrom(700 + k);
    // Asteroids: an uneven twenty-sided lump.
    const g = 1.618, v = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(q => { const m = .42 + r() * .24; return q.map(c => c * m); });
    const f = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1], E = [];
    for (let i = 0; i < f.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) if (f[i + a] < f[i + b]) E.push(f[i + a], f[i + b], 0);
    MODELS['lump' + k] = { n: 12, p: [v.flat()], e: E, t: f, c: 0 }; asteroids.push('lump' + k);
}
// A real volcano: steep near the top and sweeping out at the foot, gullies down its sides, a broken crater and lava running down.
{
    const r = randomFrom(31), N = 30, R = 150, H = 78, levels = [0, .1, .22, .36, .52, .7, .86, 1], p = [], e = [], t = [], gully = Array.from({ length: N }, () => r() * 2 - 1), lava = { 4: 0, 13: 2, 14: 4, 23: 1 };
    const out = u => mix(1, .135, 1 - Math.pow(1 - u, 2.1));
    levels.forEach((u, l) => { for (let i = 0; i < N; i++) { const a = i / N * TAU, g = gully[i] * .5 + gully[(i + 1) % N] * .25, q = R * out(u) * (1 + g * .13 * (1 - u * .4) + .05 * Math.sin(a * 3 + 1)); p.push(Math.cos(a) * q, u * H * (1 + (l === 7 ? .07 * Math.sin(a * 2 + .6) + gully[i] * .035 : 0)) - (l ? 0 : 5), Math.sin(a) * q); } });
    for (let i = 0; i < N; i++) { const a = i / N * TAU; p.push(Math.cos(a) * R * .075, H * .88, Math.sin(a) * R * .075); }
    for (let l = 0; l < 8; l++) for (let i = 0; i < N; i++) { const A = l * N + i, B = l * N + (i + 1) % N, C = A + N, D = B + N; t.push(A, C, D, A, D, B); if (l) e.push(A, B, l === 7 ? 4 : 2); if (l < 7 ? (i % 2 === 0 || l < 5) && !(l < 1 && i % 2) : i % 3 === 0) e.push(A, C, l === 7 ? 4 : i in lava && l >= lava[i] ? 4 : 2); }
    MODELS.volcano = { n: p.length / 3, p: [p], e, t, c: 0 };
}
// Swamp growth. Tufts made of the game's own reed blades, leaning out from one root; and great dead trees standing on arched roots.
for (let k = 0; k < 5; k++) {
// Each blade is one line, bent over by its own weight, and here and there one with a head on it: drawn as solid blades, a bank of them was a bright green lump.
    const r = randomFrom(1200 + k), p = [], e = [], t = [], n = 7 + k % 3;
    for (let i = 0; i < n; i++) {
        const dir = i / n * TAU + r() * .7, out = .2 + r() * .55, tall = 3.4 + r() * 3.2, lean = .1 + r() * .3, at = p.length / 3, P = [0, .4, .75, 1].map(u => [out + lean * tall * u * u, tall * u - .3, 0]);
        for (const [d, h] of P) p.push(Math.cos(dir) * d, h, Math.sin(dir) * d); for (let j = 0; j < 3; j++) e.push(at + j, at + j + 1, 0);
        if (i % 3 === 0) { const q = p.length / 3, [d, h] = P[3], x = Math.cos(dir) * d, z = Math.sin(dir) * d; p.push(x - .16, h + .1, z, x - .16, h + 1.1, z, x + .16, h + 1.1, z, x + .16, h + .1, z); e.push(q, q + 1, 10, q + 1, q + 2, 10, q + 2, q + 3, 10, q + 3, q, 10); }
    }
    MODELS['tuft' + k] = { n: p.length / 3, p: [p], e, t, c: 0 };
}
// Pines: orange trunks, and a snowy set with white slopes over green hems.
for (const k of Object.keys(MODELS).filter(k => k.startsWith('pine'))) {
    const M = MODELS[k], p = M.p[0], bare = /Dead|Snapped|Fallen/.test(k), parent = Array.from({ length: M.n }, (_, i) => i), root = i => parent[i] === i ? i : parent[i] = root(parent[i]);
    for (let i = 0; i < M.e.length; i += 3) parent[root(M.e[i])] = root(M.e[i + 1]);
    let low = 0; for (let i = 0; i < M.n; i++) if (p[i * 3 + 1] < p[low * 3 + 1]) low = i;
    // The trunk stops just inside the lowest branches, or its top would show through the tree.
    if (!bare) { let hem = 1e9; for (let i = 0; i < M.n; i++) if (root(i) !== root(low)) hem = Math.min(hem, p[i * 3 + 1]); for (let i = 0; i < M.n; i++) if (root(i) === root(low)) p[i * 3 + 1] = Math.min(p[i * 3 + 1], hem + .12); }
    const snow = [...M.e];
    for (let i = 0; i < M.e.length; i += 3) { const a = M.e[i], b = M.e[i + 1]; if (bare || root(a) === root(low)) M.e[i + 2] = snow[i + 2] = 8; else snow[i + 2] = Math.abs(p[a * 3 + 1] - p[b * 3 + 1]) > .12 ? 1 : 3; }
    MODELS['snow' + k] = { ...M, e: snow, ...(M.gap ? { gap: M.gap.map(g => g * .28), solid: M.solid } : {}) };      // white, and in a wood of white the lines run together much sooner
}

// ---------- The kinds of country ----------
// height(x, z, seed), water level, scenery [model, how common, size, size spread, colour, big?], animals, landmarks, air.
// density is how many things try to grow on each patch, and clump how strongly they gather, with clearings between.
const PINES = [['pineTall', 5, 2.5, 1.3], ['pineBroad', 3, 2.4, 1.2], ['pineYoung', 2, 1.8, .9], ['pineDeadSparse', .35, 1.8, .6], ['pineLeaning', .2, 1.8, .5], ['pineSnappedTrunk', .2, 1.7, .5], ['pineFallenAcrossPath', .2, 1.7, .5]];
const rocks = (much, size, ink = 'p') => [...boulders.map(k => [k, much / 8, size, size * 1.4, ink]), ...Array.from({ length: 14 }, (_, i) => ['stack' + i, much / 420, .68, 1.05, ink, 4])];      // p: the planet's own colour
const crystalSet = ['cluster', 'obelisk', 'fan', 'burst'].flatMap((k, j) => [0, 1, 2, 3].map(i => ['crystal_' + k + i, [2.2, 2, .5, .6][j], [2.6, 3, 2, 2.2][j], .9, ['c', 'm', 'c', 'w'][i]]));
const DEEP = -165;      // how far down the bed of the sea lies
const COUNTRY = {
    prairie: { water: -12, wet: 'u', clump: .42, density: 8, height: (x, z, s) => country(x, z, s) + canyons(x, z, s) * .7,
        scenery: [['oak', 4, 1, .5, 'g'], ['pineTall', 2, 1.8, .9, 'g'], ['pineYoung', 2, 1.6, .8, 'g'], ...rocks(.9, .8)], animals: ['bison', 'horse', 'rabbit', 'fox', 'rabbit'], landmarks: ['stonehenge', 'village', 'city', 'wreck', 'village'], giant: ['colossus', 'colossus', 'dragon'], wyrm: 'g', balloons: true, air: 'birds' },
    forest: { water: -12, wet: 'u', clump: .2, density: 24, height: (x, z, s) => country(x, z, s) + canyons(x, z, s) * .6,
        scenery: PINES.map(p => [...p, 'g']), animals: ['reindeer', 'rabbit', 'wolf', 'fox', 'bison'], landmarks: ['station', 'village', 'stonehenge', 'wreck'], giant: ['colossus', 'colossus', 'dragon'], wyrm: 'g', balloons: true, air: 'birds' },
    highland: { water: -18, wet: 'c', clump: .45, density: 9, height: (x, z, s) => country(x, z, s) * 1.5 + canyons(x, z, s),
        scenery: [['pineTall', 4, 1.8, .9, 'g'], ['pineYoung', 2, 1.6, .8, 'g'], ...rocks(3, 1.1), ['spinifex', 1, .9, .5, 'y']], animals: ['llama', 'horse', 'wolf', 'rabbit'], landmarks: ['machuPicchu', 'pagodas', 'pagodas'], giant: ['lung', 'lung', 'lung', 'colossus', 'dragon'], wyrm: 'g', balloons: true, air: 'birds' },
    savanna: { water: -12, wet: 'u', clump: .42, density: 8, height: (x, z, s) => country(x, z, s) * .85 + canyons(x, z, s) * .6,
        scenery: [['acacia', 5, 1.2, .5, 'g'], ['spinifex', 5, .9, .5, 'y'], ...rocks(.8, .8, 'o')], animals: ['zebra', 'giraffe', 'elephant', 'giraffe', 'zebra'], landmarks: ['kilimanjaro', 'kraal'], giant: ['kraken', 'dragon'], wyrm: 'o', balloons: true, air: 'birds' },
    coast: { water: -7, wet: 'u', clump: .4, density: 11, height: (x, z, s) => country(x, z, s) * .9 + canyons(x, z, s) * .7,
        scenery: [['palm', 6, 1.15, .5, 'g'], ['spinifex', 2, .9, .4, 'g'], ...rocks(1, .9)], animals: ['horse', 'elephant'], landmarks: ['taj', 'lighthouse', 'kraal', 'city', 'lighthouse'], giant: ['kraken', 'whale'], balloons: true, air: 'birds' },
    desert: { water: -99, wet: 'c', clump: .5, density: 12,
        height: (x, z, s) => dunes(x, z, s) * (.35 + .65 * smooth(-.2, .3, noise(x / 420, z / 420, s + 31))) + country(x, z, s) * .8 + canyons(x, z, s) * .6,
        scenery: [['cactusSaguaro', 3, 1.5, .7, 'g'], ['cactusSaguaroOne', 2, 1.5, .7, 'g'], ['cactusOrgan', 1, 1.5, .6, 'g'], ['cactusPear', 1.2, 1.2, .5, 'g'], ['cactusBarrel', 1, 1.1, .5, 'g'], ['spinifex', 2, .8, .5, 'y'], ...rocks(2, .9, 'y')], animals: ['camel', 'camel', 'fox'], landmarks: ['giza', 'ksar', 'taj', 'giza', 'base', 'wreck'], giant: ['worm', 'worm', 'dragon'], wyrm: 'u' },
    canyon: { water: -99, wet: 'c', clump: .34, density: 9, height: (x, z, s) => country(x, z, s) * 1.15 + canyons(x, z, s) * 1.15,
        scenery: [...[0, 1, 2, 3, 4, 5].map(i => ['butte' + i, .42, .9, .7, 'o', 13]), ...[0, 1, 2, 3, 4].map(i => ['spire' + i, .2, .9, .5, 'o', 4]), ['cactusSaguaroOne', 1.2, 1.5, .7, 'g'], ['spinifex', 2, .8, .5, 'y'], ...rocks(3, 1.1, 'y')], animals: ['kangaroo', 'horse', 'kangaroo', 'raptor'], landmarks: ['monumentValley', 'ksar', 'base', 'uluru', 'wreck'], giant: ['worm', 'worm', 'dragon'], wyrm: 'u' },
    ice: { water: -12, wet: 'w', frozen: true, clump: .4, density: 10, height: (x, z, s) => country(x, z, s) * 1.1 + canyons(x, z, s) * .8,
        scenery: [...[0, 1, 2, 3, 4].flatMap(i => [['serac_clump' + i, 1.2, 1.2, .9, 'c'], ['serac_tower' + i, .6, 1.3, 1, 'c'], ['serac_band' + i, .6, 1.2, .8, 'c']])], animals: ['penguin', 'penguin', 'polarbear', 'polarbear', 'reindeer', 'wolf', 'mammoth', 'mammoth'], landmarks: ['base', 'station', 'base', 'wreck'], giant: ['mammoth', 'mammoth', 'dragon'], wyrm: 'w', air: 'snow', aurora: true },
    snowwood: { water: -13, wet: 'w', frozen: true, clump: .24, density: 22, height: (x, z, s) => country(x, z, s) + canyons(x, z, s) * .7,
        scenery: PINES.map(p => ['snow' + p[0], ...p.slice(1), 'w']), animals: ['reindeer', 'bison', 'wolf', 'rabbit', 'mammoth'], landmarks: ['village', 'station', 'wreck', 'village'], giant: ['mammoth', 'mammoth', 'dragon'], wyrm: 'w', air: 'snow', aurora: true },
    volcanic: { water: -13, wet: 'o', clump: .42, density: 13, fissures: true, height: (x, z, s) => country(x, z, s) * 1.35 + canyons(x, z, s) * .9,
        scenery: [['basalt2', .35, .55, .35, 'o'], ['basalt4', .4, .6, .35, 'o'], ['basalt1', .2, .5, .3, 'o'], ['blackSpire0', .9, .5, .35, 'V'], ['blackSpire1', .5, .42, .3, 'V'], ['pineDeadSparse', 1.6, 1.6, .6, 'o'], ['pineSnappedTrunk', 1, 1.6, .5, 'o'], ...rocks(2.4, 1, 'V')], animals: ['sauropod', 'trex', 'triceratops', 'stegosaur', 'raptor', 'stegosaur'], landmarks: ['volcano', 'fortressGate', 'warCamp', 'volcano', 'wreck', 'fortressGate', 'warCamp'], giant: ['serpent', 'dragon', 'devil', 'devil'], wyrm: 'r', birds: 'ptero', air: 'embers' },
    crystal: { water: -14, wet: 'c', clump: .5, density: 5, height: (x, z, s) => country(x, z, s) * 1.5 + canyons(x, z, s) * 1.25,
        scenery: crystalSet, animals: ['crystalStag', 'crystalStag', 'glassmanta', 'glassmanta'], landmarks: ['crystalVillage', 'geode', 'crystalHenge', 'crystalVillage', 'city', 'geode', 'crystalVillage', 'wreck', 'crystalHenge'], giant: ['crystalGolem', 'crystalGolem', 'jelly', 'crystalGolem', 'dragon'], wyrm: 'm', jellies: 1, aurora: true },
    // Still water winding between low islands, with the odd wooded rise. Plants only in clumps, most of the water left open.
    wetland: { water: -6, wet: 'n', clumps: true, density: 0, height: (x, z, s) => {
            const a = noise(x / 210, z / 210, s + 3), b = noise(x / 74, z / 74, s + 4), isle = Math.abs(a) * 1.15 + b * .42, rise = smooth(.1, .5, noise(x / 430, z / 430, s + 9));
            return -10.5 + 8.5 * smooth(.28, .62, isle) + rise * (14 * smooth(.3, .8, isle) + 5 * smooth(.1, .5, b)) + noise(x / 28, z / 28, s + 6) * .9 + knolls(x, z, s); },
        scenery: [['tuft0', 1, 1, 0, 't']], animals: ['manta', 'sauropod', 'manta', 'sauropod'], landmarks: ['stilts', 'wreck', 'stilts', 'mast'], giant: ['nessie', 'nessie', 'dragon'], wyrm: 'v', jellies: .4, air: 'birds', mist: true },
    // Pale sand over old bones: dunes and low hills, with everything that ever died here sticking out of it.
    bones: { water: -99, wet: 'c', clump: .55, density: 4, height: (x, z, s) => dunes(x, z, s) * .55 * smooth(-.3, .3, noise(x / 420, z / 420, s + 31)) + country(x, z, s) * .85 + canyons(x, z, s) * .5,
        scenery: [['longBone0', .6, 2, .9, 'h'], ['longBone1', .5, 1.8, .7, 'h'], ['longBone2', .5, 1.9, .8, 'h'], ['loneSkull0', .4, 1.9, .8, 'h'], ['loneSkull1', .5, 1.8, .6, 'h'], ['ribs0', .7, 1.6, .6, 'h', 4], ['ribs1', .4, 1.7, .6, 'h', 6], ['ribs2', .6, 1.6, .5, 'h', 5], ['skullCairn', .25, 1.4, .4, 'h'], ...[0, 1, 2].map(i => ['deadwood' + i, 1, 1.1, .7, 'z']), ['spinifex', 1.6, .8, .5, 'y'], ...rocks(2, .9)],
        animals: ['boneMammoth', 'boneRaptor', 'boneOx', 'boneMammoth', 'scorpion', 'boneRaptor'], landmarks: ['boneCity', 'boneCastle', 'leviathan', 'boneCity', 'ossuary', 'greatSkull', 'boneCity', 'boneCastle', 'hornSkull', 'leviathan', 'boneCity', 'ossuary'], giant: ['boneRex', 'boneBronto', 'boneWorm', 'boneMammoth', 'boneBronto', 'boneWorm'], wyrm: 'h', birds: 'vulture' },
    badlands: { water: -99, wet: 'c', clump: .42, density: 8, height: (x, z, s) => country(x, z, s) * 1.25 + canyons(x, z, s) * .9 + Math.abs(noise(x / 46, z / 46, s + 12)) * 3,
        scenery: [...[0, 1, 2, 3].map(i => ['hoodoo' + i, .5, .55, .5, 'p', 3]), ['fossilCliff0', .16, .75, .5, 'p', 13], ['fossilCliff1', .16, .75, .5, 'p', 17], ['fossil0', .7, .8, .9, 'p'], ['fossil1', .5, .8, .7, 'p'], ['fossil2', .5, .8, .7, 'p'], ['longBone1', .8, .9, .6, 'h'], ['longBone2', .8, 1, .7, 'h'], ['loneSkull1', .6, .9, .5, 'h'], ...[0, 1, 2].map(i => ['deadwood' + i, .8, 1.1, .6, 'z']), ...rocks(2.4, 1)],
        animals: ['scorpion', 'boneRaptor', 'boneOx', 'boneMammoth'], landmarks: ['greatSkull', 'tuskRing', 'leviathan', 'ksar', 'hornSkull'], giant: ['boneRex', 'boneBronto', 'boneMammoth'], wyrm: 'h', birds: 'vulture' },
    // Woods in their autumn colours, with lakes between; and older, darker woods where the trunks are as wide as houses.
    autumn: { water: -7, wet: 'u', clump: .3, density: 17, fall: true, air: 'leaves', bridge: 'coveredBridge', height: (x, z, s) => country(x, z, s) * .95 + canyons(x, z, s) * .5,
        scenery: [...[0, 1, 2, 3, 4].flatMap(i => [['maple' + i, 1.1, 1.05, .6, 'q'], ['maple' + i, 1.1, 1.1, .6, 'o'], ['maple' + i, .9, 1.05, .6, 'j']]), ['birch0', 1.2, 1, .4, 'y'], ['birch1', 1.2, 1, .4, 'y'], ['birch2', .9, 1, .4, 'j'], ['poplar0', .7, 1, .4, 'j'], ['poplar1', .5, 1, .4, 'o'], ['pineTall', .8, 2.2, 1, 'e'], ['pineYoung', .6, 1.7, .8, 'e'], ['mossLog', .4, 1, .4, 'b'], ['stump', .4, .9, .5, 'b'], ['toadstools', .5, .8, .5, 'w'], ['fern', .7, 1, .5, 'a'], ['snag', .12, .8, .3, 'b'], ...rocks(.8, .8)],
        animals: ['moose', 'reindeer', 'fox', 'bear', 'rabbit', 'moose', 'reindeer'], landmarks: ['village', 'greatTree', 'toadstoolTown', 'village', 'greatTree', 'toadstoolTown'], giant: ['woodStag', 'woodStag', 'colossus', 'dragon'], wyrm: 'g', balloons: true, birds: 'geese' },
    redwood: { water: -11, wet: 'u', clump: .3, density: 11, fall: true, air: 'leaves', bridge: 'coveredBridge', height: (x, z, s) => country(x, z, s) * .8 + canyons(x, z, s) * .5,
        scenery: [['redwood0', 1.3, .95, .35, 'd', 4.5], ['redwood1', 1, .95, .35, 'd', 4.5], ['redwood2', 1.2, .9, .35, 'd', 4.5], ['fern', 4, 1.2, .8, 'e'], ['toadstools', .7, 1, .7, 'w'], ['mossLog', .7, 1.5, .8, 'b'], ['stump', .5, 2, 1.2, 'd'], ['maple2', .5, .9, .4, 'j'], ['maple4', .4, .9, .4, 'q'], ['pineYoung', .7, 1.8, .9, 'e'], ...rocks(.8, .9)],
        animals: ['reindeer', 'bear', 'fox', 'moose', 'wolf', 'rabbit'], landmarks: ['treetops', 'greatTree', 'treetops', 'toadstoolTown'], giant: ['woodStag', 'woodStag', 'dragon'], wyrm: 'g', birds: 'geese' },
    // Open sea, with broad islands in it; and a drowned land of tall rock towers.
    atoll: { water: -6, wet: 's', sea: true, clump: .34, density: 13, height: (x, z, s) => isles(x, z, s, { water: -6, deep: -15, cell: 720, share: .86, r: [140, 290], small: .3 }),
        scenery: [['palm', 7, 1.2, .6, 'g'], ['fern', 2, 1.2, .8, 'g'], ['oak', .8, .8, .4, 'g'], ['spinifex', 1, .9, .4, 'g'], ...rocks(.9, .9)], animals: ['manta', 'seaTurtle', 'seaTurtle', 'manta'], landmarks: ['lighthouse', 'stilts', 'volcano', 'village', 'reefWreck', 'kraal', 'stilts'], giant: ['whale', 'turtleIsle', 'whale', 'turtleIsle', 'kraken', 'whale', 'dragon'], wyrm: 'c', balloons: true, air: 'birds' },
    stacks: { water: -6, wet: 's', sea: true, clump: .5, density: 6.5, height: (x, z, s) => isles(x, z, s, { water: -6, deep: -15, cell: 640, share: .6, r: [80, 170], small: .42 }),
        scenery: [...[0, 1, 2, 3, 4, 5].map(i => ['karst' + i, [1, .8, 1, .9, .5, 1][i], .75, .75, 'p', [18, 16, 18, 22, 19, 17][i]]), ['palm', 2, 1.1, .5, 'g'], ['fern', 1, 1.2, .8, 'g'], ...rocks(.5, .9)], animals: ['seaTurtle', 'manta', 'seaTurtle'], landmarks: ['stilts', 'pagodas', 'reefWreck', 'lighthouse', 'stilts'], giant: ['whale', 'whale', 'dragon', 'whale', 'whale'], wyrm: 'c', balloons: true, air: 'birds' },
    // A cold sea: snowy islands with dark pines, open water between, and icebergs drifting in it.
    floes: { water: -6, wet: 'u', sea: true, clump: .34, density: 10, height: (x, z, s) => isles(x, z, s, { water: -6, deep: -15, cell: 620, share: .92, r: [120, 250], small: .4 }),
        scenery: [...PINES.map(p => ['snow' + p[0], p[1] * .5, ...p.slice(2), 'w']), ['igloo', .5, 1.6, .5, 'w'], ...[0, 1, 2, 3, 4].map(i => ['serac_clump' + i, .5, 1.1, .8, 'c'])], animals: ['penguin', 'penguin', 'polarbear', 'polarbear', 'reindeer', 'wolf'], landmarks: ['igloos', 'station', 'lighthouse', 'igloos', 'base', 'wreck'], giant: ['whale', 'mobyDick', 'whale', 'kraken', 'mobyDick', 'dragon'], wyrm: 'w', air: 'snow', showers: true, icy: true, aurora: true },
    bergs: { water: -6, wet: 'u', sea: true, clump: .5, density: 6, height: (x, z, s) => isles(x, z, s, { water: -6, deep: -15, cell: 560, share: .7, r: [70, 150], small: .5 }),
        scenery: [...[0, 1, 2, 3, 4].flatMap(i => [['serac_clump' + i, 1, 1.2, .9, 'c'], ['serac_tower' + i, .5, 1.3, 1, 'c']]), ...PINES.map(p => ['snow' + p[0], p[1] * .25, ...p.slice(2), 'w'])], animals: ['penguin', 'penguin', 'polarbear'], landmarks: ['igloos', 'station', 'lighthouse', 'wreck', 'igloos'], giant: ['whale', 'mobyDick', 'whale', 'mobyDick', 'dragon'], wyrm: 'c', air: 'snow', showers: true, icy: true, aurora: true },
    // The bed of the sea, sixty metres down, with the surface over it.
    reef: { water: -999, wet: 'c', under: true, clump: .36, density: 11, jellies: .6, height: (x, z, s) => DEEP + country(x, z, s) * 1.0 + canyons(x, z, s) * .5,
        scenery: [['coralBranch0', 1.2, 1.1, .6, 'o'], ['coralBranch1', 1.2, 1.1, .6, 'y'], ['coralBranch2', 1, 1.1, .6, 'c'], ['coralBrain', 1.4, .9, .5, 'y'], ['coralFan0', 1, 1, .5, 'v'], ['coralFan1', .8, 1, .5, 'm'], ['coralTable', .9, 1, .5, 'c'], ['tubeSponge', 1, 1, .5, 'o'], ['anemone', 1.2, 1, .5, 'w'], ['seagrass', 3.5, 1.1, .5, 'e'], ['starfish', .5, .9, .3, 'o'], ['urchin', .5, .8, .3, 'v'], ...rocks(2, 1)],
        animals: ['manta', 'deepTurtle', 'shark', 'crab', 'manta', 'deepTurtle'], landmarks: ['sunkShip', 'atlantis', 'seaLab', 'whaleFall', 'sunkShip'], giant: [], birds: 'none' },
    kelp: { water: -999, wet: 'c', under: true, clump: .5, density: 7, jellies: .3, height: (x, z, s) => DEEP - 3 + country(x, z, s) * 1.15 + canyons(x, z, s) * .7,
        scenery: [['kelp0', 3, 1, .45, 'e'], ['kelp1', 3, 1, .45, 'a'], ['kelp2', 2, 1, .45, 'e'], ['seagrass', 3, 1.1, .5, 'e'], ['urchin', 1, .8, .3, 'v'], ['starfish', .4, .9, .3, 'o'], ...rocks(3, 1.1)],
        animals: ['deepTurtle', 'shark', 'crab', 'manta'], landmarks: ['sunkShip', 'seaLab', 'whaleFall', 'atlantis'], giant: [], birds: 'none' },
    // The board: flat layers stepping up and down, and the parts standing on it like a town.
    board: { water: -99, wet: 'c', board: true, clump: .42, density: 10, height: (x, z, s) => country(x, z, s) + canyons(x, z, s) * .7,
        scenery: [['oak', 4, 1, .5, 'g'], ['pineTall', 2, 1.8, .9, 'g'], ['pineYoung', 2, 1.6, .8, 'g'], ['voxelOak', 1.2, 1, .4, 'g'], ['voxelPine', 1, 1, .4, 'g'], ['spinifex', 3, .9, .5, 'e'], ...rocks(.7, .8), ['capCan0', 2, 1, .4, 'v'], ['capCan1', 2, 1, .4, 'v'], ['capCan2', .6, 1, .3, 'v'], ['resistor0', 1.5, 1, .3, 'h'], ['resistor1', 1.5, 1, .3, 'h'], ['resistor2', 1, 1, .3, 'h'], ['smdPart', 3, 1, .4, 'k'], ['smdRow', 1.2, 1, .3, 'k'], ['chipQuad0', 1.2, 1, .3, 'u', 6], ['chipQuad2', 1.5, 1, .3, 'u'], ['chipLong1', 1.2, 1, .3, 'u', 5], ['crystal', .8, 1, .3, 'w'], ['choke', .8, 1, .3, 'k'], ['toroid', .6, 1, .3, 'o'], ['header', .8, 1, .3, 'w'], ['heatsink2', .5, 1, .3, 'i', 5]],
        animals: ['horse', 'rabbit', 'reindeer', 'roboBug', 'fox', 'drone'], landmarks: ['cpu', 'coinCell', 'ramBank', 'chipCity', 'stonehenge'], giant: [], air: 'birds' },
    chipset: { water: -99, wet: 'c', board: true, clump: .3, density: 12, height: (x, z, s) => Math.round((country(x, z, s) * .95 + canyons(x, z, s) * .35) / 7) * 7,
        scenery: [['oak', 1.5, 1, .5, 'g'], ['voxelOak', 1, 1, .4, 'g'], ['pineYoung', 1, 1.6, .8, 'g'], ['spinifex', 2, .9, .5, 'e'], ['chipQuad0', 2, 1, .3, 'u', 6], ['chipQuad1', 1.4, 1, .3, 'u', 9], ['chipFlat', .5, 1, .2, 'w', 11], ['chipLong0', 1.5, 1, .3, 'u', 8], ['chipLong1', 1, 1, .3, 'u', 5], ['heatsink0', .8, 1, .3, 'i', 7], ['heatsink1', .5, 1, .3, 'i', 12], ['capCan0', 1.5, 1, .4, 'v'], ['capCan2', .8, 1, .3, 'v'], ['smdRow', 1.5, 1, .3, 'k'], ['smdPart', 2, 1, .4, 'k'], ['choke', 1, 1, .3, 'k']],
        animals: ['roboBug', 'drone', 'horse', 'roboBug', 'rabbit'], landmarks: ['chipCity', 'cpu', 'ramBank', 'chipCity'], giant: [], birds: 'none' },
    // Transylvania. The crags: steep wooded mountains and gorges, dark pines, dead and twisted trees, castles on the heights.
    crags: { water: -22, wet: 'u', clump: .45, density: 20, height: (x, z, s) => country(x, z, s) * 1.75 + canyons(x, z, s) * 1.25,
        scenery: [['pineTall', 6, 2.6, 1.3, 'Y'], ['pineBroad', 3, 2.4, 1.2, 'Y'], ['pineYoung', 2, 1.8, .9, 'Y'], ['pineDeadSparse', 1.2, 1.8, .6, 'D'], ['pineSnappedTrunk', .4, 1.7, .5, 'D'], ...[0, 1, 2].map(i => ['deadwood' + i, .9, 1.1, .6, 'D']), ['gnarl1', .25, .5, .3, 'D'], ['gnarl4', .25, .5, .3, 'D'], ...rocks(2.2, 1.1)],
        animals: ['wolf', 'wolf', 'bear', 'fox', 'reindeer', 'wolf'], landmarks: ['castle', 'castle', 'crypt', 'hamlet'], giant: [], birds: 'bats', air: 'birds', night: true },
    // The hollow: gentler valleys with a river, oaks and orchards gone wild, villages, graveyards and shrines by the way.
    hollow: { water: -13, wet: 'u', clump: .3, density: 16, height: (x, z, s) => country(x, z, s) * .95 + canyons(x, z, s) * .55,
        scenery: [['oak', 2.5, 1, .5, 'Y'], ['pineTall', 2, 2.4, 1.2, 'Y'], ['pineYoung', 1.5, 1.8, .9, 'Y'], ...[0, 1, 2].map(i => ['deadwood' + i, .9, 1.1, .6, 'D']), ['gnarl2', .3, .5, .3, 'D'], ['gnarl6', .3, .5, .3, 'D'], ['grave0', .35, 2.2, .5, 'h'], ['grave1', .3, 2.2, .5, 'h'], ['shrine', .12, 2, .3, 'h'], ...rocks(.8, .9)],
        animals: ['horse', 'wolf', 'fox', 'rabbit', 'bear', 'wolf'], landmarks: ['hamlet', 'crypt', 'castle', 'hamlet'], giant: [], birds: 'bats', air: 'birds', night: true },
    // Steampunk. The vale: rolling green country with brass pipes running through the grass, gears half sunk in it, clockwork trees among the oaks.
    brass: { water: -6.5, wet: 'u', clump: .4, density: 11, height: (x, z, s) => country(x, z, s) * .5,
        scenery: [['oak', 3, 1, .5, 'g'], ['poplar0', .8, 1, .4, 'g'], ['poplar1', .6, 1, .4, 'g'], ['pineYoung', 1, 1.6, .8, 'g'], ['lampPost', .3, 1, .2, 'B'], ['cogFlat', .03, 1, .4, 'B'], ['cottage0', .35, 1.2, .3, 'w'], ['cottage1', .3, 1.2, .3, 'w'], ['cottage2', .25, 1.2, .3, 'w'], ['terrace', .1, 1, .1, 'R'], ...rocks(.6, .8)],
        animals: ['horse', 'roboBug', 'rabbit', 'fox', 'horse'], landmarks: ['clockTown', 'millStreet', 'observatoryHill', 'clockTown', 'millStreet', 'mooring'], giant: [], air: 'birds', balloons: true },
    // The works: hillier country where the machinery crowds in: chimney stacks, boilers, great gears and runs of pipe.
    works: { water: -8, wet: 'u', clump: .45, density: 12, height: (x, z, s) => country(x, z, s) * .6,
        scenery: [['oak', 1.6, 1, .5, 'g'], ['pineTall', 1.2, 1.8, .9, 'g'], ['lampPost', .35, 1, .2, 'B'], ['cogFlat', .04, 1, .4, 'B'], ['boiler', .03, 1, .2, 'R'], ['cottage0', .25, 1.2, .3, 'w'], ['cottage1', .2, 1.2, .3, 'w'], ['terrace', .16, 1, .1, 'R'], ...rocks(1.2, 1)],
        animals: ['roboBug', 'horse', 'roboBug', 'fox'], landmarks: ['millStreet', 'clockTown', 'millStreet', 'observatoryHill', 'mooring'], giant: [], air: 'birds', balloons: true },
    moon: { water: -99, wet: 'w', clump: .5, density: 4,
        height: (x, z, s) => {
            let h = country(x, z, s) * 1.2 + canyons(x, z, s) * .8;
            for (const [cell, r0] of [[190, 58], [74, 20]]) { // craters: a raised rim round a shallow bowl
                const cx = Math.floor(x / cell), cz = Math.floor(z / cell);
                for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) {
                    const a = cx + i, b = cz + j, q = hash(a, b, s + 31); if (q < .4) continue;
                    const r = r0 * (.5 + .5 * hash(a, b, s + 32)), d = Math.hypot(x - (a + .2 + .6 * hash(a, b, s + 33)) * cell, z - (b + .2 + .6 * hash(a, b, s + 34)) * cell) / r;
                    if (d < 1.6) h += Math.min(r, 30) * (d < 1 ? -.13 + .2 * d * d * d * d : .07 * smooth(1.6, 1, d));
                }
            }
            return h;
        },
        scenery: [...rocks(5, 1.1, 'G'), ['oreHeap', .4, .7, .4, 'o']], animals: [], landmarks: ['mineHead', 'base', 'mineHead', 'station'], giant: ['strider'], birds: 'none' }
};
// Very rarely, a small ship that came down.
for (const [k, K] of Object.entries(COUNTRY)) if (k !== 'wetland') { const all = K.scenery.reduce((n, q) => n + q[1], 0); for (const [m, ink] of [['crashDart', 'c'], ['crashFork', 'y'], ['crashRocket', 'w'], ['crashWing', 'u'], ['crashGun', 'g'], ['escapePod', 'w']]) K.scenery.push([m, all * .00008, 1.2, .15, ink, 12]); }

// ---------- The planets ----------
// One colour each, for the globe, the ground and the mountains, as in the game.
// One world. We always head roughly north, and one kind of land turns into the next along fronts that lie across the way.
// edge: which of its own countries a biome shows where it meets another; woods: the one it shows to other woods.
const PLANETS = [
    { name: 'Meadow', ink: 'g', country: ['prairie', 'forest', 'highland'], edge: 0, woods: 1 },
    { name: 'Autumn woods', ink: 'a', dim: 1.3, country: ['autumn', 'redwood'], edge: 0, woods: 0 },
    { name: 'Snow', ink: 'c', country: ['snowwood', 'ice'], edge: 0, woods: 0 },
    { name: 'Desert', ink: 'o', country: ['desert', 'canyon'], edge: 0 },
    { name: 'Savannah', ink: 'y', country: ['savanna', 'coast'], edge: 0 },
    { name: 'Volcanic', ink: 'r', country: ['volcanic'], edge: 0 },
    { name: 'Lagoon', ink: 't', country: ['wetland'], edge: 0 },
    { name: 'Crystal', ink: 'm', country: ['crystal'], edge: 0 },
    { name: 'Cinder Moon', off: true, ink: 'G', dim: 1.3, country: ['moon'], edge: 0, parent: 'o' },
    { name: 'Boneyard', ink: 'K', country: ['bones', 'badlands'], edge: 0 },
    { name: 'Islands', ink: 'u', land: 'l', country: ['atoll', 'stacks'], edge: 0 },
    { name: 'The Deep', ink: 'f', country: ['reef', 'kelp'], edge: 0 },
    { name: 'The Board', ink: 'x', country: ['board', 'chipset'], edge: 0 },
    { name: 'Transylvania', ink: 'z', country: ['crags', 'hollow'], edge: 0, parent: 'h' },
    { name: 'Steampunk', ink: 'Q', country: ['brass', 'works'], edge: 0 },
    { name: 'Frozen Isles', ink: 'F', country: ['floes', 'bergs'], edge: 0 }
];
const edgeOf = (P, Q) => P.woods !== undefined && Q.woods !== undefined ? P.woods : P.edge;
INK.land = [0, 1, 0];      // the colour of the land where we are now: one colour for all of it, slowly changing as we go
// The sea stands at one level the whole world over, so each country is raised or lowered to suit.
const SEA = -12; for (const K of Object.values(COUNTRY)) if (K.water > -50 && K.water !== SEA) { const up = SEA - K.water, own = K.height; K.height = (x, z, s) => own(x, z, s) + up; K.water = SEA; }

// ---------- Places to fly through ----------
// Now and then the way runs between big things close on either side: an avenue of trees, a canyon, a city street.
// models, size and spread, rows (distance out from the way), gap along the row, colours, and how far the ground is level.
const PASSAGES = {
    pines: { m: ['pineTall', 'pineBroad', 'pineTall', 'pineYoung', 'pineBroad', 'pineDeadSparse'], size: [3.6, 1.7], rows: [5.5, 10, 15, 21, 28, 36], gap: 7, ink: 'g' },
    snowpines: { m: ['snowpineTall', 'snowpineBroad', 'snowpineTall', 'snowpineYoung', 'snowpineBroad', 'snowpineDeadSparse'], size: [3.8, 1.7], rows: [6, 12.5, 21, 31], gap: 10, ink: 'g' },
    oaks: { m: ['oak'], size: [1.9, .8], rows: [10, 23, 37], gap: 13, ink: 'g' },
    acacias: { m: ['acacia'], size: [2, .8], rows: [10, 24, 40], gap: 15, ink: 'g' },
    palms: { m: ['palm'], size: [2, .8], rows: [7, 17, 29], gap: 10, ink: 'g' },
    canyon: { m: [0, 1, 2, 3, 4, 5].map(i => 'butte' + i), size: [.6, 1.1], rows: [17, 31, 46], gap: 23, ink: 'o', uneven: true, level: [14, 60], along: true, arch: 110, low: true },
    ice: { m: [0, 1, 2, 3, 4].flatMap(i => ['serac_tower' + i, 'serac_band' + i, 'serac_tower' + i]), size: [1.5, 4], rows: [10, 18, 28], gap: 7, ink: 'c', uneven: true, level: [4, 24] },
    crystals: { m: [0, 1, 2, 3].flatMap(i => ['crystal_obelisk' + i, 'crystal_cluster' + i, 'crystal_obelisk' + i, 'crystal_fan' + i]), size: [1.7, 1.5], rows: [9.5, 18, 28], gap: 8, ink: 'cmcwm' },
    crystalCave: { m: [0, 1, 2, 3].flatMap(i => ['crystal_obelisk' + i, 'crystal_cluster' + i]), size: [2.4, 1.2], rows: [26, 36], gap: 10, ink: 'm', arch: 7, arches: ['crystalVault0', 'crystalVault1', 'crystalVault2'], span: 30 },
    grove: { m: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => 'gnarl' + i), size: [.75, .65], rows: [15, 34], gap: 50, ink: 'b' },
    gorge: { m: Array.from({ length: 14 }, (_, i) => 'stack' + i), size: [.45, 2], rows: [21, 33, 47], gap: 19, ink: 't', uneven: true },
    spikes: { m: ['glassBlades0', 'glassBlades1', 'glassBlades2', 'glassBlades3'], size: [1.3, 1.9], rows: [14, 31], gap: 24, ink: 'M', uneven: true },
    basalt: { m: ['basalt', 'basalt1', 'basalt2', 'basalt3', 'basalt4', 'basalt5', 'basalt1', 'basalt2', 'spire0', 'spire2'], size: [1.1, 1.9], rows: [10, 17, 26], gap: 7.5, ink: 'ror', uneven: true, k: { spire0: .42, spire2: .42, basalt1: .75, basalt2: .75, basalt3: .55, basalt5: .6 } },
    columns: { m: ['basalt', 'basalt1', 'basalt2', 'basalt3', 'basalt4', 'basalt5', 'rock1'], size: [2, 3.8], rows: [10, 17, 26], gap: 9, ink: 'ovc', uneven: true, k: { rock1: .8, basalt1: .75, basalt2: .75, basalt3: .55, basalt5: .6 } },
    ribs: { m: ['longBone1', 'loneSkull0', 'loneSkull1', 'longBone2', 'ribs0', 'tusk'], size: [1.6, 1.4], rows: [34, 46], gap: 30, ink: 'h', level: [26, 70], links: true, k: { tusk: .5 } },      // inside the ribs of something very long
    tusks: { m: ['tusk'], size: [1, .5], rows: [10.5], gap: 13, ink: 'h', level: [16, 50], lean: true, then: 24 },
    hoodoos: { m: ['hoodoo0', 'hoodoo1', 'fossilCliff0', 'hoodoo2', 'hoodoo3', 'hoodoo0', 'fossilCliff1', 'hoodoo1'], size: [.8, .9], rows: [12, 24, 38], gap: 15, ink: 'k', uneven: true, along: true, k: { fossilCliff0: 1.1, fossilCliff1: 1.1 }, level: [14, 50] },
    maples: { m: [0, 1, 2, 3, 4].map(i => 'maple' + i), size: [1.5, .8], rows: [8.5, 18, 29], gap: 8.5, ink: 'qojojq' },
    birches: { m: ['birch0', 'birch1', 'birch2', 'birch0'], size: [1.45, .5], rows: [6.5, 13.5, 23], gap: 10.5, ink: 'yjy' },
    redwoods: { m: ['redwood0', 'redwood1', 'redwood2'], size: [.95, .4], rows: [13, 27, 44], gap: 20, ink: 'd', k: {} },
    hollowLog: { m: ['redwood0', 'redwood2', 'fern', 'toadstools'], size: [.9, .4], rows: [38, 52], gap: 18, ink: 'd', level: [26, 70], link: ['logTube0', 'logTube1', 'logTube2', 'logTube3', 'logTube1', 'logTube2'], from: 'logIn', to: 'logOut', long: 78 },      // through a fallen one, from end to end
    strait: { m: [0, 1, 2, 3, 4, 5].map(i => 'karst' + i), size: [.62, .6], rows: [25, 45, 68], gap: 34, ink: 'l', uneven: true, level: [24, 60], sea: 3, arch: 120, arches: ['seaArch0', 'seaArch1'], span: 17 },
    bergway: { m: [0, 1, 2, 3, 4, 5].map(i => 'iceberg' + i), size: [9, 5], rows: [24, 42, 62], gap: 28, ink: 'c', uneven: true, level: [22, 62], sea: 1.2, arch: 120, arches: ['iceArch0', 'iceArch1'], span: 17 },      // between lines of icebergs, under arches of ice
    packway: { m: [0, 1, 2, 3, 4, 5].map(i => 'floe' + i), size: [3, 2], rows: [9, 19, 32], gap: 16, ink: 'F', level: [10, 70], sea: 2, k: {} },      // a lead of open water through the pack ice
    norse: { m: ['menhir0', 'runeStone', 'menhir1', 'cairn', 'longhouseRuin', 'menhir2', 'runeStone', 'longshipWreck', 'menhir3', 'cairn'], size: [2.2, 1], rows: [12, 24, 38], gap: 13, ink: 'h', level: [44, 80], sea: 1.6, k: { longhouseRuin: .85, longshipWreck: .9, cairn: 1.3 } },      // a drowned Norse shore: standing stones, rune stones, cairns, a fallen longhouse and a wrecked longship
    sunken: { m: ['column0', 'column0', 'column1', 'column1', 'column2', 'brokenArch', 'column0', 'trilithon', 'moai'], size: [1.7, 1], rows: [12, 23, 36], gap: 13, ink: 'h', level: [44, 80], sea: 1.6, square: true },
    seaCave: { m: ['karst0', 'karst2', 'karst3', 'karst5'], size: [.8, .6], rows: [50, 72], gap: 30, ink: 'l', level: [30, 76], sea: 3, link: ['cave0', 'cave1', 'cave2', 'cave3', 'cave2', 'cave1'], from: 'caveIn', to: 'caveOut', long: 84 },
    city: { m: Object.keys(MODELS).filter(k => k.startsWith('city_')), size: [3.9, 1.7], rows: [15, 32, 50], gap: 14.5, ink: 'ccugmy', level: [68, 120], square: true }
};
PASSAGES.drowned = { ...PASSAGES.sunken, sea: undefined, level: undefined, size: [2, 1.2], rows: [12, 24, 38], gap: 15 };
PASSAGES.kelpway = { m: ['kelp0', 'kelp1', 'kelp2', 'kelp0'], size: [.95, .5], rows: [5.5, 10, 15, 21, 28], gap: 9, ink: 'eae', under: true };
PASSAGES.coralway = { m: ['coralBranch0', 'coralBranch1', 'coralTable', 'coralFan0', 'coralFan1', 'tubeSponge', 'coralBrain'], size: [1.6, 1.4], rows: [7, 13, 21], gap: 5.5, ink: 'oycvmo', uneven: true, under: true };
PASSAGES.drowned.under = true;
const THROUGH = { reef: ['coralway', 'drowned', 'coralway'], kelp: ['kelpway', 'kelpway', 'drowned'], prairie: ['oaks', 'pines', 'oaks', 'pines', 'city'], forest: ['pines'], highland: ['pines', 'oaks'], savanna: ['acacias'], coast: ['palms', 'palms', 'palms', 'city'], desert: ['canyon', 'canyon', 'canyon', 'city'], canyon: ['canyon'], ice: ['ice'], snowwood: ['snowpines'], volcanic: ['spikes'], crystal: ['crystalCave', 'crystals', 'crystalCave'], wetland: ['grove', 'gorge'], moon: ['columns', 'columns', 'city'], bones: ['ribs', 'ribs', 'tusks'], badlands: ['hoodoos', 'ribs', 'hoodoos'], autumn: ['maples', 'birches', 'maples', 'hollowLog'], redwood: ['redwoods', 'hollowLog', 'redwoods', 'hollowLog'], atoll: ['sunken', 'palms', 'seaCave', 'sunken', 'strait'], stacks: ['strait', 'seaCave', 'strait', 'sunken'], floes: ['bergway', 'norse'], bergs: ['bergway', 'norse'] };
for (const [k, K] of Object.entries(COUNTRY)) K.through = THROUGH[k];

const LAND_CELL = 1500;
const LANDMARK = { // size, the flat ground it needs, how far off to pass it, colour
    stonehenge: [1.1, 38, 46, 'w'], uluru: [1.6, 80, 100, 'r'], giza: [2.2, 255, 280, 'y'], taj: [2.2, 75, 100, 'w'], kilimanjaro: [.8, 195, 240, 'u'], volcano: [1, 130, 200, 'o'], wreck: [1, 60, 76, 'w'], village: [1, 50, 64, 'w'], kraal: [1, 38, 52, 'o'], ksar: [1, 44, 58, 'o'], pagodas: [1, 52, 68, 'w'], stilts: [1, 50, 62, 'b'], igloos: [1, 36, 48, 'w'], base: [1, 50, 62, 'w'], lighthouse: [1.25, 15, 30, 'w'],
    greatSkull: [21, 64, 80, 'h'], hornSkull: [21, 56, 88, 'h'], boneLong: [4.6, 62, 94, 'h'], tuskRing: [1, 40, 48, 'h'], greatTree: [1.5, 44, 62, 'j'], toadstoolTown: [1, 46, 60, 'w'], treetops: [1, 44, 60, 'd'], reefWreck: [1.5, 26, 44, 'b'],
    machuPicchu: [.9, 70, 85, 'y'], monumentValley: [1, 138, 170, 'o'], city: [1, 90, 120, 'c'], station: [1.1, 24, 38, 'y'], mast: [1.2, 10, 22, 'w']
};

// Small villages, laid out round a green. Each gives a list of buildings.
const VILLAGES = (() => {
    const put = (L, m, a, d, s, face, ink) => ({ m, x: L.x + Math.cos(a) * d, z: L.z + Math.sin(a) * d, y: L.y - .25, yaw: face, s, ink }), pick = (r, l) => l[Math.floor(r() * l.length)];
    const inward = a => a + Math.PI / 2;       // turned to face the middle
    const rings = (L, r, rows, make) => { const out = []; for (const [d, n] of rows) { const a0 = r() * TAU; for (let i = 0; i < n; i++) { if (r() < .16) continue; out.push(make(a0 + (i + (r() - .5) * .35) / n * TAU, d + (r() - .5) * 4)); } } return out; };
    const pale = [.8, .84, .95], mud = [1, .62, .26];
    return {
        village: (L, r) => [put(L, 'church', r() * TAU, 2, 1.25, L.yaw, pale), ...rings(L, r, [[19, 6], [33, 8]], (a, d) => put(L, pick(r, ['cottage0', 'cottage1', 'cottage2', 'cottage0']), a, d, 1.15 + r() * .35, inward(a) + (r() - .5) * .5, pale)), ...rings(L, r, [[26, 7], [43, 9]], (a, d) => put(L, 'oak', a, d, .7 + r() * .4, a, INK.g))],
        kraal: (L, r) => [...rings(L, r, [[12, 5], [24, 9]], (a, d) => put(L, pick(r, ['hut0', 'hut1', 'hut0']), a, d, 1.1 + r() * .4, inward(a), mud)), ...rings(L, r, [[17, 3], [33, 4]], (a, d) => put(L, 'granary', a, d, 1.1, a, mud)), put(L, 'acacia', r() * TAU, 3, 1.7, 0, INK.g)],
        ksar: (L, r) => [put(L, 'mudTower', r() * TAU, 5, 1.5, L.yaw, mud), ...rings(L, r, [[13, 5], [24, 9], [35, 10]], (a, d) => put(L, pick(r, ['mud0', 'mud1', 'mud2']), a, d, 1.05 + r() * .4, inward(a) + Math.round(r() * 2) * .1, mud)), ...rings(L, r, [[19, 4], [41, 7]], (a, d) => put(L, 'palm', a, d, .9 + r() * .4, a, INK.g))],
        pagodas: (L, r) => { const road = L.yaw + Math.PI / 2, clear = q => Math.cos(Math.atan2(q.z - L.z, q.x - L.x) - road) < .93;      // a way in through the gates is left open
            return [put(L, 'pagoda', 0, 0, 1.45, L.yaw, pale), put(L, 'gate', road, 18, 1.2, L.yaw, pale), put(L, 'gate', road, 36, 1.35, L.yaw, pale), ...rings(L, r, [[21, 6], [35, 9]], (a, d) => put(L, pick(r, ['swept0', 'swept1', 'swept2', 'swept0']), a, d, 1.05 + r() * .3, inward(a), pale)).filter(clear), ...rings(L, r, [[28, 6], [45, 8]], (a, d) => put(L, 'pineYoung', a, d, 1.9 + r(), a, INK.g)).filter(clear)]; },
        base: (L, r) => { // a big dome in the middle, smaller ones round it, and tunnels joining them all up
            const out = [put(L, 'domeBig', 0, 0, 1, L.yaw, pale)], turn = r() * TAU, n = 5, room = () => pick(r, ['domeSmall0', 'domeSmall1', 'domeGarden', 'domeSmall0']), tunnel = (a, d) => out.push(put(L, 'tunnel', a, d, 1, a - Math.PI / 2, pale));
            for (let i = 0; i < n; i++) { const a = turn + i / n * TAU; tunnel(a, 11.5); out.push(put(L, room(), a, 20, 1, inward(a), pale)); if (r() < .5) { tunnel(a, 28.4); out.push(put(L, room(), a, 37, .95, inward(a), pale)); } else if (r() < .6) out.push(put(L, 'solar', a, 32, 1.1, L.yaw, pale)); }
            const a = turn + .5 / n * TAU; out.push(put(L, 'pad', a, 34, 1, L.yaw, pale)); { const tall = r() < .6, q = put(L, tall ? 'rocketShip' : 'gunship', a, 34, tall ? .85 : .6, r() * TAU, tall ? INK.w : INK.g); q.y += tall ? 9 : 1.3; if (tall) q.tip = Math.PI / 2; out.push(q); } out.push(put(L, 'solar', a + TAU * 2 / n, 33, 1.1, L.yaw, pale), put(L, 'solar', a + TAU * 2 / n, 39, 1.1, L.yaw, pale)); return out; },
        tuskRing: (L, r) => [...Array.from({ length: 11 }, (_, i) => put(L, 'tusk', i / 11 * TAU, 25, 1.15 + (i % 3) * .12, i / 11 * TAU, INK.h)), ...Array.from({ length: 6 }, (_, i) => put(L, i % 2 ? 'loneSkull1' : 'longBone1', (i + .5) / 6 * TAU, 13, 1.3, r() * TAU, INK.h)), { ...put(L, 'tuskHead', 0, 0, 2.4, L.yaw, INK.h) }],      // a ring of great tusks, all leaning in over one old head
        toadstoolTown: (L, r) => [put(L, 'shroomHouse1', 0, 0, 1.7, L.yaw, INK.w), ...rings(L, r, [[18, 6], [32, 9]], (a, d) => put(L, 'shroomHouse' + Math.floor(r() * 2), a, d, .85 + r() * .5, inward(a) + (r() - .5) * .4, INK.w)), ...rings(L, r, [[25, 9], [40, 12]], (a, d) => put(L, r() < .6 ? 'toadstools' : 'fern', a, d, 1 + r() * .9, a, INK.a))],
        treetops: (L, r) => { // houses high up round five great trunks, with rope bridges between
            const out = [], n = 5, R = 23.5, at = i => L.yaw + i / n * TAU, up = Array.from({ length: n }, (_, i) => 15 + (i % 2) * 1.5); for (let i = 0; i < n; i++) { const a = at(i), T = put(L, 'redwood' + i % 3, a, R, 1.1, r() * TAU, INK.d); out.push(T, { ...put(L, 'treeHut', a, R, 1, inward(a), INK.w), y: L.y + up[i] }); if (i % 2 && r() < .8) out.push({ ...put(L, 'treeHut', a, R, .72, inward(a), INK.w), y: L.y + up[i] + 12 }); if (i === 4) continue;
                const b = at(i + 1), x = L.x + (Math.cos(a) + Math.cos(b)) / 2 * R, z = L.z + (Math.sin(a) + Math.sin(b)) / 2 * R; out.push({ m: 'ropeBridge', x, z, y: L.y + (up[i] + up[i + 1]) / 2, yaw: Math.atan2(Math.sin(b) - Math.sin(a), Math.cos(b) - Math.cos(a)), s: 1.12, ink: INK.b }); }
            out.push({ ...put(L, 'longStair', at(0), R, 1.15, at(0) - .6, INK.b), y: L.y }); for (let i = 0; i < 9; i++) out.push(put(L, i % 3 ? 'fern' : 'toadstools', r() * TAU, 5 + r() * 12, 1.4 + r() * .8, r() * 6, INK.e)); return out; },
        igloos: (L, r) => { const out = [], n = 4 + Math.floor(r() * 4); for (let i = 0; i < n; i++) { const a = r() * TAU, d = i ? 9 + r() * 14 : 0; out.push(put(L, 'igloo', a, d, 1.6 + r() * .9, r() * TAU, INK.w)); } return out; },      // a camp of igloos
        stilts: (L, r) => { const out = []; for (let arm = 0; arm < 3; arm++) { const b = L.yaw + arm * TAU / 3 + (r() - .5) * .4; for (let i = 0; i < 4; i++) { const d = 4 + i * 9.6; out.push(put(L, 'walk', b, d, 1, b - Math.PI / 2, INK.b)); if (!i && arm) continue; for (const s of [-1, 1]) { if (r() < .25) continue; const q = put(L, 'stilt' + Math.floor(r() * 3), b, d, 1 + r() * .2, b + (s > 0 ? -Math.PI : 0), INK.b); q.x += -Math.sin(b) * s * 6.2; q.z += Math.cos(b) * s * 6.2; out.push(q); } } } for (const q of out) q.y = L.y; return out; }
    };
})();

class World {
    constructor(index, seed) {
        this.planet = PLANETS[index]; this.land = 'land'; this.index = index; this.seed = seed | 0; this.first = index; this.fronts = [];      // each front: where it begins (u, counted northwards), how wide it is, how long the run up to it, and what the land turns into
        for (const P of PLANETS) P.kinds = P.country.map(k => COUNTRY[k]);
        this.landmarks = new Map(); this.patches = new Map(); this.flats = new Map(); this.nodes = new Map();
    }
    // Which country this spot is in: two neighbours and how far it is from one to the other.
    country(x, z) {
        const u = -z + noise(x / 260, z / 260, this.seed + 79) * 100 + noise(x / 70, z / 70, this.seed + 80) * 28, [P, Q, t, near, e, g] = this.leg(u); if (t > 0 && t < 1) return [P.kinds[e], Q.kinds[g], t];
        const n = P.kinds.length; if (n === 1) return [P.kinds[0], P.kinds[0], 0];
        const v = mix(clamp((noise(x / 900, z / 900, this.seed + 77) * .85 + .5 + noise(x / 200, z / 200, this.seed + 78) * .05) * n - .5, 0, n - 1), e, near), i = Math.min(n - 2, Math.floor(v));
        return [P.kinds[i], P.kinds[i + 1], smooth(.35, .65, v - i)];
    }
    // The biome this far north, the one it is turning into, how far it has turned, and how near we are to a front.
    leg(u) {
        let P = PLANETS[this.first], near = 0, e = P.edge;
        for (const f of this.fronts) { const Q = PLANETS[f.to]; if (u < f.u) { const k = smooth(f.u - f.run, f.u, u); return [P, Q, 0, Math.max(near, k), k > 0 ? f.e : e, f.g]; } const t = smooth(.04, .96, (u - f.u) / f.wide); if (t < 1) return [P, Q, t, 1, f.e, f.g]; P = Q; e = f.g; near = smooth(f.u + f.wide + 500, f.u + f.wide, u); }
        return [P, P, 0, near, e, e];
    }
    here(u) { const [P, Q, t] = this.leg(u); return t < .5 ? P : Q; }
    // The colour of the land as a whole, from how far we have come.
    tint(u, out, dim) { const [P, Q, t] = this.leg(u), a = INK[P.land || P.ink], b = INK[Q.land || Q.ink], p = dim ? P.dim || 1 : 1, q = dim ? Q.dim || 1 : 1; for (let i = 0; i < 3; i++) out[i] = mix(a[i] * p, b[i] * q, t); return out; }
    // Everything north of here is to be made afresh.
    renew(u) {
        this.nodes.clear(); this.sheet = null; for (const [k, L] of this.landmarks) { const j = Number(k.split(',')[1]); if (L ? -L.z - L.flat * 2 > u : -(j + 1) * LAND_CELL > u) this.landmarks.delete(k); }
        for (const k of this.patches.keys()) if (-(Number(k.split(',')[1]) + 1) * PATCH > u - 200) this.patches.delete(k);
        for (const [k, l] of this.flats) { const keep = l.filter(q => -q[1] <= u); if (keep.length) this.flats.set(k, keep); else this.flats.delete(k); }
    }
    bare(x, z) { // the ground before landmarks flatten it
        const [a, b, t] = this.country(x, z);
        if (t <= 0) return a.height(x, z, this.seed); if (t >= 1) return b.height(x, z, this.seed); const h = mix(a.height(x, z, this.seed), b.height(x, z, this.seed), t);
        if (!a.under !== !b.under) { // down into the sea, or up out of it: a beach, then one long slope
            const d = b.under ? t : 1 - t, land = b.under ? a.height(x, z, this.seed) : b.height(x, z, this.seed), deep = b.under ? b.height(x, z, this.seed) : a.height(x, z, this.seed), beach = SEA + 3 + noise(x / 90, z / 90, this.seed + 81) * 1.6, q = land - beach, dry = beach + (q + Math.sqrt(q * q + 9)) * .5;
            const shore = mix(mix(land, dry, smooth(0, .07, d)), beach, smooth(.1, .42, d) * .88), k = smooth(.36, 1.12, d); return mix(shore, deep, k / .9297 > 1 ? 1 : k / .9297);
        }
        if (a.water === b.water && a.wet === b.wet && !a.frozen === !b.frozen && !a.sea === !b.sea) return h;
        // Where the waters are of different kinds, a strip of dry land lies between them.
        const k = smooth(.16, .4, t) * smooth(.84, .6, t); if (k <= 0) return h; const least = Math.max(SEA, a.water, b.water) + 2.6 + noise(x / 90, z / 90, this.seed + 81) * 1.4, d = h - least; return h + (least + (d + Math.sqrt(d * d + 9)) * .5 - h) * k;
    }
    // How far into the sea this spot is: 0 on land, 1 well out under it.
    depth(x, z) { const [a, b, t] = this.country(x, z); return (a.under ? 1 - t : 0) + (b.under ? t : 0); }
    // The top of whatever is there, which over the sea is the sea.
    top(x, z) { return this.depth(x, z) > .25 ? Math.max(this.height(x, z), SEA) : this.surface(x, z); }
    water(x, z) { const [a, b, t] = this.country(x, z); if (!a.under !== !b.under) return (b.under ? t : 1 - t) < .09 ? SEA : -999; return t < .5 ? a.water : b.water; }
    landmark(i, j) {
        const key = i + ',' + j; let L = this.landmarks.get(key); if (L !== undefined) return L;
        const s = this.seed, x = (i + .42 + .16 * hash(i, j, s + 51)) * LAND_CELL, z = (j + .42 + .16 * hash(i, j, s + 52)) * LAND_CELL, [a, b, t] = this.country(x, z), K = t < .5 ? a : b;
        L = null;
        if (K.landmarks.length && !(!a.under !== !b.under && (b.under ? t : 1 - t) > .12) && hash(i, j, s + 53) < .85) {
            const kind = K.landmarks[Math.floor(hash(i, j, s + 54) * K.landmarks.length)], [size, flat, pass, ink] = LANDMARK[kind];
            L = { kind, x, z, size, flat, pass, ink, yaw: hash(i, j, s + 55) * TAU, y: Math.max(this.bare(x, z), K.water + .8), items: null };
            const r = randomFrom(hash(i, j, s + 56) * 1e9);
            if (kind === 'city') {
                const names = Object.keys(MODELS).filter(k => k.startsWith('city_')); L.items = [];
                for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const d = Math.hypot(a, b); if (d > 4.3 || r() < .12) continue;
                    L.items.push({ m: names[Math.floor(r() * names.length)], x: x + a * 14 + r() * 3, z: z + b * 14 + r() * 3, y: L.y - .5, yaw: Math.floor(r() * 4) * Math.PI / 2, s: (2.2 + r() * 1.5) * (1.5 - d * .17), ink: INK[['c', 'u', 'm', 'c', 'y'][Math.floor(r() * 5)]] }); }
            } else if (VILLAGES[kind]) { if ((K.clumps || K.sea && kind === 'stilts') && (t < .15 || t > .85)) L.y = K.water - 2.6; L.items = VILLAGES[kind](L, r, K.water); if (K.fall) for (const q of L.items) if (q.m === 'oak') { q.m = 'maple' + Math.floor(r() * 5); q.ink = INK['qoj'[Math.floor(r() * 3)]]; } if (K.sea) for (const q of L.items) if (q.m === 'oak') { q.m = 'palm'; q.s *= 1.4; }
            } else if (kind === 'reefWreck') { if (t < .15 || t > .85) L.y = K.water - 2; L.items = [{ m: kind, x, z, y: K.water + .4, yaw: L.yaw, s: size, ink: INK.b }]; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r() * .5, d = 12 + r() * 14; L.items.push({ m: 'rock' + Math.floor(r() * 8), x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, y: K.water - .3, yaw: r() * 6, s: 1.2 + r() * 1.6, ink: INK.l }); }
            } else if (kind === 'wreck') { if (K.clumps && (t < .15 || t > .85)) L.y = K.water - 3.2;      // half sunk
                // a freighter with its load thrown about, a great saucer, or what is left of a dogfight
                const w = Math.floor(r() * 3), c = Math.cos(L.yaw), sn = Math.sin(L.yaw), at = (m, a, b, s, yaw, ink, up = 0) => L.items.push({ m, x: x + a * c - b * sn, z: z + a * sn + b * c, y: L.y + up - .3, yaw: L.yaw + yaw, s, ink: INK[ink] }); L.items = [];
                if (w === 0) { at('crashHauler', 0, 0, 2.7, 0, 'w'); at('crashFork', 44, 18, 1.7, 1.9, 'y'); at('crashDart', -42, 26, 1.7, -2.2, 'c'); at('escapePod', -34, -30, 1.7, .8, 'o'); }
                else if (w === 1) { at('crashSaucer', 0, 0, 4.4, 0, 'c'); at('crashDart', 46, -14, 1.7, 2.4, 'y'); at('crashGun', -46, 16, 1.7, -1, 'r'); }
                else { at('crashRocket', 0, 4, 2.6, .4, 'w'); at('crashFork', 38, -16, 2, 1.2, 'y'); at('crashWing', -36, -20, 2, -2, 'u'); at('crashGun', -26, 38, 1.8, 2.6, 'g'); at('crashDart', 28, 36, 1.8, -.7, 'c'); }
                for (let i = 0; i < 5; i++) for (const e of [-1, 1]) at('scrape', e * (w === 1 ? 8 : 6), 33 + i * 7.5, 1.5, 0, 'b', .2);
            }
            else L.items = [{ m: kind, x, z, y: L.y, yaw: L.yaw, s: size, ink: INK[ink] }];
            if (L.items) for (const q of L.items) { const Md = MODELS[q.m], rad = Md && Md.wide ? Md.wide * q.s * .5 : 0; if (rad > 40) { q.big = L.big = true; q.rad = rad; q.base = q.bright || 1; } }      // giant monuments are measured from their middle, so their near walls would dim as if far off
        }
        this.landmarks.set(key, L); return L;
    }
    // The height of the ground just as it is drawn: flat faces between the corners of the grid.
    height(x, z) {
        const u = x / CELL, v = z / CELL, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, B = this.node(i + 1, j), C = this.node(i, j + 1);
        if (a + b <= 1) { const A = this.node(i, j); return A + (B - A) * a + (C - A) * b; } const D = this.node(i + 1, j + 1); return D + (C - D) * (1 - a) + (B - D) * (1 - b);
    }
    node(i, j) { const k = i * 67108864 + j; let h = this.nodes.get(k); if (h === undefined) { if (this.nodes.size > 90000) this.nodes.clear(); this.nodes.set(k, h = this.shape(i * CELL, j * CELL)); } return h; }
    shape(x, z) {
        let h = this.bare(x, z); const L = this.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL));
        if (L) { const d = Math.hypot(x - L.x, z - L.z); if (d < L.flat * 1.9) h = mix(L.y, h, smooth(L.flat, L.flat * 1.9, d)); if (L.dig) h = L.dig(h, x, z); }
        // Level ground along canyons and city streets.
        const flat = this.flats.get(Math.floor(x / 64) + ',' + Math.floor(z / 64)); if (flat) { let m = 1, y = 0; for (const q of flat) { const d = Math.hypot(x - q[0], z - q[1]); if (d < q[3]) { const k = smooth(q[2], q[3], d); if (k < m) { m = k; y = q[4]; } } } h = mix(y, h, m); }
        return h;
    }
    flatten(x, z, r0, r1, y) { (this.dirty ||= []).push([x - r1, z - r1, x + r1, z + r1]);      // the ground already drawn there must be drawn again
        for (let i = Math.floor((x - r1) / CELL); i <= (x + r1) / CELL + 1; i++) for (let j = Math.floor((z - r1) / CELL); j <= (z + r1) / CELL + 1; j++) this.nodes.delete(i * 67108864 + j);
        for (let i = Math.floor((x - r1) / 64); i <= Math.floor((x + r1) / 64); i++) for (let j = Math.floor((z - r1) / 64); j <= Math.floor((z + r1) / 64); j++) { const k = i + ',' + j; let l = this.flats.get(k); if (!l) this.flats.set(k, l = []); l.push([x, z, r0, r1, y]); } }
    hole(x, z, r) { this.flatten(x, z, r * .95, r * 2.6, this.water(x, z) - .3); (this.holes ||= []).push([x, z, r]); if (this.holes.length > 6) this.holes.shift(); }
    surface(x, z) { return Math.max(this.height(x, z), this.water(x, z)); }
    // The colour of the ground lines at a spot, with the height it has there. out: r g b, and 1 for water.
    paint(x, z, h, out, cell) {
        const [a, b, t] = this.country(x, z), K = t < .5 ? a : b;
        if (this.holes) for (const q of this.holes) if (h <= K.water && Math.hypot(x - q[0], z - q[1]) < q[2] * 1.05) { out[0] = .05; out[1] = .2; out[2] = .8; out[3] = 1; return K.water; }      // open water in the ice
        if (h <= K.water && !(!a.under !== !b.under && (b.under ? t : 1 - t) >= .09)) { const c = INK[K.wet], k = K.frozen ? .55 : .7; for (let i = 0; i < 3; i++) out[i] = c[i] * k; out[3] = K.frozen ? 0 : 1; if (K.sea) { const s = smooth(K.water - 5.5, K.water - .8, h), l = INK.i; for (let i = 0; i < 3; i++) out[i] = mix(out[i], l[i] * .72, s); out[3] = .75; } return K.water; }      // out at sea there is a swell, and it pales over the shallows
        out[0] = out[1] = out[2] = 0;
        const hot = (a.fissures ? 1 - t : 0) + (b.fissures ? t : 0); if (hot > 0 && cell === CELL) out[0] = hot * (1 - smooth(.03, .15, Math.abs(noise(x / 85, z / 85, this.seed + 14))));      // how far this is a glowing crack
        out[3] = .25; return h;      // plain land: it takes the colour of the moment when it is drawn
    }
    // Everything standing on one patch of ground.
    patch(i, j) {
        const key = i + ',' + j; let list = this.patches.get(key); if (list) return list;
        list = []; const r = randomFrom(hash(i, j, this.seed + 91) * 4e9), S = PATCH;
        const x0 = (i + .5) * S, z0 = (j + .5) * S, [a, b, t] = this.country(x0, z0);
        for (const [K, share] of [[a, 1 - t], [b, t]]) {
            if (share < .02) continue; if (K.clumps) { if (r() < share) this.clumps(i, j, r, list); continue; } const total = K.total || (K.total = K.scenery.reduce((n, q) => n + q[1], 0));
            const count = Math.floor(K.density * share + r());
            for (let n = 0; n < count; n++) {
                const x = (i + r()) * S, z = (j + r()) * S; let q = r() * total, pick = K.scenery[0]; for (const k of K.scenery) { q -= k[1]; if (q <= 0) { pick = k; break; } }
                const ink = pick[4] === 'p' ? this.land : pick[4], size = pick[2] + (r() - .35) * pick[3], yaw = r() * TAU, keep = r();
                // Things grow in clumps, with clearings between.
                if (noise(x / 80, z / 80, this.seed + 61) * .5 + .5 < K.clump + (keep - .5) * .3) continue;
                const L = this.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL)); if (L && Math.hypot(x - L.x, z - L.z) < L.flat) continue;
                const h = this.height(x, z), w = this.water(x, z), reed = /^(swampReed|mangrove)/.test(pick[0]), rock = pick[0].startsWith('karst');
                if (K.cave && !/^(caveShroom|boulder|rock)/.test(pick[0]) && !this.offWay(x, z, pick[0] === 'caveColumn' ? 22 : 15)) continue;      // nothing tall in our way under a roof
                if (pick[0] === 'caveColumn') { const top = this.ceiling(x, z), gap = top - h; if (gap > 28 && gap < 115) list.push({ m: pick[0], x, z, y: h - .8, yaw, s: (gap + 1.6) / 40, ink: INK[ink], big: MODELS.caveColumn.wide * gap / 80, step: 0 }); continue; }
                if (pick[0].startsWith('stalactite')) { const top = this.ceiling(x, z), drop = -MODELS[pick[0]].low * size; if (top < 9000 && top - drop > h + 16) list.push({ m: pick[0], x, z, y: top + .4, yaw, s: size, ink: INK[ink], big: MODELS[pick[0]].wide * size * .5, step: 0 }); continue; }      // hung from the roof, only where it is high
                if (a.under !== b.under && (K.under ? h > SEA - 9 : h < SEA + .7 && share < .97)) continue;      // what grows ashore stays ashore
                if (rock ? h > w + 3 : h < w + .25 && !(reed && h > w - 3)) continue;
                const M = MODELS[pick[0]], big = pick[5] ? pick[5] * size : 0;
                const e = big ? big * .7 : 1.5, low = Math.min(h, this.height(x + e, z), this.height(x - e, z), this.height(x, z + e), this.height(x, z - e)); // stand it on its lowest side
                if (!big && h - low > 2.6) continue;
                const mark = r();
                list.push({ m: pick[0], x, z, y: Math.max(low, reed ? w - 1 : rock ? w : -1e9) - M.low * size - (big ? .3 : .08) - (pick[0].startsWith('rock') ? .25 * size : 0), yaw, s: size, ink: mark < .04 && pick[0] === 'oak' ? INK.y : INK[ink], big: big || M.wide * size * .5, step: M.p.length > 1 ? -(mark + .01) : 0 });      // a step below 0: sways on its own
            }
        }
        { const homes = list.filter(q => HOUSED.test(q.m)); if (homes.length) list = list.filter(q => HOUSED.test(q.m) || !homes.some(b => { const r = (MODELS[b.m].wide || 8) * b.s * .6 + 2; return (q.x - b.x) ** 2 + (q.z - b.z) ** 2 < r * r; })); }      // no tree grows through a house
        this.patches.set(key, list); return list;
    }
    // Swamp plants gather round a few spots, tall ones in the middle and reeds round them, with open water and bare mud between.
    clumps(i, j, r, list) {
        const W = this, add = (m, x, z, s, ink, sink, big) => { const h = W.height(x, z); list.push({ m, x, z, y: h - sink - (big ? 0 : MODELS[m].low * s), yaw: r() * TAU, s, ink, big: big || MODELS[m].wide * s * .5 }); return true; };
        const clear = (x, z, d) => { const L = W.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL)); return !L || Math.hypot(x - L.x, z - L.z) > L.flat + d; };
        for (let n = 0; n < 2; n++) {
            if (r() > .46) continue; const cx = (i + r()) * PATCH, cz = (j + r()) * PATCH, w = W.water(cx, cz), h = W.height(cx, cz); if (h < w - 1.6 || h > w + 9 || !clear(cx, cz, 14)) continue;
            const size = .7 + r() * .7, tall = r() < .72 ? 1 + Math.floor(r() * 3) : 0, tint = INK.v.map(c => c * (.6 + r() * .25)), a0 = r() * TAU;
            for (let q = 0; q < tall; q++) { const d = q ? 2.5 + r() * 4 : 0, a = a0 + q * 2.3, x = cx + Math.cos(a) * d * size, z = cz + Math.sin(a) * d * size; add('alienUmbrellaPlantConnected', x, z, (q ? 2.4 + r() * 1.6 : 4.2 + r() * 2.6) * size, tint, .3); }
            for (let q = 0, all = Math.round((9 + r() * 9) * size); q < all; q++) { const a = r() * TAU, d = (2.5 + Math.sqrt(r()) * 10) * size, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, g = W.height(x, z); if (g < w - 2.6) continue; const k = .65 + r() * .35; add('tuft' + Math.floor(r() * 5), x, z, (1.15 + r() * .7) * (1.25 - d / 40), INK.t.map(c => c * k * .95), .2); }
        }
        // Trees of every sort and size along the water, and leafy ones up the hills.
        for (let n = 0; n < 4; n++) {
            const x = (i + r()) * PATCH, z = (j + r()) * PATCH, pick = r(), grow = r(), keep = r(); if (!clear(x, z, 14)) continue; const h = W.height(x, z), w = W.water(x, z), high = h > w + 4;
            if (high) { if (keep > .72) continue; const s = .42 + grow * .4, low = Math.min(h, W.height(x + 3, z), W.height(x - 3, z), W.height(x, z + 3), W.height(x, z - 3)); list.push({ m: 'gnarl' + [3, 4, 5, 9, 9][Math.floor(pick * 5)], x, z, y: Math.max(low, h - 3) - .2, yaw: r() * TAU, s, ink: INK.b, big: 8 * s }); }
            else if (n === 0 && keep < .1 && h > w - 5) { const s = .5 + grow * grow * .95; add('gnarl' + Math.floor(pick * 10), x, z, s, INK.b, Math.min(0, h - w) + .4, 12 * s); }
            else if (n === 1 && keep < .016 && h < w) { const s = 1.1 + grow * 1.2; add('stack' + Math.floor(pick * 14), x, z, s * (.4 + grow), INK.t.map(c => c * .8), .5, 7 * s); for (let q = 0; q < 2; q++) if (grow > .3 + q * .35) { const a = r() * TAU, e = 9 * s, u = x + Math.cos(a) * e, v = z + Math.sin(a) * e; if (clear(u, v, 14)) add('stack' + Math.floor(r() * 14), u, v, .35 + r() * .5, INK.t.map(c => c * .8), .5, 5); } }
        }
    }
    forget(i, j, far) {
        for (const [k, L] of this.landmarks) if (Number(k.split(',')[1]) * LAND_CELL > (j + 1) * PATCH + 6000) this.landmarks.delete(k);
        for (const key of this.flats.keys()) { const [a, b] = key.split(',').map(Number); if (Math.abs(a - i) > 26 || Math.abs(b - j) > 26) this.flats.delete(key); }
        for (const key of this.patches.keys()) { const [a, b] = key.split(',').map(Number); if (Math.abs(a - i) > far || Math.abs(b - j) > far) this.patches.delete(key); } }
}
const PATCH = 64;
for (const M of Object.values(MODELS)) { let low = 1e9, high = -1e9; for (let i = 1; i < M.p[0].length; i += 3) { low = Math.min(low, M.p[0][i]); high = Math.max(high, M.p[0][i]); } M.low = low; M.high = high;
    const range = k => { let a = 1e9, b = -1e9; for (let i = k; i < M.p[0].length; i += 3) { a = Math.min(a, M.p[0][i]); b = Math.max(b, M.p[0][i]); } return b - a; }; M.wide = Math.max(range(0), range(2)); M.deep = range(2); M.size = Math.max(range(0), range(1), range(2)); }
for (const k of ['uluru', 'kilimanjaro', 'machuPicchu', 'monumentValley', 'taj', 'iceberg']) MODELS[k].low = 0; // these are meant to reach below the ground
for (const k of ['ribs0', 'ribs1', 'ribs2', 'loneSkull0', 'loneSkull1', 'longBone0', 'longBone1', 'longBone2', 'greatSkull', 'hornSkull', 'archRib', 'tusk', 'logTube0', 'logTube1', 'logTube2', 'logTube3', 'logIn', 'logOut', 'redwood0', 'redwood1', 'redwood2', 'maple0', 'maple1', 'maple2', 'maple3', 'maple4', 'reefWreck', 'karst0', 'karst1', 'karst2', 'karst3', 'karst4', 'karst5', 'seaArch0', 'seaArch1', 'cave0', 'cave1', 'cave2', 'cave3', 'caveIn', 'caveOut']) MODELS[k].low = 0;      // part buried
for (const k of ['crystalVault0', 'crystalVault1', 'crystalVault2']) MODELS[k].low = 0;
for (const k of ['arch0', 'arch1', 'seaArch0', 'seaArch1', 'iceArch0', 'iceArch1', 'crystalVault0', 'crystalVault1', 'crystalVault2']) { const p = MODELS[k].p[0]; let u = 1e9; for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i]) < 3.5) u = Math.min(u, p[i + 1]); MODELS[k].under = u; }      // how high it is underneath
