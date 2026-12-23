# SPDX-License-Identifier: AGPL-3.0-or-later
"""
Generador 3D procedural (Blender 5.3 CLI):
Teler mecànic d'Edmund Cartwright, segons el gravat i la descripció publicats per
A. Barlow, «The History and Principles of Weaving» (1878), fig. 259 i p. 236–239.

Del gravat: bastidor llarg i estret de quatre muntants amb el cap arrodonit, plafó de
bobines al darrere, corrons d'ordit i raspalls d'encolar apilats, eix lateral amb un vis
sens fi a cada punta, lliços penjats i batà que pivota des de baix.

De la patent de 1790 (Strickland, 1843, apèndix C): manovella del batà, eix principal amb
les lleves que carreguen els molls de la llançadora i roda moguda per una roda del molí.

Simplificacions: dimensions estimades, nombre reduït de fils i bobines, tren de rodes
entre l'eix principal i el de la calada deduït, i sense els mecanismes d'aturada.

Convenció: davant (tela) = -Y; darrere (bobines) = +Y; costat dels engranatges = -X.

Ús:
  blender -b -P assets/blender/cartwright_3d.py
  blender -b -P assets/blender/cartwright_3d.py -- --glb-only
"""
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

THIS_DIR = os.path.dirname(os.path.abspath(__file__))
if THIS_DIR not in sys.path:
    sys.path.insert(0, THIS_DIR)

from mecanica_comu import cilindres, corbes, estira, perfil_x, resol_membre, roda_dentada_x, tenyeix, vareta, vis_sens_fi
from pbr_comu import (
    OUT_DIR,
    add_empty,
    add_shadow_floor,
    build_pbr_pair,
    clear_scene,
    export_glb_and_meta,
    link_obj,
    make_box,
    make_cyl,
    make_mat,
    make_shuttle,
    make_worker,
    make_workshop_floor,
    project_anchors,
    render_closeup,
    render_image,
    set_linear_fcurves,
    setup_lighting,
)

TAU = 2 * math.pi
GIR_X = (0, math.pi / 2, 0)

# --- Geometria general (metres) ---
PX, PY = 0.80, 1.15            # muntants
Z_ORDIT = 0.93                 # pla de l'ordit
Y_VORA = -0.62                 # vora de la tela
Y_LLIC = (-0.14, -0.06)
Y_EIX, Z_EIX = -0.80, 0.505    # eix principal (mitja volta per passada)
Y_CAL, Z_CAL = 0.12, 0.60      # eix de les lleves de calada
R_TREN = math.hypot(Y_CAL - Y_EIX, Z_CAL - Z_EIX) / 4
Y_CIG, Z_CIG = -0.56, 0.40     # cigonyal (una volta per passada)
R_CIGR = math.hypot(Y_CIG - Y_EIX, Z_CIG - Z_EIX) / 1.5
Y_PIV, Z_PIV = -0.36, 0.24     # pivot inferior del batà
H_PUA = Z_ORDIT - Z_PIV
TH_COP = math.asin((Y_PIV - Y_VORA) / H_PUA)
H_BIELA = Z_CIG - Z_PIV
R_CIG = H_BIELA * math.sin(TH_COP) / 2
L_BIELA = (Y_PIV - H_BIELA * math.sin(TH_COP)) - (Y_CIG - R_CIG)
X_LAT, Z_LAT = -0.93, 0.60     # eix lateral
Z_ROD, R_ROD = 0.80, 0.17      # rodes grans dels corrons
X_MOLL, Y_ANC, Z_ANC = 0.56, 0.45, 0.70
Y_CORD = -0.46
R_MIN, R_MAX = 0.045, 0.145
P_TRET = {-1: 0.15, 1: 0.65}   # instant en què la lleva deixa anar cada moll
X_REPOS = 0.77


def _ease(v):
    v = max(0.0, min(1.0, v))
    return v * v * (3.0 - 2.0 * v)


def _seg(p, a, b):
    return _ease((p - a) / (b - a))


def _mix(a, b, q):
    return a + (b - a) * q


def r_tir(p, costat):
    """Radi de la lleva en espiral sota el moll: puja a poc a poc i cau de cop."""
    u = (p - P_TRET[costat]) % 1.0
    return _mix(R_MAX, R_MIN, u / 0.02) if u < 0.02 else _mix(R_MIN, R_MAX, min(1.0, (u - 0.02) / 0.90))


def z_moll(p, costat, y):
    """Alçada de la ballesta a la distància y (recta des de l'ancoratge)."""
    return Z_ANC + (Z_EIX + r_tir(p, costat) + 0.020 - Z_ANC) * (Y_ANC - y) / (Y_ANC - Y_EIX)


def angle_bata(p):
    """Angle del batà a partir de la manovella, amb biela de longitud constant."""
    a = 2 * TAU * p
    py, pz = Y_CIG - R_CIG * math.cos(a), Z_CIG + R_CIG * math.sin(a)
    lo, hi = -0.10, TH_COP + 0.10
    for _ in range(50):
        t = (lo + hi) / 2
        d = math.hypot(Y_PIV - H_BIELA * math.sin(t) - py, Z_PIV + H_BIELA * math.cos(t) - pz)
        if d > L_BIELA:
            lo = t
        else:
            hi = t
    return (lo + hi) / 2, (py, pz)


def estat(p):
    """Mateix ritme que RI.TEXTIL_ESTATS.cartwright (js/textil-cartwright.js)."""
    mig = 0 if p < 0.5 else 1
    q = p * 2 - mig
    s = 1.0 if mig == 0 else -1.0
    th, pern = angle_bata(p)
    return {
        "calada": _mix(-s, s, _seg(q, 0.0, 0.20)),
        "x": _mix(-X_REPOS * s, X_REPOS * s, _seg(q, 0.30, 0.60)),
        "sentit": s, "q": q, "bata": th, "pern": pern,
    }


def _nau_de_fabrica():
    """Paret de maó, finestrals i eix del molí: només per als renders."""
    mao = make_mat("ParetMao", "#a9765a", roughness=0.92, pbr_pair=tenyeix(build_pbr_pair("CwMao", "brick", 512, 512, bump_scale=1.6), 0.45, 1.05), tex_scale=(1.5, 1.5), normal_strength=0.6)
    cal = make_mat("ParetCalc", "#e2dac8", roughness=0.95)
    fusta = make_mat("BigaNau", "#4a3524", roughness=0.8)
    terra = make_mat("TerraNau", "#a59c8b", roughness=0.95)
    vidre = make_mat("FinestralNau", "#f4f7f4", roughness=0.3, emission_hex="#eef4f6", emission_strength=1.9)
    ro = [make_box("NauTerra", (16, 16, 0.04), (2, 2, 0.02), terra, bevel=0)]
    ro.append(make_box("NauParetFons", (14, 0.2, 5), (1, 4.3, 2.4), mao, bevel=0, uv_scale=0.5))
    ro.append(make_box("NauParetCostat", (0.2, 14, 5), (4.1, 0, 2.4), cal, bevel=0))
    for y in (-1.5, 0.9, 3.0):
        ro.append(make_box(f"NauVidre{y}", (0.04, 1.25, 1.9), (3.98, y, 1.95), vidre, bevel=0))
        for dy in (-0.66, -0.21, 0.21, 0.66):
            ro.append(make_box(f"NauMunt{y}{dy}", (0.08, 0.05, 1.96), (3.94, y + dy, 1.95), fusta, bevel=0))
        for z in (1.0, 1.63, 2.27, 2.9):
            ro.append(make_box(f"NauTrav{y}{z}", (0.08, 1.36, 0.05), (3.94, y, z), fusta, bevel=0))
    for x in (-1.6, 1.0):
        ro.append(make_box(f"NauPilar{x}", (0.2, 0.2, 5), (x, 4.05, 2.4), fusta, bevel=0.01))
    for o in ro:
        o["render_only"] = True
    bpy.context.scene["render_room"] = 1


def build_cartwright_scene(animate=False):
    clear_scene()

    pw = tenyeix(build_pbr_pair("CwFaig", "wood", 512, 512, bump_scale=2.0), 0.62, 1.32)
    pd = build_pbr_pair("CwRoure", "wood_dark", 512, 512, bump_scale=2.0)
    pi = build_pbr_pair("CwFerro", "castiron", 512, 512, bump_scale=1.8)
    pc = build_pbr_pair("CwTela", "woven_cloth", 512, 512, bump_scale=2.0)
    m_wood = make_mat("FustaBastidor", "#b58a58", roughness=0.62, pbr_pair=pw, normal_strength=0.6)
    m_dark = make_mat("FustaFosca", "#6d4a2c", roughness=0.62, pbr_pair=pd, normal_strength=0.6)
    m_iron = make_mat("Ferro", "#353b42", metallic=0.80, roughness=0.42, pbr_pair=pi, normal_strength=0.5)
    m_steel = make_mat("Acer", "#aab3bb", metallic=0.9, roughness=0.26)
    m_moll = make_mat("AcerMoll", "#4f6f8c", metallic=0.85, roughness=0.30)
    m_brass = make_mat("Llauto", "#cfa040", metallic=0.9, roughness=0.26)
    m_leather = make_mat("Cuir", "#5b371f", roughness=0.72)
    m_cloth = make_mat("TelaCoto", "#ebe1c7", roughness=0.86, pbr_pair=pc, tex_scale=(1.8, 1.8), normal_strength=0.5)
    m_warp = make_mat("OrditCru", "#e8dcbf", roughness=0.82)
    m_weft = make_mat("TramaVermella", "#b83a24", roughness=0.72)
    m_cord = make_mat("Cordill", "#a5824e", roughness=0.85)
    m_brush = make_mat("Truges", "#c9b283", roughness=0.95)

    add_shadow_floor(z=0.0, size=14.0)
    make_workshop_floor("mill_stone", size=(3.30, 4.40, 0.14), center=(0.15, 0.16))
    _nau_de_fabrica()

    # --- 1. BASTIDOR LLARG, AMB MUNTANTS DE CAP ARRODONIT ---
    g = add_empty("Bastidor")
    for sx in (-1, 1):
        for sy in (-1, 1):
            make_box(f"Muntant{sx}{sy}", (0.15, 0.15, 1.58), (sx * PX, sy * PY, 0.93), m_wood, parent=g, bevel=0.008)
            make_cyl(f"Cap{sx}{sy}", 0.0752, 0.1515, (sx * PX, sy * PY, 1.72), m_wood, rot=GIR_X, verts=32, parent=g, bevel=0.006)
        for n, z, h in (("Sup", 1.56, 0.11), ("Mig", 0.74, 0.06), ("Baix", 0.24, 0.11)):
            make_box(f"Llarguer{n}{sx}", (0.09, 2.16, h), (sx * PX, 0, z), m_wood, parent=g)
        make_box(f"PeuBata{sx}", (0.05, 0.12, 0.10), (sx * 0.735, Y_PIV, Z_PIV), m_iron, parent=g, bevel=0.004)
    for y, z in ((-PY, 0.24), (PY, 0.24), (PY, 1.56)):
        make_box(f"Travesser{y}{z}", (1.46, 0.09, 0.10), (0, y, z), m_wood, parent=g)
    make_box("TravesserLlicos", (1.62, 0.10, 0.11), (0, -0.10, 1.67), m_wood, parent=g)
    make_box("TravesserMolls", (1.52, 0.10, 0.07), (0, Y_ANC, Z_ANC - 0.05), m_wood, parent=g)
    make_box("TravesserPedals", (1.52, 0.09, 0.06), (0, 0.78, 0.74), m_wood, parent=g)
    make_box("SuportPedals", (0.24, 0.05, 0.32), (0, 0.78, 0.56), m_dark, parent=g)
    make_cyl("EixPedals", 0.014, 0.30, (0, 0.78, 0.42), m_iron, rot=GIR_X, parent=g)
    for sx in (-0.30, 0.30):
        make_box(f"OrellaLlicos{sx}", (0.05, 0.12, 0.20), (sx, -0.10, 1.54), m_dark, parent=g)
    corro_sup = make_cyl("CorroLlicos", 0.040, 0.70, (0, -0.10, 1.49), m_wood, rot=GIR_X, parent=g)

    # --- 2. BOBINES, CORRONS D'ORDIT I RASPALLS D'ENCOLAR ---
    g_ord = add_empty("Ordit")
    yb = 1.98
    for sx in (-0.80, 0.80):
        make_box(f"PlafoMuntant{sx}", (0.06, 0.08, 1.56), (sx, yb, 0.92), m_wood, parent=g_ord)
        make_box(f"PlafoPeu{sx}", (0.08, 0.42, 0.06), (sx, yb, 0.17), m_wood, parent=g_ord)
    nf, nc = 9, 12
    zs = [0.36 + k * 0.145 for k in range(nf)]
    xs = [-0.715 + k * 1.43 / (nc - 1) for k in range(nc)]
    for z in (zs[0] - 0.09, zs[-1] + 0.09):
        make_box(f"PlafoTrav{z:.2f}", (1.60, 0.06, 0.05), (0, yb, z), m_wood, parent=g_ord)
    cilindres("PlafoBarres", [((-0.78, yb, z), (0.78, yb, z), 0.006) for z in zs], m_iron, parent=g_ord)
    cilindres("Bobines", [((x - 0.034, yb, z), (x + 0.034, yb, z), 0.034) for z in zs for x in xs], m_warp, 14, g_ord)
    cilindres("BobinesCaps", [((x + s * 0.038, yb, z), (x + s * 0.045, yb, z), 0.042) for z in zs for x in xs for s in (-1, 1)], m_dark, 14, g_ord)
    n_b = nf * nc
    fils = []
    for i in range(n_b):
        f, c = divmod(i, nc)
        xt = -0.47 + 0.94 * (c * nf + f) / (n_b - 1)
        fils.append([(xs[c], yb - 0.034, zs[f]), (xt, PY + 0.112, Z_ROD + 0.066), (xt, PY + 0.05, Z_ROD + 0.120)])
    corbes("FilsBobines", fils, 0.0013, m_warp, g_ord)

    r_ord = Z_ORDIT - Z_ROD
    make_cyl("CorroOrditEix", 0.028, 1.86, (-0.05, PY, Z_ROD), m_iron, rot=GIR_X, parent=g_ord)
    make_cyl("CorroOrdit", r_ord - 0.002, 1.02, (0, PY, Z_ROD), m_cloth, rot=GIR_X, verts=40, parent=g_ord)
    make_cyl("CorroOrditInf", 0.047, 1.30, (0, PY, 0.622), m_wood, rot=GIR_X, parent=g_ord)
    raspalls = []
    for k, z in enumerate((0.505, 0.365)):
        e = add_empty(f"Raspall{k}", (0, PY, z), parent=g_ord)
        make_cyl(f"RaspallCos{k}", 0.046, 1.06, (0, 0, 0), m_dark, rot=GIR_X, parent=e)
        make_cyl(f"RaspallEix{k}", 0.014, 1.82, (-0.05, 0, 0), m_iron, rot=GIR_X, parent=e)
        truges = []
        for a in range(26):
            for j in range(30):
                an = TAU * (a + (j % 2) * 0.5) / 26
                x = -0.50 + j / 29
                truges.append([(x, 0.044 * math.cos(an), 0.044 * math.sin(an)), (x, 0.069 * math.cos(an), 0.069 * math.sin(an))])
        corbes(f"RaspallTruges{k}", truges, 0.0028, m_brush, e, res=0)
        raspalls.append(e)
    make_box("CubetaCola", (1.16, 0.24, 0.13), (0, PY, 0.245), m_dark, parent=g_ord)

    # --- 3. LLIÇOS I FILS D'ORDIT (DUES CAPES) ---
    n_f = 30
    fx = [[-0.47 + 0.94 * (2 * i + k) / (2 * n_f - 1) for i in range(n_f)] for k in (0, 1)]
    capes = []
    for k in (0, 1):
        dar = add_empty(f"OrditDarrere{k}", (0, PY, Z_ORDIT), parent=g_ord)
        corbes(f"FilsDarrere{k}", [[(x, 0, 0), (x, Y_LLIC[k] - PY, 0)] for x in fx[k]], 0.0017, m_warp, dar)
        dav = add_empty(f"OrditDavant{k}", (0, Y_VORA, Z_ORDIT), parent=g_ord)
        corbes(f"FilsDavant{k}", [[(x, 0, 0), (x, Y_LLIC[k] - Y_VORA, 0)] for x in fx[k]], 0.0017, m_warp, dav)
        capes.append((dar, dav))
    g_ll = add_empty("Llicos")
    marcs, corretges, tirants, pedals = [], [], [], []
    for k in (0, 1):
        m = add_empty(f"Llic{k}", (0, Y_LLIC[k], Z_ORDIT), parent=g_ll)
        for s in (-1, 1):
            make_box(f"LlicBarra{k}{s}", (1.10, 0.024, 0.032), (0, 0, s * 0.17), m_dark, parent=m, bevel=0.003)
        cilindres(f"LlicMalles{k}", [((x, 0, -0.17), (x, 0, 0.17), 0.0017) for x in fx[k]], m_steel, 5, m)
        marcs.append(m)
        corretges.append([vareta(f"Corretja{k}{s}", 0.006, m_leather, 6, g_ll) for s in (-1, 1)])
        tirants.append(vareta(f"TirantLlic{k}", 0.006, m_cord, 6, g_ll))
        x = -0.06 if k == 0 else 0.06
        ped = add_empty(f"Pedal{k}", (x, 0.78, 0.42), parent=g_ll)
        make_box(f"PedalFusta{k}", (0.045, 1.02, 0.038), (0, -0.44, 0), m_wood, parent=ped, bevel=0.003)
        pedals.append(ped)

    # --- 4. EIX PRINCIPAL, LLEVES EN ESPIRAL, CIGONYAL I EIX DE CALADA ---
    g_eix = add_empty("Eixos")
    eix = add_empty("EixPrincipal", (0, Y_EIX, Z_EIX), parent=g_eix)
    make_cyl("EixPrincipalBarra", 0.022, 2.18, (0.05, 0, 0), m_steel, rot=GIR_X, parent=eix)
    for s in (-1, 1):
        perfil_x(f"LlevaTir{s}", lambda a, s=s: r_tir(((math.pi / 2 - a) / TAU) % 1.0, s), 0.042, (s * (X_MOLL - 0.052), 0, 0), m_brass, 180, eix)
        make_box(f"SuportEix{s}", (0.04, 0.07, 0.26), (s * PX, Y_EIX, 0.60), m_iron, parent=g_eix, bevel=0.004)
    roda_dentada_x("RodaCigonyal", R_CIGR, 0.035, 36, (0.90, 0, 0), m_iron, m_brass, 4, eix)
    roda_dentada_x("RodaTren", R_TREN, 0.030, 36, (0.97, 0, 0), m_iron, m_brass, 4, eix)
    vis_sens_fi("VisPrincipal", 0.027, 0.10, 0.026, (X_LAT, 0, 0), m_brass, "X", eix)

    cig = add_empty("Cigonyal", (0, Y_CIG, Z_CIG), parent=g_eix)
    talls = [(-0.84, -0.69), (-0.63, 0.63), (0.69, 0.94)]
    cilindres("CigonyalBarra", [((a, 0, 0), (b, 0, 0), 0.018) for a, b in talls], m_steel, 16, cig)
    for s in (-1, 1):
        cilindres(f"CigonyalPern{s}", [((s * 0.625, -R_CIG, 0), (s * 0.695, -R_CIG, 0), 0.015)], m_brass, 14, cig)
        for dx in (0.632, 0.688):
            make_box(f"CigonyalBrac{s}{dx}", (0.014, R_CIG + 0.05, 0.036), (s * dx, -R_CIG / 2, 0), m_iron, parent=cig, bevel=0.003)
        make_box(f"SuportCigonyal{s}", (0.04, 0.06, 0.34), (s * PX, Y_CIG, 0.55), m_iron, parent=g_eix, bevel=0.004)
    roda_dentada_x("PinyoCigonyal", R_CIGR / 2, 0.035, 18, (0.90, 0, 0), m_brass, m_iron, 0, cig, fase=math.pi / 18)

    boja = roda_dentada_x("RodaIntermedia", R_TREN, 0.030, 36, (0.97, (Y_EIX + Y_CAL) / 2, (Z_EIX + Z_CAL) / 2), m_iron, m_brass, 4, g_eix, fase=math.pi / 36)
    cilindres("EixIntermedi", [((0.76, (Y_EIX + Y_CAL) / 2, (Z_EIX + Z_CAL) / 2), (1.0, (Y_EIX + Y_CAL) / 2, (Z_EIX + Z_CAL) / 2), 0.016)], m_steel, 12, g_eix)
    cal = add_empty("EixCalada", (0, Y_CAL, Z_CAL), parent=g_eix)
    make_cyl("EixCaladaBarra", 0.018, 1.82, (0.08, 0, 0), m_steel, rot=GIR_X, parent=cal)
    roda_dentada_x("RodaCalada", R_TREN, 0.030, 36, (0.97, 0, 0), m_iron, m_brass, 4, cal)
    make_box("SuportIntermedi", (0.04, 0.07, 0.22), (PX, (Y_EIX + Y_CAL) / 2, 0.62), m_iron, parent=g_eix, bevel=0.004)
    arm_c, arm_l = 0.78 - Y_CAL, [0.78 - y for y in Y_LLIC]
    for k, x in ((0, -0.06), (1, 0.06)):
        sg = 1 if k == 0 else -1
        perfil_x(f"LlevaCalada{k}",
                 lambda a, sg=sg, k=k: Z_CAL - 0.44 - sg * 0.055 * arm_c / arm_l[k] * estat(((-math.pi / 2 - a) / TAU) % 1.0)["calada"],
                 0.045, (x, 0, 0), m_brass, 120, cal)
    for s in (-1, 1):
        make_box(f"SuportCalada{s}", (0.04, 0.07, 0.20), (s * PX, Y_CAL, 0.66), m_iron, parent=g_eix, bevel=0.004)

    # --- 5. FORÇA DEL MOLÍ (roda contra roda) ---
    g_tr = add_empty("Transmissio")
    r_p, r_m = 0.16, 0.40
    roda_dentada_x("RodaRebuda", r_p, 0.05, 20, (1.07, 0, 0), m_brass, m_iron, 0, eix)
    z_m = Z_EIX + r_p + r_m
    moli = roda_dentada_x("RodaMoli", r_m, 0.05, 50, (1.07, Y_EIX, z_m), m_iron, m_brass, 6, g_tr, fase=math.pi / 50 + math.pi / 2)
    make_cyl("EixMoli", 0.030, 0.62, (1.36, Y_EIX, z_m), m_steel, rot=GIR_X, parent=g_tr)
    make_box("PeuMoli", (0.10, 0.16, z_m - 0.18), (1.56, Y_EIX, 0.14 + (z_m - 0.18) / 2), m_iron, parent=g_tr)
    make_box("CoixinetMoli", (0.12, 0.13, 0.10), (1.56, Y_EIX, z_m), m_brass, parent=g_tr)

    # --- 6. AVANÇ AUTOMÀTIC: EIX LATERAL AMB VIS SENS FI A CADA PUNTA ---
    g_av = add_empty("Avanc")
    lat = add_empty("EixLateral", (X_LAT, 0, Z_LAT), parent=g_av)
    make_cyl("EixLateralBarra", 0.015, 2.66, (0, 0, 0), m_steel, rot=(math.pi / 2, 0, 0), parent=lat)
    pas = TAU * R_ROD / 40
    for s in (-1, 1):
        vis_sens_fi(f"Vis{s}", 0.028, 0.20, pas, (0, s * PY, 0), m_brass, "Y", lat)
        make_box(f"SuportLateral{s}", (0.09, 0.05, 0.10), (X_LAT + 0.03, s * 0.97, Z_LAT), m_iron, parent=g_av, bevel=0.003)
        make_box(f"BracLateral{s}", (0.03, 0.05, 0.20), (X_LAT + 0.07, s * 0.97, 0.66), m_iron, parent=g_av, bevel=0.003)
    e = roda_dentada_x("RodaPassa", 0.067, 0.034, 12, (0, 0, 0), m_iron, m_brass, 0, None)
    e.rotation_euler = (0, 0, math.pi / 2)
    e.location = (0, Y_EIX, 0)
    e.parent = lat
    rodes = [roda_dentada_x(f"RodaCorro{s}", R_ROD, 0.032, 40, (X_LAT, s * PY, Z_ROD), m_iron, m_brass, 4, g_av, fase=math.pi / 4) for s in (-1, 1)]
    roda_dentada_x("RodaRegulacio", 0.085, 0.030, 24, (-0.034, 0, 0), m_brass, m_iron, 4, rodes[1], fase=0.3)
    for k, z in enumerate((0.505, 0.365)):
        roda_dentada_x(f"RodaRaspall{k}", 0.070, 0.028, 18, (X_LAT, 0, 0), m_brass, m_iron, 4, raspalls[k], fase=k * math.pi / 18)

    # --- 7. BATÀ QUE PIVOTA DES DE BAIX, PINTA I CAIXES ---
    bat = add_empty("Bata", (0, Y_PIV, Z_PIV))
    make_cyl("EixBata", 0.018, 1.46, (0, 0, 0), m_iron, rot=GIR_X, parent=bat)
    for s in (-1, 1):
        make_box(f"EspasaBata{s}", (0.045, 0.060, 0.96), (s * 0.66, 0.012, 0.47), m_wood, parent=bat, bevel=0.005)
    make_box("Pista", (2.06, 0.135, 0.042), (0, -0.052, H_PUA - 0.036), m_dark, parent=bat, bevel=0.005)
    make_box("CapPinta", (1.40, 0.050, 0.045), (0, 0, H_PUA + 0.185), m_dark, parent=bat, bevel=0.006)
    cilindres("Pues", [((x, 0, H_PUA - 0.02), (x, 0, H_PUA + 0.17), 0.0019) for x in [-0.50 + i / 69 for i in range(70)]], m_steel, 5, bat)
    for s in (-1, 1):
        make_box(f"CaixaDarrere{s}", (0.42, 0.018, 0.075), (s * 0.82, 0.006, H_PUA + 0.022), m_wood, parent=bat, bevel=0.003)
        make_box(f"CaixaDavant{s}", (0.42, 0.016, 0.034), (s * 0.82, -0.110, H_PUA + 0.002), m_wood, parent=bat, bevel=0.003)
        make_box(f"CaixaTapa{s}", (0.022, 0.135, 0.075), (s * 1.03, -0.052, H_PUA + 0.022), m_iron, parent=bat, bevel=0.003)
        make_cyl(f"PolitjaCord{s}", 0.024, 0.022, (s * 0.545, -0.10, H_PUA - 0.070), m_brass, rot=(math.pi / 2, 0, 0), verts=18, parent=bat)
    llanc = make_shuttle("Llancadora", (0, -0.052, H_PUA + 0.008), m_dark, m_steel, m_weft, scale=0.86, parent=bat)
    trama = vareta("TramaActiva", 0.0045, m_weft, 6, bat)
    bieles = [vareta(f"Biela{s}", 0.014, m_steel, 10) for s in (-1, 1)]

    # --- 8. MOLLS, CORDILLS I TACS DE LA LLANÇADORA ---
    g_mo = add_empty("Molls")
    molls, tacs, cords = {}, {}, {}
    for s in (-1, 1):
        m = add_empty(f"Moll{s}", (s * X_MOLL, Y_ANC, Z_ANC), parent=g_mo)
        for k, (l, z) in enumerate(((1.31, 0.0), (0.80, 0.010), (0.42, 0.020))):
            make_box(f"Ballesta{s}{k}", (0.046, l, 0.009), (0, -l / 2, z), m_moll, parent=m, bevel=0.002)
        make_box(f"Brida{s}", (0.075, 0.06, 0.055), (0, 0, 0.004), m_iron, parent=m, bevel=0.004)
        # Corró lateral que repenja sobre la lleva: la punta passa pel costat de la ballesta
        dist = math.hypot(Y_ANC - Y_EIX, 0.05)
        cilindres(f"CorroMoll{s}", [((s * 0.022, -dist, -0.012), (s * -0.076, -dist, -0.012), 0.008)], m_steel, 12, m)
        molls[s] = m
        t = add_empty(f"Tac{s}", (s * 0.985, -0.052, H_PUA + 0.018), parent=bat)
        make_box(f"TacCuir{s}", (0.040, 0.060, 0.062), (0, 0, 0), m_leather, parent=t, bevel=0.005)
        make_box(f"TacAleta{s}", (0.022, 0.030, 0.022), (0, -0.045, 0.014), m_leather, parent=t, bevel=0.003)
        tacs[s] = t
        cords[s] = (vareta(f"CordBaix{s}", 0.0045, m_cord, 6), vareta(f"CordCaixa{s}", 0.0045, m_cord, 6, bat))

    # --- 9. TELA, CORRONS DE RECOLLIDA I CALAIX ---
    g_te = add_empty("Tela")
    amp = 0.97
    make_box("TelaPlana", (amp, abs(-PY - Y_VORA), 0.007), (0, (Y_VORA - PY) / 2, Z_ORDIT - 0.002), m_cloth, parent=g_te, bevel=0)
    for i in range(9):
        make_box(f"Passada{i}", (amp, 0.005, 0.0085), (0, Y_VORA - 0.010 - i * 0.026, Z_ORDIT - 0.002), m_weft, parent=g_te, bevel=0)
    make_cyl("CorroPit", 0.034, 1.45, (0, -PY, Z_ORDIT - 0.038), m_wood, rot=GIR_X, parent=g_te)
    make_cyl("CorroPitTela", 0.0365, amp, (0, -PY, Z_ORDIT - 0.038), m_cloth, rot=GIR_X, parent=g_te)
    make_cyl("CorroTelaEix", 0.026, 1.86, (-0.05, -PY, Z_ROD - 0.02), m_iron, rot=GIR_X, parent=g_te)
    make_cyl("CorroTela", 0.078, amp, (0, -PY, Z_ROD - 0.02), m_cloth, rot=GIR_X, verts=36, parent=g_te)
    make_cyl("CorroPremsa", 0.048, 1.45, (0, -PY + 0.02, Z_ROD - 0.146), m_wood, rot=GIR_X, parent=g_te)
    corba = [(-PY + 0.068, 0.655), (-PY + 0.10, 0.58), (-PY + 0.18, 0.46), (-PY + 0.24, 0.36)]
    for i, (a, b) in enumerate(zip(corba, corba[1:])):
        make_box(f"TelaCau{i}", (amp, 0.006, math.hypot(b[0] - a[0], b[1] - a[1]) + 0.004), (0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2),
                 m_cloth, rot=(math.atan2(b[0] - a[0], a[1] - b[1]), 0, 0), parent=g_te, bevel=0)
    make_box("CalaixFons", (1.24, 0.40, 0.03), (0, -0.88, 0.165), m_dark, parent=g_te)
    for y in (-1.07, -0.69):
        make_box(f"CalaixPla{y}", (1.24, 0.025, 0.17), (0, y, 0.24), m_dark, parent=g_te)
    for x in (-0.61, 0.61):
        make_box(f"CalaixCostat{x}", (0.025, 0.36, 0.17), (x, -0.88, 0.24), m_dark, parent=g_te)
    for i in range(5):
        make_box(f"TelaPlegada{i}", (amp, 0.27 - 0.012 * (i % 2), 0.024), (0.006 * (i % 3), -0.88 + 0.008 * (i % 2), 0.195 + i * 0.027), m_cloth, parent=g_te, bevel=0.010)

    # --- 10. PERSONA QUE VIGILA (no toca el teler) ---
    ov = make_worker("Vigilant", (1.36, -1.66, 0.14), facing_yaw=0.62, scale=1.0, role="piecer")
    for costat, sg in (("l", -1), ("r", 1)):
        resol_membre(ov[f"{costat}_sh"], ov[f"{costat}_elb"], (sg * 0.165, 0, 0.39), (sg * 0.05, -0.17, 0.02), 0.27, 0.255, (sg * 1.0, -0.5, 0))

    def apply_pose(p):
        s = estat(p)
        eix.rotation_euler = (TAU * p, 0, 0)
        cal.rotation_euler = (TAU * p, 0, 0)
        boja.rotation_euler = (-TAU * p, 0, 0)
        cig.rotation_euler = (-2 * TAU * p, 0, 0)
        moli.rotation_euler = (-TAU * p * r_p / r_m, 0, 0)
        # L'eix lateral avança una dent (1/12 de volta) per cicle; els corrons, gairebé res
        lat.rotation_euler = (0, TAU * p / 12, 0)
        rodes[0].rotation_euler = (TAU * p / 12 / 40, 0, 0)
        rodes[1].rotation_euler = (TAU * p / 12 / 40, 0, 0)
        raspalls[0].rotation_euler = (TAU * p / 18, 0, 0)
        raspalls[1].rotation_euler = (-TAU * p / 18, 0, 0)

        th = s["bata"]
        bat.rotation_euler = (th, 0, 0)
        py, pz = s["pern"]
        for b, sx in zip(bieles, (-1, 1)):
            estira(b, (sx * 0.66, py, pz), (sx * 0.66, Y_PIV - H_BIELA * math.sin(th), Z_PIV + H_BIELA * math.cos(th)))

        for k in (0, 1):
            dz = 0.055 * s["calada"] * (1 if k == 0 else -1)
            marcs[k].location = (0, Y_LLIC[k], Z_ORDIT + dz)
            capes[k][0].rotation_euler = (-math.atan2(dz, PY - Y_LLIC[k]), 0, 0)
            capes[k][1].rotation_euler = (math.atan2(dz, Y_LLIC[k] - Y_VORA), 0, 0)
            pedals[k].rotation_euler = (-math.atan2(dz, arm_l[k]), 0, 0)
            costat = -1 if k == 0 else 1
            for c, sx in zip(corretges[k], (-1, 1)):
                estira(c, (sx * 0.24, Y_LLIC[k], Z_ORDIT + dz + 0.18), (sx * 0.24, -0.10 + costat * 0.040, 1.49))
            estira(tirants[k], (0, Y_LLIC[k], Z_ORDIT + dz - 0.18), (pedals[k].location.x, Y_LLIC[k], 0.44 + dz))
        corro_sup.rotation_euler = (-0.055 * s["calada"] / 0.040, math.pi / 2, 0)

        rot = Matrix.Rotation(th, 3, "X")
        for sx in (-1, 1):
            molls[sx].rotation_euler = (-math.atan2(z_moll(p, sx, Y_EIX) - Z_ANC, Y_ANC - Y_EIX), 0, 0)
            caiguda = (Z_EIX + R_MAX - Z_EIX - r_tir(p, sx)) * (Y_ANC - Y_CORD) / (Y_ANC - Y_EIX)
            tx = sx * (0.985 - caiguda)
            tacs[sx].location = (tx, -0.052, H_PUA + 0.018)
            pol = rot @ Vector((sx * 0.565, -0.10, H_PUA - 0.070)) + Vector((0, Y_PIV, Z_PIV))
            estira(cords[sx][0], (sx * X_MOLL, Y_CORD, z_moll(p, sx, Y_CORD)), pol)
            estira(cords[sx][1], (sx * 0.545, -0.122, H_PUA - 0.050), (tx, -0.122, H_PUA + 0.032))

        llanc.location = (s["x"], -0.052, H_PUA + 0.008)
        x0 = -s["sentit"] * 0.485
        x1 = max(-0.485, min(0.485, s["x"]))
        if s["q"] < 0.30:
            x1 = x0 + s["sentit"] * 0.001
        estira(trama, (x0, -0.052, H_PUA + 0.004), (x1, -0.052, H_PUA + 0.004))
        ov["head"].rotation_euler = (-0.22, 0, 0.22 * math.sin(TAU * p))

    if animate:
        scene = bpy.context.scene
        scene.frame_start, scene.frame_end = 1, 60
        mobils = [eix, cal, boja, cig, moli, lat, *rodes, *raspalls, bat, *bieles, *marcs, *pedals, corro_sup, *tirants,
                  *[c for par in corretges for c in par], *[c for par in capes for c in par],
                  *molls.values(), *tacs.values(), *[c for par in cords.values() for c in par], llanc, trama, ov["head"]]
        for fr in range(1, 61):
            apply_pose((fr - 1) / 60.0)
            for o in mobils:
                for canal in ("location", "rotation_euler", "scale"):
                    o.keyframe_insert(data_path=canal, frame=fr)
        set_linear_fcurves(mobils)
    else:
        apply_pose(0.225)

    cam = setup_lighting(cam_loc=(-3.85, -3.55, 2.16), target=(0.14, 0.10, 0.80), lens=37.0, mood="workshop")
    for n, loc, en, mida in (("ClauEngranatges", (-3.4, -1.0, 3.4), 170.0, 2.6),):
        ld = bpy.data.lights.new(n, "AREA")
        ld.energy, ld.size, ld.color = en, mida, (1.0, 0.95, 0.86)
        lo = bpy.data.objects.new(n, ld)
        lo.location = loc
        lo.rotation_euler = (Vector((0, 0, 0.7)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        link_obj(lo)
    _ = cam

    return {
        "transmissio": (1.04, Y_EIX, z_m + 0.10),
        "eix": (-0.20, Y_EIX, Z_EIX),
        "molls": (-X_MOLL, -0.10, 0.77),
        "llicos": (-0.30, Y_LLIC[0], Z_ORDIT + 0.17),
        "llancadora": (-0.82, -0.47, Z_ORDIT + 0.03),
        "pinta": (0.05, -0.42, Z_ORDIT + 0.16),
        "ordit": (-0.30, yb - 0.05, 1.10),
        "avanc": (X_LAT, PY, Z_ROD),
        "tela": (0.05, -0.95, Z_ORDIT),
        "bastidor": (-PX, -PY, 1.45),
        "avanc2": (X_LAT, -PY, Z_ROD),
    }


def main():
    glb_only = "--glb-only" in sys.argv
    pts = None
    if not glb_only:
        anc = build_cartwright_scene(animate=False)
        bpy.context.view_layer.update()
        pts = project_anchors(anc)
        render_image(os.path.join(OUT_DIR, "cartwright-muntada.png"), res_x=1200, res_y=760, samples=40)
        render_closeup(os.path.join(OUT_DIR, "cartwright-detall.png"), cam_loc=(-2.30, -1.70, 1.05), target=(-0.45, -0.62, 0.62), lens=38.0, samples=32)
    anc = build_cartwright_scene(animate=True)
    export_glb_and_meta("cartwright", "cartwright.glb", anc, extra_meta={"muntada_pct": pts} if pts else None)


if __name__ == "__main__":
    main()
