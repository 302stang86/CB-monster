'use strict';

window.ImportedCreatures = (() => {
  const { Box3, Color, GLTFLoader, Group, MeshStandardMaterial, Vector2, Vector3 } = THREE;
  const format = 'creature-studio-import';
  const ranges = {
    scale: [0.6, 1.6, 'Size'],
    tintStrength: [0, 1, 'Color strength'],
    ...CreatureGroom.ranges,
    roughness: [0, 1, 'Surface roughness']
  };
  const bareSurface = /mouth|teeth|tongue|eye|pupil|claw|hoof|collar|leather|metal|bone|glint/i;
  const headBone = /^(?:def[-_])?head\d*$/i;
  const tailBone = /tail/i;
  const torsoBone = /spine|pelvis|hips|chest|sternum|belly|back/i;

  function manifest(bytes) {
    if (bytes.byteLength < 20) throw new Error('Choose an extracted GLB model.');
    const header = new DataView(bytes);
    const size = header.getUint32(12, true);
    if (header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2 ||
        header.getUint32(16, true) !== 0x4e4f534a || header.getUint32(8, true) !== bytes.byteLength ||
        size > bytes.byteLength - 20) throw new Error('Choose an extracted glTF 2.0 GLB model.');
    const data = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, size)));
    const resources = [...data.images || [], ...data.buffers || []];
    if (resources.some(item => item.uri && !item.uri.startsWith('data:'))) {
      throw new Error('This GLB references external files. Use a GLB with embedded textures.');
    }
    if (data.extensionsRequired?.some(name => /draco|meshopt|basisu/i.test(name))) {
      throw new Error('This GLB uses compressed geometry or textures. Re-export it with standard GLB compression disabled.');
    }
  }

  async function open(bytes, fileName) {
    manifest(bytes);
    const gltf = await new Promise((resolve, reject) => new GLTFLoader().parse(bytes, '', resolve, reject));
    const root = new Group();
    root.name = 'ImportedCreature';
    root.add(gltf.scene);
    const materials = new Map();
    const sources = [];
    let head = null, tail = null;
    root.traverse(node => {
      if (node.isBone && headBone.test(node.name)) head ??= node;
      if (node.isBone && tailBone.test(node.name)) tail ??= node;
      if (!node.isMesh) return;
      node.castShadow = true;
      if (node.isSkinnedMesh) node.frustumCulled = false;
      const items = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of items) {
        if (!materials.has(material)) materials.set(material, {
          material, name: material.name || 'Surface ' + (materials.size + 1),
          originalColor: material.color?.clone(), originalRoughness: material.roughness
        });
      }
      if (node.isSkinnedMesh && !node.name.startsWith('Fur_') && !Array.isArray(node.material) && !bareSurface.test(node.material.name) &&
          node.geometry.attributes.normal && node.geometry.attributes.skinIndex && node.geometry.attributes.skinWeight &&
          node.skeleton.bones.some(bone => headBone.test(bone.name)) &&
          node.skeleton.bones.some(bone => tailBone.test(bone.name)) &&
          node.skeleton.bones.some(bone => torsoBone.test(bone.name))) sources.push(node);
    });
    if (!materials.size) {
      dispose(root);
      throw new Error('This GLB has no visible mesh.');
    }
    root.updateMatrixWorld(true);
    const bounds = new Box3().setFromObject(root);
    const extent = bounds.getSize(new Vector3());
    const name = fileName.replace(/\.glb$/i, '');
    const model = {
      root, name, fileName, bytes, head, tail, sources, materials: [...materials.values()], extent,
      clips: gltf.animations, fur: [], images: new WeakMap(), directions: new WeakMap(), offset: -bounds.min.y,
      furMaterial: new MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.85 })
    };
    if (head && tail) for (const mesh of sources) {
      const front = mesh.worldToLocal(head.getWorldPosition(new Vector3()));
      const back = mesh.worldToLocal(tail.getWorldPosition(new Vector3()));
      const direction = back.sub(front).normalize();
      direction.y -= 0.45;
      model.directions.set(mesh, direction);
    }
    return model;
  }

  function defaults(model) {
    const coat = Math.max(0, model.materials.findIndex(item => !bareSurface.test(item.name)));
    const isWolf = /wolf/i.test(model.name);
    return {
      ...CreatureGroom.defaults, coatSurface: coat, scale: 1, tintStrength: 0, roughness: model.materials[coat].originalRoughness ?? 0.85,
      tint: '#d4a687', surfaceEdits: {}, furStyle: 'None', furLength: isWolf ? 0.65 : 0.38, furDensity: 1,
      furTint: 0.12, furTips: '#c4b8a7', furZones: 'Body, ruff & tail',
      name: model.name.slice(0, 72)
    };
  }

  function validate(data, model) {
    if (data?.format !== format || data.version !== 1 || data.source?.name !== model.fileName ||
        data.source?.size !== model.bytes.byteLength) throw new Error('Import the original GLB before loading its settings.');
    const next = defaults(model);
    const source = data.profile || {};
    for (const [key, [min, max]] of Object.entries(ranges)) {
      if (Number.isFinite(source[key])) next[key] = Math.min(max, Math.max(min, source[key]));
    }
    for (const key of ['tint', 'furTips']) if (/^#[a-f\d]{6}$/i.test(source[key])) next[key] = source[key];
    if (typeof source.name === 'string' && source.name.trim()) next.name = source.name.trim().slice(0, 72);
    if (Number.isInteger(source.coatSurface) && model.materials[source.coatSurface]) next.coatSurface = source.coatSurface;
    model.materials.forEach((_, i) => {
      const edit = source.surfaceEdits?.[i];
      if (!edit || !/^#[a-f\d]{6}$/i.test(edit.tint) || !Number.isFinite(edit.tintStrength)) return;
      next.surfaceEdits[i] = {
        tint: edit.tint, tintStrength: Math.min(1, Math.max(0, edit.tintStrength)),
        roughness: Number.isFinite(edit.roughness) ? Math.min(1, Math.max(0, edit.roughness)) : model.materials[i].originalRoughness ?? 0.85
      };
    });
    if (model.sources.length && CreatureGroom.styles.includes(source.furStyle)) next.furStyle = source.furStyle;
    const zoneOptions = zonesFor(next.furStyle);
    if (zoneOptions.includes(source.furZones)) next.furZones = source.furZones;
    else if (next.furStyle === 'Mane & tail') next.furZones = 'Ruff & tail';
    return next;
  }

  const zones = ['Body, ruff & tail', 'Body only', 'Ruff & tail', 'Ruff only', 'Tail only'];
  const zonesFor = style => style === 'Mane & tail' ? zones.slice(2) : zones;
  const allowedRegions = {
    'Body, ruff & tail': ['torso', 'mane', 'tail', 'limb'], 'Body only': ['torso', 'limb'],
    'Ruff & tail': ['mane', 'tail'], 'Ruff only': ['mane'], 'Tail only': ['tail']
  };

  function getPixels(model, map) {
    if (!map?.image) return null;
    if (!model.images.has(map.image)) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(1024, map.image.width);
      canvas.height = Math.min(1024, map.image.height);
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.drawImage(map.image, 0, 0, canvas.width, canvas.height);
      model.images.set(map.image, context.getImageData(0, 0, canvas.width, canvas.height));
    }
    return model.images.get(map.image);
  }

  function groomOptions(model, mesh, profile, count) {
    const map = mesh.material.map;
    const uv = mesh.geometry.attributes.uv;
    const pixels = uv && getPixels(model, map);
    const coords = new Vector2(), local = new Vector3();
    const direction = model.directions.get(mesh) || new Vector3(0, -0.45, -1);
    const sampled = new Color();
    if (pixels) map.updateMatrix();
    mesh.geometry.computeBoundingBox();
    const box = mesh.geometry.boundingBox.getSize(local);
    const scale = Math.max(box.x, box.y, box.z) / 2.2;
    return {
      count, scale, direction,
      region(influences) {
        const strongest = mesh.skeleton.bones[influences[0][0]]?.name || '';
        let region = 'torso';
        if (/tail/i.test(strongest)) region = 'tail';
        else if (/neck|scapula/i.test(strongest)) region = 'mane';
        else if (/head|ear|jaw|tongue|lip|socket|hand|paw|foot|finger|toe|shin|calf|forearm/i.test(strongest)) return null;
        else if (/thigh|upper.?arm/i.test(strongest)) region = 'limb';
        return allowedRegions[profile.furZones].includes(region) ? region : null;
      },
      color(ids, weights, color) {
        if (pixels) {
          coords.set(0, 0);
          for (let j = 0; j < 3; j++) {
            coords.x += uv.getX(ids[j]) * weights[j];
            coords.y += uv.getY(ids[j]) * weights[j];
          }
          map.transformUv(coords);
          const x = Math.max(0, Math.min(pixels.width - 1, Math.floor(coords.x * pixels.width)));
          const y = Math.max(0, Math.min(pixels.height - 1, Math.floor(coords.y * pixels.height)));
          const i = (y * pixels.width + x) * 4;
          sampled.setRGB(pixels.data[i] / 255, pixels.data[i + 1] / 255, pixels.data[i + 2] / 255);
          if (map.encoding === THREE.sRGBEncoding) sampled.convertSRGBToLinear();
          color.multiply(sampled);
        }
      }
    };
  }

  function apply(model, profile, change) {
    model.root.scale.setScalar(profile.scale);
    model.root.position.y = model.offset * profile.scale;
    model.root.userData.creatureName = profile.name;
    model.root.updateMatrixWorld(true);
    model.materials.forEach(({ material, originalColor, originalRoughness }, i) => {
      const edit = i === profile.coatSurface ? profile : profile.surfaceEdits?.[i];
      if (originalColor) {
        material.color.copy(originalColor);
        if (edit) {
          const tint = new Color(edit.tint).convertSRGBToLinear();
          material.color.multiply(new Color(0xffffff).lerp(tint, edit.tintStrength));
        }
      }
      if (typeof originalRoughness === 'number') {
        material.roughness = edit?.roughness ?? originalRoughness;
      }
    });
    model.furMaterial.roughness = profile.roughness;
    if (change === 'name' || change === 'scale' || change === 'roughness') return;
    for (const fur of model.fur) {
      fur.parent.remove(fur);
      fur.geometry.dispose();
    }
    model.fur.length = 0;
    if (!model.sources.length || profile.furStyle === 'None') return;
    model.sources.forEach((mesh, i) => {
      const options = groomOptions(model, mesh, profile, Math.max(600, Math.ceil(5500 / model.sources.length)));
      const fur = CreatureGroom.build(mesh, model.furMaterial, profile, 'torso', 701 + i, options);
      if (fur) model.fur.push(fur);
    });
  }

  function dispose(root) {
    const geometries = new Set(), materials = new Set(), textures = new Set(), images = new Set(), skeletons = new Set();
    root.traverse(node => {
      if (!node.isMesh) return;
      geometries.add(node.geometry);
      if (node.skeleton) skeletons.add(node.skeleton);
      for (const material of [].concat(node.material)) {
        materials.add(material);
        for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
      }
    });
    geometries.forEach(value => value.dispose());
    materials.forEach(value => value.dispose());
    skeletons.forEach(value => value.dispose?.());
    textures.forEach(value => {
      value.dispose();
      if (value.image?.close) images.add(value.image);
    });
    images.forEach(value => value.close());
  }

  const snapshot = (model, profile) => ({
    format, version: 1, source: { name: model.fileName, size: model.bytes.byteLength }, profile
  });

  return { open, defaults, validate, ranges, zonesFor, apply, dispose, snapshot, format };
})();
