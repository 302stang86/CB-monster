'use strict';

// Upright creatures on the same skeleton and bone names as CB-human (Character Studio),
// so its motion library (Quaternius, CC0) plays on every one of them.
window.CreatureHumanoid = (() => {
  const { Vector3, Color, Quaternion, Euler, Bone, AnimationClip, QuaternionKeyframeTrack, VectorKeyframeTrack } = THREE;
  const DEG = Math.PI / 180;

  // Same definition as CB-human: euler = sg * (degrees + off), applied in the order ord.
  const BONES = [];
  const core = (n, p) => ({ n, p, ord: 'YXZ', sg: [1, 1, -1], off: [0, 0, 0] });
  BONES[0] = core('Hips', -1); BONES[1] = core('Spine', 0); BONES[2] = core('Chest', 1); BONES[3] = core('Neck', 2); BONES[4] = core('Head', 3);
  const FINGERS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
  const IDX = { L: { c: 5, u: 6, f: 7, h: 8, t: 13, s: 14, ft: 15 }, R: { c: 9, u: 10, f: 11, h: 12, t: 16, s: 17, ft: 18 } };
  for (const [sd, s] of [['L', 1], ['R', -1]]) {
    const o = IDX[sd];
    const def = (i, n, p, ord, sg, off = [0, 0, 0]) => { BONES[i] = { n: n + '_' + sd, p, ord, sg, off }; };
    def(o.c, 'Clavicle', 2, 'ZYX', [s, -s, s]); def(o.u, 'UpperArm', o.c, 'ZYX', [s, -s, s], [0, 0, -90]);
    def(o.f, 'ForeArm', o.u, 'ZYX', [s, -s, s]); def(o.h, 'Hand', o.f, 'ZYX', [s, -s, s]);
    def(o.t, 'Thigh', 0, 'XZY', [-1, s, s]); def(o.s, 'Shin', o.t, 'XZY', [1, s, s]); def(o.ft, 'Foot', o.s, 'XZY', [1, s, s]);
    const base = sd === 'L' ? 19 : 34;
    FINGERS.forEach((name, f) => {
      for (let k = 0; k < 3; k++) def(base + f * 3 + k, name + '_' + (k + 1), k ? base + f * 3 + k - 1 : o.h,
        f === 0 ? 'XYZ' : 'ZYX', f === 0 ? [1, -s, s] : [s, -s, -s]);
    });
  }

  // How each body carries the shared motions: stoop (degrees) and how far the arms
  // and legs are held out so they clear a heavy torso.
  const CARRY = {
    orc: { hunch: 8, arms: 9, legs: 2 }, ogre: { hunch: 11, arms: 17, legs: 4 }, goblin: { hunch: 16, arms: 6, legs: 3 },
    troll: { hunch: 20, arms: 13, legs: 3 }, werewolf: { hunch: 18, arms: 9, legs: 3 }, lizardfolk: { hunch: 12, arms: 8, legs: 3 },
    cyclops: { hunch: 6, arms: 14, legs: 4 }, minotaur: { hunch: 7, arms: 14, legs: 4 }
  };

  function build(kit, root, body, p, s, m) {
    const { joint, part, taper, strap, skin, ear, eyeball, lids, painter, groom, quality, tone, mixed } = kit;
    const { noise, clamp } = CreatureSculpt;
    const H = s.stature, w = H * 0.152 * p.bulk * s.bulk, h = H * 0.099 * p.head;
    const sw = p.shoulders, aw = w * p.armWidth, lw = w * p.legWidth * 1.10, fw = w * p.paws, hd = w * p.hands;
    const Wc = w * p.chest, hw = p.headWidth, mz = p.muzzleSize;
    const ankle = H * 0.045, thighLen = H * 0.21 * p.legs, hip = ankle + thighLen * 2, tb = p.body;
    const chest = hip + H * 0.215 * tb;                       // Sternum height used by the sculpt.
    const upperLen = H * p.arms * (s.longArms ? 0.198 : 0.170), foreLen = H * p.arms * (s.longArms ? 0.180 : 0.152);
    const shoulderX = w * 1.02 * sw * (0.5 + 0.5 * p.chest), shoulderY = hip + H * 0.275 * tb;
    const handLen = H * 0.052 * p.hands;

    // Joint positions in the T-pose.
    const J = [];
    const V = (x, y, z) => new Vector3(x, y, z);
    J[0] = V(0, hip, 0); J[1] = V(0, hip + H * 0.085 * tb, 0); J[2] = V(0, hip + H * 0.170 * tb, -w * 0.03);
    J[3] = V(0, hip + H * 0.300 * tb, 0); J[4] = V(0, hip + H * 0.300 * tb + H * (0.066 + 0.07 * (p.neck - 1)), H * 0.028);
    for (const [sd, side] of [['L', 1], ['R', -1]]) {
      const o = IDX[sd];
      J[o.c] = V(side * w * 0.22, shoulderY - H * 0.012, 0);
      J[o.u] = V(side * shoulderX, shoulderY, -w * 0.03);
      J[o.f] = V(side * (shoulderX + upperLen), shoulderY, -w * 0.05);
      J[o.h] = V(side * (shoulderX + upperLen + foreLen), shoulderY, -w * 0.02);
      J[o.t] = V(side * w * 0.44 * p.stance, hip, 0);
      J[o.s] = V(J[o.t].x, hip - thighLen, 0.012);
      J[o.ft] = V(J[o.t].x, ankle, -0.004);
      const base = sd === 'L' ? 19 : 34;
      const digit = (f, start, dir, lengths) => {
        const at = start.clone();
        for (let k = 0; k < 3; k++) { J[base + f * 3 + k] = at.clone(); at.addScaledVector(dir, lengths[k]); }
        return at;
      };
      const palm = J[o.h];
      digit(0, palm.clone().add(V(side * handLen * 0.30, -hd * 0.04, hd * 0.20)), V(side * 0.72, -0.20, 0.66).normalize(), [handLen * 0.36, handLen * 0.30, handLen * 0.24]);
      for (let f = 1; f < 5; f++) {
        const z = hd * [0, 0.19, 0.035, -0.12, -0.12][f], len = handLen * [0, 0.90, 1.0, 0.90, 0.90][f];
        digit(f, palm.clone().add(V(side * handLen * 0.92, 0, z)), V(side, 0, z / hd * 0.14).normalize(), [len * 0.42, len * 0.32, len * 0.28]);
      }
    }

    const bones = BONES.map(d => { const b = new Bone(); b.name = d.n; b.rotation.order = d.ord; return b; });
    BONES.forEach((d, i) => {
      (d.p >= 0 ? bones[d.p] : body).add(bones[i]);
      bones[i].position.copy(J[i]); if (d.p >= 0) bones[i].position.sub(J[d.p]);
    });
    const [hips, spine, chestBone, neckBone, head] = bones;
    let tail;
    if (s.tailForm) { tail = joint(hips, 'Tail', 0, H * 0.035, -w * 0.46); bones.push(tail); }
    root.updateMatrixWorld(true);

    const S = CreatureSculpt.create();
    const k = H * 0.028, fine = H * 0.012;
    // Sculpt positions are given in body space and converted to the owning bone's space.
    const rel = (bone, v) => { const o = new Vector3().setFromMatrixPosition(bone.matrixWorld); return [v[0] - o.x, v[1] - o.y, v[2] - o.z]; };
    const ball = (bone, c, r, paint = 'coat', blend = k) => S.add(S.ball(bone, rel(bone, c), r), paint, blend);
    const cone = (bone, a, b, ra, rb, paint = 'coat', blend = k) => S.add(S.cone(bone, rel(bone, a), rel(bone, b), ra, rb), paint, blend);

    // Torso: hips, waist, rib cage, chest, back and shoulder slope.
    ball(hips, [0, hip + H * 0.012, -w * 0.04], [w * 0.68 * p.hips, H * 0.075, w * 0.50 * p.hips]);
    ball(spine, [0, hip + H * 0.100 * tb, w * 0.01], [w * 0.62 * p.belly, H * 0.115 * tb, w * 0.52 * p.belly]);
    ball(chestBone, [0, chest + H * 0.012, -w * 0.04], [Wc * 0.90, H * 0.125 * (0.5 + 0.5 * p.chest), Wc * 0.66]);
    for (const [sd, side] of [['L', 1], ['R', -1]]) {
      const o = IDX[sd];
      ball(chestBone, [side * Wc * 0.38, chest + H * 0.040, Wc * 0.30], [Wc * 0.46, H * 0.052, Wc * 0.30], 'coat', fine * 1.4);
      ball(chestBone, [side * w * 0.55 * sw, chest - H * 0.010, -w * 0.22], [w * 0.40, H * 0.105, w * 0.34]);
      cone(bones[o.c], [side * w * 0.18, J[3].y - H * 0.018, -w * 0.12], [side * shoulderX * 0.90, shoulderY + H * 0.008, -w * 0.05], w * 0.21 * p.neckWidth, w * 0.22);
      ball(hips, [side * w * 0.33, hip - H * 0.008, -w * 0.28], [w * 0.36 * p.hips, H * 0.060 * p.hips, w * 0.34 * p.hips], 'coat', k * 0.7);
      for (let row = 0; row < 3; row++) ball(row ? spine : hips, [side * w * 0.17, hip + H * (0.055 + row * 0.040) * tb, w * (0.40 + 0.06 * (p.belly - 1))], [w * 0.17, H * 0.021, w * 0.09], 'under', fine * 1.5);
    }
    S.stain(S.cone(spine, rel(spine, [0, hip + H * 0.05, w * 0.55]), rel(spine, [0, chest + H * 0.07, w * 0.64]), H * 0.004, H * 0.004), new Color('#2b2a22'), H * 0.008, 0.2);
    cone(neckBone, [0, J[3].y - H * 0.025, -w * 0.07], [0, J[4].y - h * 0.20, J[4].z - h * 0.20], w * 0.34 * p.neckWidth, h * 0.54 * p.neckWidth);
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


    // Arms: deltoid, upper arm, forearm.
    for (const [sd, side] of [['L', 1], ['R', -1]]) {
      const o = IDX[sd], a = J[o.u], e = J[o.f], wr = J[o.h];
      const along = (from, to, t, dy = 0, dz = 0) => [from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t + dy, from.z + (to.z - from.z) * t + dz];
      ball(bones[o.u], along(a, e, 0.10, H * 0.004), [H * 0.056, aw * 0.33, aw * 0.33], 'coat', k * 0.8);
      cone(bones[o.u], [a.x, a.y, a.z], [e.x, e.y, e.z], aw * 0.27, aw * 0.19, 'coat', fine * 1.5);
      ball(bones[o.u], along(a, e, 0.52, -aw * 0.02, w * 0.05), [upperLen * 0.30, aw * 0.27, aw * 0.27], 'coat', fine * 2);
      ball(bones[o.u], along(a, e, 0.42, aw * 0.03, -w * 0.06), [upperLen * 0.30, aw * 0.24, aw * 0.24], 'coat', fine * 2);
      const mid = along(e, wr, 0.30);
      cone(bones[o.f], [e.x, e.y, e.z], mid, aw * 0.20, aw * 0.265, 'coat', fine);
      cone(bones[o.f], mid, [wr.x, wr.y, wr.z], aw * 0.265, aw * 0.125, 'coat', fine);
    }
    // Legs and feet.
    for (const [sd, side] of [['L', 1], ['R', -1]]) {
      const o = IDX[sd], t = J[o.t], kn = J[o.s], an = J[o.ft];
      cone(bones[o.t], [t.x, t.y - H * 0.008, t.z], [kn.x, kn.y, kn.z], lw * 0.35, lw * 0.20, 'coat', k * 0.7);
      ball(bones[o.t], [t.x + side * w * 0.03, hip - thighLen * 0.42, w * 0.07], [lw * 0.29, thighLen * 0.40, lw * 0.29], 'coat', fine * 2);
      ball(bones[o.s], [kn.x, kn.y, w * 0.05], [lw * 0.19, H * 0.026, lw * 0.20], 'coat', fine);
      cone(bones[o.s], [kn.x, kn.y, kn.z], [an.x, an.y, an.z], lw * 0.19, lw * 0.115, 'coat', fine);
      ball(bones[o.s], [kn.x + side * w * 0.02, kn.y - thighLen * 0.30, -w * 0.09], [lw * 0.21, thighLen * 0.28, lw * 0.22], 'coat', fine * 2);
      cone(bones[o.ft], [an.x, an.y, an.z], [an.x, H * 0.026, w * 0.04], lw * 0.125, lw * 0.16, 'coat', fine);
      ball(bones[o.ft], [an.x, H * 0.022, w * 0.16], [fw * (bull ? 0.22 : 0.23), H * 0.030 * p.paws, fw * 0.42], 'coat', fine * 1.5);
      if (!bull) for (let toe = 0; toe < 4; toe++) ball(bones[o.ft], [an.x + fw * (toe - 1.5) * 0.105, H * 0.014, w * 0.16 + fw * (0.39 - Math.abs(toe - 1.5) * 0.04)],
        [fw * 0.058, H * 0.015, fw * 0.11], 'coat', fine * 0.25);
    }
    if (tail) {
      const reach = H * (lizard ? 0.55 : 0.36) * p.tail;
      const a = [0, -reach * 0.28, -reach * 0.45], b = [0, -reach * 0.46, -reach * 0.95];
      S.add(S.cone(tail, [0, 0, w * 0.12], a, w * 0.27 * p.tailWidth, w * (wolf ? 0.26 : 0.17) * p.tailWidth), 'coat', k);
      S.add(S.cone(tail, a, b, w * (wolf ? 0.26 : 0.17) * p.tailWidth, w * 0.045), wolf ? 'mane' : 'coat', fine * 2);
    }

    const paint = painter(p, s, { torsoY: chest, T: H * 0.13, length: w, width: w, h, headY: J[4].y });
    const cell = quality.draft ? H / 90 : clamp(H / 185, 0.0075, 0.015);
    const { geometry, sample } = S.mesh(cell, bones, paint, H * (lizard ? 0.0042 : 0.0026));
    const mesh = skin(root, m.coat, geometry, bones);

    // Hands are sculpted on a finer grid so the fingers stay separate and bend on their own.
    for (const [sd, side] of [['L', 1], ['R', -1]]) {
      const o = IDX[sd], base = sd === 'L' ? 19 : 34, G = CreatureSculpt.create(), wr = J[o.h];
      const gr = (bone, v) => rel(bone, [v.x, v.y, v.z]);
      const seg = (bone, a, b, ra, rb, blend) => G.add(G.cone(bone, gr(bone, a), gr(bone, b), ra, rb), 'coat', blend);
      seg(bones[o.f], wr.clone().add(V(-side * H * 0.030, 0, 0)), wr, aw * 0.135, aw * 0.125, fine);
      G.add(G.ball(bones[o.h], gr(bones[o.h], wr.clone().add(V(side * handLen * 0.48, 0, hd * 0.015))), [handLen * 0.56, hd * 0.105, hd * 0.235]), 'coat', fine);
      for (let f = 0; f < 4; f++) {
        const r = hd * (f ? 0.066 : 0.088);
        for (let j = 0; j < 3; j++) {
          const at = J[base + f * 3 + j];
          const next = j < 2 ? J[base + f * 3 + j + 1] : at.clone().add(at.clone().sub(J[base + f * 3 + j - 1]).multiplyScalar(0.85));
          seg(bones[base + f * 3 + j], at, next, r * (1 - j * 0.14), r * (0.86 - j * 0.14), j || !f ? fine * 0.28 : fine * 0.7);
          if (p.clawDetail && j === 2) {
            const d = next.clone().sub(at).normalize(), tip = next.clone().addScaledVector(d, handLen * (beast ? 0.24 : 0.09)).add(V(0, -handLen * (beast ? 0.12 : 0.02), 0));
            taper(bones[base + f * 3 + j], m.horn, [gr(bones[base + f * 3 + j], next.clone().addScaledVector(d, -r * 0.8)), gr(bones[base + f * 3 + j], next), gr(bones[base + f * 3 + j], tip)],
              r * 0.46, 0.001, '#4a3b32', '#c9b79a');
          }
        }
      }
      const hand = G.mesh(quality.draft ? H / 180 : H / 420, bones, paint, H * 0.0008, 0.006);
      skin(root, m.coat, hand.geometry, bones).name = 'Hand_' + sd + '_skin';
    }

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

    for (const sd of ['L', 'R']) {
      const o = IDX[sd], foot = bones[o.ft];
      if (bull) {
        part(foot, new THREE.CylinderGeometry(w * 0.21, w * 0.29, H * 0.050, 20), m.horn, '#241c18', [0, -ankle + H * 0.025, w * 0.20]).scale.z = 1.4;
      } else if (p.clawDetail) for (let t = 0; t < 4; t++) {
        const x = fw * (t - 1.5) * 0.105, z = w * 0.16 + fw * (0.47 - Math.abs(t - 1.5) * 0.04), y = -ankle;
        taper(foot, m.horn, [[x, y + H * 0.020, z], [x, y + H * 0.016, z + w * 0.07], [x, y + H * 0.004, z + w * 0.11]], w * 0.032, 0.001, '#3a2e27', '#a5937a');
      }
    }
    // Rigid gear is laid out in body space, then carried by one bone.
    const carried = bone => {
      const group = new THREE.Group();
      group.position.setFromMatrixPosition(bone.matrixWorld).negate();
      bone.add(group);
      return group;
    };
    const onChest = carried(chestBone), onHips = carried(hips);
    if (s.spikes && p.featuresVisible) {
      for (let i = 0; i < 6; i++) {
        const y = chest + H * (0.11 - i * 0.043), size = H * (0.050 - i * 0.003) * p.features;
        let z = -w * 2;
        while (z < 0 && sample(0, y, z) > 0) z += 0.008;
        taper(i < 4 ? onChest : onHips, m.horn, [[0, y, z + 0.03], [0, y + size * 0.3, z - size * 0.7], [0, y + size * 0.9, z - size]], size * 0.30, 0.003, '#242022', '#8c7d68', 0.04);
      }
    }
    // Loincloth and belt follow the sculpted waist.
    const belt = strap(onHips, m.gear, sample, [0, hip + H * 0.035, -w * 0.02], [0, 1, 0], w * 1.2, H * 0.014, '#3c261a');
    for (const front of [1, -1]) {
      const edge = belt.reduce((a, b) => Math.abs(b.x) < 0.2 * w && b.z * front > a.z * front ? b : a, new Vector3(0, hip, 0));
      const cloth = new THREE.PlaneGeometry(w * 0.82, H * 0.17, 14, 14), pos = cloth.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const t = 0.5 - pos.getY(i) / (H * 0.17), x = pos.getX(i);
        pos.setXYZ(i, x * (1 + t * 0.12), -t * H * 0.17 - (t > 0.99 ? noise(x * 40, front * 3, 0) * H * 0.025 : 0),
          front * (t * w * 0.14 - Math.pow(x / w, 2) * w * 0.5 + Math.sin(x / w * 14) * t * w * 0.025));
      }
      cloth.computeVertexNormals();
      part(onHips, cloth, m.gear, (c, v) => c.set('#4d3524').multiplyScalar(0.75 + noise(v.x * 45, v.y * 45, v.z * 45) * 0.5), [0, edge.y, edge.z + front * w * 0.035]);
    }
    if (p.accessory === 'Harness') {
      strap(onChest, m.gear, sample, [0, chest + H * 0.02, -w * 0.02], [0.75, 1, 0], w * 1.4, H * 0.012, '#35211a');
      part(onChest, new THREE.TorusGeometry(w * 0.14, w * 0.035, 8, 24), m.metal, '#c89b54', [0, chest + H * 0.022, w * 0.66]);
    }
    if (p.accessory === 'Bracers') for (const [sd, side] of [['L', 1], ['R', -1]]) {
      const cuff = new THREE.CylinderGeometry(aw * 0.235, aw * 0.175, H * 0.070, 24, 1, true);
      cuff.rotateZ(side * Math.PI / 2);
      part(bones[IDX[sd].f], cuff, m.gear, (c, v) => c.set(Math.abs(v.x) > H * 0.028 ? '#8a6a3a' : '#3c261a'), [side * foreLen * 0.66, 0, 0]).scale.setScalar(1.1);
    }

    if (p.furStyle !== 'None' && !quality.draft && CreatureGroom.groomable(s)) {
      const headWorld = new Vector3().setFromMatrixPosition(head.matrixWorld);
      const locate = (bone, point) => {
        if (bone === tail) return 'tail';
        if (bone === head) return point.z > headWorld.z + h * 0.35 ? null : 'face';
        const torso = bone === hips || bone === spine || bone === chestBone || bone === neckBone || /^Clavicle/.test(bone.name);
        if (bull) return torso && point.y > chest && point.z < w * 0.2 ? 'mane' : null;
        if (!torso) return 'limb';
        return point.y > chest + H * 0.05 ? 'mane' : 'torso';
      };
      groom(mesh, m, p, bones, locate, new Vector3(0, -1, -0.30).normalize(), 15000);
    }
    return { head, tail, limbs: [], hop: false, humanoid: true, bones, hip, carry: CARRY[p.species] || CARRY.orc };
  }

  // Turns the shared motion library into clips for one body.
  function clips(body, rig, species) {
    const { bones, hip, carry } = rig;
    const q = new Quaternion(), euler = new Euler();
    const added = {
      Spine: [0, carry.hunch * 0.45, 0], Chest: [0, carry.hunch * 0.55, 0], Neck: [0, -carry.hunch * 0.50, 0], Head: [0, -carry.hunch * 0.45, 0],
      UpperArm_L: [0, 0, carry.arms], UpperArm_R: [0, 0, carry.arms], Thigh_L: [0, 0, carry.legs], Thigh_R: [0, 0, carry.legs], Foot_L: [0, 0, -carry.legs], Foot_R: [0, 0, -carry.legs]
    };
    // Semantic component 1 of the torso is its forward bend, matching CB-human's posture controls.
    for (const n of ['Spine', 'Chest', 'Neck', 'Head']) added[n] = [added[n][1], 0, 0];
    const rotation = (i, deg) => {
      const d = BONES[i], a = added[d.n] || [0, 0, 0];
      euler.set(...[0, 1, 2].map(k => d.sg[k] * (deg[k] + a[k] + d.off[k]) * DEG), d.ord);
      return q.setFromEuler(euler).toArray();
    };
    const make = (name, dur, keys) => {
      const times = keys.map(k => k[0]);
      const tracks = BONES.map((d, i) => new QuaternionKeyframeTrack(d.n + '.quaternion', times, keys.flatMap(k => rotation(i, k[2].slice(i * 3, i * 3 + 3)))));
      tracks.push(new VectorKeyframeTrack('Hips.position', times, keys.flatMap(([, root]) =>
        [bones[0].position.x + root[0] * hip, bones[0].position.y + root[1] * hip, bones[0].position.z + root[2] * hip])));
      if (rig.tail) tracks.push(new QuaternionKeyframeTrack('Tail.quaternion', times, times.flatMap(t =>
        q.setFromEuler(euler.set(0, Math.sin(t / dur * Math.PI * 2) * (name === 'Idle' ? 0.18 : 0.30), 0, 'XYZ')).toArray())));
      return new AnimationClip(name, dur, tracks);
    };
    const short = { Idle_Loop: 'Idle', Walk_Loop: 'Walk', Jog_Fwd_Loop: 'Run' };
    const order = [...Object.keys(short), ...Object.keys(MOTION_DATA).filter(id => !short[id])];
    const result = order.map(id => make(short[id] || MOTION_DATA[id].label, MOTION_DATA[id].dur, MOTION_DATA[id].keys));
    const rest = BONES.flatMap(d => d.off.map(v => -v));
    const t = make('Pose · T-pose', 1, [[0, [0, 0, 0], rest], [1, [0, 0, 0], rest]]);
    t.inspectionPose = true;
    return [...result, t];
  }

  return { build, clips, BONES };
})();
