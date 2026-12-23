'use strict';
// The spirits of Boneyard. Here and there by the way lies the skeleton of some great beast; as we come up to it, what it used to be gets up out of it in lines of cold light and runs along with us,
// jumps across in front of us or races us, and at last climbs away into the sky and comes apart. Where a whale lies, it swims up out of the sand and lets us pass beneath it.
(() => {
    const { share, flame, BONE } = GRAVES, { steepAt } = TRANSY, LIGHT = [0, .92, 1], extra = HEAVEN.extra, WAKE = 165, WHALE = 330;
    // size, how many, how fast they gallop, how far ahead of us they like to be, how far to the side, how tall, what they do
    const SORTS = {
        Horse: { size: [2.5, 2.9], many: [3, 5], rate: 1.75, wide: 1.5, ahead: 30, off: [13, 20], tall: 4, moves: ['leap', 'race', 'race'] }, Stag: { size: [2.7, 3.2], many: [1, 3], rate: 1.6, wide: 3, ahead: 42, off: [16, 23], tall: 4.6, moves: ['leap', 'leap', 'race'] },
        Cat: { size: [3.3, 3.9], many: [1, 2], rate: 1.75, wide: 1.5, ahead: 28, off: [13, 18], tall: 3, moves: ['leap', 'leap', 'race'] }, Ox: { size: [2.8, 3.2], many: [3, 5], rate: 1.6, wide: 1.9, ahead: 36, off: [14, 21], tall: 3.4, moves: ['race'] },
        Mammoth: { size: [3.6, 4.4], many: [1, 2], rate: 1.05, wide: 2, ahead: 60, off: [23, 30], tall: 5, moves: ['race'] }, Rex: { size: [2.9, 3.4], many: [1, 1], rate: 1.15, wide: 1.6, ahead: 57, off: [20, 27], tall: 7, moves: ['race'] }, Whale: { size: [6.4, 7.4], many: [1, 1], rate: .17, off: [46, 72], tall: 3, wake: WHALE }
    };
    let packs = [], sparks = [], bag = [], wait = 2, of = null;
    const within2 = (r, x, z) => stage.clear({ x, z, big: r });
    const call = want => {
        const f = flight, W = f.world; if (!bag.length) bag = Object.keys(SORTS).map(k => [rand(), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]); const kind = want || bag[bag.length - 1], K = SORTS[kind], whale = kind === 'Whale', s0 = way.at + (whale ? 620 : 440) + rand() * 60;
        if (within(s0 - (whale ? 330 : 190), s0 + (whale ? 260 : 190))) return false; for (const d of [-60, 120, 280]) if (share(W, ...onWay(s0 + d)) < .98) return false;
        const side = rand() < .5 ? -1 : 1, n = Math.round(mix(K.many[0], K.many[1], rand())), base = mix(K.off[0], K.off[1], rand()), list = [];
        for (let i = 0; i < n; i++) {
            const size = mix(K.size[0], K.size[1], rand()) * (i && kind === 'Mammoth' ? .5 : 1), s = s0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (4.4 * size + rand() * 5), off = side * (base + (i % 2) * size * 3.4 + rand() * 4), [px, pz, h] = onWay(s), [ax, az] = ahead(h), x = px - az * off, z = pz + ax * off, r = whale ? size * 4 : size * 2.6;
            if (within2(r, x, z) || steepAt(W, x, z, r * .8) > (whale ? .22 : .3)) { if (!i) return false; continue; } const W0 = r * .5, y = Math.min(W.height(x, z), W.height(x + W0, z), W.height(x - W0, z), W.height(x, z + W0), W.height(x, z - W0));
            list.push({ i, s, off, off0: off, size, x, z, y0: y, y, yaw: h + (whale ? side * -(.5 + rand() * .5) : (rand() - .5) * .9), up: -1, step: 0, past: [], bright: 0, place: i });
        }
        if (!want) bag.pop(); packs.push({ kind, K, side, list, s0, t: 0, move: K.moves && K.moves[Math.floor(rand() * K.moves.length)], stay: 5.2 + rand() * 2, whale }); return true;
    };
    // A place on one of them as it is now, tipped as it is.
    const on = (q, x, y, z) => { const c = Math.cos(q.tip || 0), t = Math.sin(q.tip || 0); return onModel(q, x, y * c - z * t, y * t + z * c); };
    // Bits of its own lines, let go and drifting up.
    const shed = (q, m, step, n, up) => { const M = MODELS[m], P = M.p[Math.min(M.p.length - 1, Math.floor(step * (M.p.length - 1)))], E = M.e; for (let i = 0; i < n; i++) { const e = Math.floor(rand() * E.length / 3) * 3, a = E[e] * 3, b = E[e + 1] * 3, k = rand() * .6, u = k + .4, A = on(q, ...[0, 1, 2].map(j => mix(P[a + j], P[b + j], k))), B = on(q, ...[0, 1, 2].map(j => mix(P[a + j], P[b + j], u))); if (Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) > 3 * q.s) continue; sparks.push({ a: A, b: B, v: [(rand() - .5) * 7 + (q.vx || 0) * .6, up * (.4 + rand()), (rand() - .5) * 7 + (q.vz || 0) * .6], t: 0, life: .7 + rand() * .8 }); } };
    // The light that streams off them, back along the way they have come.
    const STRANDS = [[0, .92, .2], [.32, .7, .75], [-.32, .7, .75], [.22, .36, .7], [-.22, .36, .7]], stream = (q, H, L, k) => { const P = q.past, n = Math.min(P.length, 11); if (n < 5) return; for (let j = 0; j < STRANDS.length; j++) { const [x, y, z] = STRANDS[j]; let last = null; for (let i = 0; i < n; i += 2) { const p = P[P.length - 1 - i], v = i / n, w = v * .9 * S0(flight.time * 9 - i * .6 + j * 1.9), c = onModel(p, (x + w * .5) * H * .5, y * H + w * .5 * H * .4 + v * .4, z * L); if (last) loose.line(last, c, LIGHT, k * .8 * (1 - v) ** 1.2); last = c; } } }, S0 = Math.sin;
    const run = (p, q, dt, light) => {
        const f = flight, W = f.world, K = p.K, m = 'spirit' + p.kind, gap = q.s - way.at, pace = clamp(f.speed / 34, .7, 1.7);
        if (q.up < 0) { // still only bones: a cold fire goes over them as we get near
            const k = smooth(WAKE + 95, WAKE + 10, gap) * light; if (k > .02) for (let i = 0; i < 3; i++) flame([q.x + Math.sin(q.yaw) * (i - 1) * 1.3 * q.size, q.y0 + q.size * .55, q.z - Math.cos(q.yaw) * (i - 1) * 1.3 * q.size], q.size * .55, k, i * 3 + q.i, LIGHT, 3); if (gap < WAKE + q.i * 5 || p.woken && gap < WAKE + 30) { q.up = 0; p.woken = true; q.g0 = gap; } return; }
        const it = q.it ||= { m, s: q.size, ink: LIGHT, tip: 0, far: true }, T = 1.25;
        if (q.up < T) { // getting to its feet
            q.up += dt * pace; const e = Math.min(1, q.up / T); Object.assign(it, { m: m + 'Rise', x: q.x, z: q.z, y: q.y0, yaw: q.yaw, step: .5 * e, tip: 0, bright: light * smooth(0, .3, e) * (e < .5 ? .75 + .25 * Math.sin(q.up * 60) : 1) }); if (rand() < dt * 60) shed(it, it.m, it.step, 2, 9); if (e >= 1) { it.m = m; it.step = 0; q.g0 = q.s - way.at; q.y = q.y0; } extra.push(it); return; }
        // Then it runs: slowly at first, letting us come up to it, and then as fast as we do.
        const [, , h] = onWay(q.s), near = K.ahead + (Math.floor(q.place / 2) + (q.place % 2) * .45) * 4.6 * q.size, x0 = q.x, z0 = q.z, y0 = q.y; let v, off, high = 0;
        q.ran = (q.ran || 0) + dt; if (!q.met && gap > near + 1) v = f.speed * (1 - Math.sqrt(clamp((gap - near) / Math.max(20, q.g0 - near), 0, 1))) * 1.02; else { q.met = true; q.w = (q.w || 0) + dt; v = f.speed + (near - gap) * 1.1; }
        const w = q.w || 0, out = p.side * (K.off[0] + 1 + (q.place % 2) * K.wide * 2 * q.size + 2.2 * Math.sin(f.time * .7 + q.i * 2)); off = out; if (p.move === 'race') v += q.met ? 7 * Math.sin(w * 1.5 + q.i) : 0;
        if (p.move === 'leap') { const j = clamp((w - 1.7 - q.place * .42) / 1.7, 0, 1), e = smooth(0, 1, j); off = mix(out, -out, e); high = 25 * Math.sin(Math.PI * j) ** .8; if (j > 0) q.off = off; }
        const over = p.end || w > p.stay + q.place * .25 || HEAVEN.inWay(way.at + 40, way.at + 200) || share(W, q.x, q.z) < .4; if (over) { p.end = true; q.go = (q.go || 0) + dt; v = f.speed * (1 + 1.1 * smooth(0, 1.4, q.go)); off = q.off; high += 20 * q.go ** 1.7; }
        q.s += v * dt; q.off += clamp((off - q.off) * 2, -16, 16) * dt; const [px, pz, ph] = onWay(q.s), [ax, az] = ahead(ph), x = px - az * q.off, z = pz + ax * q.off; let low = -1e9; for (const d of [-6, 0, 8, 17, 27]) { const X = x + ax * d, Z = z + az * d, near = clear0(X, Z, q.size); low = Math.max(low, near - Math.max(0, d - 8) * .25); } q.low = q.low === undefined ? q.y0 : q.low + clamp((low + 1 - q.low) * 6, -14, 46 * pace) * dt; q.high = q.high === undefined ? 0 : q.high + (high - q.high) * Math.min(1, dt * 9);
        q.x = x; q.z = z; q.y = q.low + q.high; q.vx = (x - x0) / dt; q.vz = (z - z0) / dt; const flat = Math.hypot(q.vx, q.vz), climb = Math.atan2((q.y - y0) / dt, Math.max(14, flat)), want = flat > 5 ? Math.atan2(q.vx, -q.vz) : ph; q.yaw += clamp(wrap(want - q.yaw), -3 * dt, 3 * dt); it.tip = (it.tip || 0) + (clamp(climb, -.6, .7) - (it.tip || 0)) * Math.min(1, dt * 6);
        const fade = q.go ? smooth(2.7, 1.5, q.go) : 1; Object.assign(it, { m, x: q.x, y: q.y, z: q.z, yaw: q.yaw, step: (it.step + dt * K.rate * mix(.35, 1, clamp(v / Math.max(20, f.speed), 0, 1)) * Math.sqrt(pace)) % 1, bright: light * fade * 1.15, vx: q.vx, vz: q.vz }); q.past.push({ x: q.x, y: q.y, z: q.z, yaw: q.yaw, s: q.size }); if (q.past.length > 40) q.past.shift(); stream(q, K.tall, 1.7, light * fade * smooth(0, 1.2, q.ran)); extra.push(it); if (q.go > 1.5) { const n = dt * 150; shed(it, m, it.step, Math.floor(n) + (rand() < n % 1), 7); } if (q.go > 2.7) q.done = true;
    };
    const clear0 = (x, z) => Math.max(flight.world.top(x, z), builtOver(x, z));
    // The whale takes its time: up out of its bones, round to lie along our way, and there it hangs over us as we go by underneath, its calf beside it.
    const swim = (p, q, dt, light) => {
        const f = flight, gap = q.s - way.at, K = p.K; if (q.up < 0) { const k = smooth(WHALE + 110, WHALE + 10, gap) * light; if (k > .02) for (let i = 0; i < 4; i++) flame([q.x + Math.sin(q.yaw) * (i - 1) * 2 * q.size, q.y0 + q.size * .7, q.z - Math.cos(q.yaw) * (i - 1) * 2 * q.size], q.size * .5, k, i * 3, LIGHT, 3); if (gap < WHALE) q.up = 0; return; }
        q.up += dt * clamp(f.speed / 34, .7, 1.7); const T = q.up, rise = smooth(0, 5.5, T), go = smooth(1, 6, T), x0 = q.x, z0 = q.z, y0 = q.y; q.s += f.speed * dt * go * mix(clamp(1 + (95 - gap) * .02, .25, 1.15), .45, q.ease = smooth(12, 15.5, T)); q.off = mix(q.off0, 0, smooth(1.2, 8, T)); const [px, pz, ph] = onWay(q.s), [ax, az] = ahead(ph), x = px - az * q.off, z = pz + ax * q.off; let low = f.y; for (const d of [-30, 0, 30, 60]) low = Math.max(low, clear0(px + ax * d, pz + az * d), clear0(px + ax * d - az * p.side * -4.1 * q.size, pz + az * d + ax * p.side * -4.1 * q.size) - 13); q.over = q.over === undefined ? low : q.over + clamp(low - q.over, -8 * dt, 16 * dt);
        q.x = x; q.z = z; q.y = mix(q.y0 - q.size * .35, q.over + 14.5, rise) + 1.6 * Math.sin(f.time * .8) * rise; const vx = (x - x0) / dt, vz = (z - z0) / dt, flat = Math.hypot(vx, vz), want = flat > 4 && T > 1.4 ? Math.atan2(vx, -vz) : q.yaw; q.yaw += clamp(wrap(want - q.yaw), -.6 * dt, .6 * dt); const it = q.it ||= { m: 'spiritWhale', s: q.size, ink: LIGHT, tip: 0, step: 0, far: true }, tip = T < .3 ? .1 : clamp(Math.atan2((q.y - y0) / dt, Math.max(12, flat)), -.4, .5); it.tip += (tip - it.tip) * Math.min(1, dt * 1.6);
        const k = light * smooth(0, 1, T) * smooth(-75, -45, q.s - way.at); Object.assign(it, { x: q.x, y: q.y, z: q.z, yaw: q.yaw, step: (it.step + dt * K.rate * mix(1.5, 1, rise)) % 1, bright: k * 1.15, vx, vz }); extra.push(it); if (T < 4 && rand() < dt * 80) shed(it, 'spiritWhale', it.step, 2, 5);
        const c = q.calf ||= { m: 'spiritWhale', s: q.size * .4, ink: LIGHT, step: .3, far: true, tip: 0 }, e = smooth(1.5, 6, T), [bx, by, bz] = on(it, p.side * -4.1, 1.2 + .4 * Math.sin(f.time * .9), mix(1, -.6 + .8 * Math.sin(f.time * .35), e)); Object.assign(c, { x: bx, y: mix(q.y0 - 2, by, e), z: bz, yaw: q.yaw + .12 * Math.sin(f.time * .7), tip: it.tip + .08 * Math.sin(f.time * .9), step: (c.step + dt * .34) % 1, bright: k * smooth(1.2, 3, T) }); extra.push(c); f.lookAt = Math.max(f.lookAt || 0, .13 * smooth(230, 120, gap) * smooth(8, 55, gap) * rise); if (gap < -90) q.done = true;
    };
    FRAME.push((dt, light) => {
        const f = flight, W = f.world; if (!W || !dt) return; if (of !== W) { of = W; packs = []; sparks = []; wait = 2; } if ((f.below || 0) > .2) { packs = []; return; }
        if (f.phase === 'cruise' && !packs.some(p => !p.end && p.s0 > way.at - 40) && share(W, ...onWay(way.at + 450)) > .98) { if ((wait -= dt) < 0) wait = call() ? 3 + rand() * 6 : .7; }
        for (const p of packs) { p.t += dt; const k = light * smooth(0, 1.6, p.t); for (const q of p.list) { q.bones ||= { m: 'fallen' + p.kind, x: q.x, z: q.z, y: q.y0 - (p.whale ? .1 : .12) * q.size, s: q.size, yaw: q.yaw, ink: BONE, step: 0, far: true }; q.bones.bright = k; extra.push(q.bones); if (!q.done) (p.whale ? swim : run)(p, q, dt, k); } }
        packs = packs.filter(p => p.list.some(q => !q.done) || p.s0 > way.at - 80);
        for (const b of sparks) { b.t += dt; const e = 1 - b.t / b.life; for (let i = 0; i < 3; i++) { b.a[i] += b.v[i] * dt; b.b[i] += b.v[i] * dt; } loose.line(b.a, b.b, LIGHT, light * e); } sparks = sparks.filter(b => b.t < b.life); if (sparks.length > 700) sparks.splice(0, sparks.length - 700);
    });
    const clear = stage.clear; stage.clear = q => clear(q) || packs.some(p => p.list.some(m => Math.hypot(q.x - m.bones?.x, q.z - m.bones?.z) < m.size * (p.whale ? 4 : 2) + (q.big || 0)));
    window.SPIRITS = { call: k => { packs = []; return call(k); }, get all() { return packs; }, SORTS };
})();
