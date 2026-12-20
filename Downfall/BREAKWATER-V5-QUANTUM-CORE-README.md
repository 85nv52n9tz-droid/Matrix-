# Breakwater — Quantum Core V5 reconstruction

This is a first-pass 3D reconstruction of the Version 5 Quantum Core design brief recovered from the earlier design discussion. It is intentionally a **standalone design study** and does not alter the live game.

## Preview
Open the interactive browser model:
https://85nv52n9tz-droid.github.io/Matrix-/Downfall/breakwater-v5-quantum-core.html

Drag to orbit, pinch/scroll to zoom, and use the controls to pause or reset the view.

## Blender source
`assets/breakwater-v5-quantum-core.blender.py`

The script creates a complete Blender scene:
- Hexagonal structural containment cage with six uprights, perimeter rails and diagonal trusses
- Suspended faceted cyan quantum crystal with central energy spine and levitation bands
- Two angled orbital races with segmented clamps and locator lights
- Armoured lower reactor drum, replaceable armour tiles and bronze gasket rings
- Radial shock mounts, inspection plates, fasteners, amber status lamps
- Copper power conduits, protective sleeves, radial vents and anchor bolts
- Weathered gunmetal, blue-grey armour, tarnished bronze, copper and restrained emissive cyan/amber materials
- Studio camera and lighting; saves a native `.blend` project and renders a 1600×1600 PNG

## Run in Blender
Use Blender 4.3 or newer. Download the Python script and run it from Blender's Scripting workspace, or run:

```bash
blender --background --python breakwater-v5-quantum-core.blender.py
```

The generated `.blend` and PNG are written beside the script (Blender's // relative path).

## Important
This is a reconstruction from the written design description, not a pixel-matched copy of the original V5 image. The original image was created in a previous chat and was not present in the current file set. Treat this as a reviewable first pass; geometry and finish can be refined against your feedback before anything is integrated into the game.
