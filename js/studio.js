'use strict';

(() => {
  const { species, ranges, anatomy, looks, anatomyShows, randomizeAnatomy, applies, quality, defaults, build, randomizeProportions, markingsFor, gearFor, hasFeatures } = CreatureModels;
  const groom = CreatureGroom;
  const importedEditor = ImportedCreatures;
  const $ = id => document.getElementById(id);
  const storageKey = 'creature-studio.detail.profile.v1';
  const settingsTab = $('tabBody');
  const viewport = $('viewport');
  let profile = defaults('wolf');
  let tab = 'species';
  let toastTimer;
  let rebuildQueued = false;
  let model, mixer, action, imported, proceduralProfile;
  let importRequest = 0;
  let beforeRandomize = null;
  let rigVisible = false, skeletonHelper, axesHelper, selectedBone;
  let rigBones = [];
  const pendingFields = new Set();
  let playing = false;
  let seconds = 0;

  function validate(data) {
    if (!data || data.format !== 'creature-studio' || data.version !== 1 ||
        !Object.hasOwn(species, data.profile?.species)) throw new Error('Choose a Creature Studio profile JSON file.');
    const source = data.profile;
    const s = species[source.species];
    const next = defaults(source.species);
    next.name = typeof source.name === 'string' ? source.name.trim().slice(0, 72) || next.name : next.name;
    for (const field of ['primary', 'accent', 'eyes', 'furTips']) {
      if (/^#[a-f0-9]{6}$/i.test(source[field])) next[field] = source[field];
    }
    for (const [field, [min, max]] of Object.entries({ ...ranges, ...groom.ranges })) {
      if (Number.isFinite(source[field])) next[field] = Math.min(max, Math.max(min, source[field]));
    }
    if (s.biped) for (const [field, spec] of Object.entries(anatomy)) {
      const value = source[field];
      if (spec.type === 'choice' && spec.options.includes(value)) next[field] = value;
      else if (spec.type === 'count' && Number.isFinite(value)) next[field] = Math.min(spec.max, Math.max(spec.min, Math.round(value)));
      else if (spec.type === 'slider' && Number.isFinite(value)) next[field] = Math.min(spec.max, Math.max(spec.min, value));
      else if (spec.type === 'toggle' && typeof value === 'boolean') next[field] = value;
    }
    if (markingsFor(s).includes(source.marking)) next.marking = source.marking;
    if (gearFor(s).includes(source.accessory)) next.accessory = source.accessory;
    if (groom.groomable(s) && groom.styles.includes(source.furStyle)) next.furStyle = source.furStyle;
    for (const field of ['facialDetail', 'clawDetail', 'surfaceDetail']) {
      if (typeof source[field] === 'boolean') next[field] = source[field];
    }
    next.featuresVisible = source.featuresVisible !== false;
    const layer = s.biped && CreaturePaint.sanitize(source.paint);
    if (layer) next.paint = layer;
    return next;
  }

  const snapshot = () => imported
    ? importedEditor.snapshot(imported, profile) : { format: 'creature-studio', version: 1, profile };
  function remember() {
    if (imported) return;
    try { localStorage.setItem(storageKey, JSON.stringify(snapshot())); } catch { /* JSON saves also work with storage disabled. */ }
  }
  try {
    const saved = localStorage.getItem(storageKey) ||
      localStorage.getItem('creature-studio.edition-2.profile.v1') ||
      localStorage.getItem('creature-studio.profile.v1');
    if (saved) profile = validate(JSON.parse(saved));
  } catch { /* Start with the default when stored data is unreadable. */ }

  function toast(message) {
    $('toast').textContent = message;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), 3500);
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    viewport.textContent = 'WebGL is unavailable. Open Creature Studio in a browser with hardware acceleration enabled.';
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  viewport.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.025, 80);
  const orbit = new THREE.OrbitControls(camera, renderer.domElement);
  orbit.enableDamping = true;
  orbit.minDistance = 0.15;
  orbit.maxDistance = 15;
  orbit.maxPolarAngle = Math.PI * 0.508;
  orbit.autoRotateSpeed = 1.6;
  // A small photo-studio environment gives eyes, horn and skin real reflections.
  const studio = new THREE.Scene();
  studio.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 d; void main(){ vec3 c = mix(vec3(0.06,0.05,0.042), vec3(0.25,0.28,0.33), smoothstep(-0.25,0.9,d.y)); gl_FragColor = linearToOutputTexel(vec4(c,1.0)); }'
  })));
  for (const [x, y, z, size, power] of [[7, 8, 6, 5, 3.2], [-9, 4, 1, 4, 1.1], [1, 6, -9, 4, 2.0]]) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power) }));
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  }
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(studio, 0.04).texture;
  scene.add(new THREE.HemisphereLight('#dfe8f2', '#4a3a2a', 0.08));
  const sun = new THREE.DirectionalLight('#ffe9cc', 1.15);
  sun.position.set(4, 6, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 16 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const rim = new THREE.DirectionalLight('#b9dcff', 0.55);
  rim.position.set(-3, 3, -4);
  scene.add(rim);
  const grid = new THREE.GridHelper(16, 64, 0x55796d, 0x2b4542);
  grid.material.transparent = true;
  grid.material.opacity = 0.22;
  grid.position.y = -0.006;
  scene.add(grid);
  const platform = new THREE.Mesh(new THREE.CircleGeometry(1.75, 72),
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#2c3533').convertSRGBToLinear(), roughness: 0.96, envMapIntensity: 0.4 }));
  platform.receiveShadow = true;
  platform.rotation.x = -Math.PI / 2;
  platform.position.y = -0.003;
  scene.add(platform);

  function frame() {
    frameObject(model.root);
  }

  function frameObject(target) {
    const bounds = new THREE.Box3().setFromObject(target);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    focus(center, Math.max(size.x, size.y, size.z));
  }

  function focus(center, size) {
    const fit = Math.min(1, camera.aspect);
    const distance = Math.max(0.15, size * (2.05 / fit));
    orbit.target.copy(center);
    camera.position.copy(center).add(new THREE.Vector3(0.78, 0.32, 0.57).normalize().multiplyScalar(distance));
    orbit.update();
  }

  const rigButton = $('rigBtn');
  const jointSelect = $('jointSel');
  const jointPosition = new THREE.Vector3();
  const jointRotation = new THREE.Quaternion();

  function detachRigOverlay() {
    for (const helper of [skeletonHelper, axesHelper]) {
      if (!helper) continue;
      scene.remove(helper);
      helper.geometry.dispose();
      helper.material.dispose();
    }
    skeletonHelper = axesHelper = selectedBone = null;
  }

  function mountRigOverlay() {
    const previouslySelected = selectedBone?.name;
    detachRigOverlay();
    rigBones = [];
    model.root.traverse(joint => { if (joint.isBone) rigBones.push(joint); });
    rigButton.disabled = rigBones.length === 0;
    rigButton.setAttribute('aria-pressed', String(rigVisible && rigBones.length > 0));
    rigButton.classList.toggle('on', rigVisible && rigBones.length > 0);
    jointSelect.hidden = !rigVisible || rigBones.length === 0;
    if (jointSelect.hidden) return;
    skeletonHelper = new THREE.SkeletonHelper(model.root);
    skeletonHelper.material.depthTest = false;
    skeletonHelper.material.depthWrite = false;
    skeletonHelper.renderOrder = 20;
    skeletonHelper.frustumCulled = false;
    scene.add(skeletonHelper);
    const size = new THREE.Box3().setFromObject(model.root).getSize(new THREE.Vector3()).length();
    axesHelper = new THREE.AxesHelper(Math.max(0.025, size * 0.10));
    axesHelper.material.depthTest = false;
    axesHelper.material.depthWrite = false;
    axesHelper.renderOrder = 21;
    axesHelper.frustumCulled = false;
    scene.add(axesHelper);
    jointSelect.replaceChildren(...rigBones.map((bone, i) => new Option(bone.name || 'Joint ' + (i + 1), String(i))));
    const preferred = rigBones.findIndex(bone => bone.name === previouslySelected);
    jointSelect.value = String(Math.max(0, preferred));
    selectedBone = rigBones[Number(jointSelect.value)];
  }

  rigButton.onclick = () => {
    rigVisible = !rigVisible;
    mountRigOverlay();
  };
  jointSelect.onchange = () => { selectedBone = rigBones[Number(jointSelect.value)]; };

  const clipSelect = $('clipSel');
  const scrub = $('scrub');
  function chooseClip(name, time = 0) {
    if (paintMode) { enterBindPose(); return; }
    const clip = model.clips.find(item => item.name === name) || model.clips.find(item => /idle/i.test(item.name)) || model.clips[0];
    mixer.stopAllAction();
    action = clip ? mixer.clipAction(clip) : null;
    for (const id of ['clipSel', 'playBtn', 'stopBtn', 'scrub']) $(id).disabled = !clip;
    if (!clip) {
      $('timeLbl').textContent = 'No animation clips';
      $('scrub').value = 0;
      playing = false;
      $('playBtn').textContent = 'Play';
      return;
    }
    clipSelect.value = clip.name;
    if (clip.inspectionPose) {
      playing = false;
      $('playBtn').textContent = 'Play';
    }
    $('playBtn').disabled = Boolean(clip.inspectionPose);
    $('scrub').disabled = Boolean(clip.inspectionPose);
    seek(clip.inspectionPose ? 0 : time);
  }

  function seek(time) {
    const duration = action.getClip().duration || 0.001;
    seconds = Math.min(Math.max(0, time), duration);
    action.reset().play();
    action.time = Math.min(seconds, duration - 0.00001);
    mixer.update(0);
    showTime();
  }

  function showTime() {
    const duration = action.getClip().duration || 0.001;
    scrub.value = seconds / duration;
    $('timeLbl').textContent = action.getClip().inspectionPose
      ? 'Static pose' : seconds.toFixed(2) + ' / ' + duration.toFixed(2) + ' s';
  }

  function rebuild(resetCamera = false) {
    mount(build(profile), resetCamera);
  }

  function mount(next, resetCamera = false) {
    const priorClip = clipSelect.value;
    if (model) {
      mixer.stopAllAction();
      mixer.uncacheRoot(model.root);
      scene.remove(model.root);
      if (model.bytes) {
        importedEditor.dispose(model.root);
        model.furMaterial.dispose();
      } else {
        const modelMaterials = new Set();
        model.root.traverse(object => {
          if (!object.isMesh) return;
          modelMaterials.add(object.material);
          if (object.geometry.userData.creatureOwned) object.geometry.dispose();
          if (object.isSkinnedMesh) object.skeleton.dispose();
        });
        modelMaterials.forEach(material => material.dispose());
      }
    }
    model = next;
    scene.add(model.root);
    mountRigOverlay();
    mixer = new THREE.AnimationMixer(model.root);
    clipSelect.replaceChildren(...model.clips.map(clip => new Option(clip.name, clip.name)));
    chooseClip(priorClip, seconds);
    $('headBtn').disabled = Boolean(imported && !imported.head);
    $('stats').textContent = imported
      ? 'Imported GLB · ' + model.clips.length + (model.clips.length === 1 ? ' clip' : ' clips')
      : species[profile.species].label + ' · ' + (species[profile.species].biped ? 'Upright' : 'Four-legged');
    if (resetCamera) frame();
  }

  function update(field, value) {
    profile[field] = value;
    remember();
    pendingFields.add(field);
    if (rebuildQueued) return;
    rebuildQueued = true;
    requestAnimationFrame(() => {
      rebuildQueued = false;
      if (!pendingFields.size) return;
      const change = pendingFields.size === 1 ? pendingFields.values().next().value : undefined;
      pendingFields.clear();
      if (imported) importedEditor.apply(imported, profile, change);
      else if (change === 'name') model.root.userData.creatureName = profile.name;
      else rebuild();
    });
  }

  let host = settingsTab;
  function control(name, input, display) {
    const label = document.createElement('label');
    label.className = 'ctl';
    const row = document.createElement('span');
    row.className = 'ctl-row';
    row.append(name);
    if (display) row.append(display);
    label.append(row, input);
    host.append(label);
    return label;
  }

  function heading(value) {
    const text = document.createElement('h2');
    text.className = 'h';
    text.textContent = value;
    settingsTab.append(text);
  }

  function slider(field, [min, max, text]) {
    const input = document.createElement('input');
    const number = document.createElement('b');
    Object.assign(input, { type: 'range', min, max, step: '0.01', value: profile[field] });
    number.textContent = Math.round(profile[field] * 100) + '%';
    input.addEventListener('input', () => {
      clearRandomization(field);
      number.textContent = Math.round(Number(input.value) * 100) + '%';
      quality.draft = !imported && field !== 'scale';
      update(field, Number(input.value));
    });
    // Full detail returns when the slider is released.
    input.addEventListener('change', () => {
      if (!quality.draft) return;
      quality.draft = false;
      update(field, Number(input.value));
    });
    input.addEventListener('dblclick', () => {
      clearRandomization(field);
      quality.draft = false;
      input.value = 1;
      number.textContent = '100%';
      update(field, 1);
    });
    input.title = 'Double-click to reset';
    control(text, input, number);
  }

  // Upright monsters: anatomy controls grouped under the species picker.
  const openGroups = new Set(['Arms']);
  let beforeAnatomy = null;
  const linkedInputs = new Map();
  const partnerOf = field => /[LR]$/.test(field) && anatomy[field.slice(0, -1) + (field.endsWith('L') ? 'R' : 'L')] ? field.slice(0, -1) + (field.endsWith('L') ? 'R' : 'L') : null;

  function setAnatomy(field, value) {
    beforeAnatomy = null;
    update(field, value);
    const twin = profile.linkArms ? partnerOf(field) : null;
    if (!twin) return;
    update(twin, value);
    const shown = linkedInputs.get(twin);
    if (shown) { shown.input.value = value; shown.number.textContent = shown.format(value); }
  }

  function anatomySlider(field, spec) {
    const input = document.createElement('input');
    const number = document.createElement('b');
    const whole = spec.type === 'count';
    const format = value => whole ? String(Math.round(value)) : spec.def === 0 ? (value > 0 ? '+' : '') + value.toFixed(2) : Math.round(value * 100) + '%';
    Object.assign(input, { type: 'range', min: spec.min, max: spec.max, step: whole ? '1' : '0.01', value: profile[field] });
    number.textContent = format(profile[field]);
    const read = () => whole ? Math.round(Number(input.value)) : Number(input.value);
    input.addEventListener('input', () => {
      number.textContent = format(read());
      quality.draft = !imported;
      setAnatomy(field, read());
    });
    input.addEventListener('change', () => {
      if (!quality.draft) return;
      quality.draft = false;
      setAnatomy(field, read());
      if (whole || anatomy[field] && Object.values(anatomy).some(other => other.show)) refresh(field);
    });
    input.addEventListener('dblclick', () => {
      quality.draft = false;
      input.value = spec.def;
      number.textContent = format(spec.def);
      setAnatomy(field, spec.def);
    });
    input.title = 'Double-click to reset';
    input.id = 'anat-' + field;
    linkedInputs.set(field, { input, number, format });
    control(spec.label, input, number);
  }

  function anatomyChoice(field, spec) {
    const select = document.createElement('select');
    for (const option of spec.options) select.add(new Option(option, option, false, profile[field] === option));
    select.dataset.field = field;
    select.id = 'anat-' + field;
    select.addEventListener('change', () => {
      quality.draft = false;
      setAnatomy(field, select.value);
      refresh(field);
    });
    control(spec.label, select);
  }

  function anatomyToggle(field, spec) {
    const input = document.createElement('input');
    Object.assign(input, { type: 'checkbox', checked: profile[field], id: 'anat-' + field });
    input.addEventListener('change', () => {
      quality.draft = false;
      update(field, input.checked);
      if (field === 'linkArms' && input.checked) {
        for (const other of Object.keys(anatomy)) if (other.endsWith('L') && anatomy[other.slice(0, -1) + 'R']) update(other.slice(0, -1) + 'R', profile[other]);
      }
      refresh(field);
    });
    control(spec.label, input).classList.add('inline-check');
  }

  function copyArm(from, to) {
    quality.draft = false;
    for (const field of Object.keys(anatomy)) if (field.endsWith(from) && anatomy[field.slice(0, -1) + to]) update(field.slice(0, -1) + to, profile[field]);
    refresh();
  }

  function applyAnatomy(next, focusId) {
    quality.draft = false;
    pendingFields.clear();
    profile = next;
    remember();
    rebuild();
    refresh();
    $(focusId)?.focus();
  }

  function anatomyControls(s) {
    const randomize = document.createElement('button');
    randomize.id = 'randomAnatomy';
    randomize.className = 'btn';
    randomize.textContent = 'Randomize anatomy';
    randomize.onclick = () => {
      beforeAnatomy = Object.fromEntries(Object.keys(anatomy).map(field => [field, profile[field]]));
      const saved = beforeAnatomy;
      applyAnatomy(randomizeAnatomy(profile), randomize.id);
      beforeAnatomy = saved;
      refresh();
      $('randomAnatomy')?.focus();
    };
    const undo = document.createElement('button');
    undo.id = 'undoAnatomy';
    undo.className = 'btn';
    undo.textContent = 'Undo randomize';
    undo.disabled = !beforeAnatomy;
    undo.onclick = () => {
      if (!beforeAnatomy) return;
      const next = { ...profile, ...beforeAnatomy };
      beforeAnatomy = null;
      applyAnatomy(next, 'randomAnatomy');
    };
    const reset = document.createElement('button');
    reset.className = 'btn';
    reset.textContent = 'Reset anatomy';
    reset.onclick = () => {
      const fresh = defaults(profile.species);
      beforeAnatomy = null;
      applyAnatomy({ ...profile, ...Object.fromEntries(Object.keys(anatomy).map(field => [field, fresh[field]])) }, 'randomAnatomy');
    };
    const actions = document.createElement('div');
    actions.className = 'shape-actions';
    actions.append(randomize, undo, reset);
    const lookRow = document.createElement('label');
    lookRow.className = 'control';
    lookRow.textContent = 'Starting look ';
    const lookSelect = document.createElement('select');
    lookSelect.id = 'anatomyLook';
    lookSelect.append(new Option('Pick a look...', ''), ...Object.keys(looks).map(name => new Option(name, name)));
    lookSelect.onchange = () => {
      const look = looks[lookSelect.value];
      if (!look) return;
      const fresh = defaults(profile.species);
      const base = Object.fromEntries(Object.keys(anatomy).map(field => [field, fresh[field]]));
      beforeAnatomy = { ...Object.fromEntries(Object.keys(anatomy).map(field => [field, profile[field]])), primary: profile.primary, accent: profile.accent, eyes: profile.eyes };
      const [primary, accent, eyes] = look.colors;
      applyAnatomy({ ...profile, ...base, ...look.anatomy, primary, accent, eyes }, 'undoAnatomy');
    };
    lookRow.append(lookSelect);
    settingsTab.append(actions, lookRow);
    linkedInputs.clear();
    let group = null;
    for (const [field, spec] of Object.entries(anatomy)) {
      if (!anatomyShows(field, profile)) continue;
      if (spec.group !== group) {
        group = spec.group;
        const details = document.createElement('details');
        details.className = 'anatomy-group';
        details.open = openGroups.has(group);
        const name = group;
        details.addEventListener('toggle', () => { if (details.open) openGroups.add(name); else openGroups.delete(name); });
        const summary = document.createElement('summary');
        summary.className = 'h';
        summary.textContent = group;
        const body = document.createElement('div');
        body.className = 'anatomy-body';
        details.append(summary, body);
        settingsTab.append(details);
        host = body;
      }
      if (spec.type === 'choice') anatomyChoice(field, spec);
      else if (spec.type === 'toggle') anatomyToggle(field, spec);
      else anatomySlider(field, spec);
      if (field === 'handR') host.append(Object.assign(document.createElement('div'), { className: 'shape-actions' }));
      if (field === 'fingersR') {
        const left = document.createElement('button'), right = document.createElement('button');
        left.className = right.className = 'btn';
        left.textContent = 'Copy left arm to right';
        right.textContent = 'Copy right arm to left';
        left.onclick = () => copyArm('L', 'R');
        right.onclick = () => copyArm('R', 'L');
        const row = document.createElement('div');
        row.className = 'shape-actions';
        row.append(left, right);
        host.append(row);
      }
    }
    host = settingsTab;
  }

  function color(field, text) {
    const input = document.createElement('input');
    Object.assign(input, { type: 'color', className: 'sw-custom', value: profile[field] });
    input.addEventListener('input', () => update(field, input.value));
    control(text, input).classList.add('wardrobe-color');
  }

  function toggle(field, text) {
    const input = document.createElement('input');
    Object.assign(input, { type: 'checkbox', checked: profile[field] });
    input.addEventListener('change', () => update(field, input.checked));
    control(text, input).classList.add('inline-check');
  }

  function dropdown(text, choices, field) {
    const select = document.createElement('select');
    for (const option of choices) select.add(new Option(option, option, false, profile[field] === option));
    select.addEventListener('change', () => {
      if (imported && field === 'furStyle' && !importedEditor.zonesFor(select.value).includes(profile.furZones)) {
        profile.furZones = 'Ruff & tail';
      }
      update(field, select.value);
      if (field === 'furStyle') {
        refresh();
        settingsTab.querySelector('[data-field="furStyle"]').focus();
      }
    });
    select.dataset.field = field;
    control(text, select);
  }

  function nameControl(defaultName) {
    const input = document.createElement('input');
    input.id = 'creatureName';
    input.maxLength = 72;
    input.value = profile.name;
    input.addEventListener('change', () => {
      input.value = input.value.trim() || defaultName;
      update('name', input.value);
    });
    control('Name', input);
  }

  function importedControls() {
    if (tab === 'species') {
      heading('Imported model');
      const name = document.createElement('p');
      name.className = 'asset-name';
      name.textContent = imported.fileName;
      settingsTab.append(name);
      nameControl(imported.name);
      const back = document.createElement('button');
      back.className = 'btn';
      back.textContent = 'Return to built-in presets';
      back.onclick = () => switchProfile(proceduralProfile);
      settingsTab.append(back);
    } else if (tab === 'shape') {
      heading('Model size');
      slider('scale', importedEditor.ranges.scale);
    } else if (tab === 'appearance') {
      heading('Color');
      const select = document.createElement('select');
      imported.materials.forEach((item, i) => {
        select.add(new Option(item.name, String(i), false, i === profile.coatSurface));
      });
      select.onchange = () => {
        profile.surfaceEdits[profile.coatSurface] = {
          tint: profile.tint, tintStrength: profile.tintStrength, roughness: profile.roughness
        };
        const next = Number(select.value);
        const edit = profile.surfaceEdits[next];
        Object.assign(profile, edit || { tint: '#d4a687', tintStrength: 0, roughness: imported.materials[next].originalRoughness ?? 0.85 });
        update('coatSurface', next);
        refresh();
        settingsTab.querySelector('select').focus();
      };
      control('Material to tint', select);
      color('tint', 'Tint color');
      slider('tintStrength', importedEditor.ranges.tintStrength);
      slider('roughness', importedEditor.ranges.roughness);
    } else {
      heading('Fur');
      if (!imported.sources.length) {
        const note = document.createElement('p');
        note.textContent = 'This model can be tinted. Fur uses a skinned animal mesh with head, body, and tail bones.';
        settingsTab.append(note);
        return;
      }
      dropdown('Fur style', groom.styles, 'furStyle');
      if (profile.furStyle !== 'None') {
        dropdown('Apply fur to', importedEditor.zonesFor(profile.furStyle), 'furZones');
        for (const field of ['furLength', 'furDensity', 'ruffLength']) slider(field, groom.ranges[field]);
        color('furTips', 'Fur tip color');
        slider('furTint', groom.ranges.furTint);
      }
    }
  }

  function clearRandomization(field) {
    if (!Object.hasOwn(ranges, field)) return;
    beforeRandomize = null;
    const result = $('undoProportions');
    if (result) result.disabled = true;
  }

  function applyProportionChange(next, focusId) {
    quality.draft = false;
    pendingFields.clear();
    profile = next;
    remember();
    rebuild();
    refresh();
    $(focusId)?.focus();
  }

  // Rebuilds the side panel; keeps the scroll position and the focused control.
  function refresh(focusField) {
    const scroll = settingsTab.scrollTop;
    renderTab();
    settingsTab.scrollTop = scroll;
    if (focusField) document.getElementById('anat-' + focusField)?.focus({ preventScroll: true });
  }

  function renderTab() {
    settingsTab.replaceChildren();
    syncPaintMode(tab === 'paint' && !imported && Boolean(species[profile.species]?.biped));
    document.querySelectorAll('[data-tab]').forEach(button => {
      const active = button.dataset.tab === tab;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', active);
    });
    if (imported) {
      importedControls();
      return;
    }
    const s = species[profile.species];
    if (tab === 'species') {
      heading('Creature preset');
      const select = document.createElement('select');
      const groups = new Map();
      for (const [id, spec] of Object.entries(species)) {
        if (!groups.has(spec.category)) {
          const group = document.createElement('optgroup');
          group.label = spec.category;
          select.append(group);
          groups.set(spec.category, group);
        }
        groups.get(spec.category).append(new Option(spec.label, id, false, id === profile.species));
      }
      select.addEventListener('change', () => switchProfile(defaults(select.value)));
      control('Species', select);
      nameControl(s.label);
      const reset = document.createElement('button');
      reset.className = 'btn';
      reset.textContent = 'Reset to species defaults';
      reset.addEventListener('click', () => switchProfile(defaults(profile.species)));
      settingsTab.append(reset);
      if (s.biped) anatomyControls(s);
    } else if (tab === 'paint') {
      if (s.biped) paintControls();
      else {
        const note = document.createElement('p');
        note.className = 'note';
        note.textContent = 'The paint brush works on upright species. Pick one in the Species tab.';
        settingsTab.append(note);
      }
    } else if (tab === 'shape') {
      const reset = document.createElement('button');
      reset.className = 'btn';
      reset.textContent = 'Reset all sizes';
      reset.addEventListener('click', () => {
        beforeRandomize = null;
        const next = { ...profile };
        for (const field of Object.keys(ranges)) next[field] = 1;
        applyProportionChange(next, 'randomProportions');
      });
      const randomize = document.createElement('button');
      randomize.id = 'randomProportions';
      randomize.className = 'btn';
      randomize.textContent = 'Randomize proportions';
      randomize.onclick = () => {
        beforeRandomize = Object.fromEntries(Object.keys(ranges).map(field => [field, profile[field]]));
        applyProportionChange(randomizeProportions(profile), randomize.id);
      };
      const undo = document.createElement('button');
      undo.id = 'undoProportions';
      undo.className = 'btn';
      undo.textContent = 'Undo randomize';
      undo.disabled = !beforeRandomize;
      undo.onclick = () => {
        if (!beforeRandomize) return;
        const next = { ...profile, ...beforeRandomize };
        beforeRandomize = null;
        applyProportionChange(next, randomize.id);
      };
      const actions = document.createElement('div');
      actions.className = 'shape-actions';
      actions.append(reset, randomize, undo);
      settingsTab.append(actions);
      let group;
      for (const [field, range] of Object.entries(ranges)) {
        if (!applies(field, s, profile) || (field === 'features' && !profile.featuresVisible)) continue;
        if (range[3] !== group) heading(group = range[3]);
        slider(field, range);
      }
    } else if (tab === 'detail') {
      if (groom.groomable(s)) {
        heading('Fur');
        dropdown('Fur style', groom.styles, 'furStyle');
        if (profile.furStyle !== 'None') {
          for (const field of ['furLength', 'furDensity', 'ruffLength']) slider(field, groom.ranges[field]);
          color('furTips', 'Fur tip color');
          slider('furTint', groom.ranges.furTint);
        }
      }
      heading('Surface detail');
      slider('roughness', groom.ranges.roughness);
      toggle('facialDetail', s.biped ? 'Facial markings' : 'Nostrils and whiskers');
      if (!s.hooves && (!s.biped || s.muzzleForm)) toggle('clawDetail', 'Claws');
      if (s.spikes || s.muzzleForm === 'lizard' || (!s.biped && !s.hooves)) {
        toggle('surfaceDetail', s.biped ? 'Raised plates' : 'Paw pads');
      }
    } else {
      heading('Color & gear');
      color('primary', 'Base color');
      color('accent', 'Accent color');
      color('eyes', 'Eye color');
      dropdown('Markings', markingsFor(s), 'marking');
      dropdown('Gear', gearFor(s), 'accessory');
      if (hasFeatures(s)) toggle('featuresVisible', 'Show horns, tusks, antlers or spines');
    }
  }

  function switchProfile(next) {
    beforeRandomize = null;
    quality.draft = false;
    pendingFields.clear();
    importRequest++;
    imported = null;
    profile = next;
    remember();
    rebuild(true);
    refresh();
  }

  function download(payload, extension, type, title) {
    const stem = title.trim().replace(/[^\p{L}\p{N}_ -]+/gu, '').replace(/\s+/g, '-').slice(0, 72) || 'creature';
    const url = URL.createObjectURL(new Blob([payload], { type }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = stem + '.' + extension;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }


  // Paint tab: soft brush strokes kept as their own layer over the base colors.
  const brush = { kind: 'Color', color: '#c0392b', size: 0.045, soft: 0.7, opacity: 1, mirror: true, erase: false };
  const brushKinds = { Color: 0, Mud: 2, Slime: 3, Glow: 4 };
  const kindColors = { Slime: '#6fd04a', Glow: '#3dffb0' };
  let paintMode = false, stroke = null;
  const paintUi = {};
  const ringMaterial = opacity => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  const brushRings = [0, 1].map(() => {
    const group = new THREE.Group(), outer = new THREE.Mesh(new THREE.RingGeometry(0.965, 1, 64), ringMaterial(0.9)),
      inner = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 48), ringMaterial(0.45));
    outer.renderOrder = inner.renderOrder = 20;
    group.add(outer, inner);
    group.userData.inner = inner;
    group.visible = false;
    scene.add(group);
    return group;
  });
  const hideRings = () => brushRings.forEach(ring => { ring.visible = false; });
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  const zAxis = new THREE.Vector3(0, 0, 1);

  function enterBindPose() {
    playing = false;
    $('playBtn').textContent = 'Play';
    mixer.stopAllAction();
    action = null;
    // The skeleton's rest matrices were taken at scale 1, so the pose is restored at scale 1 and then scaled back.
    // Doing it at another size squashes or stretches the bones and leaves them that way after the clip returns.
    const size = model.root.scale.clone();
    model.root.scale.set(1, 1, 1);
    model.root.updateMatrixWorld(true);
    model.root.traverse(object => { if (object.isSkinnedMesh) object.skeleton.pose(); });
    model.root.scale.copy(size);
    model.root.updateMatrixWorld(true);
    for (const id of ['clipSel', 'playBtn', 'stopBtn', 'scrub']) $(id).disabled = true;
    $('timeLbl').textContent = 'Paint pose';
  }

  function syncPaintMode(want) {
    if (want === paintMode) return;
    paintMode = want;
    if (!model) return;
    if (want) enterBindPose();
    else {
      hideRings();
      stroke = null;
      renderer.domElement.style.cursor = '';
      chooseClip(clipSelect.value, seconds);
    }
  }

  // The painted point and surface normal in body space (the model's own units).
  function pickSurface(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(CreaturePaint.surfaces(model.root), false)[0];
    if (!hit) return null;
    return { p: model.root.worldToLocal(hit.point.clone()), n: hit.face.normal.clone().normalize() };
  }

  function placeRings(hit) {
    const mirrored = brush.mirror && Math.abs(hit.p.x) > brush.size / model.root.scale.x * 0.25;
    [[hit, true], [{ p: hit.p.clone().setX(-hit.p.x), n: hit.n.clone().setX(-hit.n.x) }, mirrored]].forEach(([spot, shown], i) => {
      const ring = brushRings[i];
      ring.visible = shown;
      if (!shown) return;
      ring.position.copy(model.root.localToWorld(spot.p.clone().addScaledVector(spot.n, 0.002)));
      ring.quaternion.setFromUnitVectors(zAxis, spot.n);
      ring.scale.setScalar(brush.size);
      ring.userData.inner.scale.setScalar(Math.max(0.02, 1 - brush.soft));
    });
  }

  const paintLayer = () => profile.paint || (profile.paint = { stamps: [], strokes: [] });
  function addStamp(p, n) {
    const layer = paintLayer(), radius = brush.size / model.root.scale.x, r4 = v => Math.round(v * 1e4) / 1e4, r2 = v => Math.round(v * 100) / 100;
    const make = sign => [r4(p.x * sign), r4(p.y), r4(p.z), r2(n.x * sign), r2(n.y), r2(n.z), r4(radius), brush.soft, brush.opacity, brush.color, brush.erase ? 1 : brushKinds[brush.kind]];
    const list = [make(1)];
    if (brush.mirror && Math.abs(p.x) > radius * 0.25) list.push(make(-1));
    for (const stamp of list) {
      if (layer.stamps.length >= CreaturePaint.MAX_STAMPS) { toast('Paint limit reached. Clear some paint to keep going.'); return; }
      layer.stamps.push(stamp);
      CreaturePaint.stampAll(model.root, stamp);
      stroke.count++;
    }
  }

  // Stamps are spaced along the drag, so fast strokes stay continuous.
  function dab(hit) {
    const step = Math.max(brush.size / model.root.scale.x * 0.18, 0.0004), last = stroke.last;
    if (!last) { addStamp(hit.p, hit.n); stroke.last = hit; return; }
    const direction = hit.p.clone().sub(last.p), distance = direction.length();
    if (distance < step) return;
    const count = Math.min(200, Math.floor(distance / step));
    for (let i = 1; i <= count; i++) {
      const t = i * step / distance;
      addStamp(last.p.clone().addScaledVector(direction, t), last.n.clone().lerp(hit.n, t).normalize());
    }
    stroke.last = { p: last.p.clone().addScaledVector(direction, count * step / distance), n: hit.n };
  }

  function syncPaintButtons() {
    if (!paintUi.undo) return;
    paintUi.undo.disabled = !profile.paint?.strokes.length;
    paintUi.clear.disabled = !profile.paint?.stamps.length;
    paintUi.count.textContent = (profile.paint?.strokes.length || 0) + ' strokes';
  }
  function undoStroke() {
    const layer = profile.paint;
    if (!layer?.strokes.length) return;
    layer.stamps.length -= layer.strokes.pop();
    CreaturePaint.replay(model.root, layer.stamps);
    remember();
    syncPaintButtons();
  }
  function clearPaint() {
    delete profile.paint;
    CreaturePaint.replay(model.root, []);
    remember();
    syncPaintButtons();
  }

  // Capture phase: a drag that starts on the creature paints, and the orbit controls never see it.
  viewport.addEventListener('pointerdown', event => {
    if (!paintMode || event.button !== 0 || event.target !== renderer.domElement) return;
    const hit = pickSurface(event);
    if (!hit) return;
    event.stopPropagation();
    event.preventDefault();
    renderer.domElement.setPointerCapture(event.pointerId);
    stroke = { count: 0, last: null };
    dab(hit);
    placeRings(hit);
  }, true);
  renderer.domElement.addEventListener('pointermove', event => {
    if (!paintMode) return;
    const hit = pickSurface(event);
    renderer.domElement.style.cursor = hit ? 'crosshair' : '';
    if (!hit) { hideRings(); if (stroke) stroke.last = null; return; }
    placeRings(hit);
    if (stroke) dab(hit);
  });
  const endStroke = () => {
    if (!stroke) return;
    if (stroke.count) { paintLayer().strokes.push(stroke.count); remember(); }
    stroke = null;
    syncPaintButtons();
  };
  renderer.domElement.addEventListener('pointerup', endStroke);
  renderer.domElement.addEventListener('pointercancel', endStroke);
  renderer.domElement.addEventListener('pointerleave', () => { if (!stroke) hideRings(); });

  function paintControls() {
    const note = document.createElement('p');
    note.className = 'note';
    note.textContent = 'Drag on the creature to paint. Drag on the background to orbit. Paint sits on top of the base colors, so skin and outfit colors can still change, and fur takes the paint too. Mud is rough and dirty, slime is glossy, and glow lights up. The pose resets while you paint.';
    settingsTab.append(note);
    const kind = document.createElement('select');
    kind.id = 'paintKind';
    kind.append(...Object.keys(brushKinds).map(name => new Option(name === 'Color' ? 'Color paint' : name === 'Mud' ? 'Mud and dirt' : name === 'Slime' ? 'Slime and gloss' : 'Glow', name, false, name === brush.kind)));
    control('Brush type', kind);
    const color = Object.assign(document.createElement('input'), { type: 'color', value: brush.color, id: 'paintColor' });
    color.addEventListener('input', () => { brush.color = color.value; if (brush.erase) { brush.erase = false; paintUi.erase.checked = false; } });
    control('Paint color', color);
    const syncKind = () => { color.disabled = brush.kind === 'Mud'; color.parentElement.style.opacity = color.disabled ? 0.4 : 1; };
    kind.addEventListener('change', () => {
      brush.kind = kind.value;
      brush.erase = false;
      if (paintUi.erase) paintUi.erase.checked = false;
      if (kindColors[brush.kind]) { brush.color = kindColors[brush.kind]; color.value = brush.color; }
      syncKind();
    });
    syncKind();
    const range = (id, label, min, max, step, key, show, scale = 1) => {
      const input = Object.assign(document.createElement('input'), { type: 'range', min, max, step, value: brush[key] / scale, id });
      const out = document.createElement('b');
      out.textContent = show(brush[key]);
      input.addEventListener('input', () => { brush[key] = Number(input.value) * scale; out.textContent = show(brush[key]); });
      control(label, input, out);
    };
    range('paintSize', 'Brush radius', 0.015, 0.15, 0.005, 'size', v => (v * 39.37).toFixed(1) + ' in');
    range('paintSoft', 'Edge softness', 0, 100, 1, 'soft', v => Math.round(v * 100) + '%', 0.01);
    range('paintOpacity', 'Opacity', 5, 100, 1, 'opacity', v => Math.round(v * 100) + '%', 0.01);
    const toggle = (id, label, key) => {
      const input = Object.assign(document.createElement('input'), { type: 'checkbox', checked: brush[key], id });
      input.addEventListener('change', () => { brush[key] = input.checked; });
      control(label, input);
      return input;
    };
    toggle('paintMirror', 'Mirror (X-axis symmetry)', 'mirror');
    paintUi.erase = toggle('paintErase', 'Eraser', 'erase');
    const actions = document.createElement('div');
    actions.className = 'shape-actions';
    paintUi.undo = Object.assign(document.createElement('button'), { className: 'btn', id: 'paintUndo', textContent: 'Undo stroke' });
    paintUi.clear = Object.assign(document.createElement('button'), { className: 'btn', id: 'paintClear', textContent: 'Clear all paint' });
    paintUi.count = document.createElement('p');
    paintUi.count.className = 'note';
    paintUi.undo.onclick = undoStroke;
    paintUi.clear.onclick = clearPaint;
    actions.append(paintUi.undo, paintUi.clear);
    settingsTab.append(actions, paintUi.count);
    syncPaintButtons();
  }

  document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => {
    tab = button.dataset.tab;
    refresh();
  }));
  $('frameBtn').onclick = frame;
  for (const [id, direction] of [['sideBtn', [1, 0.06, 0]], ['frontBtn', [0, 0.06, 1]]]) {
    $(id).onclick = () => {
      frame();
      const distance = camera.position.distanceTo(orbit.target);
      camera.position.copy(orbit.target).add(new THREE.Vector3(...direction).normalize().multiplyScalar(distance));
      orbit.update();
    };
  }
  $('headBtn').onclick = () => {
    if (imported?.head) {
      const center = imported.head.getWorldPosition(new THREE.Vector3());
      focus(center, imported.extent.length() * profile.scale * 0.25);
    } else if (!imported) {
      const bone = model.root.getObjectByName('Head'), spec = species[profile.species];
      const size = (spec.biped ? spec.stature * 0.2 : spec.head * 2.6) * profile.head * profile.scale;
      focus(bone.getWorldPosition(new THREE.Vector3()), size);
    }
  };
  $('importBtn').onclick = () => $('glbIn').click();
  $('glbIn').onchange = async () => {
    const file = $('glbIn').files[0];
    $('glbIn').value = '';
    if (!file) return;
    const request = ++importRequest;
    toast('Loading GLB…');
    try {
      const next = await importedEditor.open(await file.arrayBuffer(), file.name);
      if (request !== importRequest) {
        importedEditor.dispose(next.root);
        next.furMaterial.dispose();
        return;
      }
      pendingFields.clear();
      if (!imported) proceduralProfile = profile;
      beforeRandomize = null;
      quality.draft = false;
      imported = next;
      profile = importedEditor.defaults(next);
      importedEditor.apply(next, profile);
      playing = false;
      seconds = 0;
      $('playBtn').textContent = 'Play';
      mount(next, true);
      tab = 'appearance';
      refresh();
      toast('Model imported.');
    } catch (error) {
      if (request === importRequest) toast(error.message || 'Could not read this GLB.');
    }
  };
  $('turnBtn').onclick = () => {
    orbit.autoRotate = !orbit.autoRotate;
    $('turnBtn').setAttribute('aria-pressed', orbit.autoRotate);
    $('turnBtn').classList.toggle('on', orbit.autoRotate);
  };
  $('saveBtn').onclick = () => download(JSON.stringify(snapshot(), null, 2), 'json', 'application/json', profile.name);
  $('loadBtn').onclick = () => $('jsonIn').click();
  $('jsonIn').onchange = async () => {
    const file = $('jsonIn').files[0];
    $('jsonIn').value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.format === importedEditor.format) {
        if (!imported) throw new Error('Import the original GLB before loading its settings.');
        const next = importedEditor.validate(data, imported);
        pendingFields.clear();
        profile = next;
        importedEditor.apply(imported, profile);
        refresh();
      } else switchProfile(validate(data));
      toast('Creature settings loaded.');
    } catch (error) { toast(error.message || 'Could not load this Creature Studio JSON file.'); }
  };
  $('glbBtn').onclick = async () => {
    const selected = imported;
    const settings = JSON.parse(JSON.stringify(profile));
    const exportButton = $('glbBtn');
    exportButton.disabled = true;
    let copy;
    try {
      if (selected) {
        copy = await importedEditor.open(selected.bytes, selected.fileName);
        importedEditor.apply(copy, settings);
      } else {
        const liveQuality = quality.draft;
        quality.draft = false;
        try { copy = build(settings); } finally { quality.draft = liveQuality; }
      }
      const data = await new Promise((resolve, reject) => {
        new THREE.GLTFExporter().parse(copy.root, resolve, {
          binary: true, animations: copy.clips
        }).catch(reject);
      });
      download(data, 'glb', 'model/gltf-binary', settings.name);
      toast('GLB exported.');
    } catch (error) {
      toast('GLB export failed.');
      console.error(error);
    } finally {
      if (selected && copy) {
        importedEditor.dispose(copy.root);
        copy.furMaterial.dispose();
      }
      exportButton.disabled = false;
    }
  };
  clipSelect.onchange = () => chooseClip(clipSelect.value);
  $('playBtn').onclick = () => {
    playing = !playing;
    if (playing && seconds >= action.getClip().duration) seek(0);
    $('playBtn').textContent = playing ? 'Pause' : 'Play';
  };
  $('stopBtn').onclick = () => {
    playing = false;
    $('playBtn').textContent = 'Play';
    seek(0);
  };
  scrub.oninput = () => {
    playing = false;
    $('playBtn').textContent = 'Play';
    seek(Number(scrub.value) * action.getClip().duration);
  };

  new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = viewport;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const previousAspect = camera.aspect;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (model && Math.abs(previousAspect - camera.aspect) > 0.25) frame();
  }).observe(viewport);

  rebuild(true);
  refresh();
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const delta = Math.min(0.05, clock.getDelta());
    if (playing && action) {
      mixer.update(delta);
      seconds = action.time;
      showTime();
    }
    if (selectedBone && axesHelper) {
      selectedBone.getWorldPosition(jointPosition);
      selectedBone.getWorldQuaternion(jointRotation);
      axesHelper.position.copy(jointPosition);
      axesHelper.quaternion.copy(jointRotation);
    }
    orbit.update();
    renderer.render(scene, camera);
  });
})();
