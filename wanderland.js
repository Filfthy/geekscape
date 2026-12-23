'use strict';
// What the great wanderers do as they go by. Each has a deed it is known for, done once or twice while we are near enough to see it all: the lizard breathes.
(() => {
    const TAU = Math.PI * 2, S = Math.sin, C = Math.cos, WHITE = [1, 1, 1], BLUE = [.12, .75, 1], DEEP = [.1, .35, 1], hump = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
    // Where p is, seen from a head at H facing yaw: how far round and how far up.
    const toward = (H, p, yaw) => { const dx = p[0] - H[0], dy = p[1] - H[1], dz = p[2] - H[2]; return [wrap(Math.atan2(dx, -dz) - yaw), Math.atan2(dy, Math.hypot(dx, dz))]; };
    const ease = (g, k, to, by) => g[k] = (g[k] ?? to) + (to - (g[k] ?? to)) * Math.min(1, by);
    // Things thrown up off the ground, and rings running out over it.
    const throwUp = (g, x, z, n, wide, v, up, ink) => { const y = flight.world.surface(x, z); for (let i = 0; i < n; i++) { const a = rand() * TAU, r = wide * (.4 + rand() * .6), s = v * (.3 + rand() * .7); (g.spray ||= []).push([x + C(a) * r, y + .3, z + S(a) * r, C(a) * s, up * (.3 + rand() * .7), S(a) * s, 0, .7 + rand() * .9, ink]); } };
    const fall = (g, dt, k) => {
        g.spray = (g.spray || []).filter(b => { b[6] += dt; b[4] -= 26 * dt; b[0] += b[3] * dt; b[1] += b[4] * dt; b[2] += b[5] * dt; loose.line([b[0] - b[3] * .07, b[1] - b[4] * .07, b[2] - b[5] * .07], [b[0], b[1], b[2]], b[8], k * (1 - b[6] / b[7])); return b[6] < b[7]; });
        g.rings = (g.rings || []).filter(r => { r.t += dt; const e = 1 - r.t / r.lasts, R = r.from + r.t * r.v; let last = null; for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU, x = r.x + C(a) * R, z = r.z + S(a) * R, q = [x, flight.world.surface(x, z) + .5, z]; if (last) loose.line(last, q, r.ink, k * e); last = q; } return e > .05; }); };
    // A foot coming down: dust, a ring running out, and if it is near we feel it.
    const stamp = (g, it, x, z, gap, ink, big) => { const p = onModel(it, x, 0, z); throwUp(g, p[0], p[2], 26, big, big * 2, big * 2.2, ink); g.rings.push({ x: p[0], z: p[2], t: 0, from: big * .6, v: 30, lasts: 1.1, ink }); if (Math.abs(gap) < 230 && flight.time - (flight.jolt ?? -9) > .5) flight.jolt = flight.time; };
    // We look up a little as we come close under one of them.
    const lookUp = (gap, k) => { flight.lookAt = Math.max(flight.lookAt || 0, k * smooth(430, 250, gap) * smooth(20, 110, gap)); };
    const passed = (g, u, t) => { const was = g.wasStep ?? u; return u >= was ? was < t && u >= t : was < t || u >= t; };

    Object.assign(COAT, BUILD.coats);
    // ---------- The great lizard ----------
    Object.assign(GIANTS.megaLizard, { size: 9.8, slant: .5, off: [126, 160], ink: [.12, 1, .28], deed: { m: 'megaLizardDeed', lasts: 7.4, at: () => 265 + flight.speed * 5.4 } });
    const LZ = BUILD.lizard;
    // His head and his plates, for a body standing at it. look: how far round and up his head is, and how wide his jaws.
    GIANTS.megaLizard.parts = (it, { yaw = 0, tip = 0, jaw = .1, glow = 0 } = {}) => { const deed = it.m.endsWith('Deed'), n = LZ.neck(it.step, deed), [x, y, z] = onModel(it, n[0], n[1] + .25, n[2] - .3);
        return [{ m: 'megaLizardHead', x, y, z, s: it.s, yaw: it.yaw + yaw, tip, step: clamp(jaw, 0, .999), ink: it.ink, bright: it.bright }, { m: deed ? 'megaLizardDeedPlates' : 'megaLizardPlates', x: it.x, y: it.y, z: it.z, s: it.s, yaw: it.yaw, step: it.step, ink: glow > .5 ? [.4, .95, 1] : BLUE, bright: it.bright * (1 + glow * .4) }]; };
    GIANTS.megaLizard.act = (g, it, gap, dt, all) => {
        const f = flight, W = f.world, k = Math.min(1, it.bright), deed = it.m.endsWith('Deed'), t = deed ? it.step : 0, u = it.step, G = GIANTS.megaLizard, n = LZ.neck(u, deed), H = onModel(it, n[0], n[1], n[2]); if (k < .03) return; g.rings ||= []; lookUp(gap, .11);
        if (!deed) { for (const [at, s] of [[0, -1], [.5, 1]]) if (passed(g, u, at)) stamp(g, it, s * 1.95, -1.2, gap, INK[W.planet.land] || WHITE, 7); g.wasStep = u; } else g.wasStep = 0;
        // Where the breath strikes: across our way, a good way ahead of us, from his side to the other.
        const back = hump(t, .02, .22, .33, .39), fire = hump(t, .42, .45, .83, .87), sd = Math.sign(g.off) || 1, along = clamp((t - .43) / .42, 0, 1); let aim = null;
        if (deed && t > .34 && g.foe) aim = g.foe(along); else if (deed && t > .34) { const [px, pz, h] = onWay(way.at + Math.min(gap - 60, 175)), [ax, az] = ahead(h), o = sd * mix(70, -75, along), x = px - az * o, z = pz + ax * o; aim = [x, W.surface(x, z), z]; }
        const [ty, tp] = toward(H, aim || (g.foe ? g.foe(0) : [f.x, f.y, f.z]), it.yaw), watch = g.foe ? 1 : smooth(620, 420, gap) * smooth(-60, 0, gap), roar = !deed && gap < 640 ? hump(g.t % 11, 1, 1.5, 2.6, 3.2) : 0;
        const yaw = ease(g, 'hy', clamp(ty, -1, 1) * (aim ? 1 : watch * .8), dt * (aim ? 6 : 1.6)), tip = ease(g, 'hp', aim ? clamp(tp, -.9, .3) : back * .75 + roar * .35 + clamp(tp, -.35, .1) * watch, dt * (aim ? 6 : 2.4)), jaw = ease(g, 'hj', aim ? .55 + .4 * fire : .06 + roar * .85 + .12 * Math.max(0, S(g.t * 1.3)), dt * 7);
        const glow = hump(t, .06, .34, .84, .95), parts = G.parts(it, { yaw, tip, jaw, glow }); all.push(...parts);
        // The plates lighting one after another, from the tail up.
        if (glow > .01) { const P = LZ.rows(u, true), n = LZ.K; for (let i = 0; i < LZ.N; i++) { const lit = smooth(0, .08, t - .05 - (LZ.N - 1 - i) / LZ.N * .26) * (1 - smooth(.84, .95, t)) * (.75 + .25 * S(g.t * 31 + i * 2)); if (lit < .03) continue; let last = null; for (let j = 0; j <= n; j++) { const a = (i * n + j % n) * 3, q = onModel(it, P[a], P[a + 1], P[a + 2]); if (last) loose.line(last, q, WHITE, lit * k, 1.2); last = q; } } }
        // The breath: a rope of light twisting out of his jaws, and the ground bursting where it goes.
        if (aim && fire > .02) {
            const h = parts[0], M = onModel({ ...h, tip: 0 }, 0, -.35 * C(tip) + 1.9 * S(tip), -2 * C(tip)), D = [aim[0] - M[0], aim[1] - M[1], aim[2] - M[2]], L = Math.hypot(...D), T = D.map(v => v / L), X = [-T[2], 0, T[0]].map(v => v / (Math.hypot(T[0], T[2]) || 1)), Y = [T[1] * X[2] - T[2] * X[1], T[2] * X[0] - T[0] * X[2], T[0] * X[1] - T[1] * X[0]], at = (d, a, r) => [0, 1, 2].map(i => M[i] + T[i] * d + (X[i] * C(a) + Y[i] * S(a)) * r), reach = L * smooth(.42, .46, t), wide = d => 1.5 + d * .012 + .5 * S(d * .09 - g.t * 40);
            for (let i = 0; i < 3; i++) loose.line(at(0, i / 3 * TAU, .5), at(reach, i / 3 * TAU + g.t * 5, .9), WHITE, k * fire, 1.7);
            for (let i = 0; i < 4; i++) { let last = null; for (let j = 0; j <= 26; j++) { const d = reach * j / 26, q = at(d, i / 4 * TAU + d * .05 - g.t * 16, wide(d)); if (last) loose.line(last, q, i % 2 ? BLUE : [.5, .95, 1], k * fire, 1.4); last = q; } }
            for (let d = (g.t * 210) % 34; d < reach; d += 34) { let last = null; for (let i = 0; i <= 8; i++) { const q = at(d, i / 8 * TAU, wide(d) * 1.7); if (last) loose.line(last, q, BLUE, k * fire * .8); last = q; } }
            if (reach >= L * .98) { throwUp(g, aim[0], aim[2], 9, 3, 26, 44, rand() < .5 ? WHITE : BLUE); throwUp(g, aim[0], aim[2], 4, 4, 20, 34, INK[W.planet.land] || WHITE); g.burns ||= []; const B = g.burns[g.burns.length - 1]; if (!B || Math.hypot(B.x - aim[0], B.z - aim[2]) > 4.5) { g.burns.push({ x: aim[0], z: aim[2], t: 0, q: rand() * 9 }); if (g.burns.length % 4 === 1) g.rings.push({ x: aim[0], z: aim[2], t: 0, from: 3, v: 36, lasts: .9, ink: BLUE }); } }
        }
        for (const b of g.burns || []) { b.t += dt; const e = smooth(0, .3, b.t) * smooth(9, 6, b.t); if (e > .02) GRAVES.flame([b.x, W.surface(b.x, b.z), b.z], 4.2, k * e, b.q, b.q > 4 ? BLUE : [.45, .95, 1], 5); }
        if (g.did && g.t - g.did < 5) smoke(...onModel(parts[0], 0, 0, -2.6), 9, k * .7, { rate: 1.4 });
        fall(g, dt, k);
    };

    // ---------- The great ape ----------
    const AP = BUILD.ape;
    Object.assign(GIANTS.bigApe, { size: 14, slant: .42, off: [112, 145], ink: [1, .42, .06], deed: { m: 'bigApeDeed', lasts: 9, at: () => 255 + flight.speed * 6.7 } });
    GIANTS.bigApe.parts = (it, { yaw = 0, tip = 0, jaw = .02 } = {}) => { const deed = it.m.endsWith('Deed'), [x, y, z] = onModel(it, ...AP.neck(deed ? 0 : it.step, deed ? it.step : undefined)); return [{ m: 'bigApeHead', x, y, z, s: it.s, yaw: it.yaw + yaw, tip, step: clamp(jaw, 0, .999), ink: it.ink, bright: it.bright }]; };
    const GOLD = [1, .85, .12], PAINT = [[1, .16, .12], [.15, .9, 1], [1, 1, 1]];
    // A plane going down, trailing smoke and fire, and the burst where it lands.
    const downed = (g, b, dt, k, all) => { const W = flight.world; if (b.hit === undefined) { b.t += dt; b.vy -= 30 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.trail.push([b.x, b.y, b.z]); if (b.trail.length > 40) b.trail.shift(); all.push({ ...b.it, x: b.x, y: b.y, z: b.z, yaw: b.yaw + b.t * 4.4, tip: -.5 + S(b.t * 5) * .7, bright: k });
            for (let i = b.trail.length - 1; i > 1; i -= 2) { const w = (b.trail.length - i) / 40, p = b.trail[i], q = b.trail[i - 2], j = n => S(i * 7.3 + n) * (1 + w * 5); for (const n of [0, 2.1, 4.2]) loose.line([p[0] + j(n), p[1] + j(n + 1), p[2] + j(n + 2)], [q[0] + j(n), q[1] + j(n + 1) + 1.4, q[2] + j(n + 2)], w < .2 ? GOLD : w < .45 ? [1, .35, .05] : [.55, .55, .6], k * (1 - w)); }
            if (b.y < W.surface(b.x, b.z) + 1) { b.hit = 0; throwUp(g, b.x, b.z, 70, 4, 26, 46, GOLD); throwUp(g, b.x, b.z, 40, 5, 18, 34, [1, .3, .05]); g.rings.push({ x: b.x, z: b.z, t: 0, from: 4, v: 42, lasts: 1.2, ink: GOLD }); if (Math.hypot(b.x - flight.x, b.z - flight.z) < 260) flight.jolt = flight.time; } }
        else { b.hit += dt; const y = W.surface(b.x, b.z); GRAVES.flame([b.x, y, b.z], 6, k * smooth(9, 6, b.hit), b.x, [1, .45, .05], 6); smoke(b.x, y + 5, b.z, 20, k * .8 * smooth(9, 6, b.hit), { rate: .9, lean: .5 }); } };
    GIANTS.bigApe.act = (g, it, gap, dt, all) => {
        const f = flight, W = f.world, k = Math.min(1, it.bright), deed = it.m.endsWith('Deed'), t = deed ? it.step : 0, u = deed ? 0 : it.step, G = GIANTS.bigApe, Q = AP.stance(u, deed ? t : undefined), H = onModel(it, ...AP.neck(u, deed ? t : undefined)); if (k < .03) return; g.rings ||= []; const LANDINK = INK[W.planet.land] || WHITE; lookUp(gap, .13);
        if (!deed) { for (const [at, p] of [[0, [-1.55, -2.5]], [.5, [1.55, -2.5]], [.28, [-1.12, .8]], [.78, [1.12, .8]]]) if (passed(g, u, at)) stamp(g, it, ...p, gap, LANDINK, 6); g.wasStep = u; } else g.wasStep = 0;
        // His face: watching us; roaring with his head back; and snarling as he drums.
        const [ty, tp] = toward(H, g.foe ? g.foe(0) : [f.x, f.y, f.z], it.yaw), watch = g.foe ? 1 : smooth(640, 440, gap) * smooth(-50, 0, gap), growl = !deed && gap < 620 ? hump(g.t % 9, 2, 2.4, 3.4, 4) : 0;
        const yaw = ease(g, 'hy', clamp(ty, -1.1, 1.1) * watch * (1 - Q.roar * .5) + S(g.t * 23) * .05 * Q.roar, dt * 3), tip = ease(g, 'hp', Q.roar * .42 + growl * .16 + clamp(tp, -.3, .1) * watch * (1 - Q.roar), dt * 5), jaw = ease(g, 'hj', Math.max(Q.roar, Q.drum * .38, growl * .6), dt * 9); all.push(...G.parts(it, { yaw, tip, jaw }));
        // Every blow on his chest is a drum: rings of it go out over the land, and the birds go up.
        if (deed) { const was = g.wasT ?? 0; if (was < .13 && t >= .13) scare({ x: g.x, y: W.surface(g.x, g.z) + 14, z: g.z }); if (was < .95 && t >= .95) for (const s of [-1, 1]) { stamp(g, it, s * 1.55, -2.4, gap, LANDINK, 11); f.jolt = f.time; }
            if (Q.drum > .5) { const n = Math.floor(Q.beat - .5); if (g.drum !== undefined && n > g.drum) { const c = Q.at(.62, 0, -1.6); (g.booms ||= []).push({ t: 0, p: onModel(it, c[0] + (n % 2 ? -.55 : .55), c[1], c[2]) }); if (gap < 360 && gap > -40) f.jolt = f.time - .35; } g.drum = n; } } g.wasT = t;
        g.booms = (g.booms || []).filter(b => { b.t += dt; const e = 1 - b.t / .8, R = it.s * (.5 + b.t * 7), c = C(it.yaw), s = S(it.yaw); let last = null; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, x = C(a) * R, q = [b.p[0] + x * c + s * b.t * 60, b.p[1] + S(a) * R, b.p[2] + x * s - c * b.t * 60]; if (last && q[1] > W.surface(q[0], q[2])) loose.line(last, q, GOLD, k * e * .9, 1.2); last = q; } return e > .04; });
        // Three biplanes come to see him off, wheeling round his head and shooting; and one comes too close.
        const fl = g.planes ||= g.foe ? [] : PAINT.map((ink, i) => ({ a: i * 2.1 + rand(), r: 58 + i * 9, up: 4 + i * 9, v: .8 - i * .08, way: i === 1 ? -1 : 1, ink })), here = smooth(760, 640, gap), sd = Math.sign(g.off) || 1; g.lift = (g.lift ?? H[1]) + (H[1] - (g.lift ?? H[1])) * Math.min(1, dt * .8);
        fl.forEach((p, i) => { if (p.down) { downed(g, p.down, dt, k, all); return; } p.a += p.v * p.way * dt; const R = p.r + 12 * S(p.a * 2 + i), own = [g.x + C(p.a) * R, 0, g.z + S(p.a) * R]; own[1] = Math.max(g.lift + p.up + 7 * S(p.a * 1.7 + i * 2), W.top(own[0], own[2]) + 16); let q = own; const doomed = i === 0 && deed && t > .62 ? smooth(.62, .75, t) : 0, arm = [sd * -4.05, 7.9, .3];
            if (doomed) { const h = onModel(it, ...arm); q = own.map((v, j) => mix(v, h[j], doomed)); } const was = p.q || q, vx = (q[0] - was[0]) / dt, vz = (q[2] - was[2]) / dt; if (Math.hypot(vx, vz) > 3) p.yaw = (p.yaw ?? Math.atan2(vx, -vz)) + wrap(Math.atan2(vx, -vz) - (p.yaw ?? 0)) * Math.min(1, dt * 6); p.q = q; const one = { m: 'biplane', x: q[0], y: q[1], z: q[2], s: 2.5, yaw: p.yaw || 0, tip: clamp((q[1] - was[1]) / dt * .02, -.35, .35), step: (g.t * 5 + i * .3) % 1, ink: p.ink, bright: k * here }; all.push(one);
            if (doomed && t >= .75) { const T = 2.5, [px, pz, h] = onWay(way.at + clamp(gap - 40, 70, 210)), [ax, az] = ahead(h), x = px + az * sd * 44, z = pz - ax * sd * 44, y = W.surface(x, z); p.down = { x: q[0], y: q[1], z: q[2], vx: (x - q[0]) / T, vz: (z - q[2]) / T, vy: (y - q[1] + 15 * T * T) / T, t: 0, yaw: one.yaw, trail: [], it: one }; throwUp(g, q[0], q[2], 0, 1, 1, 1, GOLD); return; }
            // Tracer, in short bursts at his chest.
            if (here > .5 && S(g.t * 1.1 + i * 2.2) > .35) { const c = onModel(it, S(g.t * 9 + i) * .8, deed ? 5.6 : 4, -1); for (let j = 0; j < 3; j++) { const w = (g.t * 3.4 + j / 3 + i * .4) % 1, e = Math.min(1, w + .07); loose.line(q.map((v, n) => mix(v, c[n], w)), q.map((v, n) => mix(v, c[n], e)), GOLD, k * here, 1.3); } } });
        fall(g, dt, k);
    };

    // ---------- The sleeper, awake ----------
    const DR = BUILD.dreamer;
    Object.assign(GIANTS.cthulhu, { size: 9, slant: .42, off: [122, 155], ink: [0, 1, .7], speed: 10, deed: { m: 'cthulhuDeed', lasts: 9.5, at: () => 240 + flight.speed * 7 } });
    GIANTS.cthulhu.parts = (it, { yaw = 0, tip = 0 } = {}) => { const deed = it.m.endsWith('Deed'), [x, y, z] = onModel(it, ...DR.neck(deed ? 0 : it.step, deed ? it.step : undefined)); return [{ m: deed ? 'cthulhuHeadDeed' : 'cthulhuHead', x, y, z, s: it.s, yaw: it.yaw + yaw, tip, step: it.step, ink: it.ink, bright: it.bright }]; };
    const TEAL = [0, 1, .7], VIOLET = [.6, .25, 1], SUCKER = [1, .15, 1];
    // The arms he calls: pairs of them either side of our way, bursting up as he lifts his hands, and leaning over us as we go through. Each knows its place before it comes.
    const called = g => { const W = flight.world, sd = Math.sign(g.off) || 1, out = [], from = way.at + 190 + flight.speed * 1.2; for (let i = 0; i < 9; i++) { const s = from + i * 34 + rand() * 8, side = i % 2 ? sd : -sd, [x, z, h] = onWay(s), [ax, az] = ahead(h), size = 5.4 + rand() * 1.8, o = side * (26 + rand() * 9 + (i % 3 === 2 ? 14 : 0)), px = x - az * o, pz = z + ax * o; if (W.caved && W.caved(px, pz) > .02 || W.top(px, pz) - W.surface(px, pz) > 12) continue; out.push({ s, x: px, z: pz, size, yaw: Math.atan2(-(px - x), pz - z) + (rand() - .5) * .5, step: rand(), t: -i * .16, y: Math.min(W.surface(px, pz), W.height(px, pz) + 200), v: .16 + rand() * .06, sea: W.depth(px, pz) > .5 }); } return out; };
    const armsOf = (g, dt, k, all) => { const W = flight.world; g.arms = g.arms.filter(b => b.s > way.at - 60); for (const b of g.arms) { const was = b.t; b.t += dt; if (b.t < 0) { if (b.t > -.5 && rand() < dt * 30) throwUp(g, b.x, b.z, 3, 7, 5, 16, b.sea ? WHITE : INK[W.planet.land] || WHITE); continue; }
            if (was < 0) { throwUp(g, b.x, b.z, 44, 7, 15, 40, b.sea ? [.12, .5, 1] : INK[W.planet.land] || WHITE); g.rings.push({ x: b.x, z: b.z, t: 0, from: 7, v: 26, lasts: 1.1, ink: b.sea ? WHITE : TEAL }); if (b.s - way.at < 330) flight.jolt = flight.time; }
            const up = smooth(0, 1.1, b.t) * (1 + .1 * S(Math.min(b.t, 2) * 3) * smooth(2, 1, b.t)); b.step = (b.step + b.v * dt) % 1; all.push(b.it = { m: 'deepArm', x: b.x, y: b.y - 11.5 * b.size * (1 - up), z: b.z, s: b.size, yaw: b.yaw, step: b.step, ink: TEAL, bright: k }); } };
    GIANTS.cthulhu.act = (g, it, gap, dt, all) => {
        const f = flight, W = f.world, k = Math.min(1, it.bright), deed = it.m.endsWith('Deed'), t = deed ? it.step : 0, u = deed ? 0 : it.step, G = GIANTS.cthulhu, Q = DR.stance(u, deed ? t : undefined), H = onModel(it, ...DR.neck(u, deed ? t : undefined)); if (k < .03) return; g.rings ||= []; lookUp(gap, .13);
        if (!deed) { for (const [at, s] of [[0, -1], [.5, 1]]) if (passed(g, u, at)) { const p = onModel(it, s * 1.75, 0, -1.2), sea = W.depth(p[0], p[2]) > .5; stamp(g, it, s * 1.75, -1.2, gap, sea ? [.12, .5, 1] : INK[W.planet.land] || WHITE, 7); } g.wasStep = u; } else g.wasStep = 0;
        const [ty, tp] = toward(H, [f.x, f.y, f.z], it.yaw), watch = smooth(680, 460, gap) * smooth(-60, 0, gap), yaw = ease(g, 'hy', clamp(ty, -1, 1) * watch * (1 - Q.roar) + .12 * S(g.t * .8) * (1 - watch), dt * 1.8), tip = ease(g, 'hp', Q.roar * .34 + clamp(tp, -.4, .12) * watch * (1 - Q.roar), dt * 3); all.push(...G.parts(it, { yaw, tip }));
        if (deed) { const was = g.wasT ?? 0; if (was < .02 && t >= .02) scare({ x: g.x, y: W.surface(g.x, g.z) + 14, z: g.z }); if (!g.arms && t >= .15) g.arms = called(g); g.wasT = t; }
        if (g.arms) armsOf(g, dt, k, all);
        // His eyes: a cold light in them, and when he calls, lines of it running out to every arm he has raised.
        if (Q.call > .05 && g.arms) for (const s of [-1, 1]) { const h = onModel(it, ...Q.at(.86, s * 5, 6)), near = g.arms.filter(b => b.t > 0 && b.t < 1.6); for (const b of near) { const to = [b.x, b.y + 6 * b.size, b.z], n = 9; let last = h; for (let i = 1; i <= n; i++) { const q = h.map((v, j) => mix(v, to[j], i / n) + (i < n ? (rand() - .5) * 9 : 0)); loose.line(last, q, VIOLET, k * Q.call * (1 - b.t / 1.6), 1.2); last = q; } } }
        fall(g, dt, k);
    };
    GIANTS.cthulhu.wade = 34; GIANTS.megaLizard.wade = 36; GIANTS.megaLizard.dry = false;
    window.WANDER = { toward, ease, throwUp, fall, stamp, lookUp, passed, hump };
})();
