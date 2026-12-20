// Non-destructive paint layer for upright creatures.
// A stroke is a list of soft round stamps stored in body space. They are blended over the
// base vertex colors, so recoloring the skin or changing the shape never loses the paint.
window.CreaturePaint = (() => {
  const CELL = 0.06;
  const MAX_STAMPS = 40000;
  const states = new WeakMap();
  const cellKey = (i, j, k) => i * 73856093 ^ j * 19349663 ^ k * 83492791;

  const targets = root => {
    const list = [];
    root.traverse(object => { if (object.userData.paintable && object.geometry?.attributes.color) list.push(object); });
    return list;
  };

  // Keeps an untouched copy of the base colors and a vertex grid for fast lookups.
  function prepare(mesh) {
    const geometry = mesh.geometry, position = geometry.attributes.position, count = position.count;
    const grid = new Map();
    for (let i = 0; i < count; i++) {
      const key = cellKey(Math.floor(position.getX(i) / CELL), Math.floor(position.getY(i) / CELL), Math.floor(position.getZ(i) / CELL));
      const bucket = grid.get(key);
      if (bucket) bucket.push(i); else grid.set(key, [i]);
    }
    states.set(mesh, { base: geometry.attributes.color.array.slice(), alpha: new Float32Array(count), rgb: new Float32Array(count * 3), grid });
  }

  const hexToLinear = hex => {
    const out = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const c = parseInt(hex.slice(1 + k * 2, 3 + k * 2), 16) / 255;
      out[k] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }
    return out;
  };

  // stamp = [x, y, z, nx, ny, nz, radius, softness, opacity, '#rrggbb', erase]
  function apply(mesh, stamp) {
    const state = states.get(mesh);
    if (!state) return;
    const [x, y, z, nx, ny, nz, r, soft, opacity, hex, erase] = stamp;
    const position = mesh.geometry.attributes.position, normal = mesh.geometry.attributes.normal, color = mesh.geometry.attributes.color.array;
    const { base, alpha, rgb, grid } = state;
    const c = erase ? null : hexToLinear(hex), inner = r * (1 - soft), r2 = r * r;
    const i0 = Math.floor((x - r) / CELL), i1 = Math.floor((x + r) / CELL), j0 = Math.floor((y - r) / CELL), j1 = Math.floor((y + r) / CELL),
      k0 = Math.floor((z - r) / CELL), k1 = Math.floor((z + r) / CELL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) {
      const bucket = grid.get(cellKey(i, j, k));
      if (!bucket) continue;
      for (const v of bucket) {
        const dx = position.getX(v) - x, dy = position.getY(v) - y, dz = position.getZ(v) - z, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > r2) continue;
        const d = Math.sqrt(d2);
        let f = 1;
        if (d > inner) { const t = (d - inner) / Math.max(1e-6, r - inner); f = 1 - t * t * (3 - 2 * t); }
        // Only surfaces that face the brush take paint, so it doesn't leak through thin parts.
        const facing = Math.min(1, Math.max(0, (normal.getX(v) * nx + normal.getY(v) * ny + normal.getZ(v) * nz + 0.15) / 0.5));
        const w = opacity * f * facing;
        if (w <= 0.0005) continue;
        const a = alpha[v], o = v * 3;
        if (erase) {
          alpha[v] = a * (1 - w);
          for (let q = 0; q < 3; q++) rgb[o + q] *= 1 - w;
        } else {
          alpha[v] = a * (1 - w) + w;
          for (let q = 0; q < 3; q++) rgb[o + q] = rgb[o + q] * (1 - w) + c[q] * w;
        }
        for (let q = 0; q < 3; q++) color[o + q] = base[o + q] * (1 - alpha[v]) + rgb[o + q];
      }
    }
    mesh.geometry.attributes.color.needsUpdate = true;
  }

  function clear(mesh) {
    const state = states.get(mesh);
    if (!state) return;
    state.alpha.fill(0);
    state.rgb.fill(0);
    mesh.geometry.attributes.color.array.set(state.base);
    mesh.geometry.attributes.color.needsUpdate = true;
  }

  const valid = stamp => Array.isArray(stamp) && stamp.length === 11 && stamp.slice(0, 9).every(Number.isFinite) &&
    /^#[0-9a-f]{6}$/i.test(stamp[9]) && (stamp[10] === 0 || stamp[10] === 1);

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

  return { attach, replay, stampAll, targets, sanitize, MAX_STAMPS };
})();
