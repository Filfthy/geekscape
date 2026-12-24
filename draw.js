'use strict';
// Drawing: glowing lines over black faces, so hills and models hide what is behind them.
const canvas = document.getElementById('view');
const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
if (!gl) { document.body.insertAdjacentHTML('beforeend', '<p>This needs WebGL 2, which this browser or graphics card does not offer.</p>'); throw new Error('WebGL 2 is unavailable'); }
canvas.addEventListener('webglcontextlost', e => e.preventDefault());
canvas.addEventListener('webglcontextrestored', () => location.reload());

const options = new URLSearchParams(location.search);
const GRID = 512, SPAN = 104;      // heights kept for each layer of ground, and how many squares of it are drawn
const PACK = (options.get('pack') || '5,8').split(',').map(Number);      // lines of ground nearer together on the screen than this, in line widths, are thinned out
const CELL = 12, HORIZON = 600;      // the game's grid, and where its ground ends

const draw = (() => {
    const COMMON = `#version 300 es
        precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D;
        uniform mat4 uView;         // the world, seen from the camera, onto the screen
        uniform vec3 uEye;
        uniform vec2 uScreen;       // in pixels
        uniform float uWidth;       // of a line, in pixels
        uniform float uGround;      // how much of the ground shows (0 in space)
        uniform float uTime, uFloor; // and the height the land settles to far off
        vec4 seen(vec3 p) { return uView * vec4(p - uEye, 1.0); }
        // Deep under the sea, things further off turn to the colour of the water and are lost in it.
        // And once we are under at all, nothing much further than a few hundred metres shows, however far the Distance slider reaches.
        uniform float uMurk, uUnder;
        vec3 murky(vec3 c, float d) { float m = uMurk * smoothstep(60.0, 330.0, d); return mix(c, vec3(0.03, 0.2, 0.24) * (c.r + c.g + c.b), m * 0.6) * (1.0 - max(uMurk * 0.95 * smoothstep(110.0, 420.0, d), uUnder * smoothstep(320.0, 520.0, d))); }
        // The last stretch before the mountains settles flat, so the ground ends on the horizon.
        uniform vec2 uSettle; uniform float uKeep;     // where it settles, which grows with the Distance slider; and 1 for things that never settle
        float settle(vec2 p) { return 1.0 - smoothstep(uSettle.x, uSettle.y, distance(p, uEye.xz)); }
        // But whatever stands tall keeps its height, and is there in full as its lines come up out of the dark: a mountain that swelled up out of the flat as we came would look alive. Not under a roof, which has to come down to meet the floor.
        uniform float uTall;
        float level(vec3 p) { return mix(uFloor, p.y, max(settle(p.xz), uTall * smoothstep(9.0, 32.0, p.y - uFloor) * (1.0 - smoothstep(uSettle.y, uSettle.y * 1.055, distance(p.xz, uEye.xz))))); }
    `;
    const LINE = `
        out float vSide; flat out float vHalf; out vec3 vColour;
        uniform vec2 uPack;         // how close lines may come, in their own widths, before every other one is left out
        // How far from this line, on the screen, its neighbours are: the further off of the two, in pixels.
        float apart(vec4 a, vec4 b, vec4 l, vec4 m) {
            if (min(min(a.w, b.w), min(l.w, m.w)) < 1.0) return 1e4; vec2 s = uScreen * 0.5, p = a.xy / a.w * s, d = b.xy / b.w * s - p, u = l.xy / l.w * s - p, v = m.xy / m.w * s - p; float len = length(d); if (len < 0.05) return max(length(u), length(v));
            return max(abs(u.x * d.y - u.y * d.x), abs(v.x * d.y - v.y * d.x)) / len;
        }
        // Puts one corner of a line from a to b, both already in view.
        vec4 stroke(vec4 a, vec4 b, int corner, float width) {
            const float NEAR = 0.6;
            if (a.w < NEAR && b.w < NEAR) return vec4(2.0, 2.0, 2.0, 1.0);
            if (a.w < NEAR) a = mix(a, b, (NEAR - a.w) / (b.w - a.w));
            if (b.w < NEAR) b = mix(b, a, (NEAR - b.w) / (a.w - b.w));
            vec2 pa = a.xy / a.w * uScreen * 0.5, pb = b.xy / b.w * uScreen * 0.5, d = pb - pa;
            float len = length(d); d = len > 1e-4 ? d / len : vec2(1.0, 0.0);
            bool end = corner == 1 || corner == 3 || corner == 5; float side = corner == 2 || corner == 3 || corner == 4 ? 1.0 : -1.0;
            vHalf = width * 0.5; float room = vHalf + 0.8; vSide = side * room;
            vec4 p = end ? b : a;
            p.xy += (vec2(-d.y, d.x) * side * room + d * (end ? 0.4 : -0.4)) / uScreen * 2.0 * p.w;
            p.z -= 0.004;                   // just in front of the face it edges
            return p;
        }
        const int CORNER[6] = int[6](0, 1, 2, 2, 1, 3);
    `;
    const INKED = `#version 300 es
        precision highp float; in float vSide; flat in float vHalf; in vec3 vColour; out vec4 colour;
        void main() { colour = vec4(vColour * clamp(vHalf + 0.6 - abs(vSide), 0.0, 1.0), 1.0); }`;
    const BLACK = `#version 300 es
        precision highp float; out vec4 colour; void main() { colour = vec4(0.0, 0.0, 0.0, 1.0); }`;

    function program(vertex, fragment) {
        const p = gl.createProgram();
        for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
            const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Shader: ' + gl.getShaderInfoLog(s));
            gl.attachShader(p, s);
        }
        gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Program: ' + gl.getProgramInfoLog(p));
        const at = { p }; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; at[n] = gl.getUniformLocation(p, n); }
        return at;
    }

    // ---------- The ground ----------
    const GROUND = COMMON + `
        uniform sampler2D uHeights, uColours;
        uniform ivec2 uCorner;      // the first square, counted from the planet's origin
        uniform ivec2 uBase;        // and the square that everything drawn is measured from
        uniform float uCell;
        uniform vec3 uLand;         // the colour of all the land just now
        uniform vec4 uSlip, uTear; uniform float uSlipBy;      // a strip of ground slipped sideways, and a square torn out, in The Board
        bool torn(vec3 p) { return abs(p.x - uTear.x) < uTear.z && abs(p.z - uTear.y) < uTear.w; }
        const int GRID = ${GRID}; uniform int uSpan; uniform float uRoof;
        ivec2 wrap(ivec2 g) { return g & (GRID - 1); }
        bool open(ivec2 g) { return uRoof > 0.5 && texelFetch(uHeights, wrap(g), 0).r > 9000.0; }      // no cave roof here
        vec4 paintAt(ivec2 g) { vec4 c = texelFetch(uColours, wrap(g), 0); return c.a > 0.1 && c.a < 0.4 ? vec4(mix(uLand, vec3(1.0, 0.7, 0.1), c.r), 0.0) : c; }
        vec3 spot(ivec2 g) {
            vec3 p = vec3(float(g.x - uBase.x) * uCell, texelFetch(uHeights, wrap(g), 0).r, float(g.y - uBase.y) * uCell); vec2 o = vec2(g) * uCell;
            float wet = paintAt(g).a; if (wet > 0.93 && wet < 0.97) p.y += sin(o.x * 0.17 + o.y * 0.05 + uTime * 1.5) * 0.3 + sin(o.y * 0.15 - o.x * 0.08 - uTime * 1.2) * 0.3; else if (wet > 0.9) p.y += sin(o.x * 0.11 + uTime * 0.9) * 0.1 + sin(o.y * 0.16 - uTime * 0.7 + o.x * 0.05) * 0.1;
            else if (wet > 0.5) p.y += sin(o.x * 0.052 + o.y * 0.021 + uTime * 0.8) * 0.62 + sin(o.y * 0.083 - o.x * 0.03 - uTime * 0.95) * 0.4;     // a swell, the same as swell() in stage.js
            p.y = level(p); if (abs(p.z - uSlip.y) < uSlip.w && abs(p.x - uSlip.x) < uSlip.z) { p.x += uSlipBy; p.y += abs(uSlipBy) * 0.7; } return p;
        }
    `;
    const groundFaces = program(GROUND + `
        void main() {
            int q = gl_VertexID / 6, c = gl_VertexID % 6;
            ivec2 g = uCorner + ivec2(q % uSpan, q / uSpan) + (c == 0 ? ivec2(0, 0) : c == 1 || c == 4 ? ivec2(0, 1) : c == 2 || c == 3 ? ivec2(1, 0) : ivec2(1, 1));
            ivec2 g0 = uCorner + ivec2(q % uSpan, q / uSpan); if (open(g0) || open(g0 + ivec2(1, 0)) || open(g0 + ivec2(0, 1)) || open(g0 + ivec2(1, 1))) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
            vec3 p = spot(g);
            gl_Position = seen(p);
        }`, BLACK);
    const groundLines = program(GROUND + LINE + `
        // Which way the face on this side of an edge is turned: above 0 one way, below 0 the other.
        float facing(vec3 a, vec3 b, vec3 c) { vec3 n = cross(b - a, c - a), e = uEye - a; return dot(n, e) / max(1e-4, length(n) * length(e)); }
        void main() {
            int q = gl_VertexID / 6, dir = q % 3; q /= 3;      // across, along, and the slant that splits each square, which shows only as the crest of a hill
            ivec2 g = uCorner + ivec2(q % uSpan, q / uSpan), h = g + (dir == 0 ? ivec2(1, 0) : dir == 1 ? ivec2(0, 1) : ivec2(1, 0)), l = g + (dir == 1 ? ivec2(1, 0) : dir == 0 ? ivec2(0, 1) : ivec2(0, 0)), m = g + (dir == 0 ? ivec2(1, -1) : dir == 1 ? ivec2(-1, 1) : ivec2(1, 1));
            if (dir == 2) g += ivec2(0, 1);
            vec3 a = spot(g), b = spot(h); int corner = CORNER[gl_VertexID % 6];
            vec4 ca = paintAt(g), cb = paintAt(h);
            float d = distance(uEye, (a + b) * 0.5), across = length((a.xz + b.xz) * 0.5 - uEye.xz);
            // Further off, every other line goes, then every other one of those; and wherever they close up on the screen till there is hardly black between them, the same again, so that ground is always lines and never a solid band.
            int n = dir == 0 ? g.y : g.x; float near = uCell; vec3 pl = spot(l), pm = spot(m);
            float keep = (n & 1) == 1 ? 1.0 - smoothstep(30.0, 44.0, d / near) : (n & 2) == 2 ? 1.0 - smoothstep(90.0, 120.0, d / near) : 1.0;
            int even = (n & 1) != 0 ? 1 : (n & 2) != 0 ? 2 : (n & 4) != 0 ? 4 : (n & 8) != 0 ? 8 : (n & 16) != 0 ? 16 : 32; keep *= smoothstep(uPack.x, uPack.y, apart(seen(a), seen(b), seen(pl), seen(pm)) * float(even) / uWidth);
            float w = min(ca.a, cb.a);                           // water: long calm lines only
            if (w > 0.5 && dir == 1) keep *= w > 0.9 ? 0.25 : 0.4;
            if (dir == 2) keep = 0.0;
            if (w < 0.5) {                                       // where a face we see meets one we do not, that is the edge of the hill, and it always shows
                float s = facing(a, b, pl), t = -facing(a, b, pm);
                if (s * t < 0.0) keep = max(keep, smoothstep(0.0, 0.012, min(abs(s), abs(t))));
            }
            keep *= mix(1.0, 0.55, smoothstep(80.0, 600.0, d)) * (1.0 - smoothstep(uSettle.x * 0.96, uSettle.y, across)) * uGround;
            if (torn(a) && torn(b) || open(g) || open(h)) keep = 0.0;
            bool slipped = abs(a.z - uSlip.y) < uSlip.w && abs(a.x - uSlip.x) < uSlip.z + 12.0 && abs(b.z - uSlip.y) < uSlip.w;      // the strip that slipped flares up
            if (slipped) keep = max(keep, 0.85);
            if (keep < 0.012) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
            vColour = murky((corner == 1 || corner == 3 ? cb.rgb : ca.rgb) * keep, d);
            if (slipped) vColour = mix(vColour, (uSlipBy > 0.0 ? vec3(1.0, 0.2, 0.9) : vec3(0.2, 0.9, 1.0)) * keep, 0.8);
            gl_Position = stroke(seen(a), seen(b), corner, uWidth * mix(1.0, 0.72, smoothstep(60.0, 700.0, d)));
        }`, INKED);

    // ---------- The surface of the sea, over a land that lies under it ----------
    // Black like everything else, so from above it hides the bed and from below it hides the sky.
    const SHEET = COMMON + `
        layout(location = 0) in vec2 aCell; uniform float uSea, uBelow; uniform vec2 uShift;
        vec3 top(vec2 p) {
            vec2 o = p + uShift; float far = 1.0 - smoothstep(250.0, 700.0, distance(p, uEye.xz)), t = uTime;
            vec2 sway = vec2(sin(o.y * 0.043 + t * 0.55 + sin(o.x * 0.021)), cos(o.x * 0.051 - t * 0.48 + sin(o.y * 0.027))) * 5.5 * far;
            float y = sin(o.x * 0.052 + o.y * 0.021 + t * 0.8) * 0.75 + sin(o.y * 0.083 - o.x * 0.03 - t * 0.95) * 0.5;
            // Flat right round us, so we are plainly above it or plainly under it, never inside a wave looking up at the bed.
            return vec3(p.x + sway.x, uSea + y * far * smoothstep(12.0, 48.0, distance(p, uEye.xz)), p.y + sway.y);
        }
    `;
    const sheetFaces = program(SHEET + `
        void main() { int c = gl_VertexID % 6; gl_Position = seen(top(aCell + 24.0 * (c == 0 ? vec2(0.0) : c == 1 || c == 4 ? vec2(0.0, 1.0) : c == 2 || c == 3 ? vec2(1.0, 0.0) : vec2(1.0)))); }`, BLACK);
    const sheetLines = program(SHEET + LINE + `
        void main() {
            int q = gl_VertexID / 6, corner = CORNER[gl_VertexID % 6]; bool end = corner == 1 || corner == 3;
            vec2 u = aCell, v = aCell + 24.0 * (q == 0 ? vec2(1.0, 0.0) : q == 1 ? vec2(0.0, 1.0) : vec2(1.0, 1.0)); if (q == 2) { u += vec2(0.0, 24.0); v -= vec2(0.0, 24.0); }
            vec3 a = top(u), b = top(v); float d = distance(uEye, (a + b) * 0.5);
            // From above, long calm lines as on any water; from below, a net with light moving over it.
            vec2 m = (a.xz + b.xz) * 0.5 + uShift; float run = 0.5 + 0.5 * sin(m.x * 0.061 + uTime * 0.9 + 2.0 * sin(m.y * 0.037 - uTime * 0.6)), over = q == 0 ? 0.62 : 0.14;
            if (q < 2) { vec2 o = q == 0 ? vec2(0.0, 24.0) : vec2(24.0, 0.0); int n = int(floor((q == 0 ? aCell.y : aCell.x) / 24.0 + 0.5)), even = (n & 1) != 0 ? 1 : (n & 2) != 0 ? 2 : (n & 4) != 0 ? 4 : (n & 8) != 0 ? 8 : 16; over *= smoothstep(uPack.x, uPack.y, apart(seen(a), seen(b), seen(top(u + o)), seen(top(u - o))) * float(even) / uWidth); }
            if (q == 2) over = 0.0; float under = (q == 2 ? 0.3 : 0.55) * (0.3 + 0.9 * run * run);
            float k = mix(over * mix(1.0, 0.6, smoothstep(80.0, 500.0, d)) * (1.0 - smoothstep(620.0, 780.0, d)), under * mix(1.0, 0.5, smoothstep(80.0, 500.0, d)) * (1.0 - smoothstep(660.0, 800.0, d)), uBelow) * uGround;
            if (k < 0.012) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
            vColour = murky(mix(vec3(0.05, 0.34, 0.95), vec3(0.25, 0.9, 1.0), uBelow) * k * (1.0 + 1.6 * uMurk), d * 0.3);
            gl_Position = stroke(seen(a), seen(b), corner, uWidth * mix(1.0, 0.75, smoothstep(60.0, 600.0, d)));
        }`, INKED);
    class Sheet { // the squares of it round about, found afresh each time we have moved on by one
        constructor() { this.n = 0; this.buffer = gl.createBuffer(); this.array = gl.createVertexArray(); gl.bindVertexArray(this.array); gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 1); gl.bindVertexArray(null); }
        follow(world, x, z) {
            const C = 24, R = Math.min(100, Math.round(46 * Math.max(1, REACH.v))), i0 = Math.floor(x / C), j0 = Math.floor(z / C); if (world.sheet && this.at && this.at[0] === i0 && this.at[1] === j0 && this.at[2] === base[0] && this.at[3] === base[1] && this.at[4] === R) return;
            if (!world.sheet) { world.sheet = new Map(); } this.at = [i0, j0, base[0], base[1], R];
            const near = world.leg(-z + R * C + 200)[0].kinds[0].under || world.leg(-z - R * C - 200)[0].kinds[0].under || world.fronts.some(f => Math.abs(f.u + z) < R * C + 1400); this.n = 0; if (!near) return;
            const list = []; for (let i = i0 - R; i <= i0 + R; i++) for (let j = j0 - R; j <= j0 + R; j++) { if ((i - i0) ** 2 + (j - j0) ** 2 > R * R) continue; const k = i * 67108864 + j; let wet = world.sheet.get(k); if (wet === undefined) world.sheet.set(k, wet = world.depth((i + .5) * C, (j + .5) * C) > .24); if (wet) list.push(i * C - base[0], j * C - base[1]); }
            if (world.sheet.size > 60000) world.sheet = new Map(); this.n = list.length / 2; gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.DYNAMIC_DRAW);
        }
        paint(at, n, below) { gl.uniform1f(at.uSea, SEA); if (at.uBelow) gl.uniform1f(at.uBelow, below); gl.uniform2f(at.uShift, base[0] % 6283, base[1] % 6283); gl.bindVertexArray(this.array); gl.drawArraysInstanced(gl.TRIANGLES, 0, n, this.n); }
    }

    // ---------- Models ----------
    const PLACE = `
        uniform sampler2D uPoints; uniform usampler2D uLinks;
        uniform int uPointsAt, uLinksAt, uCount, uFrames;
        uniform vec2 uBusy;         // the model's size, and how many lines it has
        uniform float uLit;
        uniform vec4 uFade;         // objects come up out of the dark between these distances; how dim a busy one may get; and from how far off a big one does
        uniform float uSize, uRound;        // the model's true size; and how far from its middle any part of it ever is
        layout(location = 0) in vec4 aPlace;     // where, and how big
        layout(location = 1) in vec4 aPose;      // turned, step of the walk, tipped, brightness
        layout(location = 2) in vec3 aInk;
        bool aside() { vec4 c = uView * vec4(aPlace.xyz - uEye, 1.0); float r = uRound * aPlace.w + 12.0; return c.w < -r || abs(c.x) > c.w + r * (1.0 + length(vec3(uView[0][0], uView[1][0], uView[2][0]))); }     // behind us, or off to one side: nothing of it need be worked out
        // The bigger it is the further off it begins to show, and the longer it takes about it: see FADES in route.js.
        vec2 emerge() { float t = smoothstep(4.0, 20.0, uSize * aPlace.w), a = mix(uFade.x, uFade.y, 0.6); return vec2(mix(a, a * 1.04, t), mix(uFade.y, uFade.w, t)); }
        float roomy(uint w) { float room = float(w) / 65535.0 * uBusy.x * aPlace.w * uScreen.y * 1.25 / distance(uEye, aPlace.xyz) / uWidth; return smoothstep(2.6, 3.8, room); }
        ivec2 cell(int i) { return ivec2(i & 2047, i >> 11); }
        uvec4 link(int i) { return texelFetch(uLinks, cell(uLinksAt + i), 0); }
        vec3 point(int i) {
            int F = abs(uFrames); float f = fract(aPose.y < 0.0 ? -aPose.y + uTime * 0.11 : aPose.y) * float(F); int a = int(f) % F, b = uFrames < 0 ? a + 1 : (a + 1) % F;      // a negative count: the model keeps an end frame to blend into
            vec3 p = texelFetch(uPoints, cell(uPointsAt + a * uCount + i), 0).xyz;
            if (uFrames != 1) p = mix(p, texelFetch(uPoints, cell(uPointsAt + b * uCount + i), 0).xyz, fract(f));
            float s = sin(aPose.z), c = cos(aPose.z); p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
            s = sin(aPose.x); c = cos(aPose.x); p = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
            return p * aPlace.w + vec3(aPlace.x, mix(level(aPlace.xyz), aPlace.y, uKeep), aPlace.z);
        }
    `;
    const modelFaces = program(COMMON + PLACE + `
        void main() {
            vec2 r = emerge(); if (distance(uEye, aPlace.xyz) > mix(r.x, r.y, 0.55) || aside()) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }    // too faint to hide anything
            uvec4 t = link(gl_VertexID / 3); if (t.w > 0u && roomy(t.w) < 0.02) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
            gl_Position = seen(point(int(t[gl_VertexID % 3])));
        }`, BLACK);
    const INKS = ['w', 'r', 'g', 'y', 'c', 'm', 'u', 'o', 't', 'b', 'v', 'A'].map(k => `vec3(${INK[k].map(x => x.toFixed(3))})`).join(', ');
    const modelLines = program(COMMON + PLACE + LINE + `
        const vec3 INKS[12] = vec3[12](${INKS});
        void main() {
            vec2 r = emerge(); float d = distance(uEye, aPlace.xyz); if (d > r.y || aside()) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
            uvec4 e = link(gl_VertexID / 6); int corner = CORNER[gl_VertexID % 6];
            float k = (1.0 - smoothstep(r.x, r.y, d)) * mix(1.0, 0.55, smoothstep(150.0, 900.0, d)) * aPose.w * uLit;
            if (e.w > 0u) k *= roomy(e.w);      // this one's lines know how much room they have: too little, and it is left out
            else k *= clamp(aPlace.w * uBusy.x * uScreen.y * 1.25 / d / uBusy.y, uFade.z, 1.0);    // dimmer as its lines crowd together
            if (k < 0.012) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
            vColour = murky((e.z > 0u ? INKS[int(e.z) - 1] : aInk) * k, d);
            gl_Position = stroke(seen(point(int(e.x))), seen(point(int(e.y))), corner, uWidth * mix(1.05, 0.7, smoothstep(40.0, 420.0, d)));
        }`, INKED);

    // ---------- Loose lines: sky, birds ----------
    const looseLines = program(COMMON + LINE + `
        layout(location = 0) in vec3 aFrom; layout(location = 1) in vec3 aTo; layout(location = 2) in vec4 aInk;   // brightness-coloured, and width
        uniform float uFar;         // 1: directions in the sky; 0: places in the world
        void main() {
            vColour = uFar > 0.5 ? aInk.rgb : murky(aInk.rgb, distance(uEye, (aFrom + aTo) * 0.5));
            vec4 a = uFar > 0.5 ? uView * vec4(aFrom, 1.0) : seen(aFrom), b = uFar > 0.5 ? uView * vec4(aTo, 1.0) : seen(aTo);
            gl_Position = stroke(a, b, CORNER[gl_VertexID], uWidth * aInk.w);
            if (uFar > 0.5) gl_Position.z = 0.0;
        }`, INKED);
    const dots = program(COMMON + `
        layout(location = 0) in vec4 aDot;      // a direction or a place in a box, and a size
        uniform float uFar; uniform vec3 uBox, uDrift, uInk; uniform float uBright, uSize, uLines; out vec3 vColour; flat out vec3 vFlake;
        void main() {
            vFlake = vec3(0.0, 1.0, 0.0);
            if (uFar > 0.5) {
                gl_Position = uView * vec4(aDot.xyz * 100.0, 1.0); gl_Position.z = 0.0;
                vColour = uInk * uBright * (0.4 + 0.6 * fract(aDot.w * 7.31)) * (0.85 + 0.15 * sin(uTime * 1.3 + aDot.w * 400.0)); gl_PointSize = uWidth * (1.3 + aDot.w * 1.6);
            } else {                            // snow and embers: a box of them that moves along with the camera
                vec3 p = mod(aDot.xyz * uBox + uDrift + vec3(sin(uTime * 0.7 + aDot.w * 50.0), 0.0, cos(uTime * 0.6 + aDot.w * 70.0)), uBox) - uBox * 0.5;
                gl_Position = uView * vec4(p, 1.0); float d = length(p);
                vColour = uInk * uBright * (1.0 - smoothstep(uBox.x * 0.25, uBox.x * 0.5, d)) * smoothstep(1.5, 5.0, d) * (0.55 + 0.45 * fract(aDot.w * 9.7)); gl_PointSize = clamp(uWidth * 30.0 * uSize * (0.6 + 0.8 * fract(aDot.w * 5.3)) / d, uWidth * mix(1.0, 1.7, min(1.0, uSize - 1.0)), uWidth * 3.0 * uSize);
                if (uLines > 1.5) { float near = clamp(uWidth * 160.0 * (0.6 + 0.8 * fract(aDot.w * 5.3)) / d, uWidth * 3.0, uWidth * 22.0); gl_PointSize = near; vFlake = vec3(near / uWidth, 2.0, 0.0); }      // rain: a streak
                else if (uLines > 0.5) { float near = clamp(uWidth * 105.0 * (0.6 + 0.8 * fract(aDot.w * 5.3)) / d, uWidth * 2.6, uWidth * 15.0); gl_PointSize = near; float turn = aDot.w * 90.0 + uTime * (fract(aDot.w * 3.7) - 0.5) * 1.1; vFlake = vec3(near / uWidth, cos(turn), sin(turn)); }
            }
        }`, `#version 300 es
        precision highp float; in vec3 vColour; flat in vec3 vFlake; out vec4 colour;
        float stroke(vec2 p, vec2 a, vec2 b) { vec2 q = b - a; return length(p - a - q * clamp(dot(p - a, q) / dot(q, q), 0.0, 1.0)); }
        void main() {
            if (vFlake.y > 1.5) { vec2 p = gl_PointCoord - 0.5; float near = stroke(p, vec2(0.05, -0.47), vec2(-0.05, 0.47)); colour = vec4(vColour * (1.0 - smoothstep(0.15, 0.9, near * vFlake.x)), 1.0); return; }      // a raindrop: one short slanting streak
            if (vFlake.x > 0.0) {               // a snowflake drawn in lines: six arms, with barbs when it is near enough to see them, or a small cross far off
                vec2 p = gl_PointCoord - 0.5; p = vec2(p.x * vFlake.y - p.y * vFlake.z, p.x * vFlake.z + p.y * vFlake.y); float size = vFlake.x, near = 9.0;
                if (size < 6.0) near = min(stroke(p, vec2(-0.42, 0.0), vec2(0.42, 0.0)), stroke(p, vec2(0.0, -0.42), vec2(0.0, 0.42)));
                else { float a = atan(p.y, p.x), k = 1.0471975512; a = abs(mod(a + k * 0.5, k) - k * 0.5); vec2 q = length(p) * vec2(cos(a), sin(a)); near = stroke(q, vec2(0.0), vec2(0.43, 0.0)); if (size > 11.0) near = min(near, stroke(q, vec2(0.25, 0.0), vec2(0.36, 0.1))); }
                colour = vec4(vColour * (1.0 - smoothstep(0.2, 0.95, near * size)), 1.0); return;
            }
            colour = vec4(vColour * (1.0 - smoothstep(0.25, 0.5, length(gl_PointCoord - 0.5))), 1.0); }`);

    // ---------- The glow ----------
    const FULL = `#version 300 es
        out vec2 vUv; void main() { vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(vUv * 2.0 - 1.0, 0.0, 1.0); }`;
    const blur = program(FULL, `#version 300 es
        precision highp float; uniform sampler2D uFrom; uniform vec2 uStep; in vec2 vUv; out vec4 colour;
        void main() { vec4 c = texture(uFrom, vUv) * 0.2; for (int i = 1; i < 6; i++) { float w = exp(-float(i * i) / 11.0) * 0.2; c += (texture(uFrom, vUv + uStep * float(i)) + texture(uFrom, vUv - uStep * float(i))) * w; } colour = c * 0.83; }`);
    const finish = program(FULL, `#version 300 es
        precision highp float; uniform sampler2D uSharp, uGlowA, uGlowB; uniform float uLight; in vec2 vUv; out vec4 colour;
        void main() { vec3 c = texture(uSharp, vUv).rgb; c += texture(uGlowA, vUv).rgb * 0.75 + texture(uGlowB, vUv).rgb * 0.55; colour = vec4(c * uLight, 1.0); }`);

    // ---------- Storage ----------
    const bare = gl.createVertexArray();
    function texture(format, w, h, filter = gl.NEAREST) {
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        return t;
    }
    // All the models, packed end to end in two textures.
    let points = 0, links = 0; const packed = {};
    for (const [k, M] of Object.entries(MODELS)) { packed[k] = { points, edges: links, faces: links + M.e.length / 3, edgeCount: M.e.length / 3, faceCount: M.t.length / 3, n: M.n, frames: M.p.length, tail: !!M.tail, size: M.size, tint: M.tint, lift: M.tint && !(M.gap && M.size < 24) ? 1.25 : 1, bold: M.gap ? 1 : +(M.bold === true ? 3 : M.bold === false ? 1 : M.bold ?? (M.tint ? 3 : 1)) }; points += M.n * M.p.length; links += M.e.length / 3 + M.t.length / 3; }
    const rows = n => Math.ceil(n / 2048), P = new Float32Array(rows(points) * 2048 * 4), E = new Uint16Array(rows(links) * 2048 * 4);
    for (const [k, M] of Object.entries(MODELS)) {
        const at = packed[k]; let i = at.points * 4; let far = 0; for (const f of M.p) for (let j = 0; j < f.length; j += 3) { const a = f[j], b = f[j + 1], c = f[j + 2], r = a * a + b * b + c * c; if (r > far) far = r; P[i] = a; P[i + 1] = b; P[i + 2] = c; i += 4; } at.round = Math.sqrt(far);
        i = at.edges * 4; for (let j = 0; j < M.e.length; j += 3, i += 4) { E[i] = M.e[j]; E[i + 1] = M.e[j + 1]; E[i + 2] = M.e[j + 2]; E[i + 3] = M.gap ? Math.max(1, Math.round(Math.min(1, M.gap[j / 3]) * 65535)) : 0; }
        for (let j = 0; j < M.t.length; j += 3, i += 4) { E[i] = M.t[j]; E[i + 1] = M.t[j + 1]; E[i + 2] = M.t[j + 2]; E[i + 3] = M.solid ? Math.round(Math.min(1, M.solid[j / 3]) * 65535) : 0; }
    }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const pointTexture = texture(gl.RGBA32F, 2048, rows(points)); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 2048, rows(points), gl.RGBA, gl.FLOAT, P);
    const linkTexture = texture(gl.RGBA16UI, 2048, rows(links)); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 2048, rows(links), gl.RGBA_INTEGER, gl.UNSIGNED_SHORT, E);

    const base = [0, 0], FAR = 65520;      // everything is drawn as measured from here, which now and then moves up to where we are
    function rebase(x, z) { if (Math.abs(x - base[0]) < FAR * .6 && Math.abs(z - base[1]) < FAR * .6) return false; base[0] = Math.round(x / FAR) * FAR; base[1] = Math.round(z / FAR) * FAR; return true; }
    // Copies of one model placed around the world.
    let KEPT = new Float32Array(1100);
    class Placed {
        constructor(model) { this.model = packed[model]; this.count = 0; this.buffer = gl.createBuffer(); this.array = gl.createVertexArray(); gl.bindVertexArray(this.array); gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
            [[4, 0], [4, 16], [3, 32]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null); }
        fill(items) {
            this.count = items.length; if (!items.length) return; const d = new Float32Array(items.length * 11); let i = 0; const tint = this.model.tint;      // a model with a tint is that colour wherever it stands, whatever it is asked for in
            for (const q of items) { d[i] = q.x - base[0]; d[i + 1] = q.y; d[i + 2] = q.z - base[1]; d[i + 3] = q.s; d[i + 4] = q.yaw; d[i + 5] = q.step || 0; d[i + 6] = q.tip || 0; d[i + 7] = (q.bright ?? 1) * this.model.lift; const ink = tint || q.ink; d[i + 8] = ink[0]; d[i + 9] = ink[1]; d[i + 10] = ink[2]; i += 11; }
            gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); this.data = d;
        }
        // Only those that can be seen from here need go to the card at all: the same test as aside() and emerge() above, with a little to spare. Gives how many, and leaves the right list bound.
        seen(near, wide) {
            const d = this.data, m = this.model, V = scene.view, ex = scene.eye[0] - base[0], ey = scene.eye[1], ez = scene.eye[2] - base[1], side = 1 + Math.hypot(V[0], V[4], V[8]), all = this.count * 11; if (all > KEPT.length) KEPT = new Float32Array(all * 2); let n = 0;
            for (let i = 0; i < all; i += 11) {
                const x = d[i] - ex, y = d[i + 1] - ey, z = d[i + 2] - ez, w = V[3] * x + V[7] * y + V[11] * z + V[15], r = m.round * d[i + 3] * 1.001 + 12.5; if (w < -r || Math.abs(V[0] * x + V[4] * y + V[8] * z + V[12]) > w + r * side) continue;
                let t = Math.min(1, Math.max(0, (m.size * d[i + 3] - 4) / 16)); t = t * t * (3 - 2 * t); if (Math.sqrt(x * x + y * y + z * z) > (near + (wide - near) * t) * 1.001 + .5) continue;
                for (let k = 0; k < 11; k++) KEPT[n + k] = d[i + k]; n += 11;
            }
            if (!n) return 0; if (n === all) { gl.bindVertexArray(this.array); return this.count; }
            if (!this.few) { this.few = gl.createBuffer(); this.fewArray = gl.createVertexArray(); gl.bindVertexArray(this.fewArray); gl.bindBuffer(gl.ARRAY_BUFFER, this.few); [[4, 0], [4, 16], [3, 32]].forEach(([k, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 44, o); gl.vertexAttribDivisor(i, 1); }); }
            gl.bindBuffer(gl.ARRAY_BUFFER, this.few); gl.bufferData(gl.ARRAY_BUFFER, KEPT.subarray(0, n), gl.STREAM_DRAW); gl.bindVertexArray(this.fewArray); return n / 11;
        }
    }
    const stance = l => { let n = 0; for (const q of l) { const k = q.ink; n = n * 1.000003 + q.x * 1.13 + q.y * 1.37 + q.z * 1.71 + q.s * 2.9 + q.yaw * 2.33 + (q.step || 0) * 3.19 + (q.tip || 0) * 4.73 + (q.bright ?? 1) * 5.31 + k[0] * .7 + k[1] * .9 + k[2] * 1.3; } return n; };      // one number for how they all stand just now
    class Group { // any number of models, drawn model by model
        constructor() { this.sets = new Map(); this.all = []; }
        fill(items) { this.all = items; const by = new Map(); for (const q of items) { let l = by.get(q.m); if (!l) by.set(q.m, l = []); l.push(q); }
            for (const [k, s] of this.sets) if (!by.has(k)) s.count = 0; for (const [k, l] of by) { let s = this.sets.get(k); if (!s) this.sets.set(k, s = new Placed(k)); s.fill(l); s.items = l; s.was = stance(l); } }
        // For things that mostly stand still: only the sorts of which one has moved, turned or taken a step since they were last drawn are sent again.
        freshen() { for (const [k, s] of this.sets) { if (!s.count) continue; for (const q of s.items) if (q.m !== k) { this.fill(this.all); return; } const now = stance(s.items); if (now !== s.was) { s.was = now; s.fill(s.items); } } }
        paint(at, faces, near, wide) { for (const s of this.sets.values()) { if (!s.count) continue; const m = s.model, n = faces ? m.faceCount * 3 : m.edgeCount * 6; if (!n) continue; const many = s.seen(near, wide); if (!many) continue;
            gl.uniform1i(at.uPointsAt, m.points); gl.uniform1i(at.uLinksAt, faces ? m.faces : m.edges); gl.uniform1i(at.uCount, m.n); gl.uniform1i(at.uFrames, m.tail ? 1 - m.frames : m.frames); if (at.uBusy) gl.uniform2f(at.uBusy, m.size * m.bold, m.edgeCount); if (at.uSize) gl.uniform1f(at.uSize, m.size); if (at.uRound) gl.uniform1f(at.uRound, m.round);
            gl.drawArraysInstanced(gl.TRIANGLES, 0, n, many); } }
    }
    class Loose { // a list of separate lines, made afresh each frame
        constructor(sky) { this.sky = sky; this.data = new Float32Array(40000); this.n = 0; this.buffer = gl.createBuffer(); this.array = gl.createVertexArray(); gl.bindVertexArray(this.array); gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
            [[3, 0], [3, 12], [4, 24]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null); }
        clear() { this.n = 0; }
        line(a, b, ink, k = 1, width = 1) { if (k < .01) return; if (this.n + 10 > this.data.length) { const d = new Float32Array(this.data.length * 2); d.set(this.data); this.data = d; }
            const d = this.data, X = this.sky ? 0 : base[0], Z = this.sky ? 0 : base[1]; let i = this.n; d[i++] = a[0] - X; d[i++] = a[1]; d[i++] = a[2] - Z; d[i++] = b[0] - X; d[i++] = b[1]; d[i++] = b[2] - Z; d[i++] = ink[0] * k; d[i++] = ink[1] * k; d[i++] = ink[2] * k; d[i++] = width; this.n = i; }
        paint(far) { if (!this.n) return; const at = use(looseLines); gl.uniform1f(at.uFar, far ? 1 : 0); gl.bindVertexArray(this.array); gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer); gl.bufferData(gl.ARRAY_BUFFER, this.data.subarray(0, this.n), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, this.n / 10); }
    }
    const shade = program(COMMON + `layout(location = 0) in vec3 aSpot; void main() { gl_Position = uView * vec4(aSpot, 1.0); gl_Position.z = 0.0; }`, BLACK);
    class Shade { // black shapes in the sky: planets and mountains hide what is behind them
        constructor() { this.data = []; this.buffer = gl.createBuffer(); this.array = gl.createVertexArray(); gl.bindVertexArray(this.array); gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); }
        clear() { this.data.length = 0; }
        triangle(a, b, c) { this.data.push(...a, ...b, ...c); }
        paint() { if (!this.data.length) return; use(shade); gl.disable(gl.BLEND); gl.bindVertexArray(this.array); gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.data), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, this.data.length / 3); gl.enable(gl.BLEND); }
    }
    class Sky { // layers from the back to the front, each with its black shapes and its lines
        constructor() { this.layers = []; this.n = 0; this.fronts = []; this.m = 0; }
        clear() { this.n = 0; this.m = 0; }
        // Layers painted after all the others, whenever they were made: the aurora and the mountains, always in front of the moons and planets.
        front() { if (this.m === this.fronts.length) this.fronts.push({ shade: new Shade(), lines: new Loose(true) }); const l = this.fronts[this.m++]; l.shade.clear(); l.lines.clear(); return l; }
        layer() { if (this.n === this.layers.length) this.layers.push({ shade: new Shade(), lines: new Loose(true) }); const l = this.layers[this.n++]; l.shade.clear(); l.lines.clear(); return l; }
        paint() { for (const [list, n] of [[this.layers, this.n], [this.fronts, this.m]]) for (let i = 0; i < n; i++) { list[i].shade.paint(); list[i].lines.paint(true); } }
    }
    function dotList(n, sky) { const r = randomFrom(99), d = new Float32Array(n * 4); for (let i = 0; i < n; i++) { if (sky) { const y = r() * 2 - 1, a = r() * TAU, c = Math.sqrt(1 - y * y); d.set([Math.cos(a) * c, y, Math.sin(a) * c, Math.pow(r(), 3)], i * 4); } else d.set([r(), r(), r(), r()], i * 4); }
        const array = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(array); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); return { array, n }; }
    const stars = dotList(2600, true), flakes = dotList(16000, false);

    // One layer of ground: a square of heights that rolls along under the camera.
    class Ground {
        constructor(cell, roof) { this.cell = cell; this.roof = !!roof; this.span = SPAN; this.heights = texture(gl.R32F, GRID, GRID); this.colours = texture(gl.RGBA8, GRID, GRID); this.at = null; }
        forget() { this.at = null; }
        follow(world, x, z) {
            // Only as much ground is worked out as the Distance slider draws, plus a margin, so a full rebuild stays quick.
            const N = this.size = Math.min(GRID, this.span + 24), gx = Math.round(x / this.cell) - N / 2, gz = Math.round(z / this.cell) - N / 2;
            if (!this.at || this.at[2] !== N || Math.abs(gx - this.at[0]) >= N || Math.abs(gz - this.at[1]) >= N) { this.load(world, gx, gz, N, N); this.at = [gx, gz, N]; if (world.dirty && !this.roof) world.dirty.length = 0; this.todo = []; return; }
            const [ox, oz] = this.at;
            if (gx > ox) this.load(world, ox + N, gz, gx - ox, N); else if (gx < ox) this.load(world, gx, gz, ox - gx, N);
            if (gz > oz) this.load(world, gx, oz + N, N, gz - oz); else if (gz < oz) this.load(world, gx, gz, N, oz - gz);
            this.at = [gx, gz, N];
            // Ground levelled since it was drawn (for an avenue or a tunnel) is drawn again, just the squares that changed, a few rows a frame so that nothing jerks.
            if (this.roof) return; const c = this.cell, todo = this.todo ||= []; if (world.dirty?.length) { for (const [x0, z0, x1, z1] of world.dirty) todo.push([Math.floor(x0 / c) - 1, Math.floor(z0 / c) - 1, Math.ceil(x1 / c) + 1, Math.ceil(z1 / c) + 1]); world.dirty.length = 0; }
            if (!todo.length) return; const t0 = performance.now(); while (todo.length && performance.now() - t0 < 2.5) { const r = todo[0], a = Math.max(gx, r[0]), A = Math.min(gx + N - 1, r[2]), b = Math.max(gz, r[1]), B = Math.min(gz + N - 1, r[3], b + 1); if (A < a || B < b) { todo.shift(); continue; } this.load(world, a, b, A - a + 1, B - b + 1); r[1] = B + 1; }
        }
        load(world, gx, gz, w, h) {
            const H = new Float32Array(w * h), K = new Uint8Array(w * h * 4), c = [0, 0, 0, 0];
            for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i++) { const x = (gx + k) * this.cell, z = (gz + j) * this.cell; H[i] = this.roof ? world.ceiling(x, z, c) : world.paint(x, z, world.height(x, z), c, this.cell); for (let q = 0; q < 4; q++) K[i * 4 + q] = clamp(c[q], 0, 1) * 255; }
            this.put(gx, gz, w, h, H, K);
        }
        // Heights and colours for a rectangle of squares, straight in: also for ground that moves while we look at it, such as a flood.
        put(gx, gz, w, h, H, K) {
            // It wraps round in the texture, so it may need up to four pieces.
            for (const [x0, pw, sx] of pieces(gx, w)) for (const [z0, ph, sz] of pieces(gz, h)) {
                gl.pixelStorei(gl.UNPACK_ROW_LENGTH, w); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, sx); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, sz);
                gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.heights); gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, z0, pw, ph, gl.RED, gl.FLOAT, H);
                gl.bindTexture(gl.TEXTURE_2D, this.colours); gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, z0, pw, ph, gl.RGBA, gl.UNSIGNED_BYTE, K);
            }
            gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0);
        }
        set(at) {
            gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.heights); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.colours);
            gl.uniform1i(at.uHeights, 0); gl.uniform1i(at.uColours, 1); gl.uniform1f(at.uCell, this.cell); gl.uniform2i(at.uBase, base[0] / this.cell, base[1] / this.cell); gl.uniform2i(at.uCorner, this.at[0] + (this.at[2] - this.span) / 2, this.at[1] + (this.at[2] - this.span) / 2); gl.uniform1i(at.uSpan, this.span); if (at.uRoof) gl.uniform1f(at.uRoof, this.roof ? 1 : 0); gl.bindVertexArray(bare);
        }
    }
    function pieces(from, n) { const out = []; let done = 0; while (done < n) { const at = (from + done) & (GRID - 1), len = Math.min(n - done, GRID - at); out.push([at, len, done]); done += len; } return out; }

    // ---------- The frame ----------
    let W = 0, H = 0, smoothed, whole, glows = [], scene = null, freed = [];
    function resize(width, height) {
        width = Math.max(2, width); height = Math.max(2, height); if (width === W && height === H) return; W = width; H = height; canvas.width = W; canvas.height = H;
        for (const f of freed) f(); freed = [];
        const frame = () => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); freed.push(() => gl.deleteFramebuffer(f)); return f; };
        smoothed = frame(); const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
        for (const [format, at] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); freed.push(() => gl.deleteRenderbuffer(r)); }
        const layer = (w, h) => { const f = frame(), t = texture(gl.RGBA8, w, h, gl.LINEAR); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); freed.push(() => gl.deleteTexture(t)); return { f, t, w, h }; };
        whole = layer(W, H); glows = [2, 4, 8].map(k => [layer(Math.ceil(W / k), Math.ceil(H / k)), layer(Math.ceil(W / k), Math.ceil(H / k))]);
    }
    function use(at) {
        gl.useProgram(at.p); if (at.uView) gl.uniformMatrix4fv(at.uView, false, scene.view); if (at.uEye) gl.uniform3f(at.uEye, scene.eye[0] - base[0], scene.eye[1], scene.eye[2] - base[1]);
        if (at.uScreen) gl.uniform2f(at.uScreen, W, H); if (at.uWidth) gl.uniform1f(at.uWidth, scene.width); if (at.uPack) gl.uniform2f(at.uPack, PACK[0], PACK[1]); if (at.uGround) gl.uniform1f(at.uGround, scene.ground); if (at.uFloor) gl.uniform1f(at.uFloor, scene.floor); if (at.uTall) gl.uniform1f(at.uTall, scene.tall ?? 1); if (at.uSettle) { const k = scene.near.span / SPAN; gl.uniform2f(at.uSettle, 500 * k, 590 * k); } if (at.uTime) gl.uniform1f(at.uTime, scene.time % 3600); if (at.uMurk) gl.uniform1f(at.uMurk, scene.murk || 0); if (at.uUnder) gl.uniform1f(at.uUnder, scene.below || 0); if (at.uSlip) { const q = scene.slip || [1e6, 1e6, 0, 0, 0], t = scene.tear || [1e6, 1e6, 0, 0]; gl.uniform4f(at.uSlip, q[0] - base[0], q[1] - base[1], q[2], q[3]); gl.uniform1f(at.uSlipBy, q[4]); gl.uniform4f(at.uTear, t[0] - base[0], t[1] - base[1], t[2], t[3]); } return at;
    }
    function dot(list, far, set) { const at = use(dots); gl.uniform1f(at.uFar, far ? 1 : 0); gl.uniform3fv(at.uInk, set.ink); gl.uniform1f(at.uBright, set.bright); if (!far) { gl.uniform3fv(at.uBox, set.box); gl.uniform3fv(at.uDrift, set.drift); gl.uniform1f(at.uSize, set.size); gl.uniform1f(at.uLines, set.lines || 0); } gl.bindVertexArray(list.array); gl.drawArrays(gl.POINTS, 0, far ? list.n : set.n); }

    function frame(s) { // s: view, eye, ground, time, light, near, far, groups, sky, birds, weather
        scene = s; s.width = Math.max(1, H / 1080 * 1.4);
        gl.bindFramebuffer(gl.FRAMEBUFFER, smoothed); gl.viewport(0, 0, W, H); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.disable(gl.DEPTH_TEST);
        if (s.stars > .01) dot(stars, true, { ink: [1, 1, 1], bright: .9 * s.stars }); s.sky.paint();
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
        const showGround = s.ground > .01;
        // Black faces first: they hide the sky and everything behind.
        gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); let at;
        if (showGround) { at = use(groundFaces); s.near.set(at); gl.drawArrays(gl.TRIANGLES, 0, s.near.span * s.near.span * 6); }
        if (showGround && s.roof) { at = use(groundFaces); s.roof.set(at); gl.drawArrays(gl.TRIANGLES, 0, s.roof.span * s.roof.span * 6); }
        const sheet = showGround && s.sheet.n; if (sheet) { at = use(sheetFaces); s.sheet.paint(at, 6); }
        const models = p => { const a = use(p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pointTexture); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, linkTexture); gl.uniform1i(a.uPoints, 0); gl.uniform1i(a.uLinks, 1); return a; };
        at = models(modelFaces); for (const g of s.groups) { gl.uniform4f(at.uFade, g.fade[0], g.fade[1], g.fade[2], g.wide || g.fade[1]); gl.uniform1f(at.uKeep, g.keep ? 1 : 0); g.group.paint(at, true, g.fade[1], g.wide || g.fade[1]); }
        gl.disable(gl.POLYGON_OFFSET_FILL); gl.enable(gl.BLEND); gl.depthMask(false);
        if (showGround) { at = use(groundLines); s.near.set(at); gl.uniform3fv(at.uLand, s.land); gl.drawArrays(gl.TRIANGLES, 0, s.near.span * s.near.span * 18); }
        if (showGround && s.roof) { at = use(groundLines); s.roof.set(at); gl.uniform3fv(at.uLand, s.land); gl.drawArrays(gl.TRIANGLES, 0, s.roof.span * s.roof.span * 18); }
        if (sheet) { at = use(sheetLines); s.sheet.paint(at, 18, s.below); }
        at = models(modelLines); for (const g of s.groups) { gl.uniform4f(at.uFade, g.fade[0], g.fade[1], g.fade[2], g.wide || g.fade[1]); gl.uniform1f(at.uKeep, g.keep ? 1 : 0); gl.uniform1f(at.uLit, g.lit ?? 1); g.group.paint(at, false, g.fade[1], g.wide || g.fade[1]); }
        s.loose.paint(false); if (s.weather) dot(flakes, false, s.weather);
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD);

        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, smoothed); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, whole.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        let from = whole; for (const [a] of glows) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, a.f); gl.blitFramebuffer(0, 0, from.w, from.h, 0, 0, a.w, a.h, gl.COLOR_BUFFER_BIT, gl.LINEAR); from = a; }
        gl.bindVertexArray(bare); gl.activeTexture(gl.TEXTURE0);
        for (const [a, b] of glows.slice(1)) for (const [p, q, x, y] of [[a, b, 1, 0], [b, a, 0, 1]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.viewport(0, 0, q.w, q.h); at = use(blur); gl.bindTexture(gl.TEXTURE_2D, p.t); gl.uniform1i(at.uFrom, 0); gl.uniform2f(at.uStep, x / p.w * 1.2, y / p.h * 1.2); gl.drawArrays(gl.TRIANGLES, 0, 3); }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); at = use(finish);
        [whole, glows[1][0], glows[2][0]].forEach((l, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, l.t); }); gl.uniform1i(at.uSharp, 0); gl.uniform1i(at.uGlowA, 1); gl.uniform1i(at.uGlowB, 2); gl.uniform1f(at.uLight, s.light);
        gl.drawArrays(gl.TRIANGLES, 0, 3); for (let i = 0; i < 3; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }
    }
    return { frame, resize, rebase, Sheet, Ground, Group, Loose, Sky, get size() { return [W, H]; } };
})();
