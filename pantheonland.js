'use strict';
// Where the two giants of Elysium stand: right across our way. We go up the steps of Athena's hall, in at the bronze doors and out under her throne; and between the legs of the Colossus, down the river.
(() => {
    const { WATER, WHITE, GOLD, SKYBLUE, share, forget, extra } = HEAVEN, { sparks } = MAGMA, BRONZE = [1, .55, .1], OWL = [1, .8, .12], WOOD = [1, .6, .2], FIRE = [1, .42, .05];
    // A straight run-up of LEAD steps, then the building, all measured along one line: d units on from O, o units to the right of it.
    const LEAD = 34, FRONT = 64, PORCH = 85, BAYS = 7, BAY0 = 136, END = 583, SEAT = 592, BACK = 661, OUT = 746, DOOR = 103, STAND = 200, TALL = 5;
    PASSAGES.bigTemple = { m: ['cypress0'], size: [1, 0], rows: [60], gap: 1e9, ink: 'T', whole: true, hall: true, grand: 'temple', long: LEAD + Math.ceil(OUT / STEP) + 16 };
    PASSAGES.colossusWay = { m: ['cypress0'], size: [1, 0], rows: [60], gap: 1e9, ink: 'T', whole: true, river: true, grand: 'colossus', long: LEAD + Math.ceil(STAND / STEP) + 30 };
    const ORDER = ['colossusWay', 'bigTemple', null, 'colossusWay', null, 'bigTemple', null]; let turn = 0, grand = [];
    const place = (O, d, o, y = 0) => [O.x + Math.sin(O.h) * d + Math.cos(O.h) * o, y, O.z - Math.cos(O.h) * d + Math.sin(O.h) * o], local = (O, x, z) => { const a = x - O.x, b = z - O.z; return [a * Math.sin(O.h) - b * Math.cos(O.h), a * Math.cos(O.h) + b * Math.sin(O.h)]; };
    const on = g => g.W === flight.world && g.points === way.points;

    // ---------- The land under them ----------
    // The hall stands on a broad terrace, with a bank up to it at either end just under the steps.
    const lie = (g, x, z, h) => { const [d, o] = local(g.O, x, z), w = Math.abs(o), k = smooth(90, 0, Math.hypot(Math.max(0, w - 122), Math.max(0, -20 - d, d - OUT - 20))); if (k <= 0) return h; const e = Math.min(d, OUT - d), bank = e < 62 ? mix(-16.2, -4, clamp((e + 4) / 66, 0, 1)) : mix(-4, -1, clamp((e - 62) / 12, 0, 1)), edge = smooth(78, 104, w); return mix(h, g.Y + Math.min(bank, mix(0, -6.5, edge)), k); };
    const shape = World.prototype.shape; World.prototype.shape = function (x, z) { let h = shape.call(this, x, z); for (const g of grand) if (g.kind === 'temple' && g.W === this && Math.abs(x - g.mid[0]) < 520 && Math.abs(z - g.mid[2]) < 520) h = lie(g, x, z, h); return h; };
    const clear = stage.clear; stage.clear = q => clear(q) || grand.some(g => { const [d, o] = local(g.O, q.x, q.z), b = q.big || 0; return g.kind === 'temple' ? d > -8 - b && d < OUT + 8 + b && Math.abs(o) < 112 + b || d > -150 && d < 0 && Math.abs(o) < 74 + b : Math.abs(d - STAND) < 34 + b && Math.abs(o) < 62 + b; });
    const over = builtOver; builtOver = (x, z) => { let y = over(x, z); for (const g of grand) { const [d, o] = local(g.O, x, z), w = Math.abs(o); if (g.kind === 'temple' ? d > 50 && d < OUT - 50 && w < 112 : Math.abs(d - STAND) < 30 && w < 58) y = Math.max(y, g.Y + (g.kind === 'temple' ? 172 : 190)); } return y; };
    const relay = (W, g) => { const m = g.mid, R = g.kind === 'temple' ? 520 : 190; forget(W, m[0], m[2], R); (W.dirty ||= []).push([m[0] - R, m[2] - R, m[0] + R, m[2] + R]); HEAVEN.plot(grand.flatMap(g => g.kind === 'temple' ? [0, 125, 250, 375, 500, 625, 746].map(d => { const [x, , z] = place(g.O, d, 0); return [x, z, 165]; }) : [[g.mid[0], g.mid[2], 84]])); };

    // ---------- Setting them on our way ----------
    const suits = (n, spot, kind) => { const [x, z, h] = spot, f = flight, W = f.world, O = { x, z, h }, long = kind === 'bigTemple' ? 830 : 330, wide = kind === 'bigTemple' ? 130 : 70; for (let d = 0; d <= long + 140; d += 90) { const [px, , pz] = place(O, d, 0); if (share(W, px, pz) < .97) return false; } const near = (L, r) => { const [d, o] = local(O, L.x, L.z), a = Math.max(0, -d, d - long), b = Math.max(0, Math.abs(o) - wide); return Math.hypot(a, b) < r; }; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = W.landmark(Math.floor(x / LAND_CELL) + i, Math.floor(z / LAND_CELL) + j); if (L && near(L, L.flat + 40)) return false; } const T = stage.titan; if (T && near(T, (T.flat || 300) + 120)) return false; const G = f.giant; return !(G && !G.dragon && !GIANTS[G.kind].high && G.s > n * STEP - 160 && G.s < n * STEP + long + 160); };
    const lay = (I, n, spot) => {
        const W = flight.world, O = { x: spot[0], z: spot[1], h: spot[2], s: n * STEP }, kind = I.P.grand, g = { I, O, W, kind, points: way.points, t: 0, items: [], fires: [], spray: [], born: 0 }, put = (m, d, o, y, yaw = 0, s = 1, ink = WHITE) => { const [x, , z] = place(O, d, o), q = { m, x, y: g.Y + y, z, s, yaw: O.h + yaw, ink, step: 0, far: true }; g.items.push(q); return q; }, fire = (d, o, y, s) => { const b = put('hallBrazier', d, o, y, 0, s, GOLD); g.fires.push({ ...b, m: 'hallFire', y: b.y + 10.4 * s, step: hash(d, o, 5), rate: .75 + .3 * hash(o, d, 6) }); };
        I.O = O; g.Y = kind === 'temple' ? Math.max(W.height(O.x, O.z), WATER + 3) + 16.2 : WATER + 10; g.mid = place(O, kind === 'temple' ? OUT / 2 : STAND, 0); grand = grand.filter(on); grand.push(g);
        if (kind === 'temple') {
            put('hallSteps', FRONT, 0, 0); put('hallPorch', PORCH, 0, 0); for (let i = 0; i < BAYS; i++) put('hallBay' + i % 4, BAY0 + i * 60, 0, 0); put('hallEnd', END, 0, 0); put('hallPorch', BACK, 0, 0, Math.PI); put('hallSteps', OUT - FRONT, 0, 0, Math.PI);
            g.doors = [-1, 1].map(s => put('hallDoor', DOOR, s * 17, 0, s < 0 ? 0 : Math.PI, 1, BRONZE)); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) fire(BAY0 - 30 + i * 60, s * 21.5, 0, 1.4); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (const back of [0, 1]) { const d = FRONT - 13.9 - i * 21; fire(back ? OUT - d : d, s * 67, [3.5, -1.4, -6.3][i], 1.35); }
            g.her = put('athena', SEAT, 0, 0, Math.PI); g.head = put('athenaHead', SEAT, 0, 0, Math.PI); g.owl = put('athenaOwl', SEAT, 0, 0, Math.PI, 1.6, OWL); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put('angelSing', SEAT - 34 - i * 13, s * (43 + i * 4), 0, Math.PI - s * .35, 2.3).sing = i * .3;
            g.fly = Array.from({ length: 6 }, (_, i) => put('angelFly', 300, 0, 60, 0, 1.15)); for (let i = 0; i < 11; i++) { const [x, , z] = place(O, 73 + i * 60, 0); way.items.push({ n, m: 'hallBay0', x, y: g.Y, z, s: 1, yaw: O.h, ink: WHITE, big: 0, dry: false }); }
        } else {
            g.her = put('helios', STAND, 0, 0, Math.PI, TALL, BRONZE); g.head = put('heliosHead', STAND, 0, 0, Math.PI, TALL, BRONZE); const [x, y, z] = onModel(g.her, ...MODELS.helios.flame); g.fires.push({ m: 'hallFire', x, y: y - 1, z, s: 4.6, yaw: O.h, ink: GOLD, far: true, step: 0, rate: .8 });
            g.ship = put('trireme', STAND + 80, 0, 0, Math.PI, .86, WOOD); way.items.push({ n, m: 'helios', x: g.mid[0], y: g.Y, z: g.mid[2], s: TALL, yaw: O.h, ink: BRONZE, big: 0, dry: false });
        }
        relay(W, g);
    };
    const passage0 = passage; passage = function (n, spot, busy) {
        const W = flight.world; let K = null, list = null, want = null;
        if (!way.in && n >= way.next && !busy && share(W, spot[0], spot[1]) > .97) { const [a, b, t] = W.country(spot[0], spot[1]); want = ORDER[turn % ORDER.length]; if (want && !suits(n, spot, want)) { const other = want === 'bigTemple' ? 'colossusWay' : 'bigTemple'; way.wait = (way.wait || 0) + 1; if (way.shown !== other && suits(n, spot, other)) want = other; else if (way.wait < 24) { way.next = n + 20; return; } else { want = null; turn--; } } if (want) { K = t < .5 ? a : b; list = K.through; K.through = [want]; } }
        const had = way.in; passage0(n, spot, busy); if (K) K.through = list; const I = way.in; if (!had && I && share(W, spot[0], spot[1]) > .97) { if (!I.P.grand || way.shown === undefined || I.P === PASSAGES[ORDER[turn % ORDER.length]]) turn++; way.wait = 0; if (I.P.grand) way.shown = I.P === PASSAGES.bigTemple ? 'bigTemple' : 'colossusWay'; } if (had && !I && had.P.grand) way.next = n + 230 + Math.floor(rand() * 170);
        if (!I || !I.P.grand) return; const j = n - I.from; if (j < LEAD) { way.bend *= .7; return; } if (j === LEAD) lay(I, n, spot); if (j > I.P.long - 8) return;
        const O = I.O, d = (j - LEAD) * STEP, [x, , z] = place(O, d, 0); spot[0] = x; spot[1] = z; spot[2] = way.heading = O.h; way.bend = 0;      // dead straight up to it and through
    };
    const giant0 = callGiant; callGiant = want => want !== 'dragon' && grand.some(g => on(g) && g.O.s + OUT > way.at - 60 && g.O.s < way.at + 1750) ? false : giant0(want);      // no giant walks through either of them

    // ---------- Bringing them alive ----------
    const face = (g, dt, reach, down) => { const f = flight, h = g.head, [x, y, z] = onModel(g.her, ...MODELS[h.m].at), base = g.her.yaw, dx = f.x - x, dz = f.z - z, far = Math.hypot(dx, dz), a = clamp(wrap(Math.atan2(dx, -dz) - base), -.85, .85) * smooth(reach, reach * .7, far), b = -clamp(Math.atan2(y + 3 - f.y, far), 0, down) * smooth(reach, reach * .7, far), e = Math.min(1, dt * 2.2); g.turn = (g.turn || 0) + (a - (g.turn || 0)) * e; g.nod = (g.nod || 0) + (b - (g.nod || 0)) * e; Object.assign(h, { x, y, z, yaw: base + g.turn, tip: g.nod }); return far; };
    const star = (p, r, n, ink, k, a0) => { const [rx, rz] = beside(); for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, l = r * (i % 2 ? .55 : 1), c = Math.cos(a), s = Math.sin(a); loose.line([p[0] + rx * c * r * .22, p[1] + s * r * .22, p[2] + rz * c * r * .22], [p[0] + rx * c * l, p[1] + s * l, p[2] + rz * c * l], ink, k); } };
    const temple = (g, dt, k, gap) => {
        const f = flight, O = g.O, wide = 1.62 * smooth(330, 120, gap(DOOR)); g.doors[0].yaw = O.h - wide; g.doors[1].yaw = O.h + Math.PI + wide;      // the doors swing in as we come up the steps
        g.fly.forEach((q, i) => { const a = g.t * .17 + i / 6 * TAU, [x, , z] = place(O, 312 + 175 * Math.cos(a), 18 * Math.sin(a)), y = 58 + 11 * Math.sin(a * 2 + i), vd = -175 * Math.sin(a), vo = 18 * Math.cos(a); Object.assign(q, { x, z, y: g.Y + y, yaw: O.h + Math.atan2(vo, vd), tip: .12 * Math.cos(a * 2 + i), step: (g.t * .55 + i * .37) % 1 }); });
        for (const q of g.items) if (q.sing !== undefined) q.step = (g.t * .25 + q.sing) % 1;
        const A = gap(SEAT); face(g, dt, 560, .5); const shine = smooth(420, 260, A) * smooth(-10, 30, A) * k; if (shine > .02) for (const e of MODELS.athenaHead.eyes) { const p = onModel(g.head, ...e); star(p, (5 + 2 * Math.sin(g.t * 6)) * shine, 12, SKYBLUE, shine, g.t * .7); star(p, 3 * shine, 8, WHITE, shine, -g.t); }
        // Her owl looks about on her hand until we are well up the hall, then drops down in front of us and shows us the way out.
        const o = g.owl, P = onModel(g.her, ...MODELS.athena.palm); if (A < 285 && g.off === undefined) g.off = 0; if (g.off === undefined) Object.assign(o, { x: P[0], y: P[1] + 1.4, z: P[2], step: (g.t * .14) % 1 });
        else { g.off += dt; const t = g.off, u = smooth(0, 2.7, t), away = Math.max(0, t - 8), d = way.at - O.s + 44 + away * away * 9, [x, , z] = place(O, d, 2.2 * Math.sin(t * 1.1) * u), want = [x, f.y + 3.2 + Math.sin(t * 1.7) * .7 + away * away * 7, z], q = P.map((v, i) => mix(v, want[i], u)), dx = q[0] - (o.x || 0), dz = q[2] - (o.z || 0), yaw = Math.hypot(dx, dz) > .02 ? Math.atan2(dx, -dz) : o.yaw; q[1] += 5 * Math.sin(Math.PI * Math.min(1, t / 1.6)) * (1 - u); Object.assign(o, { m: 'athenaOwlFly', yaw: o.yaw + wrap(yaw - o.yaw) * Math.min(1, dt * 5), x: q[0], y: q[1], z: q[2], step: (t * 1.25) % 1, tip: .1 * Math.sin(t * 1.7) }); o.gone = smooth(12, 10.5, t); }
        return Math.max(.17 * smooth(640, 430, gap(FRONT)) * smooth(60, 190, gap(FRONT)), .17 * smooth(470, 380, A) * smooth(110, 230, A));      // look up at it, and up at her, but level to go in and out
    };
    const colossus = (g, dt, k, gap) => {
        const A = gap(STAND), O = g.O; face(g, dt, 900, .62); const s = g.ship; if (A < 780) g.sail = (g.sail || 0) + dt; const d = STAND + 80 - (g.sail || 0) * 14, o = 9.8 * smooth(STAND - 16, STAND - 58, d), [x, , z] = place(O, d, o); Object.assign(s, { x, z, y: WATER + .15 + .18 * Math.sin(g.t * 1.3), tip: .012 * Math.sin(g.t * 1.1), yaw: O.h + Math.PI - .16 * smooth(STAND - 14, STAND - 36, d) * smooth(STAND - 62, STAND - 40, d), step: (g.t * .42) % 1 });      // a trireme rows out between his feet and by us
        for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const p = i => { const [X, , Z] = place(O, d - 12 + i * 5, o + e * (1 + i * 1.1)); return [X, WATER + .35, Z]; }; loose.line(p(i), p(i + 1), WHITE, k * (1 - i / 6)); }      // its bow wave
        const F = g.fires[0]; if (A < 1100 && rand() < dt * 26) g.spray.push([F.x + (rand() - .5) * 11, F.y + 14, F.z + (rand() - .5) * 11, (rand() - .5) * 14, 16 + rand() * 20, (rand() - .5) * 14, 0, .9 + rand()]); g.spray = sparks(g.spray, dt, k);
        return .25 * smooth(620, 380, A) * smooth(70, 200, A);
    };
    FRAME.push((dt, light) => {
        const f = flight, W = f.world; let gaze = 0; if (grand.length) { const keep = grand.filter(g => on(g) && (way.places.includes(g.I) || g.O.s < way.at) && g.O.s + OUT > way.at - 1400); if (keep.length !== grand.length) { const lost = grand.filter(g => !keep.includes(g)); grand = keep; for (const g of lost) if (on(g) && g.O.s > way.at) relay(W, g); if (!keep.length) HEAVEN.plot([]); } }
        for (const g of grand) { const gap = d => g.O.s + d - way.at; g.t += dt; const k = light * smooth(0, 2.5, g.t); if (gap(OUT) < -150 || (f.below || 0) > .2) continue; gaze = Math.max(gaze, (g.kind === 'temple' ? temple : colossus)(g, dt, k, gap)); for (const q of g.items) { q.bright = k * (q.gone ?? 1); if (q.bright > .02) extra.push(q); } for (const q of g.fires) { q.step = (q.step + dt * q.rate) % 1; q.bright = k; extra.push(q); } }
        f.gaze = gaze;
    });
    // How far to the side anything flying along with us has to be, that far along our way; and whether either of them stands between two places on it.
    HEAVEN.berth = s => { let w = 0; for (const g of grand) if (on(g)) { const d = s - g.O.s; w = Math.max(w, g.kind === 'temple' ? 138 * smooth(-190, -20, d) * smooth(OUT + 170, OUT + 20, d) : 84 * smooth(STAND - 210, STAND - 45, d) * smooth(STAND + 190, STAND + 45, d)); } return w; };
    HEAVEN.inWay = (a, b) => grand.some(g => on(g) && g.O.s < b && g.O.s + (g.kind === 'temple' ? OUT : STAND + 50) > a);
    window.PANTHEON = { get grand() { return grand; }, order: ORDER, skip: n => { turn = n; } };
})();
