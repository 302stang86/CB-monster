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
  function applies(field, s, profile) {
    const who = ranges[field][4];
    if (who === 'biped') return Boolean(s.biped);
    if (who === 'muzzle') return !s.biped || Boolean(s.muzzleForm || s.horned);
    if (who === 'tail') {
      if (!s.biped) return true;
      const style = profile?.tailStyle;
      return style && style !== 'Species default' ? style !== 'None' : Boolean(s.tailForm);
    }
    if (who === 'features') return hasFeatures(s);
    return true;
  }

  // Upright-monster anatomy: choices, counts and sliders that go beyond the size sliders.
  // Each entry names its group and label. def may depend on the species; show decides when the control appears.
  const ARM_STYLES = ['Humanoid', 'Spindly', 'Tentacle', 'Scythe'];
  const choice = (group, label, options, def, show) => ({ type: 'choice', group, label, options, def, show });
  const count = (group, label, min, max, def, show) => ({ type: 'count', group, label, min, max, def, show });
  const level = (group, label, min, max, def, show) => ({ type: 'slider', group, label, min, max, def, show });
  const flag = (group, label, def, show) => ({ type: 'toggle', group, label, def, show });
  const extraArms = p => p.armSet !== '2 arms';
  const anyTentacle = p => [p.armStyleL, p.armStyleR, extraArms(p) && p.armStyleExtra !== 'Same as above' ? p.armStyleExtra : null].includes('Tentacle');
  const anatomy = {
    armSet: choice('Arms', 'Number of arms', ['2 arms', '4 arms', '6 arms'], '2 arms'),
    linkArms: flag('Arms', 'Link left and right arms', false),
    armStyleL: choice('Arms', 'Left arm style', ARM_STYLES, 'Humanoid'),
    armStyleR: choice('Arms', 'Right arm style', ARM_STYLES, 'Humanoid'),
    armLenL: level('Arms', 'Left arm length', 0.5, 2.2, 1), armLenR: level('Arms', 'Right arm length', 0.5, 2.2, 1),
    armWidthL: level('Arms', 'Left arm thickness', 0.4, 2.2, 1), armWidthR: level('Arms', 'Right arm thickness', 0.4, 2.2, 1),
    handL: level('Arms', 'Left hand size', 0.4, 2.2, 1), handR: level('Arms', 'Right hand size', 0.4, 2.2, 1),
    fingersL: count('Arms', 'Left hand fingers', 0, 5, 3), fingersR: count('Arms', 'Right hand fingers', 0, 5, 3),
    thumbs: flag('Arms', 'Thumbs', true),
    fingerLen: level('Arms', 'Finger length', 0.5, 2.5, 1),
    clawLength: level('Arms', 'Claw length', 0.4, 3, 1),
    tentacleLength: level('Arms', 'Tentacle length', 0.5, 2.5, 1, anyTentacle),
    tentacleCurl: level('Arms', 'Tentacle curl', 0, 1.8, 1, anyTentacle),
    armStyleExtra: choice('Arms', 'Extra arm style', ['Same as above', ...ARM_STYLES], 'Same as above', extraArms),
    extraArmScale: level('Arms', 'Extra arm size', 0.4, 1.3, 0.85, extraArms),
    extraArmSpread: level('Arms', 'Extra arm spread', 0, 2.2, 1, extraArms),
    extraArmSpacing: level('Arms', 'Extra arm spacing', 0.6, 1.6, 1, extraArms),

    headShape: choice('Head and face', 'Head shape', ['Species default', 'Elongated', 'Dome', 'Bulb'], 'Species default'),
    eyeCount: count('Head and face', 'Number of eyes', 0, 8, s => s.singleEye ? 1 : 2),
    eyeLayout: choice('Head and face', 'Eye arrangement', ['Species default', 'Wide-set', 'Row', 'Column', 'Cluster'], 'Species default', p => p.eyeCount > 0),
    eyeSpread: level('Head and face', 'Eye spacing', 0.5, 1.8, 1, p => p.eyeCount > 0),
    eyeHeight: level('Head and face', 'Eye height', -1, 1, 0, p => p.eyeCount > 0),
    pupil: choice('Head and face', 'Pupil shape', ['Species default', 'Round', 'Slit', 'Wide'], 'Species default', p => p.eyeCount > 0),
    eyeGlow: flag('Head and face', 'Glowing eyes', false, p => p.eyeCount > 0),
    earStyle: choice('Head and face', 'Ear style', ['Species default', 'None', 'Pointed', 'Leaf', 'Round', 'Long drooping', 'Folded'], 'Species default'),
    earHeight: level('Head and face', 'Ear height', -1, 1, 0, p => p.earStyle !== 'None'),
    hornCount: count('Head and face', 'Head horns', 0, 6, 0),
    hornStyle: choice('Head and face', 'Horn style', ['Straight', 'Swept back', 'Ram curl'], 'Swept back', p => p.hornCount > 0),
    hornSize: level('Head and face', 'Horn size', 0.4, 2.5, 1, p => p.hornCount > 0),
    headCrest: choice('Head and face', 'Head crest', ['None', 'Ridge', 'Frill'], 'None'),
    antennae: count('Head and face', 'Antennae', 0, 4, 0),
    antennaLength: level('Head and face', 'Antenna length', 0.4, 2.5, 1, p => p.antennae > 0),

    toes: count('Legs and feet', 'Toes per foot', 0, 6, 4, p => p.footStyle !== 'Hoof'),
    toeLength: level('Legs and feet', 'Toe length', 0.5, 3, 1, p => p.footStyle !== 'Hoof'),
    footStyle: choice('Legs and feet', 'Foot style', ['Species default', 'Clawed toes', 'Hoof'], 'Species default'),

    spineSpikes: count('Spikes and plates', 'Back spikes', 0, 30, s => s.spikes ? 6 : 0),
    spineRange: choice('Spikes and plates', 'Back spike range', ['Upper back', 'Neck to hips', 'Head to hips'], 'Upper back', p => p.spineSpikes > 0),
    spineSpikeSize: level('Spikes and plates', 'Back spike size', 0.3, 3, 1, p => p.spineSpikes > 0),
    shoulderBladeSpikes: count('Spikes and plates', 'Shoulder blade spikes', 0, 6, 0),
    shoulderTopSpikes: count('Spikes and plates', 'Shoulder top spikes', 0, 5, 0),
    shoulderSpikeSize: level('Spikes and plates', 'Shoulder spike size', 0.3, 3, 1, p => p.shoulderBladeSpikes + p.shoulderTopSpikes > 0),
    elbowSpikes: count('Spikes and plates', 'Elbow spikes', 0, 3, 0),
    elbowSpikeSize: level('Spikes and plates', 'Elbow spike size', 0.3, 3, 1, p => p.elbowSpikes > 0),
    spikeStyle: choice('Spikes and plates', 'Spike style', ['Spikes', 'Plates'], 'Spikes'),
    spikeSweep: level('Spikes and plates', 'Spike sweep', 0, 1.6, 1),

    chestRibs: count('Skin and body', 'Chest rib ridges', 0, 6, 0),
    glowPatches: count('Skin and body', 'Glowing patches', 0, 16, 0),

    tailStyle: choice('Tail', 'Tail style', ['Species default', 'None', 'Lizard', 'Whip (thin)', 'Furry'], 'Species default')
  };
  const anatomyDefaults = s => Object.fromEntries(Object.entries(anatomy).map(([key, spec]) =>
    [key, typeof spec.def === 'function' ? spec.def(s) : spec.def]));
  const anatomyShows = (key, profile) => !anatomy[key].show || anatomy[key].show(profile);

  // A random but sensible monster: arms, eyes, ears, digits, spikes and tail.
  function randomizeAnatomy(profile, rng = Math.random) {
    const next = { ...profile }, s = species[profile.species];
    const pick = list => list[Math.floor(rng() * list.length)];
    const between = (a, b) => a + Math.floor(rng() * (b - a + 1));
    const chance = n => rng() < n;
    next.armSet = chance(0.45) ? '2 arms' : chance(0.7) ? '4 arms' : '6 arms';
    next.armStyleL = chance(0.45) ? 'Humanoid' : pick(ARM_STYLES);
    next.armStyleR = chance(0.7) ? next.armStyleL : pick(ARM_STYLES);
    next.armStyleExtra = chance(0.5) ? 'Same as above' : pick(ARM_STYLES);
    next.fingersL = between(2, 5); next.fingersR = chance(0.8) ? next.fingersL : between(2, 5);
    next.toes = between(2, 5);
    next.eyeCount = pick([1, 2, 2, 2, 3, 4, 4, 6, 8]);
    next.eyeLayout = pick(anatomy.eyeLayout.options);
    next.earStyle = pick(anatomy.earStyle.options);
    next.headShape = chance(0.5) ? 'Species default' : pick(anatomy.headShape.options);
    next.eyeGlow = chance(0.25);
    next.pupil = pick(anatomy.pupil.options);
    next.spineSpikes = chance(0.4) ? 0 : between(5, 16);
    next.spineRange = pick(anatomy.spineRange.options);
    next.shoulderBladeSpikes = chance(0.5) ? 0 : between(2, 4);
    next.shoulderTopSpikes = chance(0.6) ? 0 : between(1, 3);
    next.elbowSpikes = chance(0.7) ? 0 : between(1, 2);
    next.spikeStyle = chance(0.7) ? 'Spikes' : 'Plates';
    next.tailStyle = pick(anatomy.tailStyle.options);
    next.hornCount = chance(0.6) ? 0 : pick([2, 2, 4, 6]);
    next.hornStyle = pick(anatomy.hornStyle.options);
    next.headCrest = chance(0.7) ? 'None' : pick(['Ridge', 'Frill']);
    next.antennae = chance(0.8) ? 0 : pick([1, 2, 2, 3]);
    next.chestRibs = chance(0.7) ? 0 : between(2, 5);
    next.glowPatches = chance(0.7) ? 0 : between(4, 12);
    return next;
  }

  // One-click looks inspired by the reference sheet. They change anatomy and colors, not the species or its proportions.
  const looks = {
    'Spiked brute': { colors: ['#7a5a3c', '#3b2a1e', '#d9b34a'], anatomy: { fingersL: 4, fingersR: 4, clawLength: 1.8, spineSpikes: 14, spineRange: 'Neck to hips', spineSpikeSize: 1.3, shoulderBladeSpikes: 3, eyeCount: 2, eyeLayout: 'Wide-set', tailStyle: 'Whip (thin)', toes: 4, toeLength: 1.4 } },
    'Spined xeno': { colors: ['#6b6e72', '#2a2c30', '#c8d0d8'], anatomy: { headShape: 'Elongated', eyeCount: 0, fingersL: 4, fingersR: 4, fingerLen: 1.5, clawLength: 1.8, spineSpikes: 18, spineRange: 'Head to hips', spineSpikeSize: 1.2, shoulderTopSpikes: 3, elbowSpikes: 1, tailStyle: 'Lizard', earStyle: 'None', headCrest: 'Ridge', chestRibs: 3 } },
    'Pale stalker': { colors: ['#d8cbbb', '#8d7f72', '#201c18'], anatomy: { armStyleL: 'Spindly', armStyleR: 'Spindly', armLenL: 1.4, armLenR: 1.4, fingersL: 4, fingersR: 4, fingerLen: 1.6, headShape: 'Elongated', eyeCount: 2, eyeLayout: 'Wide-set', earStyle: 'None', tailStyle: 'Whip (thin)', toes: 3, toeLength: 1.8, chestRibs: 4 } },
    'Blue long-arm': { colors: ['#4a6fb0', '#2a3f70', '#ff2a20'], anatomy: { armStyleL: 'Spindly', armStyleR: 'Spindly', armLenL: 1.5, armLenR: 1.5, fingersL: 3, fingersR: 3, headShape: 'Dome', eyeCount: 2, eyeGlow: true, pupil: 'Slit', earStyle: 'None', chestRibs: 5, glowPatches: 6, tailStyle: 'None' } },
    'Bulb-head martian': { colors: ['#8a7a68', '#4a3f35', '#e8e0c8'], anatomy: { armStyleL: 'Tentacle', armStyleR: 'Tentacle', armSet: '2 arms', tentacleLength: 1.4, headShape: 'Bulb', eyeCount: 2, eyeLayout: 'Wide-set', eyeSpread: 1.2, earStyle: 'None', toes: 3, tailStyle: 'None', antennae: 2 } }
  };

  function defaults(id) {
    const s = species[id];
    return { ...CreatureGroom.defaults, furStyle: CreatureGroom.defaultStyle(s), species: id, name: s.label, primary: s.colors[0], accent: s.colors[1], eyes: s.colors[2],
      marking: 'Natural', featuresVisible: true, accessory: 'None', ...Object.fromEntries(Object.keys(ranges).map(key => [key, 1])),
      ...(s.biped ? anatomyDefaults(s) : {}) };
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
      if (!applies(field, spec, profile)) continue;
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

  // Painted gloss (slime), mud and glow arrive as per-vertex channels and drive roughness and emission.
  function paintEffects(material) {
    material.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float gloss;\nattribute float glow;\nvarying float vGloss;\nvarying float vGlow;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGloss = gloss;\nvGlow = glow;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vGloss;\nvarying float vGlow;')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.06, clamp(vGloss, 0.0, 1.0));\nroughnessFactor = mix(roughnessFactor, 1.0, clamp(-vGloss, 0.0, 1.0));')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGlow * 1.8;');
    };
    material.customProgramCacheKey = () => 'creature-paint-effects';
  }

  function materials(profile, s) {
    const make = (extra = {}) => new MeshStandardMaterial({ vertexColors: true, roughness: profile.roughness, ...extra });
    const result = {
      coat: make({ skinning: true }),
      fur: make({ skinning: true, side: THREE.DoubleSide, roughness: Math.max(0.62, profile.roughness) }),
      wet: make({ roughness: 0.34 }),
      eye: make(s.spikes && !s.biped ? { roughness: 0.06, emissive: linear(profile.eyes), emissiveIntensity: 0.35 }
        : s.biped && profile.eyeGlow ? { roughness: 0.06, emissive: linear(profile.eyes), emissiveIntensity: 0.75 } : { roughness: 0.06 }),
      tuft: make({ roughness: 0.9, side: THREE.DoubleSide }),
      horn: make({ roughness: 0.48 }),
      gear: make({ roughness: 0.72, side: THREE.DoubleSide }),
      metal: make({ roughness: 0.32, metalness: 0.85 }),
      glow: make({ roughness: 0.3, emissive: linear(profile.eyes), emissiveIntensity: 1.1 })
    };
    if (s.biped) { paintEffects(result.coat); paintEffects(result.fur); }
    return result;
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
    mesh.userData.paintable = true;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    root.add(mesh);
    root.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton(bones), mesh.matrixWorld);
    return mesh;
  }

  function groom(mesh, m, p, bones, locate, comb, count) {
    const fur = CreatureGroom.build(mesh, m.fur, p, 'torso', 37, {
      count, scale: 1, tipScale: 0.55, direction: comb, color() {},
      region(influence, point) { return locate(bones[influence[0][0]], point); }
    });
    // Painting colors the coat too: the strands follow the body's paint layer.
    if (fur) fur.userData.paintFollow = true;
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

  // Upright creatures share the CB-human skeleton; see humanoid.js.
  const biped = (root, body, p, s, m) => CreatureHumanoid.build(
    { joint, part, taper, strap, skin, ear, eyeball, lids, painter, groom, quality, tone, mixed }, root, body, p, s, m);

  function animations(body, rig, species) {
    if (rig.humanoid) return CreatureHumanoid.clips(body, rig, species);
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
    if (s.biped) CreaturePaint.attach(root, profile.paint);
    root.scale.setScalar(profile.scale);
    return { root, clips: animations(body, rig, s) };
  }

  const markingsFor = s => naturalAnimal(s) ? ['Natural', 'Solid', 'Saddle', 'Patches', 'Spots'] : ['Natural', 'Solid'];
  const gearFor = s => s.biped ? ['None', 'Bracers', 'Harness'] : ['None', 'Collar'];
  const hasFeatures = s => Boolean(s.tusks || s.antlers || s.horned || s.goatHorns || s.spikes || s.ridge);
  return { species, ranges, anatomy, looks, anatomyShows, randomizeAnatomy, applies, quality, defaults, build, randomizeProportions, markingsFor, gearFor, hasFeatures };
})();
