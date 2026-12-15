# Creature Studio

A browser editor for game creatures: 28 built-in presets, plus import of self-contained glTF 2.0 GLB models. Export to GLB with skeleton and animations.

Created by Mitchell Peebles.

![Creature Studio](docs/screenshot.png)

## Open it

**Online:** turn on GitHub Pages (Settings > Pages > Deploy from a branch > `main` > `/ (root)`), then open the address GitHub shows there.

**Offline:** download the repository and open `index.html` in a browser with WebGL.

The online copy and a downloaded copy keep separate saved settings. Use **Save JSON** and **Load JSON** to move a creature between them.

## Import, recolor, and groom

1. Extract your model pack. Select **Import GLB** and open the model. For the two tested packs, use:
   - Dire Wolf Lite — `Dire_Wolf_Lite/Dire_Wolf_Lite.glb`
   - Labrador — `GLB/Labrador_AllAnimations.glb`
2. In **Color & Gear**, choose a material and set its tint and strength. This keeps the original texture, so its markings and surface detail remain visible. Repeat for other materials if the model has them.
3. Open **Fur & Detail**, choose a coat style and an application area, then adjust length, density, ruff length, and tip color. Fur starts off on imported models so you can see the original coat first. For the Dire Wolf, try **Plush coat** with **Ruff & tail**. For the Labrador, try **Short coat** and a low length.
4. Select an original animation and use **Play** or drag the scrubber. Fur carries blended bone weights so it follows the creature. **Head** frames the head bone when it is present.
5. **Save JSON** keeps the edits. To resume, import the same original GLB and open the JSON with **Load JSON**. **Export GLB** writes a local copy with textures, fur, skeleton, and animation clips. Check your model pack's terms before sharing model exports.

Tinting and size work on static models. The groom uses meshes with recognizable head, torso and tail bones. Imported models use their own anatomy and animations. The built-in presets retain their shape sliders and older JSON compatibility.

## Realistic presets

The 28 built-in presets are now one continuous skinned body with anatomy, baked shading, set-in eyes, and fur that follows the animation. The **Shape** tab has grouped size sliders; double-click a slider to reset it. **Side** and **Front** set straight views for judging proportions. Body colors are stored as vertex colors, so they export with the GLB. Preview lighting and reflections do not export. For a lighter game model, set **Fur style** to **None** before you export.

## Rig and pose inspection

- Select **Rig** below the preview to show the skeleton. Select a joint to see its local axes. Red is X, green is Y, and blue is Z. The overlay stays in the preview and is excluded from GLB exports.
- The animation menu includes **Pose · Wide stance** and **Pose · Crouch** for built-in presets, plus **Pose · Sit** for suitable animals. Static poses hold while you edit proportions. The existing Idle and locomotion clips are still available, and built-in GLB exports contain the new pose clips.
- In **Shape**, choose **Randomize proportions** for a variation around the species defaults. Use **Undo randomize** to restore the previous proportions. Randomization preserves the creature's identity, color, and overall size.
- The built-in animals retain the Realistic v2 shoulder alignment. Floppy and folded ears follow the outside of the skull and neck, and tail roots extend into the rump for better overlap across slider settings.

## Credits

- three.js r128, MIT License. See `lib/THREE-LICENSE.txt`.
- Lilita One and Nunito fonts, SIL Open Font License 1.1. See `fonts/OFL-lilitaone.txt` and `fonts/OFL-nunito.txt`.

No model packs are included. Model packs you import keep their own license terms.

## License

The code written for this project is released under the MIT License (see `LICENSE`). Third-party libraries and fonts keep their own licenses, listed above.

## Upright creatures and motions

Upright creatures use the same skeleton and bone names as
[Character Studio](https://github.com/302stang86/CB-human), so a game can drive
both the same way. Their 43 motions come from the Universal Animation Library by
Quaternius (CC0, https://quaternius.com).
