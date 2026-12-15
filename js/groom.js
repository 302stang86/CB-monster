'use strict';

window.CreatureGroom = (() => {
  const styles = ['None', 'Short coat', 'Plush coat', 'Shaggy coat', 'Mane & tail'];
  const ranges = {
    furLength: [0.25, 2, 'Fur length'],
    furDensity: [0.25, 1.5, 'Fur density'],
    furTint: [0, 1, 'Fur tip color strength'],
    ruffLength: [0.5, 2.5, 'Neck ruff length'],
    roughness: [0.24, 1, 'Surface roughness']
  };
  const defaults = {
    furLength: 1, furDensity: 1, furTint: 0.27, ruffLength: 1, roughness: 0.85,
    furTips: '#c4b8a7', facialDetail: true, clawDetail: true, surfaceDetail: true
  };
  const { BufferGeometry, Float32BufferAttribute, Matrix3, Vector3, Color, Mesh, SkinnedMesh, Uint16BufferAttribute } = THREE;

  function groomable(s) {
    return !s.biped || s.muzzleForm === 'wolf' || s.horned;
  }

  function defaultStyle(s) {
    if (!groomable(s) || s.label === 'Hellhound') return 'None';
    if (s.mane) return 'Mane & tail';
    if (s.ruff || s.hump || s.tufts || s.motion === 'hop' || s.biped) return 'Plush coat';
    return 'Short coat';
  }

  function randomSequence(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function build(source, material, profile, zone, seed, imported) {
    const style = profile.furStyle;
    if (style === 'None' || (!imported && style === 'Mane & tail' && zone !== 'mane' && zone !== 'tail')) return;

    const { position, normal, color, skinIndex, skinWeight } = source.geometry.attributes;
    const index = source.geometry.index;
    source.updateMatrix();
    const transform = imported ? new THREE.Matrix4() : source.matrix;
    const normalMatrix = new Matrix3().getNormalMatrix(transform);
    const a = new Vector3(), b = new Vector3(), c = new Vector3(), scratch = new Vector3();
    const entries = [];
    let sum = 0;
    for (let i = 0; i < (index ? index.count : position.count); i += 3) {
      const ids = index ? [index.getX(i), index.getX(i + 1), index.getX(i + 2)] : [i, i + 1, i + 2];
      a.fromBufferAttribute(position, ids[0]).applyMatrix4(transform);
      b.fromBufferAttribute(position, ids[1]).applyMatrix4(transform).sub(a);
      c.fromBufferAttribute(position, ids[2]).applyMatrix4(transform).sub(a);
      const area = b.cross(c).length() * 0.5;
      if (area > 1e-8) {
        sum += area;
        entries.push({ ids, end: sum });
      }
    }
    if (!entries.length) return;

    const short = style === 'Short coat';
    const shaggy = style === 'Shaggy coat' || style === 'Mane & tail';
    const quota = { torso: 2300, mane: 850, face: 620, tail: 620, limb: 255 };
    const zoneLength = { torso: 1, mane: 1.47 * profile.ruffLength, face: 0.27, tail: 0.93, limb: 0.53 };
    const count = Math.round((imported ? imported.count : quota[zone]) * profile.furDensity);
    const random = randomSequence(seed);
    const tipColor = new Color(profile.furTips).convertSRGBToLinear();
    const rootColor = source.material.color;
    const n = new Vector3(), root = new Vector3(), flow = new Vector3(), side = new Vector3(), point = new Vector3();
    const direction = zone === 'face' || zone === 'torso' ? new Vector3(0, -0.46, -1) : new Vector3(0, -1, -0.36);
    const positions = [], normals = [], colors = [], triangles = [], joints = [], skinWeights = [];
    const read = ['getX', 'getY', 'getZ', 'getW'];

    function influences(ids, weights) {
      const totals = new Map();
      ids.forEach((id, i) => {
        for (const get of read) {
          const joint = skinIndex[get](id), weight = skinWeight[get](id) * weights[i];
          if (weight > 0) totals.set(joint, (totals.get(joint) || 0) + weight);
        }
      });
      const strongest = [...totals].sort((a, b) => b[1] - a[1]).slice(0, 4);
      const total = strongest.reduce((sum, entry) => sum + entry[1], 0) || 1;
      while (strongest.length < 4) strongest.push([0, 0]);
      return strongest.map(([index, weight]) => [index, weight / total]);
    }

    function vertex(center, width, tint, light) {
      point.copy(center).addScaledVector(side, width);
      positions.push(point.x, point.y, point.z);
      normals.push(n.x, n.y, n.z);
      colors.push(tint.r * light, tint.g * light, tint.b * light);
    }

    for (let i = 0; i < count; i++) {
      const location = ((i + random()) / count) * sum;
      let lo = 0, hi = entries.length - 1;
      while (lo < hi) {
        const middle = (lo + hi) >>> 1;
        if (location < entries[middle].end) hi = middle;
        else lo = middle + 1;
      }
      const { ids } = entries[lo];
      const u = Math.sqrt(random()), v = random();
      const weights = [1 - u, u * (1 - v), u * v];
      const localColor = rootColor.clone();
      if (color) localColor.setRGB(0, 0, 0);
      root.set(0, 0, 0);
      n.set(0, 0, 0);
      ids.forEach((id, j) => {
        const w = weights[j];
        root.addScaledVector(scratch.fromBufferAttribute(position, id), w);
        n.addScaledVector(scratch.fromBufferAttribute(normal, id), w);
        if (color) {
          localColor.r += color.getX(id) * w;
          localColor.g += color.getY(id) * w;
          localColor.b += color.getZ(id) * w;
        }
      });
      const influence = imported ? influences(ids, weights) : null;
      const region = imported ? imported.region(influence, scratch.copy(root)) : zone;
      if (!region || (style === 'Mane & tail' && region !== 'mane' && region !== 'tail')) continue;
      if (imported) imported.color(ids, weights, localColor);
      n.applyMatrix3(normalMatrix).normalize();
      // Keep the eyes, muzzle and soles clear even with the longest groom.
      if (region === 'face' && (n.z > 0.52 || (n.z > 0.05 && Math.abs(n.y) < 0.32))) continue;
      if (region === 'limb' && n.y < -0.48) continue;
      root.applyMatrix4(transform);
      const comb = imported ? imported.direction : direction;
      flow.copy(comb).addScaledVector(n, -comb.dot(n));
      if (flow.lengthSq() < 0.02) flow.set(0, 0, 1).addScaledVector(n, -n.z);
      flow.normalize();
      side.crossVectors(flow, n).normalize();
      flow.addScaledVector(side, (random() - 0.5) * (shaggy ? 0.72 : 0.30)).normalize();
      const length = (short ? 0.030 : shaggy ? 0.105 : 0.065) * zoneLength[region] * profile.furLength * (imported ? imported.scale : 1)
        * (0.60 + random() * 0.68);
      const width = Math.min(length * (short ? 0.15 : 0.12), Math.sqrt(sum / count) * 0.53);
      const start = root.addScaledVector(n, -0.0012);
      const middle = a.copy(start).addScaledVector(flow, length * 0.45).addScaledVector(n, length * (short ? 0.25 : 0.38));
      const end = b.copy(start).addScaledVector(flow, length * 0.93).addScaledVector(n, length * (shaggy ? 0.42 : 0.30));
      const endColor = localColor.clone().lerp(tipColor, profile.furTint * (imported?.tipScale ?? 1));
      const blend = localColor.clone().lerp(endColor, 0.50);
      const shade = 0.77 + random() * 0.26;
      const first = positions.length / 3;
      vertex(start, -width * 0.70, localColor, shade);
      vertex(start, width * 0.70, localColor, shade * 0.87);
      vertex(middle, -width, blend, shade * 1.02);
      vertex(middle, width * 0.68, blend, shade * 0.88);
      vertex(end, 0, endColor, shade * 1.09);
      if (influence) {
        for (let k = 0; k < 5; k++) for (const [joint, weight] of influence) {
          joints.push(joint);
          skinWeights.push(weight);
        }
      }
      triangles.push(first, first + 1, first + 2, first + 1, first + 3, first + 2, first + 2, first + 3, first + 4);
    }
    if (!positions.length) return;
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.setIndex(triangles);
    geometry.userData.creatureOwned = true;
    let fur;
    if (imported) {
      geometry.setAttribute('skinIndex', new Uint16BufferAttribute(joints, 4));
      geometry.setAttribute('skinWeight', new Float32BufferAttribute(skinWeights, 4));
      fur = new SkinnedMesh(geometry, material);
      fur.position.copy(source.position);
      fur.quaternion.copy(source.quaternion);
      fur.scale.copy(source.scale);
      fur.bindMode = source.bindMode;
      fur.bind(source.skeleton, source.bindMatrix);
      fur.frustumCulled = false;
    } else fur = new Mesh(geometry, material);
    fur.name = 'Fur_' + zone + '_' + seed;
    source.parent.add(fur);
    return fur;
  }

  return { styles, ranges, defaults, groomable, defaultStyle, build };
})();
