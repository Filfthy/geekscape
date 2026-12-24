'use strict';
// Great things that stand right across our way, for us to fly straight through: the temple and the Colossus of Elysium, the dead giants of Boneyard.
// GRAND.land says which land has them, and in what order they come; GRAND.add gives one of them. It comes after every land's own file, as it lays the ground under them last of all.
const GRAND = (() => {
    // A straight run-up of LEAD steps, then the thing itself, all measured along one line: d units on from O, o units to the right of it.
    const LEAD = 34, kinds = {}, lands = [], { extra, forget } = HEAVEN; let all = [];
    const place = (O, d, o, y = 0) => [O.x + Math.sin(O.h) * d + Math.cos(O.h) * o, y, O.z - Math.cos(O.h) * d + Math.sin(O.h) * o], local = (O, x, z) => { const a = x - O.x, b = z - O.z; return [a * Math.sin(O.h) - b * Math.cos(O.h), a * Math.cos(O.h) + b * Math.sin(O.h)]; };
    const on = g => g.W === flight.world && g.points === way.points;
    // land: { share(W, x, z), order: names with null for one of the land's ordinary avenues, plot(circles)?: keeps its hills off them }
    // What has been seen is remembered from one visit to the next, so that each starts with whatever we have gone longest without.
    const KEY = 'drift1-seen', known = (() => { try { return /[?&]hold/.test(location.search) ? {} : JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })(), note = (name, n) => { known[name] = n; if (/[?&]hold/.test(location.search)) return; try { localStorage.setItem(KEY, JSON.stringify(known)); } catch (e) { /* not allowed to: then only for this visit */ } };
    const land = L => { const seen = {}; for (const k of L.order) if (k && known[k] > 0) seen[k] = known[k]; lands.push(Object.assign(L, { turn: 0, wait: 0, shown: undefined, seen, count: Math.max(0, ...Object.values(seen)) })); return L; };
    // K: { land, len, after: how far behind us it is still kept going, site: [long, wide], tail: steps after, river, hall, base(W, O) => floor height, mid: d of its middle, reach: how far round it the land is touched,
    //      fits(W, x, z): how far it may stand there, where that is more than its own land; lie(g, d, o, h) => h, clear(d, o, b), over: [d0, d1, half width, height] (or overs, several of them), berth: [half width, d0, d1], span: [d0, d1], plots(g), lay(g, put), tick(g, dt, light, gap) => gaze, twin: the landmark it should not be seen beside }
    const add = (name, K) => { K.name = name; kinds[name] = K; PASSAGES[name] = { m: [K.filler || 'cypress0'], size: [1, 0], rows: [60], gap: 1e9, ink: 'T', whole: true, river: K.river, hall: K.hall, grand: name, long: LEAD + Math.ceil(K.len / STEP) + (K.tail || 16) }; };

    // ---------- The land under them ----------
    const shape = World.prototype.shape; World.prototype.shape = function (x, z) { let h = shape.call(this, x, z); for (const g of all) if (g.K.lie && g.W === this && Math.abs(x - g.mid[0]) < g.K.reach && Math.abs(z - g.mid[2]) < g.K.reach) h = g.K.lie(g, ...local(g.O, x, z), h); return h; };
    const clear = stage.clear; stage.clear = q => clear(q) || all.some(g => g.K.clear(...local(g.O, q.x, q.z), q.big || 0));
    const over = builtOver; builtOver = (x, z) => { let y = over(x, z); for (const g of all) { const [d, o] = local(g.O, x, z); for (const [d0, d1, w, h] of g.K.overs || [g.K.over]) if (d > d0 && d < d1 && Math.abs(o) < w) y = Math.max(y, g.Y + h); } return y; };
    const relay = (W, g) => { const m = g.mid, R = g.K.reach; forget(W, m[0], m[2], R); (W.dirty ||= []).push([m[0] - R, m[2] - R, m[0] + R, m[2] + R]); for (const L of lands) if (L.plot) L.plot(all.filter(g => g.K.land === L).flatMap(g => g.K.plots ? g.K.plots(g) : [])); };

    // ---------- Setting them on our way ----------
    // We come out of one dead straight and can only turn so fast, so nothing big may stand close ahead of where we are let go (blocks): the end is counted from the start of the run-up.
    const suits = (n, spot, name) => { const K = kinds[name], [x, z, h] = spot, f = flight, W = f.world, O = { x, z, h }, [long, wide] = K.site; for (let d = 0; d <= long + 140; d += 90) { const [px, , pz] = place(O, d, 0); if ((K.fits || K.land.share)(W, px, pz) < .97) return false; } const end = (PASSAGES[name].long - 7) * STEP, blocks = L => { const [d, o] = local(O, L.x, L.z), a = d - end; return L.pass > 0 && d > long - L.pass && a < 1000 && Math.abs(o) + Math.max(0, a - 30) ** 2 / 560 < L.pass * 1.1; }; const near = (L, r) => { const [d, o] = local(O, L.x, L.z), a = Math.max(0, -d, d - long), b = Math.max(0, Math.abs(o) - wide); return Math.hypot(a, b) < r; }; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = W.landmark(Math.floor(x / LAND_CELL) + i, Math.floor(z / LAND_CELL) + j); if (L && (near(L, L.flat + 40) || blocks(L) || L.kind === K.twin && Math.hypot(L.x - x, L.z - z) < 1900)) return false; } if (stage.props.some(p => p.road && p.s < n * STEP + long + 60 && GRAND.company.ends(p) > n * STEP - 60)) return false; const T = stage.titan; if (T && (near(T, (T.flat || 300) + 120) || blocks(T))) return false; const G = f.giant; return !(G && !G.dragon && !GIANTS[G.kind].high && G.s > n * STEP - 160 && G.s < n * STEP + long + 160); };
    const lay = (I, n, spot) => {
        const W = flight.world, K = kinds[I.P.grand], O = { x: spot[0], z: spot[1], h: spot[2], s: n * STEP }, g = { I, O, W, K, kind: K.name, points: way.points, t: 0, items: [], fires: [], spray: [], n };
        const put = (m, d, o, y, yaw = 0, s = 1, ink = INK.w) => { const [x, , z] = place(O, d, o), q = { m, x, y: g.Y + y, z, s, yaw: O.h + yaw, ink, step: 0, far: true }; g.items.push(q); return q; };
        I.O = O; g.Y = K.base(W, O); g.mid = place(O, K.mid, 0); all = all.filter(on); all.push(g); K.lay(g, put); relay(W, g);
    };
    const passage0 = passage; passage = function (n, spot, busy) {
        const W = flight.world, L = lands.find(L => L.share(W, spot[0], spot[1]) > .97); let K = null, list = null, want = null;
        if (L && !way.in && n >= way.next && !busy) { const [a, b, t] = W.country(spot[0], spot[1]); want = L.order[L.turn % L.order.length]; const next = want && [...new Set(L.order.map((_, i) => L.order[(L.turn + i) % L.order.length]))].filter(k => k).sort((a, b) => (L.seen[a] || 0) - (L.seen[b] || 0)); if (want) want = next[0];      // the one we have gone longest without
            if (want && !suits(n, spot, want)) { const other = next.find(k => k !== want && k !== L.shown && suits(n, spot, k)); L.wait++; if (other) want = other; else if (L.wait < 24) { way.next = n + 20; return; } else { want = null; L.turn--; } }      // no room for it here: another, or a little further on
            if (want) { K = t < .5 ? a : b; list = K.through; K.through = [want]; } }
        const had = way.in; passage0(n, spot, busy); if (K) K.through = list; const I = way.in; if (!had && I && L) { L.turn++; L.wait = 0; if (I.P.grand) { L.shown = I.P.grand; L.seen[L.shown] = ++L.count; note(L.shown, L.count); } } if (had && !I && had.P.grand) way.next = n + 230 + Math.floor(rand() * 170);
        if (!I || !I.P.grand) return; const j = n - I.from; if (j < LEAD) { way.bend *= .7; return; } if (j === LEAD) lay(I, n, spot); if (j > I.P.long - 8) return;
        const O = I.O, [x, , z] = place(O, (j - LEAD) * STEP, 0); spot[0] = x; spot[1] = z; spot[2] = way.heading = O.h; way.bend = 0;      // dead straight up to it and through
    };
    const LONG = 850, giant0 = callGiant; callGiant = want => want !== 'dragon' && all.some(g => on(g) && g.O.s + LONG > way.at - 60 && g.O.s < way.at + 1750) ? false : giant0(want);      // no giant walks through any of them

    // ---------- Each frame ----------
    FRAME.push((dt, light) => {
        const f = flight; let gaze = 0; if (all.length) { const keep = all.filter(g => on(g) && (way.places.includes(g.I) || g.O.s < way.at) && g.O.s + LONG > way.at - 1400); if (keep.length !== all.length) { const lost = all.filter(g => !keep.includes(g)); all = keep; for (const g of lost) if (on(g) && g.O.s > way.at) relay(f.world, g); if (!keep.length) for (const L of lands) if (L.plot) L.plot([]); } }
        for (const g of all) { const gap = d => g.O.s + d - way.at; g.t += dt; const k = light * smooth(0, 2.5, g.t); if (gap(g.K.len) < -(g.K.after || 150) || (f.below || 0) > .2 && !g.K.under) continue; gaze = Math.max(gaze, g.K.tick(g, dt, k, gap) || 0); for (const q of g.items) { const d = Math.hypot(q.x - f.x, q.z - f.z); q.bright = k * (q.gone ?? 1) * smooth(1500, 1040, d) * ((MODELS[q.m]?.wide || 0) * q.s > 45 ? 1 + .7 * smooth(200, 850, d) : 1); if (q.bright > .02) extra.push(q); } for (const q of g.fires) { q.step = (q.step + dt * q.rate) % 1; q.bright = k * smooth(1500, 1040, Math.hypot(q.x - f.x, q.z - f.z)); extra.push(q); } }
        f.gaze = Math.max(gaze, f.lookAt || 0) - (f.lookDown || 0); f.lookAt = f.lookDown = 0;      // up at the showpiece, or at whatever great thing has asked for it
    });
    // How far to the side anything flying along with us has to be, that far along our way; and whether one of them stands between two places on it.
    HEAVEN.berth = s => { let w = 0; for (const g of all) if (on(g)) { const d = s - g.O.s, [half, d0, d1] = g.K.berth; w = Math.max(w, half * smooth(d0 - 165, d0, d) * smooth(d1 + 150, d1, d)); } return w; };
    HEAVEN.inWay = (a, b) => all.some(g => on(g) && g.O.s + g.K.span[0] < b && g.O.s + g.K.span[1] > a);
    // How much higher than usual we go, for a better view of what is under us.  fly: [from, to, how much]
    const lift = () => { let y = 0; for (const g of all) if (on(g) && g.K.fly) { const [a, b, h] = g.K.fly, d = way.at - g.O.s; y = Math.max(y, h * smooth(a - 90, a, d) * smooth(b + 90, b, d)); } return y; };
    HEAVEN.lift = lift;
    // Its head turns to follow us, and nods down to look: within reach, by no more than wide to either side and down.
    const face = (g, dt, reach, down, wide = .85) => { const f = flight, h = g.head, [x, y, z] = onModel(g.her, ...MODELS[h.m].at), base = g.her.yaw, dx = f.x - x, dz = f.z - z, far = Math.hypot(dx, dz), a = clamp(wrap(Math.atan2(dx, -dz) - base), -wide, wide) * smooth(reach, reach * .7, far), b = -clamp(Math.atan2(y + 3 - f.y, far), 0, down) * smooth(reach, reach * .7, far), e = Math.min(1, dt * 2.2); g.turn = (g.turn || 0) + (a - (g.turn || 0)) * e; g.nod = (g.nod || 0) + (b - (g.nod || 0)) * e; Object.assign(h, { x, y, z, yaw: base + g.turn, tip: g.nod }); return far; };
    // A star of light, for eyes that flare.
    const star = (p, r, n, ink, k, a0) => { const [rx, rz] = beside(); for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, l = r * (i % 2 ? .55 : 1), c = Math.cos(a), s = Math.sin(a); loose.line([p[0] + rx * c * r * .22, p[1] + s * r * .22, p[2] + rz * c * r * .22], [p[0] + rx * c * l, p[1] + s * l, p[2] + rz * c * l], ink, k); } };
    // plain: [d0, d1, half width] is where nothing of the land's own is to stand up: 0 on one of them, 1 well clear.
    const room = (x, z, pad = 50) => { let k = 1; for (const g of all) if (g.K.plain && Math.abs(x - g.mid[0]) < g.K.reach && Math.abs(z - g.mid[2]) < g.K.reach) { const [d, o] = local(g.O, x, z), [d0, d1, w] = g.K.plain; k *= smooth(4, pad, Math.hypot(Math.max(0, d0 - d, d - d1), Math.max(0, Math.abs(o) - w))); } return k; };
    return { room, get all() { return all; }, kinds, lands, land, add, place, local, on, lift, face, star, LEAD, skip: (name) => { for (const L of lands) { const i = L.order.indexOf(name); if (i >= 0) L.turn = i; } } };
})();
