"""Abstrakter Lastgang für EGC Energie: ein Tagesverlauf als Lichtband über spiegelnder Fläche.

Aufruf: .venv/bin/python lastgang_abstract.py <out.png> [res=1920x1080] [samples=128]
"""
import math
import sys

import bpy  # vor mathutils laden
import mathutils
import numpy as np

OUT = sys.argv[1] if len(sys.argv) > 1 else "abstract.png"
ARGS = dict(a.split("=", 1) for a in sys.argv[2:] if "=" in a)
RES = [int(v) for v in ARGS.get("res", "1920x1080").split("x")]
SAMPLES = int(ARGS.get("samples", "128"))


def lin(hexstr):
    c = [int(hexstr[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c) + (1.0,)


NAVY_DEEP, NAVY, GREEN, GREEN_LIGHT, BLUE = "0A1626", "0F2440", "5FB02E", "9BE36A", "4C8DDB"

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = RES
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - High Contrast"

# ------------------------------------------------ Tageslastgang (Beispiel, Produktionsbetrieb)
h = np.linspace(0, 24, 97)
load = (
    0.22
    + 0.55 * np.clip((h - 5.6) * 1.6, 0, 1) * np.clip((22.2 - h) * 1.6, 0, 1)
    + 0.38 * np.exp(-((h - 6.3) ** 2) / 0.09)  # Anlaufspitze Frühschicht
    + 0.24 * np.exp(-((h - 14.1) ** 2) / 0.07)  # Anlaufspitze Spätschicht
    - 0.08 * np.exp(-((h - 12.0) ** 2) / 0.25)  # Mittagspause
)
X0, X1 = -7.0, 7.0
xs = X0 + (X1 - X0) * h / 24
ys = 1.2 * np.sin((xs + 1.0) * 0.38)  # Band schwingt in die Tiefe
zs = 0.25 + load * 2.2

# Kurve
cu = bpy.data.curves.new("Band", "CURVE")
cu.dimensions = "3D"
cu.resolution_u = 24
sp = cu.splines.new("NURBS")
sp.points.add(len(xs) - 1)
for p, x, y, z in zip(sp.points, xs, ys, zs):
    p.co = (x, y, z, 1)
sp.order_u = 4
sp.use_endpoint_u = True
cu.bevel_depth = 0.028
cu.bevel_resolution = 6
cu.use_fill_caps = True
core = bpy.data.objects.new("Band", cu)
sc.collection.objects.link(core)


def emissive_gradient(name, strength, alpha=None):
    """Emission entlang der Kurve: Blau -> Grün, an den Spitzen heller."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.4
    mr.inputs["From Max"].default_value = 2.9
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = 0.0, lin(BLUE)
    els[1].position, els[1].color = 0.62, lin("3FA7A0")
    e3 = els.new(0.85)
    e3.color = lin(GREEN)
    e4 = els.new(1.0)
    e4.color = lin(GREEN_LIGHT)
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Strength"].default_value = strength
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], em.inputs["Color"])
    if alpha is None:
        nt.links.new(em.outputs[0], out.inputs["Surface"])
    else:
        tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        mix = nt.nodes.new("ShaderNodeMixShader")
        mix.inputs["Fac"].default_value = alpha
        nt.links.new(tr.outputs[0], mix.inputs[1])
        nt.links.new(em.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs["Surface"])
    return m


core.data.materials.append(emissive_gradient("Kern", 6.0))

# weicher Halo um den Kern
halo_cu = cu.copy()
halo_cu.bevel_depth = 0.11
halo = bpy.data.objects.new("Halo", halo_cu)
sc.collection.objects.link(halo)
halo.data.materials.clear()
halo.data.materials.append(emissive_gradient("Halo", 1.2, alpha=0.05))

# feine Linien vergangener Tage dahinter (Tiefe, durch Unschärfe weich)
rng = np.random.default_rng(3)
for i in range(1, 15):
    var = load * rng.uniform(0.85, 1.1) + rng.normal(0, 0.012, load.size)
    var = np.convolve(var, np.ones(3) / 3, mode="same")
    bc = bpy.data.curves.new(f"Tag{i}", "CURVE")
    bc.dimensions = "3D"
    bc.resolution_u = 12
    bs = bc.splines.new("NURBS")
    bs.points.add(len(xs) - 1)
    off = 0.75 * i
    for p, x, y, z in zip(bs.points, xs, ys, 0.25 + var * 2.2):
        p.co = (x, y + off, z, 1)
    bs.order_u = 4
    bs.use_endpoint_u = True
    bc.bevel_depth = 0.01
    bc.bevel_resolution = 2
    bo = bpy.data.objects.new(f"Tag{i}", bc)
    sc.collection.objects.link(bo)
    bo.data.materials.append(emissive_gradient(f"Tag{i}", 2.2 * (0.86 ** i), alpha=0.75))

# spiegelnder Boden
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 4, 0))
floor = bpy.context.active_object
fm = bpy.data.materials.new("Boden")
fm.use_nodes = True
fb = fm.node_tree.nodes["Principled BSDF"]
fb.inputs["Base Color"].default_value = lin("06101D")
fb.inputs["Roughness"].default_value = 0.16
fb.inputs["Specular IOR Level"].default_value = 0.6
# leichte Unebenheit, damit die Spiegelung weich ausläuft
nt = fm.node_tree
noise = nt.nodes.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 18
bump = nt.nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = 0.04
nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
nt.links.new(bump.outputs["Normal"], fb.inputs["Normal"])
floor.data.materials.append(fm)

# Welt: tiefes Marineblau mit Verlauf nach oben
world = bpy.data.worlds.new("Welt")
sc.world = world
world.use_nodes = True
wn = world.node_tree
bg = wn.nodes["Background"]
grad_tc = wn.nodes.new("ShaderNodeTexCoord")
grad_sep = wn.nodes.new("ShaderNodeSeparateXYZ")
grad_ramp = wn.nodes.new("ShaderNodeValToRGB")
grad_ramp.color_ramp.elements[0].position = 0.47
grad_ramp.color_ramp.elements[0].color = lin("040A12")
hz = grad_ramp.color_ramp.elements.new(0.515)
hz.color = lin("16365F")
grad_ramp.color_ramp.elements[2].position = 0.68
grad_ramp.color_ramp.elements[2].color = lin("060E1A")
wn.links.new(grad_tc.outputs["Generated"], grad_sep.inputs[0])
wn.links.new(grad_sep.outputs["Z"], grad_ramp.inputs["Fac"])
wn.links.new(grad_ramp.outputs["Color"], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 1.0

# Kamera mit Tiefenschärfe
camd = bpy.data.cameras.new("Cam")
camd.lens = 40
camd.dof.use_dof = True
camd.dof.aperture_fstop = 1.8
cam = bpy.data.objects.new("Cam", camd)
sc.collection.objects.link(cam)
sc.camera = cam
cam.location = (-10.8, -7.2, 1.25)
focus = mathutils.Vector((-5.2, 1.2 * math.sin((-5.2 + 1.0) * 0.38), 1.6))
cam.rotation_euler = (mathutils.Vector((1.5, 1.6, 0.95)) - cam.location).to_track_quat("-Z", "Y").to_euler()
camd.dof.focus_distance = (focus - cam.location).length

# Compositing: weiches Glühen
sc.use_nodes = True
ct = sc.node_tree
ct.nodes.clear()
rl = ct.nodes.new("CompositorNodeRLayers")
glare = ct.nodes.new("CompositorNodeGlare")
glare.glare_type = "FOG_GLOW"
glare.quality = "HIGH"
glare.size = 8
glare.threshold = 0.9
glare.mix = 0.05
comp = ct.nodes.new("CompositorNodeComposite")
ct.links.new(rl.outputs["Image"], glare.inputs["Image"])
ct.links.new(glare.outputs["Image"], comp.inputs["Image"])

sc.render.filepath = OUT
sc.render.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
print("OK", OUT)
