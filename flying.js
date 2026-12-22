'use strict';
// What the banners say.
const BANNERS = ['HELLO DOWN THERE', 'WISH YOU WERE HERE', 'NICE DAY FOR IT', 'LOOK UP', 'MARRY ME?'];
// Letters as line strokes in a box 0..1 wide and high.
const BANNER_LETTERS = (() => { const P = [[0, 0], [0, 1], [1, 1], [1, .5], [0, .5]]; return {
    A: [[[0, 0], [.5, 1], [1, 0]], [[.25, .5], [.75, .5]]], C: [[[1, 1], [0, 1], [0, 0], [1, 0]]], D: [[[0, 0], [0, 1], [.6, 1], [1, .7], [1, .3], [.6, 0], [0, 0]]],
    E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, .5], [.7, .5]]], F: [[[1, 1], [0, 1], [0, 0]], [[0, .5], [.7, .5]]], H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .5], [1, .5]]],
    I: [[[.5, 0], [.5, 1]], [[.2, 1], [.8, 1]], [[.2, 0], [.8, 0]]], K: [[[0, 0], [0, 1]], [[1, 1], [0, .45], [1, 0]]], L: [[[0, 1], [0, 0], [1, 0]]],
    M: [[[0, 0], [0, 1], [.5, .5], [1, 1], [1, 0]]], N: [[[0, 0], [0, 1], [1, 0], [1, 1]]], O: [[[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]]], P: [P],
    R: [P, [[.4, .5], [1, 0]]], S: [[[1, 1], [0, 1], [0, .5], [1, .5], [1, 0], [0, 0]]], T: [[[0, 1], [1, 1]], [[.5, 1], [.5, 0]]], U: [[[0, 1], [0, 0], [1, 0], [1, 1]]],
    W: [[[0, 1], [.25, 0], [.5, .5], [.75, 0], [1, 1]]], Y: [[[0, 1], [.5, .5], [1, 1]], [[.5, .5], [.5, 0]]], '?': [[[0, .75], [0, 1], [1, 1], [1, .55], [.5, .4], [.5, .2]], [[.5, .06], [.5, 0]]] }; })();
// Biplanes, now and then over the lived-in lands. One crosses ahead of us, or a pair or three in a V; one may tow a banner;
// sometimes one comes straight at us high up and roars overhead; sometimes one loops the loop, leaving a smoke ring behind it.
// Their crossing is timed by how far off we are, so they are always crossing in front of us whatever our speed.
const PLANE_INKS = [[1, .33, .28], [1, .82, .3], [.4, .9, 1], [.95, .95, .95], [1, .55, .2]];
QUIET.biplane = { off: [0, 18], r: 2, tall: 3, slope: 2, sight: 460, again: 420, weight: .5,      // seldom: at most one every seven minutes
    make(p) {
        const W = flight.world, roll = rand(), mode = QUIET.biplane.force || (roll < .22 ? 'over' : roll < .42 ? 'loop' : 'cross'), n = mode === 'cross' ? (rand() < .55 ? 1 : rand() < .6 ? 2 : 3) : 1, ink = any(PLANE_INKS);
        const [ax, az] = ahead(p.h), dir = side(), tilt = (rand() - .5) * .7, c = Math.cos(tilt), s = Math.sin(tilt), dx = -az * dir * c + ax * s, dz = ax * dir * c + az * s;      // across our way, a little askew
        Object.assign(p, { mode, dx, dz, R: 11, banner: mode === 'cross' && n === 1 && rand() < .4, smoke: mode === 'loop' || n > 1 && rand() < .45, trails: [], to: p.s + (mode === 'over' ? 0 : 160) }); if (p.banner) { p.msg = any(BANNERS); p.len = Math.max(15, 3 + p.msg.length * 1.15); }
        let high = -1e9; if (mode === 'over') { for (let d = -260; d <= 220; d += 20) { const [x, z] = onWay(p.s + d); high = Math.max(high, W.surface(x, z)); } p.lane = side() * between(6, 12); p.start = p.s + 220; p.sky = skyway(d => { const [x, z, h] = onWay(p.start - d), [a, b] = ahead(h); return [x - b * p.lane, z + a * p.lane, -a, -b]; }, 0, 520, 10, 10); }
        else for (let d = -150; d <= 150; d += 15) high = Math.max(high, W.surface(p.x + dx * d, p.z + dz * d));
        if (mode !== 'over') p.sky = skyway(d => [p.x + dx * d, p.z + dz * d, dx, dz], -260, 260, n > 1 ? 24 : 10, 10); p.H = high + 12 + (mode === 'over' ? 0 : skyHeight() * .6); if (high - p.y > 60) return false;
        const back = [[0, 0], [-11, 15], [-11, -15]];      // wingmen well clear of the leader's wingtips
        p.items = back.slice(0, n).map(([b, l]) => ({ m: 'biplane', x: p.x, y: p.H, z: p.z, s: 2.1, yaw: 0, tip: 0, step: rand(), ink: n > 1 ? PLANE_INKS[(PLANE_INKS.indexOf(ink) + (b ? (l > 0 ? 1 : 3) : 0)) % PLANE_INKS.length] : ink, b, l, show: false }));
    },
    tick(p, k, dt) {
        const f = flight, W = f.world, gap = p.s - way.at, R = p.R;
        let x, y, z, yaw, tip = 0, fx, fz;
        if (p.mode === 'over') { const sP = p.start - p.t * 30, [wx, wz, h] = onWay(sP), [ax, az] = ahead(h); x = wx - az * p.lane; z = wz + ax * p.lane; yaw = h + Math.PI; fx = -ax; fz = -az; p.along = p.t * 30; if (sP < way.at - 60) p.to = 0; }
        else { let L = (125 - gap) * .62; fx = p.dx; fz = p.dz; yaw = Math.atan2(fx, -fz); let up = 0;
            if (p.mode === 'loop') { const T = TAU * R, L0 = -60; if (L > L0 && L < L0 + T) { const a = (L - L0) / R; up = R * (1 - Math.cos(a)); L = L0 + R * Math.sin(a); tip = a; } else if (L >= L0 + T) L -= T; }
            x = p.x + fx * L; z = p.z + fz * L; y = up; p.along = L; }
        // How high: clear of the ground under it and just ahead of it, and low enough in the sky for us to see it; eased, and held still while it loops.
        { const d = Math.hypot(x - f.x, z - f.z), clear = p.sky(p.along), view = p.mode === 'over' ? f.y + 9 + d * .06 : f.y + 4 + d * .085, want = Math.max(clear, view);
            p.ease = (p.ease ?? 1) + ((tip ? 0 : 1) - (p.ease ?? 1)) * Math.min(1, dt * 2); p.own = p.own === undefined ? want : mix(p.own, want, Math.min(1, dt * .7 * p.ease)); p.Y = aloft(p.own, clear); y = (p.mode === 'over' ? 0 : y) + p.Y + Math.sin(p.t * .6) * .6; }
        const nx = -fz, nz = fx;      // the plane's left-right, flat
        for (const q of p.items) { const lead = q.b === 0, b = q.b * (p.mode === 'loop' ? 0 : 1); q.x = x + fx * b + nx * q.l; q.z = z + fz * b + nz * q.l; q.y = y - (lead ? 0 : .6) + Math.sin(p.t * .9 + q.l) * .25; q.yaw = yaw; q.tip = tip; q.step = (q.step + dt * 3.6) % 1; q.show = true; q.fade = smooth(0, 1.2, p.t); }
        // Smoke: a trail of puffs from each tail, fading as it goes.
        if (p.smoke) { p.items.forEach((q, i) => { const T = p.trails[i] ||= []; const c = Math.cos(q.tip) * 4.8, tx = q.x - fx * c, ty = q.y - Math.sin(q.tip) * 4.8, tz = q.z - fz * c; if (!T.length || Math.hypot(tx - T[T.length - 1][0], ty - T[T.length - 1][1], tz - T[T.length - 1][2]) > 1.6) T.push([tx, ty, tz, p.t]); while (T.length && p.t - T[0][3] > 9) T.shift();
            const ink = p.mode === 'loop' ? INK.w : q.ink; for (let j = 1; j < T.length; j++) { const age = p.t - T[j][3], e = k * Math.max(0, 1 - age / 9) * .55, w = 1 + age * .5, sw = Math.sin(j * 1.7) * age * .12; loose.line([T[j - 1][0], T[j - 1][1] + sw, T[j - 1][2]], [T[j][0], T[j][1] + sw, T[j][2]], ink, e, w); } }); }
        // A banner on a tow line, rippling.
        if (p.banner) { if (!p.msg) { p.msg = any(BANNERS); p.len = Math.max(15, 3 + p.msg.length * 1.15); } const q = p.items[0], at = (back, up, side) => [q.x - fx * back + nx * side, q.y + up, q.z - fz * back + nz * side], flap = u => .25 * u + .35 * Math.max(0, u - .7), w = (u, v) => at(16.5 + u * p.len, -1.2 + (.5 - v) * 2.6 + Math.sin(u * 7 - p.t * 6) * flap(u), Math.sin(u * 5 - p.t * 5) * 2 * flap(u));
            // the tow rope runs back from under the tail with a slight sag to a knot, and a bridle splits from there to the top and bottom of the banner's front edge
            const knot = at(14.2, -1.2, 0), rope = u => at(4.6 + u * 9.6, -.45 - u * .75 - Math.sin(u * Math.PI) * .35, 0);
            for (let i = 0; i < 4; i++) loose.line(rope(i / 4), rope((i + 1) / 4), INK.w, k * .7, 1); loose.line(knot, w(0, 0), INK.w, k * .7, 1); loose.line(knot, w(0, 1), INK.w, k * .7, 1); const N = Math.round(p.len / 2); for (let i = 0; i < N; i++) { for (const v of [0, 1]) loose.line(w(i / N, v), w((i + 1) / N, v), p.items[0].ink, k * .9, 1.4); }
            loose.line(w(0, 0), w(0, 1), p.items[0].ink, k * .9, 1.4); loose.line(w(1, 0), w(1, 1), p.items[0].ink, k * .9, 1.4); // the message, laid out to read left to right from wherever we are watching
                const [rx, rz] = [Math.cos(flight.heading), Math.sin(flight.heading)], dir = -fx * rx - fz * rz > 0 ? 1 : -1, n = p.msg.length, cell = (1 - 2 / p.len) / n, from = 1 / p.len;
                for (let i = 0; i < n; i++) { const G = BANNER_LETTERS[p.msg[i]]; if (!G) continue; for (const stroke of G) for (let j = 0; j < stroke.length - 1; j++) {
                    const pt = ([gx, gy]) => { const along = from + (i + .15 + gx * .7) * cell; return w(dir > 0 ? along : 1 - along, .82 - gy * .64); }; loose.line(pt(stroke[j]), pt(stroke[j + 1]), INK.w, k * .85, 1.2); } } }
    } };
// Over the lands where people live, about as often as anything else there.
for (const c of ['prairie', 'forest', 'highland', 'savanna', 'coast', 'desert', 'canyon', 'snowwood', 'autumn', 'redwood', 'atoll', 'stacks', 'wetland', 'badlands']) if (LANDS[c]) LANDS[c] += ' biplane';

// The foot. Now and then, over any land with a sky, it comes down out of nowhere, squashes whatever was standing there, thinks about it, and goes away again.
{ let next = 300 + Math.random() * 400; const SKIN = [1.7, .6, .36];
  const level = (at, d) => { const W = flight.world, [,, h] = onWay(at.s), [tx, tz] = ahead(h + d * (Math.PI / 2 + .75)), g = [0, 14, 28, 42].map(u => Math.max(W.height(at.x + tx * u, at.z + tz * u), W.water(at.x + tx * u, at.z + tz * u))); return Math.max(...g) - Math.min(...g) < 3.2; };      // somewhere flat enough to see all its toes
  const stomp = () => { const f = flight, many = rand() < .35 ? 3 : 1; let dir = side();
      for (let i = 0; i < 40; i++) { const s = way.at + 520 + i * 7, off = dir * between(36, 48), at = spot(s, off, { r: 14, tall: 6, slope: 1.1, blind: i > 23 }) || spot(s, off, { r: 15, tall: 6, wet: true, blind: i > 23 }); if (!at || within(at.s - 170, at.s + 20) || (i < 32 && !level(at, dir))) { dir = -dir; continue; }
          const W = f.world, feet = []; for (let k = 0; k < many; k++) { const d = k % 2 ? -dir : dir, [x0, z0, h] = onWay(at.s + k * 95), [ax, az] = ahead(h), o = d * Math.abs(at.off), x = x0 - az * o, z = z0 + ax * o, w = W.height(x, z) < W.water(x, z); const yaw = h + d * (Math.PI / 2 + .75), [tx, tz] = ahead(yaw); feet.push({ m: d > 0 ? 'skyFootL' : 'skyFootR', x, z, y: 0, y0: w ? W.water(x, z) - 3 : Math.min(W.height(x, z), W.height(x + tx * 30, z + tz * 30)) - .6, wet: w, s: 2.2, yaw, ink: SKIN, step: 0, tip: 0, show: false, far: true, t: -1, s0: at.s + k * 95 }); }
          const victim = !feet[0].wet && { m: rand() < .6 ? 'phoneBox' : 'astronaut', x: at.x, z: at.z, y: at.y, s: 1.85, yaw: at.face, ink: INK.w, step: 0 }; if (victim) victim.ink = victim.m === 'phoneBox' ? INK.r : INK.w;
          return add({ ...at, kind: 'skyFoot', odd: true, sight: 380, far: true, items: victim ? [...feet, victim] : feet, bits: [], to: at.s + (many - 1) * 95 + 30,
              tick(p, k, dt) { for (const q of feet) { if (q.t < 0) { if (q.s0 - way.at < 210) { q.t = 0; q.show = true; } else continue; } const was = q.t; q.t += dt; const T = q.t, fall = clamp(T / .5, 0, 1), up = clamp((T - 3) / 1.5, 0, 1), press = T > .5 && T < 3 ? .05 * Math.sin((T - .5) * 9) * Math.exp(-(T - .5) * 2.2) : 0; q.y = q.y0 + 300 * (1 - fall * fall) + 320 * up * up; q.tip = -.14 * (1 - fall) - .3 * smooth(0, .5, up) + press; if (T > 4.6) q.show = false;
                      if (was < .5 && T >= .5) { if (victim && q === feet[0]) { victim.show = false; p.flat = victim; } f.jolt = f.time; for (let i = 0; i < 90; i++) { const a = rand() * TAU, v = 12 + rand() * 26, r = 10 + rand() * 9, [tx, tz] = ahead(q.yaw), u = rand() * 34 - 4; p.bits.push([q.x + tx * u + Math.cos(a) * r, q.y0 + 1.5, q.z + tz * u + Math.sin(a) * r, Math.cos(a) * v, (q.wet ? 16 : 7) + rand() * (q.wet ? 22 : 12), Math.sin(a) * v, 0, q.wet ? INK[p.K.wet] || INK.u : f.land]); } } }
                  for (const b of p.bits) { b[6] += dt; b[4] -= 26 * dt; b[0] += b[3] * dt; b[1] += b[4] * dt; b[2] += b[5] * dt; loose.line([b[0] - b[3] * .07, b[1] - b[4] * .07, b[2] - b[5] * .07], [b[0], b[1], b[2]], b[7], k * 1.2 * (1 - b[6] / 1.7), 1.7); } p.bits = p.bits.filter(b => b[6] < 1.7);
                  if (p.flat) { const v = p.flat, [ax, az] = ahead(v.yaw), g = (a, b) => { const x = v.x - az * a + ax * b, z = v.z + ax * a + az * b; return [x, W.height(x, z) + .15, z]; }, red = v.ink; for (const [a, b, c, d] of [[-1.6, -4.2, 1.6, -4.2], [1.6, -4.2, 1.6, 4.2], [1.6, 4.2, -1.6, 4.2], [-1.6, 4.2, -1.6, -4.2], [0, -3.4, 0, 3], [-1.6, -2, 1.6, -2], [-1.6, 0, 1.6, 0], [-1.6, 2, 1.6, 2]]) loose.line(g(a, b), g(c, d), red, k, 1.6); } } }, {}); }
      return false; };
  FRAME.push(dt => { const f = flight, [a, b, t] = f.world.country(f.x, f.z), K = t < .5 ? a : b; if (f.phase !== 'cruise' || K.cave || a.under || b.under) return; if ((next -= dt) < 0) next = !(way.at < stage.hush) && !stage.gate && stomp() ? 720 + rand() * 600 : 3;
      const j = f.time - (f.jolt ?? -9); if (j < .6 && j >= 0) f.roll += (rand() - .5) * .035 * (1 - j / .6); });
  window.STOMP = () => { next = 0; }; }
