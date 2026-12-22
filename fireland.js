'use strict';
// The fire lands' dark works placed: the black tower as the land's monument, fortress gates walled off across the ash, war camps round their fires,
// and along the way watchtowers on the crags, rows of war banners and siege towers behind their stakes.
(() => {
    const put = (L, m, a, d, s, yaw, ink) => ({ m, x: L.x + Math.cos(a) * d, z: L.z + Math.sin(a) * d, y: L.y - .25, yaw, s, ink });
    const DARK = [.2, .5, 1], HIDE = [1, .5, .1], BANNER = [1, .08, .1], live = q => { if (q) q.step = -(rand() + .01); return q; };
    TITANS.volcanic = ['darkTower', 4.2, 80, 112];
    Object.assign(LANDMARK, { fortressGate: [1, 104, 124, 'w'], warCamp: [1, 70, 92, 'o'] });
    Object.assign(VILLAGES, {
        // a walled square: the gate in front between two lengths of wall, three lengths along each other side, a stout tower at each corner, the keep in the middle and banners before its door
        fortressGate: (L, r) => { const a = L.yaw, c = Math.cos(a), q = Math.sin(a), S = 59, at = (m, x, z, turn, ink = DARK, s = 1) => ({ m, x: L.x + x * c - z * q, z: L.z + x * q + z * c, y: L.y - .25, yaw: a + turn, s, ink }), Q = Math.PI / 2, out = [live(at('fortGate', 0, -S, 0)), live(at('fortKeep', 0, 12, 0))];
            for (const x of [-39, 39]) out.push(at('fortWall', x, -S, 0)); for (const d of [-39.3, 0, 39.3]) out.push(at('fortWall', d, S, 2 * Q), at('fortWall', S, d, Q), at('fortWall', -S, d, -Q)); for (const x of [-S, S]) for (const z of [-S, S]) out.push(live(at('fortTower', x, z, 0))); for (const x of [-14, 14]) out.push(live(at('warBanner', x, -26, 0, BANNER, 1.5))); return out; },
        // tents in a ring round the fire, banners between them, a siege tower and a ring of stakes facing out
        warCamp: (L, r) => { const out = [live(put(L, 'bonfire', 0, 0, 2.4, 0, HIDE)), live(put(L, 'bonfire', L.yaw + 2, 40, 1.6, 0, HIDE)), put(L, 'siegeTower', L.yaw + Math.PI * .8, 44, 1.5, L.yaw, HIDE)];
            for (let i = 0; i < 6; i++) { const a = L.yaw + (i + .5) / 6 * Math.PI * 2; out.push(put(L, 'hideTent', a, 20 + r() * 4, 1.5 + r() * .35, a + Math.PI / 2, HIDE)); out.push(live(put(L, 'warBanner', a + Math.PI / 6, 29, 1.5, a, BANNER))); }
            for (let i = 0; i < 10; i++) { const a = L.yaw + i / 10 * Math.PI * 2; out.push(put(L, 'stakes', a, 60, 1.5, a + Math.PI / 2, HIDE)); } return out; }
    });
    const sight = (o, make) => Object.assign({ sight: 600, slope: .6, again: 90 }, o, { make(p) { p.items = about(p, make(p)); p.items.forEach(live); } });
    QUIET.watchTower = sight({ off: [30, 60], r: 6, tall: 30 }, p => [['watchTower', 0, 0, 1.2 + rand() * .3, rand() * 6, DARK]]);
    QUIET.banners = sight({ off: [22, 44], r: 14, tall: 12, sight: 420 }, p => Array.from({ length: 3 + Math.floor(rand() * 3) }, (_, i) => ['warBanner', (i - 2) * 6, (rand() - .5) * 3, 1.1, p.h + Math.PI / 2, BANNER]));
    QUIET.siege = sight({ off: [30, 56], r: 12, tall: 26 }, p => [['siegeTower', 0, 0, 1.2, p.h + Math.PI / 2 + (rand() - .5), HIDE], ['stakes', 0, -12, 1.2, p.h + Math.PI / 2, HIDE], ['bonfire', 9, 4, 1.2, 0, HIDE]]);
})();

// Eruptions: every so often a volcano in view blows. A lava fountain plays over the crater, a dark ash column boils up and leans off on the wind,
// and lava bombs arc out of it, trailing fire, splashing where they land. Then it dies down until the next time.
(() => {
    const ASH = [.62, .52, .5], HOT = [1, .5, .08], GOLD = [1, .9, .3], G = 22;
    const ash = (x, y, z, t, k, n, rise, size) => { for (let j = 0; j < n; j++) { const a = (t * .07 + j / n) % 1, cy = y + a * rise, cx = x + a * a * rise * .45, cz = z + a * a * rise * .12, r = (6 + Math.sqrt(a) * size) * (.75 + .5 * ((j * .618) % 1)), f = k * (1 - a) * smooth(0, .08, a), jx = Math.sin(j * 2.3) * r * .45, jz = Math.cos(j * 1.7) * r * .35; if (f < .02) continue;
        for (let o = 0; o < 2; o++) for (let i = 0; i < 9; i++) { const P = i => { const b = i / 9 * TAU + j * 1.3; return o ? [cx + jx + Math.cos(b) * r, cy + Math.sin(b) * r * .7, cz + jz] : [cx + jx + Math.cos(b) * r, cy + Math.sin(b * 2) * r * .15, cz + jz + Math.sin(b) * r]; }; loose.line(P(i), P(i + 1), a < .18 ? HOT : ASH, f, 1.2); } } };
    FRAME.push((dt, light) => { const f = flight, W = f.world; if ((f.below || 0) > .5) return;
        for (const L of W.landmarks.values()) { if (!L || L.kind !== 'volcano' || !L.items) continue; const v = L.items.find(q => q.m === 'volcano'); if (!v) continue; const d = Math.hypot(L.x - f.x, L.z - f.z), RV = REACH.v, seen = 1 - smooth(460 * RV, 590 * RV, d); if (d > 590 * RV) { if (L.boom && L.boom.t0 < 0) L.boom.next = Math.max(L.boom.next, f.time + 3); continue; }
            const E = L.boom || (L.boom = { next: f.time + 4 + rand() * 12, t0: -1 }); if (E.t0 < 0 && f.time > E.next) { E.t0 = f.time; E.bombs = Array.from({ length: 28 }, (_, i) => { const a = rand() * TAU, h = 10 + rand() * 28; return { at: .8 + i * .42 + rand() * .3, vx: Math.cos(a) * h, vz: Math.sin(a) * h, vy: 48 + rand() * 30 }; }); }
            if (E.t0 < 0) continue; const age = f.time - E.t0, LEN = 15; if (age > LEN + 5) { E.t0 = -1; E.next = f.time + 35 + rand() * 50; continue; }
            const s = v.s || 1, cx = v.x, cz = v.z, cy = v.y + 78 * s, k = light * seen * smooth(0, 1.5, age) * (1 - smooth(LEN - 4, LEN, age)), far = Math.min(1, 900 / Math.max(d, 1)) * .5 + .5;
            if (k > .01) { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + f.time * .4, h = (10 + 14 * Math.abs(Math.sin(f.time * 3.1 + i * 2.3))) * s, w = 6 * s; loose.line([cx + Math.cos(a) * w, cy, cz + Math.sin(a) * w], [cx + Math.cos(a) * w * .4, cy + h, cz + Math.sin(a) * w * .4], i % 3 ? HOT : GOLD, k, 1.6); }
                for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, b = (i + 1) / 18 * TAU, r = 14 * s; loose.line([cx + Math.cos(a) * r, cy - 1, cz + Math.sin(a) * r], [cx + Math.cos(b) * r, cy - 1, cz + Math.sin(b) * r], HOT, k * (.6 + .4 * Math.sin(f.time * 5 + i)), 1.4); }
                ash(cx, cy + 4, cz, f.time, k * far, 12, 230 * s, 95 * s); ash(cx, cy + 4, cz, f.time + 7, k * far * .7, 8, 160 * s, 60 * s); }
            for (const B of E.bombs) { const t = age - B.at; if (t < 0) continue; const pos = u => [cx + B.vx * u * s, cy + (B.vy * u - G * u * u) * s, cz + B.vz * u * s], P = pos(t), g = W.surface(P[0], P[2]);
                if (P[1] > g) { for (let j = 0; j < 6; j++) { const u0 = Math.max(0, t - (j + 1) * .06), u1 = Math.max(0, t - j * .06); loose.line(pos(u0), pos(u1), j ? HOT : GOLD, light * seen * (1 - j / 6), 3); } }
                else { if (B.hit == null) B.hit = t; const sp = t - B.hit; if (sp < 1.4) { const Q = pos(B.hit); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, R = 1 + sp * 6 * s, h = (5 * sp - 4 * sp * sp) * s; loose.line([Q[0], Q[1] + .3, Q[2]], [Q[0] + Math.cos(a) * R, Q[1] + Math.max(.3, h), Q[2] + Math.sin(a) * R], HOT, light * seen * (1 - sp / 1.4), 1.3); } } } } } });
})();
