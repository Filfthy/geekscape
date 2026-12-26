'use strict';
// The journey, part two: flying along the way, from planet to planet, with music.
function begin(seed, planet) {
    rand = randomFrom(seed); const f = flight; f.seed = seed; f.order = []; f.next = planet ?? pick(); arrive(); f.phase = 'cruise'; f.since = 99; f.ground = 1; f.y = arrivalHeight(); f.since = 0; f.came = false;
}
function choose() { // every planet once before any comes round again
    const f = flight; if (!f.order.length) { f.order = PLANETS.map((_, i) => i).filter(i => !PLANETS[i].off); for (let i = f.order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [f.order[i], f.order[j]] = [f.order[j], f.order[i]]; } if (f.world && f.order[0] === f.world.index) f.order.push(f.order.shift()); }
    return f.order.shift();
}
// Where to begin a flight: high enough already for whatever rises ahead or close at either side, so we never set off with our nose in a hill.
function arrivalHeight() {
    const W = flight.world; let y = W.surface(flight.x, flight.z) + 8;
    for (let d = 0; d <= 240; d += d < 60 ? 6 : 15) { const [x, z, h] = onWay(way.at + d), [ax, az] = ahead(h); for (const o of [0, -7, 7]) y = Math.max(y, W.surface(x - az * o, z + ax * o) + 9 - Math.max(0, d - 14) * .22); }
    if (caveRoof.on || W.caved(flight.x, flight.z) > .5) y = Math.min(y, Math.max(W.surface(flight.x, flight.z) + 6, W.drawnRoof(flight.x, flight.z) - 8));
    return y;
}
function arrive() {
    const f = flight; f.world = new World(f.next, Math.floor(rand() * 1e6)); f.heading = 0; startWay((rand() - .5) * 60000, 250000 + rand() * 9000, 0); f.x = way.points[0][0]; f.z = way.points[0][1]; draw.rebase(f.x, f.z); f.sky0 = f.heading;
    f.herds = []; f.flocks = []; f.ships = []; f.giant = null; f.giantTurn = null; f.floats = []; f.nextJelly = 3 + rand() * 12; f.nextBalloon = 20 + rand() * 90; f.party = null; f.leave = false; f.high = 0; f.vista = 0; f.nextShip = 25 + rand() * 50; f.nextGiant = 45 + rand() * 70; f.nextVista = 65 + rand() * 70; f.patchAt = null; f.nextHerd = 1 + rand() * 4; f.nextFlock = 4 + rand() * 10; near.forget(); f.floor = 0; f.climb = 0; f.speed = 34 * PACE;
    const P = { moons: ['u', 'w'] }; f.moons = P.moons.map((ink, i) => ({ az: f.heading + (i ? -1 : 1) * (.25 + rand() * .5), el: .17 + rand() * .14, r: .022 + rand() * .026, ink, tilt: .3 + rand() * .5, spin: .05, plain: true }));
    f.moons.forEach((m, i) => { m.swing = .17; m.q = rand() * TAU; m.mid = .12 + i * .05; });      // they rise and set behind the mountains
    f.moons.push({ only: 'o', k: 0, az: f.heading + .42, el: .23, r: .12, ink: 'o', tilt: .42, spin: .03, rings: 'ccc' });      // the great ringed planet that hangs over the Cinder Moon
    // The same planet from space, with its moons round it.
    const count = P.moons.length || 1; f.globe = { ink: P.ink, rings: P.rings, tilt: .22 + (rand() - .5) * .5 }; let out = P.rings ? 2.2 : 2.5;
    f.orbits = Array.from({ length: count }, (_, i) => { const r = (i ? .11 : .15) + rand() * .11, orbit = out + r + rand() * .7; out = orbit + r + .6; return { r, orbit, phase: rand() * TAU, speed: (rand() < .5 ? -1 : 1) * (.002 + rand() * .004), lean: (rand() - .5) * .1, P: { ink: P.moons[i] || P.parent, tilt: .3 + rand() * .3, plain: true } }; });
    f.dragon = f.noDragon !== 0 || rand() < .5 ? 35 + rand() * 45 : 1e9; f.noDragon = 1;      // a dragon on the first world, and never two worlds running without one
    stage.arrive(); f.side = 0; f.passer = null; f.field = null;      // dead ahead, all the way in
}

const PITCH = 4, LIFT = 7, SPACE = 21;      // nose up, then into the stars; then the crossing and the way down
function change(phase) { flight.phase = phase; flight.since = 0; }
const sheet = new draw.Sheet();
// Under the sea: how far we are, what that does to the sky, and the bubbles as we go through the surface.
function below(dt) {
    const f = flight, W = f.world, g = W.depth(f.x, f.z), k = g > .2 ? smooth(SEA + .15, SEA - .15, f.y) : 0; if (Math.abs(k - (f.below || 0)) > 0 && (f.below || 0) < .5 !== k < .5 && f.since > 1) { f.burst = f.time; f.out = k < .5; } f.below = k; f.murk = k * smooth(SEA - 6, SEA - 70, f.y); const age0 = f.time - (f.burst ?? -99);
    if (f.out && age0 < 1.7) for (let i = 0; i < 70; i++) { const h = n => hash(i, n, 78), [ax, az] = ahead(f.heading), dx = 8 + h(1) * 26, o = (h(2) - .5) * dx * 1.5, v = 7 + h(3) * 12, y = u => SEA + v * u - 9 * u * u, u = age0 - h(4) * .25; if (u < .05 || y(u) < SEA) continue; const x = f.x + ax * dx - az * o * (1 + u * .4), z = f.z + az * dx + ax * o * (1 + u * .4); loose.line([x, y(u), z], [x, y(u - .05), z], INK[i % 3 ? 'c' : 'w'], .85 * smooth(1.7, .8, age0), 1.3); }      // spray as we come out
    f.deeper = g > .2 ? smooth(SEA, SEA - 34, f.y) : 0; f.floor = (DEEP + 16) * f.deeper; if (!(k > .01)) return; const T = f.time, [ax, az] = ahead(f.heading);
    // Shafts of light leaning down from the surface.
    const C = 64, ci = Math.floor(f.x / C), cj = Math.floor(f.z / C); for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const a = ci + i, b = cj + j, q = hash(a, b, 911); if (q > .34) continue; const x = (a + hash(a, b, 912)) * C, z = (b + hash(a, b, 913)) * C, dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz); if (dx * ax + dz * az < 0 || d > 300 || W.depth(x, z) < .5) continue;
        const light = k * smooth(300, 200, d) * smooth(14, 50, d) * Math.pow(.5 + .5 * Math.sin(T * .35 + q * 70), 1.5) * .34, long = 26 + hash(a, b, 914) * 22; if (light < .02) continue;
        for (let n = 0; n < 4; n++) { const o = (n - 1.5) * 1.9, g0 = Math.sin(T * .6 + n * 1.9 + q * 30) * .35 + .65; for (let m = 0; m < 7; m++) { const at = u => [x + o * (1 + u * .7) + u * long * .34, SEA - u * long, z + u * long * .16]; loose.line(at(m / 7), at((m + 1) / 7), INK.c, light * g0 * (1 - m / 7), 1.5); } } }
    const age = T - (f.burst ?? -99); if (age < 3.2) for (let i = 0; i < 46; i++) { // a rush of bubbles
        const h = n => hash(i, n, 77), dx = 7 + h(1) * 34, o = (h(2) - .5) * dx * 1.2, y = f.y - 7 + h(3) * 13 + age * (3 + h(4) * 4), x = f.x + ax * dx - az * o, z = f.z + az * dx + ax * o, r = .06 + h(5) * h(5) * .34; if (y > SEA - .4) continue; const l = smooth(3.2, 1, age) * smooth(0, .15, age) * .8; let last = null; for (let m = 0; m <= 8; m++) { const a = m / 8 * TAU, p = [x - az * Math.cos(a) * r, y + Math.sin(a) * r, z + ax * Math.cos(a) * r]; if (last) loose.line(last, p, INK.c, l, 1); last = p; } }
}
function step(dt) {
    const f = flight; f.time += dt; f.since += dt; sky.clear(); loose.clear();
    drift(); if (draw.rebase(f.x, f.z)) f.patchAt = null;
    if (f.phase === 'lift' && f.since > LIFT) { arrive(); f.travel = f.travel || 0; change('space'); }
    else if (f.phase === 'cruise' && stage.gate && way.at > stage.gate.s - 1.5) { f.next = stage.gate.dest ?? upcoming().to; arrive(); f.travel = f.travel || 0; f.y = arrivalHeight(); change('gate'); }      // straight to its height over the new land: no waiting in the old one's
    else if (f.phase === 'gate' && f.since > 2.4) { f.came = false; f.through = 0; f.y = arrivalHeight(); f.climb = f.look = f.roll = 0; change('cruise'); }
    if (f.phase === 'cruise' && f.queued && f.since > .6) { const q = f.queued; f.queued = null; q(); }      // a button pressed while we were between lands
    if (f.phase === 'space' && f.since > SPACE) { f.came = true; f.y = Math.max(f.world.surface(f.x, f.z), 0) + 16; f.climb = -1; f.look = f.roll = 0; change('cruise'); }
    const lift = f.phase === 'lift', inGate = f.phase === 'gate', inSpace = f.phase === 'space' || inGate, landing = f.phase === 'cruise' && (f.came || f.through !== undefined) ? smooth(0, 2.5, f.since) : 1, nose = lift ? smooth(0, PITCH, f.since) : 0, zoom = lift ? smooth(1.8, LIFT, f.since) : 0;

    // Quick over open country and down slopes, easing off for a climb or to thread between things.
    if (f.phase === 'cruise' && f.since > 3) f.through = undefined;
    const gate = stage.gate && f.phase === 'cruise' ? stage.gate.s - way.at : 1e9, G = f.giant, slow = gate < 260 ? .75 : f.roomSlow || 1;      // easing off as we come to a stargate, but not for monsters
    const tight = within(way.at - 10, way.at + 50 + f.speed * 1.5), coming = ride(way.at, f.y, Math.max(18, f.speed), 5);
    const wave = .55 * Math.sin(f.time / 13 + f.seed) + .45 * Math.sin(f.time / 7.3 + f.seed * 2), pace = PACE * (tight ? 34 : clamp(43 + 13 * wave - f.climb * .9 - Math.max(0, coming.rise - 4) * .45, 24, 60)) * slow; f.speed += clamp(pace - f.speed, -13 * dt, 6 * dt);
    if (!inSpace) way.at += f.speed * dt; layWay();
    const [x, z] = glide(way.at), h0 = glide(way.at + 4)[2], h1 = glide(way.at + 44)[2], turn = (h1 - h0) / 40; f.x = x; f.z = z; const along = h0 + (h1 - h0) * .4; f.heading += (along - (f.along ?? along)) * (1 - nose); if (!lift && !inSpace && f.phase === 'cruise') f.heading = along; f.along = along;
    const [ax, az] = ahead(f.heading), right = [-az, 0, ax], axes = [right, [0, 1, 0], [ax, 0, az]];
    // Low, rising now and then for a longer view, but staying down in a canyon or under the trees.
    const inside = gate < 420 || within(way.at - 10, way.at + 60); f.rise = (f.rise || 0) + ((inside ? 0 : smooth(.2, .75, noise(f.time / 34, 4.2, f.seed))) - (f.rise || 0)) * Math.min(1, dt * .4);
    const clear = gate < 300 ? mix(6.8, 5.5, smooth(200, 300, gate)) : HEIGHT * (tight ? 4 : 4.6 + 1.3 * noise(f.time / 17, 9.1, f.seed) + 8 * f.rise + 38 * f.high) + GRAND.lift(), go = ride(way.at, f.y, Math.max(18, f.speed), clear, tight ? 110 : 170);
    { const [P, Q, t] = f.world.leg(-f.z); if (P.kinds[0].under && t > .16) go.want = Math.max(go.want, SEA + 7.5); }
    f.capY = null; if (caveRoof.on) { let top = 1e9; for (let d = -10; d <= 260; d += 16) { const [qx, qz] = onWay(way.at + d); top = Math.min(top, f.world.drawnRoof(qx, qz) - (d < 40 ? 7 : 11)); } const fl = f.world.surface(x, z); if (top < 9000) { go.want = Math.min(go.want, Math.max(fl + 5, Math.min(fl + 14, top))); let need = 0; for (let d = 6; d <= 170; d += d < 60 ? 6 : 18) { const [qx, qz] = onWay(way.at + d); need = Math.max(need, (f.world.surface(qx, qz) + 8 - f.y) / (d / Math.max(18, f.speed))); } go.climb = Math.min(go.climb, need, Math.max(0, (top - f.y) * .5)); f.capY = f.world.drawnRoof(x, z) - 6; } }      // in a cave: low, and never up into the roof      // up and out well short of the beach, and in over the water
    for (const P of stage.props) if (P.roof && way.at < P.roof[1] + 4) { const [a, , y] = P.roof, lim = y - 12 + Math.max(0, a - way.at) * .15; if (a - way.at < 320) { go.want = Math.min(go.want, lim); go.climb = Math.min(go.climb, Math.max(0, (lim - f.y) * .5)); } if (way.at > a - 30) f.capY = Math.min(f.capY ?? 1e9, y - 9 + Math.max(0, a - way.at) * .3); }      // under a span across the way: come down beforehand and pass beneath with room to spare
    let under = 1e9; for (const q of way.items) { const gap = q.n * STEP - way.at; if (!q.over || !q.fits || !q.dry || gap < -8 || gap > 620) continue; const top = lid(q), lim = top - 4.5 + Math.max(0, gap - 25) * .09; go.want = Math.min(go.want, lim); go.climb = Math.min(go.climb, (lim - f.y) * .5); if (gap < 160) under = Math.min(under, lim + Math.max(0, gap - 25) * .07); }      // low enough beforehand for every arch and rib over the way
    if (!inSpace) {
        const log = way.places.find(p => (p.P.link || p.P.hall) && way.at > (p.from + 10) * STEP && way.at < (p.to - 15) * STEP), hall = log && log.P.hall, low = Math.max(f.world.surface(x, z), ...(hall ? [20, 40, 60, 80].map(d => f.world.surface(...onWay(way.at + d))) : [])) + 7 + (hall ? HEAVEN.lift() : 0);      // under a roof: stay down until we are out at the far end
        const aim = log ? clamp((low - f.y) * 1.2, -14, hall ? 18 : 6) : clamp(Math.max((go.want + nose * 14 - f.y) * .95, go.climb * 1.1), -9, 22); f.aim = (f.aim ?? aim) + (aim - (f.aim ?? aim)) * Math.min(1, dt * 2.5); if (under < 1e9) f.aim = Math.min(f.aim, clamp((under - f.y) * 1.2, -18, 12)); const push = clamp((f.aim - f.climb) * Math.min(3, 1 / Math.max(dt, .001)), -9, go.climb > 5 ? 16 : 8);
        // Rising ground is met with one long curve, begun early: for everything ahead, how hard we would have to pull to be level just above it when we get there. The hardest of them counts, once it is more than a gentle pull.
        let pull = 0; if (!log && f.capY === null) { const v = Math.max(20, f.speed); for (let d = 8; d < 330; d += d < 60 ? 6 : d < 160 ? 10 : 17) { const [px, pz, ph] = onWay(way.at + d), t = Math.max(.7, d / v); if (under < 1e9 && d > 40) break; let H = f.world.surface(px, pz) + 5.4; if (d < 100) { const [bx, bz] = ahead(ph); for (const o of [-5, 5]) H = Math.max(H, f.world.surface(px - bz * o, pz + bx * o) + 4.2); } pull = Math.max(pull, 6 * (H - f.y) / (t * t) - 4 * f.climb / t); } }
        const eager = smooth(3, 7, pull), force = mix(push, Math.max(push, Math.min(pull, 60)), eager); f.force = (f.force ?? 0) + (force - (f.force ?? 0)) * Math.min(1, dt * (eager > .5 ? 14 : 9)); f.climb += f.force * dt; f.y += f.climb * dt; if (f.capY !== null && f.y > f.capY) { f.y = f.capY; f.climb = Math.min(f.climb, 0); }      // the aim smoothed and followed gently, so the climb never flutters
        // Never into the ground, nor skimming it: held clear of what is under us, close at either side and coming up ahead. Lower and simpler where there is a roof over us.
        const tightRoof = f.capY !== null, keep = tightRoof ? 2.4 : 3.4, lean = tightRoof ? .5 : .36, reach = tightRoof ? 90 : 150; let least = -1e9;
        for (let d = 0; d < reach; d += d < 16 ? 2 : d < 60 ? 4 : 9) { const [px, pz, ph] = onWay(way.at + d); least = Math.max(least, f.world.surface(px, pz) + keep - (tightRoof ? Math.max(0, d - 8) : d) * lean); if (tightRoof && d < 40) { const [bx, bz] = ahead(ph); for (const o of [-4.5, 4.5]) least = Math.max(least, Math.min(f.capY + 2.5, f.world.surface(px - bz * o, pz + bx * o) + 2 - Math.max(0, d - 8) * lean)); } if (!tightRoof && d < 60) { const [bx, bz] = ahead(ph); for (const o of [-5, 5]) least = Math.max(least, f.world.surface(px - bz * o, pz + bx * o) + 2.2 - d * lean); } }
        if (f.y < least) { f.y = least; f.climb = Math.max(f.climb, 2); }      // never into the ground
    }
    if (!inSpace && f.phase === 'cruise' && !lift) ROOMS.ride(dt);
    // Looking almost level, so the horizon and the mountains stay in view. Nose up to leave, as in the game.
    if (inSpace) f.look = f.roll = 0;
    else { const look = -.03 + (f.gaze || 0) + .07 * (f.below || 0) - .11 * f.high + (f.tilt = (f.tilt || 0) + ((f.climb < 0 ? Math.max(-.15, f.climb * .026) : Math.min(.4, .9 * Math.atan2(f.climb + .25 * Math.max(0, f.force || 0), Math.max(20, f.speed)))) - (f.tilt || 0)) * Math.min(1, dt * 3.5)); f.level = (f.level ?? look) + (look - (f.level ?? look)) * Math.min(1, dt * (1.35 + 1.5 * smooth(3, 11, f.climb)));      // the nose comes up with the climb
        f.look = mix(f.level * landing, 1.48, nose); f.roll += (clamp(turn * f.speed * 1.7, -.2, .2) * (1 - nose) - f.roll) * Math.min(1, dt * 1.4); }
    f.ground = inSpace ? 0 : lift ? 1 - smooth(.97, 1, nose) : landing; f.stars = inSpace ? 0 : lift ? 1 - smooth(0, .3, zoom) : landing;

    below(dt); f.stars *= 1 - f.below;
    // The sky, from the back to the front.
    const [a, b, t] = f.world.country(f.x, f.z), K = t < .5 ? a : b;
    f.glow = (f.glow || 0) + ((K.aurora && f.phase === 'cruise' ? 1 : 0) - (f.glow || 0)) * Math.min(1, dt * (K.aurora ? .12 : .2));
    if (!inSpace) { if (!lift) { f.sky0 += wrap(f.heading - f.sky0) * Math.min(1, dt * .05); if (!f.below) shootingStar(dt); } for (const m of f.moons) if (m.only) { const [P, Q, t] = f.world.leg(-f.z), want = f.below > .5 ? 0 : (P.parent === m.only ? 1 - t : 0) + (Q.parent === m.only ? t : 0); m.k += (want - m.k) * Math.min(1, dt * .4); if (m.k > .02) hanging(m.az, m.el - .5 * (1 - m.k), m.r, m, m.k * landing, f.time * m.spin); } else hanging(m.az, m.swing ? m.mid + m.swing * Math.sin(f.time * .016 + m.q) : m.el, m.r, m, (lift ? 1 - smooth(.6, 1, nose) : landing) * (1 - f.below) * (1 - (f.fullMoon || 0)), f.time * m.spin); if (!lift && !(landing < 1 && f.came)) aurora(f.glow * (1 - f.below)); }      // the aurora after the moons, so it hangs in front of them
    if (lift && zoom > 0) { // straight up and away: the stars stretch out
        const sp = Math.sin(f.look), cp = Math.cos(f.look); f.travel = (f.travel || 0) + dt * mix(2, 150, zoom); streaks([right, [-ax * sp, cp, -az * sp], [ax * cp, sp, az * cp]], f.travel, zoom, smooth(0, .3, zoom));
    }
    if (inGate) { f.travel += dt * 190; streaks(axes, f.travel, 1, smooth(0, .25, f.since) * smooth(2.4, 1.7, f.since)); passers.fill([]); }
    else if (inSpace || landing < 1 && f.came) {
        const q = inSpace ? f.since : SPACE, fast = 1 - smooth(1.5, 7, q), down = smooth(10, SPACE, q), e = Math.max(fast, down * .8);
        const u0 = clamp((q - 7) / (SPACE - 7), 0, 1), ease = .16, u = (u0 - ease * (1 - Math.exp(-u0 / ease))) / (1 - ease * (1 - Math.exp(-1 / ease))), bank = -f.side * smooth(.35, .85, u), cb = Math.cos(bank), sb = Math.sin(bank), R0 = axes[0], U0 = axes[1]; // rolling level as we come down
        axes[0] = R0.map((v, i) => v * cb + U0[i] * sb); axes[1] = U0.map((v, i) => v * cb - R0[i] * sb);
        streaks(axes, f.travel, e, 1 - landing * (inSpace ? 0 : 1));
        const far = 112 + 900 * Math.pow(1 - smooth(2, 12.5, q), 2.6), shown = smooth(2.5, 5.5, q) * (inSpace ? 1 : 1 - landing), C0 = approachAt(mix(u, u * u, .35), [0, 0, far], f.side);
        const D = Math.hypot(...C0), nearer = clamp((f.lastD ?? D) - D, 0, 150 * dt); f.lastD = inSpace ? D : undefined; f.gap = D; f.under = Math.atan2(-C0[1], C0[2]); f.travel += Math.max(dt * Math.max(150 * fast, 45 * down * down), nearer) * landing;      // the stars run by as fast as the planet nears
        const balls = f.orbits.map(m => ({ C: moonAt(C0, f.globe, m, f.time), R: BALL * m.r, P: m.P })); balls.push({ C: C0, R: BALL, P: f.globe });
        for (const b of balls.sort((p, q) => Math.hypot(...q.C) - Math.hypot(...p.C))) globe(b.C, b.R, b.P, shown, f.time * .05, axes);
        if (!inSpace && !lift) aurora(f.glow * (1 - f.below));      // coming down, the aurora still hangs in front of the moons
        if (inSpace && !f.field) { // what we will meet on the way: asteroids hanging still among the stars, or a ship or two
            f.field = []; const side = rand() < .5 ? -1 : 1; if (rand() < .6) for (let i = 0; i < 30; i++) { const a = rand() * TAU, r = 1.9 + rand() * 11; f.field.push({ m: asteroids[i % 4], x: Math.cos(a) * r, y: Math.sin(a) * r * .8, z: 17 + i * 3.1 + rand() * 3, s: .12 + Math.pow(rand(), 2) * .6, ink: i % 4 ? INK.g : INK.y, spin: (rand() - .5) * .5, at: rand() * TAU }); }
            else if (rand() < .3) f.passer = { m: 'starCruiser', side, n: 1, s: .95, ink: INK.w }; else { const kit = FLEET.deal('ship'); f.passer = { m: kit.m, side, n: kit.most > 1 && rand() < .5 ? 2 : 1, s: kit.s * 1.15, ink: INK[kit.inks[0]] }; }
        }

    }
    mountains((inSpace ? 0 : lift ? 1 - smooth(.9, 1, nose) : landing) * (1 - (f.below || 0)));      // gone once under water: the surface shuts out the far ranges
    // Something else out there, going its own way.
    const list = [];
    if (inSpace && !inGate) {
        const K = 4, cu = Math.cos(f.under), su = Math.sin(f.under);      // asteroids lie along the line to the planet, so one movement brings all of it nearer
        for (const q of f.field || []) { const z = f.gap - q.z; if (z < .5 || z > 125) continue; const Y = (q.y * cu - z * su) * K, Z = (q.y * su + z * cu) * K, X = q.x * K, k = smooth(4.5, 7.5, f.since) * smooth(125, 85, z) * smooth(8, 15, f.gap); list.push({ m: q.m, x: f.x + ax * Z - az * X, y: f.y + Y, z: f.z + az * Z + ax * X, yaw: q.at + f.time * q.spin, tip: f.time * q.spin * .6, s: q.s * K, ink: q.ink, bright: k }); }
        const P = f.passer, u = (f.since - 6) / 11; if (P && u > 0 && u < 1) for (let i = 0; i < P.n; i++) { const along = mix(250, 45, u) + (i ? 9 : 0), off = P.side * mix(-70, 95, u) + (i === 1 ? 15 : i === 2 ? -15 : 0); list.push({ m: P.m, x: f.x + ax * along - az * off, y: f.y + mix(-16, 12, u) + i, z: f.z + az * along + ax * off, yaw: f.heading + P.side * 2.2, tip: .05, s: P.s, step: 0, ink: P.ink, bright: smooth(0, .15, u) * smooth(1, .88, u) }); }
        passers.fill(list.filter(q => q.bright > .05));
    }

    look();
    if (!inSpace) {
        if (f.phase === 'cruise') { f.nextHerd -= dt; if (f.nextHerd < 0 && !(way.at < stage.hush)) f.nextHerd = herd() ? 15 + rand() * 18 : 1.5; f.nextFlock -= dt; if (f.nextFlock < 0) { flock(K); f.nextFlock = 13 + rand() * 24; } f.nextShip -= dt; if (f.nextShip < 0 && !(way.at < stage.hush)) { callShip(); f.nextShip = 70 + rand() * 90; } f.nextGiant -= dt; if (f.nextGiant < 0 && !f.giant && !(way.at < stage.hush) && !(stage.titan && stage.titan.d < 1300)) f.nextGiant = callGiant() ? (K.spook || K.magma ? 85 : 130) + rand() * (K.spook || K.magma ? 60 : 100) : 2.5;
            if ((f.dragon -= dt) < 0 && !f.giant && !(way.at < stage.hush) && !stage.gate) { if (callGiant('dragon')) { f.noDragon = 0; f.dragon = 260; f.nextGiant = Math.max(f.nextGiant, K.magma ? 20 : 60); } else f.dragon = .7; }
            f.nextVista -= dt; if (f.nextVista < 0 && !stage.gate && !within(way.at, way.at + f.speed * 26)) { f.vista = 21; f.nextVista = 190 + rand() * 120; } }
        f.vista = Math.max(0, f.vista - dt); f.high += ((f.vista > 0 && !f.world.depth(f.x, f.z - 700) && !f.world.depth(f.x, f.z) && !tight && gate > 600 ? 1 : 0) - f.high) * Math.min(1, dt * .28); parties(dt);
        moveHerds(dt); moveFlocks(dt); f.mist = (f.mist || 0) + ((K.mist ? 1 : 0) - (f.mist || 0)) * Math.min(1, dt * .35); f.reach = (f.reach || 1) + ((K.reach || 1) - (f.reach || 1)) * Math.min(1, dt * .25); if (f.mist > .02) swamp(f.mist * landing); const far = [], close = moveShips(dt, far); stage.step(dt, K, close, far); leaving(dt, close); passers.fill(close); titans.fill(far); landmarks.freshen(); bigMarks.freshen();      // dancers, mill wheels and the like go on moving between one square of ground and the next
    }
    near.follow(f.world, f.x, f.z); sheet.follow(f.world, f.x, f.z); caveFollow(f);
    const airs = { rain: { ink: [.45, .8, 1], drift: [.8, -38, .5], carry: .75, n: 9000, size: 3, lines: 2, strong: 1.25, box: [70, 64, 70] }, snow: { ink: [1, 1, 1], drift: [2.2, -4.6, 1.2], carry: .82, n: 10500, size: 3.8, lines: 1, strong: 1.5, box: [84, 52, 84] }, embers: { ink: [1, .45, .1], drift: [1.2, 1.8, .5], carry: .4, n: 1500, size: 1, strong: .75, box: [130, 80, 130] }, spores: { ink: [.55, 1, .45], drift: [.4, 1.1, .3], carry: .5, n: 1600, size: 3, strong: 1, box: [70, 30, 70] }, glitter: { ink: [.75, .95, 1], drift: [.5, -.7, .3], carry: .6, n: 2600, size: 2.4, strong: 1.1, box: [70, 30, 70] }, motes: { ink: [.8, .5, 1], drift: [.3, .35, .2], carry: .5, n: 1500, size: 2.4, strong: .9, box: [70, 30, 70] }, caveEmbers: { ink: [1, .5, .1], drift: [1, 2.2, .5], carry: .4, n: 1500, size: 2.6, strong: 1, box: [70, 30, 70] } }, A = airs[K.air]; const roofed = f.airName !== 'caveEmbers' && f.airName !== 'spores' && [0, 70, 150].some(d => { const [x, z] = onWay(way.at + d); return f.world.caved(x, z) > .02; }), want = A && !(roofed && !K.cave) && f.phase === 'cruise' && (!K.showers || (f.time + 180 + noise(f.time / 400, 0, 31) * 60) % 240 < 85) && (f.airName === K.air || !(f.air > .05)) ? 1 : 0; f.air = (f.air || 0) + (want - (f.air || 0)) * Math.min(1, dt * (want ? .09 : roofed ? 2.4 : .75)); if (A && (f.airName === K.air || !(f.air > .05))) { f.airKind = A; f.airName = K.air; } const eye = [f.x, f.y, f.z], was = f.was || eye; f.was = eye; f.blown ||= [0, 0, 0]; if (f.airKind) for (let i = 0; i < 3; i++) { const go = eye[i] - was[i], B = f.airKind.box[i]; f.blown[i] = (f.blown[i] + f.airKind.drift[i] * dt - (Math.abs(go) < 9 ? go * (1 - f.airKind.carry) : 0)) % B; }      // flakes are mostly carried along with us
    f.weather = f.air > .02 && f.airKind ? { ...f.airKind, drift: f.blown, bright: Math.min(1, f.air * 2.5) * f.airKind.strong, n: Math.round(f.airKind.n * f.air) } : null;      // fewer flakes as it eases, not dimmer ones
}

function camera(width, height) {
    const f = flight, sy = Math.sin(f.heading), cy = Math.cos(f.heading), sp = Math.sin(f.look), cp = Math.cos(f.look), F = [sy * cp, sp, -cy * cp], R0 = [cy, 0, sy], U0 = [-sy * sp, cp, cy * sp], cr = Math.cos(f.roll), sr = Math.sin(f.roll);
    const R = R0.map((v, i) => v * cr + U0[i] * -sr), U = U0.map((v, i) => v * cr + R0[i] * sr), n = .3, fr = 4000, t = 1 / Math.tan(49.3 * Math.PI / 360), q = t * height / width, A = (fr + n) / (n - fr), B = 2 * fr * n / (n - fr);
    return new Float32Array([R[0] * q, U[0] * t, -F[0] * A, F[0], R[1] * q, U[1] * t, -F[1] * A, F[1], R[2] * q, U[2] * t, -F[2] * A, F[2], 0, 0, B, 0]);
}
function show() {
    const f = flight, [w, h] = draw.size;
    draw.frame({ view: camera(w, h), eye: [f.x, f.y, f.z], floor: f.floor, tall: f.landRise = clamp((f.landRise ?? 1) + (caveRoof.on ? -.02 : .01), 0, 1), land: f.land.map(v => v * .6), ground: f.ground, stars: f.stars, time: f.time, light: f.opening ?? 1, near, roof: caveRoof.on ? caveRoof : null, sheet, below: f.below || 0, murk: f.murk || 0, slip: f.time - (f.slipT ?? -9) < .1 ? f.slip : null, tear: f.time - (f.tearT ?? -9) < .1 ? f.tear : null, sky, loose, weather: f.weather,
        groups: f.phase === 'space' || f.phase === 'gate' ? [{ group: passers, fade: [500, 900, .5] }] : [{ group: titans, fade: [2100, 2600, .85], lit: f.ground, keep: true }, { group: passers, fade: [420 * Math.min(1, REACH.v), 560 * Math.min(1, REACH.v), .8], wide: 760 * Math.min(1, REACH.v), lit: f.ground }, { group: scenery, fade: [...FADES.scene().slice(0, 2), .7], wide: FADES.scene()[2], lit: f.ground }, { group: animals, fade: [300 * Math.min(1, REACH.v), 420 * Math.min(1, REACH.v), .8], wide: 600 * Math.min(1, REACH.v), lit: f.ground }, { group: landmarks, fade: [420 * REACH.v, 590 * REACH.v, .75], wide: 790 * REACH.v, lit: f.ground }, { group: caveMarks, fade: [420 * REACH.v, 590 * REACH.v, .75], wide: 790 * REACH.v, lit: f.ground }, { group: roomSet, fade: [430, 600, .8], wide: 700, lit: f.ground }, { group: bigMarks, fade: [440 * REACH.v, 600 * REACH.v, .75], wide: 790 * REACH.v, lit: f.ground, keep: true }].filter(() => f.ground > .05) });
}

// ---------- The music ----------
// Our own synth pieces, made by tools/synth: sequencers, brass and space rock in the old analogue way.
const SYNTH = ['elvira', 'doppler', 'eventHorizon', 'bossFight', 'tidalStrings', 'engineVoid', 'ironWaltz', 'ionDrift', 'pixelMachine', 'octaveRun', 'sandWarp'];
const TUNES = ['satie', 'pachelbel', 'morningmood', 'mozart', 'aquarium', 'alhambra', 'sarabande', 'waltzflowers'];
// Two players, so each track fades into the next over its last few seconds, with no silence between.
const OWN_ENDING = new Set(['elvira', 'doppler', 'eventHorizon', 'bossFight', 'pixelMachine', 'ionDrift', 'ironWaltz', 'engineVoid', 'tidalStrings']);      // tracks with an ending of their own: no crossfade, the next waits until they finish
const XFADE = 8, music = { on: kept('sound') === '1', decks: [new Audio(), new Audio()], list: [], gap: 0, level: .7 }; music.player = music.decks[0]; music.player.volume = music.level;
const SPEAKER = on => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z"/>' + (on ? '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>') + '</svg>';
function label() { $('music').textContent = !music.on ? 'Music off' : music.started ? 'Music on' : 'Click for music'; $('speaker').innerHTML = SPEAKER(music.on && (music.started || music.from === 'spotify')); }
const $ = id => document.getElementById(id);
function play() { if (music.from === 'spotify') return Promise.resolve(); return music.player.play().then(() => { music.started = true; label(); }, label); }
function nextTune(fade) {
    const set = music.from === 'synth' ? SYNTH : TUNES; if (!music.list.length) { music.list = set.map(t => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map(t => t[1]); if (music.list[0] === music.now) music.list.push(music.list.shift()); }
    const old = music.player, deck = music.decks[old === music.decks[0] ? 1 : 0]; if (music.fading) { music.fading.from.pause(); music.fading = null; }
    if (fade && music.on && !old.paused) { music.fading = { from: old, at: performance.now() }; deck.volume = 0; } else { old.pause(); deck.volume = music.level; }
    music.player = deck; music.now = music.list.shift(); deck.preload = music.on ? 'auto' : 'none'; deck.src = 'music/' + (music.from === 'synth' ? 'synth/' : '') + music.now + '.ogg'; if (music.on) play();
}
function hush() { for (const d of music.decks) d.pause(); music.fading = null; music.player.volume = music.level; }
// The crossfade: start the next track as this one nears its end, and slide the two volumes across.
setInterval(() => { const F = music.fading, p = music.player;
    if (F) { const k = Math.min(1, (performance.now() - F.at) / (XFADE * 1000)); F.from.volume = music.level * (1 - k); p.volume = music.level * k; if (k >= 1) { F.from.pause(); music.fading = null; } }
    else if (music.on && music.from !== 'spotify' && !p.paused && isFinite(p.duration) && p.duration > 2 * XFADE && p.duration - p.currentTime < XFADE && !OWN_ENDING.has(music.now)) nextTune(true); }, 50);
for (const d of music.decks) d.onended = d.onerror = e => { if (e.target !== music.player) return; clearTimeout(music.gap); music.gap = setTimeout(nextTune, 500); };
function toggle() { if (!music.on) { music.on = true; keep('sound', '1'); play(); label(); return; } if (!music.started) { play(); return; } music.on = false; keep('sound', '0'); hush(); label(); }
$('music').onclick = e => { e.stopPropagation(); toggle(); }; $('speaker').onclick = e => { e.stopPropagation(); if (music.from !== 'spotify') toggle(); }; label();
$('tune').onclick = e => { e.stopPropagation(); clearTimeout(music.gap); const was = music.on; music.on = true; keep('sound', '1'); nextTune(was); label(); };
$('volume').oninput = e => { music.level = e.target.value / 100; if (!music.fading) music.player.volume = music.level; keep('volume', e.target.value); };
// Browsers keep a page silent until it is clicked or a key is pressed.
// When the browser holds the music back until a click, only the music controls (the speaker, the music button, M) start it: no other click does.
// Or a Spotify playlist instead, in its own little player in the corner, which hides with the panel and keeps playing.
// Full songs need Spotify Premium and being logged in to Spotify in this browser; otherwise Spotify plays short previews.
music.from = 'classical';
const spotLink = t => { const m = /(playlist|album|artist|track|show|episode)[/:]([A-Za-z0-9]{10,})/.exec(t || ''); return m && m[1] + '/' + m[2]; };
function askPlaylist() { const t = prompt('Paste a Spotify playlist link (in Spotify: Share, then Copy link):', kept('spotify') ? 'https://open.spotify.com/' + kept('spotify') : ''); if (t === null) return !!kept('spotify'); const l = spotLink(t); if (!l) { alert('That doesn\'t look like a Spotify link.'); return !!kept('spotify'); } keep('spotify', l); $('spot').innerHTML = ''; return true; }
function source(from) { if (from === 'spotify' && !kept('spotify') && !askPlaylist()) from = 'classical'; music.from = from; $('source').value = from; keep('source', from); const sp = from === 'spotify';
    for (const id of ['music', 'tune', 'volume']) $(id).hidden = sp; $('playlist').hidden = !sp; $('spot').hidden = !sp;
    if (sp) { hush(); if (!$('spot').firstChild) $('spot').innerHTML = `<iframe src="https://open.spotify.com/embed/${kept('spotify')}?theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="eager" title="Spotify"></iframe>`; }
    else { $('spot').innerHTML = ''; const set = from === 'synth' ? SYNTH : TUNES; if (!set.includes(music.now)) { music.list = []; clearTimeout(music.gap); nextTune(); } else if (music.on && music.started) play(); } label(); }
$('source').onchange = e => source(e.target.value);
$('playlist').onclick = e => { e.stopPropagation(); if (askPlaylist()) source('spotify'); };
if (kept('source') === 'spotify' && kept('spotify')) source('spotify'); else if (kept('source') === 'synth') source('synth');

// ---------- The page ----------
const scaleOfScreen = () => Number(options.get('scale')) || devicePixelRatio || 1;
const fit = () => draw.resize(Math.round(innerWidth * scaleOfScreen()), Math.round(innerHeight * scaleOfScreen()));
addEventListener('resize', fit); fit();
begin(options.has('seed') ? Number(options.get('seed')) : Math.floor(Math.random() * 1e9), options.has('planet') ? Number(options.get('planet')) % PLANETS.length : undefined);
let last = 0, held = options.has('hold'); if (!held) nextTune();
// The frame rate, shown on the panel: frames in the last second, and the slowest frame among them.
const fps = { n: 0, worst: 0, at: 0 };
function tick(now) { requestAnimationFrame(tick); if (held) return; const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; if (last) { fps.n++; fps.worst = Math.max(fps.worst, now - last); if (now - fps.at > 1000) { $('fps').textContent = Math.round(fps.n * 1000 / (now - fps.at)) + ' fps · slowest ' + Math.round(fps.worst) + ' ms'; fps.n = 0; fps.worst = 0; fps.at = now; } } last = now; if (!innerWidth || !innerHeight) return; if (!paused) { flight.opening = smooth(0, 4, flight.time); step(dt); } show(); }
requestAnimationFrame(tick);

// ---------- The controls ----------
// Everything is on one strip along the bottom, which fades away with the pointer.
function keep(k, v) { try { localStorage.setItem('drift1-' + k, v); } catch {} }
function kept(k) { try { return localStorage.getItem('drift1-' + k); } catch { return null; } }
// Straight there through a stargate, no crossing: the same as flying through one of the stone rings.
function jump(planet) { const f = flight; if (f.phase !== 'cruise') { f.queued = () => jump(planet); return; } stage.gate = null; stage.hush = 0; f.next = planet; arrive(); f.travel = f.travel || 0; f.y = arrivalHeight(); change('gate'); }
// The land we are going to next, and in how many seconds the crossing into it begins (none when we stay for good).
function upcoming() { const f = flight, W = f.world, u = -f.z, q = W.fronts.find(q => q.u + q.wide > u);
    if (q) return { to: q.to, now: u > q.u - q.run, eta: Math.max(0, (q.u - q.run - u) / Math.max(10, f.speed)) };
    if (f.upNext === undefined || f.upNext === W.index) f.upNext = shuffled(W.index); return { to: f.upNext, eta: null }; }
// Next land: a stargate rises out of the ground a little way ahead, and through it we go to the next land.
function nextGate() { const f = flight; if (f.phase !== 'cruise') { f.queued = nextGate; return; } const to = upcoming().to; f.upNext = undefined;
    if (stage.gate && stage.gate.s > way.at + 60) { stage.gate.dest = to; return; }
    for (const [from, till, loose] of [[440, 760, false], [440, 900, true]]) { const p = ODD.ring({ from, till, to, rise: true, loose }); if (p) return; }
    jump(to); }
// The Distance slider: how far out trees, rocks and landmarks are drawn, 50% to 400%; animals and passing sights are only ever drawn nearer, never further.
{ const set = v => { REACH.v = v / 100; near.span = Math.min(480, 2 * Math.round(66 * Math.max(1, REACH.v))); near.forget(); $('reach').value = v; $('reachOut').textContent = v + '%'; flight.patchAt = null; }; set(Number(kept('reach')) || 100); $('reach').oninput = e => { set(Number(e.target.value)); keep('reach', e.target.value); }; }
let paused = false; function pause(on = !paused) { paused = on; $('pause').textContent = paused ? 'Resume' : 'Pause'; }
function go(planet) { // the land ahead begins to turn into this, or into whatever comes next
    const W = flight.world, last = W.fronts.find(q => q.u > -flight.z + 620); turnTo(planet ?? (last ? last.to : pick(W.fronts.length ? W.fronts[W.fronts.length - 1].to : W.first)), true);
}
// A land's button: click to jump there through a stargate; right-click or shift-click to fly there the long way, seeing the land change ahead.
function flyTo(planet) { const f = flight; if (f.world.index === planet) return; f.upNext = planet; if (!f.world.fronts.some(q => q.u > -f.z && q.to === planet)) go(planet); }
PLANETS.forEach((P, i) => { if (P.off) return; const b = document.createElement('button'); b.type = 'button'; b.textContent = P.name; b.dataset.i = i; b.title = 'Click: stargate there. Right-click: fly there'; b.style.setProperty('--ink', 'rgb(' + INK[P.ink].map(v => Math.round(90 + v * 165)) + ')'); b.onclick = e => e.shiftKey ? flyTo(i) : jump(i); b.oncontextmenu = e => { e.preventDefault(); flyTo(i); }; $('planets').append(b); });
$('next').onclick = () => nextGate(); $('pause').onclick = () => pause();
$('stay').onchange = e => { STAY = Number(e.target.value) || Infinity; if (STAY === Infinity && stage.gate && stage.gate.dest === undefined) { stage.props = stage.props.filter(q => !q.gate); stage.gate = null; stage.hush = 0; } { const W = flight.world, u = -flight.z, i = W.fronts.findIndex(q => q.u - q.run > u + 2200); if (i >= 0) { W.renew(W.fronts[i].u - W.fronts[i].run - 130); W.fronts.length = i; } } keep('stay', e.target.value); };
$('pace').onchange = e => { PACE = Number(e.target.value); keep('pace', e.target.value); };
for (const id of ['stay', 'pace']) { const v = kept(id); if (v !== null && !options.has(id === 'pace' ? 'speed' : 'stay') && [...$(id).options].some(o => o.value === v)) { $(id).value = v; $(id).onchange({ target: $(id) }); } }
{ const v = kept('volume'); if (v !== null) { $('volume').value = v; music.level = v / 100; music.player.volume = music.level; } }
$('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
setInterval(() => { if (!flight.world) return; const here = flight.world.index, n = upcoming(), gate = stage.gate && stage.gate.dest !== undefined; [...$('planets').children].forEach(b => { const i = +b.dataset.i; b.classList.toggle('here', i === here); b.classList.toggle('next', i === n.to); });
    const name = PLANETS[n.to].name, t = Math.round(n.eta || 0); $('upnext').textContent = gate ? 'Stargate to ' + name + ' ahead' : n.now ? 'Crossing into ' + name : n.eta === null ? 'Next: ' + name : 'Next: ' + name + ' in ' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }, 500);
let quiet = 0, where = ''; const root = document.documentElement;
const rest = () => { if ($('panel').matches(':hover') || $('spot').matches(':hover') || document.activeElement?.tagName === 'SELECT') quiet = setTimeout(rest, 1500); else root.classList.add('still'); };
const wake = () => { clearTimeout(quiet); root.classList.remove('still'); quiet = setTimeout(rest, 3000); }; wake();
addEventListener('mousemove', e => { const p = e.screenX + ',' + e.screenY; if (p !== where) { where = p; wake(); } });
addEventListener('mousedown', wake); $('panel').addEventListener('focusin', wake);
$('panel').addEventListener('change', e => e.target.blur()); $('panel').addEventListener('click', e => { if (e.target.tagName === 'BUTTON') e.target.blur(); });
document.addEventListener('fullscreenchange', () => { $('full').textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; wake(); });
addEventListener('keydown', e => { if (e.key === 'n') nextGate(); if (e.key === ' ' || e.key === 'p') { e.preventDefault(); pause(); } if (e.key === 'm' && (music.started || !music.on) && music.from !== 'spotify') toggle(); });   // N: on to the next biome. M: music
