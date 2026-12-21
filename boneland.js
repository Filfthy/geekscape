'use strict';
// The bone lands' wonders placed: the leviathan lying along the way, ossuaries ringed by skull cairns, and the bone dragon overhead.
(() => {
    const put = (L, m, a, d, s, yaw, ink) => ({ m, x: L.x + Math.cos(a) * d, z: L.z + Math.sin(a) * d, y: L.y - .25, yaw, s, ink });
    const BONE = [.95, .9, .78];
    for (const k of ['leviathan', 'skullCairn', 'ossuary', 'spineTower', 'ribTower', 'femurTower', 'boneWall', 'boneGateway', 'boneKeep']) MODELS[k].low = 0;      // all part sunk in the sand
    Object.assign(LANDMARK, { leviathan: [1, 70, 105, 'h'], ossuary: [1, 70, 88, 'h'], boneCity: [1, 110, 135, 'h'], boneCastle: [1, 135, 165, 'h'] });
    Object.assign(VILLAGES, {
        leviathan: (L, r) => [put(L, 'leviathan', 0, 0, 2.3 + r() * .3, L.yaw + (r() - .5) * .3, BONE)],
        // a downtown of bone: the tallest towers in the middle, lower ones round the edge
        boneCity: (L, r) => { const out = [], kinds = ['spineTower', 'ribTower', 'femurTower'], n = 11 + Math.floor(r() * 4);
            for (let i = 0; i < n; i++) { const a = r() * TAU, d = i ? 16 + Math.sqrt(r()) * 70 : 0, s = (1.8 - d / 90) * (.85 + r() * .4); out.push(put(L, kinds[(i + Math.floor(r() * 3)) % 3], a, d, s, r() * TAU, BONE)); }
            for (let i = 0; i < 3; i++) out.push(put(L, 'skullCairn', r() * TAU, 30 + r() * 50, 1.2, r() * TAU, BONE)); return out; },
        // the bone castle: a ring of curtain wall with towers at its corners, a tusked gateway facing the way, the keep and its towers inside
        boneCastle: (L, r) => { const out = [], N = 8, R = 80, seg = 2 * R * Math.sin(Math.PI / N) / 40, face = Math.round(((L.yaw % TAU) + TAU) % TAU / (TAU / N)) % N;
            for (let i = 0; i < N; i++) { const a = (i + .5) / N * TAU; out.push(put(L, i === face ? 'boneGateway' : 'boneWall', a, R * Math.cos(Math.PI / N), seg * 1.4, Math.PI / 2 - a, BONE)); const c = i / N * TAU; out.push(put(L, i % 2 ? 'femurTower' : 'spineTower', c, R, 1.25, r() * TAU, BONE)); }
            out.push(put(L, 'boneKeep', 0, 0, 1.6, r() * TAU, BONE)); for (let i = 0; i < 4; i++) out.push(put(L, i % 2 ? 'ribTower' : 'spineTower', i / 4 * TAU + .78, 42, 1.9, r() * TAU, BONE)); return out; },
        ossuary: (L, r) => { const out = [put(L, 'ossuary', 0, 0, 1.7, r() * 6, BONE)], n = 4 + Math.floor(r() * 3);
            for (let i = 0; i < n; i++) { const a = i / n * TAU + (r() - .5) * .5, d = 26 + r() * 22; out.push(put(L, 'skullCairn', a, d, 1.3 + r() * .5, r() * 6, BONE)); } return out; }
    });
    GIANTS.boneBronto = { lasts: 85, off: [90, 125], start: 900, size: 4.6, speed: 6, ink: 'h', puff: true };      // a long-necked skeleton plodding by
    GIANTS.boneWorm = Object.assign({}, GIANTS.worm, { ink: 'h', spray: 'h', size: 1.8, leap: 126, off: [150, 190], lasts: 17 });      // a sandworm's skeleton, leaping like the living one
    GIANTS.boneDragon = Object.assign({}, GIANTS.dragon, { ink: BONE });
    COUNTRY.bones.bat = COUNTRY.badlands.bat = 'boneDragon';      // the dragon that visits here is all bones
})();
