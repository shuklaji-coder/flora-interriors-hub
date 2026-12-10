# Blender Cycles GI Lightmap Baking Guide

Because Blender is not installed in the current automated build environment, the Cycles lightmap baker is provided as a ready-to-run Python script at `scripts/bake_cycles_lightmaps.py`.

## Prerequisites
- Blender **4.0+** (4.2 LTS or 4.3 recommended for AgX + OpenImageDenoise)
- Downloaded CC0 assets in `public/assets/` (`npm run download-assets`)

## Steps to Bake Global Illumination Lightmaps

1. Open PowerShell or Terminal in the project root (`d:\flora interriors`).
2. Run Blender in background mode with the baking script:
   ```powershell
   blender --background --python scripts/bake_cycles_lightmaps.py
   ```
   *(If Blender is not on PATH, use `"C:\Program Files\Blender Foundation\Blender 4.2\blender.exe"`.)*
3. The script will:
   - Set metric units (`1 unit = 1 meter`) and `AgX` color management.
   - Construct the showroom shell (`Floor_Main`, `Ceiling_Slab`, `Wall_Left`, `Wall_Right`, `Wall_Back`, `Reception_Counter`) matching Three.js world coordinates.
   - Import the Reception & Living Room CC0 `.glb` models as realistic GI bounce occluders.
   - Generate non-overlapping `UVMap_Lightmap` UV2 coordinates via Smart UV Project.
   - Bake 2K (`2048x2048`) Cycles irradiance lightmaps (`DIFFUSE` direct + indirect, albedo excluded) with OpenImageDenoise into `public/assets/lightmaps/`.
4. Verify the output files in `public/assets/lightmaps/`:
   - `Floor_Main_lightmap.png`
   - `Ceiling_Slab_lightmap.png`
   - `Wall_Left_lightmap.png`
   - `Wall_Right_lightmap.png`
   - `Wall_Back_lightmap.png`
   - `Reception_Counter_lightmap.png`
5. Reload the web app. `ShowroomArchitecture.tsx` automatically detects lightmap PNGs in `/assets/lightmaps/` and binds them to `lightMap` with `uv2` on the architectural PBR materials (and falls back gracefully to real-time HDRI + `RectAreaLight` + `N8AO` + `ContactShadows` when not yet baked).
