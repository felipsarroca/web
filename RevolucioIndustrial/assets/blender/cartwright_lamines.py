# SPDX-License-Identifier: AGPL-3.0-or-later
"""Renders nets del teler mecànic, muntat i explotat, que fan de base per a les làmines.

Ús: blender -b -P assets/blender/cartwright_lamines.py -- <carpeta de sortida> [muntada|explotada] [amplada] [mostres]
"""

import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cartwright_3d as cw  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
sortida, vista = args[0], args[1]
amplada, mostres = int(args[2]), int(args[3])

cw.build_cartwright_scene(animate=False)
D = bpy.data.objects
for o in list(D):
    if o.get("render_only") or o.name.startswith(("Vigilant", "worker", "Worker")):
        o.hide_render = True
for arrel in [o for o in D if o.name.startswith("Vigilant")]:
    for f in arrel.children_recursive:
        f.hide_render = True
for o in D:
    if o.name.startswith(("SocolTaller", "CanalVora")):
        o.hide_render = True

if vista == "explotada":
    for o in D:  # lligams que deixen d'unir res
        if o.name.startswith(("Biela", "CordBaix", "TirantLlic", "FilsBobines", "TramaActiva")):
            o.hide_render = True
    llicos = [o for o in D if o.parent and o.parent.name in ("Llicos", "Bastidor")
              and o.name.startswith(("Llic0", "Llic1", "Corretja", "OrellaLlicos", "TravesserLlicos", "CorroLlicos"))]
    for o in llicos:
        o.location.z += 0.95
    for n, d in {"Ordit": (0, 1.15, 0), "Eixos": (0, -0.10, -1.12), "Molls": (0, -0.10, -0.86), "Transmissio": (0.85, 0, 0),
                 "Avanc": (-0.75, 0, 0), "Tela": (0.10, -1.45, -0.10), "Bata": (0, -0.80, 0.30)}.items():
        D[n].location += Vector(d)
    for n in ("Pedal0", "Pedal1"):
        D[n].location += Vector((0, -0.10, -1.00))
    for o in D:  # el terra baixa perquè es vegin els eixos per sota del bastidor
        if o.type == "MESH" and o.is_shadow_catcher:
            o.location.z = -0.92

sc = bpy.context.scene
cam = sc.camera
if vista == "explotada":
    c, t, lent = Vector((-5.9, -5.5, 3.1)), Vector((0.14, 0.12, 0.62)), 44.0
else:
    c, t, lent = Vector((-3.85, -3.55, 2.16)), Vector((0.08, 0.16, 0.84)), 37.0
cam.location = c
cam.rotation_euler = (t - c).to_track_quat("-Z", "Y").to_euler()
cam.data.lens = lent
r = sc.render
r.engine = "CYCLES"
sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.max_bounces = mostres, True, 4
r.film_transparent = True
r.resolution_x, r.resolution_y, r.resolution_percentage = amplada, amplada * 2 // 3, 100
r.image_settings.file_format, r.image_settings.color_mode = "PNG", "RGBA"
sc.view_settings.view_transform = "AgX"
r.filepath = os.path.join(sortida, f"cartwright-{vista}-net.png")
bpy.ops.render.render(write_still=True)
print("LAMINA_OK", r.filepath)
