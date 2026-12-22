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
    const passed = (g, u, t) => { const was = g.wasStep ?? u; return u >= was ? was < t && u >= t : was < t || u >= t; };

    // ---------- The great lizard ----------
    Object.assign(GIANTS.megaLizard, { size: 9.8, slant: .5, off: [126, 160], ink: [.12, 1, .28], deed: { m: 'megaLizardDeed', lasts: 7.4, at: () => 265 + flight.speed * 5.4 } });
    const LZ = BUILD.lizard;
    // His head and his plates, for a body standing at it. look: how far round and up his head is, and how wide his jaws.
    GIANTS.megaLizard.parts = (it, { yaw = 0, tip = 0, jaw = .1, glow = 0 } = {}) => { const deed = it.m.endsWith('Deed'), n = LZ.neck(it.step, deed), [x, y, z] = onModel(it, n[0], n[1] + .25, n[2] - .3);
        return [{ m: 'megaLizardHead', x, y, z, s: it.s, yaw: it.yaw + yaw, tip, step: clamp(jaw, 0, .999), ink: it.ink, bright: it.bright }, { m: deed ? 'megaLizardDeedPlates' : 'megaLizardPlates', x: it.x, y: it.y, z: it.z, s: it.s, yaw: it.yaw, step: it.step, ink: glow > .5 ? [.4, .95, 1] : BLUE, bright: it.bright * (1 + glow * .4) }]; };
    GIANTS.megaLizard.act = (g, it, gap, dt, all) => {
        const f = flight, W = f.world, k = Math.min(1, it.bright), deed = it.m.endsWith('Deed'), t = deed ? it.step : 0, u = it.step, G = GIANTS.megaLizard, n = LZ.neck(u, deed), H = onModel(it, n[0], n[1], n[2]); if (k < .03) return; g.rings ||= [];
        if (!deed) { for (const [at, s] of [[0, -1], [.5, 1]]) if (passed(g, u, at)) stamp(g, it, s * 1.95, -1.2, gap, INK[W.planet.land] || WHITE, 7); g.wasStep = u; } else g.wasStep = 0;
        // Where the breath strikes: across our way, a good way ahead of us, from his side to the other.
        const back = hump(t, .02, .22, .33, .39), fire = hump(t, .42, .45, .83, .87), sd = Math.sign(g.off) || 1, along = clamp((t - .43) / .42, 0, 1); let aim = null;
        if (deed && t > .34) { const [px, pz, h] = onWay(way.at + Math.min(gap - 60, 175)), [ax, az] = ahead(h), o = sd * mix(70, -75, along), x = px - az * o, z = pz + ax * o; aim = [x, W.surface(x, z), z]; }
        const [ty, tp] = toward(H, aim || [f.x, f.y, f.z], it.yaw), watch = smooth(620, 420, gap) * smooth(-60, 0, gap), roar = !deed && gap < 640 ? hump(g.t % 11, 1, 1.5, 2.6, 3.2) : 0;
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
})();
