# SPDX-License-Identifier: AGPL-3.0-or-later
"""Peces mecàniques i figura articulada compartides pels telers.

  - Lleves amb perfil lliure (la forma surt de la llei del moviment), rodes dentades
    amb raigs i visos sens fi.
  - Moltes peces petites (puntes, fils, bobines) en una sola malla: models lleugers.
  - `resol_membre`: braços i cames que arriben de debò al punt indicat.
"""
import math

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

from pbr_comu import add_empty, apply_box_uv, link_obj, make_box, make_cyl, set_smooth


def tenyeix(parella, saturacio=1.0, factor=1.0):
    """Ajusta el color d'una textura generada (també al .glb): menys saturada o més clara."""
    if parella is None:
        return None
    import numpy as np

    img = parella[0]
    px = np.empty(len(img.pixels), dtype=np.float32)
    img.pixels.foreach_get(px)
    c = px.reshape(-1, 4)
    gris = c[:, :3] @ np.array([0.30, 0.59, 0.11], dtype=np.float32)
    c[:, :3] = np.clip((gris[:, None] + (c[:, :3] - gris[:, None]) * saturacio) * factor, 0, 1)
    img.pixels.foreach_set(c.ravel())
    img.update()
    if img.packed_file:
        img.pack()
    return parella


def _objecte(name, bm, mat, parent=None, loc=(0, 0, 0), suau=False):
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    link_obj(obj)
    obj.location = loc
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    apply_box_uv(obj, uv_scale=0.9)
    if suau:
        set_smooth(obj)
    return obj


def cilindres(name, llista, mat, verts=8, parent=None, loc=(0, 0, 0)):
    """Molts cilindres (p0, p1, radi) en una sola malla."""
    bm = bmesh.new()
    for p0, p1, r in llista:
        a, b = Vector(p0), Vector(p1)
        d = b - a
        m = Matrix.Translation((a + b) * 0.5) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=max(d.length, 1e-4), matrix=m)
    return _objecte(name, bm, mat, parent, loc, suau=True)


def perfil_x(name, radi, gruix, loc, mat, n=120, parent=None):
    """Disc de perfil lliure al pla YZ; radi(a) amb a mesurat de +Y cap a +Z."""
    bm = bmesh.new()
    cares = []
    for x in (-gruix / 2, gruix / 2):
        cares.append([bm.verts.new((x, radi(2 * math.pi * i / n) * math.cos(2 * math.pi * i / n),
                                    radi(2 * math.pi * i / n) * math.sin(2 * math.pi * i / n))) for i in range(n)])
    bm.faces.new(list(reversed(cares[0])))
    bm.faces.new(cares[1])
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((cares[0][i], cares[0][j], cares[1][j], cares[1][i]))
    return _objecte(name, bm, mat, parent, loc)


def roda_dentada_x(name, r, gruix, dents, loc, mat, mat_nucli=None, raigs=4, parent=None, fase=0.0):
    """Roda dentada d'eix X. Amb raigs, llanda buida; sense, disc ple. Retorna l'eix giratori."""
    eix = add_empty(name, loc, parent=parent)
    pas = 2 * math.pi * r / dents
    r0, r1 = r - pas * 0.30, r + pas * 0.24
    n = dents * 4
    ext = [((r0 if i % 4 in (0, 3) else r1), 2 * math.pi * (i - 1.5) / n + fase) for i in range(n)]
    bm = bmesh.new()
    if raigs:
        ri = r * 0.80
        anells = []
        for x in (-gruix / 2, gruix / 2):
            anells.append(([bm.verts.new((x, q * math.cos(a), q * math.sin(a))) for q, a in ext],
                           [bm.verts.new((x, ri * math.cos(a), ri * math.sin(a))) for _, a in ext]))
        (e0, i0), (e1, i1) = anells
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((e0[i], e0[j], e1[j], e1[i]))
            bm.faces.new((i0[j], i0[i], i1[i], i1[j]))
            bm.faces.new((e1[i], e1[j], i1[j], i1[i]))
            bm.faces.new((e0[j], e0[i], i0[i], i0[j]))
    else:
        c0 = [bm.verts.new((-gruix / 2, q * math.cos(a), q * math.sin(a))) for q, a in ext]
        c1 = [bm.verts.new((gruix / 2, q * math.cos(a), q * math.sin(a))) for q, a in ext]
        bm.faces.new(list(reversed(c0)))
        bm.faces.new(c1)
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((c0[i], c0[j], c1[j], c1[i]))
    _objecte(name + "_Llanda", bm, mat, eix)
    for k in range(raigs):
        a = 2 * math.pi * k / raigs + fase
        make_box(f"{name}_Raig{k}", (gruix * 0.62, r * 0.13, r * 0.70), (0, -math.sin(a) * r * 0.48, math.cos(a) * r * 0.48),
                 mat, rot=(a, 0, 0), parent=eix, bevel=0.003)
    make_cyl(name + "_Nucli", r * 0.20, gruix * 1.5, (0, 0, 0), mat_nucli or mat, rot=(0, math.pi / 2, 0), verts=18, parent=eix)
    return eix


def vis_sens_fi(name, r, llarg, pas, loc, mat, eix="Y", parent=None):
    """Vis sens fi: nucli i filet helicoidal."""
    g = add_empty(name, loc, parent=parent)
    rot = (math.pi / 2, 0, 0) if eix == "Y" else (0, math.pi / 2, 0)
    make_cyl(name + "_Nucli", r * 0.72, llarg, (0, 0, 0), mat, rot=rot, verts=16, parent=g, bevel=0)
    voltes = llarg / pas
    n = int(voltes * 14)
    pts = []
    for i in range(n + 1):
        t = i / n
        a = 2 * math.pi * voltes * t
        u, v, w = (t - 0.5) * llarg, r * math.cos(a), r * math.sin(a)
        pts.append((v, u, w) if eix == "Y" else (u, v, w))
    corbes(name + "_Filet", [pts], pas * 0.24, mat, g, res=1)
    return g


def corbes(name, linies, radi, mat, parent=None, res=1):
    """Moltes línies en un sol objecte (fils, truges, cordills)."""
    c = bpy.data.curves.new(name + "_C", "CURVE")
    c.dimensions = "3D"
    c.bevel_depth = radi
    c.bevel_resolution = res
    for l in linies:
        s = c.splines.new("POLY")
        s.points.add(len(l) - 1)
        for p, co in zip(s.points, l):
            p.co = (*co, 1.0)
    o = bpy.data.objects.new(name, c)
    link_obj(o)
    c.materials.append(mat)
    if parent:
        o.parent = parent
    return o


def vareta(name, radi, mat, verts=8, parent=None):
    """Cilindre d'un metre que `estira` col·loca entre dos punts a cada fotograma."""
    e = add_empty(name, parent=parent)
    e.rotation_mode = "XYZ"
    make_cyl(name + "_Cos", radi, 1.0, (0, 0, 0.5), mat, verts=verts, parent=e, bevel=0.0)
    return e


def _euler_continu(obj, m):
    obj.rotation_euler = m.to_euler("XYZ", obj.rotation_euler.copy())


def estira(e, p0, p1):
    a, b = Vector(p0), Vector(p1)
    d = b - a
    e.location = a
    _euler_continu(e, d.to_track_quat("Z", "Y").to_matrix())
    e.scale = (1.0, 1.0, max(d.length, 1e-3))


def resol_membre(arrel, colze, base, objectiu, l1, l2, pol, m_pare=None):
    """Cinemàtica inversa de dos segments.

    base, objectiu i pol, en coordenades de la figura; m_pare és la rotació del tronc.
    La mà (o el peu) arriba a l'objectiu; si és massa lluny, el membre s'hi estira.
    Retorna la distància que queda fins a l'objectiu (0 si hi arriba).
    """
    inv = (m_pare or Matrix.Identity(3)).transposed()
    d = inv @ (Vector(objectiu) - Vector(base))
    pol = inv @ Vector(pol)
    real = d.length
    dist = min(max(real, abs(l1 - l2) + 1e-3), (l1 + l2) * 0.999)
    u = d.normalized()
    v = (pol - u * pol.dot(u)).normalized()
    c = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)
    s = math.sqrt(max(0.0, 1 - c * c))
    e = (u * c + v * s) * l1
    f = (u * dist - e).normalized()
    z = -e.normalized()
    x = u.cross(v).normalized()
    y = z.cross(x)
    m = Matrix((x, y, z)).transposed()
    _euler_continu(arrel, m)
    loc = m.transposed() @ f
    colze.rotation_euler = Euler((math.atan2(loc.y, -loc.z), 0, 0))
    return max(0.0, real - dist)
