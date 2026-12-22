'use strict';
// The bone storm: a whirling drum of bones and sand stands across our way. It parts just as we get to it; in the middle it is dead calm, and someone is having tea.
// Then it lets go: everything in it flies off ahead of us and snaps together, bone by bone, into a scorpion as high as a church, which rears, clashes its claws, stabs at us, and lets us through underneath.
// All of it goes by how far along we are, so that it happens in the same place however fast we fly.
(() => {
    const { share, BONE, FIRE, flame } = GRAVES, { place, add, star } = GRAND, LAND = GRAND.lands.find(L => L.share === share), SAND = [1, .42, .04], MID = 270, R = 84, HIGH = 128, BEAST = 720, LEN = 800, GO = 236;
    const level = (W, O) => { const h = [40, 140, 240, 340, 440, 540, 640, 740].map(d => { const [x, , z] = place(O, d, 0); return W.height(x, z); }).sort((a, b) => a - b); return h[4]; }, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = v => Math.hypot(...v), mixP = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
    const wide = y => R - 9 + 26 * (clamp(y, 0, HIGH) / HIGH) ** 1.6, rate = y => .62 - .22 * y / HIGH;      // how far round it is, that high, and how fast it turns
    // Whatever would come across in front of us goes over the top of us: as though the storm were a curtain, drawn up.
    const lift = (d, o, y, D, big = 0) => { const w = smooth(105, 44, Math.abs(d - D)), h = (38 + big) * w * clamp(1.3 * (1 - (o / (40 + big)) ** 2), 0, 1); return h + y * (1 - h / 170); };
    const curve = (pts, t) => { const n = pts.length - 1, u = clamp(t, 0, .9999) * n, i = Math.floor(u), f = u - i, P = k => pts[clamp(k, 0, n)]; return P(0).map((_, q) => { const a = P(i - 1)[q], b = P(i)[q], c = P(i + 1)[q], d = P(i + 2)[q]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }); };
    const onBone = (q, x, y, z) => { const c = Math.cos(q.tip || 0), t = Math.sin(q.tip || 0); return onModel(q, x, y * c - z * t, y * t + z * c); };

    // ---------- How the scorpion stands ----------
    // In its own measure: x to its right, y up, and -z the way it faces, which is towards us. `up`: how far it is reared; `stab`: how far its sting is down; `open`: its claws; `T`: time.
    const HIPS = [-16, -5, 7, 19], FEET = [[80, -54], [96, -20], [96, 24], [82, 62]], KNEES = [[42, 70, -32], [48, 76, -12], [48, 76, 14], [43, 68, 40]], HEELS = [[68, 31, -46], [82, 33, -17], [82, 33, 20], [70, 30, 53]], CHEST = [[-23, 13], [-11, 16.5], [3, 17.5], [17, 15.5], [29, 11.5]];
    const REST = [[0, 44, 34], [3, 58, 62], [14, 92, 74], [34, 120, 50], [46, 122, 12], [42, 104, -16]], DOWN = [[0, 44, 34], [0, 70, 58], [5, 108, 48], [18, 108, 0], [27, 72, -40], [29, 31, -58]];
    const stance = (g, T, up, stab, open) => {
        const bob = 1.1 * Math.sin(T * 1.7), rise = z => bob + up * 15 * smooth(26, -26, z), J = {}, H = 42, side = g.side, back = (x, y, z) => [x, y + rise(z), z];
        for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const n = (s > 0 ? 4 : 0) + i, w = (T * .42 + n * .37) % 1, tap = w < .16 ? Math.sin(w / .16 * Math.PI) : 0, front = i === 0 ? up : 0, [kx, ky, kz] = KNEES[i], [hx, hy, hz] = HEELS[i], [fx, fz] = FEET[i], a = back(s * 13, H - 2, HIPS[i]), b = [s * kx, ky + rise(HIPS[i]) * .5 + tap * 3 + front * 10, kz], c = [s * hx, hy + tap * 7 + front * 26, hz - front * 10], d = [s * (fx + front * 6), .2 + tap * 7 + front * 24, fz - front * 16]; J['thigh' + n] = [a, b]; J['shin' + n] = [b, c]; J['foot' + n] = [c, d]; }
        CHEST.forEach(([z, w], i) => { const a = back(0, H, z + w * .4), b = back(0, H, z - w * .4), m = mixP(a, b, .5), v = sub(b, a), l = len(v); J['chest' + i] = [m, [m[0] + v[0] / l * w, m[1] + v[1] / l * w, m[2] + v[2] / l * w], w]; });
        const tail = REST.map((p, i) => { const sway = Math.sin(T * 1.1 + i * .5) * i * 1.1 * (1 - stab), q = mixP([p[0] * side, p[1], p[2]], [DOWN[i][0] * side, DOWN[i][1], DOWN[i][2]], stab); return [q[0] + sway, q[1] + bob + up * i * 1.5, q[2] + up * i * 1.6]; }), at = Array.from({ length: 9 }, (_, i) => curve(tail, (1 - (1 - i / 8) ** 1.12))); for (let i = 0; i < 8; i++) J['tail' + i] = [at[i], at[i + 1]];
        const e = at[8], dir = mixP([0, -.42, -1], [0, .02, -1], stab), l = len(dir); J.sting = [e, [e[0] + dir[0] / l * 21, e[1] + dir[1] / l * 21, e[2] + dir[2] / l * 21], 21];
        const nod = g.nod || 0, h0 = back(0, H + 1, -30), turn = (g.turn || 0) * .5; J.head = [h0, [h0[0] + Math.sin(turn) * 11, h0[1] - Math.sin(nod) * 11, h0[2] - Math.cos(nod) * Math.cos(turn) * 11], 11];
        for (const s of [-1, 1]) { const w = Math.sin(T * 1.4 + s), S0 = back(s * 14, H - 1, -24), E = [s * (46 + up * 12), 60 + up * 26 + w * 1.5, -44 + up * 14], Wr = [s * (43 + up * 24), 38 + up * 62 + w * 2, -76 + up * 10], aim = mixP([s * -.36, -.1, -1], [s * -.3, .75, -.75], up), m = len(aim), A = aim.map(v => v / m), k = s > 0 ? 'R' : 'L'; J['arm' + k] = [S0, E]; J['fore' + k] = [E, Wr]; J['hand' + k] = [Wr, [Wr[0] + A[0] * 31, Wr[1] + A[1] * 31, Wr[2] + A[2] * 31], 31]; }
        return J;
    };
    const WHO = { thigh: 'stormThigh', shin: 'stormShin', foot: 'stormFoot', chest: 'stormChest', tail: 'stormTail', sting: 'stormSting', head: 'stormHead', armL: 'stormThigh', armR: 'stormThigh', foreL: 'stormShin', foreR: 'stormShin', handL: 'stormHandL', handR: 'stormHandR', thumbL: 'stormThumbL', thumbR: 'stormThumbR' };
    // When each piece sets out, first to last: legs, then the body, then the tail from the root, then the arms, and the head last of all.
    const order = k => { const n = +(/\d+/.exec(k) || [0])[0]; return k.startsWith('foot') ? .02 + n % 4 * .06 + (n > 3) * .03 : k.startsWith('shin') ? .1 + n % 4 * .06 + (n > 3) * .03 : k.startsWith('thigh') ? .18 + n % 4 * .06 + (n > 3) * .03 : k.startsWith('chest') ? .3 + n * .05 : k.startsWith('tail') ? .5 + n * .035 : k === 'sting' ? .82 : k.startsWith('arm') ? .6 : k.startsWith('fore') ? .68 : k.startsWith('hand') ? .78 : k.startsWith('thumb') ? .86 : 1; };

    const tick = (g, dt, k, gap) => {
        const f = flight, D = -gap(0), T = g.t, O = g.O, off = smooth(GO + 10, GO + 95, D), pace = clamp(f.speed / 34, .5, 2);
        // How we feel it: a battering as we go through the wall, and not a breath of wind inside.
        const wall = Math.max(smooth(120, 20, Math.abs(D - (MID - R))), smooth(60, 10, Math.abs(D - (MID + R))) * .5) * (D < MID - R || D > MID ? 1 : smooth(40, 0, D - (MID - R))); f.roll += (rand() - .5) * .035 * wall; f.look += (rand() - .5) * .014 * wall;
        g.turnBy = (g.turnBy || 0) + dt;
        // The sand in it: long curved streaks, all going round one way.
        if (off < 1) for (const s of g.sand) { const a0 = s[0] + T * rate(s[1]) * 1.25, r = wide(s[1]) + s[2]; let last = null; for (let i = 0; i <= 4; i++) { const a = a0 - s[3] * i / 4, d = MID + Math.cos(a) * r * (1 + off * .9), o = Math.sin(a) * r * (1 + off * .9), p = place(O, d, o, g.Y + lift(d, o, s[1] + 1.5 * Math.sin(a * 3 + s[0] * 5), D)); if (last) loose.line(last, p, SAND, k * (1 - off) * s[4] * (1 - i * .16)); last = p; } }
        // The bones in it. Once it lets go they stream off ahead, whirl round what is being made there, and are flung away when it is done.
        const done = D > BEAST - 292; if (done && !g.flung) g.flung = T;
        for (const q of g.bits) {
            const a = q.a + T * rate(q.h) * q.w, r = wide(q.h) + q.r, e0 = clamp((D - GO - q.lag * 78) / 92, 0, 1), e = e0 * e0 * (3 - 2 * e0); let d = MID + Math.cos(a) * r, o = Math.sin(a) * r, y = q.h;
            if (q.v) { q.v[1] -= 42 * dt; q.p[0] += q.v[0] * dt; q.p[1] += q.v[1] * dt; q.p[2] += q.v[2] * dt; if (q.p[1] < q.s * .1) { q.p[1] = q.s * .1; q.v[1] = Math.abs(q.v[1]) > 9 ? Math.abs(q.v[1]) * .4 : 0; q.v[0] *= .55; q.v[2] *= .55; if (!q.v[1]) { q.v[0] = q.v[2] = 0; q.still = true; } } [d, y, o] = q.p; }
            else { if (e > 0) { const b = q.a * 1.7 + T * 1.9 * q.w, r1 = 58 + q.r * 1.6 + 20 * Math.sin(q.a * 9); d = mix(d, BEAST + Math.cos(b) * r1 * .8, e); o = mix(o, Math.sin(b) * r1, e); y = mix(y, 12 + q.h * .75, e) + 34 * Math.sin(Math.PI * e) * (.4 + q.lag); } y = lift(d, o, y, D, q.s);
                if (g.flung && e > .5) { const n = Math.hypot(o, d - BEAST) || 1, u = 34 + q.lag * 46; q.p = [d, y, o]; q.v = [(d - BEAST) / n * u * .5, 14 + q.lag * 34, (Math.abs(o) < 8 ? Math.sign(o || 1) : o / n * 1.4) * u]; if (Math.abs(o) < 40) q.v[2] += Math.sign(o || 1) * 34; } }
            const [x, , z] = place(O, d, o); q.x = x; q.z = z; q.y = g.Y + y; if (!q.still) { q.yaw += q.sy * dt * pace; q.tip += q.st * dt * pace; } q.gone = 1.15;
        }
        // Those who were caught up in it, and are making the best of it.
        for (const q of g.riders) { const a = q.a + T * .42, r = wide(q.h) - 9 + off * 210, d = MID + Math.cos(a) * r, o = Math.sin(a) * r, y = lift(d, o, q.h + 5 * Math.sin(T * 1.3 + q.a) + off * 70, D, 12), [x, , z] = place(O, d, o); q.x = x; q.z = z; q.y = g.Y + y; q.yaw = O.h + a + Math.PI / 2; q.tip = .16 * Math.sin(T * 1.7 + q.a); q.step = (q.step + dt * q.beat) % 1; q.gone = 1.25 * smooth(1, .75, off); }
        g.tea.step = (g.tea.step + dt * .17) % 1; g.tea.gone = 1.1;

        // ---------- The scorpion ----------
        const built = smooth(GO + 176, GO + 196, D), to = BEAST - D, up = smooth(312, 272, to) * smooth(185, 228, to), stab = smooth(172, 142, to), b0 = g.stab || 0; g.stab = stab; if (stab >= .97 && b0 < .97) { g.hit = 1; const [x, , z] = place(O, BEAST - 84, -g.side * 29); for (let i = 0; i < 46; i++) { const a = rand() * TAU, v = 9 + rand() * 24; g.spray.push([x, g.Y + .5, z, Math.cos(a) * v, 14 + rand() * 38, Math.sin(a) * v, 0, 1 + rand() * .7]); } } g.hit = Math.max(0, (g.hit || 0) - dt * 2.4); f.roll += (rand() - .5) * .05 * g.hit;
        g.nod = (g.nod || 0) + (clamp(Math.atan2(30, Math.max(12, to)) * .8, 0, .75) * built - up * .3 - (g.nod || 0)) * Math.min(1, dt * 3); g.turn = .5 * Math.sin(T * .9) * (1 - smooth(260, 160, to));
        const clash = to < 290 && to > 60 ? Math.abs(Math.sin((290 - to) / 13)) : .45 + .25 * Math.sin(T * 1.3), snap = clash < .16 && (g.clash ?? 1) >= .16; g.clash = clash; const J = stance(g, T, up, stab, clash), base = g.base;
        for (const q of g.parts) {
            let A, B, L; if (q.thumb) { const h = g.hands[q.thumb], s = q.thumb === 'R' ? 1 : -1, p = onBone(h, -s * .1, 0, -.4); q.tx = p[0]; q.ty = p[1]; q.tz = p[2]; q.ta = h.yaw - s * (.62 * clash - .06); q.tt = h.tip; q.ts = 31; }
            else { [A, B, L] = J[q.k]; const a = onModel(base, ...A), b = onModel(base, ...B), v = sub(b, a); q.tx = a[0]; q.ty = a[1]; q.tz = a[2]; q.ta = Math.atan2(v[0], -v[2]); q.tt = Math.asin(clamp(v[1] / (len(v) || 1), -1, 1)); q.ts = L || len(v); }
            const u = clamp((D - GO - q.lag * 98) / 78, 0, 1), e = u * u, was = q.e || 0; q.e = e; q.s = q.ts;
            if (e >= 1) { q.x = q.tx; q.y = q.ty; q.z = q.tz; q.yaw = q.ta; q.tip = q.tt; if (was < 1) q.flash = 1; }
            else { const a = q.a + T * rate(q.h) * .9, r = wide(q.h) - 4, d = MID + Math.cos(a) * r, o = Math.sin(a) * r, [x, , z] = place(O, d, o); if (!e) { q.sa = wrap(q.sa + dt * q.sy * pace); q.sb = wrap(q.sb + dt * q.st * pace); } const [, o1] = GRAND.local(O, mix(x, q.tx, e), mix(z, q.tz, e)), d1 = mix(d, BEAST, e); q.x = mix(x, q.tx, e); q.z = mix(z, q.tz, e); q.y = mix(g.Y + lift(d1, o1, q.h + 46 * Math.sin(Math.PI * e), D, q.ts * .5), q.ty, e); q.yaw = q.ta + (q.sa + 5) * (1 - e); q.tip = q.tt + (q.sb + 3) * (1 - e); }
            q.flash = Math.max(0, (q.flash || 0) - dt * 2.2); q.gone = 1.25 + q.flash * .9; if (q.flash > .55) star([q.x, q.y, q.z], q.ts * .45 * q.flash, 8, FIRE, k * q.flash, q.a);
        }
        // Its eyes light when the head goes on; its claws strike sparks.
        const lit = built * k; if (lit > .02) { const h = g.head; for (const p of MODELS.stormHead.eyes) flame(onBone(h, ...p), 4.6 + 4 * up, lit, p[0], FIRE, 5); } if (snap && built > .9) for (const s of ['L', 'R']) g.sparks.push([onBone(g.hands[s], 0, 0, -1.2), 1]);
        for (const q of g.sparks) { q[1] -= dt * 3; if (q[1] > 0) star(q[0], 15 * (1.3 - q[1]), 10, [1, .9, .1], k * q[1], q[1]); } g.sparks = g.sparks.filter(q => q[1] > 0);
        // Sand: off the foot of the storm, and out of the ground where the sting goes in.
        if (off < .6 && D > MID - R - 330) for (let i = rand() < dt * 70 ? 3 : 0; i > 0; i--) { const a = rand() * TAU, r = wide(0) + rand() * 8, d = MID + Math.cos(a) * r, o = Math.sin(a) * r; if (Math.abs(o) < 24) continue; const [x, , z] = place(O, d, o), b = O.h + a + Math.PI / 2, v = 20 + rand() * 18; g.spray.push([x, g.Y + .5, z, Math.sin(b) * v, 10 + rand() * 18, -Math.cos(b) * v, 0, .8 + rand() * .7]); }
        for (const b of g.spray) { b[6] += dt; b[4] -= 34 * dt; for (let i = 0; i < 3; i++) b[i] += b[i + 3] * dt; loose.line([b[0] - b[3] * .08, b[1] - b[4] * .08, b[2] - b[5] * .08], [b[0], b[1], b[2]], SAND, k * (1 - (b[6] / b[7]) ** 2)); } g.spray = g.spray.filter(b => b[6] < b[7]); if (g.spray.length > 700) g.spray.splice(0, g.spray.length - 700);
        return Math.max(.13 * smooth(MID + 30, MID - 70, D) * smooth(-120, 60, D), .24 * smooth(GO, GO + 60, D) * smooth(150, 215, to), .3 * smooth(22, 70, to) * smooth(215, 110, to));
    };
    add('boneStorm', { land: LAND, len: LEN, after: 300, site: [840, 150], hall: true, tail: 14, mid: 390, reach: 570, over: [MID - R - 40, BEAST + 80, 125, 135], berth: [135, 100, 820], span: [MID - R - 60, LEN + 20], filler: 'archRib', tick, base: level,
        plots: g => [90, 190, 270, 350, 450, 550, 640, 720, 800].map(d => { const [x, , z] = place(g.O, d, 0); return [x, z, 160]; }),
        lie(g, d, o, h) { const k = smooth(80, 0, Math.hypot(Math.max(0, Math.abs(o) - 128), Math.max(0, 120 - d, d - 820))); return k <= 0 ? h : mix(h, g.Y, k); },
        clear: (d, o, b) => d > 120 - b && d < 830 + b && Math.abs(o) < 124 + b,
        lay(g, put) {
            g.side = rand() < .5 ? 1 : -1; g.sparks = []; g.hands = {}; const [bx, , bz] = place(g.O, BEAST, 0); g.base = { x: bx, y: g.Y, z: bz, s: 1, yaw: g.O.h + Math.PI };
            g.sand = Array.from({ length: 300 }, () => { const y = HIGH * rand() ** 1.1; return [rand() * TAU, y, (rand() - .5) * 13, .2 + rand() * .42, .7 + rand() * .5]; });
            g.bits = Array.from({ length: 175 }, (_, i) => { const v = rand(), m = i < 9 ? 'loneSkull1' : i < 15 ? 'loneSkull0' : v < .42 ? 'stormBit0' : v < .62 ? 'stormBit1' : v < .84 ? 'stormBit2' : 'stormBit3', s = i < 15 ? 2.6 + rand() * 1.2 : m === 'stormBit2' ? 4 + rand() * 4 : 7 + rand() * 7; return Object.assign(put(m, MID, 0, 0, rand() * TAU, s, BONE), { a: rand() * TAU, h: 3 + (HIGH - 6) * rand(), r: (rand() - .5) * 15, w: .9 + rand() * .25, lag: rand(), tip: rand() * TAU, sy: (rand() - .5) * 5, st: (rand() - .5) * 5 }); });
            g.riders = [['stormRider', 8, 30, 1.1], ['stormRider', 7, 62, 1.3], ['runOx', 3.6, 44, 1.6], ['runHorse', 3.6, 78, 1.9], ['runStag', 3.4, 56, 1.7]].map(([m, s, h, beat], i) => Object.assign(put(m, MID, 0, 0, 0, s, BONE), { a: i * 1.31 + rand() * .5, h, beat, step: rand() }));
            g.tea = put('stormTea', MID + 12, g.side * 19, 0, Math.PI - g.side * .75, 5, BONE);
            g.parts = Object.keys(stance(g, 0, 0, 0, 0)).concat('thumbL', 'thumbR').map((name, i, all) => { const q = Object.assign(put(WHO[name] || WHO[name.replace(/\d+/, '')], BEAST, 0, 0, 0, 1, BONE), { k: name, lag: order(name), a: i / all.length * TAU * 7.3, h: 34 + (i * 37 % 76), sa: rand() * 6 - 3, sb: rand() * 6 - 3, sy: 1 + rand() * 1.6, st: .7 + rand() * 1.4, tip: 0 }); if (name.startsWith('hand')) g.hands[name.slice(4)] = q; if (name.startsWith('thumb')) q.thumb = name.slice(5); if (name === 'head') g.head = q; return q; });
        } });
})();
