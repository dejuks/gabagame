// The players in Floodlight Football: one body built from rings and moved by fourteen joints.
// Joint angles are in degrees. Running and walking follow the usual hip, knee and ankle curves of a human stride.
const Footballer = (() => {
  const T = THREE, JOINTS = [ // name, parent, position when standing straight. The figure faces +z and its left side is +x.
    ['hips', -1, 0, .96, 0], ['spine', 0, 0, 1.08, 0], ['chest', 1, 0, 1.24, 0], ['head', 2, 0, 1.5, 0],
    ['armL', 2, .185, 1.42, 0], ['foreL', 4, .2, 1.14, 0], ['armR', 2, -.185, 1.42, 0], ['foreR', 6, -.2, 1.14, 0],
    ['thighL', 0, .095, .92, 0], ['shinL', 8, .1, .5, 0], ['footL', 9, .1, .09, -.01], ['thighR', 0, -.095, .92, 0], ['shinR', 11, -.1, .5, 0], ['footR', 12, -.1, .09, -.01]];
  const id = Object.fromEntries(JOINTS.map((j, i) => [j[0], i]));

  // ---- body ----
  function body(kit, number, look) {
    const pos = [], nor = [], col = [], uv = [], si = [], sw = [], idx = [], tint = c => new T.Color(c), WHITE = [.97, .03];
    const put = (x, y, z, nx, ny, nz, c, u, w) => { const l = Math.hypot(nx, ny, nz) || 1; pos.push(x, y, z); nor.push(nx / l, ny / l, nz / l); col.push(c.r, c.g, c.b); uv.push(...u); const [a, b, k] = w; si.push(a, b, 0, 0); sw.push(1 - k, k, 0, 0); };
    // rings: [y, half width, half depth, color, joint, second joint, share of the second, x shift, z shift]
    function tube(cx, rings, seg = 14, cap) {
      const start = pos.length / 3; rings.forEach((r, i) => { const [y, rx, rz, c, a, b = a, k = 0, ox = 0, oz = 0] = r, p = rings[Math.max(0, i - 1)], q = rings[Math.min(rings.length - 1, i + 1)], slope = -((q[1] + q[2]) - (p[1] + p[2])) / 2 / ((q[0] - p[0]) || 1e-3), t = tint(c);
        for (let s = 0; s <= seg; s++) { const w = s / seg * Math.PI * 2, u = Math.sin(w), v = Math.cos(w); put(cx + ox + u * rx, y, oz + v * rz, u * rz, slope * Math.min(rx, rz), v * rx, t, WHITE, [id[a], id[b], k]); } });
      const down = rings[0][0] > rings.at(-1)[0]; for (let i = 0; i < rings.length - 1; i++) for (let s = 0; s < seg; s++) { const a = start + i * (seg + 1) + s, b = a + seg + 1; down ? idx.push(a, b, a + 1, b, b + 1, a + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); }
      if (cap) { const r = rings.at(-1), n = pos.length / 3; put(cx + (r[7] || 0), r[0], r[8] || 0, 0, down ? -1 : 1, 0, tint(r[3]), WHITE, [id[r[4]], id[r[4]], 0]); const e = start + (rings.length - 1) * (seg + 1); for (let s = 0; s < seg; s++) down ? idx.push(e + s, n, e + s + 1) : idx.push(e + s, e + s + 1, n); }
    }
    function blob(x, y, z, rx, ry, rz, c, j, seg = 12, shape) { // an egg, optionally reshaped
      const start = pos.length / 3, t = tint(c), H = Math.max(6, seg * .7 | 0); for (let i = 0; i <= H; i++) for (let s = 0; s <= seg; s++) { const a = i / H * Math.PI, b = s / seg * Math.PI * 2, n = [Math.sin(a) * Math.sin(b), Math.cos(a), Math.sin(a) * Math.cos(b)], m = shape ? shape(...n) : [1, 1, 1]; put(x + n[0] * rx * m[0], y + n[1] * ry * m[1], z + n[2] * rz * m[2], n[0] / rx, n[1] / ry, n[2] / rz, t, WHITE, [id[j], id[j], 0]); }
      for (let i = 0; i < H; i++) for (let s = 0; s < seg; s++) { const a = start + i * (seg + 1) + s, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    const { shirt, trim, shorts, socks, boots, gloves } = kit, skin = look.skin, dim = (c, k) => '#' + tint(c).multiplyScalar(k).getHexString();
    // shirt, neck
    tube(0, [[.9, .152, .108, dim(shirt, .5), 'hips'], [.9, .172, .122, shirt, 'hips'], [.97, .17, .12, shirt, 'hips'], [1.06, .158, .113, dim(shirt, .93), 'hips', 'spine', .5], [1.15, .16, .114, shirt, 'spine'], [1.24, .172, .121, shirt, 'spine', 'chest', .5], [1.33, .184, .126, shirt, 'chest'], [1.4, .182, .118, shirt, 'chest'], [1.44, .16, .102, shirt, 'chest'], [1.475, .112, .086, shirt, 'chest'], [1.495, .072, .07, trim, 'chest'], [1.505, .062, .062, trim, 'chest']], 20);
    tube(0, [[1.45, .06, .06, skin, 'chest'], [1.52, .054, .057, skin, 'chest', 'head', .5], [1.6, .054, .06, skin, 'head']], 12);
    // the number: a patch that follows the back of the shirt
    { const start = pos.length / 3, cell = (number - 1) % 8, W = 9, rows = [[1.36, .1885, .1235], [1.29, .181, .1245], [1.22, .172, .1215], [1.13, .16, .1155]], white = tint('#fff'); rows.forEach(([y, rx, rz], i) => { for (let s = 0; s <= W; s++) { const w = Math.PI + (s / W - .5) * 1.7, u = Math.sin(w), v = Math.cos(w); put(u * (rx + .003), y, v * (rz + .003), u * rz, 0, v * rx, white, [(cell % 4 + .03 + s / W * .94) / 4, 1 - (Math.floor(cell / 4) + .04 + i / 3 * .92) / 3], y > 1.25 ? [2, 2, 0] : y > 1.2 ? [1, 2, .5] : [1, 1, 0]); } }); for (let i = 0; i < 3; i++) for (let s = 0; s < W; s++) { const a = start + i * (W + 1) + s, b = a + W + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
    // head
    const face = (x, y, z) => { const jaw = y < 0 ? 1 + y * .3 : 1, flat = z > 0 ? .95 : 1.04; return [jaw * (y > .3 ? 1.02 : 1), 1, (y < -.2 ? 1 + y * .12 : 1) * flat]; };
    blob(0, 1.68, .012, .076, .118, .098, skin, 'head', 18, face); blob(0, 1.668, .108, .012, .021, .015, dim(skin, .95), 'head', 8); for (const s of [-1, 1]) { blob(s * .077, 1.675, .004, .01, .028, .018, dim(skin, .9), 'head', 7); blob(s * .029, 1.692, .097, .012, .0065, .006, '#f4f0ea', 'head', 7); blob(s * .029, 1.692, .1015, .006, .006, .004, '#1c1410', 'head', 6); blob(s * .03, 1.711, .099, .018, .0045, .006, look.hair, 'head', 6); }
    blob(0, 1.627, .098, .022, .005, .006, dim(skin, .68), 'head', 8); if (look.beard) blob(0, 1.635, .02, .072, .072, .091, dim(look.hair, 1.1), 'head', 14, (x, y, z) => { const on = z > -.1 && y < .1; return on ? [1, 1, z > .75 && y > -.35 ? .8 : 1] : [.7, .5, .7]; });
    if (look.style !== 'bald') blob(0, 1.7, -.003, .083, look.style === 'tall' ? .128 : .11, .104, look.hair, 'head', 18, (x, y, z) => { const line = z > .25 ? .42 : z > -.25 ? -.1 : -.55; return y > line ? [1, 1, z > .3 ? .93 : 1] : [.8, .82, .8]; });
    if (look.style === 'bun') blob(0, 1.765, -.095, .035, .035, .035, look.hair, 'head', 9);
    // shorts and legs
    tube(0, [[1.0, .158, .11, shorts, 'hips'], [.92, .166, .117, shorts, 'hips'], [.84, .15, .11, shorts, 'hips'], [.8, .07, .08, dim(shorts, .6), 'hips']], 18, true);
    for (const [s, q] of [[1, 'L'], [-1, 'R']]) {
      const th = 'thigh' + q, sh = 'shin' + q, ft = 'foot' + q, ar = 'arm' + q, fo = 'fore' + q, x = s * .098;
      tube(x, [[.94, .082, .1, shorts, 'hips', th, .3], [.86, .092, .108, shorts, 'hips', th, .75], [.76, .096, .108, shorts, th], [.63, .099, .108, shorts, th], [.615, .1, .109, trim, th], [.6, .099, .108, trim, th], [.6, .085, .092, dim(shorts, .35), th]], 14);
      tube(x, [[.88, .08, .09, skin, th], [.7, .077, .086, skin, th], [.58, .064, .071, skin, th], [.52, .054, .06, skin, th, sh, .3], [.48, .053, .059, skin, th, sh, .7], [.43, .053, .058, skin, sh], [.42, .058, .063, trim, sh], [.4, .058, .064, trim, sh], [.395, .058, .064, socks, sh], [.33, .058, .068, socks, sh, sh, 0, 0, -.008], [.25, .05, .056, socks, sh, sh, 0, 0, -.008], [.16, .038, .042, socks, sh, sh, 0, 0, -.006], [.1, .036, .042, socks, sh, ft, .6, 0, -.006], [.06, .036, .045, socks, ft]], 12);
      blob(x, .05, .045, .046, .052, .142, boots, ft, 14, (a, b, c) => [c < -.3 ? .85 : 1, b < 0 ? .8 : c > .3 ? .75 : 1.1, 1]); blob(x, .016, .045, .045, .014, .138, '#e9ecef', ft, 12);
      const ax = s * .197, long = kit.long; tube(ax, [[1.465, .03, .04, shirt, 'chest', ar, .3, -s * .03], [1.45, .056, .062, shirt, 'chest', ar, .6, -s * .014], [1.4, .063, .068, shirt, ar], [1.3, .061, .065, shirt, ar], ...(long ? [[1.18, .05, .053, shirt, ar, fo, .3], [1.1, .048, .05, shirt, ar, fo, .7], [.98, .042, .043, shirt, fo], [.9, .037, .037, trim, fo]] : [[1.215, .062, .066, shirt, ar], [1.205, .062, .066, trim, ar], [1.19, .061, .065, trim, ar], [1.19, .05, .052, dim(shirt, .4), ar]])], 12);
      tube(ax + s * .003, long ? [[.92, .03, .031, skin, fo], [.885, .025, .028, skin, fo]] : [[1.3, .043, .046, skin, ar], [1.2, .043, .045, skin, ar], [1.14, .037, .039, skin, ar, fo, .5], [1.06, .04, .04, skin, fo], [.95, .031, .032, skin, fo], [.885, .025, .028, skin, fo]], 10);
      blob(ax + s * .004, .83, .008, gloves ? .034 : .021, gloves ? .085 : .068, gloves ? .058 : .04, gloves || skin, fo, 10); blob(ax - s * .006, .845, .04, .012, .036, .014, gloves || skin, fo, 7);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); g.setIndex(idx); return g;
  }
  // Shirt numbers of one team on one small picture. The bottom row is plain white, for everything that is not a number.
  const numbers = (V, kit) => V.texture(512, 384, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = kit.shirt; x.fillRect(0, 0, w, 256); x.fillStyle = kit.ink; x.font = '800 112px Figtree,Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 8; i++) x.fillText(i + 1, i % 4 * 128 + 64, (i >> 2) * 128 + 68); });
  function create(kit, number, look, material) {
    const bones = JOINTS.map(() => new T.Bone()); JOINTS.forEach(([, p, x, y, z], i) => { const q = JOINTS[p]; bones[i].position.set(x - (q ? q[2] : 0), y - (q ? q[3] : 0), z - (q ? q[4] : 0)); if (q) bones[p].add(bones[i]); bones[i].rotation.order = 'YXZ'; });
    const m = new T.SkinnedMesh(body(kit, number, look), material), root = new T.Group(); m.add(bones[0]); m.bind(new T.Skeleton(bones)); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; root.add(m); root.scale.setScalar(look.size); return { root, bones, mesh: m };
  }

  // ---- movement ----
  // A pose is a list of angles in this order. thigh: + forward, knee: + bent, foot: + toes up, arm: + forward, side: + away from the body.
  const N = ['thighL', 'sideL', 'kneeL', 'footL', 'thighR', 'sideR', 'kneeR', 'footR', 'armL', 'outL', 'elbowL', 'armR', 'outR', 'elbowR', 'bend', 'twist', 'tilt', 'nod', 'turn', 'pitch', 'roll', 'yaw', 'y'], K = Object.fromEntries(N.map((n, i) => [n, i])), SIZE = N.length, rad = Math.PI / 180;
  const RUN = { hip: [36, 28, 12, -6, -18, -9, 14, 38, 50, 46], knee: [18, 40, 38, 22, 20, 54, 96, 108, 76, 30], foot: [5, 20, 22, 5, -24, -20, -6, 0, 5, 6] }, WALK = { hip: [25, 20, 10, 0, -9, -10, 6, 22, 28, 27], knee: [5, 16, 12, 6, 7, 32, 58, 54, 25, 5], foot: [0, -6, 5, 10, 12, -14, -5, 0, 1, 1] };
  const curve = (a, t) => { t = (t % 1 + 1) % 1 * 10; const i = Math.floor(t), f = t - i, p = a[(i + 9) % 10], q = a[i % 10], r = a[(i + 1) % 10], s = a[(i + 2) % 10]; return q + .5 * f * (r - p + f * (2 * p - 5 * q + 4 * r - s + f * (3 * (q - r) + s - p))); };
  const mix = (a, b, k) => a + (b - a) * k, stride = v => Math.min(4.1, .72 + .46 * v);
  // Moves with a start and an end, as key frames [time from 0 to 1, angles]. They are written for the right foot or a dive to the left, and mirrored for the other side.
  const MOVES = {
    pass: [[0, {}], [.2, { thighR: -24, kneeR: 62, footR: -10, twist: -10, armL: 28, outL: 26, armR: -26, outR: 20 }], [.36, { thighR: 24, sideR: 6, kneeR: 22, footR: 4, twist: 10, thighL: 6, kneeL: 20, armL: -8, outL: 30, bend: 10 }], [.58, { thighR: 42, kneeR: 16, twist: 14, armL: -22, outL: 28 }], [1, {}]],
    shoot: [[0, {}], [.2, { thighR: -42, sideR: 10, kneeR: 102, footR: -28, twist: -26, armL: 52, outL: 58, armR: -48, outR: 32, bend: 2, thighL: 24, kneeL: 24 }], [.36, { thighR: 34, sideR: 6, kneeR: 26, footR: -34, twist: 18, thighL: 4, kneeL: 24, armL: -14, outL: 52, armR: -20, outR: 26, bend: 20 }], [.55, { thighR: 82, sideR: -6, kneeR: 14, footR: -26, twist: 32, armL: -46, outL: 40, bend: 16, thighL: -10, kneeL: 10, y: .05 }], [1, {}]],
    slide: [[0, {}], [.16, { pitch: -48, thighR: 74, kneeR: 12, thighL: 42, kneeL: 88, armL: -58, outL: 42, armR: -48, outR: 52, y: -.56 }], [.62, { pitch: -60, roll: -14, thighR: 72, sideR: 10, kneeR: 6, footR: 10, thighL: 66, kneeL: 138, footL: -30, armL: -72, outL: 46, elbowL: 30, armR: 20, outR: 62, y: -.74, nod: 30 }], [.84, { pitch: 14, thighR: 70, kneeR: 92, thighL: 12, kneeL: 106, bend: 34, armL: 20, y: -.42 }], [1, {}]],
    fall: [[0, {}], [.14, { pitch: 34, thighR: 40, kneeR: 72, thighL: -20, kneeL: 62, armL: 92, armR: 84, outL: 20, outR: 26, y: -.2 }], [.32, { pitch: 82, thighR: 8, kneeR: 34, thighL: -8, kneeL: 48, armL: 142, armR: 128, elbowL: 62, elbowR: 70, y: -.8, nod: -26 }], [.66, { pitch: 80, thighR: 26, kneeR: 60, thighL: 0, kneeL: 30, armL: 104, armR: 96, elbowL: 96, elbowR: 92, y: -.79, nod: -30 }], [.86, { pitch: 24, thighR: 86, kneeR: 98, thighL: 4, kneeL: 104, bend: 30, armL: 30, armR: 24, y: -.42 }], [1, {}]],
    dive: [[0, {}], [.12, { roll: -20, thighL: 46, kneeL: 72, thighR: 10, kneeR: 30, sideR: 14, armL: 78, armR: 70, outL: 30, y: -.18, bend: 14 }], [.34, { roll: -72, thighL: 26, kneeL: 52, thighR: -8, kneeR: 16, sideR: 24, armL: 168, outL: 6, elbowL: 6, armR: 162, outR: 10, elbowR: 10, y: .12, tilt: -6 }], [.52, { roll: -88, thighL: 40, kneeL: 66, thighR: 6, kneeR: 34, armL: 160, elbowL: 26, armR: 150, elbowR: 34, y: -.66 }], [.76, { roll: -80, thighL: 62, kneeL: 88, thighR: 40, kneeR: 74, armL: 110, elbowL: 70, armR: 96, elbowR: 76, y: -.74 }], [.9, { roll: -20, thighL: 84, kneeL: 100, thighR: 30, kneeR: 104, bend: 26, armL: 40, armR: 30, y: -.42 }], [1, {}]],
    grab: [[0, {}], [.3, { armL: 74, armR: 74, elbowL: 52, elbowR: 52, outL: -4, outR: -4, bend: 14, thighL: 18, kneeL: 34, thighR: 14, kneeR: 28 }], [1, { armL: 48, armR: 48, elbowL: 92, elbowR: 92, outL: -8, outR: -8, bend: 12 }]],
    head: [[0, {}], [.3, { bend: -22, nod: -18, armL: 40, armR: 40, outL: 46, outR: 46, elbowL: 70, elbowR: 70, thighL: -14, thighR: -10, kneeL: 62, kneeR: 54, y: .32 }], [.48, { bend: 24, nod: 20, armL: -20, armR: -20, outL: 40, outR: 40, thighL: 16, thighR: 14, kneeL: 30, kneeR: 24, y: .42 }], [.8, { bend: 14, thighL: 24, thighR: 24, kneeL: 44, kneeR: 44, y: -.06 }], [1, {}]],
    toss: [[0, { armL: 168, armR: 168, elbowL: 66, elbowR: 66, outL: 8, outR: 8, bend: -14 }], [.3, { armL: 192, armR: 192, elbowL: 92, elbowR: 92, outL: 8, outR: 8, bend: -24, thighL: 14, thighR: -14 }], [.42, { armL: 128, armR: 128, elbowL: 18, elbowR: 18, bend: 20 }], [.7, { armL: 62, armR: 62, elbowL: 12, elbowR: 12, bend: 30 }], [1, {}]],
    roll: [[0, {}], [.26, { armR: -74, outR: 18, elbowR: 14, twist: -28, armL: 44, thighL: 30, kneeL: 34 }], [.44, { armR: 62, outR: 12, elbowR: 10, twist: 24, bend: 30, thighL: 44, kneeL: 52, thighR: -22, kneeR: 40, y: -.14 }], [1, {}]]
  };
  const flip = n => n.endsWith('L') ? n.slice(0, -1) + 'R' : n.endsWith('R') ? n.slice(0, -1) + 'L' : n, ODD = new Set(['twist', 'tilt', 'turn', 'roll', 'yaw']);
  const want = new Float32Array(SIZE);
  function move(o, name, t, other) {
    const f = MOVES[name]; let i = 1; while (i < f.length - 1 && f[i][0] < t) i++; const [t0, a] = f[i - 1], [t1, b] = f[i], u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))), k = u * u * (3 - 2 * u), names = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const n of names) { const j = K[other ? flip(n) : n], s = other && ODD.has(n) ? -1 : 1, was = o[j]; o[j] = mix(n in a ? a[n] * s : was, n in b ? b[n] * s : was, k); }
  }
  // Works out the pose of one player. p.speed, p.back (moving backward), p.ph (place in the stride), p.lean and p.act drive it.
  function pose(p, dt, time) {
    const o = want, v = p.speed, run = Math.max(0, Math.min(1, (v - 1.6) / 1.6)), go = Math.min(1, v / .9), amp = mix(1, .74 + .34 * Math.min(1.1, v / 7), run), ph = p.back ? -p.ph : p.ph; o.fill(0);
    for (const [s, add] of [['R', 0], ['L', .5]]) { const c = n => mix(curve(WALK[n], ph + add), curve(RUN[n], ph + add) * (n === 'foot' ? 1 : amp), run); o[K['thigh' + s]] = mix(10, c('hip'), go); o[K['knee' + s]] = mix(18, c('knee'), go); o[K['foot' + s]] = mix(8, c('foot'), go); o[K['side' + s]] = mix(7, 1, go); }
    const swing = Math.cos(ph * Math.PI * 2), a = mix(22, 46 * amp, run) * go; o[K.armR] = -swing * a + 4 * run; o[K.armL] = swing * a + 4 * run; o[K.outL] = o[K.outR] = mix(9, 15, run); o[K.elbowL] = mix(18, 88 + swing * 18, run); o[K.elbowR] = mix(18, 88 - swing * 18, run);
    const still = 1 - go, w = time * 1.7 + p.n * 2 + p.t; o[K.bend] = mix(6, 5 + v * 1.2, run) + Math.sin(w) * 1.6 * still; o[K.twist] = swing * mix(5, 11, run) * go; o[K.yaw] = -swing * mix(4, 8, run) * go; o[K.nod] = -o[K.bend] * .7; o[K.turn] = p.gaze || 0; o[K.pitch] = p.lean[0]; o[K.roll] = p.lean[1]; o[K.tilt] = -p.lean[1] * .5 + Math.sin(w * .5) * 1.4 * still;
    if (p.style === 'keeper' && !p.act && !p.holds) { const k = 1 - run * .6; o[K.armL] = mix(o[K.armL], 34, k); o[K.armR] = mix(o[K.armR], 34, k); o[K.outL] = mix(o[K.outL], 32, k); o[K.outR] = mix(o[K.outR], 32, k); o[K.elbowL] = mix(o[K.elbowL], 62, k); o[K.elbowR] = mix(o[K.elbowR], 62, k); o[K.bend] += 12 * k; o[K.thighL] += 14 * k * still; o[K.thighR] += 14 * k * still; o[K.kneeL] += 20 * k * still; o[K.kneeR] += 20 * k * still; o[K.sideL] += 7 * k; o[K.sideR] += 7 * k; }
    if (p.joy) { const b = Math.sin(time * 9 + p.n); o[K.armL] = 158 + b * 12; o[K.armR] = 158 - b * 12; o[K.outL] = o[K.outR] = 24; o[K.elbowL] = o[K.elbowR] = 24 + b * 10; o[K.nod] = -12; }
    if (p.sad) { o[K.armL] = o[K.armR] = 26; o[K.outL] = o[K.outR] = -4; o[K.elbowL] = o[K.elbowR] = 96; o[K.nod] = 26; }
    if (p.holds) for (const [n, x] of [['armL', 48], ['armR', 48], ['elbowL', 92], ['elbowR', 92], ['outL', -8], ['outR', -8]]) o[K[n]] = x;
    if (p.throws) for (const [n, x] of [['armL', 168], ['armR', 168], ['elbowL', 66], ['elbowR', 66], ['outL', 8], ['outR', 8]]) o[K[n]] = x;
    // Put the lower foot on the ground, with a short flight between steps when running.
    let low = 0; for (const s of 'LR') { const h = o[K['thigh' + s]] * rad, k = o[K['knee' + s]] * rad, f = o[K['foot' + s]] * rad; low = Math.max(low, .42 * Math.cos(h) + .41 * Math.cos(h - k) + Math.max(0, Math.sin(k - h - f)) * .13); }
    o[K.y] = low - .83 + run * .045 * Math.max(0, Math.cos((ph - .45) * Math.PI * 4)); const ground = o[K.y];
    if (p.act && MOVES[p.act.k]) { move(o, p.act.k, Math.min(1, p.act.t / p.act.len), p.act.flip); const key = p.act.k === 'pass' || p.act.k === 'shoot'; if (key) o[K.y] = mix(ground, o[K.y], .5); }
    const s = p.snap ? 1 : 1 - Math.exp(-dt * (p.act ? 26 : 17)); p.snap = false; for (let i = 0; i < SIZE; i++) p.P[i] += (o[i] - p.P[i]) * s;
  }
  function apply(fig, P, x, z, yaw, lift = 0) {
    const b = fig.bones, g = n => P[K[n]] * rad, k = fig.root.scale.y; fig.root.position.set(x, lift, z); fig.root.rotation.y = yaw; b[0].position.y = .96 + P[K.y]; b[0].rotation.set(g('pitch'), g('yaw'), g('roll'));
    b[1].rotation.set(g('bend') * .5, g('twist') * .4, g('tilt') * .5); b[2].rotation.set(g('bend') * .5, g('twist') * .6, g('tilt') * .5); b[3].rotation.set(g('nod'), g('turn'), 0);
    for (const [s, m, i] of [['L', 1, 4], ['R', -1, 6]]) { b[i].rotation.set(-g('arm' + s), 0, m * g('out' + s)); b[i + 1].rotation.set(-g('elbow' + s), 0, 0); }
    for (const [s, m, i] of [['L', 1, 8], ['R', -1, 11]]) { b[i].rotation.set(-g('thigh' + s), 0, m * g('side' + s)); b[i + 1].rotation.set(g('knee' + s), 0, 0); b[i + 2].rotation.set(-g('foot' + s), 0, 0); }
  }
  return { create, numbers, pose, apply, stride, SIZE, K, id };
})();
