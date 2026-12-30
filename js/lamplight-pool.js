// Lamplight Pool. Lengths are meters, speeds are meters per second and spins are radians per second.
// Ball physics, kept apart from the drawing so that the computer player and the tests can run it too.
const Pool = (() => {
  const A = 1.27, B = .635, R = .028575, G = 9.81;               // half the playing area of a nine-foot table, and the ball radius
  const SLIDE = .2, ROLL = .01, TWIST = 10, THROW = .06, E = .95; // cloth sliding, cloth rolling, slowing of side spin, ball on ball friction and bounce
  const c = .093, m = .072, j = .075;
  const HOLES = [[-A - .034, -B - .034, .06], [0, -B - .056, .056], [A + .034, -B - .034, .06], [-A - .034, B + .034, .06], [0, B + .056, .056], [A + .034, B + .034, .06]];
  // Cushion noses as straight pieces, with the angled jaws that lead into each pocket.
  const WALLS = [], cut = (a, k) => [Math.cos(a) * k, Math.sin(a) * k], [cx, cz] = cut(.663, j), [sx, sz] = cut(1.326, .05);
  for (const u of [-1, 1]) for (const v of [-1, 1]) {
    WALLS.push([u * m, v * B, u * (A - c), v * B], [u * (A - c), v * B, u * (A - c + cx), v * (B + cz)], [u * m, v * B, u * (m - sx), v * (B + sz)], [u * A, v * (B - c), u * (A + cz), v * (B - c + cx)]);
  }
  WALLS.push([-A, c - B, -A, B - c], [A, c - B, A, B - c]);
  const ball = (n, x, z) => ({ n, x, z, vx: 0, vz: 0, wx: 0, wy: 0, wz: 0, in: false, hole: -1 });
  const moving = b => !b.in && (b.vx || b.vz || b.wy || b.wx || b.wz);
  function rack(rand = Math.random) {
    const mix = a => a.sort(() => rand() - .5), rest = mix([1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15]), s = [];
    // The black goes in the middle, and the two back corners hold one solid and one stripe.
    const solid = rest.splice(rest.findIndex(n => n < 8), 1)[0], stripe = rest.splice(rest.findIndex(n => n > 8), 1)[0], ends = mix([solid, stripe]);
    for (let r = 0, i = 0; r < 5; r++) for (let k = 0; k <= r; k++, i++) {
      const n = i === 4 ? 8 : i === 10 ? ends[0] : i === 14 ? ends[1] : rest.pop();
      s.push(ball(n, A / 2 + r * R * 1.742 + (rand() - .5) * 5e-4, (k - r / 2) * R * 2.012 + (rand() - .5) * 5e-4));
    }
    return [ball(0, -A / 2, 0), ...s];
  }
  // Tip contact in ball radii: side is right of center, top is above it. A level cue is assumed.
  function strike(b, a, v, side = 0, top = 0) {
    const dx = Math.cos(a), dz = Math.sin(a), k = 2.5 * v / R; b.vx = dx * v; b.vz = dz * v; b.wx = dz * k * top; b.wz = -dx * k * top; b.wy = k * side;
  }
  function cloth(b, dt) {
    const ux = b.vx + R * b.wz, uz = b.vz - R * b.wx, u = Math.hypot(ux, uz);
    if (u > .004) {                                             // sliding: friction pulls the ball toward a clean roll
      const s = Math.min(1, u / (3.5 * SLIDE * G * dt)), ax = -ux / u * SLIDE * G * dt * s, az = -uz / u * SLIDE * G * dt * s;
      b.vx += ax; b.vz += az; b.wx -= 2.5 * az / R; b.wz += 2.5 * ax / R;
    } else {
      const v = Math.hypot(b.vx, b.vz), d = ROLL * G * dt; if (v <= d) b.vx = b.vz = b.wx = b.wz = 0; else { b.vx -= b.vx / v * d; b.vz -= b.vz / v * d; b.wx = b.vz / R; b.wz = -b.vx / R; }
    }
    b.wy = Math.abs(b.wy) <= TWIST * dt ? 0 : b.wy - Math.sign(b.wy) * TWIST * dt;
  }
  // Friction where two surfaces touch: s and y are the sideways and vertical slip, lim is the most friction can give.
  const rub = (s, y, lim, share) => { const k = Math.hypot(s, y); if (k < 1e-6) return [0, 0]; const f = -Math.min(lim, k * share) / k; return [s * f, y * f]; };
  function hit(a, b, ev) {
    let dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz; if (d2 >= 4 * R * R) return;
    const wx = b.vx - a.vx, wz = b.vz - a.vz, vv = wx * wx + wz * wz, dv = dx * wx + dz * wz; let back = 0;
    if (dv < 0 && vv > 1e-8) { const q = dv * dv - vv * (d2 - 4 * R * R); back = Math.min(.004, (dv + Math.sqrt(Math.max(0, q))) / vv); back = Math.max(0, back); } // step back to the exact moment of contact
    a.x -= a.vx * back; a.z -= a.vz * back; b.x -= b.vx * back; b.z -= b.vz * back; dx = b.x - a.x; dz = b.z - a.z;
    const d = Math.hypot(dx, dz) || 1e-9, nx = dx / d, nz = dz / d, gap = (2 * R - d) / 2; if (gap > 0) { a.x -= nx * gap; a.z -= nz * gap; b.x += nx * gap; b.z += nz * gap; }
    const vn = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
    if (vn > 0) {
      const J = vn * (1 + (vn < .02 ? 0 : E)) / 2, s = (b.vx - a.vx) * nz + (a.vz - b.vz) * nx - R * (a.wy + b.wy), y = R * ((a.wz + b.wz) * nx - (a.wx + b.wx) * nz), [t, h] = rub(s, y, THROW * J, 1 / 7), k = 2.5 / R;
      a.vx += -J * nx - t * nz; a.vz += -J * nz + t * nx; b.vx += J * nx + t * nz; b.vz += J * nz - t * nx;
      for (const q of [a, b]) { q.wy -= t * k; q.wx -= h * k * nz; q.wz += h * k * nx; }
      ev?.('ball', a, b, vn);
    }
    a.x += a.vx * back; a.z += a.vz * back; b.x += b.vx * back; b.z += b.vz * back;
  }
  function wall(b, ev) {
    if (Math.abs(b.x) < A - R - .002 && Math.abs(b.z) < B - R - .002) return;
    for (const [x1, z1, x2, z2] of WALLS) {
      const ex = x2 - x1, ez = z2 - z1, t = Math.max(0, Math.min(1, ((b.x - x1) * ex + (b.z - z1) * ez) / (ex * ex + ez * ez))), dx = x1 + ex * t - b.x, dz = z1 + ez * t - b.z, d = Math.hypot(dx, dz);
      if (d >= R || !d) continue;
      const nx = dx / d, nz = dz / d; b.x -= nx * (R - d); b.z -= nz * (R - d); const vn = b.vx * nx + b.vz * nz; if (vn <= 0) continue;
      const e = Math.max(.6, .86 - .035 * vn), J = vn * (1 + e), [f, h] = rub(b.vz * nx - b.vx * nz - R * b.wy, R * (b.wz * nx - b.wx * nz), .17 * J, 2 / 7), k = 2.5 / R;
      b.vx += -J * nx - f * nz; b.vz += -J * nz + f * nx; b.wy -= f * k; b.wx -= h * k * nz; b.wz += h * k * nx; ev?.('rail', b, null, vn);
    }
  }
  // Moves everything on by dt, in steps short enough that no ball travels more than four millimeters at once.
  function step(balls, dt, ev) {
    let live = balls.filter(b => !b.in);
    while (dt > 1e-7) {
      let top = 0; for (const b of live) top = Math.max(top, Math.abs(b.vx) + Math.abs(b.vz)); const h = Math.min(dt, .004, .004 / (top + .01)); dt -= h; let gone = false;
      for (const b of live) if (moving(b)) { cloth(b, h); b.x += b.vx * h; b.z += b.vz * h; }
      for (let i = 0; i < live.length; i++) { const a = live[i], am = moving(a); for (let k = i + 1; k < live.length; k++) { const b = live[k]; if ((am || moving(b)) && Math.abs(a.x - b.x) < 2 * R && Math.abs(a.z - b.z) < 2 * R) hit(a, b, ev); } }
      for (const b of live) {
        if (!moving(b)) continue; wall(b, ev);
        if (Math.abs(b.x) > A - .09 || Math.abs(b.z) > B - .01) for (let i = 0; i < 6; i++) { const [x, z, r] = HOLES[i]; if (Math.hypot(b.x - x, b.z - z) < r || (Math.abs(b.x) > A + .07 || Math.abs(b.z) > B + .07) && Math.hypot(b.x - x, b.z - z) < .2) { b.in = gone = true; b.hole = i; ev?.('in', b, null, Math.hypot(b.vx, b.vz)); break; } }
      }
      if (gone) live = live.filter(b => !b.in);
    }
    return live.some(moving);
  }
  const copy = l => l.map(b => ({ ...b }));
  // What a shot would do, without showing it.
  function test(balls, shot, limit = 14) {
    const l = copy(balls), r = { first: 0, rail: false, rails: new Set(), pots: [], balls: l }; strike(l[0], ...shot);
    const ev = (k, a, b) => { if (k === 'ball' && !r.first) r.first = a.n || b.n; if (k === 'rail') { if (r.first) r.rail = true; if (a.n) r.rails.add(a.n); } if (k === 'in') r.pots.push(a.n); };
    let t = 0; while (t < limit && step(l, .02, ev)) t += .02; r.t = t; return r;
  }
  // The first thing the cue ball meets along a line, for the aiming guide.
  function ray(balls, a) {
    const o = balls[0], dx = Math.cos(a), dz = Math.sin(a); let best = 9, who = null;
    for (const b of balls) { if (b.in || b === o) continue; const x = b.x - o.x, z = b.z - o.z, p = x * dx + z * dz, q = x * x + z * z - p * p, k = 4 * R * R - q; if (p > 0 && k > 0) { const t = p - Math.sqrt(k); if (t < best) { best = t; who = b; } } }
    if (!who) { const tx = dx > 0 ? (A - R - o.x) / dx : dx < 0 ? (R - A - o.x) / dx : 9, tz = dz > 0 ? (B - R - o.z) / dz : dz < 0 ? (R - B - o.z) / dz : 9; best = Math.max(0, Math.min(tx, tz)); }
    return { t: best, who, x: o.x + dx * best, z: o.z + dz * best };
  }
  const clear = (balls, x1, z1, x2, z2, skip) => { const ex = x2 - x1, ez = z2 - z1, l = ex * ex + ez * ez; return balls.every(b => { if (b.in || skip.includes(b.n)) return true; const t = Math.max(0, Math.min(1, ((b.x - x1) * ex + (b.z - z1) * ez) / l)); return Math.hypot(x1 + ex * t - b.x, z1 + ez * t - b.z) > 2 * R - .0005; }); };
  // Every straight pot that is open, easiest first. legal(n) says which balls may be played.
  function pots(balls, legal) {
    const o = balls[0], out = [];
    for (const b of balls) {
      if (b.in || !b.n || !legal(b.n)) continue;
      HOLES.forEach(([hx, hz], i) => {
        const side = i % 3 === 1, tx = side ? 0 : hx - Math.sign(hx) * .05, tz = side ? hz - Math.sign(hz) * .04 : hz - Math.sign(hz) * .05, d = Math.hypot(tx - b.x, tz - b.z), ux = (tx - b.x) / d, uz = (tz - b.z) / d;
        if (side && Math.abs(uz) < .55) return; const gx = b.x - ux * 2 * R, gz = b.z - uz * 2 * R; if (Math.abs(gx) > A - R || Math.abs(gz) > B - R) return;
        const l = Math.hypot(gx - o.x, gz - o.z), c = ((gx - o.x) * ux + (gz - o.z) * uz) / (l || 1); if (c < .25) return;
        if (!clear(balls, b.x, b.z, tx, tz, [0, b.n]) || !clear(balls, o.x, o.z, gx, gz, [0, b.n])) return;
        out.push({ n: b.n, hole: i, a: Math.atan2(gz - o.z, gx - o.x), cut: Math.acos(Math.min(1, c)), d, l, hard: (l + .25) * (d + .15) / (c * c) * (side ? 1.25 / uz ** 2 : 1) });
      });
    }
    return out.sort((a, b) => a.hard - b.hard);
  }
  return { A, B, R, HOLES, WALLS, ball, rack, strike, step, test, ray, pots, clear, copy, moving, cut: c, mid: m };
})();
if (typeof module === 'object') module.exports = Pool;
else {
  const V = Stage3D('Lamplight Pool: a pool table seen from above, with a cue and sixteen balls', w => w < 560 ? .66 : 1.55);
  if (V) (() => {
    const T = THREE, { store, stat, stage } = Play, { A, B, R, HOLES } = Pool, { scene, cam, gl } = V, UP = new T.Vector3(0, 1, 0), v3 = (x, y, z) => new T.Vector3(x, y, z);
    const COL = ['#f6f1e2', '#f2b90f', '#1747b5', '#d3221f', '#4b2a8c', '#ee6a12', '#0d7a43', '#7c1a23', '#17171b'], color = n => COL[n > 8 ? n - 8 : n];

    // ---- room and table ----
    scene.background = new T.Color('#0d0b0c'); scene.fog = new T.Fog('#0d0b0c', 4, 11); gl.toneMappingExposure = 1.05;
    { // What the balls reflect: a dark room, three long lamps and a warm wall.
      const e = new T.Scene(), box = (w, h, d, x, y, z, c, k = 1) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); q.position.set(x, y, z); e.add(q); };
      box(14, 6, 14, 0, 2, 0, '#2a211d'); box(14, .1, 14, 0, -.9, 0, '#1d3d2c'); for (const x of [-1.5, 0, 1.5]) box(.9, .05, .5, x, 2.1, 0, '#ffe9c4', 26); box(.1, 1.2, 3, -6.6, 1.6, 0, '#ffb35c', 3); box(3, 1.4, .1, 2, 1.8, -6.6, '#7fa7ff', 1.5);
      scene.environment = new T.PMREMGenerator(gl).fromScene(e, .015).texture; scene.environmentIntensity = .62;
    }
    const wood = V.texture(1024, 256, (x, w, h) => {
      x.fillStyle = '#5a2c14'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const y = Math.random() * h, a = 3 + Math.random() * 9; x.strokeStyle = Math.random() < .5 ? `rgba(24,8,2,${.06 + Math.random() * .16})` : `rgba(190,110,54,${.04 + Math.random() * .12})`; x.lineWidth = .6 + Math.random() * 2.4; x.beginPath(); for (let q = 0; q <= w; q += 32) x.lineTo(q, y + Math.sin(q / 130 + i) * a * .5 + Math.sin(q / 47 + i * 2) * 1.3); x.stroke(); }
    }, { repeat: [1.6, 1.6] });
    const felt = V.texture(512, 512, (x, w, h) => { const d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 218 + Math.random() * 37; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }, { repeat: [7, 7] });
    const cloth = new T.MeshStandardMaterial({ color: '#0b6a48', map: felt, roughness: .96, bumpMap: felt, bumpScale: .25, envMapIntensity: .35 }), dark = new T.MeshStandardMaterial({ color: '#060505', roughness: .9, side: T.DoubleSide, envMapIntensity: .2 });
    const timber = new T.MeshPhysicalMaterial({ map: wood, roughness: .5, clearcoat: .35, clearcoatRoughness: .3 }), brass = new T.MeshStandardMaterial({ color: '#c79a4e', metalness: .95, roughness: .3 });
    const mesh = (g, m, x = 0, y = 0, z = 0, cast = true, get = true) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = cast; q.receiveShadow = get; scene.add(q); return q; };
    // Outlines are traced with rays from the middle of the table: how far to a rectangle, and where a ray meets the pockets.
    const edge = (a, w, h) => Math.min(w / Math.abs(Math.cos(a) || 1e-9), h / Math.abs(Math.sin(a) || 1e-9));
    const meet = (a, grow) => { let near = 9, far = 0; for (const [x, z, r] of HOLES) { const p = x * Math.cos(a) + z * Math.sin(a), q = x * x + z * z - p * p, k = (r + grow) ** 2 - q; if (p > 0 && k > 0) { near = Math.min(near, p - Math.sqrt(k)); far = Math.max(far, p + Math.sqrt(k)); } } return [near, far]; };
    const trace = (S, fn) => { const N = 1440; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + .0007, r = fn(a); S[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } S.closePath(); return S; };
    const flat = (g, y) => { g.rotateX(Math.PI / 2); g.translate(0, y, 0); return g; }, slab = (S, h, bevel = 0) => new T.ExtrudeGeometry(S, { depth: h, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 10 });
    mesh(flat(slab(trace(new T.Shape(), a => Math.min(edge(a, A + .052, B + .052), meet(a, 0)[0])), .03), 0), cloth, 0, 0, 0, false);
    { const W = A + .17, H = B + .17, q = .07, S = new T.Shape(); S.moveTo(-W + q, -H); S.lineTo(W - q, -H); S.quadraticCurveTo(W, -H, W, -H + q); S.lineTo(W, H - q); S.quadraticCurveTo(W, H, W - q, H); S.lineTo(-W + q, H); S.quadraticCurveTo(-W, H, -W, H - q); S.lineTo(-W, -H + q); S.quadraticCurveTo(-W, -H, -W + q, -H);
      S.holes.push(trace(new T.Path(), a => Math.max(edge(a, A + .05, B + .05), meet(a, .004)[1]))); mesh(flat(slab(S, .13, .008), .032), timber); }
    mesh(new T.BoxGeometry(2 * A + .2, .16, 2 * B + .2), timber, 0, -.19, 0); for (const x of [-A + .1, A - .1]) for (const z of [-B + .06, B - .06]) { mesh(new T.CylinderGeometry(.075, .05, .56, 20), timber, x, -.53, z); mesh(new T.CylinderGeometry(.052, .056, .05, 20), brass, x, -.8, z); }
    for (const [x, z, r] of HOLES) { mesh(new T.CylinderGeometry(r + .003, r - .006, .16, 32, 1, true), dark, x, -.055, z, false); mesh(new T.CircleGeometry(r, 24).rotateX(-Math.PI / 2), dark, x, -.105, z, false); const ring = mesh(new T.TorusGeometry(r + .003, .0045, 10, 48).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: '#17110e', roughness: .5 }), x, .036, z, false); ring.scale.set(1, .7, 1); }
    // Six cushions: the nose hangs over the bed at the height where a real one meets the ball.
    { const c = Pool.cut, m = Pool.mid, long = (u, v) => [[u * m, v * B], [u * (A - c), v * B], [u * (A - c + .059), v * (B + .046)], [u * (m - .012), v * (B + .046)]], short = u => [[u * A, c - B], [u * A, B - c], [u * (A + .046), B - c + .059], [u * (A + .046), c - B - .059]];
      const piece = pts => { const pos = [], quad = (a, b, q, d) => pos.push(...a, ...b, ...q, ...a, ...q, ...d), at = (p, y, back = 0) => [p[0] + (back ? (pts[back === 1 ? 3 : 2][0] - p[0]) * .3 : 0), y, p[1] + (back ? (pts[back === 1 ? 3 : 2][1] - p[1]) * .3 : 0)], [a, b, q, d] = pts, hi = .037, lo = .026;
        quad(at(a, hi), at(b, hi), at(q, hi + .001), at(d, hi + .001)); quad(at(a, lo), at(b, lo), at(b, hi), at(a, hi)); quad(at(a, 0, 1), at(b, 0, 2), at(b, lo), at(a, lo)); quad(at(b, 0), at(q, 0), at(q, hi), at(b, hi)); quad(at(d, 0), at(a, 0), at(a, hi), at(d, hi));
        // mirrored pieces run the other way round, so turn their triangles to face outward
        const flip = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0; if (flip) for (let i = 0; i < pos.length; i += 9) for (let k = 0; k < 3; k++) [pos[i + 3 + k], pos[i + 6 + k]] = [pos[i + 6 + k], pos[i + 3 + k]];
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); const uv = []; for (let i = 0; i < pos.length; i += 3) uv.push(pos[i], pos[i + 2] + pos[i + 1]); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
      const side = cloth.clone(); side.side = T.DoubleSide; side.color.set('#0a5f40'); for (const u of [-1, 1]) { mesh(piece(short(u)), side); for (const v of [-1, 1]) mesh(piece(long(u, v)), side); } }
    { const g = new T.CircleGeometry(.0075, 4).rotateX(-Math.PI / 2), m = new T.MeshStandardMaterial({ color: '#f4e8cf', roughness: .3 }); for (const v of [-1, 1]) { for (let i = 1; i < 8; i++) if (i !== 4) mesh(g, m, -A + i * A / 4, .0412, v * (B + .115), false); for (let i = 1; i < 4; i++) mesh(g, m, v * (A + .115), .0412, -B + i * B / 2, false); } }
    { const line = new T.MeshBasicMaterial({ color: '#d9efe2', transparent: true, opacity: .16, depthWrite: false }); mesh(new T.PlaneGeometry(.003, 2 * B).rotateX(-Math.PI / 2), line, -A / 2, .0006, 0, false, false); mesh(new T.CircleGeometry(.007, 20).rotateX(-Math.PI / 2), line, A / 2, .0006, 0, false, false); }
    const floor = V.texture(1024, 1024, (x, w, h) => { for (let r = 0; r < 8; r++) for (let i = -1; i < 3; i++) { const k = 26 + Math.random() * 16; x.fillStyle = `rgb(${k * 1.7},${k},${k * .6})`; x.fillRect(i * 400 + r % 2 * 190, r * 128, 398, 126); for (let q = 0; q < 14; q++) { x.fillStyle = 'rgba(0,0,0,.09)'; x.fillRect(i * 400 + r % 2 * 190, r * 128 + Math.random() * 126, 398, 1 + Math.random() * 2); } } }, { repeat: [6, 6] });
    mesh(new T.PlaneGeometry(16, 16).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: floor, roughness: .55, envMapIntensity: .5 }), 0, -.83, 0, false);
    const lamp = new T.SpotLight('#fff0d6', 17, 0, .95, .55, 2); lamp.position.set(0, 2.35, 0); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.camera.near = 1.2; lamp.shadow.camera.far = 4; lamp.shadow.bias = -.0004; lamp.shadow.normalBias = .004; lamp.shadow.radius = 4; scene.add(lamp, lamp.target);
    for (const x of [-1, 1]) { const l = new T.SpotLight('#ffe2b8', 3.5, 0, .8, .8, 2); l.position.set(x * 1.15, 1.9, 0); l.target.position.set(x * .8, 0, 0); scene.add(l, l.target); }
    const lights = new T.Group(); for (const x of [-.8, 0, .8]) { const s = new T.Mesh(new T.CylinderGeometry(.06, .22, .17, 32, 1, true), new T.MeshStandardMaterial({ color: '#0f5a40', roughness: .3, side: T.DoubleSide })), g = new T.Mesh(new T.SphereGeometry(.06, 16, 12), new T.MeshBasicMaterial({ color: '#fff1d0' })); s.position.set(x, 1.12, 0); g.position.set(x, 1.06, 0); lights.add(s, g); } { const b = new T.Mesh(new T.CylinderGeometry(.012, .012, 2, 10).rotateZ(Math.PI / 2), brass); b.position.y = 1.22; lights.add(b); } scene.add(lights);

    // ---- balls and cue ----
    const skin = n => V.texture(512, 256, (x, w, h) => {
      x.fillStyle = n > 8 || !n ? COL[0] : color(n); x.fillRect(0, 0, w, h); if (!n) { x.fillStyle = '#c8221c'; for (const [a, b] of [[128, 128], [384, 128]]) { x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); } return; }
      if (n > 8) { x.fillStyle = color(n); x.fillRect(0, 66, w, 124); }
      for (const a of [128, 384]) { x.fillStyle = COL[0]; x.beginPath(); x.arc(a, 128, 37, 0, 7); x.fill(); x.fillStyle = '#17171b'; x.font = `800 ${n > 9 ? 40 : 48}px Figtree,Arial,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, a, 131); if (n === 6 || n === 9) x.fillRect(a - 12, 149, 24, 4); }
    });
    const orb = new T.SphereGeometry(R, 48, 32), shapes = Array.from({ length: 16 }, (_, n) => { const m = mesh(orb, new T.MeshPhysicalMaterial({ map: skin(n), roughness: .16, clearcoat: 1, clearcoatRoughness: .03 }), 0, R, 0, true, true); m.quaternion.random(); return m; });
    const cue = new T.Group(); { const part = (r1, r2, a, b, m) => { const q = new T.Mesh(new T.CylinderGeometry(r1, r2, b - a, 20).rotateX(Math.PI / 2), m); q.position.z = -(a + b) / 2; q.rotation.y = 0; q.castShadow = true; cue.add(q); }, maple = new T.MeshPhysicalMaterial({ color: '#e0b277', roughness: .35, clearcoat: .6 }), wrap = new T.MeshStandardMaterial({ color: '#1b1a20', roughness: .85 }), butt = new T.MeshPhysicalMaterial({ color: '#4a1812', roughness: .25, clearcoat: 1 }), std = (c, r = .5) => new T.MeshStandardMaterial({ color: c, roughness: r });
      part(.0063, .0065, 0, .012, std('#2f6fb0', .9)); part(.0065, .0066, .012, .036, std('#f7f2e6')); part(.0066, .0105, .036, .74, maple); part(.0106, .0108, .74, .755, brass); part(.0108, .0125, .755, 1, butt); part(.0128, .0138, 1, 1.28, wrap); part(.0138, .0148, 1.28, 1.44, butt); part(.0149, .0142, 1.44, 1.46, std('#141216', .8)); }
    scene.add(cue);
    const strip = (c, o) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); m.renderOrder = 2; scene.add(m); return m; };
    const lay = (m, x1, z1, x2, z2, w) => { const l = Math.hypot(x2 - x1, z2 - z1); m.visible = l > .004; m.position.set((x1 + x2) / 2, .0016, (z1 + z2) / 2); m.scale.set(l, 1, w); m.rotation.y = -Math.atan2(z2 - z1, x2 - x1); };
    const aimLine = strip('#ffffff', .75), hitLine = strip('#ffe14d', .9), cueLine = strip('#ffffff', .5), ghost = mesh(new T.RingGeometry(R * .86, R, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .9, depthWrite: false }), 0, .0018, 0, false, false), halo = mesh(new T.RingGeometry(R * 1.25, R * 1.6, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffe14d', transparent: true, opacity: .9, depthWrite: false }), 0, .0018, 0, false, false);

    // ---- panels over the table ----
    const css = document.createElement('style'); css.textContent = `.plates{left:10px;right:10px;top:10px;display:flex;justify-content:space-between;gap:8px}.plate{background:#0b0d12c7;border:2px solid #fff0;border-radius:14px;padding:6px 11px;min-width:0;flex:0 1 230px}.plate.on{border-color:#ffc93c}.plate b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.plate i{display:flex;gap:3px;margin-top:4px;height:14px;font-style:normal;font-weight:600;font-size:13px;line-height:14px}.plate:last-child{text-align:right}.plate:last-child i{justify-content:flex-end}.dot{width:14px;height:14px;border-radius:50%;flex:none;box-shadow:inset -2px -2px 3px #0006}.dot.out{opacity:.22}
.word{left:50%;top:76px;transform:translateX(-50%);background:#0b0d12d9;border-radius:999px;padding:8px 18px;text-align:center;transition:opacity .25s;max-width:86%;width:max-content}
.power{position:absolute;right:10px;top:23%;bottom:9%;width:46px;border-radius:16px;background:#0b0d12c7;touch-action:none;cursor:grab;border:2px solid #ffffff30}.power i{position:absolute;left:5px;right:5px;top:5px;border-radius:10px;background:linear-gradient(#ffe14d,#ff8a1f 55%,#e02c1c);background-size:100% var(--h)}.power b{position:absolute;left:-2px;right:-2px;height:22px;border-radius:9px;background:#fff3da;box-shadow:0 2px 6px #0008}.power span{position:absolute;inset:auto 0 6px;text-align:center;font:700 12px/1 var(--body);color:#fff}
.tip{position:absolute;left:10px;bottom:9%;width:66px;height:66px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff,#f1ead8 55%,#b5ab95);touch-action:none;cursor:pointer;box-shadow:0 3px 10px #0009}.tip i{position:absolute;width:16px;height:16px;margin:-8px;border-radius:50%;background:#1f5fa8;border:2px solid #fff;left:50%;top:50%}.tip span{position:absolute;top:70px;left:-10px;right:-10px;text-align:center;font:700 12px/1 var(--body);color:#fff;text-shadow:0 1px 3px #000}
.hide{opacity:0;pointer-events:none}`; document.head.append(css);
    const el = (cl, html = '') => { const d = document.createElement('div'); d.className = cl; d.innerHTML = html; stage.append(d); return d; };
    const plates = el('over plates', '<div class="plate"></div><div class="plate"></div>'), word = el('over word hide'), power = el('power', '<i></i><b></b><span>Pull</span>'), tip = el('tip', '<i></i><span>Spin</span>');
    let wordT = 0; const tell = (s, t = 2.2) => { word.textContent = s; word.classList.remove('hide'); wordT = t; Play.say(s); };

    // ---- the rules of eight-ball ----
    const LEVEL = { easy: { err: .028, look: 1, fine: false }, medium: { err: .011, look: 3, fine: true }, hard: { err: .003, look: 7, fine: true } };
    let mode = store.get('mode', 'medium'), state = 'menu', balls = Pool.rack(), P, turn = 0, aim = 0, pull = 0, side = 0, top = 0, brk = true, log, view = store.get('view', 'table'), hand = false, clock = 0, plan = null, shots = 0, wins = store.get('wins', 0), pulling = false, run = 0, sinking = [], hits = 0, anim = 0;
    const MAX = 8, HARD = 10.5, left = g => balls.filter(b => b.n && !b.in && b.n !== 8 && (b.n < 8) === (g === 'solids')).length, robot = () => LEVEL[mode] && turn === 1, live = () => state === 'aim' && !robot(), up = n => !balls.find(b => b.n === n).in;
    const legal = (n, p = P[turn]) => mode === 'solo' ? true : p.g ? left(p.g) ? n !== 8 && (n < 8) === (p.g === 'solids') : n === 8 : n !== 8;
    function show() {
      const alone = mode === 'solo';
      [...plates.children].forEach((d, i) => {
        d.style.visibility = alone && i ? 'hidden' : ''; d.classList.toggle('on', state !== 'over' && turn === i && !alone); if (alone && i) return; const g = P[i].g, l = alone ? balls.filter(b => b.n).map(b => b.n).sort((a, b) => a - b) : g ? [...(g === 'solids' ? [1, 2, 3, 4, 5, 6, 7] : [9, 10, 11, 12, 13, 14, 15]), 8] : [];
        d.innerHTML = `<b></b><i>${l.length ? l.map(n => `<span class="dot${up(n) ? '' : ' out'}" style="background:${n > 8 ? `linear-gradient(#f6f1e2 24%,${color(n)} 24% 76%,#f6f1e2 76%)` : color(n)}"></span>`).join('') : 'No group yet'}</i>`; d.firstChild.textContent = P[i].name;
      });
      if (alone) plates.children[0].style.flexBasis = '330px'; else plates.children[0].style.flexBasis = '';
      stat('left', alone ? balls.filter(b => b.n && !b.in).length : P[0].g ? left(P[0].g) + (up(8) ? 1 : 0) : 8); stat('shots', shots); stat('wins', wins); stat('best', store.get('clear', 0) || '–');
    }
    function begin() {
      Play.hide(); balls = Pool.rack(); sinking = []; shapes.forEach(m => { m.visible = true; }); const two = mode === 'two', first = LEVEL[mode] && store.get('next', 0) ? 1 : 0; P = [{ name: two ? 'Player 1' : 'You', g: null }, { name: two ? 'Player 2' : 'Computer', g: null }]; if (LEVEL[mode]) store.set('next', 1 - first); turn = first; brk = true; shots = 0; run = 0; hand = false; sync(true); ready(first ? 'The computer breaks' : two ? 'Player 1 breaks' : 'You break. Pull the power bar and let go');
    }
    function ready(s) { state = 'aim'; pull = 0; side = top = 0; clock = 0; plan = null; if (s) tell(s, 2.6); if (hand) { place(); } aimAt(); drawTip(); show(); }
    // Points the cue at the easiest ball to start with, so a turn never begins with the cue facing a wall.
    function aimAt() { const o = balls[0], l = brk ? null : Pool.pots(balls, legal)[0]; let t = null; if (!l) for (const b of balls) if (b.n && !b.in && legal(b.n) && (!t || Math.hypot(b.x - o.x, b.z - o.z) < Math.hypot(t.x - o.x, t.z - o.z))) t = b; aim = l ? Math.atan2(balls.find(b => b.n === l.n).z - o.z, balls.find(b => b.n === l.n).x - o.x) : t ? Math.atan2(t.z - o.z, t.x - o.x) : 0; }
    const free = (x, z) => Math.abs(x) <= A - R && Math.abs(z) <= B - R && balls.every(b => !b.n || b.in || Math.hypot(b.x - x, b.z - z) > 2 * R + .001);
    function place(x = -A / 2, z = 0) { const o = balls[0]; o.in = false; o.vx = o.vz = o.wx = o.wy = o.wz = 0; for (let i = 0; i < 400; i++) { const a = i * 2.4, r = i * .003, u = x + Math.cos(a) * r, v = z + Math.sin(a) * r; if (free(u, v)) { o.x = u; o.z = v; break; } } shapes[0].visible = true; sinking = sinking.filter(s => s.n); }
    const speed = p => .35 + ((brk ? HARD : MAX) - .35) * p ** 1.7; // a break shot may be hit harder
    function shoot(p = pull) { if (state !== 'aim' || p < .03) return; state = 'strike'; anim = 0; pull = p; hand = false; }
    function contact() { log = { first: 0, rail: false, rails: new Set(), pots: [] }; const free0 = P[turn].g ? left(P[turn].g) === 0 : false; log.eight = free0; shots += turn === 0 || mode === 'two' || mode === 'solo' ? 1 : 0; hits = 0; Pool.strike(balls[0], aim, speed(pull), side, top); state = 'roll'; clock = 0; V.sound(1500, 1.2, .1 + pull * .35, .05); }
    const event = (k, a, b, v) => {
      if (k === 'ball') { if (!log.first) log.first = a.n || b.n; if (hits++ < 90) V.sound(3300 + Math.random() * 500, 2.4, Math.min(.55, .03 + v * .12), .035); }
      else if (k === 'rail') { if (log.first) log.rail = true; if (a.n) log.rails.add(a.n); if (v > .15) V.sound(210, 1, Math.min(.5, v * .13), .09, 'lowpass'); }
      else { log.pots.push(a.n); sinking.push({ n: a.n, x: a.x, z: a.z, y: R, h: a.hole, v: 0, t: 0, vx: a.vx, vz: a.vz }); V.sound(320, 1.5, .4, .16); V.sound(150, 1, .35, .3, 'lowpass', .08); }
    };
    function judge() {
      const p = P[turn], o = P[1 - turn], first = log.first, pots = log.pots.filter(n => n), white = log.pots.includes(0), who = p.name, was = brk; brk = false;
      if (mode === 'solo') {
        if (white) { hand = true; shots++; } run = pots.length ? run + pots.length : 0; if (balls.every(b => !b.n || b.in)) { state = 'over'; const b = store.get('clear', 0), rec = !b || shots < b; if (rec) store.set('clear', shots); show(); Play.sfx('win'); return Play.message('Table cleared', `You needed ${shots} shots.${rec ? ' That is your best so far.' : ` Your best is ${b}.`}`, 'Rack them again', begin); }
        return ready(white ? 'The white went down. That costs one extra shot. Drag it where you like' : run > 2 ? `${run} in a row` : '');
      }
      let foul = white ? 'The white went down' : !first ? 'No ball was hit' : !was && !(p.g ? log.eight ? first === 8 : first !== 8 && (first < 8) === (p.g === 'solids') : first !== 8) ? 'Wrong ball first' : !pots.length && !log.rail && !was ? 'Nothing reached a cushion' : '';
      if (pots.includes(8)) {
        if (was) { const e = balls.find(b => b.n === 8); e.in = false; e.vx = e.vz = e.wx = e.wy = e.wz = 0; let x = A / 2; while (balls.some(b => b !== e && !b.in && Math.hypot(b.x - x, b.z) < 2 * R + .001)) x += .004; e.x = x; e.z = 0; sinking = sinking.filter(s => s.n !== 8); shapes[8].visible = true; tell('The black goes back on its spot'); }
        else return finish(log.eight && !foul ? turn : 1 - turn, log.eight && !foul ? 'The black went down last, just as it should.' : foul && log.eight ? 'The black went down on a foul.' : 'The black went down too early.');
      }
      if (!p.g && !was && !foul) { const f = pots.find(n => n !== 8); if (f) { p.g = f < 8 ? 'solids' : 'stripes'; o.g = f < 8 ? 'stripes' : 'solids'; } }
      const mine = pots.some(n => n !== 8 && (!p.g || (n < 8) === (p.g === 'solids'))), stay = mine && !foul; if (!stay) turn = 1 - turn; hand = !!foul; const now = P[turn].name, plays = now === 'You' ? 'You play' : now + ' plays';
      ready(foul ? `${foul}. ${now === 'You' ? 'Drag the white where you like' : now + ' places the white'}` : stay && !was && log.pots.length && p.g && !p.told ? (p.told = o.told = true, `${who} ${who === 'You' ? 'play' : 'plays'} ${p.g}`) : stay ? pots.length > 1 ? `${pots.length} balls down` : '' : plays);
    }
    function finish(w, why) {
      state = 'over'; hand = false; show(); const me = LEVEL[mode], won = w === 0; if (me && won) { wins++; store.set('wins', wins); stat('wins', wins); } Play.sfx(me && !won ? 'lose' : 'win');
      setTimeout(() => state === 'over' && Play.message(me ? won ? 'You win the frame' : 'The computer wins' : `${P[w].name} wins`, why, 'Play again', begin), 900);
    }

    // ---- computer player ----
    // Looks for open pots, tries the best ones on a copy of the table, and then adds a small error of the hand.
    function* think() {
      const L = LEVEL[mode], gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * .82, ok = n => legal(n, P[1]);
      if (hand) { let best = null; for (let i = 0; i < 60; i++) { const x = (Math.random() * 2 - 1) * (A - .1), z = (Math.random() * 2 - 1) * (B - .1); if (!free(x, z)) continue; balls[0].x = x; balls[0].z = z; const q = Pool.pots(balls, ok)[0]; if (q && (!best || q.hard < best.h)) best = { x, z, h: q.hard }; if (i % 12 === 11) yield; } if (best) { balls[0].x = best.x; balls[0].z = best.z; } else place(); if (mode === 'easy') place((Math.random() - .5) * A, (Math.random() - .5) * B); }
      if (brk) return { a: gauss() * .006, p: .93 + Math.random() * .07, s: 0, t: 0 };
      const list = Pool.pots(balls, ok).slice(0, L.look); let best = null;
      for (const q of list) for (const t of mode === 'hard' ? [0, -.35, .3] : [0]) for (const k of mode === 'hard' ? [1, 1.45] : [1.15]) {
        const v = Math.min(6, Math.sqrt(1.1 + 2.6 * (q.l + q.d / Math.max(.3, Math.cos(q.cut)) ** 2)) * .82 * k), p = ((v - .35) / (MAX - .35)) ** (1 / 1.7); let a = q.a, r;
        for (const d of L.fine ? [0, .004, -.004, .008, -.008, .013, -.013] : [0]) { r = Pool.test(balls, [q.a + d * .5, v, 0, t]); a = q.a + d * .5; yield; if (r.pots.includes(q.n)) break; }
        let s = r.pots.includes(q.n) ? 10 : 2; if (r.pots.includes(0)) s -= 12; if (r.pots.includes(8) && q.n !== 8) s -= 40; if (q.n === 8 && r.pots.includes(0)) s -= 30; s -= q.hard * 1.4; const nx = Pool.pots(r.balls, n => n !== q.n && ok(n))[0]; if (nx && !r.balls[0].in) s += Math.max(0, 2.4 - nx.hard); if (!best || s > best.score) best = { score: s, a, p, s: 0, t };
      }
      if (!best || best.score < -1) for (let i = 0, n = mode === 'easy' ? 10 : 36; i < n; i++) { // nothing on: find a fair shot that leaves little behind
        const a = Math.random() * Math.PI * 2, p = .3 + Math.random() * .35, r = Pool.test(balls, [a, speed(p), 0, 0], 9); if (i % 2) yield; const fair = r.first && ok(r.first) && (r.rail || r.pots.length) && !r.pots.includes(0) && !(r.pots.includes(8)); const s = (fair ? 0 : -9) - (r.first ? 0 : 3) + (fair && r.pots.some(ok) ? 4 : 0) - (fair && r.balls[0] ? Math.max(0, 1.5 - (Pool.pots(r.balls, n => n !== 8 && !ok(n))[0]?.hard ?? 1.5)) : 0); if (!best || s > best.score) best = { score: s, a, p, s: 0, t: 0 }; }
      return { a: best.a + gauss() * L.err, p: Math.max(.08, Math.min(1, best.p * (1 + gauss() * (mode === 'easy' ? .2 : .06)))), s: 0, t: best.t };
    }

    // ---- controls ----
    const ray = new T.Raycaster(), bed = new T.Plane(UP, -R), spot = e => { ray.setFromCamera(V.at(e), cam); const p = v3(); return ray.ray.intersectPlane(bed, p) ? p : null; };
    let drag = null;
    V.c.addEventListener('pointerdown', e => { if (!live()) return; e.preventDefault(); V.c.focus({ preventScroll: true }); const p = spot(e); if (!p) return; const o = balls[0], near = Math.hypot(p.x - o.x, p.z - o.z); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, p, ball: hand && near < R * 3.4, far: 0 }; V.c.setPointerCapture(e.pointerId); });
    V.c.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id || !live()) return; const p = spot(e), o = balls[0]; if (!p) return;
      if (drag.ball) { const x = Math.max(R - A, Math.min(A - R, p.x)), z = Math.max(R - B, Math.min(B - R, p.z)); if (free(x, z)) { o.x = x; o.z = z; } drag.far = 9; return; }
      const mx = e.clientX - drag.x; drag.far += Math.abs(mx) + Math.abs(e.clientY - drag.y); if (drag.far < 5) return;
      if (view === 'cue') aim += mx * .0024; else { const a = Math.atan2(p.z - o.z, p.x - o.x), b = Math.atan2(drag.p.z - o.z, drag.p.x - o.x); let d = a - b; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.hypot(p.x - o.x, p.z - o.z) > R * 1.5) aim += d; } drag.p = p; drag.x = e.clientX; drag.y = e.clientY;
    });
    const end = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (d.ball) { aimAt(); return; } if (d.far < 5 && live()) { const o = balls[0]; if (Math.hypot(d.p.x - o.x, d.p.z - o.z) > R * 1.5) aim = Math.atan2(d.p.z - o.z, d.p.x - o.x); } }; V.c.addEventListener('pointerup', end); V.c.addEventListener('pointercancel', () => { drag = null; });
    const setPull = e => { const r = power.getBoundingClientRect(); pull = Math.max(0, Math.min(1, (e.clientY - pulling) / (r.height * .8))); };
    power.addEventListener('pointerdown', e => { if (!live()) return; e.preventDefault(); pulling = e.clientY - pull * power.clientHeight * .8; power.setPointerCapture(e.pointerId); }); power.addEventListener('pointermove', e => { if (pulling !== false) setPull(e); });
    power.addEventListener('pointerup', () => { if (pulling === false) return; pulling = false; if (live() && pull >= .03) shoot(); else pull = 0; }); power.addEventListener('pointercancel', () => { pulling = false; pull = 0; });
    const drawTip = () => { const i = tip.firstChild; i.style.left = 50 + side * 66 + '%'; i.style.top = 50 - top * 66 + '%'; }, setTip = e => { const r = tip.getBoundingClientRect(); let a = ((e.clientX - r.left) / r.width - .5) / .66, b = (.5 - (e.clientY - r.top) / r.height) / .66; const k = Math.hypot(a, b), lim = .5; if (k > lim) { a *= lim / k; b *= lim / k; } side = a; top = b; if (Math.hypot(a, b) < .07) side = top = 0; drawTip(); };
    let tipping = false; tip.addEventListener('pointerdown', e => { if (!live()) return; e.preventDefault(); tipping = true; tip.setPointerCapture(e.pointerId); setTip(e); }); tip.addEventListener('pointermove', e => { if (tipping) setTip(e); }); for (const n of ['pointerup', 'pointercancel']) tip.addEventListener(n, () => { tipping = false; });
    const h = Play.hold({ ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', ' ': 'go', Enter: 'go', a: 'sl', d: 'sr', w: 'su', s: 'sd', Shift: 'fine' }, [], n => { if (n === 'go' && live()) shoot(Math.max(pull, .03)); }); let held = 0;
    const paintView = () => { Play.$('view').textContent = view === 'cue' ? 'View from above' : 'View along the cue'; };
    Play.on('view', () => { view = view === 'cue' ? 'table' : 'cue'; store.set('view', view); paintView(); }); Play.on('new', begin); const pick = Play.$('mode'); pick.value = mode; if (!pick.value) pick.value = mode = 'medium'; pick.addEventListener('change', () => { mode = pick.value; store.set('mode', mode); begin(); });

    // ---- camera ----
    const eye = v3(), look = v3(), wantE = v3(), wantL = v3(), probe = cam.clone(); let far = 3, first = true;
    V.resize = () => { // far enough back that the whole table fits, whatever the shape of the screen
      const t = V.tall, d = t ? v3(-.42, 1, 0).normalize() : v3(0, 1, .52).normalize(); probe.aspect = cam.aspect; probe.fov = cam.fov; let lo = 1, hi = 12; const X = A + .19, Z = B + .19;
      for (let i = 0; i < 24; i++) { far = (lo + hi) / 2; probe.position.copy(d).multiplyScalar(far); probe.lookAt(0, 0, 0); probe.updateProjectionMatrix(); probe.updateMatrixWorld(); const out = [[X, Z], [X, -Z], [-X, Z], [-X, -Z]].some(([x, z]) => { const q = v3(x, 0, z).project(probe); return Math.abs(q.x) > (t ? .8 : .86) || q.y > (t ? .8 : .74) || q.y < (t ? -.95 : -.97); }); out ? lo = far : hi = far; }
      first = true;
    };
    function camera(dt) {
      const t = V.tall, o = balls[0], low = view === 'cue' && (state === 'aim' || state === 'strike') && !robot() && !hand;
      if (low) { const dx = Math.cos(aim), dz = Math.sin(aim), b = t ? 1.02 : .82; wantE.set(o.x - dx * b, .36, o.z - dz * b); wantL.set(o.x + dx * .55, .02, o.z + dz * .55); } else { wantE.copy(t ? v3(-.42, 1, 0).normalize() : v3(0, 1, .52).normalize()).multiplyScalar(far); wantL.set(0, 0, 0); if (t) { wantE.x += .03; wantL.x += .03; } else { wantE.z -= .02; wantL.z -= .02; } }
      const k = first || Play.reduced ? 1 : 1 - Math.exp(-dt * (low ? 7 : 3.2)); eye.lerp(wantE, k); look.lerp(wantL, k); first = false; cam.position.copy(eye); cam.up.copy(UP); cam.lookAt(look); lights.visible = eye.y < 1; scene.fog.near = eye.y > 1.5 ? 4 : 2.4;
    }

    // ---- every frame ----
    const spin = new T.Quaternion(), ax = v3();
    function sync(reset, dt = 0) { for (const b of balls) { const m = shapes[b.n]; if (b.in) continue; m.position.set(b.x, R, b.z); if (reset && b.n) m.quaternion.random(); const w = Math.hypot(b.wx, b.wy, b.wz); if (w && dt) { ax.set(b.wx / w, b.wy / w, b.wz / w); m.quaternion.premultiply(spin.setFromAxisAngle(ax, w * dt)); } } }
    function tick(dt) {
      if (wordT > 0 && (wordT -= dt) <= 0) word.classList.add('hide');
      if (live()) { // held keys: the longer you hold, the faster the cue turns
        const t = (h.r ? 1 : 0) - (h.l ? 1 : 0); held = t ? held + dt : 0; if (t) aim += t * dt * (h.fine ? .03 : Math.min(1.1, .04 + held * held * .9)); if (h.u) pull = Math.min(1, pull + dt * .55); if (h.d) pull = Math.max(0, pull - dt * .55);
        const s = (h.sr ? 1 : 0) - (h.sl ? 1 : 0), u = (h.su ? 1 : 0) - (h.sd ? 1 : 0); if (s || u) { side += s * dt * .8; top += u * dt * .8; const k = Math.hypot(side, top); if (k > .5) { side *= .5 / k; top *= .5 / k; } drawTip(); }
      }
      if (state === 'aim' && robot()) {
        clock += dt; plan ||= { it: think(), out: null }; if (!plan.out) { const t0 = performance.now(); do { const r = plan.it.next(); if (r.done) { plan.out = r.value; plan.from = aim; plan.t = 0; break; } } while (performance.now() - t0 < 7); }
        else if (clock > .7) { plan.t += dt; const k = Math.min(1, plan.t / .8), s = k * k * (3 - 2 * k), d = Math.atan2(Math.sin(plan.out.a - plan.from), Math.cos(plan.out.a - plan.from)); aim = plan.from + d * s; top = plan.out.t; if (k === 1) { pull = Math.min(plan.out.p, pull + dt * 1.3); if (pull >= plan.out.p && plan.t > 1.3) { aim = plan.out.a; shoot(plan.out.p); } } }
      }
      if (state === 'strike') { anim += dt * (3 + pull * 9); if (anim >= 1) contact(); }
      if (state === 'roll') { clock += dt; const go = Pool.step(balls, dt, event); sync(false, dt); if ((!go || clock > 24) && !sinking.some(s => s.t < .5)) { if (go) for (const b of balls) b.vx = b.vz = b.wx = b.wy = b.wz = 0; judge(); } }
      for (const s of sinking) { s.t += dt; const m = shapes[s.n], [x, z] = HOLES[s.h]; s.v += 9.8 * dt; s.y -= s.v * dt; s.x += (x - s.x) * Math.min(1, dt * 9); s.z += (z - s.z) * Math.min(1, dt * 9); m.position.set(s.x, s.y, s.z); if (s.t > .5) m.visible = false; } if (state !== 'roll') sinking = sinking.filter(s => s.t < .5);
    }
    function guide() {
      const o = balls[0], on = state === 'aim' && !o.in, me = on && !robot(); aimLine.visible = hitLine.visible = cueLine.visible = ghost.visible = false; halo.visible = me && hand; halo.position.set(o.x, .0018, o.z); cue.visible = (on || state === 'strike') && !(hand && drag?.ball);
      if (me && !(drag?.ball)) { const r = Pool.ray(balls, aim), dx = Math.cos(aim), dz = Math.sin(aim), w = view === 'cue' ? .0022 : .0045; lay(aimLine, o.x + dx * R, o.z + dz * R, r.x - dx * R, r.z - dz * R, w); ghost.visible = true; ghost.position.set(r.x, .0018, r.z); ghost.material.color.set(r.who && !legal(r.who.n) ? '#ff6a4d' : '#ffffff');
        if (r.who) { const nx = (r.who.x - r.x) / (2 * R), nz = (r.who.z - r.z) / (2 * R), c = dx * nx + dz * nz, s = dx * -nz + dz * nx, L = mode === 'hard' ? .13 : .34; lay(hitLine, r.who.x + nx * R, r.who.z + nz * R, r.who.x + nx * (R + L * c), r.who.z + nz * (R + L * c), w); lay(cueLine, r.x - nz * Math.sign(s) * R, r.z + nx * Math.sign(s) * R, r.x - nz * (Math.sign(s) * R + L * .7 * s), r.z + nx * (Math.sign(s) * R + L * .7 * s), w); } }
      if (cue.visible) { const back = R + .012 + (state === 'strike' ? pull * .3 * (1 - anim * anim) - .012 * anim : pull * .3), dx = Math.cos(aim), dz = Math.sin(aim), lift = .1, y = R + top * R * .9; cue.position.set(o.x - dx * back - dz * side * R, y + back * lift, o.z - dz * back + dx * side * R); cue.rotation.set(0, 0, 0); cue.rotation.order = 'YXZ'; cue.rotation.y = Math.PI / 2 - aim; cue.rotation.x = lift; }
      power.style.setProperty('--h', power.clientHeight + 'px'); power.children[0].style.height = pull * 80 + '%'; power.children[1].style.top = pull * 80 + '%'; power.classList.toggle('hide', !me); tip.classList.toggle('hide', !me);
    }
    Play.loop(dt => { tick(dt); guide(); camera(dt); V.render(dt); });
    P = [{ name: 'You', g: null }, { name: 'Computer', g: null }]; V.resize(); sync(true); paintView(); show(); drawTip(); document.fonts?.load('800 48px Figtree').then(() => shapes.forEach((m, n) => { if (n) { m.material.map.dispose(); m.material.map = skin(n); } }));
    Play.message('Rack is ready', 'Drag on the table to aim, then pull the power bar down and let go. Clear your seven balls, then the black.', 'Break', begin, { ad: false });
    window.game = { Pool, begin, shoot, tick, think, get s() { return { state, balls, turn, P, aim, pull, side, top, log, shots, hand, brk, mode, wins }; }, set aim(v) { aim = v; }, set mode(v) { mode = v; }, set balls(v) { balls = v; sync(); }, set brk(v) { brk = v; }, set turn(v) { turn = v; }, set spin([a, b]) { side = a; top = b; drawTip(); }, set hand(v) { hand = v; }, set view(v) { view = v; }, ready, V };
  })();
}
