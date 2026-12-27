"""3D-Lastgang-Gebirge für EGC Energie (Blender, headless).

Beispieldaten: mittelständischer Produktionsbetrieb, 1 Jahr in 15-Minuten-Werten.
x = Uhrzeit (0–24 Uhr), y = Tage des Jahres, z = Leistung in kW.
Aufruf: .venv/bin/python lastgang.py <out.png> [cam=front|side|top] [res=1600x1000] [samples=96]
"""
import math
import sys

import bpy  # muss vor bmesh/mathutils geladen werden
import bmesh
import mathutils
import numpy as np

OUT = sys.argv[1] if len(sys.argv) > 1 else "lastgang.png"
ARGS = dict(a.split("=", 1) for a in sys.argv[2:] if "=" in a)
CAM = ARGS.get("cam", "front")
RES = [int(v) for v in ARGS.get("res", "1600x1000").split("x")]
SAMPLES = int(ARGS.get("samples", "96"))

NAVY_DEEP = (0x0A / 255, 0x16 / 255, 0x26 / 255)
NAVY = (0x0F / 255, 0x24 / 255, 0x40 / 255)
GREEN = (0x5F / 255, 0xB0 / 255, 0x2E / 255)
GREEN_DARK = (0x2E / 255, 0x6B / 255, 0x2A / 255)


def srgb_to_lin(c):
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)


# ---------------------------------------------------------------- Daten
rng = np.random.default_rng(7)
DAYS, Q = 365, 96
t = np.arange(Q) / 4.0  # Stunden
load = np.zeros((DAYS, Q))
base = 110.0
for d in range(DAYS):
    wd = d % 7  # 0 = Montag (2026 beginnt an einem Donnerstag – egal für Beispiel)
    season = 1.0 + 0.10 * math.cos((d - 15) / 365 * 2 * math.pi)  # Winter etwas höher
    holiday = 0.55 if 200 <= d <= 214 or d >= 355 or d <= 3 else 1.0
    if wd < 5:
        shift = np.where((t >= 6) & (t < 22), 1.0, 0.0)
        ramp = np.clip((t - 5.5) * 2, 0, 1) * np.clip((22.5 - t) * 2, 0, 1)
        prod = 360 * ramp * holiday
        lunch = -40 * np.exp(-((t - 12) ** 2) / 0.15)
        # Anlaufspitzen bei Schichtbeginn
        start = 230 * np.exp(-((t - 6.25) ** 2) / 0.04) + 160 * np.exp(-((t - 14.1) ** 2) / 0.03)
        day = base + prod * season + lunch * shift + start * holiday
    elif wd == 5:
        day = base + 140 * np.exp(-((t - 10) ** 2) / 8) * holiday
    else:
        day = base * 0.9 + np.zeros(Q)
    day = day + rng.normal(0, 4, Q)
    load[d] = day

# einzelne seltene Spitzen (z. B. Kompressor + Ofen gleichzeitig)
for _ in range(26):
    d = int(rng.integers(0, DAYS))
    if d % 7 < 5:
        q = int(rng.integers(26, 86))
        load[d, q : q + 2] += rng.uniform(140, 260)
load = np.clip(load, 60, None)
peak = float(load.max())
CAP = round(np.percentile(load, 99.3) / 10) * 10  # Kappungsgrenze

# ---------------------------------------------------------------- Szene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = RES
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"

W, L, H = 5.0, 7.0, 1.9  # Ausdehnung x (24 h), y (365 Tage), Höhe
zscale = H / peak

# Gebirge
mesh = bpy.data.meshes.new("Lastgang")
verts = []
for d in range(DAYS):
    y = (d / (DAYS - 1) - 0.5) * L
    for q in range(Q):
        x = (q / (Q - 1) - 0.5) * W
        verts.append((x, y, load[d, q] * zscale))
faces = []
for d in range(DAYS - 1):
    for q in range(Q - 1):
        i = d * Q + q
        faces.append((i, i + 1, i + Q + 1, i + Q))
mesh.from_pydata(verts, [], faces)
mesh.update()
for p in mesh.polygons:
    p.use_smooth = True

# Farbe nach Höhe: Marineblau -> Blau -> Grün (über Kappungsgrenze kräftig grün)
col = mesh.color_attributes.new("hoehe", "FLOAT_COLOR", "POINT")
low = np.array(srgb_to_lin(NAVY) + (1,))
mid = np.array(srgb_to_lin((0x3B / 255, 0x6E / 255, 0xA8 / 255)) + (1,))
hi = np.array(srgb_to_lin((0x8F / 255, 0xC9 / 255, 0x5C / 255)) + (1,))
top = np.array(srgb_to_lin(GREEN) + (1,))
flat = load.reshape(-1)
for i, v in enumerate(flat):
    f = (v - 60) / (CAP - 60)
    if v >= CAP:
        c = top * 1.25
    elif f < 0.82:
        k = f / 0.82
        c = low * (1 - k) + mid * k
    else:
        k = (f - 0.82) / 0.18
        c = mid * (1 - k) + hi * k
    c[3] = 1
    col.data[i].color = c

obj = bpy.data.objects.new("Lastgang", mesh)
scene.collection.objects.link(obj)
mat = bpy.data.materials.new("Gebirge")
mat.use_nodes = True
nt = mat.node_tree
bsdf = nt.nodes["Principled BSDF"]
attr = nt.nodes.new("ShaderNodeVertexColor")
attr.layer_name = "hoehe"
nt.links.new(attr.outputs["Color"], bsdf.inputs["Base Color"])
bsdf.inputs["Roughness"].default_value = 0.45
bsdf.inputs["Specular IOR Level"].default_value = 0.35
obj.data.materials.append(mat)

# Bodenplatte
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, -0.005))
floor = bpy.context.active_object
floor.scale = (W + 0.6, L + 0.6, 1)
fm = bpy.data.materials.new("Boden")
fm.use_nodes = True
fb = fm.node_tree.nodes["Principled BSDF"]
fb.inputs["Base Color"].default_value = srgb_to_lin((0x13 / 255, 0x2C / 255, 0x4C / 255)) + (1,)
fb.inputs["Roughness"].default_value = 0.8
floor.data.materials.append(fm)

# Kappungsgrenze (Peak-Shaving-Ebene)
zc = CAP * zscale
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, zc))
cap = bpy.context.active_object
cap.scale = (W + 0.25, L + 0.25, 1)
cm = bpy.data.materials.new("Kappung")
cm.use_nodes = True
cnt = cm.node_tree
cnt.nodes.clear()
out = cnt.nodes.new("ShaderNodeOutputMaterial")
mix = cnt.nodes.new("ShaderNodeMixShader")
tr = cnt.nodes.new("ShaderNodeBsdfTransparent")
em = cnt.nodes.new("ShaderNodeEmission")
em.inputs["Color"].default_value = srgb_to_lin(GREEN) + (1,)
em.inputs["Strength"].default_value = 0.6
mix.inputs["Fac"].default_value = 0.07
cnt.links.new(tr.outputs[0], mix.inputs[1])
cnt.links.new(em.outputs[0], mix.inputs[2])
cnt.links.new(mix.outputs[0], out.inputs["Surface"])
cap.data.materials.append(cm)

# Kante der Ebene als feine Linie
bm = bmesh.new()
hw, hl = (W + 0.25) / 2, (L + 0.25) / 2
r = 0.008
for (x0, y0, x1, y1) in [(-hw, -hl, hw, -hl), (hw, -hl, hw, hl), (hw, hl, -hw, hl), (-hw, hl, -hw, -hl)]:
    length = math.hypot(x1 - x0, y1 - y0)
    m = bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=r, radius2=r, depth=length)
    ang = math.atan2(y1 - y0, x1 - x0)
    rot = (
        mathutils.Matrix.Translation(((x0 + x1) / 2, (y0 + y1) / 2, zc))
        @ mathutils.Matrix.Rotation(ang, 4, "Z")
        @ mathutils.Matrix.Rotation(math.pi / 2, 4, "Y")
    )
    bmesh.ops.transform(bm, matrix=rot, verts=m["verts"])
edge_mesh = bpy.data.meshes.new("KappungKante")
bm.to_mesh(edge_mesh)
edge = bpy.data.objects.new("KappungKante", edge_mesh)
scene.collection.objects.link(edge)
em2 = bpy.data.materials.new("Kante")
em2.use_nodes = True
e2 = em2.node_tree.nodes["Principled BSDF"]
e2.inputs["Emission Color"].default_value = srgb_to_lin(GREEN) + (1,)
e2.inputs["Emission Strength"].default_value = 3.0
edge.data.materials.append(em2)


# Beschriftung
def label(text, loc, size=0.22, rot=(math.radians(90), 0, 0), color=(0.84, 0.87, 0.9), align="CENTER"):
    cu = bpy.data.curves.new(text, "FONT")
    cu.body = text
    cu.size = size
    cu.align_x = align
    cu.align_y = "CENTER"
    ob = bpy.data.objects.new(text, cu)
    ob.location = loc
    ob.rotation_euler = rot
    scene.collection.objects.link(ob)
    m = bpy.data.materials.new("txt")
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb_to_lin(color) + (1,)
    b.inputs["Emission Color"].default_value = srgb_to_lin(color) + (1,)
    b.inputs["Emission Strength"].default_value = 1.2
    ob.data.materials.append(m)
    return ob


front_y = -L / 2 - 0.45
for h in (0, 6, 12, 18, 24):
    x = (h / 24 - 0.5) * W
    label(f"{h} Uhr", (x, front_y, 0.01), rot=(0, 0, 0))
months = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"]
for i, mname in enumerate(months):
    y = ((i * 30.4 + 15) / (DAYS - 1) - 0.5) * L
    label(mname, (-W / 2 - 0.3, y, 0.01), size=0.2, rot=(0, 0, 0), align="RIGHT")
label(f"Kappungsgrenze {int(CAP)} kW", (W / 2 + 0.15, -L / 2 - 0.13, zc + 0.16), size=0.24,
      rot=(math.radians(90), 0, math.radians(-30)), color=(0x8F / 255, 0xC9 / 255, 0x5C / 255), align="RIGHT")

# Licht
world = bpy.data.worlds.new("Welt")
scene.world = world
world.use_nodes = True
wb = world.node_tree.nodes["Background"]
wb.inputs["Color"].default_value = srgb_to_lin(NAVY_DEEP) + (1,)
wb.inputs["Strength"].default_value = 0.9

def area(name, loc, rot, energy, size, color=(1, 1, 1)):
    ld = bpy.data.lights.new(name, "AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name, ld)
    lo.location = loc
    lo.rotation_euler = rot
    scene.collection.objects.link(lo)

area("Key", (-5, -6, 7), (math.radians(45), 0, math.radians(-38)), 1500, 6)
area("Rim", (6, 7, 4), (math.radians(-60), 0, math.radians(140)), 700, 5, (0.75, 0.9, 1.0))
area("Fill", (6, -5, 3), (math.radians(65), 0, math.radians(50)), 250, 6)

# Kamera
camd = bpy.data.cameras.new("Cam")
camd.lens = 45
cam = bpy.data.objects.new("Cam", camd)
scene.collection.objects.link(cam)
scene.camera = cam
views = {
    "front": ((-7.8, -12.8, 8.6), (0.75, 0.55, 0.35)),
    "side": ((11.8, -3.2, 5.6), (0, 0.2, 0.4)),
    "top": ((0.01, -2.0, 15.5), (0, 0.2, 0)),
}
loc, target = views[CAM]
cam.location = loc
direction = mathutils.Vector(target) - cam.location
cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

scene.render.filepath = OUT
scene.render.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
print(f"OK peak={peak:.0f} cap={CAP} out={OUT}")
