'use strict';
// Room to see a giant. In thick woods the tall trees between us and where it will come by are left out before they are near enough to be seen, and grow back once it has gone and nobody is looking.
(() => {
    const PLANT = /tree|oak|elm\d|maple|birch|cherry|olive|gnarl|redwood|kapok|banyan|baobab|acacia|willow|deadwood|mangrove|joshua|palm|fern|banana|cypress|lombardy|poplar|pine|bamboo|needle|toadstool|Cap\d|Shroom/i, gone = new WeakSet();
    let last = null, looks = [], box = [0, 0, 0, 0], high = 0, half = 0;
    // Where we shall be, and where it will be, a few times a second from now until we are past it.
    const lay = g => {
        looks = []; const G = GIANTS[g.kind], M = MODELS[g.kind], f = flight; if (!G || !M || !G.start || G.escort || G.high || G.wet || G.leap || G.sunk && (f.below || 0) > .3) return;
        const v = Math.max(24, f.speed), [bx, bz] = ahead(g.yaw), end = (way.first + way.points.length) * STEP - 12, tick = .16; let x = g.x, z = g.z, hold = G.deed ? G.deed.lasts : 0, met = false; half = M.wide * G.size * .34; high = M.high * G.size;
        for (let t = 0, s = way.at; t < 60 && s < end; t += tick, s += v * tick) {
            const [ex, ez, h] = onWay(s), dx = x - ex, dz = z - ez, d = Math.hypot(dx, dz), [ax, az] = ahead(h); if (hold > 0 && G.deed.at && d < G.deed.at()) hold -= tick; else { x += bx * G.speed * tick; z += bz * G.speed * tick; }
            if (d > 340) continue; if ((dx * ax + dz * az) / d < .3) { if (met) break; continue; } met = true; looks.push([ex, ez, dx / d, dz / d, d]);
        }
        box = [1e9, 1e9, -1e9, -1e9]; for (const [ex, ez, ux, uz, d] of looks) { box[0] = Math.min(box[0], ex, ex + ux * d); box[1] = Math.min(box[1], ez, ez + uz * d); box[2] = Math.max(box[2], ex, ex + ux * d); box[3] = Math.max(box[3], ez, ez + uz * d); }
    };
    FRAME.push(() => { const g = flight.giant; if (g === last) return; last = g; looks = []; if (g && GIANTS[g.kind]) lay(g); });
    const inTheWay = q => {
        if (!looks.length || q.x < box[0] - 25 || q.x > box[2] + 25 || q.z < box[1] - 25 || q.z > box[3] + 25 || !PLANT.test(q.m)) return false; const M = MODELS[q.m], top = M.high * q.s - 7, r = M.wide * q.s * .4 + 1.5; if (top < 2) return false;
        for (const [ex, ez, ux, uz, d] of looks) { const dx = q.x - ex, dz = q.z - ez, u = dx * ux + dz * uz; if (u < 5 || u > d - 3) continue; if (Math.abs(dx * uz - dz * ux) < r + half * u / d && top > (high * .16 - 7) * u / d) return true; } return false;
    };
    const clear = stage.clear; stage.clear = q => { if (clear(q)) return true; if (!looks.length || !q.m || !q.s) return false; if (gone.has(q)) return true; if (Math.hypot(q.x - flight.x, q.z - flight.z) < 500 || !inTheWay(q)) return false; gone.add(q); return true; };
    for (const k of ['bigApe', 'megaLizard', 'colossus', 'crystalGolem']) GIANTS[k].start = Math.max(GIANTS[k].start, k === 'colossus' ? 980 : 1080);
    // And an avenue is trees in rows, not a hedge: the thickest of them, spaced out until each can be told from the next.
    for (const [k, gap, rows] of [['hoodoos', 25, [12, 27, 44]], ['oaks', 22, [10, 25, 41]], ['darkOaks', 22, [10, 25, 41]], ['maples', 16, [8.5, 20, 33]], ['birches', 14, [6.5, 14.5, 25]], ['pines', 12, [6, 14, 24, 36]], ['darkPines', 12, [6, 14, 24, 36]], ['kapokAve', 22, [13, 29, 46]], ['voxels', 22, [16, 34]], ['palms', 15, [7, 18, 31]], ['capRow', 9, [7, 13, 21]], ['ramRow', 6.5, [6.5, 13]], ['chalk', 21, [12, 28, 46]], ['kelpwood', 34, [13, 32]], ['deadAve', 17, [8, 16.5, 27]], ['sunflowers', 13, [8.5, 17.5, 29]], ['redwoods', 24, [13, 29, 47]]]) if (PASSAGES[k]) Object.assign(PASSAGES[k], { gap, rows });
})();
