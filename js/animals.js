'use strict';

// Species anatomy for the four-legged presets. All head measurements are in head units (h).
window.CreatureAnimals = (() => {
  const { Vector3, Color, Mesh, SkinnedMesh, BufferGeometry, Float32BufferAttribute, Uint16BufferAttribute } = THREE;

  // muzzle stations: [t along muzzle, height, half width, half depth]
  const canine = {
    skull: [0.66, 0.57, 0.72, 0.07, -0.05], start: 0.42, reach: 1.0,
    muzzle: [[0, -0.07, 0.40, 0.36], [0.35, -0.15, 0.29, 0.28], [0.7, -0.19, 0.24, 0.23], [1, -0.20, 0.20, 0.20]],
    jaw: [[0, -0.46, 0.34, 0.20], [0.5, -0.44, 0.19, 0.11], [0.9, -0.39, 0.13, 0.085]],
    cheek: [0.40, -0.17, 0.10, 0.34, 0.37, 0.42], brow: 0.15,
    eye: { x: 0.37, y: 0.14, z: 0.55, r: 0.098, yaw: 0.45, pupil: 'round' },
    nose: { type: 'leather', w: 0.17, h: 0.13, color: '#16110f' },
    ear: { shape: 'prick', len: 0.82, wid: 0.34, x: 0.42, z: -0.20, tilt: 0.24, turn: 0.40, inner: '#a98579' },
    ruffCheek: 0.6, whiskers: 0.35, foot: 'paw', trunk: { chest: 1.08, waist: 0.66, hip: 0.90, wither: 0.30, tuck: 0.66 }
  };
  const feline = {
    ...canine, skull: [0.74, 0.66, 0.70, 0.06, -0.06], start: 0.34, reach: 0.72,
    muzzle: [[0, -0.14, 0.38, 0.30], [0.55, -0.23, 0.30, 0.23], [1, -0.25, 0.25, 0.19]],
    jaw: [[0, -0.46, 0.34, 0.18], [0.6, -0.45, 0.21, 0.12], [1, -0.43, 0.14, 0.10]],
    cheek: [0.42, -0.20, 0.14, 0.34, 0.34, 0.38], brow: 0.13,
    eye: { x: 0.34, y: 0.07, z: 0.55, r: 0.132, yaw: 0.30, pupil: 'slit' },
    nose: { type: 'cat', w: 0.12, h: 0.085, color: '#7c4a48' },
    ear: { shape: 'cat', len: 0.62, wid: 0.36, x: 0.50, z: -0.16, tilt: 0.34, turn: 0.30, inner: '#b98d86' },
    whiskers: 1, trunk: { chest: 0.98, waist: 0.80, hip: 0.96, wither: 0.18, tuck: 0.34 }
  };
  const equine = {
    skull: [0.60, 0.66, 0.74, 0.08, -0.08], start: 0.28, reach: 0.82,
    muzzle: [[0, -0.14, 0.45, 0.50], [0.4, -0.36, 0.34, 0.39], [0.75, -0.56, 0.31, 0.33], [1, -0.66, 0.32, 0.31]],
    jaw: [[-0.1, -0.52, 0.40, 0.44], [0.4, -0.66, 0.24, 0.20], [0.88, -0.83, 0.21, 0.13]],
    cheek: [0.28, -0.34, -0.02, 0.25, 0.44, 0.46], brow: 0.17,
    eye: { x: 0.50, y: 0.10, z: 0.28, r: 0.135, yaw: 1.20, pupil: 'bar' },
    nose: { type: 'soft', w: 0.22, h: 0.18, color: '#2b201d' },
    ear: { shape: 'horse', len: 0.70, wid: 0.21, x: 0.30, z: -0.36, tilt: 0.20, turn: 0.35, inner: '#6d4d42' },
    whiskers: 0, foot: 'hoof', trunk: { chest: 1.02, waist: 0.94, hip: 1.04, wither: 0.46, tuck: 0.16 }
  };
  const cervid = {
    ...equine, skull: [0.60, 0.62, 0.70, 0.10, -0.06], start: 0.34, reach: 0.78,
    muzzle: [[0, -0.09, 0.39, 0.41], [0.45, -0.22, 0.27, 0.29], [1, -0.32, 0.23, 0.23]],
    jaw: [[-0.1, -0.45, 0.30, 0.24], [0.5, -0.50, 0.15, 0.10], [0.95, -0.52, 0.11, 0.075]],
    cheek: [0.30, -0.24, 0.02, 0.24, 0.32, 0.38],
    eye: { x: 0.47, y: 0.10, z: 0.30, r: 0.165, yaw: 1.10, pupil: 'bar' },
    nose: { type: 'leather', w: 0.17, h: 0.13, color: '#14100f' },
    ear: { shape: 'leaf', len: 1.05, wid: 0.30, x: 0.46, z: -0.34, tilt: 0.88, turn: 0.30, inner: '#d7bfae' },
    foot: 'cloven', trunk: { chest: 1.0, waist: 0.84, hip: 0.98, wither: 0.34, tuck: 0.22 }
  };
  const ursine = {
    ...canine, skull: [0.80, 0.68, 0.72, 0.08, -0.08], start: 0.46, reach: 0.95,
    muzzle: [[0, -0.12, 0.38, 0.33], [0.55, -0.18, 0.28, 0.25], [1, -0.20, 0.23, 0.21]],
    jaw: [[0, -0.46, 0.40, 0.21], [0.55, -0.44, 0.23, 0.12], [0.9, -0.41, 0.17, 0.095]],
    cheek: [0.46, -0.18, 0.02, 0.38, 0.38, 0.42], brow: 0.16,
    eye: { x: 0.34, y: 0.13, z: 0.58, r: 0.072, yaw: 0.40, pupil: 'round' },
    nose: { type: 'leather', w: 0.21, h: 0.16, color: '#120d0c' },
    ear: { shape: 'round', len: 0.54, wid: 0.34, x: 0.58, z: -0.18, tilt: 0.40, turn: 0.30, inner: '#7a5644' },
    ruffCheek: 0.7, whiskers: 0, foot: 'bear', trunk: { chest: 1.08, waist: 1.0, hip: 1.05, wither: 0.40, tuck: 0.0 }
  };
  const suid = {
    ...canine, skull: [0.62, 0.64, 0.72, 0.06, -0.08], start: 0.28, reach: 0.66,
    muzzle: [[0, -0.08, 0.42, 0.44], [0.4, -0.22, 0.28, 0.30], [0.8, -0.34, 0.20, 0.21], [1, -0.38, 0.21, 0.21]],
    jaw: [[0, -0.52, 0.38, 0.26], [0.5, -0.56, 0.18, 0.11], [0.9, -0.55, 0.12, 0.085]],
    cheek: [0.40, -0.30, 0.0, 0.32, 0.42, 0.46], brow: 0.15,
    eye: { x: 0.44, y: 0.14, z: 0.40, r: 0.070, yaw: 0.80, pupil: 'round' },
    nose: { type: 'disc', w: 0.23, h: 0.21, color: '#8a6660' },
    ear: { shape: 'cat', len: 0.66, wid: 0.29, x: 0.50, z: -0.34, tilt: 0.52, turn: 0.45, inner: '#80605a' },
    whiskers: 0, ruffCheek: 0.3, foot: 'cloven', trunk: { chest: 1.18, waist: 0.92, hip: 0.82, wither: 0.66, tuck: 0.08 }
  };
  const hare = {
    ...canine, skull: [0.66, 0.68, 0.72, 0.08, -0.04], start: 0.34, reach: 1.0,
    muzzle: [[0, -0.12, 0.40, 0.38], [0.6, -0.20, 0.27, 0.27], [1, -0.23, 0.19, 0.20]],
    jaw: [[0, -0.46, 0.28, 0.17], [0.6, -0.44, 0.15, 0.10], [0.9, -0.42, 0.10, 0.075]],
    cheek: [0.36, -0.22, 0.14, 0.34, 0.36, 0.40], brow: 0.11,
    eye: { x: 0.54, y: 0.13, z: 0.24, r: 0.165, yaw: 1.15, pupil: 'round' },
    nose: { type: 'cat', w: 0.11, h: 0.09, color: '#a8706c' },
    ear: { shape: 'long', len: 1.95, wid: 0.32, x: 0.27, z: -0.30, tilt: 0.16, turn: 0.30, inner: '#c29a92' },
    ruffCheek: 0.3, whiskers: 0.8, foot: 'hare', trunk: { chest: 0.90, waist: 1.04, hip: 1.20, wither: 0.0, tuck: 0.0 }
  };
  const v = (base, more) => {
    const out = { ...base, ...more };
    for (const key of ['eye', 'nose', 'ear', 'trunk']) out[key] = { ...base[key], ...more[key] };
    return out;
  };
  const drop = { shape: 'drop', len: 0.95, wid: 0.36, x: 0.56, z: -0.16, tilt: 1.0, turn: 0.25 };
  const anatomy = {
    wolf: v(canine, { ruffCheek: 1 }),
    direwolf: v(canine, { ruffCheek: 1.2, muzzle: [[0, -0.06, 0.44, 0.40], [0.4, -0.16, 0.33, 0.31], [1, -0.21, 0.25, 0.24]], brow: 0.19, eye: { r: 0.082 } }),
    hellhound: v(canine, { brow: 0.19, ear: { len: 0.95, wid: 0.30 }, eye: { pupil: 'slit' } }),
    fox: v(canine, { skull: [0.66, 0.55, 0.70, 0.07, -0.05], muzzle: [[0, -0.08, 0.38, 0.32], [0.4, -0.18, 0.21, 0.21], [1, -0.21, 0.13, 0.135]],
      jaw: [[0, -0.42, 0.30, 0.17], [0.5, -0.40, 0.13, 0.08], [0.9, -0.35, 0.085, 0.06]], nose: { w: 0.12, h: 0.10 }, ear: { len: 0.98, wid: 0.38, x: 0.40 }, eye: { pupil: 'slit' }, ruffCheek: 0.9, whiskers: 0.6 }),
    shepherd: v(canine, { ear: { len: 1.0, wid: 0.35, x: 0.38, tilt: 0.16 }, ruffCheek: 0.55, trunk: { hip: 0.86 } }),
    dog: v(canine, { skull: [0.68, 0.57, 0.72, 0.07, -0.06], muzzle: [[0, -0.09, 0.44, 0.39], [0.45, -0.15, 0.34, 0.32], [1, -0.16, 0.30, 0.28]],
      jaw: [[0, -0.46, 0.34, 0.20], [0.5, -0.47, 0.23, 0.13], [0.9, -0.42, 0.17, 0.10]], nose: { w: 0.21, h: 0.15 }, ear: drop, ruffCheek: 0.2, trunk: { tuck: 0.52, waist: 0.70 } }),
    mastiff: v(canine, { skull: [0.80, 0.61, 0.72, 0.06, -0.08], muzzle: [[0, -0.18, 0.54, 0.42], [0.55, -0.27, 0.45, 0.36], [1, -0.27, 0.40, 0.32]],
      jaw: [[0, -0.54, 0.46, 0.24], [0.6, -0.56, 0.36, 0.19], [1, -0.50, 0.26, 0.13]], cheek: [0.48, -0.26, 0.16, 0.36, 0.40, 0.42], brow: 0.19,
      nose: { w: 0.28, h: 0.18 }, ear: v(canine, { ear: drop }).ear, eye: { r: 0.082 }, ruffCheek: 0, trunk: { chest: 1.14, tuck: 0.36, waist: 0.80 } }),
    terrier: v(canine, { muzzle: [[0, -0.11, 0.40, 0.34], [0.5, -0.18, 0.27, 0.26], [1, -0.19, 0.20, 0.19]], nose: { w: 0.19, h: 0.14 },
      ear: { shape: 'fold', len: 0.72, wid: 0.36, x: 0.46, z: -0.18, tilt: 0.55, turn: 0.25 }, eye: { r: 0.11 }, ruffCheek: 0.2 }),
    dachshund: v(canine, { muzzle: [[0, -0.10, 0.38, 0.32], [0.45, -0.18, 0.24, 0.23], [1, -0.20, 0.17, 0.17]],
      ear: { shape: 'drop', len: 1.25, wid: 0.44, x: 0.56, z: -0.18, tilt: 1.0, turn: 0.22 }, nose: { w: 0.17, h: 0.12 }, ruffCheek: 0, trunk: { tuck: 0.14, waist: 0.92 } }),
    cat: feline,
    cougar: v(feline, { skull: [0.70, 0.64, 0.72, 0.06, -0.06], muzzle: [[0, -0.13, 0.42, 0.34], [0.55, -0.22, 0.35, 0.28], [1, -0.24, 0.29, 0.24]],
      jaw: [[0, -0.47, 0.38, 0.21], [0.6, -0.48, 0.28, 0.16], [1, -0.45, 0.19, 0.13]], eye: { r: 0.11, pupil: 'round' }, ear: { shape: 'round', len: 0.46, wid: 0.30, x: 0.52 }, nose: { w: 0.19, h: 0.12, color: '#8a5450' } }),
    lynx: v(feline, { ear: { len: 0.82, wid: 0.34, inner: '#c2a596' }, ruffCheek: 1.8, eye: { r: 0.13 } }),
    horse: equine,
    deer: cervid,
    elk: v(cervid, { muzzle: [[0, -0.09, 0.42, 0.45], [0.45, -0.23, 0.31, 0.33], [1, -0.34, 0.28, 0.27]], ear: { len: 0.95 } }),
    goat: v(cervid, { muzzle: [[0, -0.08, 0.36, 0.40], [0.5, -0.24, 0.23, 0.26], [1, -0.32, 0.18, 0.19]], start: 0.32, reach: 0.72,
      nose: { type: 'soft', w: 0.15, h: 0.11, color: '#5a4440' }, ear: { len: 0.90, wid: 0.25, tilt: 1.45 }, eye: { r: 0.14 }, trunk: { waist: 1.05, tuck: 0.05 } }),
    bear: ursine,
    frostbear: v(ursine, { eye: { r: 0.075 }, brow: 0.19 }),
    boar: suid,
    rabbit: hare
  };

  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const ease = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  // Tapered strands: one triangle for short hair, a curved blade for long hair.
  function strands() {
    const pos = [], nrm = [], col = [], idx = [], joint = [], weight = [];
    const side = new Vector3(), a = new Vector3(), b = new Vector3();
    function add(root, normal, flow, length, width, lift, color, tip, skin) {
      side.crossVectors(flow, normal);
      if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
      side.normalize();
      const first = pos.length / 3;
      const put = (p, w, c) => {
        pos.push(p.x + side.x * w, p.y + side.y * w, p.z + side.z * w);
        nrm.push(normal.x, normal.y, normal.z);
        col.push(c.r, c.g, c.b);
        if (skin) { joint.push(...skin[0]); weight.push(...skin[1]); }
      };
      b.copy(root).addScaledVector(flow, length * 0.92).addScaledVector(normal, length * lift);
      if (length < 0.034) {
        put(root, -width, color); put(root, width, color); put(b, 0, tip);
        idx.push(first, first + 1, first + 2);
        return;
      }
      a.copy(root).addScaledVector(flow, length * 0.45).addScaledVector(normal, length * lift * 0.85);
      const mid = color.clone().lerp(tip, 0.45);
      put(root, -width * 0.8, color); put(root, width * 0.8, color);
      put(a, -width, mid); put(a, width * 0.7, mid); put(b, 0, tip);
      idx.push(first, first + 1, first + 2, first + 1, first + 3, first + 2, first + 2, first + 3, first + 4);
    }
    function geometry() {
      const g = new BufferGeometry();
      g.setAttribute('position', new Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new Float32BufferAttribute(nrm, 3));
      g.setAttribute('color', new Float32BufferAttribute(col, 3));
      if (joint.length) {
        g.setAttribute('skinIndex', new Uint16BufferAttribute(joint, 4));
        g.setAttribute('skinWeight', new Float32BufferAttribute(weight, 4));
      }
      g.setIndex(idx);
      g.userData.creatureOwned = true;
      return g;
    }
    return { add, geometry, get empty() { return !idx.length; } };
  }

  // A thick, cupped ear with a rounded rim and its own hair.
  function ear(kit, head, m, spec, at, side, scale, outer, inner, back, hair, clearance, seed) {
    const rows = 18, cols = 14;
    const len = spec.len * scale.len, wid = spec.wid * scale.wid;
    const outline = t => {
      switch (spec.shape) {
        case 'prick': return (1 - Math.pow(t, 2.1)) * 0.92 + 0.08 * Math.sqrt(1 - t * t * 0.98);
        case 'cat': return (1 - Math.pow(t, 1.6)) * 0.93 + 0.07;
        case 'round': return Math.sqrt(Math.max(0.02, 1 - Math.pow(t, 2.2)));
        case 'leaf': return Math.max(0.07, Math.sin(Math.PI * (0.16 + t * 0.84)));
        case 'horse': return Math.max(0.07, Math.sin(Math.PI * (0.22 + t * 0.78)));
        case 'long': return Math.max(0.16, Math.sin(Math.PI * (0.16 + t * 0.77)));
        default: return 0.66 + 0.34 * Math.sin(Math.PI * Math.min(1, t * 1.15)) - Math.pow(t, 6) * 0.55;
      }
    };
    const hanging = false;
    // Centreline: walk along the ear, bending it over for hanging ears.
    const line = [], point = new Vector3();
    for (let r = 0; r <= rows; r++) {
      line.push(point.clone());
      const t = (r + 0.5) / rows;
      const bend = spec.shape === 'drop' ? ease(t, 0, 0.42) * 2.55 : spec.shape === 'fold' ? ease(t, 0.34, 0.62) * 2.5 : 0;
      const lean = hanging ? 0.95 : 0;
      point.x += side * Math.sin(bend) * (spec.shape === 'fold' ? 0.35 : lean * 0.55) * len / rows;
      point.y += Math.cos(bend) * len / rows;
      point.z += Math.sin(bend) * (spec.shape === 'fold' ? 0.85 : 0.10) * len / rows - (hanging ? 0 : t * 0.22 * len / rows);
    }
    const verts = [], colors = [], index = [];
    const c = new Color(), stride = cols + 1, layer = (rows + 1) * stride;
    const cup = hanging ? 0.18 : spec.shape === 'round' ? 0.38 : 0.62;
    for (let face = 0; face < 2; face++) for (let r = 0; r <= rows; r++) for (let k = 0; k <= cols; k++) {
      const t = r / rows, u = k / cols * 2 - 1, w = wid * outline(t);
      const thick = Math.max(0.014, wid * 0.22 * (1 - t * 0.6));
      const z = -(1 - u * u) * w * cup + (face ? -thick : thick * (0.2 + 0.8 * u * u * u * u));
      verts.push(line[r].x + u * w, line[r].y, line[r].z + z);
      c.copy(face ? back : outer);
      if (!face) c.lerp(inner, (1 - ease(Math.abs(u), 0.46, 0.80)) * (1 - ease(t, 0.60, 0.90)) * ease(t, 0.02, 0.16));
      if (!face) c.multiplyScalar(0.55 + 0.45 * ease(t, 0, 0.45) + 0.25 * ease(Math.abs(u), 0.5, 1));
      if (spec.tipDark) c.lerp(spec.tipDark, ease(t, 0.62, 0.9));
      colors.push(c.r, c.g, c.b);
    }
    for (let face = 0; face < 2; face++) for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const a = face * layer + r * stride + k, q = [a, a + 1, a + stride, a + 1, a + stride + 1, a + stride];
      if (face) q.reverse();
      index.push(...q);
    }
    for (let r = 0; r < rows; r++) for (const k of [0, cols]) {
      const a = r * stride + k, b = a + stride, q = [a, b, a + layer, b, b + layer, a + layer];
      if (k === cols) q.reverse();
      index.push(...q);
    }
    for (let k = 0; k < cols; k++) {
      const a = rows * stride + k;
      index.push(a, a + 1, a + layer, a + 1, a + 1 + layer, a + layer);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(verts, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    const linear = [];
    for (let i = 0; i < colors.length; i += 3) c.setRGB(colors[i], colors[i + 1], colors[i + 2]).convertSRGBToLinear().toArray(linear, i);
    g.setAttribute('color', new Float32BufferAttribute(linear, 3));
    g.userData.creatureOwned = true;
    const mesh = new Mesh(g, m.gear);
    mesh.position.copy(at);
    // Hanging ears leave the skull sideways, upright ones splay and turn outward.
    mesh.rotation.set(hanging ? -0.05 : -0.10, side * (hanging ? 1.05 : spec.turn), -side * (hanging ? spec.tilt * 0.55 : spec.tilt));
    mesh.castShadow = true;
    head.add(mesh);
    if (clearance && hanging) {
      mesh.updateMatrixWorld(true);
      const p = g.attributes.position, inv = mesh.matrixWorld.clone().invert(), local = new Vector3(), world = new Vector3();
      for (let i = 0; i < p.count; i++) {
        const t = Math.floor((i % layer) / stride) / rows;
        if (t <= 0.22) continue;
        world.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld);
        const x = world.x, step = clearance.cell * 0.65;
        for (let n = 0; n < 40 && clearance.sample(world.x, world.y, world.z) < step * 0.6; n++) world.x += side * step;
        if (world.x === x) continue;
        world.x = x + (world.x - x) * ease(t, 0.22, 0.5);
        local.copy(world).applyMatrix4(inv);
        p.setXYZ(i, local.x, local.y, local.z);
      }
      g.computeVertexNormals();
    }
    if (hair > 0) {
      const set = strands(), rnd = random(seed), p = g.attributes.position, nr = g.attributes.normal, col = g.attributes.color;
      const root = new Vector3(), n = new Vector3(), flow = new Vector3(), tone = new Color(), a = new Vector3();
      const count = Math.round(520 * hair);
      for (let i = 0; i < count; i++) {
        // Backs of the ears are furry; fronts only near the rim, with a tuft at the base.
        const face = rnd() < 0.66 ? 1 : 0, r = Math.floor(rnd() * rows);
        let u = rnd() * 2 - 1;
        if (!face) u = Math.sign(u) * (0.72 + rnd() * 0.28);
        const k = Math.min(cols - 1, Math.floor((u + 1) / 2 * cols));
        const id = face * layer + r * stride + k, f = rnd();
        root.fromBufferAttribute(p, id).lerp(a.fromBufferAttribute(p, id + stride), f);
        n.fromBufferAttribute(nr, id);
        flow.fromBufferAttribute(p, id + stride).sub(a.fromBufferAttribute(p, id)).normalize();
        tone.fromBufferAttribute(col, id).multiplyScalar(0.85 + rnd() * 0.35);
        const length = (spec.shape === 'long' ? 0.022 : 0.028) * (0.6 + rnd() * 0.8) * scale.size * (face ? 1 : 1.3);
        set.add(root, n, flow, length, length * 0.085, 0.22, tone, tone, null);
      }
      const fuzz = new Mesh(set.geometry(), m.tuft);
      mesh.add(fuzz);
    }
    return mesh;
  }

  // Drop and fold ears: a padded flap that hangs from the skull and rests just outside the cheek.
  function flap(kit, head, m, spec, side, scale, h, hy, hz, S, colour, hair, seed) {
    const rows = 18, cols = 12, fold = spec.shape === 'fold';
    const len = spec.len * scale.len, wid = spec.wid * scale.wid;
    const rootY = h * 0.46, rootZ = h * (spec.z + 0.04);
    const surface = (y, z) => {
      let x = h * 1.6;
      while (x > 0 && S.field(side * x, hy + y, hz + z) > 0) x -= h * 0.02;
      return x;
    };
    const top = surface(rootY, rootZ);
    const outer = [], inner = [], hang = [];
    for (let r = 0; r <= rows; r++) {
      const t = r / rows;
      const y = rootY - len * (fold ? t * 0.72 - 0.16 * Math.sin(Math.PI * Math.min(1, t * 2)) : t * 0.92 - 0.10 * Math.sin(Math.PI * Math.min(1, t * 2.4)));
      const z = rootZ + len * (fold ? t * t * 0.62 : t * 0.12 + 0.10 * Math.sin(Math.PI * t));
      const cap = t > 0.62 ? Math.sqrt(Math.max(0.025, 1 - Math.pow((t - 0.62) / 0.38, 2))) : 1;
      const w = wid * (fold ? Math.max(0.12, Math.sqrt(Math.max(0, 1 - t * t * 0.9)) * (1 - t * 0.55)) : (0.50 + 0.50 * Math.sin(Math.PI * 0.5 * Math.min(1, t / 0.62))) * cap);
      let x = Math.max(surface(y, z), surface(y, z - w * 0.7), surface(y, z + w * 0.7)) + h * 0.045;
      x = r === 0 ? top - h * 0.06 : Math.max(x, top * (0.82 + 0.20 * Math.sin(Math.PI * Math.min(1, t * 1.3))));
      hang.push({ t, x, y, z, w });
    }
    for (let i = 0; i < 4; i++) for (let r = 1; r < rows; r++) hang[r].x = Math.max(hang[r].x, (hang[r - 1].x + 2 * hang[r].x + hang[r + 1].x) / 4);
    const verts = [], colors = [], index = [], c = new Color();
    const stride = cols + 1, layer = (rows + 1) * stride;
    for (let face = 0; face < 2; face++) for (const q of hang) for (let k = 0; k <= cols; k++) {
      const u = k / cols * 2 - 1;
      const pad = h * 0.035 * (1 - u * u * u * u) * (1 - q.t * 0.5) + h * 0.006;
      verts.push(side * (q.x - u * u * h * 0.035 + (face ? -pad : pad)), q.y, q.z + u * q.w);
      c.copy(colour).multiplyScalar((0.82 + CreatureSculpt.noise(k * 1.7, q.t * 9, side * 3) * 0.3) * (face ? 0.7 : 1)).convertSRGBToLinear();
      colors.push(c.r, c.g, c.b);
    }
    for (let face = 0; face < 2; face++) for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const a = face * layer + r * stride + k, q = [a, a + stride, a + 1, a + 1, a + stride, a + stride + 1];
      if ((face === 1) !== (side < 0)) q.reverse();
      index.push(...q);
    }
    for (let r = 0; r < rows; r++) for (const k of [0, cols]) {
      const a = r * stride + k, b = a + stride;
      index.push(a, b, a + layer, b, b + layer, a + layer);
    }
    for (let k = 0; k < cols; k++) {
      const a = rows * stride + k;
      index.push(a, a + 1, a + layer, a + 1, a + 1 + layer, a + layer);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(verts, 3));
    g.setAttribute('color', new Float32BufferAttribute(colors, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    g.userData.creatureOwned = true;
    const mesh = new Mesh(g, m.gear);
    mesh.castShadow = true;
    head.add(mesh);
    if (hair > 0) {
      const set = strands(), rnd = random(seed), p = g.attributes.position, col = g.attributes.color;
      const root = new Vector3(), a = new Vector3(), n = new Vector3(side, 0.15, 0).normalize(), flow = new Vector3(), tone = new Color();
      for (let i = 0; i < 1100 * hair; i++) {
        const r = Math.floor(rnd() * rows), k = Math.floor(rnd() * cols), id = r * stride + k;
        root.fromBufferAttribute(p, id).lerp(a.fromBufferAttribute(p, id + stride), rnd()).lerp(a.fromBufferAttribute(p, id + 1), rnd());
        flow.set((rnd() - 0.5) * 0.2, -1, (rnd() - 0.4) * 0.5).normalize();
        tone.fromBufferAttribute(col, id).multiplyScalar(0.9 + rnd() * 0.35);
        const length = h * (0.035 + rnd() * 0.04);
        set.add(root, n, flow, length, length * 0.08, 0.10, tone, tone, null);
      }
      mesh.add(new Mesh(set.geometry(), m.tuft));
    }
    return mesh;
  }

  // ---------------------------------------------------------------------------------------------
  function build(kit, root, body, p, s, m) {
    const { joint, part, taper, strap, skin, eyeball, lids, quality } = kit;
    const A = anatomy[p.species] || canine;
    const hoofed = Boolean(s.hooves), natural = s.category !== 'Fantasy beasts';
    const leg = s.leg * p.legs, width = s.width * p.bulk, l = s.length * p.body, h = s.head * p.head;
    const neckLen = s.neck * p.neck, hw = p.headWidth, mz = p.muzzleSize;
    const paw = s.paw * p.paws * (hoofed ? 1 : 0.84);
    const torsoY = leg + s.torso * 0.45, T = s.torso, K = A.trunk;
    const Tc = T * p.chest * K.chest, Th = T * p.hips * K.hip;
    const Wc = width * (0.4 + 0.6 * p.chest) * K.chest, Wh = width * (0.4 + 0.6 * p.hips) * K.hip;
    const head = joint(body, 'Head', 0, torsoY + neckLen + h * 0.30, l * 0.84 + neckLen * 0.47);
    const tail = joint(body, 'Tail', 0, torsoY + T * 0.25, -l * 0.86);
    const bones = [body, head, tail];
    const limbs = [];
    for (const side of [-1, 1]) for (const front of [true, false]) {
      const shoulderLift = natural && front ? T * 0.60 : 0;
      const axis = joint(body, (front ? 'Fore' : 'Hind') + (side === -1 ? 'Left' : 'Right'),
        side * width * p.stance * (front ? 0.62 : 0.60), leg + shoulderLift, (front ? 0.58 : -0.60) * l);
      const bend = leg * (front ? 0.035 : -0.19);
      const knee = joint(axis, axis.name + 'Knee', 0, -leg * 0.56 - shoulderLift, bend);
      bones.push(axis, knee);
      limbs.push({ axis, knee, side, front, bend, shoulderLift, phase: side * (front ? 1 : -1) });
    }
    root.updateMatrixWorld(true);
    const S = CreatureSculpt.create();
    const k = Math.min(0.085, T * 0.28);
    const ball = (bone, c, r, paint = 'coat', blend = k) => S.add(S.ball(bone, c, r), paint, blend);
    const cone = (bone, a, b, ra, rb, paint = 'coat', blend = k) => S.add(S.cone(bone, a, b, ra, rb), paint, blend);

    // Trunk: deep rib cage, waist tuck, hindquarters, forechest and withers.
    ball(body, [0, torsoY - Tc * 0.06, l * 0.32], [Wc * 0.90, Tc * 1.10, l * 0.56]);
    ball(body, [0, torsoY + T * K.tuck * 0.55 - T * (p.belly - 1) * 0.30, -l * 0.18],
      [width * 0.74 * p.belly * K.waist, T * 0.82 * p.belly * K.waist, l * 0.58]);
    ball(body, [0, torsoY + T * 0.10, -l * 0.58], [Wh * 0.86, Th * 0.88, l * 0.40]);
    ball(body, [0, torsoY - Tc * 0.22, l * 0.60], [Wc * 0.66, Tc * 0.76, l * 0.28]);
    if (K.wither) ball(body, [0, torsoY + T * (0.40 + K.wither * 0.32), l * 0.38], [width * (0.34 + K.wither * 0.5), T * (0.45 + K.wither * 0.45), l * 0.34]);
    ball(body, [0, torsoY + T * 0.50, -l * 0.10], [width * 0.46, T * 0.46, l * 0.72]);
    for (const side of [-1, 1]) {
      ball(body, [side * Wc * 0.50, torsoY + T * 0.02, l * 0.50], [Wc * 0.42, Tc * 0.80, l * 0.22], 'coat', k * 0.6);
      ball(body, [side * Wh * 0.46, torsoY + T * 0.14, -l * 0.60], [Wh * 0.46, Th * 0.72, l * 0.27], 'coat', k * 0.6);
    }

    // Neck with crest and throat.
    const nr = Math.min(width, T) * p.neckWidth, hy = head.position.y, hz = head.position.z;
    const long = neckLen > T * 1.1;
    cone(body, [0, torsoY + T * 0.14, l * 0.52], [0, hy - h * 0.12, hz - h * 0.34], nr * (long ? 0.82 : 0.90), h * (long ? 0.50 : 0.62) * p.neckWidth, 'neck', 0.085);
    cone(body, [0, torsoY - T * 0.40, l * 0.64], [0, hy - h * 0.62, hz - h * 0.12], nr * 0.42, h * 0.24 * p.neckWidth, 'neck', 0.07);
    cone(body, [0, torsoY + T * 0.70, l * 0.36], [0, hy + h * 0.24, hz - h * 0.46], nr * 0.34, h * 0.27 * p.neckWidth, 'neck', 0.07);

    // Skull.
    const [sx, sy, sz, sky, skz] = A.skull;
    ball(head, [0, h * sky, h * skz], [h * sx * hw, h * sy, h * sz], 'coat', 0.035);
    const snout = s.muzzle * p.muzzle * (hoofed || s.feline ? 1 : 0.92);
    const z0 = h * A.start, z1 = z0 + h * 0.10 + snout * A.reach;
    const zAt = t => z0 + (z1 - z0) * t;
    const interp = (list, t) => {
      let i = 0;
      while (i < list.length - 2 && t > list[i + 1][0]) i++;
      const a = list[i], b = list[i + 1], f = clamp((t - a[0]) / (b[0] - a[0]), -0.4, 1);
      return a.map((q, j) => q + (b[j] - q) * f);
    };
    const chain = (list, paint, blend, wide, flatten) => {
      const first = list[0][0], last = list[list.length - 1][0], n = 11;
      for (let i = 0; i <= n; i++) {
        const t = first + (last - first) * i / n, [, y, w, d] = interp(list, t);
        const depth = Math.max((z1 - z0) / n * 1.5, h * w * flatten);
        ball(head, [0, h * y, zAt(t) - (i === n ? depth * 0.35 : 0)], [h * w * wide, h * d * mz, depth], paint, blend);
      }
    };
    chain(A.jaw, 'chin', 0.016, mz, 0.6);
    chain(A.muzzle, 'muzzle', 0.020, mz, 0.6);
    const tipY = h * A.muzzle[A.muzzle.length - 1][1];
    const tipW = h * A.muzzle[A.muzzle.length - 1][2] * mz, tipD = h * A.muzzle[A.muzzle.length - 1][3] * mz;
    const [cx, cy, cz, crx, cry, crz] = A.cheek;
    for (const side of [-1, 1]) {
      ball(head, [side * h * cx * hw, h * cy, h * cz], [h * crx * hw, h * cry, h * crz], 'coat', 0.045);
      // Brow ridge and the line from brow down the side of the muzzle.
      cone(head, [side * h * 0.12 * hw, h * (A.eye.y + 0.14), h * (A.eye.z + 0.02)], [side * h * (A.eye.x + 0.16) * hw, h * (A.eye.y + 0.12), h * (A.eye.z - 0.16)], h * A.brow * 0.60, h * A.brow * 0.40, 'coat', 0.040);
      cone(head, [side * h * A.eye.x * 0.72 * hw, -h * 0.05, h * (A.eye.z - 0.02)], [side * tipW * 0.55, tipY + tipD * 0.1, zAt(0.6)], h * 0.15, tipW * 0.45, 'muzzle', 0.030);
      if (A.whiskers > 0.3 && !hoofed) ball(head, [side * tipW * 0.50, tipY - tipD * 0.35, z1 - tipD * 0.75], [tipW * 0.62, tipD * 0.62, tipD * 0.90], 'pad', 0.016);
    }

    // Nose.
    const N = A.nose, nw = h * N.w, nh = h * N.h;
    let noseTop = tipY + tipD * 0.22, noseZ = z1 + h * 0.02;
    while (S.field(0, hy + noseTop, hz + noseZ) < 0 && noseZ < z1 + h) noseZ += h * 0.02;
    const nose = new Color(N.color);
    const noseAt = [0, noseTop, noseZ - nh * 0.35];
    if (N.type === 'leather') {
      ball(head, noseAt, [nw, nh, nh * 0.85], 'muzzle', 0.012);
      S.stain(S.ball(head, [0, noseTop + nh * 0.05, noseAt[2] + nh * 0.25], [nw * 1.08, nh * 1.05, nh * 0.95]), nose, 0.006);
    } else if (N.type === 'soft') {
      for (const side of [-1, 1]) ball(head, [side * nw * 0.62, noseTop - nh * 0.1, noseAt[2] - nh * 0.1], [nw * 0.66, nh * 0.85, nh * 0.85], 'muzzle', 0.022);
      S.stain(S.ball(head, [0, tipY - tipD * 0.2, z1], [tipW * 1.2, tipD * 1.1, h * 0.30]), nose, h * 0.14, 0.75);
    } else if (N.type === 'disc') {
      S.add(S.cone(head, [0, tipY, z1 - h * 0.16], [0, tipY, z1 + h * 0.08], nw * 0.82, nw * 0.98), 'muzzle', 0.008);
      S.cut(S.ball(head, [0, tipY, z1 + h * 0.30], [nw * 2.2, nw * 2.2, h * 0.20]), 0.004);
      S.stain(S.ball(head, [0, tipY, z1 + h * 0.09], [nw * 0.92, nw * 0.86, h * 0.07]), nose, 0.006);
      noseAt[1] = tipY; noseAt[2] = z1 + h * 0.06;
    } else {
      cone(head, [-nw * 0.55, noseTop + nh * 0.25, noseAt[2]], [nw * 0.55, noseTop + nh * 0.25, noseAt[2]], nh * 0.55, nh * 0.55, 'muzzle', 0.010);
      cone(head, [0, noseTop + nh * 0.2, noseAt[2]], [0, noseTop - nh * 0.65, noseAt[2]], nh * 0.6, nh * 0.36, 'muzzle', 0.010);
      S.stain(S.ball(head, [0, noseTop + nh * 0.02, noseAt[2] + nh * 0.45], [nw * 1.0, nh * 0.82, nh * 0.75]), nose, 0.005);
    }
    if (p.facialDetail) for (const side of [-1, 1]) {
      const big = N.type === 'soft' || N.type === 'disc';
      const at = [side * nw * (N.type === 'soft' ? 0.92 : N.type === 'disc' ? 0.40 : 0.66), noseAt[1] + nh * (N.type === 'soft' ? 0.15 : 0), noseAt[2] + nh * (N.type === 'disc' ? 0.05 : 0.62)];
      const to = [at[0] + side * nw * 0.28, at[1] + nh * (big ? 0.28 : 0.18), at[2] - nh * (N.type === 'soft' ? 0.55 : 0.30)];
      S.cut(S.cone(head, at, to, nh * (big ? 0.24 : 0.20), nh * 0.09), 0.006);
      S.stain(S.cone(head, at, to, nh * (big ? 0.30 : 0.26), nh * 0.12), new Color('#080505'), 0.004);
    }
    // Philtrum and mouth: a real groove, so the lips catch shadow.
    if (!hoofed) S.cut(S.cone(head, [0, noseTop - nh * 0.8, noseZ], [0, tipY - tipD * 0.75, z1 - h * 0.02], h * 0.014, h * 0.014), 0.006);
    const lip = new Color(hoofed ? '#2a1c19' : '#170f0e');
    for (const side of [-1, 1]) {
      const pts = [1.02, 0.78, 0.52, 0.28, 0.08].map(t => {
        const up = interp(A.muzzle, t), low = interp(A.jaw, t);
        const y = h * ((up[1] - up[3] * mz * 0.92 + low[1] + low[3] * mz * 0.6) / 2) + (t < 0.2 ? -h * 0.03 : 0);
        const z = zAt(t);
        let x = tipW * 0.1;
        while (S.field(side * x, hy + y, hz + z) < 0 && x < h) x += h * 0.015;
        return [side * Math.max(h * 0.02, x - h * 0.012), y, z];
      });
      for (let i = 0; i < pts.length - 1; i++) {
        S.cut(S.cone(head, pts[i], pts[i + 1], h * 0.016, h * 0.016), 0.010);
        S.stain(S.cone(head, pts[i], pts[i + 1], h * 0.022, h * 0.022), lip, 0.010, 0.95);
      }
    }

    // Eyes: find the skull surface, then seat the eyeball in a socket there.
    const E = A.eye, eyes = [];
    for (const side of [-1, 1]) {
      const yaw = side * E.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw), r = h * E.r * p.eyeSize;
      const start = [side * h * E.x * 0.45 * hw, h * E.y, h * (E.z - 0.30)];
      let d = 0;
      while (d < h * 2 && S.field(start[0] + fx * d, hy + start[1], hz + start[2] + fz * d) < 0) d += h * 0.012;
      const at = [start[0] + fx * (d - r * 0.52), start[1], start[2] + fz * (d - r * 0.52)];
      const front = q => [at[0] + fx * r * q, at[1], at[2] + fz * r * q];
      S.cut(S.ball(head, front(0.9), [r * 1.04, r * 0.74, r * 1.04]), 0.012);
      S.stain(S.ball(head, front(0.7), [r * 1.30, r * 0.90, r * 1.30]), new Color(hoofed ? '#2a1d18' : '#221813'), 0.014, 0.75);
      eyes.push({ at, r, yaw });
    }

    // Legs.
    const footY = -leg * 0.44 + paw * 0.45;
    for (const L of limbs) {
      const { axis, knee, front, side, bend, shoulderLift } = L;
      const thick = (hoofed ? width * 0.41 : width * 0.43) * p.legWidth;
      const low = hoofed ? thick * 0.30 : thick * (A.foot === 'bear' ? 0.62 : 0.40);
      const sock = 'leg';
      if (front) {
        const elbow = [0, -leg * 0.13 - shoulderLift, -leg * 0.05];
        const shoulder = [-side * width * 0.08, torsoY - leg + T * 0.26 - shoulderLift, l * 0.06];
        cone(axis, shoulder, [0, -leg * 0.02 - shoulderLift, leg * 0.05], thick * 1.05, thick * 0.86, 'coat', 0.070);
        cone(axis, [0, -leg * 0.02 - shoulderLift, leg * 0.05], elbow, thick * 0.86, thick * 0.66, 'coat', 0.040);
        ball(axis, [0, elbow[1] - leg * 0.01, elbow[2] - thick * 0.22], [thick * 0.42, thick * 0.55, thick * 0.50], 'coat', 0.022);
        cone(axis, elbow, knee.position.toArray(), thick * (hoofed ? 0.72 : 0.70), low * 1.05, 'coat', 0.026);
        ball(axis, [0, elbow[1] - leg * 0.10, -leg * 0.015], [thick * 0.56, thick * 0.92, thick * 0.60], 'coat', 0.030);
        ball(knee, [0, 0, thick * 0.04], [low * 1.20, low * 1.45, low * 1.20], sock, 0.014);
      } else {
        const stifle = [0, -leg * 0.20, leg * 0.11], hock = knee.position.toArray();
        ball(axis, [-side * width * 0.05, torsoY - leg - T * 0.16, l * 0.02], [thick * 1.20, Th * 0.82, l * 0.24], 'coat', 0.070);
        cone(axis, [0, torsoY - leg - T * 0.30, l * 0.02], stifle, thick * 1.28, thick * 0.70, 'coat', 0.045);
        cone(axis, stifle, hock, thick * 0.70, low * 0.98, 'coat', 0.026);
        cone(axis, [0, -leg * 0.08, -l * 0.14], [0, hock[1] + leg * 0.03, hock[2] - low * 1.05], thick * 0.34, low * 0.34, 'coat', 0.030);
        ball(knee, [0, leg * 0.015, -low * 0.75], [low * 0.62, low * 1.05, low * 0.85], sock, 0.014);
        ball(knee, [0, -leg * 0.005, 0], [low * 1.02, low * 1.20, low * 1.08], sock, 0.016);
      }
      if (hoofed) {
        const fetlock = [0, footY + paw * 0.95, -bend - paw * 0.10];
        cone(knee, [0, 0, 0], fetlock, low * 1.02, low * 0.92, sock, 0.012);
        cone(knee, [0, -leg * 0.04, -low * 0.72], [0, fetlock[1], fetlock[2] - low * 0.70], low * 0.32, low * 0.32, sock, 0.014);
        ball(knee, fetlock, [low * 1.22, low * 1.25, low * 1.28], sock, 0.012);
        cone(knee, fetlock, [0, footY + paw * 0.16, -bend + paw * 0.16], low * 0.92, low * 1.05, sock, 0.012);
      } else if (A.foot === 'hare' && !front) {
        cone(knee, [0, 0, 0], [0, footY + paw * 0.1, -bend - paw * 0.3], low, low * 0.9, sock, 0.02);
        cone(knee, [0, footY, -bend - paw * 0.3], [0, footY - paw * 0.18, -bend + paw * 1.9], paw * 0.56, paw * 0.40, sock, 0.02);
        for (const toe of [-0.36, 0, 0.36]) ball(knee, [paw * toe, footY - paw * 0.24, -bend + paw * 2.1], [paw * 0.20, paw * 0.22, paw * 0.38], sock, 0.008);
      } else {
        const broad = A.foot === 'bear' ? 1.14 : 0.92;
        const toeZ = -bend + paw * (A.foot === 'bear' ? 0.86 : 0.70);
        cone(knee, [0, 0, 0], [0, footY + paw * 0.30, -bend - paw * 0.10], low * 1.0, low * 0.92, sock, 0.016);
        cone(knee, [0, footY + paw * 0.30, -bend - paw * 0.10], [0, footY - paw * 0.02, -bend + paw * 0.34], low * 0.95, paw * 0.55 * broad, sock, 0.018);
        ball(knee, [0, footY - paw * 0.14, -bend + paw * 0.30], [paw * 0.74 * broad, paw * 0.38, paw * 0.66], sock, 0.016);
        const toes = A.foot === 'bear' ? [-0.72, -0.36, 0, 0.36, 0.72] : [-0.54, -0.19, 0.19, 0.54];
        const gap = A.foot === 'bear' ? 0.34 : 0.33;
        for (const toe of toes) {
          const z = toeZ - paw * toe * toe * 0.55;
          ball(knee, [paw * toe * broad, footY - paw * 0.22, z], [paw * gap * 0.56 * broad, paw * 0.27, paw * 0.40], sock, 0.006);
          if (p.surfaceDetail) S.stain(S.ball(knee, [paw * toe * broad, footY - paw * 0.46, z - paw * 0.02], [paw * 0.15, paw * 0.10, paw * 0.26]), new Color('#2a1f1f'), 0.006);
        }
        for (let i = 0; i < toes.length - 1; i++) {
          const t = (toes[i] + toes[i + 1]) / 2, z = toeZ - paw * t * t * 0.55;
          S.cut(S.cone(knee, [paw * t * broad, footY + paw * 0.02, z + paw * 0.55], [paw * t * broad, footY - paw * 0.02, z - paw * 0.05], paw * 0.045, paw * 0.02), 0.005);
        }
        if (p.surfaceDetail) S.stain(S.ball(knee, [0, footY - paw * 0.50, -bend + paw * 0.18], [paw * 0.46, paw * 0.14, paw * 0.42]), new Color('#2a1f1f'), 0.008);
      }
    }

    // Tail.
    const t = s.tail * p.tail * (s.tail < 0.2 || hoofed ? 1 : 1.15);
    const overlap = natural ? l * 0.12 : 0;
    const curve = s.mane ? -0.55 : s.feline ? 0.20 : s.bush ? -0.62 : 0.05;
    const tailEnd = [0, t * curve, -t * 0.98];
    if (s.tail < 0.2) cone(tail, [0, -t * 0.1, overlap], [0, t * 0.25, -t * 0.9], h * 0.24 * p.tailWidth, h * 0.14 * p.tailWidth, 'stub', 0.04);
    else {
      const r = h * (s.bush ? 0.30 : s.feline ? (p.species === 'cougar' ? 0.23 : 0.17) : s.mane ? 0.17 : 0.20) * p.tailWidth;
      const a = [0, t * curve * 0.20, -t * 0.35], b = [0, t * curve * 0.62, -t * 0.70];
      cone(tail, [0, 0, Math.max(l * 0.07, overlap)], a, r * 0.95, r * (s.bush ? 1.25 : 0.82), 'tail', 0.045);
      cone(tail, a, b, r * (s.bush ? 1.25 : 0.82), r * (s.bush ? 1.10 : 0.64), 'tail', 0.03);
      cone(tail, b, tailEnd, r * (s.bush ? 1.10 : 0.64), r * (s.bush ? 0.24 : 0.34), 'tail', 0.03);
    }

    // Paint.
    const headAt = new Vector3().setFromMatrixPosition(head.matrixWorld);
    const tailAt = new Vector3().setFromMatrixPosition(tail.matrixWorld);
    const paint = painter(p, s, A, { torsoY, T, l, width, leg, h, headAt, tailAt, t, tipY, z0, z1, footTop: footY + leg * 0.44 });
    const extent = Math.max(leg + T * 2 + h * 2, l * 2 + neckLen + h * 2 + snout + t * 0.7);
    const cell = clamp(extent / (quality.draft ? 85 : 205), 0.009, quality.draft ? 0.045 : 0.018);
    const { geometry, sample } = S.mesh(cell, bones, paint, hoofed ? 0.0015 : 0.0022);
    const mesh = skin(root, m.coat, geometry, bones);

    for (const eye of eyes) {
      eyeball(head, m, eye.at, eye.r, eye.yaw, p.eyes, s.spikes ? p.eyes : E.pupil === 'bar' ? '#241610' : '#3a2416', E.pupil === 'slit', E.pupil === 'bar');
      lids(head, m, eye.at, eye.r, eye.yaw, '#' + new Color(p.primary).multiplyScalar(0.34).getHexString());
    }

    // Ears.
    const coatOn = p.furStyle !== 'None' && !quality.draft;
    const primary = new Color(p.primary), accent = new Color(p.accent);
    const earScale = { len: h * p.ears, wid: h * (0.4 + 0.6 * p.ears), size: clamp(h / 0.27, 0.8, 1.5) };
    for (const side of [-1, 1]) {
      const E2 = { ...A.ear };
      if (p.species === 'fox' || p.species === 'shepherd' || p.species === 'lynx') E2.tipDark = new Color('#1d1513');
      const x = side * h * E2.x * hw, z = h * E2.z;
      let y = h * sky;
      while (S.field(x, hy + y, hz + z) < 0 && y < h * 2) y += h * 0.015;
      const at = new Vector3(x, y - h * 0.13, z);
      const outer = p.species === 'terrier' && p.marking !== 'Solid' ? accent.clone() : E2.shape === 'drop' || E2.shape === 'fold' ? primary.clone().multiplyScalar(0.72) : primary.clone();
      const back = p.species === 'fox' && p.marking === 'Natural' ? new Color('#241714') : primary.clone().multiplyScalar(0.72);
      const inner = new Color(E2.inner).lerp(accent, 0.18);
      if (E2.shape === 'drop' || E2.shape === 'fold') {
        flap(kit, head, m, E2, side, earScale, h, hy, hz, S, outer, coatOn ? p.furDensity : 0, 401 + side);
      } else ear(kit, head, m, E2, at, side, earScale, outer, inner, back, coatOn && !hoofed ? p.furDensity : coatOn ? p.furDensity * 0.4 : 0,
        { sample, cell }, 401 + side);
      if (s.tufts) for (let i = -2; i <= 2; i++) {
        const top = [x + side * h * (0.20 + i * 0.012), y + earScale.len * E2.len * 0.78, z - h * 0.16];
        taper(head, m.horn, [top, [top[0] + side * h * (0.07 + i * 0.03), top[1] + h * 0.34, top[2] - h * (0.04 + i * 0.01)]], h * 0.012, 0.001, '#1c1514', '#1c1514');
      }
    }

    // Claws and hooves.
    for (const L of limbs) {
      const hare = A.foot === 'hare' && !L.front;
      if (hoofed) {
        const split = A.foot === 'cloven';
        for (const half of split ? [-1, 1] : [0]) hoof(part, L.knee, m.horn, half,
          [half * paw * 0.30, footY - paw * 0.66, -L.bend + paw * 0.14], paw * (split ? 0.34 : 0.66), paw * (split ? 0.70 : 0.84), paw * (split ? 0.68 : 0.74));
        if (split) for (const q of [-1, 1]) taper(L.knee, m.horn, [[q * paw * 0.30, footY + paw * 0.55, -L.bend - paw * 0.55], [q * paw * 0.34, footY + paw * 0.28, -L.bend - paw * 0.62]], paw * 0.15, paw * 0.03, '#2a211d', '#4a3a30');
      } else if (p.clawDetail) {
        const bear = A.foot === 'bear';
        const toes = hare ? [-0.36, 0, 0.36] : bear ? [-0.72, -0.36, 0, 0.36, 0.72] : [-0.54, -0.19, 0.19, 0.54];
        for (const toe of toes) {
          const broad = bear ? 1.14 : hare ? 1 : 0.92;
          const z = hare ? -L.bend + paw * 2.40 : -L.bend + paw * (bear ? 1.19 : 1.03) - paw * toe * toe * 0.55;
          const len = paw * (bear ? 0.62 : s.feline ? 0.16 : 0.28);
          taper(L.knee, m.horn, [[paw * toe * broad, footY - paw * 0.16, z - paw * 0.06], [paw * toe * broad, footY - paw * 0.20, z + len * 0.6], [paw * toe * broad, footY - paw * 0.46, z + len]],
            paw * (bear ? 0.085 : 0.060), 0.001, '#2c211c', bear ? '#b7a48a' : '#8d7c6a');
        }
      }
    }

    // Teeth, horns, antlers, whiskers and spines.
    for (const side of [-1, 1]) {
      const a = p.features;
      if (s.tusks && p.featuresVisible) taper(head, m.horn, [[side * h * 0.16, tipY - h * 0.20, zAt(0.55)], [side * h * 0.34, tipY - h * 0.30, zAt(0.74)],
        [side * h * 0.38, s.label === 'Dire wolf' ? tipY - h * 0.55 * a : tipY + h * 0.14 * a, zAt(0.82)]], h * 0.065, 0.004, '#a48d68', '#f1e8d2');
      if (s.goatHorns && p.featuresVisible) taper(head, m.horn, [[side * h * 0.24, h * 0.56, -h * 0.05], [side * h * 0.46, h * (0.72 + a * 0.62), -h * 0.52],
        [side * h * 0.80, h * (0.65 + a * 0.80), -h * (0.75 + a * 0.55)], [side * h * 0.94, h * (0.42 + a * 0.60), -h * (0.80 + a * 0.90)]],
        h * 0.17, h * 0.022, '#4b3d30', '#bda98a', 0.09);
      if (s.antlers && p.featuresVisible) {
        const A2 = a * (s.antlerScale || 1);
        const base = [side * h * 0.25, h * 0.58, -h * 0.12];
        const mid = [side * (h * 0.25 + A2 * 0.20), h * 0.62 + A2 * 0.27, -h * 0.20 - A2 * 0.14];
        const top = [side * (h * 0.25 + A2 * 0.34), h * 0.62 + A2 * 0.58, -h * 0.20 - A2 * 0.08];
        taper(head, m.horn, [base, mid, top], 0.034, 0.004, '#4f3826', '#ddcfb0', 0.07);
        const tine = (at, dx, dy, dz, r) => taper(head, m.horn, [at, [at[0] + side * dx * 0.5, at[1] + dy * 0.35, at[2] + dz * 0.7], [at[0] + side * dx, at[1] + dy, at[2] + dz]],
          r, 0.003, '#65492f', '#e2d6ba');
        tine([side * h * 0.34, h * 0.70, -h * 0.13], A2 * 0.04, A2 * 0.13, A2 * 0.17, 0.020);
        tine(mid, A2 * 0.01, A2 * 0.22, A2 * 0.10, 0.020);
        tine([(mid[0] + top[0]) / 2, (mid[1] + top[1]) / 2, (mid[2] + top[2]) / 2], -A2 * 0.03, A2 * 0.20, A2 * 0.06, 0.016);
      }
      if (s.spikes && p.featuresVisible) taper(head, m.horn, [[side * h * 0.36, h * 0.54, -h * 0.30],
        [side * h * 0.56, h * 0.62 + 0.14 * a, -h * 0.72], [side * h * 0.62, h * 0.62 + 0.20 * a, -h * 1.10]], h * 0.13, 0.004, '#2a1c1c', p.accent, 0.05);
      if (p.facialDetail && A.whiskers) for (let i = 0; i < 9; i++) {
        const row = i % 3, y = tipY - h * (0.03 + row * 0.05), z = z1 - h * (0.10 + Math.floor(i / 3) * 0.09);
        let x = 0;
        while (S.field(side * x, hy + y, hz + z) < 0 && x < h) x += h * 0.01;
        const reach = A.whiskers * h * (0.55 + (i % 4) * 0.09);
        taper(head, m.horn, [[side * (x - h * 0.01), y, z], [side * (x + reach * 0.55), y + h * 0.02 * (1 - row), z - reach * 0.16],
          [side * (x + reach * 0.9), y - h * 0.05 * row - reach * 0.08, z - reach * 0.55]], h * 0.0038, 0.0004, '#b9b0a4', '#efe9df');
      }
    }
    if ((s.spikes || s.ridge) && p.featuresVisible && !s.ridge) for (let i = 0; i < 6; i++) {
      const z = l * (0.55 - i * 0.24), size = (0.17 - i * 0.012) * p.features;
      let y = torsoY;
      while (y < torsoY + T * 3 && sample(0, y, z) < 0) y += 0.01;
      taper(body, m.horn, [[0, y - 0.03, z], [0, y + size * 0.65, z - size * 0.28], [0, y + size, z - size * 0.85]],
        size * 0.27, 0.003, '#241c22', p.accent, 0.04);
    }

    if (coatOn) coat(root, m, p, s, A, geometry, bones, { head, tail, body, headAt, h, l, T, torsoY, paw, noseAt, eyes, z0, z1, tipY, tailAt, t, tailEnd, sample });

    if (p.accessory === 'Collar') {
      const at = [0, hy - h * 0.55, hz - h * 0.46];
      const pts = strap(body, m.gear, sample, at, [0, hy - torsoY, hz - l * 0.4], h * 1.2, h * 0.08, '#4a2d1d');
      const lowest = pts.reduce((a, b) => b.y < a.y ? b : a);
      part(body, new THREE.TorusGeometry(h * 0.11, h * 0.026, 8, 20), m.metal, '#d2a85a', [lowest.x, lowest.y - h * 0.12, lowest.z + h * 0.03]);
    }
    return { head, tail, limbs, hop: s.motion === 'hop' };
  }

  function hoof(part, parent, material, half, position, radius, depth, height) {
    const g = new THREE.CylinderGeometry(radius * 0.80, radius, height, 24, 6);
    const q = g.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const up = q.getY(i) / height + 0.5, z = q.getZ(i);
      // The front wall slopes back; the heel is upright.
      q.setZ(i, z * depth / radius - (z > 0 ? up * radius * 0.45 : 0) + up * radius * 0.05);
      if (half) q.setX(i, q.getX(i) * (q.getX(i) * half < 0 ? 0.72 : 1));
    }
    g.computeVertexNormals();
    part(parent, g, material, (c, v) => c.set('#2b221d').multiplyScalar(0.8 + CreatureSculpt.noise(v.x * 120, v.y * 25, v.z * 120) * 0.45 + (v.y > height * 0.38 ? 0.35 : 0)), position);
  }

  // Coat colour from anatomical landmarks.
  function painter(p, s, A, g) {
    const { noise } = CreatureSculpt;
    const base = new Color(p.primary), accent = new Color(p.accent);
    const id = p.species;
    const black = new Color('#171110'), white = new Color('#e9e2d6');
    const dark = base.clone().multiplyScalar(0.48), back = base.clone().multiplyScalar(0.62);
    const pale = base.clone().lerp(accent, 0.85);
    const style = p.marking === 'Natural' ? 'Natural' : p.marking;
    const dogs = ['wolf', 'direwolf', 'hellhound', 'shepherd', 'fox'];
    const { h, headAt, torsoY, T, l } = g;
    const oval = (x, y, z, cx, cy, cz, rx, ry, rz) => Math.hypot((x - cx) / rx, (y - cy) / ry, (z - cz) / rz);
    const colour = (c, kind, v, n, onHead) => {
      c.copy(base);
      if (style === 'Solid') return;
      const wob = noise(v.x * 9, v.y * 9, v.z * 9) - 0.5, fine = noise(v.x * 34, v.y * 34, v.z * 34) - 0.5;
      // Head-local coordinates in head units.
      const x = Math.abs(v.x) / h, y = (v.y - headAt.y) / h, z = (v.z - headAt.z) / h;
      const along = (v.z - headAt.z - g.z0) / (g.z1 - g.z0);
      const belly = ease(-n.y + wob * 0.7, 0.05, 0.80);
      const under = 1 - ease(v.y + wob * 0.05, torsoY - T * 0.75, torsoY - T * 0.05);
      const top = ease(n.y + wob * 0.9, 0.30, 0.95) * ease(v.y, torsoY + T * 0.1, torsoY + T * 0.9);
      const chest = ease(n.z + wob * 0.5, 0.25, 0.85) * (1 - ease(v.y, torsoY + T * 0.35, torsoY + T * 0.9)) * ease(v.z, l * 0.45, l * 0.75);
      const legs = kind === 'leg';
      const low = 1 - ease(v.y + wob * 0.08, g.leg * 0.30, g.leg * 0.58);
      c.lerp(back, top * 0.75);
      c.lerp(pale, Math.max(belly * 0.80, under * 0.25, chest * 0.55));
      if (dogs.includes(id)) {
        // Pale muzzle sides, lower jaw, throat and brow dots.
        if (onHead) {
          const lower = (1 - ease(y + wob * 0.12, -0.30, -0.06)) * ease(z, -0.05, 0.35);
          c.lerp(id === 'fox' ? white : pale, lower * (id === 'shepherd' ? 0.25 : 0.95));
          if (id !== 'fox') c.lerp(pale, (1 - ease(oval(x, y, z, 0.24, 0.40, A.eye.z - 0.02, 0.17, 0.11, 0.24), 0.6, 1.15)) * 0.75);
          c.lerp(back, ease(y, -0.02, 0.18) * (1 - ease(x, 0.10, 0.34)) * ease(z, A.start, A.start + 0.2) * 0.8);
        }
        if (id === 'wolf' || id === 'direwolf') {
          // Agouti grizzle: salt and pepper over the saddle and tail.
          const salt = noise(v.x * 26, v.y * 70, v.z * 14) - 0.5;
          c.multiplyScalar(1 + salt * (0.35 + top * 0.55));
          c.lerp(new Color('#8d735a'), Math.max(0, noise(v.x * 5 + 4, v.y * 5, v.z * 5) - 0.45) * 0.55 * (1 - top));
          if (legs) c.lerp(pale, low * 0.55);
          if (kind === 'tail') c.lerp(black, ease((g.tailAt.z - v.z) / g.t, 0.74, 0.90));
        }
        if (id === 'shepherd') {
          const saddle = ease(v.y + wob * 0.20 + v.z * 0.06, torsoY - T * 0.15, torsoY + T * 0.40) * (1 - ease(v.z, l * 0.42, l * 0.72));
          c.copy(base).lerp(pale, under * 0.25).lerp(black, saddle * 0.92);
          if (kind === 'tail') c.lerp(black, 0.45 + ease(n.y, 0, 0.8) * 0.45);
          if (onHead) {
            const mask = ease(z, A.eye.z - 0.05, A.eye.z + 0.20) * (1 - ease(y + wob * 0.1, 0.02, 0.20));
            c.lerp(black, mask * 0.95);
            c.lerp(black, (1 - ease(oval(x, y, z, 0.34, 0.16, A.eye.z - 0.06, 0.28, 0.20, 0.32), 0.7, 1.2)) * 0.7);
            c.lerp(black, ease(y, 0.30, 0.60) * (1 - ease(x, 0.05, 0.30)) * 0.55);
          }
        }
        if (id === 'fox') {
          c.lerp(white, Math.max(chest * 0.95, belly * 0.6));
          if (legs) c.lerp(new Color('#1f1412'), 1 - ease(v.y + wob * 0.1, g.leg * 0.34, g.leg * 0.62));
          if (kind === 'tail') c.lerp(white, ease((g.tailAt.z - v.z) / g.t + wob * 0.2, 0.68, 0.76));
          if (onHead) c.lerp(black, (1 - ease(oval(x, y, z, 0.30, -0.10, A.eye.z + 0.22, 0.07, 0.07, 0.20), 0.6, 1.3)) * 0.35);
        }
        if (id === 'hellhound') c.lerp(accent, Math.max(0, noise(v.x * 12, v.y * 12, v.z * 12) - 0.58) * 3 * (1 - top));
      }
      if (['dog', 'mastiff', 'terrier', 'dachshund'].includes(id)) {
        if (legs) c.lerp(pale, low * 0.4);
        if (id === 'mastiff' && onHead) c.lerp(black, ease(z + wob * 0.2, A.eye.z - 0.12, A.eye.z + 0.20) * (1 - ease(y, 0.05, 0.30)) * 0.92);
        if (id === 'dachshund') {
          if (onHead) c.lerp(pale, (1 - ease(y, -0.30, -0.10)) * ease(z, 0, 0.4) * 0.7);
        }
        if (id === 'terrier') {
          c.copy(white).lerp(base, 0.06);
          const tan = accent;
          if (onHead) c.lerp(tan, ease(x + wob * 0.25, 0.10, 0.20) * ease(y + wob * 0.2, -0.30, -0.12));
          else c.lerp(tan, ease(noise(v.x * 3.4 + 9, v.y * 3.4, v.z * 3.4) + wob * 0.12, 0.54, 0.58));
        }
      }
      if (id === 'cat') {
        const stripe = ease(Math.sin((v.z * 34 + wob * 5) + Math.abs(v.x) * 6), 0.35, 0.85) * (1 - belly);
        if (onHead) c.lerp(dark, ease(Math.sin(v.x / h * 16), 0.45, 0.9) * ease(y, 0.22, 0.42) * 0.8);
        else if (legs || kind === 'tail') c.lerp(dark, ease(Math.sin((kind === 'tail' ? v.z : v.y) * 62 + wob * 4), 0.4, 0.85) * 0.75);
        else c.lerp(dark, stripe * 0.65);
        if (onHead) c.lerp(white, (1 - ease(y + wob * 0.1, -0.30, -0.16)) * ease(z, 0.15, 0.45) * 0.85);
      }
      if (id === 'cougar' || id === 'lynx') {
        if (onHead) {
          c.lerp(white, (1 - ease(y + wob * 0.1, -0.34, -0.18)) * ease(z, 0.2, 0.5) * 0.9);
          c.lerp(white, (1 - ease(oval(x, y, z, A.eye.x, A.eye.y - 0.20, A.eye.z, 0.18, 0.06, 0.24), 0.6, 1.2)) * 0.8);
          c.lerp(black, (1 - ease(oval(x, y, z, 0.26, -0.24, A.start + 0.30, 0.10, 0.09, 0.20), 0.6, 1.2)) * 0.75);
        }
        if (id === 'cougar' && kind === 'tail') c.lerp(black, ease((g.tailAt.z - v.z) / g.t, 0.80, 0.92));
        if (id === 'lynx') {
          const spot = ease(noise(v.x * 30, v.y * 30, v.z * 30), 0.66, 0.76);
          c.lerp(dark, spot * (onHead ? 0.25 : 0.8) * (1 - top * 0.3));
          if (kind === 'stub') c.lerp(black, ease((g.tailAt.z - v.z) / g.t, 0.45, 0.65));
        }
      }
      if (id === 'horse') {
        c.copy(base).multiplyScalar(1 + wob * 0.16).lerp(back, top * 0.4).lerp(pale, under * 0.10 + belly * 0.12);
        if (legs) c.lerp(new Color('#1e1613'), 1 - ease(v.y + wob * 0.05, g.leg * 0.34, g.leg * 0.60));
        if (kind === 'tail') c.lerp(accent, 0.9);
        if (onHead) {
          c.lerp(white, (1 - ease(Math.abs(v.x) / h + wob * 0.05, 0.06, 0.13)) * ease(n.z + n.y, 0.55, 1.0) * ease(y, -0.62, -0.45) * (1 - ease(y, 0.30, 0.50)) * ease(z, 0.20, 0.40));
          c.lerp(new Color('#2a1d19'), ease(along, 0.62, 0.92));
        }
      }
      if (id === 'deer' || id === 'elk') {
        if (onHead) {
          c.lerp(white, (1 - ease(Math.abs(along - 0.84) + wob * 0.05, 0.09, 0.17)) * (id === 'deer' ? 0.95 : 0.35));
          c.lerp(white, (1 - ease(oval(x, y, z, A.eye.x, A.eye.y, A.eye.z, 0.28, 0.25, 0.28), 0.75, 1.15)) * 0.65);
          c.lerp(white, (1 - ease(y + wob * 0.1, -0.52, -0.36)) * ease(z, -0.1, 0.2) * 0.85);
          c.lerp(dark, ease(y, -0.10, 0.10) * (1 - ease(x, 0.08, 0.28)) * ease(along, 0.1, 0.4) * 0.75);
        }
        if (id === 'elk') {
          if (kind === 'neck' || onHead) c.lerp(dark, kind === 'neck' ? 0.72 : 0.45);
          if (legs) c.lerp(dark, low * 0.85);
        } else if (kind === 'neck') c.lerp(white, chest * 0.3 + ease(n.y * -1 + wob, 0.4, 0.9) * ease(v.y, torsoY + T, headAt.y - h * 0.5));
        const rump = 1 - ease(oval(v.x, v.y, v.z, 0, torsoY + T * 0.20, -l * 0.95, g.width * 0.75, T * 0.75, l * 0.26), 0.7, 1.15);
        c.lerp(id === 'elk' ? new Color('#d8bf92') : white, rump);
        if (kind === 'stub') c.lerp(white, ease(-n.y - n.z, -0.2, 0.8));
      }
      if (id === 'goat') {
        c.multiplyScalar(1 + wob * 0.2);
        if (legs) c.lerp(accent, low * 0.8);
        if (onHead) c.lerp(accent, ease(Math.abs(v.x) / h + wob * 0.15, 0.12, 0.26) * ease(y, -0.30, -0.10) * ease(z, 0.1, 0.5) * 0.7);
      }
      if (id === 'bear' || id === 'frostbear') {
        c.copy(base).multiplyScalar(1 + wob * 0.22 + fine * 0.12).lerp(back, top * 0.2);
        c.lerp(dark, low * 0.5);
        if (onHead) c.lerp(accent, ease(along + wob * 0.2, 0.05, 0.45) * 0.85);
        if (id === 'frostbear') c.lerp(accent, Math.max(0, top - 0.35) * 0.7);
      }
      if (id === 'boar') {
        c.copy(base).multiplyScalar(1 + (noise(v.x * 40, v.y * 90, v.z * 22) - 0.5) * 0.8);
        c.lerp(dark, Math.max(legs ? low * 0.8 : 0, top * 0.6));
        if (onHead) c.lerp(accent, (1 - ease(y + wob * 0.2, -0.45, -0.20)) * (1 - ease(along, 0.4, 0.8)) * 0.6);
      }
      if (id === 'rabbit') {
        c.copy(base).multiplyScalar(1 + wob * 0.25 + fine * 0.2);
        c.lerp(white, Math.max(belly * 0.95, chest * 0.5));
        if (kind === 'stub') c.lerp(white, 0.95);
        if (onHead) {
          c.lerp(white, (1 - ease(oval(x, y, z, A.eye.x, A.eye.y, A.eye.z, 0.28, 0.25, 0.30), 0.75, 1.15)) * 0.7);
          c.lerp(white, (1 - ease(y + wob * 0.1, -0.36, -0.20)) * ease(z, 0, 0.3) * 0.9);
        }
      }
      // Optional markings chosen by the user replace the natural pattern.
      if (style === 'Saddle') c.copy(base).lerp(pale, belly * 0.8).lerp(accent.clone().multiplyScalar(0.55),
        ease(v.y + wob * 0.16, torsoY, torsoY + T * 0.45) * (1 - ease(v.z, l * 0.55, l * 0.85)));
      if (style === 'Patches') c.copy(base).lerp(accent, ease(noise(v.x * 4.2 + 3, v.y * 4.2, v.z * 4.2), 0.50, 0.56));
      if (style === 'Spots') c.copy(base).lerp(pale, belly * 0.8).lerp(accent.clone().multiplyScalar(0.5), ease(noise(v.x * 17, v.y * 17, v.z * 17), 0.63, 0.71) * (1 - belly));
    };
    const other = new Color();
    return (c, kind, v, n) => {
      const wob = (noise(v.x * 11, v.y * 11, v.z * 11) - 0.5) * 0.35;
      const w = ease((v.z - headAt.z) / h + wob, -0.95, -0.40) * ease((v.y - headAt.y) / h + wob, -1.20, -0.65);
      colour(c, kind, v, n, w >= 0.5);
      if (w > 0 && w < 1) {
        colour(other, kind, v, n, w < 0.5);
        c.lerp(other, w < 0.5 ? w : 1 - w);
      }
    };
  }

  // Fur follows the body: back from the nose, down the legs, along the tail.
  function coat(root, m, p, s, A, surface, bones, g) {
    const hoofed = Boolean(s.hooves);
    const pos = surface.attributes.position, nrm = surface.attributes.normal, col = surface.attributes.color;
    const ji = surface.attributes.skinIndex, jw = surface.attributes.skinWeight, index = surface.index;
    const areas = [];
    const a = new Vector3(), b = new Vector3(), c = new Vector3();
    let sum = 0;
    const headBone = bones.indexOf(g.head), tailBone = bones.indexOf(g.tail);
    const faceZ = g.headAt.z - g.h * 0.2;
    for (let i = 0; i < index.count; i += 3) {
      a.fromBufferAttribute(pos, index.getX(i));
      b.fromBufferAttribute(pos, index.getX(i + 1)).sub(a);
      c.fromBufferAttribute(pos, index.getX(i + 2)).sub(a);
      // Faces carry short hair, so they need more strands per area.
      const dense = a.z > faceZ && a.y > g.headAt.y - g.h * 0.8 ? 3.4 : 1;
      sum += b.cross(c).length() * 0.5 * dense;
      areas.push(sum);
    }
    const set = strands(), rnd = random(97);
    const style = p.furStyle, maneOnly = style === 'Mane & tail';
    const styleLength = style === 'Short coat' ? 0.55 : style === 'Shaggy coat' ? 1.7 : 1;
    const speciesLength = { cat: 0.85, cougar: 0.6, lynx: 1.15, dog: 0.85, dachshund: 0.7, mastiff: 0.6, terrier: 0.7, fox: 1.25, wolf: 1.3, direwolf: 1.5, hellhound: 0.9,
      shepherd: 1.1, bear: 1.3, frostbear: 1.5, boar: 1.0, rabbit: 0.95, goat: 0.9, deer: 0.5, elk: 0.55, horse: 0.45 }[p.species] || 1;
    const count = Math.round((maneOnly ? 14000 : 34000) * p.furDensity);
    const tip = new Color(p.furTips).convertSRGBToLinear();
    const root0 = new Vector3(), n = new Vector3(), flow = new Vector3(), comb = new Vector3(), tone = new Color(), end = new Color(), q = new Color();
    const nose = new Vector3(g.headAt.x, g.headAt.y + g.noseAt[1], g.headAt.z + g.noseAt[2]);
    const eyes = g.eyes.map(e => new Vector3(...e.at).add(g.headAt));
    const size = clamp(g.h / 0.28, 0.8, 1.45);
    for (let i = 0; i < count; i++) {
      const where = rnd() * sum;
      let lo = 0, hi = areas.length - 1;
      while (lo < hi) { const mid = (lo + hi) >>> 1; if (where < areas[mid]) hi = mid; else lo = mid + 1; }
      const ids = [index.getX(lo * 3), index.getX(lo * 3 + 1), index.getX(lo * 3 + 2)];
      const u = Math.sqrt(rnd()), w = rnd(), bary = [1 - u, u * (1 - w), u * w];
      root0.set(0, 0, 0); n.set(0, 0, 0); tone.setRGB(0, 0, 0);
      ids.forEach((id, j) => {
        root0.addScaledVector(a.fromBufferAttribute(pos, id), bary[j]);
        n.addScaledVector(a.fromBufferAttribute(nrm, id), bary[j]);
        q.fromBufferAttribute(col, id);
        tone.r += q.r * bary[j]; tone.g += q.g * bary[j]; tone.b += q.b * bary[j];
      });
      n.normalize();
      const near = ids[bary[0] >= bary[1] && bary[0] >= bary[2] ? 0 : bary[1] >= bary[2] ? 1 : 2];
      const bone = ji.getX(near);
      const x = root0.x / g.h, y = (root0.y - g.headAt.y) / g.h, z = (root0.z - g.headAt.z) / g.h;
      const face = bone === headBone && z > -0.25;
      const isTail = bone === tailBone;
      const isLeg = !face && !isTail && bone !== bones.indexOf(g.body) && bone !== headBone && root0.y < g.torsoY - g.T * 0.45;
      if (maneOnly && !isTail) continue;
      let length = 0.050, lift = 0.24, width = 0.11;
      if (face) {
        if (root0.distanceTo(nose) < g.h * A.nose.w * 1.5) continue;
        if (eyes.some((e, k) => root0.distanceTo(e) < g.eyes[k].r * 1.55)) continue;
        if (root0.z > g.headAt.z + g.z1 - g.h * 0.12) continue;
        const muzzle = ease(z, A.start - 0.15, A.start + 0.45);
        length = 0.040 - muzzle * 0.028;
        lift = 0.16;
        // Cheek ruff.
        const ruff = ease(Math.abs(x), 0.36, 0.62) * (1 - ease(z, 0.05, 0.40)) * (1 - ease(y, -0.05, 0.25));
        length += ruff * 0.042 * (A.ruffCheek || 0) * p.ruffLength;
        flow.copy(root0).sub(nose).normalize();
      } else if (isTail) {
        length = s.bush ? 0.115 : s.mane ? 0.0 : s.feline ? 0.038 : s.tail < 0.2 ? 0.055 : 0.045;
        lift = 0.30;
        flow.set(0, -0.35, -1).normalize();
      } else if (isLeg) {
        if (root0.y < g.paw * 0.35 && n.y < -0.3) continue;
        length = hoofed ? 0.014 : root0.y < g.paw * 1.4 ? 0.016 : 0.028;
        lift = 0.16;
        flow.set(0, -1, -0.12).normalize();
      } else {
        const mane = bone === headBone || (root0.z > g.l * 0.40 && root0.y > g.torsoY - g.T * 0.25);
        if (bone === headBone && (p.species === 'bear' || p.species === 'frostbear')) length = 0.042;
        else if (mane && s.ruff) length = 0.085 * p.ruffLength;
        else if (mane && (p.species === 'fox' || p.species === 'lynx' || p.species === 'bear' || p.species === 'frostbear')) length = 0.068 * p.ruffLength;
        else if (n.y < -0.55) length = 0.055;
        flow.set(0, -0.52, -1).normalize();
      }
      comb.copy(flow).addScaledVector(n, -flow.dot(n));
      if (comb.lengthSq() < 0.02) comb.set(0, -1, 0).addScaledVector(n, n.y);
      comb.normalize();
      comb.x += (rnd() - 0.5) * 0.28; comb.y += (rnd() - 0.5) * 0.20; comb.z += (rnd() - 0.5) * 0.20;
      comb.normalize();
      length *= speciesLength * styleLength * p.furLength * size * (0.65 + rnd() * 0.7);
      if (length < 0.004) continue;
      if (hoofed && p.species !== 'goat' && p.species !== 'boar') { lift = 0.10; width = 0.14; }
      const shade = 0.82 + rnd() * 0.36;
      tone.multiplyScalar(shade);
      // Guard hairs pick up the tip colour, scaled by how light the coat is underneath.
      end.copy(tone).lerp(tip, p.furTint * (hoofed || face ? 0.12 : 0.40) * rnd()).multiplyScalar(1.10);
      root0.addScaledVector(n, -0.001);
      set.add(root0, n, comb, length, Math.min(0.0055, length * width) * (face ? 0.9 : 1), lift, tone, end,
        [[ji.getX(near), ji.getY(near), ji.getZ(near), ji.getW(near)], [jw.getX(near), jw.getY(near), jw.getZ(near), jw.getW(near)]]);
    }

    // Long hair: mane, forelock, horse tail, goat beard and boar bristles.
    const lock = (bone, at, normal, dir, length, lift, width, colour) => {
      const id = bones.indexOf(bone);
      set.add(at, normal, dir, length, width, lift, colour, colour.clone().multiplyScalar(1.35), [[id, 0, 0, 0], [1, 0, 0, 0]]);
    };
    const hairColour = hex => new Color(hex).convertSRGBToLinear().multiplyScalar(0.75 + rnd() * 0.55);
    const surfaceTop = (x, z, from) => { let y = from; while (g.sample(x, y, z) < 0 && y < from + 2) y += 0.008; return y - 0.012; };
    if (s.mane && style !== 'None') {
      const n2 = new Vector3(), at = new Vector3(), dir = new Vector3();
      const from = new Vector3(0, g.torsoY + g.T * 0.55, g.l * 0.34), to = new Vector3(0, g.headAt.y + g.h * 0.2, g.headAt.z - g.h * 0.30);
      for (let i = 0; i < 2600 * p.furDensity; i++) {
        const t = rnd();
        at.lerpVectors(from, to, t);
        at.y = surfaceTop((rnd() - 0.5) * g.h * 0.14, at.z, at.y);
        at.x = (rnd() - 0.5) * g.h * 0.14;
        n2.set(0.6, 0.55, 0).normalize();
        dir.set(0.55 + rnd() * 0.3, -0.75, -0.35 - rnd() * 0.25).normalize();
        lock(t > 0.82 ? g.head : g.body, at, n2, dir, (0.13 + rnd() * 0.12) * p.furLength * p.ruffLength, 0.10, 0.0045, hairColour(p.accent));
      }
      for (let i = 0; i < 240; i++) {
        at.set((rnd() - 0.5) * g.h * 0.24, 0, g.headAt.z - g.h * 0.05 + rnd() * g.h * 0.2);
        at.y = surfaceTop(at.x, at.z, g.headAt.y + g.h * 0.3);
        dir.set((rnd() - 0.3) * 0.5, -0.35, 1).normalize();
        lock(g.head, at, n2.set(0, 1, 0.2).normalize(), dir, (0.07 + rnd() * 0.08) * p.furLength, 0.06, 0.0035, hairColour(p.accent));
      }
      for (let i = 0; i < 3200 * p.furDensity; i++) {
        const t = rnd() * 0.9, ang = rnd() * Math.PI * 2, r = g.h * 0.12 * p.tailWidth;
        at.set(Math.cos(ang) * r, g.tailAt.y + g.tailEnd[1] * t + Math.sin(ang) * r, g.tailAt.z + g.tailEnd[2] * t);
        dir.set(Math.cos(ang) * 0.12, -0.9 - rnd() * 0.4, -0.55).normalize();
        lock(g.tail, at, n2.set(Math.cos(ang), Math.sin(ang), 0), dir, (0.16 + t * 0.30) * (0.7 + rnd() * 0.5) * p.furLength * (g.t / 0.7), 0.08, 0.0042, hairColour(p.accent));
      }
    }
    if (p.species === 'goat') for (let i = 0; i < 240; i++) {
      const at = new Vector3((rnd() - 0.5) * g.h * 0.20, g.headAt.y + g.tipY - g.h * 0.36, g.headAt.z + g.z0 + (g.z1 - g.z0) * (0.25 + rnd() * 0.3));
      lock(g.head, at, new Vector3(0, 0, 1), new Vector3((rnd() - 0.5) * 0.2, -1, 0.05).normalize(), g.h * (0.35 + rnd() * 0.45), 0.05, 0.0035, hairColour(p.accent));
    }
    if (s.ridge && p.featuresVisible) for (let i = 0; i < 1100; i++) {
      const z = g.headAt.z - g.h * 0.3 - rnd() * (g.headAt.z - g.h * 0.3 + g.l * 0.5);
      const at = new Vector3((rnd() - 0.5) * 0.04, 0, z);
      at.y = surfaceTop(at.x, z, g.torsoY);
      lock(z > g.headAt.z - g.h * 0.8 ? g.head : g.body, at, new Vector3(0, 1, 0), new Vector3((rnd() - 0.5) * 0.4, 0.55, -0.9).normalize(),
        (0.06 + rnd() * 0.07) * p.features * (z > 0 ? 1.2 : 0.7), 0.25, 0.0032, hairColour('#241c19'));
    }
    if (set.empty) return;
    const fur = new SkinnedMesh(set.geometry(), m.fur);
    fur.name = 'Fur_coat';
    fur.frustumCulled = false;
    fur.receiveShadow = true;
    root.add(fur);
    root.updateMatrixWorld(true);
    fur.bind(new THREE.Skeleton(bones), fur.matrixWorld);
  }

  return { build, anatomy };
})();
