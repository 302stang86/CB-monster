'use strict';

// Upright creatures on the same skeleton and bone names as CB-human (Character Studio),
// so its motion library (Quaternius, CC0) plays on every one of them.
// Extra anatomy (more arms, tentacles, a sixth finger, tail segments) adds bones after the
// shared ones. Extra bones copy the motion of a shared bone, or sway on their own.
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

  // Arm styles: length of the upper arm and forearm, thickness and finger length.
  const STYLES = {
    Humanoid: { upper: 1, fore: 1, wid: 1, fing: 1 },
    Spindly: { upper: 1.45, fore: 1.55, wid: 0.5, fing: 1.8 },
    Tentacle: { upper: 1, fore: 1, wid: 1, fing: 1 },
    Scythe: { upper: 1, fore: 1.25, wid: 0.8, fing: 1 }
  };
  const TENTACLE_SEGMENTS = 4;

  // Where the eyes sit on the face. x is across, y is up, both in head heights; k scales the eye.
  function eyePattern(n, layout) {
    const out = [];
    if (!n) return { eyes: out, yaw: 0.31 };
    const pairs = Math.floor(n / 2), odd = n % 2, step = n > 6 ? 0.17 : 0.21;
    const small = n <= 2 ? 1 : Math.max(0.55, 1.12 - 0.07 * n);
    let yaw = 0.31;
    if (layout === 'Row') {
      const span = Math.min(0.66, 0.2 + n * 0.1);
      for (let i = 0; i < n; i++) out.push({ x: n === 1 ? 0 : -span + 2 * span * i / (n - 1), y: 0.14, k: n === 1 ? 2 : small });
    } else if (layout === 'Column') {
      const gap = Math.min(0.22, 0.62 / Math.max(1, n - 1));
      for (let i = 0; i < n; i++) out.push({ x: 0, y: 0.50 - i * gap, k: n === 1 ? 2 : small });
    } else if (layout === 'Cluster') {
      const rows = [{ x: 0.26, y: 0.10, k: 1 }, { x: 0.12, y: 0.30, k: 0.72 }, { x: 0.46, y: 0.24, k: 0.5 }, { x: 0.30, y: 0.42, k: 0.45 }];
      if (n === 1) out.push({ x: 0, y: 0.20, k: 2 });
      else {
        for (let r = 0; r < pairs; r++) { out.push({ x: -rows[r % 4].x, y: rows[r % 4].y, k: rows[r % 4].k }, { x: rows[r % 4].x, y: rows[r % 4].y, k: rows[r % 4].k }); }
        if (odd) out.push({ x: 0, y: 0.5, k: 0.6 });
      }
    } else {
      const wide = layout === 'Wide-set';
      if (wide) yaw = 0.92;
      if (n === 1) out.push({ x: 0, y: 0.20, k: 2 });
      else {
        for (let r = 0; r < pairs; r++) {
          const x = (wide ? 0.50 : 0.33) * (1 - 0.1 * r), k = Math.max(0.5, small - 0.05 * r);
          out.push({ x: -x, y: 0.14 + r * step, k }, { x, y: 0.14 + r * step, k });
        }
        if (odd) out.push({ x: 0, y: 0.14 + pairs * step, k: small * 0.9 });
      }
    }
    return { eyes: out, yaw };
  }

  const EAR_KINDS = { Pointed: 'point', Leaf: 'leaf', Round: 'round', 'Long drooping': 'flop', Folded: 'fold' };

  function build(kit, root, body, p, s, m) {
    const { part, taper, strap, skin, ear, eyeball, lids, painter, groom, quality, tone, mixed } = kit;
    const { noise, clamp } = CreatureSculpt;
    const H = s.stature, w = H * 0.152 * p.bulk * s.bulk, h = H * 0.099 * p.head;
    const sw = p.shoulders, lw = w * p.legWidth * 1.10, fw = w * p.paws;
    const Wc = w * p.chest, hw = p.headWidth, mz = p.muzzleSize;
    const ankle = H * 0.045, thighLen = H * 0.21 * p.legs, hip = ankle + thighLen * 2, tb = p.body;
    const chest = hip + H * 0.215 * tb;                       // Sternum height used by the sculpt.
    const shoulderX = w * 1.02 * sw * (0.5 + 0.5 * p.chest), shoulderY = hip + H * 0.275 * tb;
    const wolf = s.muzzleForm === 'wolf', lizard = s.muzzleForm === 'lizard', bull = s.horned, beast = wolf || lizard || bull;
    const V = (x, y, z) => new Vector3(x, y, z);

    // Bones: the shared ones first, then whatever this anatomy adds.
    const defs = BONES.slice();
    const J = [];
    const addDef = (def, pos) => { defs.push(def); J[defs.length - 1] = pos; return defs.length - 1; };

    J[0] = V(0, hip, 0); J[1] = V(0, hip + H * 0.085 * tb, 0); J[2] = V(0, hip + H * 0.170 * tb, -w * 0.03);
    J[3] = V(0, hip + H * 0.300 * tb, 0); J[4] = V(0, hip + H * 0.300 * tb + H * (0.066 + 0.07 * (p.neck - 1)), H * 0.028);
    for (const [sd, side] of [['L', 1], ['R', -1]]) {
      const o = IDX[sd];
      J[o.c] = V(side * w * 0.22, shoulderY - H * 0.012, 0);
      J[o.t] = V(side * w * 0.44 * p.stance, hip, 0);
      J[o.s] = V(J[o.t].x, hip - thighLen, 0.012);
      J[o.ft] = V(J[o.t].x, ankle, -0.004);
    }

    // Arms: each arm is described first (lengths, digits, joints), then given bones.
    const pairs = p.armSet === '6 arms' ? 3 : p.armSet === '4 arms' ? 2 : 1;
    const arms = [];
    for (let pair = 0; pair < pairs; pair++) for (const [sd, side] of [['L', 1], ['R', -1]]) arms.push(describeArm(sd, side, pair));

    function describeArm(sd, side, pair) {
      const o = IDX[sd], ps = pair ? p.extraArmScale : 1;
      const style = pair && p.armStyleExtra !== 'Same as above' ? p.armStyleExtra : p['armStyle' + sd];
      const st = STYLES[style];
      const len = p['armLen' + sd] * ps, hand = p['hand' + sd] * ps;
      const upperLen = H * p.arms * (s.longArms ? 0.198 : 0.170) * len * st.upper;
      const foreLen = H * p.arms * (s.longArms ? 0.180 : 0.152) * len * st.fore;
      const aw = w * p.armWidth * p['armWidth' + sd] * ps * st.wid;
      const hd = w * p.hands * hand, handLen = H * 0.052 * p.hands * hand;
      const sx = pair ? shoulderX * 0.80 : shoulderX, sy = shoulderY - pair * H * 0.098 * p.extraArmSpacing;
      const U = V(side * sx, sy, -w * 0.03), E = V(side * (sx + upperLen), sy, -w * 0.05), W = V(side * (sx + upperLen + foreLen), sy, -w * 0.02);
      const arm = { sd, side, pair, style, st, o, ps, upperLen, foreLen, aw, hd, handLen, U, E, W, sy, sx, digits: [], tent: [] };
      if (style === 'Tentacle') {
        const seg = foreLen * 0.78 * p.tentacleLength;
        for (let k = 0; k <= TENTACLE_SEGMENTS; k++) arm.tent.push(W.clone().add(V(side * seg * k, 0, 0)));
        arm.seg = seg;
        return arm;
      }
      if (style === 'Scythe') return arm;
      // Digits: a thumb, then the fingers spread evenly across the palm.
      const nf = p['fingers' + sd], fl = p.fingerLen * st.fing, palm = W;
      if (p.thumbs) arm.digits.push({
        thumb: true, slot: 0, r: hd * 0.088, lens: [handLen * 0.36 * (0.6 + 0.4 * fl), handLen * 0.30 * (0.6 + 0.4 * fl), handLen * 0.24 * (0.6 + 0.4 * fl)],
        start: palm.clone().add(V(side * handLen * 0.30, -hd * 0.04, hd * 0.20)), dir: V(side * 0.72, -0.20, 0.66).normalize()
      });
      const sp = nf > 1 ? Math.min(0.155, 0.40 / (nf - 1)) : 0, rf = hd * (nf > 1 ? Math.min(0.066, sp * 0.44) : 0.066);
      for (let i = 0; i < nf; i++) {
        const zf = 0.035 + ((nf - 1) / 2 - i) * sp, z = hd * zf;
        const len = handLen * (1 - 0.1 * Math.abs(i - (nf - 1) / 2) * 2 / Math.max(1, nf - 1)) * fl;
        arm.digits.push({
          thumb: false, slot: i < 4 ? i + 1 : 5, r: rf, lens: [len * 0.42, len * 0.32, len * 0.28],
          start: palm.clone().add(V(side * handLen * 0.92, 0, z)), dir: V(side, 0, zf * 0.14).normalize()
        });
      }
      return arm;
    }

    // Joints and bones for every arm.
    const TILT = 22;   // Degrees that the extra arms are held out from the body.
    for (const a of arms) {
      const { o, sd, side, pair } = a, base = sd === 'L' ? 19 : 34;
      const sgn = side;
      let u, f, hnd;
      if (!pair) {
        J[o.u] = a.U; J[o.f] = a.E; J[o.h] = a.W;
        u = o.u; f = o.f; hnd = o.h;
        // Every shared finger bone needs a rest position, used or not.
        for (let slot = 0; slot < 5; slot++) {
          const thumb = !slot, z = a.hd * [0, 0.19, 0.035, -0.12, -0.12][slot], len = a.handLen * [0, 0.9, 1, 0.9, 0.9][slot];
          const start = thumb ? a.W.clone().add(V(side * a.handLen * 0.30, -a.hd * 0.04, a.hd * 0.20)) : a.W.clone().add(V(side * a.handLen * 0.92, 0, z));
          const dir = thumb ? V(side * 0.72, -0.20, 0.66).normalize() : V(side, 0, z / a.hd * 0.14).normalize();
          const lens = thumb ? [0.36, 0.30, 0.24].map(v => v * a.handLen) : [0.42, 0.32, 0.28].map(v => v * len);
          for (let kk = 0; kk < 3; kk++) J[base + slot * 3 + kk] = start.clone().addScaledVector(dir, lens.slice(0, kk).reduce((x, y) => x + y, 0));
        }
      } else {
        const k = pair === 1 ? 0.70 : 0.55, shift = pair === 1 ? 0.5 : 0.25, parent = pair === 1 ? 2 : 1;
        const tag = (pair + 1) + '_' + sd, add = [0, 24 + pair * 4, TILT * p.extraArmSpread + (pair === 2 ? 6 : 0)];
        u = addDef({ n: 'UpperArm' + tag, p: parent, ord: 'ZYX', sg: [sgn, -sgn, sgn], off: [0, 0, -90], src: o.u, k, shift, add }, a.U);
        f = addDef({ n: 'ForeArm' + tag, p: u, ord: 'ZYX', sg: [sgn, -sgn, sgn], off: [0, 0, 0], src: o.f, k, shift, add: [0, 38, 0] }, a.E);
        hnd = addDef({ n: 'Hand' + tag, p: f, ord: 'ZYX', sg: [sgn, -sgn, sgn], off: [0, 0, 0], src: o.h, k, shift, add: [0, 0, 0] }, a.W);
        a.k = k; a.shift = shift; a.parentIdx = parent;
      }
      a.idx = { u, f, h: hnd };
      a.k = a.k || 1; a.shift = a.shift || 0;
      // Digits: the shared hand has five chains already; a sixth and every extra-hand digit get new bones.
      a.chains = [];
      for (const d of a.digits) {
        const chain = [];
        for (let kk = 0; kk < 3; kk++) {
          const prev = kk ? chain[kk - 1] : hnd, at = d.start.clone().addScaledVector(d.dir, d.lens.slice(0, kk).reduce((x, y) => x + y, 0));
          if (!pair && d.slot < 5) { J[base + d.slot * 3 + kk] = at; chain.push(base + d.slot * 3 + kk); continue; }
          const src = base + Math.min(d.slot, 4) * 3 + kk, thumb = d.thumb;
          const n = pair ? 'Digit' + (pair + 1) + '_' + (a.digits.indexOf(d) + 1) + '_' + (kk + 1) + '_' + sd : 'Finger6_' + (kk + 1) + '_' + sd;
          chain.push(addDef({ n, p: prev, ord: thumb ? 'XYZ' : 'ZYX', sg: thumb ? [1, -sgn, sgn] : [sgn, -sgn, -sgn], off: [0, 0, 0], src, k: 1, shift: a.shift, add: [0, 0, 0] }, at));
        }
        a.chains.push(chain);
      }
      // Tentacles continue past the wrist and sway on their own.
      a.tentBones = [];
      for (let kk = 0; kk < a.tent.length - 1; kk++) {
        const n = 'Tentacle' + (pair ? pair + 1 : '') + '_' + sd + '_' + (kk + 1);
        a.tentBones.push(addDef({
          n, p: kk ? a.tentBones[kk - 1] : hnd, ord: 'XYZ', sg: [1, 1, 1], off: [0, 0, 0],
          wave: { axes: 'yz', idle: 0.10 + kk * 0.03, move: 0.24 + kk * 0.07, phase: 0.85 * kk + (sd === 'R' ? 1.7 : 0) + pair * 0.9 },
          curl: -side * 15 * DEG * p.tentacleCurl
        }, a.tent[kk]));
      }
    }

    // Tail: one bone for a furry tail, a chain of two or three for a scaled or whip tail.
    const tailKind = p.tailStyle === 'None' ? null : p.tailStyle === 'Species default' ? s.tailForm || null
      : { Lizard: 'scale', 'Whip (thin)': 'whip', Furry: 'fur' }[p.tailStyle];
    const tailBones = [], tailPts = [];
    let reach = 0;
    if (tailKind) {
      reach = H * (tailKind === 'scale' ? 0.55 : tailKind === 'whip' ? 0.62 : 0.36) * p.tail;
      const a = V(0, -reach * 0.28, -reach * 0.45), b = V(0, -reach * 0.46, -reach * 0.95), c = b.clone().add(b.clone().sub(a).multiplyScalar(0.8));
      const root0 = V(0, hip + H * 0.035, -w * 0.46);
      tailPts.push(root0, root0.clone().add(a), root0.clone().add(b), root0.clone().add(c));
      const wave = (i) => ({ axes: 'y', idle: 0.18 + i * 0.05, move: 0.30 + i * 0.08, phase: i * 0.9 });
      tailBones.push(addDef({ n: 'Tail', p: 0, ord: 'XYZ', sg: [1, 1, 1], off: [0, 0, 0], wave: wave(0) }, root0));
      if (tailKind !== 'fur') tailBones.push(addDef({ n: 'Tail2', p: tailBones[0], ord: 'XYZ', sg: [1, 1, 1], off: [0, 0, 0], wave: wave(1) }, tailPts[1]));
      if (tailKind === 'whip') tailBones.push(addDef({ n: 'Tail3', p: tailBones[1], ord: 'XYZ', sg: [1, 1, 1], off: [0, 0, 0], wave: wave(2) }, tailPts[2]));
    }

    const bones = defs.map(d => { const b = new Bone(); b.name = d.n; b.rotation.order = d.ord; return b; });
    defs.forEach((d, i) => {
      (d.p >= 0 ? bones[d.p] : body).add(bones[i]);
      bones[i].position.copy(J[i]); if (d.p >= 0) bones[i].position.sub(J[d.p]);
    });
    const [hips, spine, chestBone, neckBone, head] = bones;
    root.updateMatrixWorld(true);
    const tailSet = new Set(tailBones.map(i => bones[i]));

    const S = CreatureSculpt.create();
    const k = H * 0.028, fine = H * 0.012;
    // Sculpt positions are given in body space and converted to the owning bone's space.
    const rel = (bone, v) => { const o = new Vector3().setFromMatrixPosition(bone.matrixWorld); return [v[0] - o.x, v[1] - o.y, v[2] - o.z]; };
    const ball = (bone, c, r, paint = 'coat', blend = k) => S.add(S.ball(bone, rel(bone, c), r), paint, blend);
    const cone = (bone, a, b, ra, rb, paint = 'coat', blend = k) => S.add(S.cone(bone, rel(bone, a), rel(bone, b), ra, rb), paint, blend);
    const vec = v => [v.x, v.y, v.z];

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
    const skullC = [0, h * 0.10, -h * 0.12], skullR = [h * 0.74 * hw, h * 0.76, h * 0.86];
    S.add(S.ball(head, skullC, skullR), 'coat', fine * 2);
    if (p.headShape === 'Elongated') S.add(S.ball(head, [0, h * 0.16, -h * 0.66], [h * 0.56 * hw, h * 0.60, h * 1.08]), 'coat', fine * 3);
    else if (p.headShape === 'Dome') S.add(S.ball(head, [0, h * 0.62, -h * 0.20], [h * 0.80 * hw, h * 0.80, h * 0.90]), 'coat', fine * 3);
    else if (p.headShape === 'Bulb') S.add(S.ball(head, [0, h * 0.52, -h * 0.55], [h * 0.94 * hw, h * 0.96, h * 1.00]), 'coat', fine * 3);

    // Eyes sit on the face; their spot and direction come from the skull's surface.
    const { eyes: pattern, yaw: yawMix } = eyePattern(p.eyeCount, p.eyeLayout === 'Species default' ? 'Auto' : p.eyeLayout);
    const surfaceAt = (x, y, bias) => {
      const u = x / skullR[0], v = (y - skullC[1]) / skullR[1];
      const z = skullC[2] + skullR[2] * Math.sqrt(Math.max(0.04, 1 - u * u - v * v)) + bias;
      const n = new Vector3(x / (skullR[0] * skullR[0]), (y - skullC[1]) / (skullR[1] * skullR[1]), (z - skullC[2]) / (skullR[2] * skullR[2])).normalize();
      return { z, n };
    };
    const eyeSpots = pattern.map(e => {
      const x = e.x * h * hw * p.eyeSpread, y = h * (e.y + p.eyeHeight * 0.22), r = h * 0.115 * p.eyeSize * e.k;
      const bias = h * (-0.052 + 0.064 * Math.min(1, Math.abs(x) / (0.2 * h)));
      const { z, n } = surfaceAt(x, y, bias);
      const gaze = new Vector3(0, 0, 1).multiplyScalar(1 - yawMix).addScaledVector(n, yawMix).normalize();
      return { at: V(x, y, z), gaze, r };
    });
    const brow = p.eyeCount <= 2 && p.eyeLayout !== 'Wide-set';
    for (const side of [-1, 1]) {
      if (brow) S.add(S.cone(head, [side * h * 0.05, h * (s.singleEye ? 0.52 : 0.33), h * 0.72], [side * h * 0.60, h * (s.singleEye ? 0.46 : 0.40), h * 0.45], h * 0.17, h * 0.13), 'coat', fine * 1.6);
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
    for (const { at, gaze, r } of eyeSpots) {
      const socket = at.clone().addScaledVector(gaze, r * 1.0), stain = at.clone().addScaledVector(gaze, r * 0.7);
      S.cut(S.ball(head, vec(socket), [r * 1.25, r * 0.80, r * 1.2]), fine * 0.6);
      S.stain(S.ball(head, vec(stain), [r * 1.8, r * 1.25, r * 1.6]), mixed(p.primary, '#1a0f10', 0.72), fine, 0.85);
    }

    // Arms.
    for (const a of arms) {
      const { sd, side, style, pair, aw, upperLen, foreLen, U, E, W } = a;
      const bu = bones[a.idx.u], bf = bones[a.idx.f], along = (from, to, t, dy = 0, dz = 0) => [from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t + dy, from.z + (to.z - from.z) * t + dz];
      if (pair) {
        // Extra arms grow out of the ribs through a shoulder joint.
        const parent = bones[a.parentIdx], R = aw * 0.52 * Math.max(0.8, a.ps);
        cone(parent, [side * w * 0.12, U.y, -w * 0.06], vec(U), R * 1.15, R, 'coat', k);
        ball(bu, vec(U), [R, R, R], 'coat', k);
      }
      if (style === 'Tentacle') {
        cone(bu, vec(U), vec(E), aw * 0.33, aw * 0.27, 'coat', fine * 2);
        cone(bf, vec(E), vec(W), aw * 0.27, aw * 0.23, 'coat', fine * 2);
        const n = a.tent.length - 1, radius = t => aw * (0.23 + (0.035 - 0.23) * Math.pow(t, 0.8));
        for (let i = 0; i < n; i++) {
          const tb0 = bones[a.tentBones[i]], r0 = radius(i / n), r1 = radius((i + 1) / n);
          cone(tb0, vec(a.tent[i]), vec(a.tent[i + 1]), r0, r1, 'coat', fine * 1.4);
          const mid = a.tent[i].clone().lerp(a.tent[i + 1], 0.5);
          // Suckers run along the front of the tentacle.
          S.add(S.ball(tb0, rel(tb0, [mid.x, mid.y, mid.z + (r0 + r1) * 0.42]), [(r0 + r1) * 0.20, (r0 + r1) * 0.2, (r0 + r1) * 0.2]), 'under', fine * 0.35);
          S.cut(S.ball(tb0, rel(tb0, [mid.x, mid.y, mid.z + (r0 + r1) * 0.62]), [(r0 + r1) * 0.07, (r0 + r1) * 0.07, (r0 + r1) * 0.07]), fine * 0.3);
        }
        continue;
      }
      ball(bu, along(U, E, 0.10, H * 0.004), [H * 0.056 * a.ps * a.st.wid, aw * 0.33, aw * 0.33], 'coat', k * 0.8);
      cone(bu, vec(U), vec(E), aw * 0.27, aw * 0.19, 'coat', fine * 1.5);
      ball(bu, along(U, E, 0.52, -aw * 0.02, w * 0.05 * a.ps), [upperLen * 0.30, aw * 0.27, aw * 0.27], 'coat', fine * 2);
      ball(bu, along(U, E, 0.42, aw * 0.03, -w * 0.06 * a.ps), [upperLen * 0.30, aw * 0.24, aw * 0.24], 'coat', fine * 2);
      const mid = along(E, W, 0.30);
      cone(bf, vec(E), mid, aw * 0.20, aw * 0.265, 'coat', fine);
      cone(bf, mid, vec(W), aw * 0.265, style === 'Scythe' ? aw * 0.16 : aw * 0.125, 'coat', fine);
    }
    // Legs and feet.
    const footKind = p.footStyle === 'Hoof' ? 'hoof' : p.footStyle === 'Clawed toes' ? 'toes' : bull ? 'hoof' : 'toes';
    const toeN = p.toes, toeSpacing = toeN > 1 ? clamp(0.315 / (toeN - 1), 0.055, 0.17) : 0;
    const toeR = toeN > 1 ? clamp(toeSpacing * 0.55, 0.036, 0.085) : 0.10, toeX = t => fw * (t - (toeN - 1) / 2) * toeSpacing;
    for (const [sd, side] of [['L', 1], ['R', -1]]) {
      const o = IDX[sd], t = J[o.t], kn = J[o.s], an = J[o.ft];
      cone(bones[o.t], [t.x, t.y - H * 0.008, t.z], [kn.x, kn.y, kn.z], lw * 0.35, lw * 0.20, 'coat', k * 0.7);
      ball(bones[o.t], [t.x + side * w * 0.03, hip - thighLen * 0.42, w * 0.07], [lw * 0.29, thighLen * 0.40, lw * 0.29], 'coat', fine * 2);
      ball(bones[o.s], [kn.x, kn.y, w * 0.05], [lw * 0.19, H * 0.026, lw * 0.20], 'coat', fine);
      cone(bones[o.s], [kn.x, kn.y, kn.z], [an.x, an.y, an.z], lw * 0.19, lw * 0.115, 'coat', fine);
      ball(bones[o.s], [kn.x + side * w * 0.02, kn.y - thighLen * 0.30, -w * 0.09], [lw * 0.21, thighLen * 0.28, lw * 0.22], 'coat', fine * 2);
      cone(bones[o.ft], [an.x, an.y, an.z], [an.x, H * 0.026, w * 0.04], lw * 0.125, lw * 0.16, 'coat', fine);
      ball(bones[o.ft], [an.x, H * 0.022, w * 0.16], [fw * (footKind === 'hoof' ? 0.22 : 0.23), H * 0.030 * p.paws, fw * 0.42], 'coat', fine * 1.5);
      if (footKind === 'toes') for (let toe = 0; toe < toeN; toe++) ball(bones[o.ft], [an.x + toeX(toe), H * 0.014, w * 0.16 + fw * (0.39 - Math.abs(toe - (toeN - 1) / 2) * 0.04) + fw * 0.11 * (p.toeLength - 1) * 0.5],
        [fw * toeR, H * 0.015, fw * 0.11 * p.toeLength], 'coat', fine * 0.25);
    }
    // Tail segments.
    if (tailKind) {
      const wolfTail = tailKind === 'fur', scale = tailKind === 'scale', whip = tailKind === 'whip', tw = p.tailWidth;
      const rad = [w * 0.10, w * 0.07, w * 0.04, 0];
      const r0 = whip ? rad : [w * 0.27 * tw, w * (wolfTail ? 0.26 : 0.17) * tw, w * 0.045, 0];
      const R = whip ? rad.map(v => v * tw) : r0;
      const rootBone = bones[tailBones[0]];
      S.add(S.cone(rootBone, [0, 0, w * 0.12], rel(rootBone, vec(tailPts[1])), R[0], R[1]), 'coat', k);
      const second = tailBones.length > 1 ? bones[tailBones[1]] : rootBone;
      S.add(S.cone(second, rel(second, vec(tailPts[1])), rel(second, vec(tailPts[2])), R[1], R[2]), wolfTail ? 'mane' : 'coat', fine * 2);
      if (whip) {
        const third = bones[tailBones[2]];
        S.add(S.cone(third, rel(third, vec(tailPts[2])), rel(third, vec(tailPts[3])), R[2], R[3]), 'coat', fine * 2);
      }
    }

    const paint = painter(p, s, { torsoY: chest, T: H * 0.13, length: w, width: w, h, headY: J[4].y });
    const cell = quality.draft ? H / 90 : clamp(H / 185, 0.0075, 0.015);
    const { geometry, sample } = S.mesh(cell, bones, paint, H * (lizard ? 0.0042 : 0.0026));
    const mesh = skin(root, m.coat, geometry, bones);

    // Hands are sculpted on a finer grid so the fingers stay separate and bend on their own.
    const gr = (bone, v) => rel(bone, [v.x, v.y, v.z]);
    for (const a of arms) {
      if (!a.digits.length && a.style !== 'Humanoid' && a.style !== 'Spindly') continue;
      if (!a.digits.length) continue;
      const { sd, side, aw, hd, handLen, W } = a, G = CreatureSculpt.create();
      const seg = (bone, p0, p1, ra, rb, blend) => G.add(G.cone(bone, gr(bone, p0), gr(bone, p1), ra, rb), 'coat', blend);
      const bf = bones[a.idx.f], bh = bones[a.idx.h];
      seg(bf, W.clone().add(V(-side * H * 0.030 * a.ps, 0, 0)), W, aw * 0.135 / a.st.wid * Math.max(a.st.wid, 0.7), aw * 0.125 / a.st.wid * Math.max(a.st.wid, 0.7), fine);
      const widest = a.digits.length > 4 ? 1 + (a.digits.length - 4) * 0.12 : 1;
      G.add(G.ball(bh, gr(bh, W.clone().add(V(side * handLen * 0.48, 0, hd * 0.015))), [handLen * 0.56, hd * 0.105, hd * 0.235 * widest]), 'coat', fine);
      a.digits.forEach((d, di) => {
        const chain = a.chains[di];
        for (let j = 0; j < 3; j++) {
          const at = d.start.clone().addScaledVector(d.dir, d.lens.slice(0, j).reduce((x, y) => x + y, 0));
          const next = at.clone().addScaledVector(d.dir, d.lens[j]);
          const rr = d.r;
          seg(bones[chain[j]], at, next, rr * (1 - j * 0.14), rr * (0.86 - j * 0.14), j || d.thumb ? fine * 0.28 : fine * 0.7);
          if (p.clawDetail && j === 2) {
            const dd = d.dir.clone(), tip = next.clone().addScaledVector(dd, handLen * (beast ? 0.24 : 0.09) * p.clawLength).add(V(0, -handLen * (beast ? 0.12 : 0.02) * p.clawLength, 0));
            taper(bones[chain[j]], m.horn, [gr(bones[chain[j]], next.clone().addScaledVector(dd, -rr * 0.8)), gr(bones[chain[j]], next), gr(bones[chain[j]], tip)],
              rr * 0.46, 0.001, '#4a3b32', '#c9b79a');
          }
        }
      });
      const hand = G.mesh(quality.draft ? H / 180 : H / 420, bones, paint, H * 0.0008, 0.006);
      skin(root, m.coat, hand.geometry, bones).name = 'Hand' + (a.pair ? a.pair + 1 : '') + '_' + sd + '_skin';
    }

    // Scythe arms end in a curved blade carried by the hand bone.
    for (const a of arms) if (a.style === 'Scythe') {
      const { side, W, aw } = a, bh = bones[a.idx.h], L = a.foreLen;
      const pts = [[-side * L * 0.12, 0, 0], [side * L * 0.40, aw * 0.02, 0], [side * L * 0.82, -aw * 0.10, aw * 0.30], [side * L * 1.02, -L * 0.42, aw * 0.75]];
      taper(bh, m.horn, pts, aw * 0.26, 0.002, '#3d3027', '#d9c8a5', 0.05);
    }

    for (const { at, gaze, r } of eyeSpots) {
      const group = new THREE.Group();
      group.position.copy(at).addScaledVector(gaze, -r * 0.22);
      group.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), gaze);
      head.add(group);
      const glow = p.eyeGlow, round = p.pupil === 'Round', slit = p.pupil === 'Slit' || (p.pupil === 'Species default' && lizard);
      eyeball(group, m, [0, 0, 0], r, 0, glow ? mixed(p.eyes, '#ffffff', 0.35).getStyle() : p.eyes, glow ? p.eyes : (s.singleEye || !beast ? '#a8917c' : '#5a3a1c'),
        slit && !round, p.pupil === 'Wide');
      lids(group, m, [0, 0, 0], r, 0, '#' + tone(p.primary, 0.66).getHexString());
    }

    // Ears: the species ear, none, or another shape. Height moves them from the sides to the top of the skull.
    const earKind = p.earStyle === 'Species default' ? (wolf ? 'wolfpoint' : lizard ? null : bull ? 'leaf' : 'point') : p.earStyle === 'None' ? null : EAR_KINDS[p.earStyle];
    if (earKind) for (const side of [-1, 1]) {
      const lift = p.earHeight, a = p.features;
      const kind = earKind === 'wolfpoint' ? 'point' : earKind;
      const topSet = earKind === 'wolfpoint';
      const base = topSet ? [side * h * 0.48, h * 0.70, -h * 0.25] : [side * h * 0.72, h * 0.02, -h * 0.12];
      base[0] -= side * lift * h * 0.14; base[1] += lift * h * 0.45; base[2] -= lift * h * 0.10;
      if (topSet) {
        ear(head, m.gear, base, side, h * 0.30, h * 0.35 + s.ears * p.ears * H * 0.22, kind, new Color(p.primary), mixed(p.accent, '#b97f78', 0.4));
      } else {
        const e = ear(head, m.gear, base, side, h * 0.19, s.ears * p.ears * H * 0.55 + h * 0.20, kind, new Color(p.primary), mixed(p.primary, '#a86a66', 0.45));
        if (kind === 'point' || kind === 'leaf' || kind === 'round') e.rotation.set(-0.35, side * 0.55, -side * 1.12);
      }
    }
    for (const side of [-1, 1]) {
      const a = p.features;
      if (s.tusks && p.featuresVisible) taper(head, m.horn, [[side * h * 0.24, -h * 0.52, h * 0.72], [side * h * 0.31, -h * 0.44, h * 0.91],
        [side * h * 0.36, -h * 0.44 + h * 0.26 * a, h * 0.93]], h * 0.075, 0.004, '#8f7650', '#eee3c6');
      if (s.horned && p.featuresVisible) taper(head, m.horn, [[side * h * 0.45, h * 0.66, -h * 0.12], [side * h * (0.75 + a * 0.55), h * (0.62 + a * 0.20), -h * 0.20],
        [side * h * (0.85 + a * 0.95), h * (0.70 + a * 0.62), h * 0.04], [side * h * (0.70 + a * 0.95), h * (0.66 + a * 1.00), h * 0.38]],
        h * 0.24, h * 0.02, '#3d3027', '#d9c8a5', 0.06);
    }

    // Head horns, crest and antennae sit on the skull top; domed heads lift them.
    if (p.featuresVisible) {
      const lift = p.headShape === 'Dome' || p.headShape === 'Bulb' ? h * 0.62 : 0, hs = p.features;
      const skullUp = V(0, 1, 0);
      for (let i = 0; i < p.hornCount; i++) {
        const side = i % 2 ? 1 : -1, row = Math.floor(i / 2), sc = p.hornSize * hs, sx = side * h * (0.40 - row * 0.07);
        const y = h * 0.56 + lift - row * h * 0.05, z = -h * 0.10 - row * h * 0.30;
        const pts = p.hornStyle === 'Straight' ? [[sx, y, z], [sx * 1.12, y + h * 0.40 * sc, z], [sx * 1.25, y + h * 0.95 * sc, z - h * 0.05]]
          : p.hornStyle === 'Ram curl' ? [[sx, y, z], [sx * 1.9, y + h * 0.10 * sc, z - h * 0.25 * sc], [sx * 2.1, y - h * 0.30 * sc, z + h * 0.05], [sx * 1.5, y - h * 0.45 * sc, z + h * 0.30 * sc]]
          : [[sx, y, z], [sx * 1.15, y + h * 0.35 * sc, z - h * 0.15 * sc], [sx * 1.25, y + h * 0.62 * sc, z - h * 0.55 * sc], [sx * 1.2, y + h * 0.60 * sc, z - h * 0.95 * sc]];
        taper(head, m.horn, pts, h * 0.11 * Math.min(1.6, sc), h * 0.012, '#3d3027', '#d9c8a5', 0.05);
      }
      if (p.headCrest === 'Ridge') for (let i = 0; i < 7; i++) {
        const t = i / 6, z = h * 0.40 - t * h * 1.05, y = h * 0.58 + lift - Math.abs(t - 0.4) * h * 0.12, len = h * (0.50 - t * 0.14) * hs;
        taper(head, m.horn, [[0, y - h * 0.06, z], [0, y + len * 0.5, z - len * 0.12], [0, y + len, z - len * 0.45]], h * 0.085, 0.003, '#242022', '#8c7d68');
      } else if (p.headCrest === 'Frill') for (const side of [-1, 1]) for (let k = 0; k < 4; k++) {
        const spread = 0.35 + k * 0.42, len = h * (1.6 - k * 0.2) * hs;
        const geometry = new THREE.ConeGeometry(h * 0.15, len, 4, 1);
        geometry.translate(0, len / 2, 0);
        geometry.scale(0.30, 1, 1);
        const fin = part(head, geometry, m.horn, (c, v) => c.set('#3a2a30').lerp(new Color(p.accent), clamp(v.y / len, 0, 1)), [side * h * 0.22, h * 0.25 + lift * 0.6, -h * 0.40]);
        fin.quaternion.setFromUnitVectors(skullUp, V(side * Math.sin(spread), 0.45 + 0.1 * k, -Math.cos(spread) * 0.7).normalize());
      }
      for (let i = 0; i < p.antennae; i++) {
        const side = i % 2 ? 1 : -1, row = Math.floor(i / 2), L = h * 0.9 * p.antennaLength * hs;
        const sx = side * h * (0.22 + row * 0.10), y = h * 0.58 + lift, z = h * (0.18 - row * 0.28);
        taper(head, m.horn, [[sx, y, z], [sx * 1.5, y + L * 0.5, z + L * 0.15], [sx * 2.4, y + L * 0.85, z + L * 0.10 - row * L * 0.2], [sx * 3.0, y + L * 0.95, z + L * 0.25]],
          h * 0.05, h * 0.02, '#2b2426', '#6d5a4b');
      }
    }

    for (const sd of ['L', 'R']) {
      const o = IDX[sd], foot = bones[o.ft];
      if (footKind === 'hoof') {
        part(foot, new THREE.CylinderGeometry(w * 0.21, w * 0.29, H * 0.050, 20), m.horn, '#241c18', [0, -ankle + H * 0.025, w * 0.20]).scale.z = 1.4;
      } else if (p.clawDetail) for (let t = 0; t < toeN; t++) {
        const x = toeX(t), z = w * 0.16 + fw * (0.47 - Math.abs(t - (toeN - 1) / 2) * 0.04) + fw * 0.11 * (p.toeLength - 1), y = -ankle;
        taper(foot, m.horn, [[x, y + H * 0.020, z], [x, y + H * 0.016, z + w * 0.07 * p.clawLength], [x, y + H * 0.004, z + w * 0.11 * p.clawLength]], w * 0.032 * Math.min(1.2, toeR / 0.058), 0.001, '#3a2e27', '#a5937a');
      }
    }

    // Rigid gear is laid out in body space, then carried by one bone.
    const carried = bone => {
      const group = new THREE.Group();
      group.position.setFromMatrixPosition(bone.matrixWorld).negate();
      bone.add(group);
      return group;
    };
    const carriers = new Map();
    const onBone = bone => { if (!carriers.has(bone)) carriers.set(bone, carried(bone)); return carriers.get(bone); };
    const onHips = onBone(hips), onChest = onBone(chestBone);

    // Spikes and plates are planted on the sculpted surface by walking a ray in until it meets the skin.
    const up = V(0, 1, 0);
    const hit = (from, dir, reach) => {
      for (let d = 0; d < reach; d += 0.006) {
        const q = from.clone().addScaledVector(dir, d);
        if (sample(q.x, q.y, q.z) <= 0) return q;
      }
      return null;
    };
    const normalAt = q => {
      const e = 0.014, f = S.field;
      return V(f(q.x + e, q.y, q.z) - f(q.x - e, q.y, q.z), f(q.x, q.y + e, q.z) - f(q.x, q.y - e, q.z), f(q.x, q.y, q.z + e) - f(q.x, q.y, q.z - e)).normalize();
    };
    const plant = (carrier, point, dir, length, radius) => {
      if (p.spikeStyle === 'Plates') {
        const geometry = new THREE.ConeGeometry(radius * 1.25, length, 4, 1);
        geometry.translate(0, length / 2, 0);
        geometry.scale(0.28, 1, 1);
        const plate = part(carrier, geometry, m.horn, (c, v) => c.set('#242022').lerp(new Color('#8c7d68'), clamp(v.y / length, 0, 1) ** 1.3), [point.x, point.y, point.z]);
        plate.quaternion.setFromUnitVectors(up, dir);
        plate.translateY(-length * 0.12);
        return;
      }
      const base = point.clone().addScaledVector(dir, -radius * 1.1), midP = point.clone().addScaledVector(dir, length * 0.5).addScaledVector(up, length * 0.06);
      const tip = point.clone().addScaledVector(dir, length).addScaledVector(up, length * 0.18);
      taper(carrier, m.horn, [vec(base), vec(midP), vec(tip)], radius, 0.003, '#242022', '#8c7d68', 0.04);
    };
    const boneAtHeight = y => y >= J[4].y ? head : y >= J[3].y ? neckBone : y >= J[2].y ? chestBone : y >= J[1].y ? spine : hips;

    if (p.chestRibs > 0) for (let i = 0; i < p.chestRibs; i++) {
      const y = chest + H * 0.052 - i * H * 0.026, a = w * 0.46, pts = [];
      for (let k = 0; k < 7; k++) {
        const x = -a + 2 * a * k / 6, surface = hit(V(x, y - Math.abs(x) * 0.06, w * 2.6), V(0, 0, -1), w * 2.6);
        if (!surface) continue;
        pts.push([...surface.addScaledVector(normalAt(surface), H * 0.003).toArray()]);
      }
      if (pts.length > 3) taper(onChest, m.horn, pts, H * 0.0085, H * 0.0070, '#' + tone(p.primary, 1.18).getHexString(), '#' + tone(p.primary, 1.0).getHexString());
    }
    if (p.glowPatches > 0) for (let i = 0; i < p.glowPatches; i++) {
      const r1 = Math.abs(Math.sin(i * 12.9898 + 1.7) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233 + 4.1) * 24634.6345) % 1;
      const y = hip + H * 0.03 + (shoulderY - hip - H * 0.03) * r1, x = (r2 - 0.5) * w * 1.1, front = i % 3 !== 2;
      const surface = hit(V(x, y, front ? w * 2.6 : -w * 2.6), V(0, 0, front ? -1 : 1), w * 2.6);
      if (!surface) continue;
      const dir = normalAt(surface), r = H * (0.010 + 0.007 * ((i * 7) % 4) / 3);
      const dot = part(onBone(boneAtHeight(y)), new THREE.SphereGeometry(r, 12, 8), m.glow, (c, v) => c.set(p.eyes).lerp(new Color('#ffffff'), 0.25), [surface.x, surface.y, surface.z]);
      dot.scale.set(1, 1, 0.35);
      dot.quaternion.setFromUnitVectors(V(0, 0, 1), dir);
      dot.position.addScaledVector(dir, -r * 0.1);
    }
    if (p.featuresVisible && p.spineSpikes > 0) {
      const n = p.spineSpikes, sweep = p.spikeSweep, range = p.spineRange;
      const top = range === 'Head to hips' ? J[4].y + h * 0.55 : range === 'Neck to hips' ? J[3].y + H * 0.045 * p.neck : chest + H * 0.11;
      const bottom = range === 'Upper back' ? chest - H * 0.105 : hip + H * 0.07;
      for (let i = 0; i < n; i++) {
        const t = n > 1 ? i / (n - 1) : 0, y = top + (bottom - top) * t;
        const surface = hit(V(0, y, -w * 2.6), V(0, 0, 1), w * 2.6);
        if (!surface) continue;
        const dir = normalAt(surface).addScaledVector(up, 0.9 * sweep).normalize();
        const size = range === 'Upper back' ? H * (0.050 - 0.015 * t) : H * (0.030 + 0.030 * Math.sin(Math.PI * (0.08 + 0.84 * t)));
        const length = size * p.features * p.spineSpikeSize;
        plant(onBone(boneAtHeight(y)), surface, dir, length, length * 0.30);
      }
    }
    if (p.featuresVisible && p.shoulderBladeSpikes > 0) for (const [sd, side] of [['L', 1], ['R', -1]]) {
      const n = p.shoulderBladeSpikes;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, x = side * (w * 0.14 + (shoulderX * 0.92 - w * 0.14) * t), y = chest - H * 0.012 + (shoulderY + H * 0.005 - chest) * t;
        const surface = hit(V(x, y, -w * 2.6), V(0, 0, 1), w * 2.6);
        if (!surface) continue;
        const dir = normalAt(surface).addScaledVector(up, 0.7 * p.spikeSweep).addScaledVector(V(side, 0, 0), 0.35).normalize();
        const length = H * 0.040 * (0.6 + 0.8 * t) * p.features * p.shoulderSpikeSize;
        plant(onChest, surface, dir, length, length * 0.30);
      }
    }
    if (p.featuresVisible && p.shoulderTopSpikes > 0) for (const [sd, side] of [['L', 1], ['R', -1]]) {
      const n = p.shoulderTopSpikes, carrier = onBone(bones[IDX[sd].c]);
      for (let i = 0; i < n; i++) {
        const t = n > 1 ? i / (n - 1) : 0.8, x = side * (w * 0.22 + (shoulderX * 0.96 - w * 0.22) * t), y0 = J[3].y + H * 0.03 + (shoulderY + H * 0.03 - J[3].y - H * 0.03) * t;
        const surface = hit(V(x, y0 + H * 0.25, -w * 0.06), V(0, -1, 0), H * 0.4);
        if (!surface) continue;
        const dir = normalAt(surface).addScaledVector(up, 0.4).addScaledVector(V(side, 0, 0), 0.25 + 0.5 * t).normalize();
        const length = H * 0.034 * (0.7 + 0.6 * t) * p.features * p.shoulderSpikeSize;
        plant(carrier, surface, dir, length, length * 0.30);
      }
    }
    if (p.featuresVisible && p.elbowSpikes > 0) for (const a of arms) {
      if (a.style === 'Tentacle' || a.pair) continue;
      const carrier = onBone(bones[a.idx.f]);
      for (let i = 0; i < p.elbowSpikes; i++) {
        const t = 0.02 + i * 0.16, axis = a.E.clone().lerp(a.W, t), out = V(0, 0.55, -0.83).normalize();
        const surface = hit(axis.clone().addScaledVector(out, a.aw * 2.2), out.clone().negate(), a.aw * 2.4);
        if (!surface) continue;
        const length = H * 0.034 * (1 - i * 0.2) * p.features * p.elbowSpikeSize;
        plant(carrier, surface, out.clone().add(V(0, 0, -0.2)).normalize(), length, length * 0.30);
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
    if (p.accessory === 'Bracers') for (const a of arms) {
      if (a.pair || a.style === 'Tentacle') continue;
      const { side } = a, cuff = new THREE.CylinderGeometry(a.aw * 0.235, a.aw * 0.175, H * 0.070, 24, 1, true);
      cuff.rotateZ(side * Math.PI / 2);
      part(bones[a.idx.f], cuff, m.gear, (c, v) => c.set(Math.abs(v.x) > H * 0.028 ? '#8a6a3a' : '#3c261a'), [side * a.foreLen * 0.66, 0, 0]).scale.setScalar(1.1);
    }

    if (p.furStyle !== 'None' && !quality.draft && CreatureGroom.groomable(s)) {
      const headWorld = new Vector3().setFromMatrixPosition(head.matrixWorld);
      const locate = (bone, point) => {
        if (tailSet.has(bone)) return 'tail';
        if (bone === head) return point.z > headWorld.z + h * 0.35 ? null : 'face';
        const torso = bone === hips || bone === spine || bone === chestBone || bone === neckBone || /^Clavicle/.test(bone.name);
        if (bull) return torso && point.y > chest && point.z < w * 0.2 ? 'mane' : null;
        if (!torso) return 'limb';
        return point.y > chest + H * 0.05 ? 'mane' : 'torso';
      };
      groom(mesh, m, p, bones, locate, new Vector3(0, -1, -0.30).normalize(), 15000);
    }
    return { head, tail: tailBones.length ? bones[tailBones[0]] : null, limbs: [], hop: false, humanoid: true, bones, hip, defs, carry: CARRY[p.species] || CARRY.orc };
  }

  // Turns the shared motion library into clips for one body.
  function clips(body, rig, species) {
    const { bones, hip, carry, defs } = rig;
    const q = new Quaternion(), euler = new Euler();
    const added = {
      Spine: [0, carry.hunch * 0.45, 0], Chest: [0, carry.hunch * 0.55, 0], Neck: [0, -carry.hunch * 0.50, 0], Head: [0, -carry.hunch * 0.45, 0],
      UpperArm_L: [0, 0, carry.arms], UpperArm_R: [0, 0, carry.arms], Thigh_L: [0, 0, carry.legs], Thigh_R: [0, 0, carry.legs], Foot_L: [0, 0, -carry.legs], Foot_R: [0, 0, -carry.legs]
    };
    // Semantic component 1 of the torso is its forward bend, matching CB-human's posture controls.
    for (const n of ['Spine', 'Chest', 'Neck', 'Head']) added[n] = [added[n][1], 0, 0];
    const rotation = (d, deg, rest) => {
      if (d.src !== undefined) {
        if (rest) return [0, 0, 0, 1];
        euler.set(...[0, 1, 2].map(k => d.sg[k] * (deg[k] * d.k + d.add[k] + d.off[k]) * DEG), d.ord);
      } else {
        const a = added[d.n] || [0, 0, 0];
        euler.set(...[0, 1, 2].map(k => d.sg[k] * (deg[k] + a[k] + d.off[k]) * DEG), d.ord);
      }
      return q.setFromEuler(euler).toArray();
    };
    const sway = (d, time, dur, name, rest) => {
      if (rest) return [0, 0, 0, 1];
      const { axes, idle, move, phase } = d.wave, amp = name === 'Idle' ? idle : move;
      const cycles = Math.max(1, Math.round(dur / 2.2)), angle = time / dur * Math.PI * 2 * cycles - phase;
      euler.set(0, Math.sin(angle) * amp + (d.curl || 0), axes === 'yz' ? Math.sin(angle + 1.1) * amp * 0.55 : 0, 'XYZ');
      return q.setFromEuler(euler).toArray();
    };
    const make = (name, dur, keys, loop = true, rest = false) => {
      const times = keys.map(key => key[0]), n = keys.length;
      const closed = loop && keys[n - 1][2].slice(0, 36).every((v, i) => Math.abs(v - keys[0][2][i]) < 0.05), m = closed ? n - 1 : n;
      const tracks = defs.map((d, i) => {
        const values = [];
        keys.forEach((key, j) => {
          if (d.wave) { values.push(...sway(d, key[0], dur, name, rest)); return; }
          const from = d.src !== undefined ? keys[loop ? (j + Math.round(d.shift * m)) % m : j][2] : key[2];
          const index = d.src !== undefined ? d.src : i;
          values.push(...rotation(d, from.slice(index * 3, index * 3 + 3), rest));
        });
        return new QuaternionKeyframeTrack(d.n + '.quaternion', times, values);
      });
      tracks.push(new VectorKeyframeTrack('Hips.position', times, keys.flatMap(([, root]) =>
        [bones[0].position.x + root[0] * hip, bones[0].position.y + root[1] * hip, bones[0].position.z + root[2] * hip])));
      return new AnimationClip(name, dur, tracks);
    };
    const short = { Idle_Loop: 'Idle', Walk_Loop: 'Walk', Jog_Fwd_Loop: 'Run' };
    const order = [...Object.keys(short), ...Object.keys(MOTION_DATA).filter(id => !short[id])];
    const result = order.map(id => make(short[id] || MOTION_DATA[id].label, MOTION_DATA[id].dur, MOTION_DATA[id].keys, MOTION_DATA[id].loop));
    const rest = BONES.flatMap(d => d.off.map(v => -v));
    const t = make('Pose · T-pose', 1, [[0, [0, 0, 0], rest], [1, [0, 0, 0], rest]], false, true);
    t.inspectionPose = true;
    return [...result, t];
  }

  return { build, clips, BONES, STYLES };
})();
