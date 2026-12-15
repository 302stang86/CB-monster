'use strict';

// Fuses simple volumes into one continuous, skinned, vertex-painted surface.
window.CreatureSculpt = (() => {
  const { Vector3, Color, BufferGeometry, Float32BufferAttribute, Uint16BufferAttribute } = THREE;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const smooth = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  function hash(x, y, z) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1103515245);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y, z) {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    const u = smooth(x - X, 0, 1), v = smooth(y - Y, 0, 1), w = smooth(z - Z, 0, 1);
    const L = (a, b, t) => a + (b - a) * t;
    const q = (dy, dz) => L(hash(X, Y + dy, Z + dz), hash(X + 1, Y + dy, Z + dz), u);
    return L(L(q(0, 0), q(1, 0), v), L(q(0, 1), q(1, 1), v), w);
  }

  function create() {
    const solids = [], cuts = [], stains = [];
    const world = (bone, p) => new Vector3(...p).applyMatrix4(bone.matrixWorld);

    function cone(bone, a, b, ra, rb) {
      const A = world(bone, a), B = world(bone, b), d = B.clone().sub(A);
      const len = d.lengthSq() || 1e-9, r = Math.max(ra, rb);
      return {
        bone, min: [0, 1, 2].map(i => Math.min(A.getComponent(i), B.getComponent(i)) - r),
        max: [0, 1, 2].map(i => Math.max(A.getComponent(i), B.getComponent(i)) + r),
        dist(x, y, z) {
          const t = clamp(((x - A.x) * d.x + (y - A.y) * d.y + (z - A.z) * d.z) / len);
          const dx = x - A.x - d.x * t, dy = y - A.y - d.y * t, dz = z - A.z - d.z * t;
          return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * t);
        }
      };
    }
    function ball(bone, c, r) {
      const C = world(bone, c), [a, b, e] = r;
      return {
        bone, min: [C.x - a, C.y - b, C.z - e], max: [C.x + a, C.y + b, C.z + e],
        dist(x, y, z) {
          const px = x - C.x, py = y - C.y, pz = z - C.z;
          const k0 = Math.hypot(px / a, py / b, pz / e), k1 = Math.hypot(px / (a * a), py / (b * b), pz / (e * e));
          return k1 < 1e-9 ? -Math.min(a, b, e) : k0 * (k0 - 1) / k1;
        }
      };
    }
    const add = (shape, paint = 'coat', blend = 0.05) => { solids.push({ ...shape, paint, blend }); };
    const cut = (shape, blend = 0.012) => { cuts.push({ ...shape, blend }); };
    const stain = (shape, color, soft = 0.012, strength = 1) => { stains.push({ ...shape, color, soft, strength }); };

    function mesh(cell, bones, paint, bump = 0, sigma = 0.026) {
      const pad = cell * 4;
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (const s of solids) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], s.min[i] - pad); hi[i] = Math.max(hi[i], s.max[i] + pad); }
      const n = lo.map((v, i) => Math.ceil((hi[i] - v) / cell) + 1);
      const [nx, ny, nz] = n;
      const field = new Float32Array(nx * ny * nz).fill(1);
      function splat(s, reach, fn) {
        const a = [0, 1, 2].map(i => Math.max(0, Math.floor((s.min[i] - reach - lo[i]) / cell)));
        const b = [0, 1, 2].map(i => Math.min(n[i] - 1, Math.ceil((s.max[i] + reach - lo[i]) / cell)));
        for (let k = a[2]; k <= b[2]; k++) for (let j = a[1]; j <= b[1]; j++) for (let i = a[0]; i <= b[0]; i++) {
          const id = i + nx * (j + ny * k);
          field[id] = fn(field[id], s.dist(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell));
        }
      }
      for (const s of solids) {
        const k = s.blend;
        splat(s, k + cell * 3, (v, d) => {
          const h = Math.max(k - Math.abs(v - d), 0) / k;
          return Math.min(v, d) - h * h * k * 0.25;
        });
      }
      for (const s of cuts) {
        const k = s.blend;
        splat(s, k + cell * 2, (v, d) => {
          const h = Math.max(k - Math.abs(v + d), 0) / k;
          return Math.max(v, -d) + h * h * k * 0.25;
        });
      }

      // Surface nets: one vertex per crossed cell, one quad per crossed grid edge.
      const cellVert = new Int32Array(nx * ny * nz).fill(-1);
      const pos = [], tris = [];
      const offs = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
      const edges = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
      const val = new Array(8);
      for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const id = i + nx * (j + ny * k);
        let inside = 0;
        for (let c = 0; c < 8; c++) { val[c] = field[id + offs[c]]; if (val[c] < 0) inside++; }
        if (!inside || inside === 8) continue;
        let x = 0, y = 0, z = 0, count = 0;
        for (const [a, b] of edges) {
          if ((val[a] < 0) === (val[b] < 0)) continue;
          const t = val[a] / (val[a] - val[b]);
          x += (a & 1) + ((b & 1) - (a & 1)) * t;
          y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
          z += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
          count++;
        }
        cellVert[id] = pos.length / 3;
        pos.push(lo[0] + (i + x / count) * cell, lo[1] + (j + y / count) * cell, lo[2] + (k + z / count) * cell);
      }
      const stride = [1, nx, nx * ny];
      for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const id = i + nx * (j + ny * k);
        const first = field[id] < 0;
        for (let axis = 0; axis < 3; axis++) {
          if (first === (field[id + stride[axis]] < 0)) continue;
          const u = stride[(axis + 1) % 3], v = stride[(axis + 2) % 3];
          const q = [cellVert[id - u - v], cellVert[id - v], cellVert[id], cellVert[id - u]];
          if (q.some(x => x < 0)) continue;
          if (!first) q.reverse();
          tris.push(q[0], q[1], q[2], q[0], q[2], q[3]);
        }
      }

      // Taubin smoothing removes grid stair-steps without shrinking the body.
      const count = pos.length / 3;
      let p = Float32Array.from(pos);
      const sum = new Float32Array(count * 3), deg = new Float32Array(count);
      for (const lambda of [0.55, -0.57, 0.55, -0.57, 0.55, -0.57]) {
        sum.fill(0); deg.fill(0);
        for (let t = 0; t < tris.length; t += 3) for (let e = 0; e < 3; e++) {
          const a = tris[t + e], b = tris[t + (e + 1) % 3];
          for (let c = 0; c < 3; c++) { sum[a * 3 + c] += p[b * 3 + c]; sum[b * 3 + c] += p[a * 3 + c]; }
          deg[a]++; deg[b]++;
        }
        const next = p.slice();
        for (let i = 0; i < count; i++) if (deg[i]) for (let c = 0; c < 3; c++) {
          next[i * 3 + c] += lambda * (sum[i * 3 + c] / deg[i] - p[i * 3 + c]);
        }
        p = next;
      }
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new Float32BufferAttribute(p, 3));
      geometry.setIndex(tris);
      geometry.computeVertexNormals();
      const normals = geometry.attributes.normal;

      const sample = (x, y, z) => {
        const i = Math.round((x - lo[0]) / cell), j = Math.round((y - lo[1]) / cell), k = Math.round((z - lo[2]) / cell);
        return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? 1 : field[i + nx * (j + ny * k)];
      };

      const colors = new Float32Array(count * 3), joints = new Uint16Array(count * 4), weights = new Float32Array(count * 4);
      const color = new Color(), mix = new Color(), v = new Vector3(), nrm = new Vector3();
      for (let i = 0; i < count; i++) {
        v.fromArray(p, i * 3);
        nrm.fromBufferAttribute(normals, i);
        const near = [];
        let dmin = 1e9;
        for (const s of solids) {
          if (v.x < s.min[0] - 0.09 || v.x > s.max[0] + 0.09 || v.y < s.min[1] - 0.09 || v.y > s.max[1] + 0.09 ||
              v.z < s.min[2] - 0.09 || v.z > s.max[2] + 0.09) continue;
          const d = s.dist(v.x, v.y, v.z);
          near.push([s, d]);
          dmin = Math.min(dmin, d);
        }
        const byBone = new Map();
        let total = 0;
        color.setRGB(0, 0, 0);
        for (const [s, d] of near) {
          const w = Math.exp(-(d - dmin) / sigma);
          const index = bones.indexOf(s.bone);
          byBone.set(index, Math.max(byBone.get(index) || 0, w));
          const cw = Math.exp(-(d - dmin) / 0.012);
          paint(mix, s.paint, v, nrm);
          color.r += mix.r * cw; color.g += mix.g * cw; color.b += mix.b * cw;
          total += cw;
        }
        color.multiplyScalar(1 / (total || 1));
        for (const s of stains) {
          if (v.x < s.min[0] - s.soft || v.x > s.max[0] + s.soft || v.y < s.min[1] - s.soft || v.y > s.max[1] + s.soft ||
              v.z < s.min[2] - s.soft || v.z > s.max[2] + s.soft) continue;
          const amount = (1 - smooth(s.dist(v.x, v.y, v.z), -s.soft, s.soft)) * s.strength;
          if (amount > 0) color.lerp(s.color, amount);
        }
        // Baked ambient occlusion and fine mottling travel with the exported model.
        let blocked = 0;
        for (const [step, gain] of [[0.035, 4.2], [0.08, 2.2], [0.16, 1.0]]) {
          blocked += clamp(step - sample(v.x + nrm.x * step, v.y + nrm.y * step, v.z + nrm.z * step), 0, step) * gain;
        }
        const grain = 0.86 + noise(v.x * 17, v.y * 17, v.z * 17) * 0.17 + noise(v.x * 55, v.y * 55, v.z * 55) * 0.11;
        color.multiplyScalar(grain * clamp(1 - blocked * 0.85, 0.42, 1));
        color.convertSRGBToLinear();
        color.toArray(colors, i * 3);
        const top = [...byBone].sort((a, b) => b[1] - a[1]).slice(0, 4);
        const all = top.reduce((a, b) => a + b[1], 0) || 1;
        top.forEach(([bone, w], k) => { joints[i * 4 + k] = bone; weights[i * 4 + k] = w / all; });
      }
      if (bump) {
        for (let i = 0; i < count; i++) {
          v.fromArray(p, i * 3);
          nrm.fromBufferAttribute(normals, i);
          const h = (noise(v.x * 26, v.y * 26, v.z * 26) - 0.5) * bump + (noise(v.x * 9, v.y * 9, v.z * 9) - 0.5) * bump * 1.3;
          v.addScaledVector(nrm, h).toArray(p, i * 3);
        }
        geometry.attributes.position.needsUpdate = true;
        geometry.computeVertexNormals();
      }
      geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
      geometry.setAttribute('skinIndex', new Uint16BufferAttribute(joints, 4));
      geometry.setAttribute('skinWeight', new Float32BufferAttribute(weights, 4));
      geometry.userData.creatureOwned = true;
      geometry.computeBoundingSphere();
      return { geometry, sample };
    }

    const field = (x, y, z) => solids.reduce((d, s) => Math.min(d, s.dist(x, y, z)), 1);
    return { cone, ball, add, cut, stain, mesh, field };
  }
  return { create, noise, smooth, clamp };
})();
