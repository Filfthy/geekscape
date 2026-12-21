'use strict';
// The biplane: two wings held apart by struts and wires, a round nose and a spinning propeller.
// Faces -z, centred on its body. Line colours: 0 the plane's own, 1 white.
(() => {
    const TAU = Math.PI * 2, { pose } = BUILD;
    const oct = (z, r, y = 0, k = 1) => Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU + TAU / 16; return [Math.cos(a) * r, y + Math.sin(a) * r * k, z]; });
    const wing = (M, y, z0, z1, span) => { const h = span / 2, P = [[-h, y, z0], [h, y, z0], [h, y, z1], [-h, y, z1]]; M.faces(P, [0, 1, 2, 0, 2, 3]); M.line([[-h, y, z0 + .15], [-h + .15, y, z0], [h - .15, y, z0], [h, y, z0 + .15], [h, y, z1], [-h, y, z1]], 0, true);
        for (const x of [-.6, .6]) M.line([[x * h, y, z0], [x * h, y, z1]], 0); M.line([[-h * .92, y, z1], [-h * .55, y, z1 + .22], [-h * .55, y, z1]], 1); M.line([[h * .92, y, z1], [h * .55, y, z1 + .22], [h * .55, y, z1]], 1); };
    pose('biplane', 8, (M, u) => {
        M.loft([oct(-2.05, .42), oct(-1.75, .5), oct(-.6, .5), oct(.6, .42, .05), oct(1.6, .26, .14), oct(2.5, .08, .22)], 0, { hoops: [0, 1, 3, 5], posts: 2 });
        M.line(oct(-2.12, .3), 1, true);                                                     // the cowl's lip
        for (const s of [0, .5]) { const a = (u + s) * TAU, c = Math.cos(a), d = Math.sin(a); M.line([[c * .15, d * .15, -2.2], [c * 1.15, d * 1.15, -2.22]], 1); }      // propeller blades
        M.line(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return [Math.cos(a) * 1.15, Math.sin(a) * 1.15, -2.24]; }), 1, true);   // and the blur of them
        wing(M, -.42, -1.25, -.1, 5.6); wing(M, 1.05, -1.5, -.35, 6.1);
        for (const x of [-2, 2]) { M.line([[x, -.42, -1.1], [x * 1.04, 1.05, -1.35]], 1); M.line([[x, -.42, -.25], [x * 1.04, 1.05, -.5]], 1); M.line([[x, -.42, -1.1], [x * 1.04, 1.05, -.5]], 1); }   // struts and a wire
        for (const x of [-.35, .35]) { M.line([[x, .42, -1.2], [x * 1.3, 1.05, -1.35]], 1); M.line([[x, .42, -.55], [x * 1.3, 1.05, -.5]], 1); }   // cabane struts
        M.line([[-.32, .5, -.2], [-.28, .62, .25], [.28, .62, .25], [.32, .5, -.2]], 1); M.line(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return [Math.cos(a) * .18, .78 + Math.sin(a) * .18, .55]; }), 0, true);   // windscreen and pilot
        { const P = [[-1.15, .2, 2.5], [-1.05, .2, 1.85], [1.05, .2, 1.85], [1.15, .2, 2.5]]; M.faces(P, [0, 1, 2, 0, 2, 3]); M.line(P, 0, true); }   // tailplane
        { const P = [[0, .25, 1.75], [0, 1.25, 2.3], [0, 1.25, 2.6], [0, .22, 2.55]]; M.faces(P, [0, 1, 2, 0, 2, 3]); M.line(P, 0, true); }      // fin
        for (const x of [-.7, .7]) { M.line([[x * .4, -.4, -1.3], [x, -1.15, -1], [x * .4, -.4, -.5]], 1); M.line(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU; return [x * 1.08, -1.15 + Math.sin(a) * .3, -1 + Math.cos(a) * .3]; }), 0, true); }   // wheels
        M.line([[-.7, -1.15, -1], [.7, -1.15, -1]], 1);
    });
})();

// The ornithopter: a dragonfly of a machine, a glazed bubble at the nose, a slim body and tail, and three pairs of long wings beating in a ripple.
(() => { const { pose, tube } = BUILD;
pose('thopter', 12, (M, u) => { const T = Math.PI * 2, box = (z, w, h, y = 0, b = 0) => [[-w, y + h, z], [w, y + h, z], [w + b, y - h, z], [-w - b, y - h, z]];
    M.loft([box(-4.3, .25, .2, .1), box(-3.7, .7, .55, .15), box(-2.8, .95, .75, .1, .1), box(-1.2, 1.05, .8, .05, .1), box(.6, 1, .75, .05, .05), box(1.8, .6, .5, .15), box(3.5, .3, .28, .3), box(7.4, .2, .18, .45)], 0, { caps: [true, true] });
    M.line([[-.25, .3, -4.3], [-.7, .7, -3.7], [-.95, .85, -2.8]], 5); M.line([[.25, .3, -4.3], [.7, .7, -3.7], [.95, .85, -2.8]], 5); M.line([[-.7, .7, -3.7], [.7, .7, -3.7]], 5); M.line([[-.95, .85, -2.8], [.95, .85, -2.8]], 5); M.line([[0, .3, -4.3], [0, .7, -3.7], [0, .85, -2.8]], 5); for (const sd of [-1, 1]) M.line([[sd * .25, -.1, -4.3], [sd * .7, -.2, -3.7], [sd * .7, .7, -3.7]], 5);
    for (const z of [.2, .9]) M.line(box(z, 1.03, .77, .05, .07), 1, true);
    for (const sd of [-1, 1]) { tube(M, [[sd * 1.55, -.35, -1.9, .1], [sd * 1.55, -.35, -1.6, .42], [sd * 1.55, -.35, .9, .42], [sd * 1.55, -.35, 1.5, .3]], 0, 8, { hoops: [1, 2] }); M.line(Array.from({ length: 9 }, (_, k) => { const a = k / 8 * T; return [sd * 1.55 + Math.cos(a) * .3, -.35 + Math.sin(a) * .3, 1.52]; }), 8); M.line([[sd * 1.05, -.1, -1], [sd * 1.25, -.25, -1]], 0); M.line([[sd * 1.05, -.1, .6], [sd * 1.25, -.25, .6]], 0); }
    M.line([[-1.7, .45, 7.3], [1.7, .45, 7.3], [1.7, .45, 8.1], [-1.7, .45, 8.1]], 0, true); for (const sd of [-1, 1]) M.line([[sd * 1.7, .45, 7.3], [sd * 1.7, 1.2, 7.8], [sd * 1.7, 1.2, 8.2], [sd * 1.7, .45, 8.1]], 0);
    const blink = u < .25 ? 1 : .001;
    for (const [z0, ph, len] of [[-1.7, 0, 7], [-.1, .33, 6.3], [1.5, .66, 5.4]]) for (const sd of [-1, 1]) { const a = Math.sin((u + ph) * T) * .32 + .04, c = Math.cos(a), sn = Math.sin(a), at = (r, dz, dy = 0) => [sd * (1.05 + r * c) - sd * dy * sn, .75 + r * sn + dy * c, z0 + dz], ch = r => 1.5 - r / len * .35;
        M.line([at(0, -.75), at(len, -.6), at(len, ch(len) - .6), at(0, .75)], 1, true); M.line([at(0, -.4), at(len, -.35)], 1); for (let k = 1; k < 6; k++) { const r = len * k / 6; M.line([at(r, -.75 + r / len * .15), at(r, ch(r) - .75)], 1); } M.line([at(len * .35, ch(len * .35) - 1.05), at(len * .9, ch(len * .9) - 1.05)], 1);
        const hb = at(.15, 0, -.15); M.line([[sd * .95, .55, z0 - .3], hb, [sd * .95, .55, z0 + .3]], 0); M.line([[sd * 1.05, -.3, z0], at(1.3, 0)], 4);
        if (z0 < 0) { const [x, y, z] = at(len + .15, -.1), q = .22 * blink; M.line([[x, y + q, z], [x + q, y, z], [x, y - q, z], [x - q, y, z]], sd < 0 ? 2 : 3, true); } } });
})();
