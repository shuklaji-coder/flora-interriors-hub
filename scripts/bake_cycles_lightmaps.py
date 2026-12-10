"""
FLORA HUB INTERIORS — Blender Cycles Global Illumination Lightmap Baker
======================================================================
Run headless in Blender 4.0+:
  blender --background --python scripts/bake_cycles_lightmaps.py

Produces 2048x2048 irradiance lightmaps (direct + indirect GI, albedo excluded)
into public/assets/lightmaps/ so Three.js applies baked GI over 2K PBR textures.
"""

import os
import math
import bpy
from mathutils import Vector

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODELS_DIR = os.path.join(ROOT_DIR, "public", "assets", "models")
HDRI_PATH = os.path.join(ROOT_DIR, "public", "assets", "hdri", "photo_studio_loft_hall_2k.hdr")
OUT_DIR = os.path.join(ROOT_DIR, "public", "assets", "lightmaps")
os.makedirs(OUT_DIR, exist_ok=True)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0

    # Color management: AgX
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    # Cycles settings
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.refresh_devices()
    for dev_type in ("OPTIX", "CUDA", "HIP", "METAL", "NONE"):
        try:
            prefs.compute_device_type = dev_type
            break
        except Exception:
            continue
    scene.cycles.device = "GPU" if prefs.compute_device_type != "NONE" else "CPU"
    scene.cycles.samples = 256
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.015
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 8
    scene.cycles.sample_clamp_indirect = 8.0
    return scene


def setup_world_hdri(scene):
    world = bpy.data.worlds.new("ShowroomWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = 0.75

    if os.path.exists(HDRI_PATH):
        env = nt.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(HDRI_PATH)
        nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    else:
        bg.inputs["Color"].default_value = (0.95, 0.92, 0.87, 1.0)

    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


def add_box(name, size, location, mat_color=(0.86, 0.83, 0.78, 1.0), roughness=0.75):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    # Bevel architectural edges slightly for realistic light catch
    bev = obj.modifiers.new(name="ArchBevel", type="BEVEL")
    bev.width = 0.008
    bev.segments = 2
    bpy.ops.object.modifier_apply(modifier="ArchBevel")

    mat = bpy.data.materials.new(name=f"{name}_Mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = mat_color
    bsdf.inputs["Roughness"].default_value = roughness
    obj.data.materials.append(mat)
    return obj


def build_architectural_shell():
    """Matches ShowroomArchitecture.tsx 1:1 metric coordinates (1 unit = 1 meter)."""
    shell_objs = []
    # Main polished stone & oak floor (width 13m x depth 18m)
    shell_objs.append(add_box("Floor_Main", (13.0, 18.0, 0.12), (0.0, -4.5, -0.06), (0.78, 0.74, 0.68, 1.0), 0.25))
    # Ceiling slab with recessed coffer height at 3.85m
    shell_objs.append(add_box("Ceiling_Slab", (13.0, 18.0, 0.20), (0.0, -4.5, 3.95), (0.94, 0.92, 0.89, 1.0), 0.85))
    # Left gallery wall (x = -6.25m, thickness 0.30m)
    shell_objs.append(add_box("Wall_Left", (0.30, 18.0, 3.85), (-6.25, -4.5, 1.925), (0.91, 0.88, 0.83, 1.0), 0.82))
    # Right gallery wall (x = +6.25m, thickness 0.30m)
    shell_objs.append(add_box("Wall_Right", (0.30, 18.0, 3.85), (6.25, -4.5, 1.925), (0.91, 0.88, 0.83, 1.0), 0.82))
    # Back feature wall behind living room (y = -13.2m in Blender Y, corresponding to +Z in Three.js)
    shell_objs.append(add_box("Wall_Back", (12.8, 0.30, 3.85), (0.0, -13.2, 1.925), (0.87, 0.84, 0.79, 1.0), 0.78))
    # Reception monolithic counter mass (Three.js z=-1.2 -> Blender y=+1.2)
    shell_objs.append(add_box("Reception_Counter", (2.6, 0.78, 1.04), (-1.4, 1.2, 0.52), (0.84, 0.80, 0.74, 1.0), 0.32))
    return shell_objs


def add_showroom_lighting():
    # Warm 3000K architectural track spotlights & soft ceiling cove fills
    lights = [
        ("Cove_Reception", "AREA", (-1.4, 1.2, 3.65), 140.0, (1.0, 0.92, 0.82), 2.4),
        ("Cove_Living", "AREA", (0.0, -6.5, 3.65), 220.0, (1.0, 0.93, 0.84), 3.6),
        ("Window_Daylight", "AREA", (0.0, 4.2, 2.2), 320.0, (0.96, 0.97, 1.0), 4.0),
        ("Spot_Reception", "SPOT", (-1.4, 0.2, 3.55), 180.0, (1.0, 0.86, 0.72), 0.25),
        ("Spot_Sofa", "SPOT", (0.2, -5.2, 3.55), 240.0, (1.0, 0.87, 0.74), 0.35),
    ]
    for name, ltype, loc, energy, color, size in lights:
        ldata = bpy.data.lights.new(name=name, type=ltype)
        ldata.energy = energy
        ldata.color = color
        if ltype == "AREA":
            ldata.size = size
        elif ltype == "SPOT":
            ldata.spot_size = math.radians(48.0)
            ldata.spot_blend = 0.45
            ldata.shadow_soft_size = size
        lobj = bpy.data.objects.new(name=name, object_data=ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = Vector(loc)
        if name == "Window_Daylight":
            lobj.rotation_euler = (math.radians(78.0), 0.0, math.radians(180.0))


def import_placed_glb_for_bounce():
    """Import key furniture GLBs as bounce occluders so GI shadows match room layout."""
    placements = [
        ("sofa_02.glb", (0.0, -7.8, 0.0), (0, 0, 0)),
        ("modern_coffee_table_01.glb", (0.0, -5.9, 0.0), (0, 0, 0)),
        ("mid_century_lounge_chair.glb", (-2.2, -6.0, 0.0), (0, 0, math.radians(42))),
        ("modern_arm_chair_01.glb", (2.2, -5.8, 0.0), (0, 0, math.radians(-38))),
        ("modern_wooden_cabinet.glb", (0.0, -12.6, 0.0), (0, 0, 0)),
    ]
    for fname, loc, rot in placements:
        fpath = os.path.join(MODELS_DIR, fname)
        if not os.path.exists(fpath):
            continue
        bpy.ops.import_scene.gltf(filepath=fpath)
        for obj in bpy.context.selected_objects:
            obj.location += Vector(loc)
            obj.rotation_euler = rot


def bake_lightmap(obj, resolution=2048):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    # Create UV2 channel named 'UVMap_Lightmap'
    uvs = obj.data.uv_layers
    lm_uv = uvs.get("UVMap_Lightmap") or uvs.new(name="UVMap_Lightmap")
    uvs.active = lm_uv
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=0.025)
    bpy.ops.object.mode_set(mode="OBJECT")

    img_name = f"{obj.name}_lightmap"
    img = bpy.data.images.new(img_name, width=resolution, height=resolution, alpha=False, float_buffer=True)

    for slot in obj.material_slots:
        mat = slot.material
        if not mat or not mat.use_nodes:
            continue
        nt = mat.node_tree
        tex_node = nt.nodes.new("ShaderNodeTexImage")
        tex_node.image = img
        tex_node.select = True
        nt.nodes.active = tex_node

    bpy.context.scene.render.bake.use_pass_direct = True
    bpy.context.scene.render.bake.use_pass_indirect = True
    bpy.context.scene.render.bake.use_pass_color = False
    bpy.context.scene.render.bake.margin = 16
    bpy.ops.object.bake(type="DIFFUSE")

    out_png = os.path.join(OUT_DIR, f"{img_name}.png")
    img.filepath_raw = out_png
    img.file_format = "PNG"
    img.save()
    print(f"Baked lightmap saved: {out_png}")


def main():
    scene = reset_scene()
    setup_world_hdri(scene)
    shell_objs = build_architectural_shell()
    add_showroom_lighting()
    import_placed_glb_for_bounce()

    for obj in shell_objs:
        bake_lightmap(obj, resolution=2048)

    # Export baked shell with UV2 preserved
    bpy.ops.object.select_all(action="DESELECT")
    for obj in shell_objs:
        obj.select_set(True)
    export_path = os.path.join(OUT_DIR, "architecture_uv2.glb")
    bpy.ops.export_scene.gltf(
        filepath=export_path,
        use_selection=True,
        export_format="GLB",
        export_texcoords=True,
        export_materials="NONE",
    )
    print(f"Exported UV2 architecture shell: {export_path}")


if __name__ == "__main__":
    main()
