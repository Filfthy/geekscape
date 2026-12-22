'use strict';
// Where the two giants of Elysium stand: right across our way. We go up the steps of Athena's hall, in at the bronze doors and out under her throne; and between the legs of the Colossus, down the river.
(() => {
    const { WATER, WHITE, GOLD, SKYBLUE, share } = HEAVEN, { sparks } = MAGMA, { place, face, star } = GRAND, BRONZE = [1, .55, .1], OWL = [1, .8, .12], WOOD = [1, .6, .2];
    const FRONT = 64, PORCH = 85, BAYS = 7, BAY0 = 136, END = 583, SEAT = 592, BACK = 661, OUT = 746, DOOR = 103, STAND = 200, TALL = 5;
    const ELYSIUM = GRAND.land({ share, plot: at => HEAVEN.plot(at), order: ['colossusWay', 'bigTemple', null, 'colossusWay', null, 'bigTemple', null] });

    // ---------- Bringing them alive ----------
    const temple = (g, dt, k, gap) => {
        const f = flight, O = g.O, wide = 1.62 * smooth(330, 120, gap(DOOR)); g.doors[0].yaw = O.h - wide; g.doors[1].yaw = O.h + Math.PI + wide;      // the doors swing in as we come up the steps
        g.fly.forEach((q, i) => { const a = g.t * .17 + i / 6 * TAU, [x, , z] = place(O, 312 + 175 * Math.cos(a), 18 * Math.sin(a)), y = 58 + 11 * Math.sin(a * 2 + i), vd = -175 * Math.sin(a), vo = 18 * Math.cos(a); Object.assign(q, { x, z, y: g.Y + y, yaw: O.h + Math.atan2(vo, vd), tip: .12 * Math.cos(a * 2 + i), step: (g.t * .55 + i * .37) % 1 }); });
        for (const q of g.items) if (q.sing !== undefined) q.step = (g.t * .25 + q.sing) % 1;
        const A = gap(SEAT); face(g, dt, 560, .5); const shine = smooth(420, 260, A) * smooth(-10, 30, A) * k; if (shine > .02) for (const e of MODELS.athenaHead.eyes) { const p = onModel(g.head, ...e); star(p, (5 + 2 * Math.sin(g.t * 6)) * shine, 12, SKYBLUE, shine, g.t * .7); star(p, 3 * shine, 8, WHITE, shine, -g.t); }
        // Her owl looks about on her hand until we are well up the hall, then drops down in front of us and shows us the way out; and once we are clear of the porch she beats up and away over our heads, out of sight.
        const o = g.owl, P = onModel(g.her, ...MODELS.athena.palm); if (A < 285 && g.off === undefined) g.off = 0; if (g.off === undefined) Object.assign(o, { x: P[0], y: P[1] + 1.4, z: P[2], step: (g.t * .14) % 1 });
        else { g.off += dt; const t = g.off, u = smooth(0, 2.7, t), up = g.up = way.at - O.s > OUT - 25 ? (g.up || 0) + dt : 0, d = way.at - O.s + 44 + up * 5, [x, , z] = place(O, d, 2.2 * Math.sin(t * 1.1) * u + 4 * up * up), want = [x, f.y + 3.2 + Math.sin(t * 1.7) * .7 + 21 * up * up, z], q = P.map((v, i) => mix(v, want[i], u)), dx = q[0] - (o.x || 0), dz = q[2] - (o.z || 0), yaw = Math.hypot(dx, dz) > .02 ? Math.atan2(dx, -dz) : o.yaw; q[1] += 5 * Math.sin(Math.PI * Math.min(1, t / 1.6)) * (1 - u); Object.assign(o, { m: 'athenaOwlFly', yaw: o.yaw + wrap(yaw - o.yaw) * Math.min(1, dt * 5), x: q[0], y: q[1], z: q[2], step: ((o.step || 0) + dt * (1.25 + .75 * smooth(0, .5, up))) % 1, tip: .1 * Math.sin(t * 1.7) + .8 * smooth(0, .9, up) }); o.gone = up > 2.6 ? 0 : 1; }
        return Math.max(.17 * smooth(640, 430, gap(FRONT)) * smooth(60, 190, gap(FRONT)), .17 * smooth(470, 380, A) * smooth(110, 230, A));      // look up at it, and up at her, but level to go in and out
    };
    const colossus = (g, dt, k, gap) => {
        const A = gap(STAND), O = g.O; face(g, dt, 900, .62); const s = g.ship; if (A < 780) g.sail = (g.sail || 0) + dt; const d = STAND + 80 - (g.sail || 0) * 14, o = 9.8 * smooth(STAND - 16, STAND - 58, d), [x, , z] = place(O, d, o); Object.assign(s, { x, z, y: WATER + .15 + .18 * Math.sin(g.t * 1.3), tip: .012 * Math.sin(g.t * 1.1), yaw: O.h + Math.PI - .16 * smooth(STAND - 14, STAND - 36, d) * smooth(STAND - 62, STAND - 40, d), step: (g.t * .42) % 1 });      // a trireme rows out between his feet and by us
        for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const p = i => { const [X, , Z] = place(O, d - 12 + i * 5, o + e * (1 + i * 1.1)); return [X, WATER + .35, Z]; }; loose.line(p(i), p(i + 1), WHITE, k * (1 - i / 6)); }      // its bow wave
        const F = g.fires[0]; if (A < 1100 && rand() < dt * 26) g.spray.push([F.x + (rand() - .5) * 11, F.y + 14, F.z + (rand() - .5) * 11, (rand() - .5) * 14, 16 + rand() * 20, (rand() - .5) * 14, 0, .9 + rand()]); g.spray = sparks(g.spray, dt, k);
        return .25 * smooth(620, 380, A) * smooth(70, 200, A);
    };
    // ---------- Setting them on our way ----------
    const fireAt = (g, put, d, o, y, s) => { const b = put('hallBrazier', d, o, y, 0, s, GOLD); g.fires.push({ ...b, m: 'hallFire', y: b.y + 10.4 * s, step: hash(d, o, 5), rate: .75 + .3 * hash(o, d, 6) }); };
    GRAND.add('bigTemple', { land: ELYSIUM, len: OUT, after: 520, site: [830, 130], hall: true, mid: OUT / 2, reach: 520, over: [50, OUT - 50, 112, 172], berth: [138, -20, OUT + 20], span: [0, OUT], tick: temple,
        base: (W, O) => Math.max(W.height(O.x, O.z), WATER + 3) + 16.2, plots: g => [0, 125, 250, 375, 500, 625, 746].map(d => { const [x, , z] = place(g.O, d, 0); return [x, z, 165]; }),
        // The hall stands on a broad terrace, with a bank up to it at either end just under the steps.
        lie(g, d, o, h) { const w = Math.abs(o), k = smooth(90, 0, Math.hypot(Math.max(0, w - 122), Math.max(0, -20 - d, d - OUT - 20))); if (k <= 0) return h; const e = Math.min(d, OUT - d), bank = e < 62 ? mix(-16.2, -4, clamp((e + 4) / 66, 0, 1)) : mix(-4, -1, clamp((e - 62) / 12, 0, 1)), edge = smooth(78, 104, w); return mix(h, g.Y + Math.min(bank, mix(0, -6.5, edge)), k); },
        clear: (d, o, b) => d > -8 - b && d < OUT + 8 + b && Math.abs(o) < 112 + b || d > -150 && d < 0 && Math.abs(o) < 74 + b,
        lay(g, put) {
            put('hallSteps', FRONT, 0, 0); put('hallPorch', PORCH, 0, 0); for (let i = 0; i < BAYS; i++) put('hallBay' + i % 4, BAY0 + i * 60, 0, 0); put('hallEnd', END, 0, 0); put('hallPorch', BACK, 0, 0, Math.PI); put('hallSteps', OUT - FRONT, 0, 0, Math.PI);
            const fire = (...a) => fireAt(g, put, ...a); g.doors = [-1, 1].map(s => put('hallDoor', DOOR, s * 17, 0, s < 0 ? 0 : Math.PI, 1, BRONZE)); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) fire(BAY0 - 30 + i * 60, s * 21.5, 0, 1.4); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (const back of [0, 1]) { const d = FRONT - 13.9 - i * 21; fire(back ? OUT - d : d, s * 67, [3.5, -1.4, -6.3][i], 1.35); }
            g.her = put('athena', SEAT, 0, 0, Math.PI); g.head = put('athenaHead', SEAT, 0, 0, Math.PI); g.owl = put('athenaOwl', SEAT, 0, 0, Math.PI, 1.6, OWL); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put('angelSing', SEAT - 34 - i * 13, s * (43 + i * 4), 0, Math.PI - s * .35, 2.3).sing = i * .3;
            g.fly = Array.from({ length: 6 }, () => put('angelFly', 300, 0, 60, 0, 1.15)); for (let i = 0; i < 11; i++) { const [x, , z] = place(g.O, 73 + i * 60, 0); way.items.push({ n: g.n, m: 'hallBay0', x, y: g.Y, z, s: 1, yaw: g.O.h, ink: WHITE, big: 0, dry: false }); } } });
    GRAND.add('colossusWay', { land: ELYSIUM, len: STAND + 56, tail: 16, site: [330, 70], river: true, mid: STAND, reach: 190, over: [STAND - 30, STAND + 30, 58, 190], berth: [84, STAND - 45, STAND + 45], span: [0, STAND + 50], tick: colossus,
        base: () => WATER + 10, plots: g => [[g.mid[0], g.mid[2], 84]], clear: (d, o, b) => Math.abs(d - STAND) < 34 + b && Math.abs(o) < 62 + b,
        lay(g, put) { g.her = put('helios', STAND, 0, 0, Math.PI, TALL, BRONZE); g.head = put('heliosHead', STAND, 0, 0, Math.PI, TALL, BRONZE); const [x, y, z] = onModel(g.her, ...MODELS.helios.flame); g.fires.push({ m: 'hallFire', x, y: y - 1, z, s: 4.6, yaw: g.O.h, ink: GOLD, far: true, step: 0, rate: .8 });
            g.ship = put('trireme', STAND + 80, 0, 0, Math.PI, .86, WOOD); way.items.push({ n: g.n, m: 'helios', x: g.mid[0], y: g.Y, z: g.mid[2], s: TALL, yaw: g.O.h, ink: BRONZE, big: 0, dry: false }); } });
})();
