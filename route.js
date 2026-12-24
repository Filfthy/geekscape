'use strict';
// Buildings that stand on stone foundations: they sit on the highest ground under them, so they never float, and the foundation fills in below on the downhill side.
const FOOTED = /^(mill|beamEngine|waterwheel|gasometer|terrace|shopRow|townHall|clockHall)$/;
function footY(W, m, x, z, s, yaw) { const M = MODELS[m], hw = (M.wide || 10) * s * .5, hd = (M.deep || 10) * s * .5, c = Math.cos(yaw), n = Math.sin(yaw), hs = []; for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) { const a = u * hw, b = v * hd; hs.push(W.height(x + a * c - b * n, z + a * n + b * c)); } hs.sort((a, b) => a - b); const y = hs[4], r0 = Math.hypot(hw, hd) * .92; W.flatten(x, z, r0, r0 * 2.1, y); return y - .1; }      // level a pad of ground under it, at the middle of the heights there, blending out into the slope
function footDry(W, m, x, z, s, yaw) { const M = MODELS[m], hw = (M.wide || 10) * s * .55, hd = (M.deep || 10) * s * .55, c = Math.cos(yaw), n = Math.sin(yaw); for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) { const a = u * hw, b = v * hd, px = x + a * c - b * n, pz = z + a * n + b * c; if (W.height(px, pz) < W.water(px, pz) + .4) return false; } return true; }
// The journey, part one: the winding way ahead, the herds and birds beside it, and the sky over it.
let STAY = Number(options.get('stay')) || 180;          // seconds in each biome
let PACE = Number(options.get('speed')) || 1.4;         // 1 is the gentle pace it was tuned at, which runs from about 22 to 58 a second
// ?route=0,12,1 : a fixed order of lands, for making films; after the starting one they come in this order, round and round.
const ROUTE = options.get('route') ? options.get('route').split(',').map(Number) : null;
const HEIGHT = Number(options.get('height')) || 1;        // 1 is the usual low flight; 2 is twice as high
// How far out trees, rocks and landmarks are drawn, from the Distance slider: 1 is the usual, up to 2.
const REACH = { v: 1 };
// Nothing jumps into view. A small thing comes up out of the dark over the last sixty units of its range, as it is only a few dots high there; a big one begins far beyond that, and takes three hundred over it.
// of(fade, size, wide): between which two distances a thing of that size comes up, the same sum as the one in draw.js.
const FADES = { of(fade, size, wide = fade[1]) { const t = smooth(4, 20, size), a = mix(fade[0], fade[1], .6); return [mix(a, a * 1.04, t), mix(fade[1], wide, t)]; }, SCENE: [330, 480, 760], scene() { const r = REACH.v * (flight.reach || 1); return [330 * r, 480 * r, REACH.v * 760 * (.3 + .7 * (flight.reach || 1))]; } };      // scene() is the scenery's, near to far: in thick country the small things stop short, and the great trees not so soon
const near = new draw.Ground(CELL), scenery = new draw.Group(), landmarks = new draw.Group(), bigMarks = new draw.Group(), animals = new draw.Group(), passers = new draw.Group(), sky = new draw.Sky(), loose = new draw.Loose();
const BEASTS = { // size, how many, speed (the game's own), and for those the game doesn't walk: ground covered in a stride, height off the ground
    wolf: [.82, [4, 8], 11], fox: [.55, [1, 4], 8], trex: [1.7, [1, 2], 9], raptor: [.72, [4, 9], 13], triceratops: [1.25, [3, 8], 6.5], sauropod: [2, [2, 5], 5],
    bison: [.95, [8, 18], 11], horse: [.95, [6, 13], 12], camel: [1, [4, 9], 6.5], elephant: [1.5, [4, 9], 4.6], jungleElephant: [1.6, [4, 8], 4.2], giraffe: [1.1, [3, 8], 8], llama: [.85, [5, 12], 7], zebra: [.95, [8, 17], 11], reindeer: [.95, [7, 15], 10.5],
    polarbear: [1.2, [1, 3], 4.5], stegosaur: [1.45, [2, 4], 4.2], crystalStag: [1.05, [5, 10], 9], glassmanta: [2.6, [2, 5], 11, 8, 9],
    seaTurtle: [1.5, [2, 5], 4, 5, .1], mammoth: [1, [3, 7], 4.4], moose: [1.2, [1, 3], 5], bear: [1.2, [1, 3], 4.2],
    boneRaptor: [.62, [3, 6], 10], boneMammoth: [1.9, [2, 5], 5], boneOx: [1.15, [4, 9], 6], scorpion: [1.15, [2, 5], 4.5],
    kangaroo: [1.1, [6, 12], 10.5, 7.2], penguin: [.9, [10, 26], 1.5, .62], rabbit: [.62, [6, 13], 7, 3.6], manta: [2.2, [3, 8], 10, 7, 5]
};
const flight = { time: 0, world: null, phase: 'cruise', since: 0, x: 0, y: 0, z: 0, heading: 0, climb: 0, roll: 0, look: 0, ground: 1, speed: PACE, order: [], seed: 1, shooting: null };
let rand = Math.random;
const ahead = h => [Math.sin(h), -Math.cos(h)];

// ---------- The way ahead ----------
// The route is laid down well in advance, curving gently, bending past landmarks. Nothing grows on it,
// so the camera can fly low without ever meeting a tree.
const STEP = 4, AHEAD = 1400, BEHIND = 300;
const way = { points: [], first: 0, heading: 0, bend: 0, at: 0, items: [], places: [], next: 0 };
function startWay(x, z, h) {
    // Begin well away from any landmark, and with none close ahead.
    for (let k = 0; k < 40; k++) { let near = 1e9; const [ax, az] = ahead(h), i = Math.floor(x / LAND_CELL), j = Math.floor(z / LAND_CELL);
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const L = flight.world.landmark(i + a, j + b); if (L) near = Math.min(near, Math.hypot(L.x - x, L.z - z), Math.hypot(L.x - x - ax * 250, L.z - z - az * 250)); } if (near > 480) break; x += 311; z += 173; }
    way.points = [[x, z, h]]; way.first = 0; way.heading = h; way.bend = 0; way.at = 0; way.last = 'city'; way.items = []; way.places = []; way.next = 150 + Math.floor(rand() * 350); way.in = null; layWay(); }
function layWay() {
    const f = flight;
    const reach = Math.max(AHEAD, (near.span + 24) * CELL * .72 + 300);      // always laid beyond the far corner of the ground, so a cave roof is cut along it
    while ((way.first + way.points.length) * STEP < way.at + reach) {
        const n = way.first + way.points.length, [x, z] = way.points[way.points.length - 1]; if (way.guide && way.guide(n)) continue;      // the backrooms lay their own way
        let want = noise(n * STEP / 190, 3.3, f.world.seed) * .0045 + noise(n * STEP / 600, 7.7, f.world.seed) * .002;
        // Keep to the lower ground, so the hills rise on either side.
        const low = [-1, 1].map(s => { const [sx, sz] = ahead(way.heading + s * .4); return f.world.surface(x + sx * 90, z + sz * 90) + f.world.surface(x + sx * 190, z + sz * 190); });
        want = clamp(want * .6 + clamp((low[0] - low[1]) * .0002, -.003, .003), -.0038, .0038);
        // Bend towards the next landmark until it will go by at a good distance.
        const ci = Math.floor(x / LAND_CELL), cj = Math.floor(z / LAND_CELL), [ax, az] = ahead(way.heading); let best = 1100, pick = 1100, mark = null;
        for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) {
            const L = f.world.landmark(ci + i, cj + j); if (!L) continue;
            const dx = L.x - x, dz = L.z - z, d = Math.hypot(dx, dz), e = L.big ? d * .5 : d; if (e < pick && dx * ax + dz * az > d * .1) { pick = e; best = d; mark = L; }
        }
        const close = mark, closeBy = best, T = stage.titan; if (T && (!mark || best > Math.max(T.pass ? 380 : 150, mark.pass * (T.pass ? 3 : 1.5)))) { const dx = T.x - x, dz = T.z - z, d = Math.hypot(dx, dz); if (d < 4200 && dx * ax + dz * az > d * .1) { best = d; mark = T; } }      // a great statue draws us from much further off, past anything smaller that we are not already going by
        if (mark && !mark.met && best < 900) { mark.met = true; if (/Skull$/.test(mark.kind)) mark.yaw = mark.items[0].yaw = Math.atan2(x - mark.x, -(z - mark.z)) + (rand() < .5 ? -1 : 1) * (mark.kind === 'greatSkull' ? .75 + rand() * .35 : rand() * .45); if (mark.kind === 'boneCastle') { const a = Math.atan2(x - mark.x, -(z - mark.z)) + (rand() - .5) * .7 - mark.yaw, c = Math.cos(a), s = Math.sin(a); mark.yaw += a; for (const q of mark.items) { const u = q.x - mark.x, v = q.z - mark.z; q.x = mark.x + u * c - v * s; q.z = mark.z + u * s + v * c; q.yaw += a; } } }      // a skull looks our way, and a castle turns its gate to us, long before it can be seen
        if (mark) {
            const dx = mark.x - x, dz = mark.z - z, right = dx * -az + dz * ax, side = right < 0 ? -1 : 1, aim = Math.atan2(dx, -dz) - side * Math.asin(Math.min(.95, mark.pass / Math.max(best, 1)));
            let turn = (aim - way.heading) % TAU; if (turn > Math.PI) turn -= TAU; if (turn < -Math.PI) turn += TAU;
            const gate = mark === T && !T.pass; want = mix(want, clamp(turn * (gate ? .03 : .015), -.0042, .0042), gate || best < mark.pass * 1.5 ? 1 : .7); if (gate) way.gate = n;      // straight between the feet of the ones that stand astride
        }
        { const off = wrap(way.heading); want = clamp(want - off * .0034 * smooth(.45, 1.1, Math.abs(off)) * (way.gate === n ? .25 : 1), -.0045, .0045); }      // northwards, more or less
        way.bend += (want - way.bend) * .09;
        // Too close to one and still heading in: turn away from it, harder the nearer it is.
        if (mark && best < mark.pass * 1.35) { const dx = mark.x - x, dz = mark.z - z, right = dx * -az + dz * ax, miss = Math.abs(right), inward = (dx * ax + dz * az) / best; if (inward > 0 && miss < mark.pass) way.bend += -Math.sign(right || 1) * .0075 * inward * smooth(mark.pass * 1.35, mark.pass * .95, best); }
        way.heading += way.bend * STEP; const [bx, bz] = ahead(way.heading);
        const spot = [x + bx * STEP, z + bz * STEP, way.heading, 0]; passage(n, spot, best < 420 || close && closeBy < 420); way.points.push(spot);
    }
    while ((way.first + 1) * STEP < way.at - BEHIND) { way.points.shift(); way.first++; }
    while (way.items.length && way.items[0].n < way.first) way.items.shift(); while (way.places.length && way.places[0].to < way.first) way.places.shift();
}
// How high the underside of something standing over the way is, along the middle of it.
function lid(q) {
    const M = MODELS[q.m]; if (M.lid === undefined) { M.lid = 1e9; const p = M.p[0], T = M.t || []; for (let k = 0; k < T.length; k += 3) for (let e = 0; e < 3; e++) { const a = T[k + e] * 3, b = T[k + (e + 1) % 3] * 3; for (const x of [-3, 0, 3]) { const u = (x - p[a]) / (p[b] - p[a]); if (u >= 0 && u <= 1) { const y = mix(p[a + 1], p[b + 1], u); if (y > 5) M.lid = Math.min(M.lid, y); } } } }
    return q.y + M.lid * q.s;
}
// Whether we can be low enough to pass beneath it: not where the ground is high close by, nor where we are climbing out of the sea.
function fitsUnder(q) {
    const W = flight.world, before = []; for (let d = -260; d <= -12; d += 12) before.push(W.surface(...onWay(q.n * STEP + d))); const top = lid(q) - 4 - Math.max(0, Math.max(...before) - Math.min(...before) - 14) * .6;      // a sharp hill just before it throws us higher
    for (let d = -600; d <= 228; d += d < -96 ? 24 : 12) { const [x, z] = onWay(q.n * STEP + d), [P, , t] = W.leg(-z), y = Math.max(W.surface(x, z) + (d < -12 ? 8 : 6.5), P.kinds[0].under && t > .13 ? SEA + 7.5 : -1e9); if (y > top + (d < 0 ? Math.max(0, -d - 20) * .095 : Math.max(0, d - 6) * .19)) return false; }
    return true;
}
// Places to fly through: things close on both sides for a while, then open country again.
function passage(n, spot, busy) {
    const [x, z, h] = spot, W = flight.world;
    if (!way.in) {
        if (n < way.next || busy) return; const [a, b, t] = W.country(x, z), K = t < .5 ? a : b;
        let pick = K.through[Math.floor(rand() * K.through.length)]; if (pick === way.lastPick) { const L = K.through.filter(q => q !== pick); if (L.length) pick = L[Math.floor(rand() * L.length)]; } { const Q = PASSAGES[pick], long = (Q.long || 105) * STEP + 60; if (Q.sea || Q.level || Q.link || Q.whole) { const A = W.leg(-z - 140), B = W.leg(-z + long + 140); if (A[0] !== B[0] || A[2] > 0 || B[2] > 0) { way.next = n + 30; return; } } }      // no cave or channel where the land is turning
        if (pick === 'city' && way.last === 'city') pick = K.through[0]; way.last = pick;
        way.lastPick = pick; way.in = { P: PASSAGES[pick], from: n, to: n + (PASSAGES[pick].long || 60 + Math.floor(rand() * 45)), rows: {}, y: Math.max(W.height(x, z), W.water(x, z) + .5) }; way.places.push(way.in);
    }
    const I = way.in, P = I.P; if (n >= I.to) { way.in = null; way.next = n + 420 + Math.floor(rand() * 420); return; }
    const [ax, az] = ahead(h), end = Math.min(n - I.from, I.to - n); spot[3] = P.rows[P.rows.length - 1] + 4;
    if (P.each) P.each(n, I, x, z, h, end, W); if (P.level) { const k = smooth(0, 12, end), g = Math.max(W.bare(x, z), W.water(x, z) + .5); if (P.sea) I.y = W.water(x, z) - P.sea; else I.y += clamp((g - I.y) * .04, -.5, .5); W.flatten(x, z, P.level[0] * k, P.level[0] * k + (P.level[1] - P.level[0]) * Math.max(k, .2), I.y); }
    if (P.links && end > 3 && (n - I.from) % 4 === 0) { const u = (n - I.from) / (I.to - I.from); way.items.push({ n, m: 'archRib', x, z, s: .98 + .72 * Math.pow(Math.sin(Math.PI * u), .8) * (u < .5 ? 1 : .9), yaw: h, ink: INK.h, big: 0, over: true }); }      // swelling to the middle and away again
    if (P.link && n - I.from >= 28 && I.to - n >= 16 && (n - I.from) % 4 === 0) way.items.push({ n, m: n - I.from === 28 ? P.from : I.to - n < 20 ? P.to : P.link[Math.floor(rand() * P.link.length)], x, z, s: 1, yaw: h, ink: INK[P.ink], big: 0, sea: P.sea, deep: P.under });
    const add = (m, off, s, yaw, ink) => way.items.push({ n, m, x: x - az * off, z: z + ax * off, s, yaw, ink: INK[ink], big: 0, sea: P.sea, deep: P.under, step: MODELS[m].p.length > 1 ? -(rand() + .01) : 0 });
    if (P.arch && end > 22 && (I.arch = (I.arch ?? 40) - STEP) < 0) { I.arch = P.arch * (.7 + rand() * .7); const k = P.arches ? P.arches[Math.floor(rand() * P.arches.length)] : rand() < .5 ? 'arch0' : 'arch1'; if (P.arches) { I.arched = n; for (let i = way.items.length - 1; i >= 0 && way.items[i].n > n - 3; i--) if (P.m.includes(way.items[i].m)) way.items.splice(i, 1); } add(k, 0, (P.span || 14) / MODELS[k].under, h, INK[P.ink] ? P.ink : P.ink[Math.floor(rand() * P.ink.length)]); way.items[way.items.length - 1].over = true; return; }      // nothing planted in the arch itself
    P.rows.forEach((row, i) => { for (const side of [-1, 1]) {
        if (n - I.arched < 3) continue; const key = i * side + (side > 0 ? 100 : 0); if ((I.rows[key] = (I.rows[key] ?? rand() * P.gap) - STEP) > 0) continue; I.rows[key] += P.gap * (P.uneven ? (rand() < .2 ? 1.7 + rand() * 1.4 : .45 + rand() * .65) : .75 + rand() * .5) * (1 + i * .12);      // uneven ones stand in groups, with gaps
        const m = P.m[Math.floor(rand() * P.m.length)], M = MODELS[m], s = (P.size[0] + (P.uneven ? rand() * rand() : rand()) * P.size[1] * (P.uneven && i ? 1.25 : 1)) * (P.k?.[m] || 1), half = (P.along ? M.deep : M.wide) * s * .5;
        add(m, side * Math.max(row + (rand() - .5) * 3 * (i ? 1 : .3), (P.uneven ? 7.6 : 4.6) + half), s, P.lean ? h + (side > 0 ? 0 : Math.PI) + (rand() - .5) * .25 : P.along ? h - Math.PI / 2 + (rand() < .5 ? Math.PI : 0) : P.facing ? h - side * Math.PI / 2 + (rand() - .5) * P.facing : P.square ? h + Math.floor(rand() * 4) * Math.PI / 2 : rand() * TAU, P.ink[Math.floor(rand() * P.ink.length)]);
    } });
}
// Where the land next turns, and into what. soon: as near ahead as can be done without changing anything already in sight.
function turnTo(to, soon) {
    const f = flight, W = f.world, u = -f.z, fronts = W.fronts; let cut = u + 620, n = way.first; const SWAY = 130;      // as far as a front wavers to either side of its line
    const q0 = () => fronts.length ? fronts[fronts.length - 1].to : W.first, joint = q => { const A = PLANETS[q0()], B = PLANETS[to]; q.e = edgeOf(A, B); q.g = edgeOf(B, A); if (A.name === 'The Deep' || B.name === 'The Deep') q.wide = 1150; return q; };
    if (soon) {
        const next = fronts.find(q => q.u > cut); for (const q of fronts.filter(q => q.u > cut)) fronts.splice(fronts.indexOf(q), 1);
        if (next && next.u - next.run - SWAY < cut) { next.to = to; next.u = Math.max(next.u, cut + SWAY); next.wide = 720; next.g = edgeOf(PLANETS[to], PLANETS[q0()]); if (PLANETS[to].name === 'The Deep' || PLANETS[q0()].name === 'The Deep') next.wide = 1150; cut = next.u - SWAY; fronts.push(next); } else { const q = fronts[fronts.length - 1]; if ((q ? q.to : W.first) === to) { if (!next) return; } else { const at = Math.max(cut, q ? q.u + q.wide + 100 : -1e9); fronts.push(joint({ u: at + SWAY + 340, run: 340, wide: 720, to })); } }
        // The way beyond is laid again too, but never breaking off inside a tunnel or an avenue.
        let end = way.points.findIndex(p => -p[1] > cut); if (end > 0) { n = way.first + end; for (const p of way.places) if (p.from < n + 4 && p.to > n) n = p.to + 1; if (n < way.first + way.points.length - 2) { way.points.length = n - way.first; way.items = way.items.filter(q => q.n < n); way.places = way.places.filter(p => p.from < n); way.in = null; way.next = Math.min(way.next, n + 120); const a = way.points[way.points.length - 2], b = way.points[way.points.length - 1]; way.heading = b[2]; way.bend = (b[2] - a[2]) / STEP; cut = Math.max(cut, -b[1]); } else cut = Math.max(cut, -way.points[way.points.length - 1][1] + (way.in ? (way.in.to - n) * STEP : 0)); }
        stage.props = stage.props.filter(p => p.s < n * STEP); if (stage.gate && stage.gate.s >= n * STEP) { stage.gate = null; stage.hush = 0; } if (stage.titan && -stage.titan.z - stage.titan.flat * 2 > cut) { stage.titan = null; stage.nextTitan = 8; }
    } else { const run = 700, far = Math.max((STAY - 45) * PACE * 37, 2400 + run); fronts.push(joint({ u: u + far, run, wide: 480 + 190 * PACE, to })); cut = u + far - run - SWAY; }
    W.renew(cut);
    // A great statue past the cut keeps its place, or something small would be put there and we would steer round that and through the statue. If it is no longer in a land of its own it goes, too far off yet to be seen.
    { const T = stage.titan; if (T && -T.z - T.flat * 2 > cut) { const [a, b, t] = W.country(T.x, T.z), own = TITANS[(t < .5 ? a : b).name]; if (own && own[0] === T.titan) W.landmarks.set(Math.floor(T.x / LAND_CELL) + ',' + Math.floor(T.z / LAND_CELL), T); else { stage.titan = null; stage.nextTitan = 8; } } }
    if (soon) { near.forget(); f.patchAt = null; }
}
// Anything may turn into anything: every biome once, in no order, before any comes round again.
// The next land: the one already promised on the panel if there is one, or else the next of a shuffled round of them all.
function pick(not) { const f = flight; if (f.upNext !== undefined && f.upNext !== not) { const t = f.upNext; f.upNext = undefined; return t; } return shuffled(not); }
function shuffled(not) { const f = flight; if (ROUTE) { f.ri = f.ri || 0; for (let k = 0; k < ROUTE.length; k++) { const i = ROUTE[f.ri++ % ROUTE.length]; if (i !== not && PLANETS[i]) return i; } } f.order = (f.order || []).filter(i => i !== not); if (!f.order.length) f.order = PLANETS.map((_, i) => [rand(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]).filter(i => i !== not && !PLANETS[i].off); return f.order.shift(); }
// Keeps a turn always laid out ahead, and the colour of the land up to date.
function drift() {
    const f = flight, W = f.world, u = -f.z, P = W.here(u + 60), i = PLANETS.indexOf(P); W.tint(u + 60, INK.land); f.land = W.tint(u + 60, f.land || [0, 0, 0], true);
    if (i !== W.index) { W.index = i; W.planet = P; if (stage.nextTitan > 1e8 && !stage.titan) stage.nextTitan = 20; }
    while (W.fronts.length > 1 && W.fronts[0].u + W.fronts[0].wide < u - 4000) W.first = W.fronts.shift().to;
    const last = W.fronts[W.fronts.length - 1]; if (STAY < 1e9 && (!last || last.u + last.wide < u)) { const at = last ? last.to : W.first; turnTo(pick(at)); }
    const T = stage.titan; if (T && -T.z < u - 2700) { stage.titan = null; stage.nextTitan = 25 + rand() * 30; }
}
const within = (a, b) => way.places.some(p => p.from * STEP < b && p.to * STEP > a);      // is there one between these two distances?
function onWay(s) { // the place and heading this far along
    const u = clamp(s / STEP - way.first, 0, way.points.length - 1.001), i = Math.floor(u), t = u - i, a = way.points[i], b = way.points[i + 1];
    return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
}
// The way as we fly it: a curve drawn through its short straight pieces, so that a tight turn is one sweep and not a string of little kinks.
function glide(s) {
    const P = way.points, top = P.length - 1, u = clamp(s / STEP - way.first, 0, top - .001), i = Math.floor(u), t = u - i, q = 1 - t, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(top, i + 2)];
    const A = q * q * q / 6, B = (3 * t * t * t - 6 * t * t + 4) / 6, C = (3 * q * q * q - 6 * q * q + 4) / 6, D = t * t * t / 6; return [0, 1, 2].map(k => a[k] * A + b[k] * B + c[k] * C + d[k] * D);
}
const roomAt = n => 3.2 + 3.4 * (noise(n / 60, 5.5, flight.world.seed) + .7);     // how open the way is here
function* gathering(pi, pj) { // everything within sight, but nothing standing on the way: worked out a few hundred things at a time, over a dozen frames or so
    const far = Math.max(.45, REACH.v * (flight.reach || 1)), R = Math.ceil(7.2 * far + .8), scene = FADES.scene(), RB = Math.ceil(scene[2] / PATCH) + 1, list = [], by = new Map(), rounds = stage.rounds(); const many = 260 * Math.max(1, far * far); let left = many; stage.circles = rounds;      // only as far as the scenery is drawn, and beyond that only what is big
    way.points.forEach(([x, z, , p3], i) => {
        const q = [x, z, Math.max(p3, roomAt(way.first + i))];
        for (let a = Math.floor((x - 64) / PATCH); a <= Math.floor((x + 64) / PATCH); a++) for (let b = Math.floor((z - 64) / PATCH); b <= Math.floor((z + 64) / PATCH); b++) { const k = a + ',' + b; let l = by.get(k); if (!l) by.set(k, l = []); l.push(q); }
    });
    for (let i = -RB; i <= RB; i++) for (let j = -RB; j <= RB; j++) {
        const rr = i * i + j * j, outer = rr > R * R + 4; if (rr > RB * RB + 4) continue; const on = by.get((pi + i) + ',' + (pj + j)), least = (Math.sqrt(rr) - 1.5) * PATCH, here = outer ? tallOnes(flight.world.patch(pi + i, pj + j)) : flight.world.patch(pi + i, pj + j); if ((left -= here.length + 1) < 0) { stage.circles = null; yield; left = many; stage.circles = rounds; }
        for (const q of here) { if (outer && FADES.of(scene, MODELS[q.m].size * q.s, scene[2])[1] < least) continue; if (on && on.some(p => { const r = p[2] + q.big; return (p[0] - q.x) ** 2 + (p[1] - q.z) ** 2 < r * r; })) continue; if (stage.clear(q)) { BARRED.add(q); continue; } if (BARRED.has(q) && !unseen(q, scene)) continue; list.push(q); }
    }
    const W = flight.world, x0 = (pi + .5) * PATCH, z0 = (pj + .5) * PATCH;
    for (const q of way.items) { if (--left < 0) { stage.circles = null; yield; left = many; stage.circles = rounds; }
        if (Math.abs(q.x - x0) > 800 * Math.max(1, far) || Math.abs(q.z - z0) > 800 * Math.max(1, far)) continue; if (stage.clear(q)) { BARRED.add(q); continue; } if (BARRED.has(q) && !unseen(q, scene)) continue;      // the wayside planting gives way to a sight's clearing too
        if (window.CAVE_MODELS && W.caved(q.x, q.z) >= .02 && (!CAVE_MODELS.has(q.m) || !caveTint(W, q))) { q.dry = false; continue; }      // nothing from outside comes in under the roof
        if (q.y === undefined && /^stalactite/.test(q.m)) { q.y = W.ceiling(q.x, q.z) + .4; q.dry = q.y < 9000; }
        if (q.y === undefined && FOOTED.test(q.m)) { q.y = footY(W, q.m, q.x, q.z, q.s, q.yaw); q.dry = footDry(W, q.m, q.x, q.z, q.s, q.yaw); }
        if (q.y === undefined) { const g = Math.min(...[[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].map(([a, b]) => W.height(q.x + a, q.z + b))); q.dry = g > W.water(q.x, q.z) - (/gnarl|stack/.test(q.m) ? 20 : /serac|crystal/.test(q.m) ? 2 : /^mangrove/.test(q.m) ? 3.5 : -.2); if (q.sea) { q.dry = true; q.y = /^(karst|cave|seaArch|iceberg|iceArch|floe)/.test(q.m) ? W.water(q.x, q.z) + (/^floe/.test(q.m) ? .05 : 0) : g - MODELS[q.m].low * q.s - .3; } else if (/gnarl|stack/.test(q.m)) q.y = Math.max(g, W.water(q.x, q.z) - 1) - .4; else if (/^mangrove/.test(q.m)) q.y = Math.max(g, W.water(q.x, q.z) - 1) - MODELS[q.m].low * q.s - .08; else if (/^crookHouse|^nave/.test(q.m)) q.y = g + .1; else q.y = g - MODELS[q.m].low * q.s - .1; }
        if (q.over && q.fits === undefined) { q.fits = fitsUnder(q); if (!q.fits) q.dry = false; }
        if (q.dry && W.sheer && /^pine/.test(q.m) && W.sheer(q.x, q.z)) q.dry = false;      // no tree stands on a cliff face
        if (q.dry && W.depth(q.x, q.z) > .05 && !/^mangrove/.test(q.m) && (q.deep ? q.y + MODELS[q.m].high * q.s > SEA - 2 : q.y < SEA + .3)) q.dry = false;
        if (q.dry) list.push(q);
    }
    stage.circles = null; return list;
}
function gather(pi, pj) { const job = gathering(pi, pj); let r; do r = job.next(); while (!r.done); return r.value; }      // all at once
// Called each frame: when we have come into another square, or something is to be cleared, what is in sight is found again bit by bit, and changed over when it is all there.
let job = null; function look() {
    const f = flight, pi = Math.floor(f.x / PATCH), pj = Math.floor(f.z / PATCH), moved = !f.patchAt || f.patchAt[0] !== pi || f.patchAt[1] !== pj, far = !f.seen || !job && !f.lookAt0 || f.lookWorld !== f.world || Math.abs(f.lookAt0[0] - pi) > 1 || Math.abs(f.lookAt0[1] - pj) > 1 || (f.ground || 0) < .3 || f.lookFar !== REACH.v;
    if (far && moved || far && job) { job = null; f.patchAt = f.lookAt0 = [pi, pj]; f.lookWorld = f.world; f.lookFar = REACH.v; scenery.fill(f.seen = gather(pi, pj)); lastSeen = null; letGo(f.seen); marksNear(pi, pj); return; }
    if (moved && !job) { f.patchAt = f.lookAt0 = [pi, pj]; job = { run: gathering(pi, pj), at: [pi, pj], stage: 0 }; }
    if (!job) return; if (job.stage === 0) { const r = job.run.next(); if (r.done) { job.list = r.value; job.stage = 1; } } else if (job.stage === 1) { letGo(job.list); job.stage = 2; } else if (job.stage === 2) { scenery.fill(f.seen = job.list); job.stage = 3; } else { marksNear(...job.at); job = null; }
}
function marksNear(pi, pj) { const f = flight; f.world.forget(pi, pj, Math.ceil(16 * Math.max(1, REACH.v)));
    const ci = Math.floor(f.x / LAND_CELL), cj = Math.floor(f.z / LAND_CELL), marks = [], big = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = f.world.landmark(ci + i, cj + j); if (L && !L.titan) for (const q of L.items) { if (q.big) big.push(q); else marks.push(q); } } landmarks.fill(marks); bigMarks.fill(big); }
const TALL = new WeakMap(), tallOnes = l => { let t = TALL.get(l); if (!t || t.n !== l.length) { t = l.filter(q => MODELS[q.m].size * q.s > 6); t.n = l.length; TALL.set(l, t); } return t; };
// Whatever has been cleared away for something comes back once we are not looking, never in front of our eyes.
const BARRED = new WeakSet(), unseen = (q, scene) => { const f = flight, dx = q.x - f.x, dz = q.z - f.z, d = Math.hypot(dx, dz), [ax, az] = ahead(f.heading); if (d > 25 && (dx * ax + dz * az) / d > .5 && d < FADES.of(scene, MODELS[q.m].size * q.s, scene[2])[1] * .95) return false; BARRED.delete(q); return true; };
// Something that drifts along by itself and now and then finds no room: it comes and goes over a second, and stays where it last had room while it does. Gives how much of it there is, and where.
const EASED = new Map(); function eased(key, spot, ok) { const t = flight.time; let e = EASED.get(key); if (!e || t - e.t > 1 || t < e.t) EASED.set(key, e = { v: ok ? 1 : 0, at: null, t }); e.v = clamp(e.v + (ok ? 1 : -1) * (t - e.t) / 1.1, 0, 1); e.t = t; if (ok) e.at = spot; if (EASED.size > 500) for (const [k, v] of EASED) if (t - v.t > 1) EASED.delete(k); return e; }
// What has to go while it can be seen, because something is about to stand there, goes dark over a second or two and is not simply gone.
const LEAVING = []; let lastSeen = null;
function letGo(list) { const f = flight, was = lastSeen; lastSeen = new Set(list); if (!was || !f.ground || f.ground < .5) return; const [ax, az] = ahead(f.heading), scene = FADES.scene();
    for (const q of was) { if (lastSeen.has(q)) continue; const dx = q.x - f.x, dz = q.z - f.z, d = Math.hypot(dx, dz); if (d < 12 || d > FADES.of(scene, MODELS[q.m].size * q.s, scene[2])[1] || (dx * ax + dz * az) / d < .6) continue; LEAVING.push([q, 0]); } if (LEAVING.length > 260) LEAVING.length = 0; }
function leaving(dt, close) { for (const l of LEAVING) { l[1] += dt; const [q, t] = l; if (t < 1.6) close.push({ ...q, bright: (q.bright ?? 1) * smooth(1.6, 0, t) }); } while (LEAVING.length && LEAVING[0][1] >= 1.6) LEAVING.shift(); }
// What the ground does ahead: how high to be here, and how fast to climb to clear what is coming in good time.
function ride(s, y, speed, clear, far = 330) {
    const ground = d => { const [x, z] = onWay(s + d); return flight.world.surface(x, z); };
    let want = ground(0) + clear, climb = -1e9, top = -1e9;
    for (let d = -6; d <= far; d += d < 60 ? 6 : 18) {
        const g = ground(d), safe = g + mix(clear * .75, clear + 2, clamp(d / 330, 0, 1)); top = Math.max(top, g);
        if (d < 30 + speed * .5) want = Math.max(want, safe); if (d > 4) climb = Math.max(climb, (safe - y) / (d / speed));
    }
    return { want, climb, rise: top - ground(0) };
}

// ---------- Herds and birds ----------
// Herds come from anywhere: towards us, across in front, slanting in, or running along with us for a while. Each animal is kept
// as a place along the way and a distance to its right, so wherever the herd is going it can be kept from under us.
const HUNTED = { reindeer: 'wolf', bison: 'wolf', llama: 'wolf', rabbit: 'fox', triceratops: 'raptor', sauropod: 'raptor', boneOx: 'boneRaptor' }, COAT = { boneRaptor: INK.h, boneOx: INK.h, scorpion: [1, .42, .12], seaTurtle: [.75, 1, .55], moose: [.85, .55, .34], bear: [.9, .5, .24], penguin: INK.w, manta: INK.c, glassmanta: INK.c, rabbit: INK.w, wolf: [.62, .72, .95] };
const roomFor = kind => 8.5 + MODELS[kind].wide * BEASTS[kind][0] * .5;
function herd(want, lone) {
    const f = flight, W = f.world, q = rand(), side = rand() < .5 ? -1 : 1; let s = way.at + 330 + rand() * 60, off, going;
    const [px, pz, h] = onWay(s), [ax, az] = ahead(h), [a, b, t] = W.country(px, pz), K = t < .5 ? a : b; if (!K.animals.length || within(s - 130, s + 130) || (K.under ? W.depth(px, pz) < .999 : W.depth(px, pz) > 0) || W.leg(-pz + 500)[2] > 0 && W.depth(px, pz - 500) > 0) return false;
    let kind = want || K.animals[Math.floor(rand() * K.animals.length)]; if (kind === f.lastKind && !want) kind = K.animals[Math.floor(rand() * K.animals.length)]; const B = BEASTS[kind], room = roomFor(kind), v = B[2];
    // going: 0 is the way we are going, half a turn is straight at us.
    if (q < .34) { off = side * (room + 5 + rand() * 20); going = Math.PI + side * (rand() - .35) * .3; }                                              // towards us
    else if (q < .7) { const u = 1.15 + rand() * .8, time = (s - way.at - 75 - rand() * 60) / Math.max(30, f.speed); off = side * (12 + v * Math.sin(u) * time); going = -side * u; }       // across in front
    else if (q < .88) { const u = 2.1 + rand() * .55; off = side * (room + 25 + rand() * 45); going = -side * u; }                                      // slanting in
    else { off = side * (room + 6 + rand() * 20); going = side * rand() * .35; s -= 60; }                                                              // along with us
    const x = px - az * off, z = pz + ax * off, L = W.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL)); if (L && Math.hypot(x - L.x, z - L.z) < L.flat + 60) return false;
    if (K.sea && (W.height(x, z) > W.water(x, z) - .8 || W.height(px, pz) > W.water(px, pz) + 2)) return false; if (!B[4] && !K.clumps && (W.height(x, z) < W.water(x, z) + .4 || W.height(px, pz) < W.water(px, pz) + .4)) return false;
    f.lastKind = kind; const put = (kind, n, back) => {
        const B = BEASTS[kind], list = [], space = Math.max(B[0] * 4.6, MODELS[kind].wide * B[0] * 1.15), c = Math.cos(going), d = Math.sin(going), go = .85 + rand() * .3, root = Math.sqrt(n);
        for (let i = 0; i < n; i++) { const across = (rand() - .5) * space * root * 1.1, along = (.5 - (i + rand() * .6) / n) * space * root * 1.9 - back; list.push({ s: s + along * c - across * d, off: off + along * d + across * c, turn: going, step: rand(), size: B[0] * (rand() < .18 && n > 2 ? .62 : .92 + rand() * .16), pace: go * (.96 + rand() * .08), sway: rand() * 9 }); }
        f.herds.push({ kind, B, list, s, going, calm: rand() * 9, age: 0 });
    };
    const n = lone ? (kind === 'penguin' ? 3 : 1) + (rand() < .5) : Math.round(mix(B[1][0], B[1][1], rand())); put(kind, n, 0); if (lone) return true;
    if (kind === 'polarbear' && n === 3) f.herds[f.herds.length - 1].list.forEach((q, i) => { if (i) q.size = B[0] * .46; });      // a mother and two cubs
    if (HUNTED[kind] && K.animals.includes(HUNTED[kind]) && rand() < .4) put(HUNTED[kind], 3 + Math.floor(rand() * 3), 24 + B[0] * 9); return true;
}
function moveHerds(dt) {
    const f = flight, W = f.world, all = [];
    for (const h of f.herds) {
        h.age = (h.age || 0) + dt; const come = smooth(0, 2.4, h.age); const M = MODELS[h.kind], B = h.B, v0 = B[2], room = roomFor(h.kind), over = B[4] || 0, colour = INK[['', 'w', 'r', 'g', 'y', 'c', 'm', 'u', 'o'][M.c]] || COAT[h.kind] || INK.w; let sum = 0;
        for (const q of h.list) {
            let goal = h.going + Math.sin(f.time * .23 + h.calm) * .12 + Math.sin(f.time * .4 + q.sway) * .05, hurry = 1; const gap = q.s - way.at, out = q.off < 0 ? -1 : 1, far = Math.abs(q.off);
            // As we come up on them they break away to whichever side they are on.
            if (gap > -12 && gap < 60 + room * 4 && far < room + 4 && Math.sin(goal) * out < .55) { const push = 1 - smooth(room - 2, room + 4, far); goal += wrap(out * (Math.cos(goal) > 0 ? 1.05 : 2.1) - goal) * push; hurry = 1 + .45 * push * smooth(95, 60, gap); }
            const sea = /^(seaTurtle|manta)$/.test(h.kind) && W.planet.land === 'l', swims = h.kind === 'seaTurtle', free = (x, z, room) => swims ? openSea(x, z, room) : !rockList().some(r => Math.hypot(x - r[0], z - r[1]) < r[2] + room);
            if (sea && q.x !== undefined) { if ((q.look = (q.look || 0) - dt) < 0) { q.look = .3; q.veer = 0; const ph = onWay(q.s)[2], way1 = g => { for (const d of [9, 18, 28]) { const [bx, bz] = ahead(ph + g); if (!free(q.x + bx * d, q.z + bz * d, 5)) return false; } return true; }; if (!way1(goal)) for (const e of [.5, -.5, 1, -1, 1.6, -1.6, 2.4, -2.4, Math.PI]) if (way1(goal + e * out)) { q.veer = e * out; break; } q.deep = free(q.x, q.z, swims ? 4 : 2) ? 0 : 1; } goal += q.veer; q.sunk = clamp((q.sunk ?? 1) + (q.deep ? 1.2 : -.5) * dt, 0, 1); }      // round the rocks, and under if there is no way round
            q.turn += clamp(wrap(goal - q.turn), -2.2 * dt, 2.2 * dt); const v = v0 * q.pace * hurry, [px, pz, ph] = onWay(q.s), bend = (onWay(q.s + 8)[2] - ph) / 8;
            q.s += v * Math.cos(q.turn) * dt / Math.max(.6, 1 - bend * q.off); q.off += v * Math.sin(q.turn) * dt;
            if (gap > -8 && gap < 8 + room * 2.6 && far < room - 2) q.off += out * dt * room * .9 * (1 - far / room);
            q.step = (q.step + dt * v / ((B[3] || M.stride) * q.size)) % 1; sum += q.s;
            const [ax, az] = ahead(ph), x = px - az * q.off, z = pz + ax * q.off, yaw = ph + q.turn, g = over ? W.surface(x, z) : Math.max(W.height(x, z), W.water(x, z) - (h.kind === 'sauropod' ? 2.2 * q.size : .4)), [bx, bz] = ahead(yaw), e = 1.2 * q.size;
            const rise = over || h.kind === 'sauropod' ? 0 : Math.atan2(W.height(x + bx * e, z + bz * e) - W.height(x - bx * e, z - bz * e), 2 * e); q.tip = q.tip === undefined ? rise : q.tip + (rise - q.tip) * Math.min(1, dt * 6); q.y = q.y === undefined || !over ? g : q.y + (g - q.y) * Math.min(1, dt * .8);
            q.x = x; q.z = z; if (sea) { if (swims) q.y = g - (q.sunk ?? 1) * 5; q.fade = 1 - (q.sunk ?? 1); if (q.fade < .05) continue; } all.push({ m: h.kind, x, y: q.y + (over ? over + Math.sin(f.time * .5 + q.sway) : 0), z, s: q.size, yaw: yaw + (h.kind.endsWith('manta') ? Math.PI : 0), step: q.step, tip: clamp(q.tip, -.5, .5), ink: colour, bright: (sea ? q.fade : 1) * come });
        }
        h.s = sum / h.list.length;
    }
    f.herds = f.herds.filter(h => h.s > way.at - 70 && h.s < way.at + 560);
    animals.fill(all);
}
const wrap = a => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
// The giants, one kind to each land and seldom seen. Three leap out of the ground and back (once through their frames);
// the others wade, stride or drift along beside the way, kept as a distance along it and to its right so we never meet.
const GIANTS = {
    worm: { lasts: 15, off: [82, 107], lead: 7, leap: 70, spray: 'y', ink: 'o' }, whale: { lasts: 10, off: [66, 88], lead: 4.5, leap: 44, wet: true, long: 46, spray: 'w', ink: 'u' }, mobyDick: { lasts: 13, off: [118, 150], lead: 4.5, leap: 44 * 2.6, wet: true, long: 65, spray: 'w', ink: 'w', size: 2.6 }, serpent: { lasts: 17, off: [80, 108], lead: 7.5, leap: 118, size: 1.4, spray: 'o', ink: 'y' },
    kraken: { lasts: 24, off: [78, 105], lead: 8, wet: true, deep: 60, size: 1.3, rate: .14, ink: 'm' }, nessie: { lasts: 26, off: [46, 72], lead: 8, wet: true, deep: 44, size: 1.6, rate: .28, speed: 3.5, long: 75, ink: 'g' },
    turtleIsle: { lasts: 58, off: [80, 125], lead: 12, wet: true, deep: 52, size: 2.4, rate: .085, speed: 4, long: 60, ink: 'l' },
    woodStag: { lasts: 75, off: [70, 98], start: 900, size: 5, speed: 7, ink: 'j', puff: true },
    boneRex: { lasts: 75, off: [72, 100], start: 900, size: 4.6, speed: 10, ink: 'h', puff: true }, boneMammoth: { lasts: 75, off: [70, 98], start: 900, size: 5, speed: 7, ink: 'h', puff: true },
    jelly: { lasts: 60, off: [55, 90], start: 760, rate: .2, speed: 5, high: 62, ink: 'c' }, colossus: { lasts: 75, off: [85, 120], start: 900, size: 6.2, speed: 8, ink: 'c', puff: true }, strider: { lasts: 75, off: [75, 110], start: 900, size: 6.5, speed: 8, ink: 'c' },
    mammoth: { lasts: 75, off: [68, 96], start: 900, size: 8.5, speed: 7, ink: 'fur', puff: true },
    // The wanderers, who belong to no land: see roamer().
    bigApe: { face: true, lasts: 75, off: [140, 190], start: 900, size: 20, speed: 9, ink: [1, .5, .12], puff: true, dry: true }, megaLizard: { face: true, lasts: 75, off: [150, 205], start: 900, size: 9, speed: 10, ink: [.35, .95, .5], puff: true, dry: true }, devil: { face: true, lasts: 75, top: 60, off: [104, 128], start: 900, size: 4.5, speed: 11, glow: 1.9, ink: [1, .18, .1], puff: true, dry: true }, crystalGolem: { face: true, lasts: 75, off: [165, 225], start: 900, size: 7, speed: 8, ink: [.25, 1, 1], puff: true, dry: true },
    cthulhu: { face: true, lasts: 80, off: [155, 210], start: 900, size: 7.5, speed: 8, ink: [.45, .95, .8], puff: true }, skyInvader: { lasts: 55, off: [30, 70], start: 760, high: 92, size: 3.4, rate: .5, speed: 8, ink: [.55, 1, .5] }, dragon: { lasts: 46, escort: 88, off: [40, 54], start: 460, size: 3.1, speed: 15, rate: .42, high: 36, ink: 'r', breath: true }, lung: { lasts: 52, escort: 96, off: [42, 56], start: 460, size: 1.45, speed: 10, rate: .16, high: 36, ink: 'r' }
};
// Now and then, instead of the land's own giant, one of the wanderers: never the same one twice running, and the ape and the lizard keep out of the sea.
const ROAMERS = ['bigApe', 'megaLizard', 'cthulhu', 'skyInvader'];
function roamer(K) { const f = flight; if (rand() > (K.spook || K.magma || K.heaven ? .16 : .45)) return null; f.roamed ||= []; const l = ROAMERS.filter(k => !f.roamed.includes(k) && !(GIANTS[k].dry && K.sea) && !(k === 'skyInvader' && K.fjord)); if (!l.length) { f.roamed = []; return null; } const k = l[Math.floor(rand() * l.length)]; f.roamed.push(k); if (f.roamed.length > 6) f.roamed.shift(); return f.lastRoam = k; }
const BULKY = /^(haunt|lab|wicker)$/;
function callGiant(want) {
    const f = flight, W = f.world, sunk = [0, 400, 1000].every(d => { const [x, z] = onWay(way.at + d); return W.depth(x, z) > .999; }); if (sunk && want === 'dragon') return false; if (!sunk) for (const d of [0, 400, 1000]) { const [x, z] = onWay(way.at + d); if (W.depth(x, z) > 0 || W.caved(x, z) > 0) return false; }      // nothing great comes by where the sea is near, nor under a roof; well down in it, only what walks there
    for (let tries = 0; tries < 8; tries++) {
        let [qx, qz] = onWay(way.at + 400), [a, b, t] = W.country(qx, qz), K = t < .5 ? a : b, list = (K.giant || []).filter(k => !GIANTS[k].escort), kind = want === 'dragon' && K.bat && rand() < (K.bat === 'ornithopter' ? .55 : .88) ? (K.bat === true ? 'bigbat' : K.bat) : want === 'dragon' && rand() < ((K.giant || []).includes('lung') ? .7 : .25) ? 'lung' : want || (sunk ? null : f.roamTurn === undefined ? f.roamTurn = roamer(K) : f.roamTurn && GIANTS[f.roamTurn].dry && K.sea ? null : f.roamTurn) || (list.includes(f.giantTurn) ? f.giantTurn : f.giantTurn = list[Math.floor(rand() * list.length)]), G = GIANTS[kind = breed(kind, K)]; if (!G || sunk && !G.sunk) return false;
        if (G.escort) { let shut = 0; for (let d = 60; d <= 420; d += 45) { const [x, z] = onWay(way.at + d); if (roof(x, z, 24) > W.surface(x, z) + 30) shut++; } if (shut > 2) return false; }      // a dragon waits for open country, or we would never see it over the treetops
        const s = way.at + (G.start || 130 + f.speed * G.lead + tries * 12), [px, pz, h] = onWay(s), side = rand() < .5 ? -1 : 1, reach = sunk ? G.sunk : G.off, off = side * mix(reach[0], reach[1], rand()), [ax, az] = ahead(h), x = px - az * off, z = pz + ax * off; if (G.escort ? within(way.at + 60, way.at + 720) : within(s - (G.start ? 420 : 110), s + (G.start ? 0 : 110))) return false;
        const L = W.landmark(Math.floor(x / LAND_CELL), Math.floor(z / LAND_CELL)); if (L && Math.hypot(x - L.x, z - L.z) < L.flat + 110) return false;
        if (G.wet && K.sea) { const R = { whale: 52, turtleIsle: 74, kraken: 56 }[kind] || 50; let shut = false; for (let i = 0; i < 14 && !shut; i++) shut = W.height(x + Math.cos(i / 14 * TAU) * R, z + Math.sin(i / 14 * TAU) * R) > W.water(x, z) - 1; for (let a = Math.floor((x - R) / PATCH); a <= Math.floor((x + R) / PATCH) && !shut; a++) for (let b = Math.floor((z - R) / PATCH); b <= Math.floor((z + R) / PATCH) && !shut; b++) shut = W.patch(a, b).some(q => q.m.startsWith('karst') && Math.hypot(q.x - x, q.z - z) < R + 6); if (shut) continue; }      // out at sea, clear water all round
        if (G.wet) { const [c1, c2, ct] = W.country(x, z), C = ct < .5 ? c1 : c2; if (C.wet === 'o' && !(C.giant || []).includes(kind)) continue; }      // no whale swims in lava
        if (G.wet) { let wet = 0; for (const [u, v] of [[0, 0], [16, 0], [-16, 0], [0, 16], [0, -16], [28, 0], [-28, 0]].concat(G.long ? [-1, -.5, .5, 1].map(k => [ax * k * G.long, az * k * G.long]) : [])) wet += W.height(x + u, z + v) < W.water(x + u, z + v) - .4 ? 1 : 0; if (wet < (G.long ? 10 : 6)) continue; }
        if (!G.high && !G.wet && stage.props.some(p => BULKY.test(p.kind) && p.off * off > 0 && p.s > way.at - 60 && p.s < s + 90)) continue;      // not through the middle of a big building
        if (G.clear && !G.clear(s, off)) { if (kind === f.roamTurn && (f.roamWait = (f.roamWait || 0) + 1) > 300) { f.roamTurn = undefined; f.roamWait = 0; } continue; }      // it knows what ground it wants
        if (G.glade) G.glade(s, off);
        if (G.start && !G.escort && !G.high) { const top = W.surface(x, z) + (G.top || 24); if ([380, 220, 120].some(on => { const [ex, ez] = onWay(s - on), ey = W.surface(ex, ez) + 6; for (let u = .1; u < .95; u += .08) if (W.surface(mix(ex, x, u), mix(ez, z, u)) > mix(ey, top, u)) return true; })) continue; }      // clear of the hills
        if (G.leap || G.wet) { // only where nothing stands in the way of seeing it
            let blocked = false; const top = W.surface(x, z) + 13; for (const on of [40, 90]) { const [ex, ez] = onWay(way.at + on); for (let u = .1; u < .95; u += .06) if (W.surface(mix(ex, x, u), mix(ez, z, u)) > mix(f.y, top, u)) blocked = true; } if (blocked) continue; }
        const back = G.escort ? false : G.face ? true : G.start ? rand() < .2 : rand() < .6, turn = G.escort ? 0 : (back ? Math.PI : 0) + (G.slant ? side * G.slant * (.8 + rand() * .4) : (rand() - .5) * (G.leap ? .8 : .2)), yaw = h + turn, [bx, bz] = ahead(yaw);
        const wyrm = 'gourwmvcy'[Math.floor(rand() * 9)];      // a dragon may be any colour, wherever it is
  if (!want) { f.giantTurn = null; f.roamTurn = undefined; f.roamWait = 0; } f.giant = { kind, ink: Array.isArray(G.ink) ? G.ink : kind === 'dragon' || G.wyrm ? INK[wyrm] : kind === 'lung' ? INK['rgyocvmw'[Math.floor(rand() * 8)]] : kind === 'colossus' ? INK['cum'[Math.floor(rand() * 3)]] : kind === 'whale' && K.sea ? [.62, .84, 1] : G.ink === 'fur' ? [.86, .5, .24] : INK[G.ink], fire: { r: INK.o, u: [.6, .85, 1], w: INK.c, g: INK.y, v: INK.g, h: [.35, 1, .75], c: INK.w, m: INK.y, o: INK.r, y: INK.r }[wyrm] || INK.o, x, z, s, off, turn, yaw, t: 0, step: rand(), bits: [] }; if (G.leap) { const R = G.leap; Object.assign(f.giant, { y: Math.min(W.surface(x + bx * R, z + bz * R), W.surface(x - bx * R, z - bz * R), W.surface(x, z) + 6), ends: [[x - bx * R, z - bz * R], [x + bx * R, z + bz * R]] }); } if (G.escort) dragonFlight(f.giant); return true;
    }
    return false;
}
// ---------- Dragons ----------
// Each comes in its own way: straight at us and by, wheeling over the land ahead, up from behind and over our heads, and perhaps racing ahead to turn and come back at us, or keeping us company.
const FLIGHTS = ['meet', 'circle', 'return', 'over', 'meet', 'circle', 'return', 'over', 'escort'];
function dragonFlight(g) {
    const f = flight; if (!f.flights || !f.flights.length) f.flights = FLIGHTS.map(k => [rand(), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]); let i = f.flights.findIndex(k => k !== f.lastFlight); if (i < 0) i = 0; const side = g.off < 0 ? -1 : 1, act = f.lastFlight = f.askFlight || (g.kind === 'lung' ? ['meet', 'circle', 'meet', 'circle', 'return'][Math.floor(rand() * 5)] : f.flights.splice(i, 1)[0]);
    Object.assign(g, { act, dragon: true, v: 24, bits: [], age: 0, vy: 0, turn: 0, way0: side });
    if (act === 'meet') Object.assign(g, { s: way.at + 900, off: side * (28 + rand() * 22), turn: Math.PI, coming: true });
    else if (act === 'circle') Object.assign(g, { s: way.at + 880, off: side * (58 + rand() * 25), turn: rand() * TAU, spin: rand() < .5 ? -1 : 1 });
    else if (act !== 'escort') Object.assign(g, { s: way.at - 75, off: side * (9 + rand() * 8) });
}
// The tops of the trees, as a small map of heights for each patch of land, made once when it is first asked for. A jungle has a hundred thousand trees: far too many to go through one by one.
const TOP_CELL = 8, TOP_EDGE = 32, TOP_N = (PATCH + TOP_EDGE * 2) / TOP_CELL, topMaps = new WeakMap();
function topMap(list, i, j) {
    let g = topMaps.get(list); if (g) return g; topMaps.set(list, g = new Float32Array(TOP_N * TOP_N).fill(-1e9)); const x0 = i * PATCH - TOP_EDGE, z0 = j * PATCH - TOP_EDGE, at = v => clamp(Math.floor(v / TOP_CELL), 0, TOP_N - 1);
    for (const q of list) { const M = MODELS[q.m], h = M.high * q.s; if (h <= 11) continue; const R = M.wide * q.s * .5, top = (q.y ?? 0) + h; for (let a = at(q.x - R - x0); a <= at(q.x + R - x0); a++) for (let b = at(q.z - R - z0); b <= at(q.z + R - z0); b++) if (g[a * TOP_N + b] < top) g[a * TOP_N + b] = top; } return g;
}
function treeTops(W, x, z, r) {
    let top = -1e9; const far = r + TOP_EDGE; for (let i = Math.floor((x - far) / PATCH); i <= Math.floor((x + far) / PATCH); i++) for (let j = Math.floor((z - far) / PATCH); j <= Math.floor((z + far) / PATCH); j++) { const list = W.patches.get(i + ',' + j); if (!list || !list.length) continue; const g = topMap(list, i, j), x0 = i * PATCH - TOP_EDGE, z0 = j * PATCH - TOP_EDGE;
        for (let a = Math.max(0, Math.floor((x - r - x0) / TOP_CELL)); a <= Math.min(TOP_N - 1, Math.floor((x + r - x0) / TOP_CELL)); a++) for (let b = Math.max(0, Math.floor((z - r - z0) / TOP_CELL)); b <= Math.min(TOP_N - 1, Math.floor((z + r - z0) / TOP_CELL)); b++) if (g[a * TOP_N + b] > top) top = g[a * TOP_N + b]; } return top;
}
// How high everything stands round a spot: the land, and whatever tall is on it.
function roof(x, z, r) {
    const f = flight, W = f.world; let top = W.depth(x, z) > .2 ? SEA : -1e9; for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r * .7, r * .7], [-r * .7, r * .7], [r * .7, -r * .7], [-r * .7, -r * .7], [r * .5, 0], [-r * .5, 0], [0, r * .5], [0, -r * .5], [r * .35, r * .35], [-r * .35, r * .35], [r * .35, -r * .35], [-r * .35, -r * .35]]) top = Math.max(top, W.surface(x + a, z + b));
    top = Math.max(top, treeTops(W, x, z, r)); if (f.tallAt === undefined || Math.abs(f.time - f.tallAt) > .4) { f.tallAt = f.time; f.tallList = []; const put = q => { const M = MODELS[q.m], h = M.high * q.s; if (h > 11) f.tallList.push([q.x, q.z, M.wide * q.s * .5, (q.y ?? 0) + h]); }; for (const q of way.items) put(q); for (const L of W.landmarks.values()) if (L && L.items && Math.hypot(L.x - f.x, L.z - f.z) < 1400) L.items.forEach(put); const T = stage.titan; if (T) put({ m: T.titan, x: T.x, z: T.z, y: T.y, s: T.size }); }
    for (const q of f.tallList) { const d = q[2] + r; if (q[3] > top && (x - q[0]) ** 2 + (z - q[1]) ** 2 < d * d) top = q[3]; } return top;
}
let breed = kind => kind;      // which sort of dragon it is to be: see monstersland.js
function moveDragon(dt, all, far) {
    const f = flight, g = f.giant, G = GIANTS[g.kind], M = MODELS[g.kind], size = G.size; g.t += dt; g.age += dt; let gap = g.s - way.at, rate = 0, v = g.v;
    if (g.coming) { const aim = Math.PI + g.way0 * clamp((Math.abs(g.off) - 17) * .012, -.2, .42) * (Math.sign(g.off) === g.way0 ? 1 : 0); rate = clamp(wrap(aim - g.turn) * 1.4, -1, 1); v += (26 - v) * Math.min(1, dt); }
    else if (g.act === 'circle') { rate = g.spin * .58; v = 25; }
    else if (g.wheel) { rate = g.wheel; v += (40 - v) * Math.min(1, dt * 1.5); if (Math.abs(g.turn) > Math.PI - .25) { g.wheel = 0; g.coming = true; g.way0 = g.off < 0 ? -1 : 1; } }
    else { // going our way: alongside for a while, or straight over and on
        const dash = g.act !== 'escort' || g.near > 12, goal = dash ? (g.act === 'escort' ? f.speed + 22 : f.speed + (gap < 20 ? 24 : 46)) : f.speed - clamp((gap - G.escort - 9 * Math.sin(g.t * .4)) * .35, -14, 34); v += (goal - v) * Math.min(1, dt * 1.6); if (gap < G.escort + 40) g.near = (g.near || 0) + dt;
        if (g.act === 'escort' && dash) rate = clamp((Math.sign(g.off) * 1.1 - g.turn) * .8, -.4, .4); else { rate = clamp(-g.turn * 2, -.5, .5); if (g.act === 'return' && gap > 350) g.wheel = (g.off < 0 ? 1 : -1) * .95; }
    }
    if (f.phase !== 'cruise') v = Math.max(v, 30); g.v = v; g.turn += rate * dt; g.s += v * Math.cos(g.turn) * dt; g.off += v * Math.sin(g.turn) * dt; gap = g.s - way.at;
    const spot = (s, off) => { const [px, pz, h] = onWay(s), [ax, az] = ahead(h); return [px - az * off, pz + ax * off, h]; }, [x, z, h] = spot(g.s, g.off), R = M.wide * size * .5; g.x = x; if (M.under === undefined) { M.under = 0; for (const q of M.p) for (let i = 1; i < q.length; i += 3) M.under = Math.min(M.under, q[i]); }      // as low as its wings ever beat
    g.z = z; g.yaw = h + g.turn;
    // It looks four seconds ahead along its own path, and is over whatever is there before it arrives.
    const least = (gap, off) => Math.abs(gap) < 130 && Math.abs(off) < 45 ? f.y + 8 - M.low * size : -1e9, over = 8 - M.under * size; let here = Math.max(roof(x, z, R) + over, least(gap, g.off)); if (g.y === undefined) { g.y = here + 10; } let climb = (here + 9 + 4 * Math.sin(g.t * .5) - g.y) * .6, s = g.s, off = g.off, turn = g.turn;
    for (let i = 1; i <= 14; i++) { const d = .4; turn += rate * d; s += v * Math.cos(turn) * d; off += v * Math.sin(turn) * d; const [a, b] = spot(s, off); climb = Math.max(climb, (Math.max(roof(a, b, R) + over, least(s - way.at - f.speed * i * d, off)) - g.y) / (i * d)); }
    g.vy += (clamp(climb, -8, 34) - g.vy) * Math.min(1, dt * 3); g.y += Math.max(g.vy * dt, Math.min(here - 4 - g.y, 70 * dt));
    const out = g.coming || g.act === 'circle' ? gap < -90 : g.act === 'escort' ? g.near > 12 && (Math.abs(g.off) > 330 || gap > 520) : g.act === 'over' && gap > 560; if (out || g.age > 75 || gap < -170) { f.giant = null; return; }
    const facing = -Math.cos(g.turn), fire = g.coming ? gap > 95 && gap < 330 && Math.sin(g.t * 1.5) > -.1 : Math.sin(g.t * .8) > .9 && gap > 30; for (const b of g.bits) { b[6] += dt; b[4] -= b[7] * dt; b[0] += b[3] * dt; b[1] += b[4] * dt; b[2] += b[5] * dt; loose.line([b[0] - b[3] * .06, b[1] - b[4] * .06, b[2] - b[5] * .06], [b[0], b[1], b[2]], b[6] < .25 && G.breath ? INK.w : g.fire, .9 * (1 - b[6] / 1.7), 1.3); } g.bits = g.bits.filter(b => b[6] < 1.7);
    if (G.breath && fire) { const [hx, hz] = ahead(g.yaw), from = M.mouths && g.it ? onModel(g.it, ...M.mouths(g.step)[0]) : [x + hx * 8 * size, g.y + 1.1 * size, z + hz * 8 * size]; for (let i = 0; i < 8; i++) { const q = (g.v || 0) + 60 + rand() * 30; g.bits.push([...from, hx * q + (rand() - .5) * 14, -6 + (rand() - .5) * 10, hz * q + (rand() - .5) * 14, 0, -3]); } }
    g.step = (g.step + dt * G.rate * (g.vy > 6 ? 1.5 : 1)) % 1; g.tip = (g.tip || 0) + (clamp(g.vy / Math.max(20, v) * .8, -.3, .5) - (g.tip || 0)) * Math.min(1, dt * 3); const d = Math.hypot(x - f.x, z - f.z);
    (d > 380 ? far : all).push(g.it = { m: g.kind, x, y: g.y, z, s: size, yaw: g.yaw, tip: g.tip, step: g.step, ink: g.ink, bright: smooth(0, 3, g.age) * (g.act === 'escort' || g.act === 'over' ? smooth(540, 410, d) : 1) }); if (gap > 0 && Math.abs(g.off) < gap * .8 && f.phase === 'cruise') f.lookAt = Math.max(f.lookAt || 0, clamp(Math.atan2(g.y - f.y, Math.hypot(gap, g.off)) - .2, 0, .3) * smooth(20, 70, gap) * smooth(460, 300, gap) * smooth(0, 2, g.age)); if (G.fly) G.fly(g, g.it, gap, dt, d > 380 ? far : all);      // we look up to it a little
}
function moveGiant(dt, all) {
    const f = flight, W = f.world, g = f.giant, G = GIANTS[g.kind], M = MODELS[g.kind], u = g.t / G.lasts; g.t += dt; if (u >= 1 || g.s < way.at - 160) { f.giant = null; return; }
    if (G.leap) {
        all.push(g.it = { m: g.kind, x: g.x, y: g.y, z: g.z, s: G.size || 1, yaw: g.yaw, step: u * (M.p.length - 1.1) / M.p.length, ink: g.ink, bright: 1 });
        for (const [k, from, to] of [[0, .1, .8], [1, .46, .97]]) if (u > from && u < to) for (let i = 0; i < 3; i++) { const a = rand() * TAU, r = 5 + rand() * 5, [x, z] = g.ends[k], v = 3 + rand() * 7, burst = u < from + .1 ? 1.7 : 1; g.bits.push([x + Math.cos(a) * r, W.surface(x, z), z + Math.sin(a) * r, Math.cos(a) * v, (9 + rand() * 12) * burst, Math.sin(a) * v, 0]); }
        for (const b of g.bits) { b[6] += dt; b[4] -= 15 * dt; b[0] += b[3] * dt; b[1] += b[4] * dt; b[2] += b[5] * dt; loose.line([b[0] - b[3] * .07, b[1] - b[4] * .07, b[2] - b[5] * .07], [b[0], b[1], b[2]], INK[G.spray], .75 * (1 - b[6] / 3), 1.1); }
        g.bits = g.bits.filter(b => b[6] < 2.9); return;
    }
    const size = (G.size || 1) * ((f.below || 0) > .3 && G.sunk ? .8 : 1), gap = g.s - way.at; let v = G.speed || 0;
    // The invaders march as on the old screens: a squadron side by side, ahead of us and up in the sky, stepping sideways in jerks with their legs flicking at each step,
    // dropping a row at each end and marching back, quicker as time goes on, now and then letting fall a bolt.
    if (g.kind === 'skyInvader') {
        const m = g.march || (g.march = { off: (rand() < .5 ? -1 : 1) * 40, row: 0, clock: 0, steps: 0, n: 3 + Math.floor(rand() * 2), at: way.at + 900 }); m.dir = m.dir || -Math.sign(m.off);
        m.clock += dt; const beat = .55 - .25 * u; while (m.clock > beat) { m.clock -= beat; m.steps++; if (Math.abs(m.off + m.dir * 6) > 45) { m.row++; m.dir = -m.dir; } else m.off += m.dir * 6; }
        m.at += (G.speed || 0) * dt; g.s = m.at; const [px, pz, ph] = onWay(g.s), [ax, az] = ahead(ph), sky = Math.max(W.height(px, pz), W.water(px, pz)) + 92; g.base = g.base === undefined ? sky : g.base + (sky - g.base) * Math.min(1, dt * .3);      // they keep their own place in the sky, drifting slowly along; we fly up to them and under them
        let hills = -1e9; for (const o of [-84, -56, -28, 0, 28, 56, 84]) hills = Math.max(hills, overHills(px - az * o, pz + ax * o, ax, az, 14, 12)); g.hills = g.hills === undefined ? hills : g.hills + clamp((hills - g.hills) * 1.5, -8, 34) * dt; const y = Math.max(g.base - m.row * 4.5, g.hills), k = smooth(0, 3, g.t) * smooth(G.lasts, G.lasts - 4, g.t), step = m.steps % 2 ? .75 : .25, apart = 13 * size;
        for (let i = 0; i < m.n; i++) { const o = m.off + (i - (m.n - 1) / 2) * apart, x = px - az * o, z = pz + ax * o; all.push(g.it = { m: g.kind, x, y, z, s: size, yaw: Math.atan2(f.x - x, -(f.z - z)), step, ink: g.ink, bright: k }); if (rand() < dt * .3) g.bits.push([x, y - 1, z, 0, -48, 0, 0, 0]); }
        g.x = px - az * m.off; g.z = pz + ax * m.off; g.y = y;
        for (const b of g.bits) { b[6] += dt; b[1] += b[4] * dt; loose.line([b[0], b[1] + 3, b[2]], [b[0], b[1], b[2]], g.ink, .9 * (1 - b[6] / 1.7), 1.3); } g.bits = g.bits.filter(b => b[6] < 1.7);
        return; }
    // Now and then one of them stops to do what it is known for: see its own deed, and how far off it is to begin. It shortens or lengthens its stride beforehand so as to be standing with both feet down just then, and walks on from the same place after.
    const D = G.deed, on = () => g.deed >= 0; if (D) { const cue = g.deed === undefined && !(g.did && !D.again) && (!g.did || g.t - g.did > D.again) ? D.at(g) : null; g.cue = cue !== null && gap < cue + 170 && gap > cue - 270; if (g.cue && gap < cue) v *= 1.8; else if (cue !== null && v) { const round = M.stride * size / v, T = (gap - cue) / (f.speed + v); if (!g.timed) { g.timed = true; if (T > 0) g.step = 1 - (T / round) % 1; } if (T > .2 && T < round * 1.5) { let need = (1 - g.step) * round; if (need < T * .55) need += round; v *= clamp(need / T, .6, 1.7); } } if (on()) { v = 0; g.deed += dt / D.lasts; if (g.deed >= 1) { g.deed = undefined; g.did = g.t; g.step = 0; } } }
    if (g.kind === 'skyInvader' && g.y !== undefined && rand() < dt * .9) for (const s of [-4.5, 4.5]) g.bits.push([g.x + s * Math.cos(g.yaw) * size, g.y - 1, g.z + s * Math.sin(g.yaw) * size, 0, -42, 0, 0, 0]); for (const b of g.bits) { b[6] += dt; b[4] -= b[7] * dt; b[0] += b[3] * dt; b[1] += b[4] * dt; b[2] += b[5] * dt; loose.line([b[0] - b[3] * .06, b[1] - b[4] * .06, b[2] - b[5] * .06], [b[0], b[1], b[2]], b[6] < .25 && G.breath ? INK.w : g.fire, .9 * (1 - b[6] / 1.7), 1.3); } g.bits = g.bits.filter(b => b[6] < 1.7);
    if (G.puff && rand() < dt * 9 && gap < 300) { const a = rand() * TAU, r = 5 + rand() * 6, q = rand() * TAU; g.bits.push([g.x + Math.cos(a) * r, W.surface(g.x, g.z) + .5, g.z + Math.sin(a) * r, Math.cos(q) * 3, 3 + rand() * 4, Math.sin(q) * 3, .3, 7]); }
    if (G.breath && g.y !== undefined && (g.peel ? g.peel > .5 && g.peel < 3.4 : G.escort ? g.near > 4 && Math.sin(g.t * .9) > .93 : gap > 105 && gap < 200 && Math.sin(g.t * 1.3) > -.2)) { const [hx, hz] = ahead(g.yaw), mx = g.x + hx * 8 * size, mz = g.z + hz * 8 * size; for (let i = 0; i < 8; i++) { const q = (g.v || 0) + 60 + rand() * 30; g.bits.push([mx, g.y + 1.1 * size, mz, hx * q + (rand() - .5) * 14, -6 + (rand() - .5) * 10, hz * q + (rand() - .5) * 14, 0, -3]); } } if (G.escort) { // it lets us come up, keeps us company for a while, then peels away
        const want = f.speed - clamp((gap - G.escort - 9 * Math.sin(g.t * .4)) * .35, -14, 34); g.v = (g.v ?? 20) + (want - (g.v ?? 20)) * Math.min(1, dt * 1.6); v = g.v; if (gap < G.escort + 40) g.near = (g.near || 0) + dt; if (g.near > 18 || g.peel) { g.peel = (g.peel || 0) + dt; g.turn = Math.sign(g.off) * Math.min(1.25, g.peel * .32); v = Math.max(v, f.speed + 14 * Math.min(1, g.peel / 2)); g.rise = Math.max(0, g.peel - .6) * 8; g.t = Math.max(g.t, G.lasts - 9 + g.peel); } else if (g.t > G.lasts - 10) g.t = G.lasts - 10; if (f.phase === 'lift') g.peel ||= .01;
        g.off += v * Math.sin(g.turn) * dt; }
    g.s += v * Math.cos(g.turn) * dt; if (G.escort) ; else if (Math.abs(g.off) > G.off[0] * .9 || Math.sign(Math.sin(g.turn)) === Math.sign(g.off)) g.off += v * Math.sin(g.turn) * dt;
    if (v) { const [px, pz, h] = onWay(g.s), [ax, az] = ahead(h); g.x = px - az * g.off; g.z = pz + ax * g.off; g.yaw = h + g.turn; }
    const before = g.step; g.step = (g.step + dt * (G.rate || v / (M.stride * size))) % 1; if (g.cue && !on() && g.step < before) { g.step = 0; g.deed = 0; } const ground = W.height(g.x, g.z), water = W.water(g.x, g.z); let y;
    if (G.wet) { g.wet = (g.wet ?? 1) + ((ground < water - .3 ? 1 : 0) - (g.wet ?? 1)) * Math.min(1, dt * .5); y = water - G.deep * (1 - smooth(0, .16, u) * smooth(1, .86, u) * g.wet); }
    else if (G.high) { const want = Math.max(ground, water) + (G.escort ? (within(g.s - 30, g.s + 70) ? 46 : 25) : G.high) + 4 * Math.sin(f.time * .35) + (g.rise || 0) * 4; { const [ax, az] = ahead(g.yaw); g.own = g.own === undefined ? want : g.own + (want - g.own) * Math.min(1, dt * .25); const low = overHills(g.x, g.z, ax, az, 9 * size, 14); g.low = g.low === undefined ? low : g.low + clamp((low - g.low) * 2.5, -16, 46) * dt; y = g.y = aloft(g.own, g.low); } }
    else { const want = Math.max(ground, water - (G.wade || 0)) - .6; y = g.y = g.y === undefined ? want : g.y + (want - g.y) * Math.min(1, dt * 1.2); }
    if (g.kind === 'colossus') { // its reactor beats, its exhausts smoke, and it looks about with a beam of light
        const k = smooth(0, 4, g.t) * smooth(G.lasts, G.lasts - 4, g.t) * smooth(560, 420, gap), at = (x, v, z) => onModel({ x: g.x, y, z: g.z, yaw: g.yaw, s: size }, x, v, z), beat = .4 + .6 * Math.pow(.5 + .5 * Math.sin(g.t * 3), 3); for (const r of [.5, .62]) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = (i + 1) / 12 * TAU; loose.line(at(Math.cos(a) * r, 6.2 + Math.sin(a) * r, -1.42), at(Math.cos(b) * r, 6.2 + Math.sin(b) * r, -1.42), INK.c, k * beat, 1.8); }
        for (const s of [-1, 1]) smoke(...at(s * .85, 8.7, 1.35), 26, k * .9, { lean: .5, rate: .8 }); const turn = Math.sin(g.t * .45) * .55; beamOf((u, v) => at(Math.sin(turn) * 17 * u + v * (.4 + 1.8 * u) * Math.cos(turn), 8.32 - 6.8 * u, -1.1 - Math.cos(turn) * 17 * u + v * (.4 + 1.8 * u) * Math.sin(turn)), k * .8); }
    if (g.kind === 'skyInvader') g.yaw = Math.atan2(f.x - g.x, -(f.z - g.z));      // always facing us, flat as on a screen
    all.push(g.it = { m: on() ? D.m : g.kind, x: g.x, y, z: g.z, s: size, yaw: g.yaw, step: on() ? Math.min(.9999, g.deed) : g.step, ink: g.ink, bright: (G.glow || 1) * smooth(0, 4, g.t) * smooth(G.lasts, G.lasts - 4, g.t) });
    if (G.act) G.act(g, g.it, gap, dt, all);
}
// Quiet company: drifts of small jellyfish, a balloon or two, a rover pottering round a base, the lighthouse turning.
function company(dt, all) {
    const f = flight, W = f.world, [qx, qz] = onWay(way.at + 420), [a, b, t] = W.country(qx, qz), K = t < .5 ? a : b; f.floats ||= [];
    if (f.phase === 'cruise') {
        if ((f.nextJelly -= dt) < 0) { f.nextJelly = (K.jellies ? (22 + rand() * 36) / K.jellies : 8); if (K.jellies && !within(way.at + 320, way.at + 520)) { const side = rand() < .5 ? -1 : 1, n = 8 + Math.floor(rand() * 12), hue = rand(); for (let i = 0; i < n; i++) f.floats.push({ m: 'miniJelly', a: rand() * TAU, ds: 0, dn: 0, dy: 0, s: way.at + 400 + rand() * 90, off: (rand() < .8 ? side : -side) * (10 + rand() * rand() * 48), up: 12 + rand() * 20, size: .1 + rand() * rand() * .16, v: -1.5 + rand() * .8, ink: INK[hue < .5 ? 'cv'[i % 2] : 'mc'[i % 2]], step: rand(), rate: .42 + rand() * .2, q: rand() * TAU }); } }
        if ((f.nextBalloon -= dt) < 0) { f.nextBalloon = K.balloons ? 130 + rand() * 130 : 12; if (K.balloons) { const n = rand() < .12 ? 7 + Math.floor(rand() * 5) : 1 + Math.floor(rand() * 3), side = rand() < .5 ? -1 : 1; for (let i = 0; i < n; i++) { let s, off, t = 0; do { s = way.at + 440 + rand() * (40 + n * 14); off = (n > 3 && rand() < .4 ? -side : side) * (34 + rand() * 60); } while (++t < 30 && f.floats.some(o => o.flame && Math.hypot(o.s - s, o.off - off) < 26)); f.floats.push({ m: n < 3 && rand() < .22 ? 'hotAirElephant' : 'balloon' + Math.floor(rand() * 3), s, off, up: (K.balloonUp || 24) + rand() * 34, size: 1.1 + rand() * .5, v: 1 + rand(), ink: INK['rgcmuo'[Math.floor(rand() * 6)]], step: 0, rate: 0, q: rand() * TAU, flame: true }); } } }
    }
    const gone = f.phase === 'lift' ? 1 - smooth(1, 3.5, f.since) : 1;
    for (const o of f.floats) { o.s += o.v * dt;
        if (o.m === 'miniJelly') { // each beat of the bell shoves it along, then it glides; it wanders round its place in the drift, and leans the way it is going
            const push = Math.max(0, -Math.cos(o.step * TAU - 1.4)); o.go = (o.go || 1) + (push * 22 - (o.go || 1) * 1.5) * dt; o.a += Math.sin(f.time * .37 + o.q * 5) * .9 * dt; if (Math.hypot(o.ds, o.dn) > 11) o.a += wrap(Math.atan2(-o.dn, -o.ds) - o.a) * Math.min(1, dt * 1.2); if (Math.abs(o.off) < 13) o.a += wrap((o.off < 0 ? -1 : 1) * Math.PI / 2 - o.a) * Math.min(1, dt * 2);
            const a = Math.cos(o.a) * o.go * dt, b = Math.sin(o.a) * o.go * dt; o.ds += a; o.s += a; o.dn += b; o.off += b; o.dy = clamp(o.dy + (o.go * .34 - 1.9) * dt, -3.5, 5); o.lean = mix(o.lean || 0, -.12 - o.go * .07, Math.min(1, dt * 3)); }
        const [px, pz, h] = onWay(o.s), [ax, az] = ahead(h), x = px - az * o.off, z = pz + ax * o.off, want = (o.m === 'miniJelly' && W.depth(x, z) > .9 ? Math.min(W.surface(x, z) + o.up, SEA - 5) : W.top(x, z) + o.up); o.y = o.y === undefined ? want : o.y + (want - o.y) * Math.min(1, dt * .35); o.step = (o.step + o.rate * dt) % 1; const y = o.y + (o.dy || 0) + Math.sin(f.time * .5 + o.q) * (o.flame ? .8 : 1.2);
        o.it = { m: o.m, x, y, z, s: o.size, yaw: o.lean ? h + o.a : o.q + f.time * .04, tip: o.lean || 0, step: o.step, ink: o.ink, bright: gone }; all.push(o.it); if (o.flame) { const k = Math.max(0, Math.sin(f.time * .9 + o.q * 3) * 3 - 1.4); if (k > 0) for (const d of [-.16, 0, .16]) loose.line([x + d, y + 2.2 * o.size, z], [x, y + (3.4 + rand() * .8) * o.size, z], INK.o, Math.min(1, k) * gone, 1.6); } }
    f.floats = f.floats.filter(o => o.s > way.at - 30);
    for (const L of W.landmarks.values()) { if (!L || L.kind !== 'base' && L.kind !== 'lighthouse') continue; const d = Math.hypot(L.x - f.x, L.z - f.z); if (d > 520) continue;
        if (L.kind === 'base') { for (const n of W.planet.name === 'Cinder Moon' ? (Math.abs(L.x | 0) % 3 ? [] : [0]) : [0]) { const g = f.time * (n ? -.05 : .04) + n * 2.6 + L.yaw, R = L.flat * (.93 - n * .03), x = L.x + Math.cos(g) * R, z = L.z + Math.sin(g) * R; all.push({ m: 'rover', x, y: W.surface(x, z), z, s: 1.15, yaw: g + (n ? 0 : Math.PI), step: 0, ink: n ? INK.y : INK.o, bright: gone }); }
            const k = gone * smooth(500, 350, d) * (f.time % 1.6 < .5 ? 1 : .12); loose.line([L.x, L.y + 11.1, L.z], [L.x, L.y + 11.7, L.z], INK.r, k, 4); }
        else { const y = L.y - .25 + 22.8 * L.size, light = gone * smooth(520, 400, d); for (const turn of [0, Math.PI]) { const g = f.time * .55 + turn, c = Math.cos(g), s = Math.sin(g); beamOf((u, v) => [L.x + c * (1.8 + u * 112) - s * v * (.8 + u * 9), y - u * 4, L.z + s * (1.8 + u * 112) + c * v * (.8 + u * 9)], light); } } }
}
// A beam of light: its two edges, opening out, and pulses running down between them. Never a band of lines side by side, which is only a solid shape by another name. at(u, v): u along it, v from -1 to 1 across it.
const beamOf = (at, k, ink = [1, .95, .6]) => { for (const v of [-1, 1]) for (let i = 0; i < 6; i++) loose.line(at(i / 6, v), at((i + 1) / 6, v), ink, k * Math.pow(1 - i / 6, .8), 1.5); for (let i = 0; i < 3; i++) { const u = (flight.time * .45 + i / 3) % 1, e = k * smooth(0, .1, u) * smooth(1, .6, u) * .8; loose.line(at(u, -1), at(Math.min(1, u + .02), 0), ink, e, 1.5); loose.line(at(Math.min(1, u + .02), 0), at(u, 1), ink, e, 1.5); } };
// Now and then a village or a city is having a party: fireworks, or where the roofs are swept, paper lanterns rising.
const PARTIES = { toadstoolTown: ['lanterns', .5], village: ['fire', .2], city: ['fire', .3], kraal: ['fire', .12], ksar: ['fire', .2], pagodas: ['lanterns', .6], stilts: ['lanterns', .4] };
function parties(dt) {
    const f = flight, [ax, az] = ahead(f.heading), gone = f.phase === 'lift' ? 1 - smooth(1, 3, f.since) : 1;
    if (!f.party) for (const L of f.world.landmarks.values()) { if (!L || L.asked || !PARTIES[L.kind]) continue; const dx = L.x - f.x, dz = L.z - f.z, d = Math.hypot(dx, dz); if (d > 400 || dx * ax + dz * az < d * .6) continue; L.asked = true; const [kind, odds] = PARTIES[L.kind]; if (rand() < odds) f.party = { L, t: 0, next: 0, kind: kind === 'lanterns' && rand() < .12 ? 'fire' : kind, bits: [], lamps: [] }; }
    const P = f.party; if (!P) return; P.t += dt; const { L } = P, far = Math.hypot(L.x - f.x, L.z - f.z), light = gone * smooth(560, 380, far);
    if (P.t < 34 && (P.next -= dt) < 0) {
        const a = rand() * TAU, r = rand() * L.flat * .6, x = L.x + Math.cos(a) * r, z = L.z + Math.sin(a) * r, base = Math.max(L.y, f.world.water(L.x, L.z)) + 4;
        if (P.kind === 'lanterns') { P.next = .25 + rand() * .7; P.lamps.push({ x, z, y: base + 2, v: 2.6 + rand() * 2, t: 0, q: rand() * 9, s: .8 + rand() * .5, red: rand() < .3 }); }
        else { P.next = .5 + rand() * 1.9; P.bits.push({ rocket: 1.1 + rand() * .5, x, y: base, z, up: 34 + rand() * 12, ink: INK['rgycmwo'[Math.floor(rand() * 7)]], other: INK['wyc'[Math.floor(rand() * 3)]], t: 0, size: 12 + rand() * 9, seed: rand() * 99 }); }
    }
    for (const l of P.lamps) { // paper lanterns, drifting off together on the wind
        l.t += dt; l.y += l.v * dt * (1 - .4 * smooth(0, 30, l.t)); l.x += (1.1 + Math.sin(f.time * .4 + l.q) * .6) * dt; l.z += (.5 + Math.cos(f.time * .33 + l.q) * .6) * dt; l.it = { m: 'skyLantern', x: l.x, y: l.y, z: l.z, s: l.s * 1.5, yaw: l.q + l.t * .2, tip: .08 * Math.sin(f.time * .9 + l.q), ink: l.red ? [1, .12, .06] : [1, .62, .1], step: 0, far: true, bright: light * smooth(0, 1.5, l.t) * smooth(40, 28, l.t) }; }      // drawn in jadeland.js
    for (const b of P.bits) {
        b.t += dt; if (b.t < b.rocket) { const at = t => [b.x + Math.sin(t * 9 + b.seed) * .3, b.y + b.up * (t - t * t / b.rocket * .42), b.z]; for (let i = 0; i < 5; i++) loose.line(at(Math.max(0, b.t - i * .04)), at(Math.max(0, b.t - i * .04 - .04)), INK.o, light * (1 - i / 5) * .8, 1.2); continue; }
        const t = b.t - b.rocket, k = light * Math.pow(Math.max(0, 1 - t / 2.3), 1.3), top = b.y + b.up * b.rocket * .58, n = 46; for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, a = i * 2.39996 + b.seed, w = Math.sqrt(1 - v * v), go = t => { const q = b.size * (1 - Math.exp(-2.1 * t)); return [b.x + Math.cos(a) * w * q, top + v * q - 2.6 * t * t, b.z + Math.sin(a) * w * q]; }; loose.line(go(t), go(Math.max(0, t - .2)), i % 3 ? b.ink : b.other, k, 1.4); }
    }
    P.lamps = P.lamps.filter(l => l.t < 40); P.bits = P.bits.filter(b => b.t < b.rocket + 2.3); if (P.t > 80 || far > 650 || P.t > 36 && !P.lamps.length && !P.bits.length) f.party = null;
}
// Ships from Vector Space, alone or in a small wing, going about their own business overhead.
function callShip(want) { // a fighter or two, or a low swarm of drones
    if (flight.below > .05) return;
    const f = flight, drone = want ?? rand() < .45, [ax, az] = ahead(f.heading), side = rand() < .5 ? -1 : 1, q = rand(), kit = FLEET.deal(drone ? 'drone' : 'ship'), n = Math.min(kit.most, kit.most > 5 && rand() < .6 ? 5 + Math.floor(rand() * 3) : rand() < .2 ? 3 + Math.floor(rand() * 3) : rand() < .45 ? 2 : 1), m = kit.m; let along, off, yaw, speed = 70 + rand() * 45, up = 18 + rand() * 26;
    if (q < .45) { along = 260 + rand() * 120; off = side * 300; yaw = f.heading - side * (1.35 + rand() * .7); }        // across
    else if (q < .75) { along = -60; off = side * (14 + rand() * 22); yaw = f.heading - side * (rand() - .2) * .12; speed = f.speed + 55 + rand() * 30; up = 13 + rand() * 10; }       // past us from behind
    else { along = 480; off = side * (20 + rand() * 60); yaw = f.heading + Math.PI + side * .06; }                       // the other way
    if (drone) { speed *= .8; if (q >= .45 && q < .75) speed = f.speed + 22 + rand() * 18; up *= .62; } if (q >= .45 && q < .75) speed = f.speed + (speed - f.speed) * (kit.v || 1); else speed *= kit.v || 1;
    const s = kit.s * (.92 + rand() * .22), apart = MODELS[m].wide * s * 1.05 + 4, [bx, bz] = ahead(yaw), list = []; for (let i = 0; i < n; i++) { const row = Math.ceil(i / 2), w = i ? (i % 2 ? 1 : -1) * apart * row : 0, b = -apart * .9 * row; list.push([bx * b - bz * w, i * 1.5, bz * b + bx * w]); }
    f.ships.push({ m, s, x: f.x + ax * along - az * off, z: f.z + az * along + ax * off, y: f.y + up, yaw, speed, drone, climb: (rand() - .3) * 5, list, life: 0, kit, ink: INK[kit.inks[Math.floor(rand() * kit.inks.length)]] });
}
// Whatever flies goes over the hills and the great buildings and never through them. How high the land along its way makes it keep: (dx, dz) the way it is going, wide its reach to either side. It is climbing well before a hill, and comes down gently beyond.
function overHills(x, z, dx, dz, wide, gap, lean = .45) { const W = flight.world; let y = -1e9; for (let d = -84; d <= 168; d += 12) for (const o of [0, -wide, wide]) { const px = x + dx * d - dz * o, pz = z + dz * d + dx * o; y = Math.max(y, Math.max(W.top(px, pz), builtOver(px, pz)) + gap - Math.max(0, Math.abs(d) - 12) * lean); } return y; }
function aloft(y, low) { const k = y - low; return (y + low + Math.sqrt(k * k + 16)) / 2; }      // the higher of the two, with the corner between them rounded off
function builtOver(x, z) { return -1e9; }      // the top of any great building there
// A whole flight worked out beforehand: one smooth line over every hill on it. at(d) gives [x, z, dx, dz] that far along; the line is over the land by gap across its full width, climbs no steeper than lean, and is rounded at the top and the foot. Gives the lowest it may be at any distance.
function skyway(at, from, to, wide, gap, lean = .45, S = 8) {
    const W = flight.world, n = Math.ceil((to - from) / S) + 1, m = Math.max(1, Math.ceil(wide / 9)), raw = Array.from({ length: n }, (_, i) => { const [x, z, dx, dz] = at(from + i * S); let y = -1e9; for (let k = -m; k <= m; k++) { const a = x - dz * wide * k / m, b = z + dx * wide * k / m; y = Math.max(y, W.top(a, b), builtOver(a, b)); } return y + gap; });
    const flat = Math.ceil(40 / S), blur = Math.floor(18 / S); let y = raw.map((_, i) => { let v = -1e9; for (let k = Math.max(0, i - flat); k <= Math.min(n - 1, i + flat); k++) v = Math.max(v, raw[k]); return v; });
    for (let i = 1; i < n; i++) y[i] = Math.max(y[i], y[i - 1] - S * lean); for (let i = n - 2; i >= 0; i--) y[i] = Math.max(y[i], y[i + 1] - S * lean);
    for (let r = 0; r < 2; r++) y = y.map((_, i) => { let v = 0; for (let k = i - blur; k <= i + blur; k++) v += y[clamp(k, 0, n - 1)]; return v / (blur * 2 + 1); });
    return d => { const q = clamp((d - from) / S, 0, n - 1.001), i = Math.floor(q), t = q - i, a = y[Math.max(0, i - 1)], b = y[i], c = y[i + 1], e = y[Math.min(n - 1, i + 2)]; return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - e + t * (3 * (b - c) + e - a))); };
}
// The lowest a ship may be now and still clear every hill along its path, climbing no steeper than it can: under the whole width of its wing of ships.
function shipFloor(k) {
    if (!k.sky) { const [bx, bz] = ahead(k.yaw), x = k.x, z = k.z, wide = Math.max(0, ...k.list.map(q => Math.abs(q[2] * bx - q[0] * bz))) + MODELS[k.m].wide * k.s * .5 + 3; k.from = [x, z]; k.sky = skyway(d => [x + bx * d, z + bz * d, bx, bz], -80, 1150, wide, 15, .42, 10); }
    return k.sky(Math.hypot(k.x - k.from[0], k.z - k.from[1]));
}
function moveShips(dt, far) { // giants go in far, as they are seen from further off
    const f = flight, all = []; if (f.giant) f.giant.dragon ? moveDragon(dt, all, far) : moveGiant(dt, far); company(dt, all); const gone = f.phase === 'lift' ? 1 - smooth(1, 3, f.since) : 1;
    for (const k of f.ships) {
        const [bx, bz] = ahead(k.yaw); k.life += dt; k.x += bx * k.speed * dt; k.z += bz * k.speed * dt; const floor = shipFloor(k), fresh = k.rise === undefined; if (fresh) k.y = Math.max(k.y, floor);
        const near = Math.hypot(k.x - f.x, k.z - f.z), want = Math.max(floor, near < 60 ? f.y + 11 : -1e9); k.rise = (k.rise ?? k.climb) + (clamp(k.climb + Math.max(0, want + 4 - k.y) * 1.4, -8, k.speed * .55) - (k.rise ?? k.climb)) * Math.min(1, dt * 2.4); k.y = Math.max(k.y + k.rise * dt, near < 40 ? f.y + 8 : -1e9, floor);
        const light = gone * smooth(0, 1.2, k.life) * smooth(430, 330, near); k.near = near;
        k.list.forEach(([a, b, c], i) => { const sway = k.drone ? 1.6 * Math.sin(f.time * (1.3 + i * .17) + i * 2) : 0, x = k.x + a - bz * sway, y = k.y + b + (k.drone ? Math.sin(f.time * 1.9 + i * 1.7) : 0), z = k.z + c + bx * sway; all.push({ m: k.m, x, y, z, s: k.s, yaw: k.yaw, tip: clamp(k.rise / k.speed, -.3, .4), ink: k.ink, step: k.kit.spin ? (f.time * k.kit.spin + i * .37) % 1 : 0, bright: light }); exhaust(x, y, z, bx, bz, k, light); });
    }
    f.ships = f.ships.filter(k => (k.life < 2 || k.near < 520) && k.y > f.world.surface(k.x, k.z)); return all.filter(q => q.bright > .05);      // a ship is dropped if the land has risen over it
}
function exhaust(x, y, z, bx, bz, k, light) { const t = clamp(k.rise / k.speed, -.3, .4), l = k.drone ? 1.8 : 4.2; for (const [s, up, back] of k.kit.jets) for (let i = 0; i < 7; i++) { const a = back * k.s + i * l, b = a + l, o = s * k.s, h = y + up * k.s; loose.line([x - bx * a - bz * o, h - t * a, z - bz * a + bx * o], [x - bx * b - bz * o, h - t * b, z - bz * b + bx * o], INK[k.kit.flame], light * (1 - i / 7) * .85, 1.4 - i * .1); } }
function flock(K) {
    const f = flight; if (K.birds === "none" || K.birds === "geese" && rand() < .6) return; const [ax, az] = ahead(f.heading), q = rand(), side = rand() < .5 ? -1 : 1, vulture = K.birds === 'vulture', ptero = K.birds === 'ptero' || vulture, bat = K.birds === 'bats', n = ptero ? 1 + Math.floor(rand() * 4) : bat ? 7 + Math.floor(rand() * 14) : q < .3 ? 2 + Math.floor(rand() * 4) : q < .85 ? 6 + Math.floor(rand() * 10) : 20 + Math.floor(rand() * 18), size = vulture ? 2.1 : ptero ? 3.4 : .85 + rand() * .5, birds = [];
    for (let i = 0; i < n; i++) { const row = Math.ceil(i / 2) * (i % 2 ? 1 : -1); birds.push(n > 18 || bat ? { a: (rand() - .5) * 34, b: (rand() - .5) * 26, c: (rand() - .5) * 8, beat: rand() * TAU } : { a: row * 2.4 * size + rand(), b: -Math.abs(row) * 2 * size + rand(), c: rand(), beat: rand() * TAU }); }
    const low = rand() < .5, cross = rand() < .45, off = side * (cross ? 60 + rand() * 40 : 22 + rand() * 60), up = low ? 5 + rand() * 7 : 14 + rand() * 18;
    if (bat && f.world.caved && f.world.caved(f.x, f.z) > .3) { f.flocks.push({ cave: true, along: way.at + 230, side: (rand() - .5) * 12, lift: rand(), x: f.x, z: f.z, y: f.y, size, speed: 11 + rand() * 6, ink: INK.v, bat, heading: f.heading, birds, life: 0 }); return; }      // in a cave they pour down the passage towards us
    f.flocks.push({ x: f.x + ax * 200 - az * off, z: f.z + az * 200 + ax * off, y: f.y + up, size, speed: ptero ? 13 : bat ? 8 : 9 + rand() * 4, ink: vulture ? [.95, .42, .3] : ptero ? INK.o : bat ? INK.v : INK.w, bat, heading: f.heading - side * (cross ? 1.2 + rand() * .9 : rand() * .8 + (rand() < .4 ? Math.PI - .4 : 0)), birds, life: 0 });
}
// A bat: each one flits about its place in the swarm, wings beating fast, scalloped at the trailing edge.
function bat(k, b, ax, az, light) {
    const T = flight.time, z0 = .8, j = b.beat, x0 = k.x + ax * b.b - az * b.a + Math.sin(T * 1.9 + j * 3) * 2.2, z1 = k.z + az * b.b + ax * b.a + Math.cos(T * 1.6 + j * 5) * 2.2, y = k.y + b.c + Math.sin(T * 2.6 + j) * 1.1, w = Math.sin(T * 15 + j * 7);
    for (const s of [-1, 1]) { const at = (o, f, h) => [x0 - az * s * o * z0 + ax * f * z0, y + h * z0, z1 + ax * s * o * z0 + az * f * z0], m = at(.45, .1, w * .25), t = at(1, .15, w * .5), e1 = at(.8, -.25, w * .4), e2 = at(.45, -.3, w * .22), base = at(.1, -.25, 0);
        loose.line(at(.1, .25, 0), m, k.ink, light, 1.1); loose.line(m, t, k.ink, light, 1.1); loose.line(t, e1, k.ink, light, 1.1); loose.line(e1, e2, k.ink, light, 1.1); loose.line(e2, base, k.ink, light, 1.1); }
    loose.line([x0 + ax * .4 * z0, y + .05, z1 + az * .4 * z0], [x0 - ax * .35 * z0, y, z1 - az * .35 * z0], k.ink, light, 1.3);
}
function moveFlocks(dt) {
    const f = flight;
    for (const k of f.flocks) {
        if (k.cave) { k.life += dt; k.along -= k.speed * dt; const [px, pz, ph] = onWay(k.along), [bx, bz] = ahead(ph), ox = px - bz * k.side, oz = pz + bx * k.side, fl = f.world.height(ox, oz), top = Math.min(f.world.drawnRoof(ox, oz), fl + 60); k.heading = ph + Math.PI; k.x = ox; k.z = oz; k.y = mix(k.y, fl + (top - fl) * (.35 + .35 * k.lift) + Math.sin(f.time * .7 + k.lift * 9) * 1.5, Math.min(1, dt * 2)); }
        else { k.life += dt; k.heading += noise(f.time / 9, k.y, 8) * .12 * dt; }
        const [ax, az] = ahead(k.heading); if (!k.cave) { k.x += ax * k.speed * dt; k.z += az * k.speed * dt; } const z0 = k.size; if (!k.cave) k.y = Math.max(k.y, f.world.top(k.x + ax * 12, k.z + az * 12) + 5 * z0, Math.hypot(k.x - f.x, k.z - f.z) < 22 ? f.y + 5 : -1e9);
        const light = smooth(0, 4, k.life) * smooth(300, 180, Math.hypot(k.x - f.x, k.z - f.z)) * .85 * (f.phase === 'lift' ? 1 - smooth(1.5, 3, f.since) : 1);
        if (k.bat) { for (const b of k.birds) bat(k, b, ax, az, light); continue; }
        for (const b of k.birds) {
            const x = k.x + ax * b.b - az * b.a, z = k.z + az * b.b + ax * b.a, y = k.y + b.c + Math.sin(f.time * .8 + b.beat) * .4, glide = smooth(-.2, .5, Math.sin(f.time * .5 + b.beat * .3)), w = Math.sin(f.time * 7.5 / Math.sqrt(z0) + b.beat) * .62 * (1 - glide * .85) + .14;
            for (const s of [-1, 1]) { const m = [x - az * s * .6 * z0, y + w * .4 * z0, z + ax * s * .6 * z0], t = [x - (az * s * 1.15 + ax * .25) * z0, y + w * .48 * z0, z + (ax * s * 1.15 - az * .25) * z0]; loose.line([x, y, z], m, k.ink, light); loose.line(m, t, k.ink, light); if (z0 > 2) { const n = [x + ax * 1.1 * z0, y + .12 * z0, z + az * 1.1 * z0], b = [x - ax * .7 * z0, y, z - az * .7 * z0]; loose.line(n, m, k.ink, light); loose.line(b, t, k.ink, light); loose.line(n, b, k.ink, light); } }
        }
    }
    f.flocks = f.flocks.filter(k => k.life < 70 && Math.hypot(k.x - f.x, k.z - f.z) < 360);
}

// Over the swamp: thin mist lying on the water, fireflies round the clumps, and rings spreading where something stirred.
function swamp(light) {
    const f = flight, W = f.world, T = f.time; if (light < .02) return; const water = W.water(f.x, f.z), C = 46, ci = Math.floor(f.x / C), cj = Math.floor(f.z / C), [ax, az] = ahead(f.heading);
    for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
        const a = ci + i, b = cj + j, q = hash(a, b, W.seed + 301); if (q > .5) continue;
        const x = (a + hash(a, b, 302)) * C + Math.sin(T * .05 + q * 40) * 9, z = (b + hash(a, b, 303)) * C, dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz), al = dx * ax + dz * az; if (al < 5 || d > 300 || W.height(x, z) > water + 1) continue;
        const bright = light * smooth(26, 80, d) * smooth(300, 190, d) * (.55 + .45 * Math.sin(T * .16 + q * 60)), n = 3 + Math.floor(hash(a, b, 304) * 3), long = 16 + hash(a, b, 305) * 26;
        for (let k = 0; k < n; k++) { // each a long flat wisp, lying across our view and fading to nothing at both ends
            const y = water + .9 + k * .62 + .18 * Math.sin(T * .3 + k + q * 9), L = long * (1 - Math.abs(k - n / 2) / n * .9), s = Math.sin(T * .11 + k * 1.7 + q * 30) * 6, at = u => [x - az * (u * L + s), y + .22 * Math.sin(u * 5 + T * .25 + k), z + ax * (u * L + s)];
            for (let m = -4; m < 4; m++) { const u = m / 4; loose.line(at(u), at(u + .25), [.34, .58, .6], bright * (1 - Math.abs(u + .125)), 1.6); }
        }
    }
    for (const q of f.seen || []) { if (q.m !== 'alienUmbrellaPlantConnected' || q.s < 3) continue; const dx = q.x - f.x, dz = q.z - f.z, d = Math.hypot(dx, dz); if (d > 170 || dx * ax + dz * az < 0) continue;
        for (let k = 0; k < 7; k++) { const h = k * 2.1 + q.x, x = q.x + 7 * Math.sin(T * (.21 + k * .023) + h) + 2 * Math.sin(T * .9 + h * 3), z = q.z + 7 * Math.cos(T * (.17 + k * .031) + h * 1.3), y = Math.max(q.y, water) + 2.5 + 2.2 * Math.sin(T * .33 + h * 2) + k * .4, glow = Math.pow(.5 + .5 * Math.sin(T * (1 + k * .13) + h * 5), 2), r = .05 + d * .0007; loose.line([x - r * -az, y, z - r * ax], [x + r * -az, y, z + r * ax], [1, .8, .3], light * glow * smooth(170, 110, d), 2.6); } }
    f.rings = (f.rings || []).filter(r => T - r.t < 5 && r.t <= T); if (f.rings.length < 9 && hash(Math.floor(T * 5), 3, 9) < .5 && Math.floor(T * 5) !== f.ringAt) { f.ringAt = Math.floor(T * 5); const l = 45 + hash(f.ringAt, 4, 9) * 130, o = (hash(f.ringAt, 5, 9) - .5) * l, x = f.x + ax * l - az * o, z = f.z + az * l + ax * o; if (W.height(x, z) < water - .5) f.rings.push({ x, z, t: T }); }
    for (const r of f.rings) { const u = (T - r.t) / 5; for (const back of [0, .14]) { const v = u - back; if (v <= 0) continue; const R = 9 * Math.sqrt(v), k = light * (1 - u) * .8; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, b = (i + 1) / 26 * TAU; loose.line([r.x + Math.cos(a) * R, water + .25, r.z + Math.sin(a) * R], [r.x + Math.cos(b) * R, water + .25, r.z + Math.sin(b) * R], INK.c, k, .9); } } }
}

// ---------- The sky ----------
const direction = (az, el) => [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];
// A planet as the game draws them: a black ball, one colour, an even grid and a bright rim.
// C is its middle and R its size, seen from the origin; axes are which way right, up and ahead are.
function globe(C, R, P, light, spin, axes) {
    const d = Math.hypot(...C); if (light < .02 || R / d < .0015 || d <= R) return;
    const back = sky.layer(), body = sky.layer(), ink = INK[P.ink], ct = Math.cos(P.tilt), st = Math.sin(P.tilt), tilted = (x, y, z) => [x * ct - y * st, x * st + y * ct, z];
    const put = p => { const a = C[0] + p[0] * R, b = C[1] + p[1] * R, c = C[2] + p[2] * R, k = 1 / (Math.hypot(a, b, c) || 1); return [0, 1, 2].map(i => (axes[0][i] * a + axes[1][i] * b + axes[2][i] * c) * k); };
    const ring = front => { // the far half goes behind the ball, the near half in front
        if (P.rings) for (const q of [1.42, 1.6, 1.84]) for (let j = 0; j < 160; j++) {
            const s = t => { const a = t / 160 * TAU, z = Math.sin(a) * q; return tilted(Math.cos(a) * q, z * -.32, z * .947); }, a = s(j), b = s(j + 1);
            if (((a[0] + b[0]) * C[0] + (a[1] + b[1]) * C[1] + (a[2] + b[2]) * C[2] < 0) === front) (front ? body : back).lines.line(put(a), put(b), INK[P.rings[[1.42, 1.6, 1.84].indexOf(q)]] || ink, light * (front ? .8 : .5) * smooth(.97, .75, R / d), .85);
        }
    };
    ring(false);
    // The rim: the circle where the eye's lines just touch the ball.
    const n = C.map(v => -v / d), k = R / d, w = Math.sqrt(1 - k * k), u = (a => { const l = Math.hypot(...a); return a.map(v => v / l); })(Math.abs(n[0]) > .9 ? [n[1], -n[0], 0] : [0, n[2], -n[1]]), v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    const steps = clamp(Math.round(50 + 200 * k), 50, 240), edge = i => { const a = i / steps * TAU, p = Math.cos(a) * w, q = Math.sin(a) * w; return put([0, 1, 2].map(j => n[j] * k + u[j] * p + v[j] * q)); }, middle = put(n), L = body.lines;
    for (let i = 0; i < steps; i++) { const a = edge(i), b = edge(i + 1); body.shade.triangle(middle, a, b); L.line(a, b, ink, light * .95, 1.05); }
    const facing = p => -(p[0] * C[0] + p[1] * C[1] + p[2] * C[2]) - R;
    const seg = (a, b) => { const va = facing(a), vb = facing(b); if (va < 0 && vb < 0) return; if (va < 0) a = a.map((q, i) => mix(q, b[i], -va / (vb - va))); else if (vb < 0) b = b.map((q, i) => mix(q, a[i], -vb / (va - vb))); L.line(put(a), put(b), ink, light * .66, .85); };
    const at = (lat, lon) => tilted(Math.cos(lat) * Math.sin(lon + spin), Math.sin(lat), -Math.cos(lat) * Math.cos(lon + spin));
    const lats = P.plain ? [-.78, 0, .78] : [-1.28, -1.02, -.76, -.5, -.25, 0, .25, .5, .76, 1.02, 1.28], lons = P.plain ? 5 : 12, N = P.plain ? 48 : 96;
    for (const lat of lats) for (let j = 0; j < N; j++) seg(at(lat, j / N * TAU), at(lat, (j + 1) / N * TAU));
    for (let i = 0; i < lons; i++) for (let j = 0; j < N / 2; j++) seg(at(-Math.PI / 2 + j / N * TAU, i / lons * TAU), at(-Math.PI / 2 + (j + 1) / N * TAU, i / lons * TAU));
    ring(true);
}
// One standing in the sky over the land.
const hanging = (az, el, r, P, light, spin) => globe([0, Math.tan(el), 1], r, P, light, spin, [[Math.cos(az), 0, Math.sin(az)], [0, 1, 0], [Math.sin(az), 0, -Math.cos(az)]]);

// ---------- Between the planets, as Vector Space does it ----------
// The stars pour out from straight ahead, longer and longer, then settle, and the next planet comes up with its moons.
const DEPTH = 190, starBox = (() => { const r = randomFrom(42); return Array.from({ length: 3600 }, () => [(r() - .5) * 430, (r() - .5) * 430, (r() * 2 - 1) * DEPTH, .25 + r() * .75]); })();
function streaks(axes, travel, z, light, yaw = 0) { // z: 0 is stars standing still, 1 is full flight
    if (light < .01) return; const { lines } = sky.layer(), f = 1.09, c = Math.cos(yaw), s = Math.sin(yaw), place = (x, y) => { const k = 1 / Math.hypot(x, y, 1); return [0, 1, 2].map(i => (axes[0][i] * x + axes[1][i] * y + axes[2][i]) * k); };
    for (const q of starBox) {
        let d = (q[2] - travel) % (DEPTH * 2); if (d < -DEPTH) d += DEPTH * 2; if (d > DEPTH) d -= DEPTH * 2; const x3 = q[0] * c - d * s, z3 = q[0] * s + d * c; if (z3 <= .25) continue;
        const x = x3 / z3, y = q[1] / z3, n = Math.hypot(x, y) || 1; if (n > 1.6) continue;
        const near = clamp(1 - Math.abs(d) / DEPTH, .16, 1), len = Math.min(n * .9, mix(.0016, 100 / 900 / f, z * z) * near), k = 1 - len / n;
        lines.line(place(x * k, y * k), place(x, y), INK.w, light * q[3] * clamp(.7 * near + z * .6, .2, 1), 1.1);
    }
}
// Where the planet is on the way in: straight ahead, then nearer and bending under until we skim along its edge (the game's own curve).
const BALL = 6.1;
function approachAt(t, start, side) {
    const d0 = Math.hypot(...start), rho = BALL + .055 + (d0 - BALL - .055) * Math.pow(1 - t, 2.48), under = Math.asin(Math.min(.99996, BALL / rho)), bend = smooth(.24, 1, t);
    const from = start.map(v => v / d0), to = [Math.sin(under) * Math.sin(side), -Math.sin(under) * Math.cos(side), Math.cos(under)], dir = from.map((v, i) => mix(v, to[i], bend)), l = Math.hypot(...dir);
    return dir.map(v => v / l * rho);
}
function moonAt(C, P, m, time) {
    const a = m.phase + time * m.speed, d = BALL * m.orbit, lat = m.lean * Math.sin(a), x = d * Math.cos(lat) * Math.sin(a), y = d * Math.sin(lat), z = -d * Math.cos(lat) * Math.cos(a), ct = Math.cos(P.tilt), st = Math.sin(P.tilt);
    return [C[0] + x * ct - y * st, C[1] + x * st + y * ct, C[2] + z];
}
// The mountains from Vector Space: the same two ranges, right round the horizon, at the Boring Edition's distance and size, with no line at their foot for a canyon to break.
function mountainHeight(a, layer) {
    const p = layer * .73, broad = 6.8 * Math.pow(Math.abs(Math.sin(a * 4 + p + .35)), 2), peaks = 11.5 * Math.pow(Math.abs(Math.sin(a * 9 - p * .7 + 1.15)), 5);
    return 4.8 + broad + peaks + 6.2 * Math.pow(Math.abs(Math.sin(a * 19 + p * .45 + .55)), 7.5) + 3.4 * Math.pow(Math.abs(Math.sin(a * 33 - p * .3 + 2.1)), 10);
}
const RANGES = [1, 0].map(layer => ({ layer, spots: Array.from({ length: 301 }, (_, i) => { const a = -Math.PI + i / 300 * TAU; return [a, mountainHeight(a, layer) * (layer ? .7 : 1)]; }) }));
function mountains(light) {
    if (light < .01) return; const f = flight, ink = INK[f.world.land], round = f.world.seed % 360 / 360 * TAU, eye = f.y - f.floor;    // each planet is seen from its own side
    for (const { layer, spots } of RANGES) {
        const { shade, lines } = sky.front(), R = 780 * (layer ? 1.1 : 1), at = (a, y) => { const l = Math.hypot(R, y - eye); return [Math.sin(a + round) * R / l, (y - eye) / l, -Math.cos(a + round) * R / l]; };
        for (let i = 0; i < 300; i++) {
            const [a0, h0] = spots[i], [a1, h1] = spots[i + 1], a = at(a0, h0 * 1.58), b = at(a1, h1 * 1.58), p = at(a0, -90), q = at(a1, -90);
            shade.triangle(a, p, b); shade.triangle(b, p, q); lines.line(a, b, ink, light * (layer ? .28 : .55), layer ? .75 : 1);      // dim, like the far land fading into the night
        }
    }
}
// Curtains that fold and sway, with light running along them.
function aurora(light) {
    const f = flight, T = f.time * .5; if (light < .02) return; const { lines } = sky.front(), N = 150;
    for (let band = 0; band < 3; band++) {
        const inks = [INK.g, INK[band === 1 ? 'm' : 'c'], INK[band === 1 ? 'u' : 'm']], M = 12, cols = [], fades = [];      // each band's colours and fades up the curtain, worked out once
        for (let q = 0; q < M; q++) { const v = (q + .5) / M; cols.push(v < .55 ? inks[0].map((c, n) => mix(c, inks[1][n], smooth(.2, .55, v))) : inks[1].map((c, n) => mix(c, inks[2][n], smooth(.55, .9, v)))); fades.push(.62 * smooth(-.05, .32, v) * Math.pow(1 - v * .9, .9)); }
        const way = band === 1 ? -1 : 1, spot = u => { const fold = .13 * Math.sin(u * 8 - T * .55 * way + band * 2) + .05 * Math.sin(u * 21 + T * 1.05 * way + band); return [f.sky0 + band * .95 - .9 + u * 2.3 + fold + Math.sin(T * .06 + band * 2) * .25, .14 + band * .055 + .035 * Math.sin(u * 6 + T * .42 + band) + .018 * Math.sin(u * 17 - T * .9 * way)]; };
        for (let i = 0; i <= N; i++) {
            // Where a curtain folds over on itself its lines close up into a solid band, so there only every second, fourth or eighth of them is lit.
            const u = i / N, [az, low] = spot(u), apart = Math.abs(spot(u + 1 / N)[0] - spot(u - 1 / N)[0]) / 2, open = smooth(.009, .015, apart * (i % 2 ? 1 : i % 4 ? 2 : i % 8 ? 4 : 8)); if (open < .01) continue;
            const ends = Math.pow(Math.sin(u * Math.PI), .7), run = Math.pow(.5 + .5 * Math.sin(u * 19 - T * 1.5 * way + 3 * noise(u * 5, T * .12, 40 + band)), 2), glow = 1.6 * light * ends * open * (.2 + .8 * run);
            const tall = .1 + .1 * (noise(u * 7 + T * .25, band + T * .07, 43) * .5 + .5) + .11 * run, lean = .02 * Math.sin(T * .5 + u * 5);
            // One straight line from foot to tip, faded in softly from below and away at the top.
            const A = direction(az, low), B = direction(az + lean * 1.4, low + tall * 1.15), l0 = Math.hypot(A[0], A[1], A[2]); let prev = [A[0] / l0, A[1] / l0, A[2] / l0];
            for (let q = 0; q < M; q++) { const v = (q + 1) / M, x = A[0] + (B[0] - A[0]) * v, y = A[1] + (B[1] - A[1]) * v, z = A[2] + (B[2] - A[2]) * v, l = Math.hypot(x, y, z), p = [x / l, y / l, z / l]; lines.line(prev, p, cols[q], glow * fades[q], 1.6); prev = p; }
        }
    }
}
function shootingStar(dt) {
    const f = flight; if (!f.shooting) { if (rand() < dt / 45) f.shooting = { a: f.heading + (rand() - .5) * 1.4, e: .3 + rand() * .25, da: (rand() - .5) * .9, de: -.12 - rand() * .2, t: 0 }; return; }
    const s = f.shooting, { lines } = sky.layer(); s.t += dt * 1.1; if (s.t > 1) { f.shooting = null; return; } const p = t => direction(s.a + s.da * t * .5, s.e + s.de * t);
    for (let i = 0; i < 8; i++) lines.line(p(Math.max(0, s.t - .02 * i - .02)), p(Math.max(0, s.t - .02 * i)), INK.w, Math.sin(s.t * Math.PI) * (1 - i / 8), 1.3);
}
