'use strict';

window.CreatureModels = (() => {
  const { Group, Mesh, MeshStandardMaterial, Vector3, Color, Quaternion,
    QuaternionKeyframeTrack, VectorKeyframeTrack, AnimationClip } = THREE;
  const animal = { leg: 0.65, width: 0.27, length: 0.64, torso: 0.28, head: 0.27,
    muzzle: 0.21, ears: 0.20, tail: 0.46, paw: 0.10, neck: 0.28, type: 'point' };

  const species = {
    dog: { ...animal, label: 'Dog', category: 'Pets & livestock', colors: ['#a97246','#e7ca9e','#332827'],
      type: 'flop', tail: 0.52 },
    cat: { ...animal, label: 'Cat', category: 'Pets & livestock', colors: ['#687386','#e3e1dc','#94c859'],
      leg: 0.47, length: 0.52, torso: 0.23, width: 0.22, muzzle: 0.10, feline: true, head: 0.23, paw: 0.085, tail: 0.69, neck: 0.16 },
    rabbit: { ...animal, label: 'Rabbit', category: 'Pets & livestock', colors: ['#9d7b66','#eed8ca','#4e342b'],
      leg: 0.31, length: 0.41, width: 0.25, torso: 0.29, muzzle: 0.12, head: 0.23, ears: 0.48,
      tail: 0.09, type: 'long', neck: 0.15, motion: 'hop' },
    fox: { ...animal, label: 'Fox', category: 'Wildlife', colors: ['#c75224','#f4dbb9','#ddad41'],
      leg: 0.53, width: 0.22, muzzle: 0.27, neck: 0.23, ears: 0.29, tail: 0.73, bush: true, darkFeet: true },
    wolf: { ...animal, label: 'Wolf', category: 'Wildlife', colors: ['#6d7476','#bcc3bb','#e6b95b'],
      leg: 0.77, width: 0.32, length: 0.70, head: 0.30, muzzle: 0.29, tail: 0.63, ruff: true, bush: true },
    bear: { ...animal, label: 'Bear', category: 'Wildlife', colors: ['#56382b','#a77a53','#392716'],
      leg: 0.71, width: 0.49, length: 0.78, torso: 0.47, head: 0.36, muzzle: 0.28, ears: 0.13, type: 'round',
      tail: 0.09, paw: 0.19, neck: 0.22, hump: true },
    deer: { ...animal, label: 'Deer', category: 'Wildlife', colors: ['#9a6341','#e7c9a6','#342318'],
      leg: 1.02, width: 0.25, torso: 0.28, head: 0.23, muzzle: 0.25, ears: 0.23, tail: 0.15,
      type: 'leaf', paw: 0.065, neck: 0.48, antlers: true, hooves: true },
    boar: { ...animal, label: 'Wild boar', category: 'Wildlife', colors: ['#534742','#ae9782','#d09a5e'],
      leg: 0.44, width: 0.34, torso: 0.36, head: 0.31, muzzle: 0.36, ears: 0.18, tail: 0.16,
      paw: 0.09, neck: 0.10, hooves: true, tusks: true, ridge: true },
    horse: { ...animal, label: 'Horse', category: 'Pets & livestock', colors: ['#84472c','#30251d','#42251a'],
      leg: 1.02, width: 0.36, torso: 0.38, length: 0.78, head: 0.25, muzzle: 0.34, ears: 0.16,
      tail: 0.64, paw: 0.10, neck: 0.58, hooves: true, mane: true },
    shepherd: { ...animal, label: 'German shepherd', category: 'Dog breeds', colors: ['#a77547','#342c27','#714424'],
      leg: 0.76, width: 0.28, length: 0.73, torso: 0.30, muzzle: 0.28, ears: 0.28,
      tail: 0.62, darkFeet: false, bush: true, coat: 'Saddle', mask: true },
    mastiff: { ...animal, label: 'Mastiff', category: 'Dog breeds', colors: ['#be9a71','#44342e','#593c24'],
      leg: 0.77, width: 0.40, length: 0.72, torso: 0.35, head: 0.34, muzzle: 0.15,
      type: 'flop', tail: 0.56, paw: 0.132, mask: true },
    terrier: { ...animal, label: 'Jack Russell terrier', category: 'Dog breeds', colors: ['#e4ddd0','#a45b34','#55351f'],
      leg: 0.34, width: 0.19, length: 0.41, torso: 0.20, head: 0.19, muzzle: 0.15,
      ears: 0.15, type: 'fold', tail: 0.31, paw: 0.070, neck: 0.17, coat: 'Patches', mask: true },
    dachshund: { ...animal, label: 'Dachshund', category: 'Dog breeds', colors: ['#884929','#bd7853','#442e24'],
      leg: 0.26, width: 0.20, length: 0.62, torso: 0.22, head: 0.19, muzzle: 0.21,
      ears: 0.21, type: 'flop', tail: 0.39, paw: 0.074, neck: 0.16 },
    elk: { ...animal, label: 'Elk', category: 'Wildlife', colors: ['#927052','#51372c','#513627'],
      leg: 1.27, width: 0.35, length: 0.83, torso: 0.36, head: 0.27, muzzle: 0.31,
      ears: 0.26, tail: 0.13, type: 'leaf', paw: 0.087, neck: 0.60, antlers: true, antlerScale: 1.54, hooves: true, darkNeck: true },
    cougar: { ...animal, label: 'Mountain lion', category: 'Wildlife', colors: ['#a77c53','#e1c4a3','#9da143'],
      leg: 0.64, width: 0.26, length: 0.72, torso: 0.27, head: 0.25, muzzle: 0.105,
      ears: 0.11, type: 'round', paw: 0.115, tail: 0.93, neck: 0.17, feline: true },
    lynx: { ...animal, label: 'Lynx', category: 'Wildlife', colors: ['#9d7e66','#503830','#b59750'],
      leg: 0.56, width: 0.24, length: 0.51, torso: 0.25, head: 0.24, muzzle: 0.135,
      ears: 0.15, paw: 0.123, tail: 0.16, tufts: true, feline: true, coat: 'Spots' },
    goat: { ...animal, label: 'Goat', category: 'Pets & livestock', colors: ['#b5a993','#645346','#9e7848'],
      leg: 0.59, width: 0.26, length: 0.58, torso: 0.30, head: 0.21, muzzle: 0.21, ears: 0.20,
      tail: 0.17, type: 'leaf', paw: 0.072, neck: 0.31, hooves: true, goatHorns: true },
    hellhound: { ...animal, label: 'Hellhound', category: 'Fantasy beasts', colors: ['#402b39','#ff6039','#ffb655'],
      leg: 0.77, width: 0.32, length: 0.68, head: 0.31, muzzle: 0.30, ears: 0.26, tail: 0.68, spikes: true, ruff: true },
    direwolf: { ...animal, label: 'Dire wolf', category: 'Fantasy beasts', colors: ['#473b3a','#aa8177','#f9ba52'],
      leg: 1.02, width: 0.42, length: 0.89, torso: 0.37, head: 0.37, muzzle: 0.30, paw: 0.15,
      ears: 0.22, tail: 0.81, ruff: true, bush: true, tusks: true },
    frostbear: { ...animal, label: 'Frost bear', category: 'Fantasy beasts', colors: ['#d0e0eb','#549ec8','#69e9ff'],
      leg: 0.87, width: 0.52, length: 0.87, torso: 0.53, head: 0.39, muzzle: 0.26, ears: 0.16,
      type: 'round', paw: 0.19, tail: 0.10, hump: true, spikes: true },
    orc: { label: 'Orc', category: 'Upright monsters', colors: ['#70884a','#3b2d29','#e3b748'],
      biped: true, stature: 1.82, bulk: 0.96, ears: 0.17, tusks: true },
    ogre: { label: 'Ogre', category: 'Upright monsters', colors: ['#82745b','#4f4237','#eec16c'],
      biped: true, stature: 2.35, bulk: 1.39, ears: 0.14, tusks: true },
    goblin: { label: 'Goblin', category: 'Upright monsters', colors: ['#638149','#4a342a','#e9c746'],
      biped: true, stature: 1.25, bulk: 0.76, ears: 0.39 },
    troll: { label: 'Troll', category: 'Upright monsters', colors: ['#617471','#374446','#ef923b'],
      biped: true, stature: 2.58, bulk: 1.20, ears: 0.26, tusks: true, spikes: true },
    werewolf: { label: 'Werewolf', category: 'Upright monsters', colors: ['#5e4f4b','#aa8b74','#f7c061'],
      biped: true, stature: 2.29, bulk: 1.08, ears: 0.31, muzzleForm: 'wolf', tailForm: 'fur', longArms: true },
    lizardfolk: { label: 'Lizardfolk', category: 'Upright monsters', colors: ['#587d58','#c7b47e','#f0ad40'],
      biped: true, stature: 1.93, bulk: 0.90, ears: 0.12, muzzleForm: 'lizard', tailForm: 'scale', spikes: true },
    cyclops: { label: 'Cyclops', category: 'Upright monsters', colors: ['#a27668','#5d413a','#d9b259'],
      biped: true, stature: 2.52, bulk: 1.25, ears: 0.19, singleEye: true, tusks: true },
    minotaur: { label: 'Minotaur', category: 'Upright monsters', colors: ['#694235','#a57650','#f6bd60'],
      biped: true, stature: 2.23, bulk: 1.25, ears: 0.22, horned: true }
  };
  // field: [min, max, label, group, who gets it]
  const ranges = {
    scale: [0.5, 1.8, 'Overall size', 'Overall'], bulk: [0.6, 1.6, 'Body width', 'Overall'],
    head: [0.6, 1.6, 'Head size', 'Head'], headWidth: [0.7, 1.4, 'Head width', 'Head'],
    muzzle: [0.3, 1.8, 'Muzzle length', 'Head', 'muzzle'], muzzleSize: [0.6, 1.6, 'Muzzle and jaw thickness', 'Head'],
    eyeSize: [0.6, 1.6, 'Eye size', 'Head'], ears: [0.3, 1.8, 'Ear size', 'Head'],
    features: [0.3, 1.8, 'Horns, tusks or antlers', 'Head', 'features'],
    neck: [0.4, 1.7, 'Neck length', 'Neck and body'], neckWidth: [0.6, 1.6, 'Neck thickness', 'Neck and body'],
    body: [0.7, 1.4, 'Body length', 'Neck and body'], chest: [0.7, 1.45, 'Chest size', 'Neck and body'],
    belly: [0.6, 1.6, 'Waist and belly', 'Neck and body'], hips: [0.7, 1.45, 'Hip size', 'Neck and body'],
    shoulders: [0.7, 1.45, 'Shoulder width', 'Neck and body', 'biped'],
    legs: [0.6, 1.6, 'Leg length', 'Limbs'], legWidth: [0.6, 1.7, 'Leg thickness', 'Limbs'],
    stance: [0.7, 1.5, 'Stance width', 'Limbs'],
    arms: [0.7, 1.45, 'Arm length', 'Limbs', 'biped'], armWidth: [0.6, 1.7, 'Arm thickness', 'Limbs', 'biped'],
    hands: [0.6, 1.6, 'Hand size', 'Limbs', 'biped'], paws: [0.6, 1.6, 'Paw, hoof or foot size', 'Limbs'],
    tail: [0.3, 2, 'Tail length', 'Tail', 'tail'], tailWidth: [0.5, 1.9, 'Tail thickness', 'Tail', 'tail']
  };
  function applies(field, s) {
    const who = ranges[field][4];
    if (who === 'biped') return Boolean(s.biped);
    if (who === 'muzzle') return !s.biped || Boolean(s.muzzleForm || s.horned);
    if (who === 'tail') return !s.biped || Boolean(s.tailForm);
    if (who === 'features') return hasFeatures(s);
    return true;
  }

  function defaults(id) {
    const s = species[id];
    return { ...CreatureGroom.defaults, furStyle: CreatureGroom.defaultStyle(s), species: id, name: s.label, primary: s.colors[0], accent: s.colors[1], eyes: s.colors[2],
      marking: 'Natural', featuresVisible: true, accessory: 'None', ...Object.fromEntries(Object.keys(ranges).map(key => [key, 1])) };
  }

  function randomizeProportions(profile, rng = Math.random) {
    const spec = species[profile.species];
    const variation = {
      bulk: 0.15, head: 0.11, headWidth: 0.10, muzzle: 0.12, muzzleSize: 0.10, ears: 0.15,
      neck: 0.12, neckWidth: 0.09, body: 0.12, chest: 0.12, belly: 0.10, hips: 0.10,
      shoulders: 0.12, legs: 0.12, legWidth: 0.12, stance: 0.10, arms: 0.10, armWidth: 0.10,
      paws: 0.09, tail: 0.14, tailWidth: 0.10
    };
    const result = { ...profile };
    for (const [field, spread] of Object.entries(variation)) {
      if (!applies(field, spec)) continue;
      const [min, max] = ranges[field];
      const value = Math.round((1 + (rng() * 2 - 1) * spread) * 100) / 100;
      result[field] = Math.min(max, Math.max(min, value));
    }
    return result;
  }

  function joint(parent, name, x, y, z) {
    const group = new THREE.Bone();
    group.name = name;
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  }

  const { smooth: ease, noise, clamp } = CreatureSculpt;
  // Draft mode keeps slider dragging responsive: coarser surface, no fur.
  const quality = { draft: false };
  const linear = hex => new Color(hex).convertSRGBToLinear();
  const tone = (hex, k) => new Color(hex).multiplyScalar(k);
  const mixed = (a, b, t) => new Color(a).lerp(new Color(b), t);

  function materials(profile, s) {
    const make = (extra = {}) => new MeshStandardMaterial({ vertexColors: true, roughness: profile.roughness, ...extra });
    return {
      coat: make({ skinning: true }),
      fur: make({ skinning: true, side: THREE.DoubleSide, roughness: Math.max(0.62, profile.roughness) }),
      wet: make({ roughness: 0.34 }),
      eye: make(s.spikes && !s.biped ? { roughness: 0.06, emissive: linear(profile.eyes), emissiveIntensity: 0.35 } : { roughness: 0.06 }),
      tuft: make({ roughness: 0.9, side: THREE.DoubleSide }),
      horn: make({ roughness: 0.48 }),
      gear: make({ roughness: 0.72, side: THREE.DoubleSide }),
      metal: make({ roughness: 0.32, metalness: 0.85 })
    };
  }

  // Every rigid part carries vertex colors so one material serves many tones.
  function part(parent, geometry, material, paint, position = [0, 0, 0]) {
    const p = geometry.attributes.position, colors = [], c = new Color(), v = new Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      if (typeof paint === 'function') paint(c, v, i); else c.set(paint);
      c.convertSRGBToLinear();
      colors.push(c.r, c.g, c.b);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.userData.creatureOwned = true;
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // A curved, tapering tube: horns, antlers, tusks and claws.
  function taper(parent, material, points, r0, r1, from, to, ridges = 0) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new Vector3(...p)));
    const length = 28, around = 10;
    const frames = curve.computeFrenetFrames(length, false);
    const verts = [], index = [], along = [];
    for (let i = 0; i <= length; i++) {
      const t = i / length, c = curve.getPointAt(t);
      const r = (r0 + (r1 - r0) * Math.pow(t, 0.85)) * (1 + ridges * Math.sin(t * 46) * (1 - t));
      for (let j = 0; j < around; j++) {
        const a = j / around * Math.PI * 2;
        const q = c.clone().addScaledVector(frames.normals[i], Math.cos(a) * r).addScaledVector(frames.binormals[i], Math.sin(a) * r);
        verts.push(q.x, q.y, q.z);
        along.push(t);
      }
    }
    for (let i = 0; i < length; i++) for (let j = 0; j < around; j++) {
      const a = i * around + j, b = i * around + (j + 1) % around;
      index.push(a, b, a + around, b, b + around, a + around);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    return part(parent, geometry, material, (c, v, i) => c.set(from).lerp(new Color(to), Math.pow(along[i], 1.3))
      .multiplyScalar(0.9 + noise(v.x * 90, v.y * 90, v.z * 90) * 0.2));
  }

  // Cupped two-sided ear: inner skin in front, coat behind.
  function ear(parent, material, base, side, width, length, kind, outer, inner, clearance) {
    const rows = 14, cols = 12, verts = [], index = [], info = [];
    for (let face = 0; face < 2; face++) for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
      const t = r / rows, u = c / cols * 2 - 1;
      const w = width * (kind === 'point' ? (1 - Math.pow(t, 1.7)) * 0.96 + 0.04 :
        kind === 'round' ? Math.sqrt(Math.max(0.003, 1 - Math.pow(t, 2.4))) :
          Math.max(0.05, Math.sin(Math.PI * (0.18 + t * 0.82)) * 0.94));
      let x = u * w, y = t * length, z = -(1 - u * u) * w * 0.55 + (face ? -1 : 1) * width * 0.13 * (1 - u * u) * (1 - t * 0.7);
      if (kind === 'flop' || kind === 'fold') {
        const hang = kind === 'flop' ? ease(t, 0, 0.55) : ease(t, 0.35, 0.8);
        x += side * hang * length * (kind === 'flop' ? 0.34 : 0.22);
        y -= hang * t * length * (kind === 'flop' ? 1.75 : 1.2);
        z += hang * length * (kind === 'flop' ? 0.10 : 0.45);
      } else z -= t * t * length * 0.16;
      verts.push(x, y, z);
      info.push([face, u, t]);
    }
    const stride = cols + 1, layer = (rows + 1) * stride;
    for (let face = 0; face < 2; face++) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = face * layer + r * stride + c, q = [a, a + 1, a + stride, a + 1, a + stride + 1, a + stride];
      if (face) q.reverse();
      index.push(...q);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    const mesh = part(parent, geometry, material, (c, v, i) => {
      const [face, u, t] = info[i];
      c.set(outer);
      if (!face) c.lerp(new Color(inner), (1 - ease(Math.abs(u), 0.45, 0.85)) * (1 - ease(t, 0.62, 0.95)));
      c.multiplyScalar((0.88 + noise(v.x * 60, v.y * 60, v.z * 60) * 0.22) * (face ? 1 : 0.72 + 0.28 * ease(t, 0, 0.5)));
    }, base);
    mesh.rotation.set(-0.12, side * 0.42, -side * (kind === 'leaf' ? 0.95 : kind === 'long' ? 0.16 : 0.30));
    if (clearance && (kind === 'flop' || kind === 'fold')) {
      mesh.updateMatrixWorld(true);
      const position = geometry.attributes.position;
      const inverse = mesh.matrixWorld.clone().invert();
      const local = new Vector3(), world = new Vector3();
      for (let i = 0; i < position.count; i++) {
        const t = info[i][2];
        if (t <= 0.23) continue; // The root needs overlap to stay attached to the skull.
        local.fromBufferAttribute(position, i);
        world.copy(local).applyMatrix4(mesh.matrixWorld);
        const x = world.x;
        const step = clearance.cell * 0.65;
        for (let n = 0; n < 36 && clearance.sample(world.x, world.y, world.z) < step * 0.4; n++) {
          world.x += side * step;
        }
        if (world.x === x) continue;
        world.x = x + (world.x - x) * ease(t, 0.23, 0.55);
        local.copy(world).applyMatrix4(inverse);
        position.setXYZ(i, local.x, local.y, local.z);
      }
      position.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
    }
    return mesh;
  }

  function eyeball(head, m, position, radius, yaw, iris, sclera, slit, wide) {
    const geometry = new THREE.SphereGeometry(radius, 28, 20);
    geometry.rotateX(Math.PI / 2);
    const eye = part(head, geometry, m.eye, (c, v) => {
      const x = v.x / radius / (slit ? 0.38 : wide ? 1.7 : 1), y = v.y / radius / (slit ? 1.7 : wide ? 0.7 : 1);
      const r = Math.hypot(v.x, v.y) / radius, front = v.z > 0;
      c.set(sclera);
      if (front && r < 0.74) c.set(iris).multiplyScalar(r > 0.62 ? 0.38 : 0.82 + noise(v.x * 900, v.y * 900, 0) * 0.36);
      if (front && Math.hypot(x, y) < 0.34) c.set('#08060a');
    }, position);
    eye.rotation.y = yaw;
    const glint = new THREE.SphereGeometry(radius * 0.11, 8, 6);
    part(eye, glint, m.eye, '#ffffff', [-radius * 0.28, radius * 0.30, radius * 0.93]);
  }

  // Upper and lower lids wrap the eyeball so it reads as set into the face.
  function lids(head, m, at, r, yaw, color) {
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    for (const [lift, thick] of [[0.70, 0.25], [-0.66, 0.17]]) {
      const points = [-1.02, -0.6, 0, 0.6, 1.02].map(a => {
        const across = Math.sin(a) * r * 1.04, out = Math.cos(a) * r * 0.80;
        const up = lift * r * (1 - Math.pow(Math.abs(a) / 1.02, 2) * 0.92);
        return [at[0] + fx * out + fz * across, at[1] + up, at[2] + fz * out - fx * across];
      });
      taper(head, m.gear, points, r * thick, r * thick, color, color);
    }
  }

  // Wraps a strap tightly around the sculpted surface.
  function strap(parent, material, sample, center, axis, radius, width, color) {
    const origin = new Vector3(...center), normal = new Vector3(...axis).normalize();
    const u = new Vector3(1, 0, 0).addScaledVector(normal, -normal.x).normalize(), v = new Vector3().crossVectors(normal, u);
    const points = [];
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2, dir = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a));
      let d = 0.01;
      while (d < radius * 2.2) {
        const q = origin.clone().addScaledVector(dir, d);
        if (sample(q.x, q.y, q.z) > 0) break;
        d += 0.008;
      }
      points.push(origin.clone().addScaledVector(dir, d + width * 0.45));
    }
    const curve = new THREE.CatmullRomCurve3(points, true);
    part(parent, new THREE.TubeGeometry(curve, 96, width, 8, true), material, color);
    return points;
  }

  const naturalAnimal = s => !s.biped && s.category !== 'Fantasy beasts';

  // Binds the fused surface to the rig so it bends with the animation.
  function skin(root, material, geometry, bones) {
    const mesh = new THREE.SkinnedMesh(geometry, material);
    mesh.name = 'Body';
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    root.add(mesh);
    root.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton(bones), mesh.matrixWorld);
    return mesh;
  }

  function groom(mesh, m, p, bones, locate, comb, count) {
    CreatureGroom.build(mesh, m.fur, p, 'torso', 37, {
      count, scale: 1, tipScale: 0.55, direction: comb, color() {},
      region(influence, point) { return locate(bones[influence[0][0]], point); }
    });
  }

  // Four-legged presets are built from their species anatomy in animals.js.
  const quadruped = (root, body, p, s, m) => CreatureAnimals.build(
    { joint, part, taper, strap, skin, eyeball, lids, quality }, root, body, p, s, m);

  // Coat colour as a function of where a point sits on the body.
  function painter(p, s, g) {
    const base = new Color(p.primary), accent = new Color(p.accent);
    const dark = base.clone().multiplyScalar(0.5), back = base.clone().multiplyScalar(0.55);
    const under = base.clone().lerp(accent, 0.82);
    const style = p.marking === 'Natural' ? s.coat || 'Countershade' : p.marking;
    const solid = style === 'Solid';
    return (c, kind, v, n) => {
      c.copy(base);
      if (kind === 'mane') { c.copy(dark); return; }
      if (solid) return;
      const broad = noise(v.x * 6, v.y * 6, v.z * 6);
      if (s.biped) {
        c.lerp(accent, kind === 'under' ? 0.55 : 0);
        c.multiplyScalar(0.92 + broad * 0.16);
        if (noise(v.x * 13 + 7, v.y * 13, v.z * 13) > 0.68) c.lerp(dark, 0.09);
        return;
      }
      const belly = ease(-n.y + (broad - 0.5) * 0.5, -0.05, 0.75);
      const low = 1 - ease(v.y, g.torsoY - g.T * 0.6, g.torsoY + g.T * 0.1);
      const topness = ease(n.y + (broad - 0.5) * 0.7, 0.25, 0.95) * ease(v.y, g.torsoY, g.torsoY + g.T);
      c.lerp(under, Math.max(belly * 0.85, low * 0.28));
      c.lerp(back, topness * 0.9);
      if (style === 'Saddle') c.lerp(accent.clone().multiplyScalar(0.8),
        ease(v.y + (broad - 0.5) * 0.16, g.torsoY + g.T * 0.02, g.torsoY + g.T * 0.45) * (1 - ease(v.z, g.length * 0.55, g.length * 0.85)));
      if (style === 'Patches') c.lerp(accent, ease(noise(v.x * 4.2 + 3, v.y * 4.2, v.z * 4.2), 0.50, 0.56));
      if (style === 'Spots') c.lerp(accent.clone().multiplyScalar(0.55), ease(noise(v.x * 16, v.y * 16, v.z * 16), 0.64, 0.72) * (1 - belly));
      if (kind === 'muzzle') c.lerp(under, ease(-(v.y - g.headY), -g.h * 0.02, g.h * 0.28));
      if (kind === 'mask') c.lerp(accent.clone().multiplyScalar(0.62), 0.9);
      if (kind === 'chin' || kind === 'under') c.lerp(under, 0.9);
      if (kind === 'tip') c.lerp(s.label === 'Fox' ? under : dark, 0.85);
      if (s.darkFeet) c.lerp(dark, 1 - ease(v.y, g.footTop * 0.55, g.footTop));
      if (s.darkNeck && v.z > g.length * 0.5 && v.y > g.torsoY) c.lerp(dark, 0.6 * ease(v.z, g.length * 0.5, g.length * 0.8));
    };
  }

  function biped(root, body, p, s, m) {
    const height = s.stature, hip = height * 0.44 * p.legs, chest = hip + height * 0.24 * p.body;
    const w = height * 0.152 * p.bulk * s.bulk, h = height * 0.099 * p.head, H = height;
    const sw = p.shoulders, aw = w * p.armWidth, lw = w * p.legWidth * 1.10, fw = w * p.paws, hd = w * p.hands;
    const Wc = w * p.chest, hw = p.headWidth, mz = p.muzzleSize, neck = H * 0.20 + H * 0.07 * (p.neck - 1);
    const head = joint(body, 'Head', 0, chest + neck, H * 0.030);
    const bones = [body, head];
    let tail;
    if (s.tailForm) { tail = joint(body, 'Tail', 0, hip + H * 0.05, -w * 0.48); bones.push(tail); }
    const limbs = [], arms = [], legs = [];
    for (const side of [-1, 1]) {
      const name = side === -1 ? 'Left' : 'Right';
      const thigh = joint(body, name + 'Thigh', side * w * 0.44 * p.stance, hip, 0);
      const knee = joint(thigh, name + 'Knee', 0, -hip * 0.51, 0.016);
      const upper = joint(body, name + 'Arm', side * w * 1.02 * sw * (0.5 + 0.5 * p.chest), chest + H * 0.075, 0);
      const elbow = joint(upper, name + 'Elbow', side * w * 0.34, -H * p.arms * (s.longArms ? 0.20 : 0.172), 0);
      upper.rotation.z = side * 0.07;
      bones.push(thigh, knee, upper, elbow);
      limbs.push({ axis: thigh, knee, phase: side, front: false }, { axis: upper, knee: elbow, phase: -side, front: true });
      legs.push({ thigh, knee, side });
      arms.push({ upper, elbow, side });
    }
    root.updateMatrixWorld(true);
    const S = CreatureSculpt.create();
    const k = H * 0.028, fine = H * 0.012;

    S.add(S.ball(body, [0, chest + H * 0.012, -w * 0.04], [Wc * 0.92, H * 0.130 * (0.5 + 0.5 * p.chest), Wc * 0.68]), 'coat', k);
    S.add(S.ball(body, [0, hip + H * 0.095, w * 0.02], [w * 0.66 * p.belly, H * 0.130 * p.body, w * 0.56 * p.belly]), 'coat', k);
    S.add(S.ball(body, [0, hip + H * 0.012, -w * 0.04], [w * 0.68 * p.hips, H * 0.075, w * 0.50 * p.hips]), 'coat', k);
    for (const side of [-1, 1]) {
      S.add(S.ball(body, [side * Wc * 0.38, chest + H * 0.040, Wc * 0.32], [Wc * 0.46, H * 0.052, Wc * 0.30]), 'coat', fine * 1.4);
      S.add(S.cone(body, [side * w * 0.18, chest + H * 0.165, -w * 0.12], [side * w * 0.84 * sw, chest + H * 0.088, -w * 0.05], w * 0.21 * p.neckWidth, w * 0.24), 'coat', k);
      S.add(S.ball(body, [side * w * 0.55 * sw, chest - H * 0.010, -w * 0.22], [w * 0.40, H * 0.110, w * 0.34]), 'coat', k);
      S.add(S.ball(body, [side * w * 0.33, hip - H * 0.008, -w * 0.30], [w * 0.36 * p.hips, H * 0.060 * p.hips, w * 0.34 * p.hips]), 'coat', k * 0.7);
      for (let row = 0; row < 3; row++) S.add(S.ball(body, [side * w * 0.17, hip + H * (0.070 + row * 0.042), w * 0.43], [w * 0.17, H * 0.021, w * 0.09]), 'under', fine * 1.5);
    }
    S.stain(S.cone(body, [0, hip + H * 0.06, w * 0.55], [0, chest + H * 0.08, w * 0.62], H * 0.004, H * 0.004), new Color('#2b2a22'), H * 0.008, 0.25);
    S.add(S.cone(body, [0, chest + H * 0.11, -w * 0.06], [0, head.position.y - h * 0.30, head.position.z - h * 0.20], w * 0.34 * p.neckWidth, h * 0.56 * p.neckWidth), 'coat', k);

    // Head: skull, brow, cheekbones, nose, jaw and lips.
    const wolf = s.muzzleForm === 'wolf', lizard = s.muzzleForm === 'lizard', bull = s.horned, beast = wolf || lizard || bull;
    S.add(S.ball(head, [0, h * 0.10, -h * 0.12], [h * 0.74 * hw, h * 0.76, h * 0.86]), 'coat', fine * 2);
    const eyeZ = h * 0.66;
    const eyeSpots = s.singleEye ? [[0, h * 0.20, h * 0.68, h * 0.23 * p.eyeSize]] : [-1, 1].map(side => [side * h * 0.33 * hw, h * 0.14, eyeZ, h * 0.115 * p.eyeSize]);
    for (const side of [-1, 1]) {
      S.add(S.cone(head, [side * h * 0.05, h * (s.singleEye ? 0.52 : 0.33), h * 0.72], [side * h * 0.60, h * (s.singleEye ? 0.46 : 0.40), h * 0.45], h * 0.17, h * 0.13), 'coat', fine * 1.6);
      S.add(S.ball(head, [side * h * 0.46 * hw, -h * 0.12, h * 0.40], [h * 0.32 * hw, h * 0.25, h * 0.36]), 'coat', fine * 1.8);
      S.add(S.cone(head, [side * h * 0.62 * hw, -h * 0.22, -h * 0.02], [side * h * 0.14, -h * 0.64, h * (beast ? 0.60 : 0.66)], h * 0.25 * mz, h * 0.17 * mz), 'coat', fine * 2);
    }
    let noseTip = h * 1.04;
    if (beast) {
      noseTip = h * (lizard ? 1.62 : wolf ? 1.55 : 1.30) * (0.45 + 0.55 * p.muzzle);
      S.add(S.cone(head, [0, h * 0.02, h * 0.45], [0, -h * (bull ? 0.32 : 0.16), noseTip], h * 0.40 * mz, h * (bull ? 0.38 : 0.23) * mz), bull ? 'under' : 'coat', fine * 2);
      S.add(S.cone(head, [0, -h * 0.50, h * 0.30], [0, -h * (bull ? 0.62 : 0.46), noseTip - h * 0.16], h * 0.30 * mz, h * 0.15 * mz), 'under', fine);
      if (wolf) S.stain(S.ball(head, [0, -h * 0.10, noseTip + h * 0.18], [h * 0.23, h * 0.16, h * 0.20]), new Color('#171214'), fine * 0.6);
      for (const side of [-1, 1]) {
        const nostril = [side * h * (bull ? 0.20 : 0.11), -h * (bull ? 0.24 : 0.10), noseTip + h * (bull ? 0.36 : 0.19)];
        S.cut(S.ball(head, nostril, [h * 0.075, h * 0.055, h * 0.10]), fine * 0.5);
        S.stain(S.ball(head, nostril, [h * 0.10, h * 0.08, h * 0.12]), new Color('#0b0708'), fine * 0.4);
        S.stain(S.cone(head, [0, -h * 0.37, noseTip + h * 0.10], [side * h * 0.45, -h * 0.40, h * 0.55], h * 0.04, h * 0.035), new Color('#1f1314'), fine * 0.6);
      }
    } else {
      S.add(S.cone(head, [0, h * 0.16, h * 0.74], [0, -h * 0.10, h * 0.98], h * 0.10, h * 0.16), 'coat', fine);
      for (const side of [-1, 1]) {
        S.add(S.ball(head, [side * h * 0.16, -h * 0.13, h * 0.87], [h * 0.14, h * 0.11, h * 0.13]), 'coat', fine * 0.7);
        S.cut(S.ball(head, [side * h * 0.11, -h * 0.21, h * 0.97], [h * 0.060, h * 0.045, h * 0.08]), fine * 0.5);
        S.stain(S.ball(head, [side * h * 0.11, -h * 0.21, h * 0.95], [h * 0.085, h * 0.065, h * 0.10]), new Color('#211314'), fine * 0.5);
      }
      S.add(S.ball(head, [0, -h * 0.55, h * 0.52], [h * 0.46 * mz, h * 0.22 * mz, h * 0.32]), 'coat', fine * 2);
      const lip = mixed(p.primary, '#5a2c2c', 0.62);
      for (const [y, z, r] of [[-0.355, 0.80, 0.075], [-0.50, 0.79, 0.09]]) {
        S.add(S.cone(head, [-h * 0.30, h * (y - 0.03), h * (z - 0.10)], [0, h * y, h * z], h * r * 0.8, h * r), 'coat', fine * 0.5);
        S.add(S.cone(head, [h * 0.30, h * (y - 0.03), h * (z - 0.10)], [0, h * y, h * z], h * r * 0.8, h * r), 'coat', fine * 0.5);
      }
      S.stain(S.ball(head, [0, -h * 0.43, h * 0.82], [h * 0.34, h * 0.13, h * 0.18]), lip, fine, 0.8);
      S.stain(S.ball(head, [0, -h * 0.428, h * 0.84], [h * 0.35, h * 0.028, h * 0.19]), new Color('#1c0e0f'), fine * 0.4);
    }
    for (const [x, y, z, r] of eyeSpots) {
      S.cut(S.ball(head, [x, y, z + r * 1.0], [r * 1.25, r * 0.80, r * 1.2]), fine * 0.6);
      S.stain(S.ball(head, [x, y, z + r * 0.7], [r * 1.8, r * 1.25, r * 1.6]), mixed(p.primary, '#1a0f10', 0.72), fine, 0.85);
    }

    // Arms and hands.
    for (const { upper, elbow, side } of arms) {
      const ex = elbow.position.x, ey = elbow.position.y;
      S.add(S.ball(upper, [side * w * 0.02, -H * 0.012, 0], [aw * 0.34, H * 0.058, aw * 0.34]), 'coat', k * 0.8);
      S.add(S.cone(upper, [0, -H * 0.01, 0], [ex, ey, 0], aw * 0.27, aw * 0.20), 'coat', fine * 1.5);
      S.add(S.ball(upper, [ex * 0.45, ey * 0.50, w * 0.07], [aw * 0.27, H * 0.060 * p.arms, aw * 0.27]), 'coat', fine * 2);
      const wy = -H * p.arms * (s.longArms ? 0.19 : 0.158), wx = side * w * 0.12, wz = H * 0.022;
      S.add(S.cone(elbow, [0, 0, 0], [wx * 0.5, wy * 0.35, wz * 0.3], aw * 0.21, aw * 0.27), 'coat', fine);
      S.add(S.cone(elbow, [wx * 0.5, wy * 0.35, wz * 0.3], [wx, wy, wz], aw * 0.27, aw * 0.135), 'coat', fine);
      // Hand is modelled around the wrist, then scaled.
      const at = (dx, dy, dz) => [wx + dx * p.hands, wy + dy * p.hands, wz + dz * p.hands];
      S.add(S.ball(elbow, at(0, -H * 0.028, H * 0.004), [hd * 0.14, H * 0.036 * p.hands, hd * 0.21]), 'coat', fine);
      for (let f = 0; f < 4; f++) {
        const z = w * (0.155 - f * 0.103), y = -H * 0.050, mid = at(-side * w * 0.01, y - H * 0.028, z + w * 0.015);
        S.add(S.cone(elbow, at(0, y, z), mid, hd * 0.052, hd * 0.045), 'coat', fine * 0.25);
        S.add(S.cone(elbow, mid, at(-side * w * 0.06, y - H * 0.050, z + w * 0.02), hd * 0.044, hd * 0.034), 'coat', fine * 0.2);
      }
      S.add(S.cone(elbow, at(-side * w * 0.05, -H * 0.018, w * 0.16), at(-side * w * 0.14, -H * 0.060, w * 0.27), hd * 0.070, hd * 0.045), 'coat', fine * 0.5);
    }
    // Legs and feet.
    for (const { thigh, knee, side } of legs) {
      const shin = -hip * 0.42;
      S.add(S.cone(thigh, [0, -hip * 0.02, 0], [0, -hip * 0.51, 0.016], lw * 0.35, lw * 0.20), 'coat', k * 0.7);
      S.add(S.ball(thigh, [side * w * 0.03, -hip * 0.22, w * 0.07], [lw * 0.29, hip * 0.20, lw * 0.29]), 'coat', fine * 2);
      S.add(S.ball(knee, [0, 0, w * 0.05], [lw * 0.19, hip * 0.055, lw * 0.20]), 'coat', fine);
      S.add(S.cone(knee, [0, 0, 0], [0, shin, -0.016], lw * 0.19, lw * 0.12), 'coat', fine);
      S.add(S.ball(knee, [side * w * 0.02, -hip * 0.14, -w * 0.09], [lw * 0.21, hip * 0.13, lw * 0.22]), 'coat', fine * 2);
      const floor = -hip * 0.49;
      S.add(S.ball(knee, [0, floor + H * 0.022, w * 0.16], [fw * (bull ? 0.22 : 0.23), H * 0.030 * p.paws, fw * 0.42]), 'coat', fine * 1.5);
      S.add(S.cone(knee, [0, shin, -0.016], [0, floor + H * 0.028, w * 0.05], lw * 0.13, lw * 0.17), 'coat', fine);
      if (!bull) for (let t = 0; t < 4; t++) S.add(S.ball(knee, [fw * (t - 1.5) * 0.105, floor + H * 0.014, w * 0.16 + fw * (0.39 - Math.abs(t - 1.5) * 0.04)],
        [fw * 0.058, H * 0.015, fw * 0.11]), 'coat', fine * 0.25);
    }
    if (tail) {
      const reach = H * (lizard ? 0.55 : 0.36) * p.tail;
      const a = [0, -reach * 0.28, -reach * 0.45], b = [0, -reach * 0.46, -reach * 0.95];
      S.add(S.cone(tail, [0, 0, w * 0.12], a, w * 0.27 * p.tailWidth, w * (wolf ? 0.26 : 0.17) * p.tailWidth), 'coat', k);
      S.add(S.cone(tail, a, b, w * (wolf ? 0.26 : 0.17) * p.tailWidth, w * 0.045), wolf ? 'mane' : 'coat', fine * 2);
    }

    const paint = painter(p, s, { torsoY: chest, T: H * 0.13, length: w, width: w, h, headY: head.position.y });
    const cell = quality.draft ? height / 90 : clamp(height / 185, 0.0075, 0.015);
    const { geometry, sample } = S.mesh(cell, bones, paint, H * (lizard ? 0.0042 : 0.0026));
    const mesh = skin(root, m.coat, geometry, bones);

    for (const [x, y, z, r] of eyeSpots) {
      const yaw = x ? Math.sign(x) * 0.16 : 0, at = [x, y, z - r * 0.22];
      eyeball(head, m, at, r, yaw, p.eyes, s.singleEye || !beast ? '#a8917c' : '#5a3a1c', lizard, false);
      lids(head, m, at, r, yaw, '#' + tone(p.primary, 0.66).getHexString());
    }
    for (const side of [-1, 1]) {
      if (wolf) ear(head, m.gear, [side * h * 0.48, h * 0.70, -h * 0.25], side, h * 0.30, h * 0.35 + s.ears * p.ears * H * 0.22, 'point',
        new Color(p.primary), mixed(p.accent, '#b97f78', 0.4));
      else if (!lizard) {
        const e = ear(head, m.gear, [side * h * 0.72, h * 0.02, -h * 0.12], side, h * 0.19, s.ears * p.ears * H * 0.55 + h * 0.20, bull ? 'leaf' : 'point',
          new Color(p.primary), mixed(p.primary, '#a86a66', 0.45));
        e.rotation.set(-0.35, side * 0.55, -side * 1.12);
      }
      const a = p.features;
      if (s.tusks && p.featuresVisible) taper(head, m.horn, [[side * h * 0.24, -h * 0.52, h * 0.72], [side * h * 0.31, -h * 0.44, h * 0.91],
        [side * h * 0.36, -h * 0.44 + h * 0.26 * a, h * 0.93]], h * 0.075, 0.004, '#8f7650', '#eee3c6');
      if (s.horned && p.featuresVisible) taper(head, m.horn, [[side * h * 0.45, h * 0.66, -h * 0.12], [side * h * (0.75 + a * 0.55), h * (0.62 + a * 0.20), -h * 0.20],
        [side * h * (0.85 + a * 0.95), h * (0.70 + a * 0.62), h * 0.04], [side * h * (0.70 + a * 0.95), h * (0.66 + a * 1.00), h * 0.38]],
        h * 0.24, h * 0.02, '#3d3027', '#d9c8a5', 0.06);
    }
    // Claws or nails.
    if (p.clawDetail) for (const { elbow, side } of arms) {
      const wy = -H * p.arms * (s.longArms ? 0.19 : 0.158), wx = side * w * 0.12, wz = H * 0.022;
      for (let f = 0; f < 4; f++) {
        const z = wz + w * (0.175 - f * 0.103) * p.hands, y = wy - H * 0.097 * p.hands, x = wx - side * w * 0.065 * p.hands;
        taper(elbow, m.horn, [[x, y, z], [x - side * w * 0.03, y - H * (beast ? 0.020 : 0.007), z + w * 0.012],
          [x - side * w * (beast ? 0.09 : 0.05), y - H * (beast ? 0.028 : 0.011), z + w * 0.014]], w * 0.030, 0.001, '#4a3b32', '#c9b79a');
      }
    }
    for (const { knee } of legs) {
      const floor = -hip * 0.49;
      if (bull) {
        part(knee, new THREE.CylinderGeometry(w * 0.21, w * 0.29, H * 0.050, 20), m.horn, '#241c18', [0, floor + H * 0.022, w * 0.30]).scale.z = 1.4;
      } else if (p.clawDetail) for (let t = 0; t < 4; t++) {
        const x = fw * (t - 1.5) * 0.105, z = w * 0.16 + fw * (0.47 - Math.abs(t - 1.5) * 0.04);
        taper(knee, m.horn, [[x, floor + H * 0.020, z], [x, floor + H * 0.016, z + w * 0.07], [x, floor + H * 0.004, z + w * 0.11]], w * 0.032, 0.001, '#3a2e27', '#a5937a');
      }
    }
    if (s.spikes && p.featuresVisible) {
      for (let i = 0; i < 6; i++) {
        const y = chest + H * (0.13 - i * 0.047), size = H * (0.050 - i * 0.003) * p.features;
        let z = -w * 2;
        while (z < 0 && sample(0, y, z) > 0) z += 0.008;
        taper(body, m.horn, [[0, y, z + 0.03], [0, y + size * 0.3, z - size * 0.7], [0, y + size * 0.9, z - size]], size * 0.30, 0.003, '#242022', '#8c7d68', 0.04);
      }
    }

    // Loincloth and belt follow the sculpted waist.
    const belt = strap(body, m.gear, sample, [0, hip + H * 0.035, -w * 0.02], [0, 1, 0], w * 1.2, H * 0.014, '#3c261a');
    for (const front of [1, -1]) {
      const edge = belt.reduce((a, b) => Math.abs(b.x) < 0.2 * w && b.z * front > a.z * front ? b : a, new Vector3(0, hip, 0));
      const cloth = new THREE.PlaneGeometry(w * 0.82, H * 0.17, 14, 14), pos = cloth.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const t = 0.5 - pos.getY(i) / (H * 0.17), x = pos.getX(i);
        pos.setXYZ(i, x * (1 + t * 0.12), -t * H * 0.17 - (t > 0.99 ? noise(x * 40, front * 3, 0) * H * 0.025 : 0),
          front * (t * w * 0.14 - Math.pow(x / w, 2) * w * 0.5 + Math.sin(x / w * 14) * t * w * 0.025));
      }
      cloth.computeVertexNormals();
      part(body, cloth, m.gear, (c, v) => c.set('#4d3524').multiplyScalar(0.75 + noise(v.x * 45, v.y * 45, v.z * 45) * 0.5), [0, edge.y, edge.z + front * w * 0.035]);
    }
    if (p.accessory === 'Harness') {
      strap(body, m.gear, sample, [0, chest + H * 0.02, -w * 0.02], [0.75, 1, 0], w * 1.4, H * 0.012, '#35211a');
      part(body, new THREE.TorusGeometry(w * 0.14, w * 0.035, 8, 24), m.metal, '#c89b54', [0, chest + H * 0.022, w * 0.66]);
    }
    if (p.accessory === 'Bracers') for (const { elbow, side } of arms) {
      const wy = -H * p.arms * (s.longArms ? 0.19 : 0.158);
      const cuff = new THREE.CylinderGeometry(aw * 0.235, aw * 0.175, H * 0.070, 24, 1, true);
      part(elbow, cuff, m.gear, (c, v) => c.set(Math.abs(v.y) > H * 0.028 ? '#8a6a3a' : '#3c261a'), [side * w * 0.085, wy * 0.70, H * 0.015]).scale.setScalar(1.12);
    }

    if (p.furStyle !== 'None' && !quality.draft && CreatureGroom.groomable(s)) {
      const headWorld = new Vector3().setFromMatrixPosition(head.matrixWorld);
      const locate = (bone, point) => {
        if (bone === tail) return 'tail';
        if (bone === head) return point.z > headWorld.z + h * 0.35 ? null : 'face';
        if (bull) return bone === body && point.y > chest && point.z < w * 0.2 ? 'mane' : null;
        if (bone !== body) return 'limb';
        return point.y > chest + H * 0.05 ? 'mane' : 'torso';
      };
      groom(mesh, m, p, bones, locate, new Vector3(0, -1, -0.30).normalize(), 15000);
    }
    return { head, tail, limbs, hop: false };
  }

  function animations(body, rig, species) {
    const biped = Boolean(species.biped);
    function clip(name, duration, motion) {
      const times = Array.from({ length: 25 }, (_, i) => i * duration / 24);
      const phases = times.map(t => t / duration * Math.PI * 2);
      const quaternion = new Quaternion();
      const xAxis = new Vector3(1, 0, 0), yAxis = new Vector3(0, 1, 0);
      function turn(node, axis, angle) {
        return new QuaternionKeyframeTrack(node.name + '.quaternion', times, phases.flatMap(phase =>
          node.quaternion.clone().multiply(quaternion.setFromAxisAngle(axis, angle(phase))).toArray()));
      }
      const amplitude = motion === 'run' ? 0.57 : motion === 'walk' ? 0.30 : 0;
      const bob = phase => motion === 'hop' ? Math.max(0, Math.sin(phase)) * 0.19 :
        (1 - Math.cos(phase * 2)) * (motion === 'run' ? 0.052 : motion === 'walk' ? 0.025 : 0.008);
      const tracks = [
        new VectorKeyframeTrack(body.name + '.position', times, phases.flatMap(phase => [0, bob(phase), 0])),
        turn(rig.head, xAxis, phase => Math.sin(phase) * (motion === 'idle' ? 0.045 : 0.10))
      ];
      if (rig.tail) tracks.push(turn(rig.tail, yAxis, phase => Math.sin(phase) * 0.29));
      for (const limb of rig.limbs) {
        const offset = motion === 'run' && !biped
          ? (limb.front ? 0.9 : -0.9) + (limb.phase < 0 ? 0.69 : 0)
          : limb.phase < 0 ? Math.PI : 0;
        tracks.push(turn(limb.axis, xAxis, phase => motion === 'hop' ? Math.sin(phase + (limb.front ? 0.8 : -0.55)) * 0.50 :
          Math.sin(phase + offset) * amplitude * (biped && limb.front ? 0.72 : 1)));
        tracks.push(turn(limb.knee, xAxis, phase => {
          const lift = Math.max(0, Math.sin(phase + (motion === 'hop' ? 0 : offset)));
          const bend = motion === 'hop' ? 0.66 : amplitude * 0.94;
          return lift * bend * (biped && limb.front ? -1 : 1);
        }));
      }
      return new AnimationClip(name, duration, tracks);
    }
    function inspectionPose(name, kind) {
      const wide = kind === 'wide', sit = kind === 'sit';
      const duration = 1;
      const times = [0, duration];
      const tracks = [];
      const x = new Vector3(1, 0, 0), z = new Vector3(0, 0, 1);
      const rotation = (node, pitch, spread = 0) => node.quaternion.clone()
        .multiply(new Quaternion().setFromAxisAngle(z, spread))
        .multiply(new Quaternion().setFromAxisAngle(x, pitch));
      const add = (node, q) => tracks.push(new QuaternionKeyframeTrack(node.name + '.quaternion', times, [...q.toArray(), ...q.toArray()]));
      const bodyRotation = rotation(body, sit ? -0.20 : biped && !wide ? 0.12 : 0);
      let support = Infinity;
      for (const limb of rig.limbs) {
        const arm = biped && limb.front;
        const side = Math.sign(limb.axis.position.x);
        const pitch = wide ? (arm ? -0.05 : 0) : sit
          ? (limb.front ? 0.18 : -1.14) : arm ? -0.28 : limb.front ? -0.44 : -0.53;
        const hinge = wide ? 0 : sit
          ? (limb.front ? 0.07 : 1.45) : arm ? -0.30 : limb.front ? 0.90 : 1.04;
        const upper = rotation(limb.axis, pitch, wide ? side * (arm ? 0.29 : 0.22) : 0);
        const lower = rotation(limb.knee, hinge);
        add(limb.axis, upper);
        add(limb.knee, lower);
        if (arm) continue;
        const kneeAtRest = limb.axis.position.y + limb.knee.position.y;
        const foot = new Vector3(0, -kneeAtRest, biped ? 0 : -limb.knee.position.z);
        foot.applyQuaternion(lower).add(limb.knee.position).applyQuaternion(upper)
          .add(limb.axis.position).applyQuaternion(bodyRotation);
        support = Math.min(support, foot.y);
      }
      add(body, bodyRotation);
      add(rig.head, rotation(rig.head, wide ? 0.03 : sit ? 0.16 : -0.11));
      if (rig.tail) add(rig.tail, rotation(rig.tail, sit ? -0.14 : wide ? 0 : 0.10));
      const ground = Number.isFinite(support) ? -support : 0;
      tracks.push(new VectorKeyframeTrack(body.name + '.position', times, [0, ground, 0, 0, ground, 0]));
      const result = new AnimationClip(name, duration, tracks);
      result.inspectionPose = true;
      return result;
    }

    const clips = [clip('Idle', 2.8, 'idle'), clip('Walk', 1.15, 'walk'),
      rig.hop ? clip('Hop', 0.62, 'hop') : clip('Run', 0.66, 'run'),
      inspectionPose('Pose · Wide stance', 'wide'), inspectionPose('Pose · Crouch', 'crouch')];
    if (naturalAnimal(species) && !species.hooves) clips.push(inspectionPose('Pose · Sit', 'sit'));
    return clips;
  }

  function build(profile) {
    const s = species[profile.species];
    const root = new Group();
    root.name = 'Creature';
    root.userData = { creatureName: profile.name, species: s.label, profileVersion: 1 };
    const body = joint(root, 'BodyMotion', 0, 0, 0);
    const m = materials(profile, s);
    const rig = s.biped ? biped(root, body, profile, s, m) : quadruped(root, body, profile, s, m);
    root.scale.setScalar(profile.scale);
    return { root, clips: animations(body, rig, s) };
  }

  const markingsFor = s => naturalAnimal(s) ? ['Natural', 'Solid', 'Saddle', 'Patches', 'Spots'] : ['Natural', 'Solid'];
  const gearFor = s => s.biped ? ['None', 'Bracers', 'Harness'] : ['None', 'Collar'];
  const hasFeatures = s => Boolean(s.tusks || s.antlers || s.horned || s.goatHorns || s.spikes || s.ridge);
  return { species, ranges, applies, quality, defaults, build, randomizeProportions, markingsFor, gearFor, hasFeatures };
})();
