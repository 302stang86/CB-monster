// Non-destructive paint layer for upright creatures.
// A stroke is a list of soft round stamps stored in body space. They are blended over the
// base vertex colors, so recoloring the skin or changing the shape never loses the paint.
window.CreaturePaint = (() => {
  const CELL = 0.06;
  const MAX_STAMPS = 40000;
  const states = new WeakMap();
  const cellKey = (i, j, k) => i * 73856093 ^ j * 19349663 ^ k * 83492791;

  // Surfaces the brush can hit, and every mesh that takes the paint (fur strands follow the body).
  const collect = (root, test) => {
    const list = [];
    root.traverse(object => { if (test(object.userData) && object.geometry?.attributes.color) list.push(object); });
    return list;
  };
  const surfaces = root => collect(root, data => data.paintable);
  const targets = root => collect(root, data => data.paintable || data.paintFollow);

  // Keeps an untouched copy of the base colors and a vertex grid for fast lookups.
  function prepare(mesh) {
    const geometry = mesh.geometry, position = geometry.attributes.position, count = position.count;
    const grid = new Map();
    for (let i = 0; i < count; i++) {
      const key = cellKey(Math.floor(position.getX(i) / CELL), Math.floor(position.getY(i) / CELL), Math.floor(position.getZ(i) / CELL));
      const bucket = grid.get(key);
      if (bucket) bucket.push(i); else grid.set(key, [i]);
    }
    const base = geometry.attributes.color.array.slice();
    // Fur keeps its strand-to-strand shading under the paint.
    let shade = null;
    if (mesh.userData.paintFollow) {
      const lum = new Float32Array(count);
      let total = 0;
      for (let i = 0; i < count; i++) { lum[i] = base[i * 3] * 0.3 + base[i * 3 + 1] * 0.59 + base[i * 3 + 2] * 0.11; total += lum[i]; }
      const mean = total / count || 1;
      shade = lum.map(v => Math.min(1.5, Math.max(0.5, v / mean)));
    }
    // Per-vertex surface channels: gloss (+1 slime, -1 mud) and glow, read by the material.
    geometry.setAttribute('gloss', new THREE.Float32BufferAttribute(new Float32Array(count), 1));
    geometry.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(count), 1));
    states.set(mesh, { base, shade, alpha: new Float32Array(count), rgb: new Float32Array(count * 3), gloss: new Float32Array(count), glow: new Float32Array(count), grid });
  }

  const hexToLinear = hex => {
    const out = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const c = parseInt(hex.slice(1 + k * 2, 3 + k * 2), 16) / 255;
      out[k] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }
    return out;
  };

  // Mud is a noisy brown, so it never looks like flat paint.
  const mudDark = hexToLinear('#33230f'), mudLight = hexToLinear('#7d5b34');
  const MODES = { paint: 0, erase: 1, mud: 2, slime: 3, glow: 4 };

  // stamp = [x, y, z, nx, ny, nz, radius, softness, opacity, '#rrggbb', mode]
  function apply(mesh, stamp) {
    const state = states.get(mesh);
    if (!state) return;
    const [x, y, z, nx, ny, nz, r, soft, opacity, hex, mode] = stamp;
    const geometry = mesh.geometry, position = geometry.attributes.position, normal = geometry.attributes.normal, color = geometry.attributes.color.array;
    const { base, shade, alpha, rgb, gloss, glow, grid } = state;
    const c = hexToLinear(hex), inner = r * (1 - soft), r2 = r * r;
    const colorStrength = mode === MODES.slime ? 0.6 : 1;
    const glossTarget = mode === MODES.mud ? -1 : mode === MODES.slime ? 1 : 0, glowTarget = mode === MODES.glow ? 1 : 0;
    const i0 = Math.floor((x - r) / CELL), i1 = Math.floor((x + r) / CELL), j0 = Math.floor((y - r) / CELL), j1 = Math.floor((y + r) / CELL),
      k0 = Math.floor((z - r) / CELL), k1 = Math.floor((z + r) / CELL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) {
      const bucket = grid.get(cellKey(i, j, k));
      if (!bucket) continue;
      for (const v of bucket) {
        const vx = position.getX(v), vy = position.getY(v), vz = position.getZ(v);
        const dx = vx - x, dy = vy - y, dz = vz - z, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > r2) continue;
        const d = Math.sqrt(d2);
        let f = 1;
        if (d > inner) { const t = (d - inner) / Math.max(1e-6, r - inner); f = 1 - t * t * (3 - 2 * t); }
        // Only surfaces that face the brush take paint, so it doesn't leak through thin parts.
        const facing = Math.min(1, Math.max(0, (normal.getX(v) * nx + normal.getY(v) * ny + normal.getZ(v) * nz + 0.15) / 0.5));
        const w = opacity * f * facing;
        if (w <= 0.0005) continue;
        const a = alpha[v], o = v * 3;
        if (mode === MODES.erase) {
          alpha[v] = a * (1 - w);
          for (let q = 0; q < 3; q++) rgb[o + q] *= 1 - w;
          gloss[v] *= 1 - w;
          glow[v] *= 1 - w;
        } else {
          let target = c;
          if (mode === MODES.mud) {
            const n = CreatureSculpt.noise(vx * 38, vy * 38, vz * 38) * 0.6 + CreatureSculpt.noise(vx * 11 + 5, vy * 11, vz * 11) * 0.4;
            const t = Math.min(1, Math.max(0, (n - 0.25) / 0.5));
            target = [0, 1, 2].map(q => mudDark[q] + (mudLight[q] - mudDark[q]) * t);
          }
          const wc = w * colorStrength;
          alpha[v] = a * (1 - wc) + wc;
          for (let q = 0; q < 3; q++) rgb[o + q] = rgb[o + q] * (1 - wc) + target[q] * wc;
          gloss[v] = gloss[v] * (1 - w) + glossTarget * w;
          glow[v] = glow[v] * (1 - w) + glowTarget * w;
        }
        const s = shade ? shade[v] : 1;
        for (let q = 0; q < 3; q++) color[o + q] = base[o + q] * (1 - alpha[v]) + rgb[o + q] * s;
        geometry.attributes.gloss.array[v] = gloss[v];
        geometry.attributes.glow.array[v] = glow[v];
      }
    }
    geometry.attributes.color.needsUpdate = true;
    geometry.attributes.gloss.needsUpdate = true;
    geometry.attributes.glow.needsUpdate = true;
  }

  function clear(mesh) {
    const state = states.get(mesh);
    if (!state) return;
    state.alpha.fill(0);
    state.rgb.fill(0);
    state.gloss.fill(0);
    state.glow.fill(0);
    mesh.geometry.attributes.color.array.set(state.base);
    mesh.geometry.attributes.gloss.array.fill(0);
    mesh.geometry.attributes.glow.array.fill(0);
    for (const name of ['color', 'gloss', 'glow']) mesh.geometry.attributes[name].needsUpdate = true;
  }

  const valid = stamp => Array.isArray(stamp) && stamp.length === 11 && stamp.slice(0, 9).every(Number.isFinite) &&
    /^#[0-9a-f]{6}$/i.test(stamp[9]) && Number.isInteger(stamp[10]) && stamp[10] >= 0 && stamp[10] <= 4;

  // Called by build(): bakes the saved stamps into a freshly sculpted model.
  function attach(root, layer) {
    for (const mesh of targets(root)) {
      prepare(mesh);
      for (const stamp of layer?.stamps || []) apply(mesh, stamp);
    }
  }

  function replay(root, stamps) {
    for (const mesh of targets(root)) {
      clear(mesh);
      for (const stamp of stamps) apply(mesh, stamp);
    }
  }

  function stampAll(root, stamp) {
    for (const mesh of targets(root)) apply(mesh, stamp);
  }

  // Keeps only well-formed data from a loaded file.
  function sanitize(layer) {
    if (!layer || !Array.isArray(layer.stamps)) return null;
    const stamps = layer.stamps.filter(valid).slice(0, MAX_STAMPS);
    let remaining = stamps.length;
    const strokes = (Array.isArray(layer.strokes) ? layer.strokes : []).filter(n => Number.isInteger(n) && n > 0)
      .filter(n => (remaining -= n) >= 0);
    return stamps.length ? { stamps, strokes } : null;
  }

  return { attach, replay, stampAll, surfaces, targets, sanitize, MODES, MAX_STAMPS };
})();
