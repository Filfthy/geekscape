'use strict';
// What we catch sight of in the Backrooms: always round a corner, always just going. Each waits out of sight on the way ahead, is off the moment we see it, and is gone round the next bend.
(() => {
    const Q = 36, FL = ROOMS.FL, line = (a, b, ink, k, w) => { if (k > .02) loose.line(a, b, ink, k, w); }, W1 = [1, 1, 1], YELLOW = [1, .86, .06], turned = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    // m: the model; s: its size; v: how fast it goes (we do about 42); long: how far one turn of its legs takes it; first: how far beyond the bend it waits; last: how long it stays with us; gap: how far apart they are.
    const KINDS = {
        wire: { m: 'wireThing', s: 1, keep: 74, v: 92, long: 33, ink: [.85, .85, 1], in: ['lobby', 'park'] },
        lost: { m: 'hazmatRun', s: 5.6, v: 62, long: 21, ink: YELLOW, n: 3, gap: 13, off: 5, keep: 74, chaser: 'wire', in: ['lobby', 'pool', 'office', 'park'] },
        conga: { m: 'partyDance', s: 5.6, v: 47, long: 24, ink: YELLOW, n: 6, gap: 9.5, last: 9, in: ['fun', 'fun'] },
        chair: { m: 'deskChair', s: 1, v: 54, spin: 3.4, ink: [1, .15, .15], last: 5, in: ['office', 'office'] },
        trike: { m: 'trikeBoy', s: 5.4, v: 46, long: 12, ink: [1, .1, .1], last: 11, in: ['hotel', 'hotel'] },
        fin: { m: 'poolFin', s: 1.5, v: 50, weave: 8, ink: [.7, .85, 1], last: 7, in: ['pool', 'pool'] },
        car: { m: 'motor0', s: .85, v: 74, lamps: true, last: 4, ink: [1, .1, .15], in: ['park', 'park'] }
    };
    let H = null, rest = 3, back = null; window.haunt = () => H;
    const kindAt = s => { const [x, z] = onWay(s), L = ROOMS.level(flight.world, -z); return L && L.kind; };
    // The first spot round the next bend that cannot be seen from here.
    const hidden = () => { const h0 = onWay(way.at)[2]; for (let g = 70; g < 520; g += 8) if (turned(onWay(way.at + g)[2], h0) > 1.2) return way.at + g + 34; return null; };
    function begin(name) { const K = KINDS[name], s = hidden(); if (s === null || !K) return false; const [x, z] = onWay(s), W = flight.world, r = ROOMS.span(W, -z); if (!r || -z > r[1] - 200 || !ROOMS.inside(W, -z - 40)) return false;
        for (let g = -60; g < 760; g += 30) if (ROOMS.vastAt(W, -onWay(s + g)[1], 40)) return false;      // nobody runs across thin air
        const all = []; for (let i = 0; i < (K.n || 1); i++) all.push({ m: K.m, s: K.s, ink: K.ink, step: i * .37 % 1, lag: -i * (K.gap || 0), off: K.off ? (i % 2 ? -1 : 1) * K.off * (i ? 1 : .2) : 0, K }); if (K.chaser) { const C = KINDS[K.chaser]; all.push({ m: C.m, s: C.s, ink: C.ink, step: 0, lag: -(K.n * K.gap) - 26, off: 0, K: { ...C, v: K.v } }); } H = { name, K, s: s + (K.chaser ? 62 : K.n ? K.n * K.gap * .5 : 0), t: 0, go: 0, v: 0, all }; return true; }
    window.hauntNow = begin;
    FRAME.push((dt, light) => { const f = flight; if (!ROOMS.busy || !f.world.indoors) { H = null; return; }
        if (!H) { if ((rest -= dt) > 0) return; const L = kindAt(way.at + 160); if (!L) { rest = 1; return; } const can = Object.keys(KINDS).flatMap(k => KINDS[k].in.filter(q => q === L).map(() => k)).filter(k => k !== back); const k = can[Math.floor(rand() * can.length)] || KINDS[back] && back; if (k && KINDS[k].in.includes(L) && begin(k)) back = k; else rest = .8; return; }
        const { K } = H, [x, z, h] = onWay(H.s), dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, -dz), seen = turned(a, f.heading ?? onWay(way.at)[2]) < .62 && turned(onWay(way.at)[2], h) < .8 && d < 330, gap = H.s - way.at, rear = gap + Math.min(...H.all.map(q => q.lag)), keep = K.keep || 46; H.t += dt;      // rear: how far ahead of us the last of them is, and none may hang about in our face
        if (!H.go && (seen || rear < keep + 40)) H.go = .001; if (H.go) { H.go += dt; const last = K.last || 9, late = H.go > last ? 60 * smooth(0, 2, H.go - last) : 0, close = smooth(keep + 60, keep, rear) * 40; H.v += (K.v + Math.max(0, f.speed - 42) + late + close - H.v) * Math.min(1, dt * 2.6); H.s += H.v * dt; const least = way.at + keep + gap - rear; if (H.s < least) { H.s = least; H.v = Math.max(H.v, f.speed); } }
        if (gap > 420 || H.t > 40 && !H.go || H.s > (way.first + way.points.length - 3) * STEP) { H = null; rest = 3 + rand() * 4; return; }
        for (const q of H.all) { const s = Math.max(way.at + 4, H.s + q.lag), [x, z, h] = onWay(s), [ax, az] = ahead(h), C = q.K, o = q.off + (C.weave ? C.weave * Math.sin(H.s / 26) : 0), dq = Math.hypot(x - f.x, z - f.z), k = smooth(360, 280, dq) * light; q.x = x - az * o; q.z = z + ax * o; q.y = FL; q.yaw = h; if (C.spin) q.yaw += H.go * C.spin; if (C.long) q.step = (q.step + H.v * dt / C.long) % 1; q.bright = k; HEAVEN.extra.push(q); C.lamps && lamps(q, ax, az, k); C.weave && wake(q, ax, az, k); } });
    // Headlights on the wall ahead, and the red ones going away.
    function lamps(q, ax, az, k) { for (const e of [-1, 1]) { const p = (d, o, y) => [q.x + ax * d - az * o, FL + y, q.z + az * d + ax * o]; for (const w of [-1, 1]) line(p(17, e * 4.2, 4.8), p(60, e * 4.2 + w * 6, 3 + 3 * w), YELLOW, .6 * k); line(p(-17.6, e * 3, 5.4), p(-17.6, e * 5.4, 5.4), [1, .05, .1], k); } }
    function wake(q, ax, az, k) { const t = flight.time; for (const e of [-1, 1]) for (const n of [0, 1]) { let a = null; for (let i = 0; i <= 5; i++) { const d = -4 - n * 9 - i * 5, o = e * (1 + i * 2.1), b = [q.x + ax * d - az * o, FL + .5 + .3 * Math.sin(t * 6 + i), q.z + az * d + ax * o]; if (a) line(a, b, W1, k * (1 - i / 7)); a = b; } } }
})();
