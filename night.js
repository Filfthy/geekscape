'use strict';
const STONE_GREY = [.6, .62, .68];      // Transylvania's castles: grey stone on a purple crag, under purple roofs
// Transylvania: its castles, crypts and hamlets, the graveyard with its ghost, the carriage racing through the valleys.
// It adds to the tables in route.js and stage.js, so it comes after them.
Object.assign(LANDMARK, { castle: [1, 40, 82, 'v'], crypt: [1, 26, 40, 'h'], hamlet: [1, 50, 66, 'h'] });
Object.assign(TITANS, { crags: ['hooded', 5, 50, 70], hollow: ['hooded', 5, 50, 70] });
const GHOST = [.7, 1, .95], LAMP = [1, .78, .3];
{ const pale = [.85, .82, .95], put = (L, m, a, d, s, yaw, ink, up = 0) => ({ m, x: L.x + Math.cos(a) * d, z: L.z + Math.sin(a) * d, y: L.y - .25 + up, yaw, s, ink }), ring = (L, r, rows, make) => { const out = []; for (const [d, n] of rows) { const a0 = r() * Math.PI * 2; for (let i = 0; i < n; i++) if (r() > .15) out.push(make(a0 + (i + (r() - .5) * .4) / n * Math.PI * 2, d + (r() - .5) * 3)); } return out; };
    const graves = (L, r, d0, d1, n) => Array.from({ length: n }, () => { const a = r() * Math.PI * 2, d = d0 + r() * (d1 - d0); return put(L, 'grave' + Math.floor(r() * 3), a, d, 1.2 + r() * .3, L.yaw + (r() - .5) * .3, INK.h); });
    Object.assign(VILLAGES, {
        castle: (L, r) => [put(L, 'castle', 0, 0, 1, L.yaw, STONE_GREY, .2), ...ring(L, r, [[38, 12]], (a, d) => put(L, r() < .5 ? 'pineDeadSparse' : 'deadwood' + Math.floor(r() * 3), a, d, 1.3 + r() * .6, r() * 6, INK.b))],
        crypt: (L, r) => [put(L, 'crypt', 0, 0, 1.4, L.yaw, pale), ...graves(L, r, 9, 22, 26), put(L, 'gnarl3', 1.2, 17, .55, r() * 6, INK.b), put(L, 'deadwood1', 4, 19, 1.4, r() * 6, INK.b)],
        hamlet: (L, r) => [put(L, 'church', 0, 2, 1.25, L.yaw, pale), ...graves(L, r, 9, 15, 14), ...ring(L, r, [[24, 7], [37, 9]], (a, d) => put(L, ['cottage0', 'cottage1', 'cottage2'][Math.floor(r() * 3)], a, d, 1.15 + r() * .3, a + Math.PI / 2 + (r() - .5) * .4, pale)), put(L, 'shrine', 1, 46, 1.4, L.yaw, pale), ...ring(L, r, [[45, 7]], (a, d) => put(L, r() < .6 ? 'oak' : 'deadwood' + Math.floor(r() * 3), a, d, .8 + r() * .4, a, INK[r() < .6 ? 'Y' : 'b']))]
    });
}
PASSAGES.darkPines = { ...PASSAGES.pines, ink: 'Y' };
PASSAGES.darkOaks = { ...PASSAGES.oaks, ink: 'Y' };
PASSAGES.graves = { m: ['grave0', 'grave1', 'grave0', 'grave2'], size: [1.3, .25], rows: [4.5, 7.5, 10.5, 13.5], gap: 3.4, ink: 'h' };
PASSAGES.deadAve = { m: ['deadwood0', 'deadwood1', 'deadwood2', 'pineDeadSparse'], size: [1.3, .4], rows: [8, 15, 23], gap: 10, ink: 'b' };
Object.assign(THROUGH, { crags: ['darkPines', 'deadAve', 'darkPines'], hollow: ['darkOaks', 'graves', 'deadAve', 'graves'] }); for (const [k, K] of Object.entries(COUNTRY)) K.through = THROUGH[k];

// The graveyard: crooked stones round a dead tree, and now and then a ghost drifting among them, fading in and out.
QUIET.graveyard = { off: [16, 34], r: 17, tall: 8, sight: 420, slope: .5, again: 50,
    // A big old graveyard: rows of leaning stones inside an iron railing, a dead tree and a shrine, and ghosts rising out of the graves to drift among them.
    make(p) { const list = [], cols = 6, rows = 4 + Math.floor(rand() * 2);
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (rand() < .85) list.push(['grave' + Math.floor(rand() * 3), (c - (cols - 1) / 2) * 4.4 + (rand() - .5) * 1.2, (r - (rows - 1) / 2) * 5 + (rand() - .5) * 1.2, 2.3 + rand() * .7, p.face + (rand() - .5) * .5, INK.h]);
        list.push(['deadwood' + Math.floor(rand() * 3), 15.5, -6, 2.4, rand() * 6, INK.D], ['shrine', -15, 4, 2.2, p.face, INK.h]); if (rand() < .5) list.push(['crypt', 0, -rows * 2.5 - 6, 1.3, p.face, INK.h]);
        p.items = about(p, list); p.W = cols * 2.2 + 3.5; p.D = rows * 2.5 + 3; p.rail = rand() * 6;
        p.ghosts = Array.from({ length: 3 }, (_, i) => ({ m: 'ghost', x: p.x, y: p.y, z: p.z, s: 2.6, yaw: 0, ink: GHOST, step: 0, fade: 0, show: false, q: i * 4.1 + rand() * 2, a: rand() * TAU }));
        p.items.push(...p.ghosts); },
    tick(p, k, dt) { const W = flight.world, [ax, az] = ahead(p.face), at = (u, v) => [p.x + az * u + ax * v, p.z - ax * u + az * v];
        for (const g of p.ghosts) { const c = (p.t + g.q) % 12, up = smooth(0, 2.5, c) * smooth(10, 7.5, c), a = g.a + p.t * .18; [g.x, g.z] = at(Math.cos(a) * p.W * .6, Math.sin(a * 1.4) * p.D * .6);      // each rises from the ground, wanders, and sinks back
            g.show = true; g.fade = up * .9; g.y = W.surface(g.x, g.z) - 2.6 * (1 - up) + .6 + Math.sin(p.t * 1.3 + g.q) * .4; g.yaw = a + Math.PI / 2; g.step = (p.t * .6 + g.q) % 1; }
        const post = (u, v) => { const [x, z] = at(u, v); return [x, W.surface(x, z), z]; }, ink = INK.Z || [.55, .5, .62];      // the iron railing, with spiked posts
        const rim = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [u * p.W, v * p.D]);
        for (let e = 0; e < 4; e++) { const [u0, v0] = rim[e], [u1, v1] = rim[(e + 1) % 4], n = Math.round(Math.hypot(u1 - u0, v1 - v0) / 2.2); let last = null;
            for (let i = 0; i <= n; i++) { if (e === 0 && Math.abs(i - n / 2) < 1.2) { last = null; continue; }      // a gap for the gate
                const [x, y, z] = post(u0 + (u1 - u0) * i / n, v0 + (v1 - v0) * i / n); loose.line([x, y, z], [x, y + 1.9, z], ink, k * .8, 1); loose.line([x, y + 1.9, z], [x, y + 2.3, z], ink, k * .8, 1);
                if (last) { loose.line([last[0], last[1] + 1.7, last[2]], [x, y + 1.7, z], ink, k * .8, 1); loose.line([last[0], last[1] + .5, last[2]], [x, y + .5, z], ink, k * .6, 1); } last = [x, y, z]; } } } };

// A castle up on the heights, its windows lit, with bats wheeling round the towers. Seen from afar, often.
QUIET.castle = { off: [85, 150], r: 4, tall: 40, sight: 950, slope: 99, blind: true, again: 75,
    make(p) { const W = flight.world; let bx = p.x, bz = p.z, bh = -1e9; for (let i = 0; i < 40; i++) { const a = rand() * TAU, d = rand() * 55, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, h = W.surface(x, z); if (h > bh) { bh = h; bx = x; bz = z; } }      // up on the highest ground near by
        p.x = bx; p.z = bz; const C = { m: 'castle', x: bx, z: bz, y: bh - 3, s: 1.6, bright: 1.3, yaw: p.face + Math.PI + (rand() - .5) * 1.2, ink: STONE_GREY, step: 0 }; p.items = [C]; p.top = C.y + (MODELS.castle.high || 40) * 1.6; p.bats = Array.from({ length: 9 }, () => ({ a: rand() * TAU, r: 10 + rand() * 14, h: rand() * 10, v: (.35 + rand() * .3) * (rand() < .5 ? -1 : 1), q: rand() * 9 })); },
    tick(p, k) { for (const b of p.bats) { const a = b.a + p.t * b.v, x = p.x + Math.cos(a) * b.r, z = p.z + Math.sin(a) * b.r, y = p.top - 4 + b.h + Math.sin(p.t * .7 + b.q) * 2, f = Math.sin(p.t * 9 + b.q) * .9, dx = -Math.sin(a) * Math.sign(b.v), dz = Math.cos(a) * Math.sign(b.v), sx = -dz, sz = dx;
            for (const s of [-1, 1]) loose.line([x, y, z], [x + sx * s * 1.6, y + f, z + sz * s * 1.6], INK.v, k * .9, 1.2); } } };

// The carriage: a black coach and two horses at a gallop, lamps lit, racing across our way along the valley floor.
QUIET.carriage = { off: [0, 14], r: 3, tall: 3, sight: 380, slope: .6,
    make(p) { const W = flight.world, [ax, az] = ahead(p.h), dir = side(), tilt = (rand() - .5) * .6, c = Math.cos(tilt), s = Math.sin(tilt), dx = -az * dir * c + ax * s, dz = ax * dir * c + az * s, path = [];
        for (let d = -130; d <= 130; d += 5) { const x = p.x + dx * d, z = p.z + dz * d; if (W.depth(x, z) > 0) return false; path.push([x, z, W.surface(x, z)]); }
        for (let i = 1; i < path.length; i++) if (Math.abs(path[i][2] - path[i - 1][2]) > 3.4) return false;
        // Smooth the way it runs so it doesn't jolt over every bump.
        for (let n = 0; n < 3; n++) for (let i = 1; i < path.length - 1; i++) path[i][2] = Math.max(W.surface(path[i][0], path[i][1]) - .3, (path[i - 1][2] + path[i][2] + path[i + 1][2]) / 3);
        Object.assign(p, { path, trail: path.map(q => [q[0], q[1]]), to: p.s + 160 });
        p.items = [{ m: 'coach', x: p.x, y: p.y, z: p.z, s: 1.25, yaw: 0, ink: [.75, .7, .9], step: 0, show: false }, ...[-1, 1].map(l => ({ m: 'horse', x: p.x, y: p.y, z: p.z, s: 1, yaw: 0, ink: [.92, .9, .98], step: rand(), l, show: false }))]; },
    tick(p, k, dt) { const P = p.path, gap = p.s - way.at, L = clamp((125 - gap) * .32 + 130, 6, 254), i = Math.min(P.length - 2, Math.floor(L / 5)), t = L / 5 - i, A = P[i], B = P[i + 1], x = mix(A[0], B[0], t), z = mix(A[1], B[1], t), y = mix(A[2], B[2], t), fx = B[0] - A[0], fz = B[1] - A[1], l = Math.hypot(fx, fz) || 1, yaw = Math.atan2(fx / l, -fz / l), tip = Math.atan2(B[2] - A[2], 5);
        const [c, h1, h2] = p.items; Object.assign(c, { x, y, z, yaw, tip, show: true, step: (p.t * .4) % 1, fade: smooth(0, 1.2, p.t) });
        for (const q of [h1, h2]) { const ox = fx / l * 7.2 - fz / l * q.l * .75, oz = fz / l * 7.2 + fx / l * q.l * .75, hx = x + ox, hz = z + oz; Object.assign(q, { x: hx, z: hz, y: flight.world.surface(hx, hz), yaw, show: true, step: (q.step + dt * 2.1) % 1, fade: smooth(0, 1.2, p.t) }); }
        // A soft glow round each lamp.
        for (const s of [-1, 1]) { const [lx, ly, lz] = onModel(c, s * .95, 2.2, -1.25); for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2 + p.t; loose.line([lx, ly, lz], [lx + Math.cos(a) * .55, ly + Math.sin(a * 2) * .2, lz + Math.sin(a) * .55], LAMP, k * .35, 1.1); } } } };

Object.assign(LANDS, { crags: 'castle castle castle graveyard graveyard carriage owls ruin wisps lone lone wing wing', hollow: 'graveyard graveyard graveyard castle castle carriage carriage owls wisps lone wing wing' });

// Over Transylvania a giant bat flies where other lands have a dragon.
GIANTS.bigbat = { lasts: 44, escort: 88, off: [40, 54], start: 460, size: 2.7, speed: 15, rate: .75, high: 34, ink: 'v' };      // purple, the night's stand-in for black
COUNTRY.crags.bat = COUNTRY.hollow.bat = true;
