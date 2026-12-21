'use strict';
// The mining moon (the Cinder Moon): its landmarks, the avenues through it, and the work going on:
// drill rigs plunging, conveyors carrying ore across the hills, haulers crawling in convoy, domes with their lights,
// and now and then the great bucket-wheel excavator. It adds to the tables in world.js and stage.js, so it comes after them.
Object.assign(LANDMARK, { mineHead: [1, 46, 62, 'y'] });
const DUST = [.8, .78, .74], ORE = [1, .55, .16];
{ const put = (L, m, a, d, s, yaw, ink, up = 0) => ({ m, x: L.x + Math.cos(a) * d, z: L.z + Math.sin(a) * d, y: L.y - .25 + up, yaw, s, ink });
    Object.assign(VILLAGES, {
        // The mine head: the headframe over its shaft, ore heaps round it, a parked hauler and a couple of rigs further out.
        mineHead: (L, r) => [put(L, 'headframe', 0, 0, 1.2, L.yaw, INK.y), put(L, 'oreHeap', L.yaw + 1.9, 22, 1.2, r() * 6, ORE), put(L, 'oreHeap', L.yaw + 2.6, 26, .9, r() * 6, ORE),
            put(L, 'hauler', L.yaw - 2.2, 20, 1.1, L.yaw + 1, INK.y), put(L, 'drillRig', L.yaw + 4, 34, 1, r() * 6, INK.y), put(L, 'drillRig', L.yaw - 4.4, 38, .9, r() * 6, INK.y), put(L, 'habDome', L.yaw + 3.2, 30, .9, r() * 6, INK.w)]
    });
}
PASSAGES.rigAve = { m: ['drillRig'], size: [1, .15], rows: [16], gap: 34, ink: 'y' };
PASSAGES.trestleAve = { m: ['trestle'], size: [1.4, .1], rows: [9], gap: 14, ink: 'y' };
THROUGH.moon = ['rigAve', 'trestleAve']; for (const [k, K] of Object.entries(COUNTRY)) K.through = THROUGH[k];

// Grey dust kicked up: low wire puffs that spread and settle.
const dust = (x, y, z, t, k, o = {}) => puffs(x, y, z, t, k * .7, { n: 4, rate: .35, rise: 3, size: 3.4, ...o });

// Drill rigs: one to three derricks, their drill strings plunging in turn, a puff of dust at each stroke.
QUIET.rigs = { off: [22, 48], r: 9, tall: 21, sight: 520, slope: .5, again: 50,
    make(p) { const n = 1 + Math.floor(rand() * 3), list = []; for (let i = 0; i < n; i++) list.push(['drillRig', (i - (n - 1) / 2) * 15, (rand() - .5) * 10, .9 + rand() * .25, rand() * 6, INK.y]); p.items = about(p, list); p.q = p.items.map(() => rand()); },
    tick(p, k) { p.items.forEach((q, i) => { const u = (p.t * .11 + p.q[i]) % 1; q.step = u; dust(q.x, q.y + 1.2 * q.s, q.z, p.t + p.q[i] * 9, k * smooth(.35, .5, u) * smooth(.75, .55, u)); }); } };

// The conveyor: a long run of trestles across the hills, the belt carrying lumps of ore along it to a heap at the far end.
QUIET.conveyor = { off: [10, 30], r: 4, tall: 7, sight: 520, slope: .6, again: 70,
    make(p) { const W = flight.world, [ax, az] = ahead(p.h), dir = side(), tilt = (rand() - .5) * .5, c = Math.cos(tilt), s = Math.sin(tilt), dx = -az * dir * c + ax * s, dz = ax * dir * c + az * s, path = [];
        for (let d = -150; d <= 150; d += 15) { const x = p.x + dx * d, z = p.z + dz * d; if (W.depth(x, z) > 0) return false; path.push([x, z, W.surface(x, z)]); }
        for (let n = 0; n < 3; n++) for (let i = 1; i < path.length - 1; i++) path[i][2] = (path[i - 1][2] + path[i][2] + path[i + 1][2]) / 3;
        const yaw = Math.atan2(dx, -dz); p.belt = path.map(([x, z, y]) => [x, Math.max(y, W.surface(x, z)) + 6.3, z]);
        p.items = path.map(([x, z], i) => ({ m: 'trestle', x, z, y: W.surface(x, z) - .2, yaw: yaw + Math.PI / 2, s: 1, ink: INK.y, top: p.belt[i][1] - W.surface(x, z) }));
        const e = path[path.length - 1]; p.items.push({ m: 'oreHeap', x: e[0] + dx * 12, z: e[1] + dz * 12, y: W.surface(e[0] + dx * 12, e[1] + dz * 12) - .3, yaw: rand() * 6, s: 1.1, ink: ORE });
        for (const q of p.items) if (q.m === 'trestle') q.s = Math.max(.6, q.top / 6.3); },
    tick(p, k) { const B = p.belt, L = B.length - 1;
        for (let i = 0; i < L; i++) for (const o of [-1.4, 1.4]) { const a = B[i], b = B[i + 1], fx = b[0] - a[0], fz = b[2] - a[2], l = Math.hypot(fx, fz), nx = -fz / l * o, nz = fx / l * o; loose.line([a[0] + nx, a[1], a[2] + nz], [b[0] + nx, b[1], b[2] + nz], INK.y, k * .7, 1); }
        for (let j = 0; j < L * 3; j++) { const u = ((j / 3 + p.t * .28) % L), i = Math.floor(u), t = u - i, a = B[i], b = B[i + 1], x = mix(a[0], b[0], t), y = mix(a[1], b[1], t) + .45, z = mix(a[2], b[2], t);
            for (const [d0, d1] of [[[-.5, 0, 0], [.5, 0, 0]], [[0, -.4, 0], [0, .4, 0]], [[0, 0, -.5], [0, 0, .5]]]) loose.line([x + d0[0], y + d0[1], z + d0[2]], [x + d1[0], y + d1[1], z + d1[2]], ORE, k * .9, 1.4); }
        const e = p.items[p.items.length - 1]; dust(e.x, e.y + 5, e.z, p.t, k * .6, { rise: 2 }); } };

// Ore haulers: two or three crawlers in convoy, treads running, dust drifting up behind them.
QUIET.haulers = { off: [0, 14], r: 5, tall: 7, sight: 460, slope: .6, again: 90,
    make(p) { const W = flight.world, [ax, az] = ahead(p.h), dir = side(), tilt = (rand() - .5) * .6, c = Math.cos(tilt), s = Math.sin(tilt), dx = -az * dir * c + ax * s, dz = ax * dir * c + az * s, path = [];
        for (let d = -130; d <= 130; d += 5) { const x = p.x + dx * d, z = p.z + dz * d; if (W.depth(x, z) > 0) return false; path.push([x, z, W.surface(x, z)]); }
        for (let i = 1; i < path.length; i++) if (Math.abs(path[i][2] - path[i - 1][2]) > 3.8) return false;
        for (let n = 0; n < 3; n++) for (let i = 1; i < path.length - 1; i++) path[i][2] = Math.max(W.surface(path[i][0], path[i][1]) - .2, (path[i - 1][2] + path[i][2] + path[i + 1][2]) / 3);
        Object.assign(p, { path, to: p.s + 170 }); p.items = Array.from({ length: 2 + Math.floor(rand() * 2) }, (_, i) => ({ m: 'hauler', x: p.x, y: p.y, z: p.z, s: 1.05, yaw: 0, ink: INK.y, step: 0, show: false, back: i * 13 + rand() * 2 })); },
    tick(p, k) { const P = p.path, gap = p.s - way.at;
        for (const b of p.items) { const L = clamp((125 - gap) * .14 + 130 - b.back, 6, 254), i = Math.min(P.length - 2, Math.floor(L / 5)), t = L / 5 - i, A = P[i], B = P[i + 1], fx = B[0] - A[0], fz = B[1] - A[1], l = Math.hypot(fx, fz) || 1;
            Object.assign(b, { x: mix(A[0], B[0], t), z: mix(A[1], B[1], t), y: mix(A[2], B[2], t) - .05, yaw: Math.atan2(fx / l, -fz / l), tip: Math.atan2(B[2] - A[2], 5), step: (L / 2.4) % 1, show: true, fade: smooth(0, 1.2, p.t) });
            const [x, y, z] = onModel(b, 0, .6, 5.2); dust(x, y, z, p.t + b.back, k * .5, { rise: 2.4, size: 2.6 }); } } };

// Domes: two or three habitats joined by tunnels, a light at the top of each mast blinking slowly in turn.
QUIET.domes = { off: [26, 50], r: 14, tall: 9, sight: 520, slope: .4, again: 80,
    make(p) { const n = 2 + Math.floor(rand() * 2), list = []; for (let i = 0; i < n; i++) list.push(['habDome', (i - (n - 1) / 2) * 19, (rand() - .5) * 8, .85 + rand() * .3, rand() * 6, INK.w]); p.items = about(p, list); },
    tick(p, k) { p.items.forEach((q, i) => { const [x, y, z] = onModel(q, 0, 10.1, 0), on = Math.pow(Math.max(0, Math.sin(p.t * 1.3 - i * 1.4)), 8); loose.line([x - .35, y, z], [x + .35, y, z], [1, .25, .15], k * on, 3); loose.line([x, y - .35, z], [x, y + .35, z], [1, .25, .15], k * on, 3); });
        for (let i = 0; i < p.items.length - 1; i++) { const a = p.items[i], b = p.items[i + 1]; for (const h of [.6, 2]) loose.line([a.x, a.y + h * a.s, a.z], [b.x, b.y + h * b.s, b.z], INK.w, k * .6, 1); } } };

// The great bucket-wheel excavator, rare: the wheel turning slowly at the tip of its boom, ore spilling from the buckets.
QUIET.excavator = { off: [60, 90], r: 22, tall: 25, sight: 900, slope: .4, again: 360, weight: .7,
    make(p) { p.items = about(p, [['bucketWheel', 0, 0, 1.15, Math.PI / 2 * side() + (rand() - .5) * .5, INK.y]]); },
    tick(p, k) { const q = p.items[0]; q.step = (p.t * .05) % 1; const [x, y, z] = onModel(q, 0, 4, -33); dust(x, y, z, p.t, k, { rise: 4, size: 5 }); } };
