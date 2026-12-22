'use strict';
// The stampede. First the stones begin to dance and the ground to shake; then they come up from behind on either side of us and go by, oxen and horses and great elk and mammoths, all bones and all flat out,
// a few of them clean over our heads; and last of all what they are running from, with one small ox only just ahead of it, who tucks in beside us until it has gone.
// Everything goes by how far we have come through it, so that however fast we fly they overtake us in the same places.
(() => {
    const { share, BONE, FIRE, flame } = GRAVES, { place, add } = GRAND, LAND = GRAND.lands.find(L => L.share === share), SAND = [1, .42, .04], LEN = 640, FROM = 118, TO = 410;
    // Each lane: how far to the side, how much faster than us, and who runs in it: [who, how big, how many strides a second, how far behind the last].
    const OX = ['Ox', 2.9, 2.1, 50], HORSE = ['Horse', 2.7, 2.2, 48], CAT = ['Cat', 3, 2.3, 46], STAG = ['Stag', 2.7, 2, 62], TUSK = ['Mammoth', 3.9, 1.45, 74];
    const LANES = [[13, 1.62, [CAT, HORSE, OX, OX, HORSE, OX, OX, HORSE]], [22, 1.7, [HORSE, CAT, HORSE, OX, HORSE, HORSE, OX, HORSE]], [32.5, 1.58, [OX, OX, HORSE, OX, OX, TUSK, OX]], [48, 1.55, [STAG, TUSK, STAG, STAG, TUSK, STAG]]];
    const level = (W, O) => { const h = [60, 160, 260, 360, 460, 560].map(d => { const [x, , z] = place(O, d, 0); return W.height(x, z); }).sort((a, b) => a - b); return h[3]; };
    const grit = (g, x, y, z, n, v) => { const [ax, az] = ahead(flight.heading); for (let i = 0; i < n; i++) g.spray.push([x + (rand() - .5) * 3, y + .3, z + (rand() - .5) * 3, ax * v * .35 + (rand() - .5) * v, v * (.35 + rand() * .7), az * v * .35 + (rand() - .5) * v, 0, .6 + rand() * .7]); };
    const tick = (g, dt, k, gap) => {
        const f = flight, W = f.world, D = -gap(0), was = g.last ?? D, on = smooth(15, 150, D) * smooth(TO + 190, TO + 40, D), pace = Math.sqrt(clamp(f.speed / 34, .5, 2)); g.last = D;
        for (const q of g.herd) {
            let rel = (D - q.c) * (q.v - 1), off = q.off, up = 0;
            if (q.leap) { const j = clamp((rel + 34) / 74, 0, 1), e = smooth(.12, .82, j); off = mix(off, -off, e); up = 27 * Math.sin(Math.PI * j) ** .85; }
            if (q.calf) { const near = smooth(q.c - 40, q.c + 30, D) * smooth(TO + 215, TO + 150, D); rel = mix(rel, 27 + 3 * Math.sin(g.t * 1.3), near); off = q.off + 2.4 * Math.sin(g.t * 2.1) * (1 - near * .7); }
            if (q.rex) off = mix(off, -off * .8, smooth(42, 150, rel)) - q.off * 1.1 * smooth(170, 330, rel) + 3 * Math.sin(g.t * .7);
            const s = way.at + rel, x0 = q.x, z0 = q.z, [px, pz, h] = onWay(s), [ax, az] = ahead(h); q.x = px - az * off; q.z = pz + ax * off; const y = W.height(q.x, q.z) - .1; q.floor = q.floor === undefined || rel < -30 ? y : q.floor + (y - q.floor) * Math.min(1, dt * 14); q.y = q.floor + up; if (q.leap && Math.abs(off) < 13 && rel > -26 && rel < 26) q.y = Math.max(q.y, f.y + 7.5);
            const vx = q.x - x0, vz = q.z - z0, side = clamp(((off - (q.o1 ?? off)) / Math.max(dt, .001)) / Math.max(20, f.speed * q.v), -.5, .5); q.o1 = off; q.yaw = h + side; const lift = (q.y - (q.y1 ?? q.y)) / Math.max(dt, .001); q.y1 = q.y; q.tip = (q.tip || 0) + (clamp(lift / (f.speed * q.v), -.45, .45) - (q.tip || 0)) * Math.min(1, dt * 9);
            q.step = (q.step + dt * q.rate * pace) % 1; q.gone = (rel < -40 ? 0 : 1) * (q.rex ? smooth(520, 380, rel) : smooth(300, 170, rel)); if (!(q.gone > .02)) continue;
            // Sand off their feet; further off it is most of what there is to see of them.
            if (up < 1 && rel < 330 && rand() < dt * 7) { const far = smooth(60, 200, rel); grit(g, q.x - ax * q.s, q.y, q.z - az * q.s, 3 + Math.round(far * 2), 8 + q.s * 1.8 + far * 9); }
        }
        // Every stride of the big one shakes us; the rest of them only make us tremble.
        const r = g.rex, near = Math.abs((D - r.c) * (r.v - 1)), beat = Math.floor(r.step * 2); if (beat !== g.beat && near < 170 && r.gone > 0) { grit(g, r.x, r.y, r.z, 12, 15); f.roll += (g.beat ? 1 : -1) * .018 * smooth(170, 30, near); } g.beat = beat;
        const R = MODELS.runRex.p, F = R[Math.floor(r.step * (R.length - 1))]; for (const E of BEASTLY.rexEyes) flame(onModel(r, ...[0, 1, 2].map(j => E.reduce((a, i) => a + F[i * 3 + j], 0) / E.length)), 1.6, k * smooth(240, 160, near), E[0], FIRE, 4); f.roll += (rand() - .5) * .012 * on; f.look += (rand() - .5) * .006 * on;
        // The stones that dance on the ground before anything is to be seen.
        for (const p of g.stones) { const d = p[0] - way.at + g.O.s, a = on * smooth(110, 50, d) * smooth(-5, 8, d); if (a <= .01) continue; const u = (g.t * p[3] + p[2]) % 1, y = p[5] + 4 * u * (1 - u) * p[4] * a * 2.4 + .15, t = p[2] * 9 + Math.floor(g.t * p[3] + p[2]) * 2 + u * 5 * a, R = .34 + p[4] * .16, P = [0, 1, 2].map(i => { const b = t + i * TAU / 3; return [p[6] + Math.cos(b) * R, y + Math.sin(b * 1.7) * R * .7 + R * .6, p[7] + Math.sin(b) * R]; }), top = [p[6], y + R * 1.7, p[7]]; for (let i = 0; i < 3; i++) { loose.line(P[i], P[(i + 1) % 3], SAND, k); loose.line(P[i], top, SAND, k); } }
        for (const b of g.spray) { b[6] += dt; b[4] -= 30 * dt; b[0] += b[3] * dt; b[1] += b[4] * dt; b[2] += b[5] * dt; loose.line([b[0] - b[3] * .09, b[1] - b[4] * .09, b[2] - b[5] * .09], [b[0], b[1], b[2]], SAND, k * (1 - (b[6] / b[7]) ** 2)); } g.spray = g.spray.filter(b => b[6] < b[7]); if (g.spray.length > 1100) g.spray.splice(0, g.spray.length - 1100);
        const seen = (D - r.c) * (r.v - 1); return .2 * smooth(-24, 12, seen) * smooth(120, 60, seen);
    };
    add('stampede', { land: LAND, len: LEN, after: 560, site: [900, 95], tail: 14, mid: 330, reach: 500, over: [0, 800, 66, 26], berth: [74, -60, 760], span: [-20, LEN + 40], filler: 'archRib', tick, base: level,
        plots: g => [-60, 50, 160, 270, 380, 490, 600, 710, 820].map(d => { const [x, , z] = place(g.O, d, 0); return [x, z, 118]; }),
        lie(g, d, o, h) { const k = smooth(80, 0, Math.hypot(Math.max(0, Math.abs(o) - 72), Math.max(0, -60 - d, d - 790))); return k <= 0 ? h : mix(h, g.Y + clamp(h - g.Y, -16, 16) * .3, k); },
        clear: (d, o, b) => d > -40 - b && d < 860 + b && Math.abs(o) < 64 + b,
        lay(g, put) {
            g.herd = []; const one = ([kind, size, rate], c, off, v, o) => { const q = Object.assign(put('run' + kind, 0, off, -60, 0, size * (.92 + rand() * .16), BONE), { c, off, v, rate: rate * (.94 + rand() * .12), step: rand(), gone: 0 }, o); g.herd.push(q); return q; };
            for (const side of [-1, 1]) LANES.forEach(([off, v, who], n) => { let c = FROM + n * 9 + rand() * 22 + (side > 0 ? 14 : 0); const list = side > 0 ? who : [...who.slice(2), ...who.slice(0, 2)]; for (const K of list) { if (c > TO - 30) break; one(K, c, side * (off + (rand() - .5) * 2), v, {}); c += K[3] * (1 + rand() * .18); } });
            // Those that go over us: they come up close behind, and land in front on the other side.
            const s = rand() < .5 ? -1 : 1; one(STAG, 196, s * 9, 1.8, { leap: true }); one(CAT, 268, -s * 8, 1.85, { leap: true }); one(HORSE, 338, s * 8, 1.8, { leap: true });
            g.rex = one(['Rex', 4.7, 1.55], TO + 40, s * 29, 1.6, { rex: true }); one(['Ox', 1.5, 2.9], TO + 10, s * 10.5, 1.7, { calf: true });
            g.stones = Array.from({ length: 46 }, () => { const d = 10 + rand() * 250, o = (rand() < .5 ? -1 : 1) * (3 + rand() * 26), [x, , z] = place(g.O, d, o); return [d, o, rand(), 1.6 + rand() * 1.3, .5 + rand() * 1.4, 0, x, z]; });
        } });
    // The ground under the stones is only settled once the thing has been laid.
    FRAME.push(() => { for (const g of GRAND.all) if (g.kind === 'stampede' && !g.set && g.t > .1) { g.set = true; for (const p of g.stones) p[5] = flight.world.height(p[6], p[7]); } });
})();
