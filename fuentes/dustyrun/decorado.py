"""DUSTY RUN · decorado en Blender (bpy headless): pinos con ramas reales, rocas, arbustos, helechos y troncos.
Cada pieza sale con color de vértice (luz de contacto ya horneada) y normales suaves. Uso: python3 decorado.py [salida.glb]
Convenio: Blender z arriba -> three.js y arriba (el exportador gira los ejes); la pieza apoya en y=0."""
import bpy, bmesh, math, random, sys
from mathutils import Vector, noise

OUT = sys.argv[-1] if sys.argv[-1].endswith(".glb") else "/home/user/dr3d/out/decorado.glb"

def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def lin(c):
    return tuple(c)

class Malla:
    """bmesh con capa de color; add_quad/add_tri con color por vértice"""
    def __init__(s, nombre):
        s.nombre = nombre
        s.bm = bmesh.new()
        s.col = s.bm.loops.layers.float_color.new("Col")
        s.uv = s.bm.loops.layers.uv.new("UV")
    def v(s, p):
        return s.bm.verts.new(p)
    def cara(s, vs, cols, uvs=None):
        try:
            f = s.bm.faces.new(vs)
        except ValueError:
            return None
        f.smooth = True
        for l, c in zip(f.loops, cols):
            l[s.col] = (c[0] ** 2.2, c[1] ** 2.2, c[2] ** 2.2, 1.0)
        if uvs:
            for l, uv in zip(f.loops, uvs):
                l[s.uv].uv = uv
        return f
    def objeto(s):
        bmesh.ops.recalc_face_normals(s.bm, faces=s.bm.faces)
        me = bpy.data.meshes.new(s.nombre)
        s.bm.to_mesh(me)
        s.bm.free()
        ob = bpy.data.objects.new(s.nombre, me)
        bpy.context.collection.objects.link(ob)
        mat = bpy.data.materials.new(s.nombre + "_m")
        mat.use_nodes = True
        ob.data.materials.append(mat)
        return ob

def mez(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))

def mult(c, k):
    return tuple(x * k for x in c)

# ---------- pino (tronco + tarjetas de rama con agujas) ----------
def pino(nombre, semilla, near=True):
    """Devuelve (tronco, copa): dos mallas; la copa lleva UV a la textura pino_rama.png (alfa)."""
    rnd = random.Random(semilla)
    H = rnd.uniform(12.0, 13.6)
    T = Malla(nombre + "_tr")
    segs, anillos = (14, 16) if near else (7, 5)
    CM, CA = (0.18, 0.10, 0.055), (0.34, 0.21, 0.12)
    rad = lambda y: 0.52 * (1 - y / H) ** 0.72 + 0.045
    anil = []
    for j in range(anillos + 1):
        y = H * 0.985 * j / anillos
        fila = []
        for i in range(segs):
            a = 2 * math.pi * i / segs
            n = noise.noise(Vector((math.cos(a) * 2.2 + semilla, math.sin(a) * 2.2, y * 1.1))) if near else 0
            r = rad(y) * (1 + 0.11 * n + (0.10 if (i % 2 and near) else 0) + (0.35 * max(0, 1 - y / 1.1) if near else 0))
            fila.append((T.v((math.cos(a) * r, math.sin(a) * r, y)), y))
        anil.append(fila)
    for j in range(anillos):
        for i in range(segs):
            i2 = (i + 1) % segs
            a, b, c, d = anil[j][i], anil[j][i2], anil[j + 1][i2], anil[j + 1][i]
            col = lambda y: mez(mult(CM, 0.5), CA, y / H * 1.8 + 0.12 * noise.noise(Vector((y, i, semilla))))
            T.cara([a[0], b[0], c[0], d[0]], [col(a[1]), col(b[1]), col(c[1]), col(d[1])])
    cima = T.v((0, 0, H + 0.1))
    for i in range(segs):
        T.cara([anil[-1][i][0], anil[-1][(i + 1) % segs][0], cima], [CA, CA, CA])
    C = Malla(nombre + "_copa")
    pisos = 17 if near else 13
    capas = (1.0, 0.7)
    nu = 3 if near else 1
    for p in range(pisos):
        t = p / (pisos - 1)
        y0 = 2.0 + (H - 2.3) * t
        R = 3.4 * (1 - t) ** 0.85 + 0.45
        for ci, cs in enumerate(capas):
            nb = max(6, int((15 if near else 11) * (1 - 0.45 * t)))
            off = rnd.random() * 6.28 + ci * 0.5
            for b in range(nb):
                ang = off + 2 * math.pi * (b + rnd.uniform(-0.2, 0.2)) / nb + (0.35 if p % 2 else 0)
                dx, dy = math.cos(ang), math.sin(ang)
                sx, sy = -dy, dx
                L = R * cs * rnd.uniform(0.85, 1.12)
                w = L * 0.34
                caida = L * rnd.uniform(0.28, 0.46) * (1.15 if ci else 1.0)
                yb = y0 - ci * 0.55 + rnd.uniform(-0.2, 0.2)
                roll = rnd.uniform(-0.45, 0.45)
                tono = rnd.uniform(0.85, 1.15) * (0.82 if ci else 1.0)
                cr, sr = math.cos(roll), math.sin(roll)
                filas = []
                for iu in range(nu + 1):
                    u = iu / nu
                    rr = 0.12 + u * L
                    z = yb + 0.10 * L * math.sin(math.pi * min(1, u * 0.8)) - caida * u ** 2.0
                    ancho = w * (0.55 + 0.45 * math.sin(math.pi * min(1, u * 0.85 + 0.12)))
                    a_ = M_v = None
                    vs = []
                    for lado in (-1, 1):
                        lat = lado * ancho
                        px = dx * rr + sx * lat * cr
                        py = dy * rr + sy * lat * cr
                        pz = z + lat * sr
                        vs.append(C.v((px, py, pz)))
                    filas.append((vs, u))
                for iu in range(nu):
                    (a0, b0), u0 = filas[iu]
                    (a1, b1), u1 = filas[iu + 1]
                    piso = 0.40 if near else 0.62
                    k0 = mez((piso, piso, piso), (1.0, 1.0, 1.0), u0 * 1.1 + t * 0.2 - ci * 0.15)
                    k1 = mez((piso, piso, piso), (1.0, 1.0, 1.0), u1 * 1.1 + t * 0.2 - ci * 0.15)
                    k0, k1 = mult(k0, tono), mult(k1, tono)
                    C.cara([a0, a1, b1, b0], [k0, k1, k1, k0], [(u0, 0.0), (u1, 0.0), (u1, 1.0), (u0, 1.0)])
    return T.objeto(), C.objeto()

# ---------- roca ----------
def roca(nombre, semilla, sub=4, plana=0.78):
    rnd = random.Random(semilla)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    off = Vector((rnd.random() * 50, rnd.random() * 50, rnd.random() * 50))
    asim = (rnd.uniform(0.85, 1.25), rnd.uniform(0.8, 1.2))
    for v in bm.verts:
        p = v.co.copy()
        n = noise.fractal(p * 1.3 + off, 1.0, 2.0, 5)
        r = noise.hybrid_multi_fractal(p * 1.1 + off, 1.0, 2.1, 5, 0.6, 1.0)
        f = 1 + 0.28 * n + 0.12 * min(2, r)
        v.co = Vector((p.x * f * asim[0], p.y * f * asim[1], p.z * f * plana))
        if v.co.z < -0.25:
            v.co.z = -0.25 + (v.co.z + 0.25) * 0.2
    # estratos suaves
    for v in bm.verts:
        v.co.z += 0.02 * math.sin(v.co.z * 18 + semilla)
    M = Malla(nombre)
    base = (0.40, 0.37, 0.33); musgo = (0.20, 0.30, 0.09); claro = (0.55, 0.52, 0.46)
    bm.normal_update()
    vmap = {v.index: M.v(v.co.copy()) for v in bm.verts}
    for f in bm.faces:
        cols = []
        for l in f.loops:
            v = l.vert
            nz = v.normal.z
            ruido = noise.noise(v.co * 3.1 + Vector((semilla, 0, 0))) * 0.5 + 0.5
            c = mez(base, claro, ruido * 0.9 - 0.15)
            c = mez(c, musgo, (nz - 0.45) * 2.2 * (0.6 + ruido * 0.8)) if nz > 0.45 else c
            c = mult(c, 0.55 + 0.45 * max(0.0, min(1.0, (v.co.z + 0.35) / 0.9)))
            cols.append(c)
        M.cara([vmap[l.vert.index] for l in f.loops], cols)
    bm.free()
    return M.objeto()

# ---------- arbusto (enebro: tarjetas de rama bajas y caídas) ----------
def arbusto(nombre, semilla):
    rnd = random.Random(semilla)
    C = Malla(nombre)
    n = 30
    for b in range(n):
        ang = 2 * math.pi * b / n + rnd.uniform(-0.15, 0.15)
        dx, dy = math.cos(ang), math.sin(ang)
        sx, sy = -dy, dx
        L = rnd.uniform(0.85, 1.35)
        w = L * 0.36
        z0 = rnd.uniform(0.18, 0.75)
        alza = rnd.uniform(0.15, 0.55)
        roll = rnd.uniform(-0.5, 0.5)
        tono = rnd.uniform(0.8, 1.15)
        cr, sr = math.cos(roll), math.sin(roll)
        filas = []
        for iu in range(3):
            u = iu / 2
            rr = 0.05 + u * L
            z = z0 + alza * math.sin(math.pi * u * 0.7) * L * 0.6 - 0.35 * L * u ** 2
            ancho = w * (0.55 + 0.45 * math.sin(math.pi * min(1, u * 0.85 + 0.12)))
            vs = []
            for lado in (-1, 1):
                lat = lado * ancho
                vs.append(C.v((dx * rr + sx * lat * cr, dy * rr + sy * lat * cr, max(0.03, z + lat * sr))))
            filas.append((vs, u))
        for iu in range(2):
            (a0, b0), u0 = filas[iu]; (a1, b1), u1 = filas[iu + 1]
            k0 = mult(mez((0.45, 0.45, 0.45), (1, 1, 1), u0 * 1.1 + z0 * 0.5), tono)
            k1 = mult(mez((0.45, 0.45, 0.45), (1, 1, 1), u1 * 1.1 + z0 * 0.5), tono)
            C.cara([a0, a1, b1, b0], [k0, k1, k1, k0], [(u0, 0.0), (u1, 0.0), (u1, 1.0), (u0, 1.0)])
    return C.objeto()

# ---------- tronco caído ----------
def tronco(nombre, semilla):
    rnd = random.Random(semilla)
    M = Malla(nombre)
    Lg, r0 = 5.0, 0.34
    segs, anil = 14, 14
    fil = []
    for j in range(anil + 1):
        x = Lg * j / anil - Lg / 2
        fila = []
        for i in range(segs):
            a = 2 * math.pi * i / segs
            n = noise.noise(Vector((x * 1.4 + semilla, math.cos(a) * 2, math.sin(a) * 2)))
            r = r0 * (1 - 0.18 * j / anil) * (1 + 0.12 * n + (0.1 if i % 2 else 0))
            fila.append(M.v((x, math.cos(a) * r, math.sin(a) * r + r0 * 0.8)))
        fil.append(fila)
    for j in range(anil):
        for i in range(segs):
            i2 = (i + 1) % segs
            c = lambda: mez((0.12, 0.08, 0.05), (0.27, 0.19, 0.12), rnd.random() * 0.5 + (0.4 if i < segs / 2 else 0.0))
            M.cara([fil[j][i], fil[j][i2], fil[j + 1][i2], fil[j + 1][i]], [c(), c(), c(), c()])
    for fila, sg in ((fil[0], -1), (fil[-1], 1)):
        cen = M.v((sg * Lg / 2, 0, r0 * 0.8))
        for i in range(segs):
            i2 = (i + 1) % segs
            cc = (0.45, 0.33, 0.2)
            M.cara([fila[i], fila[i2], cen] if sg > 0 else [fila[i2], fila[i], cen], [cc, cc, (0.55, 0.42, 0.27)])
    return M.objeto()

# ---------- helecho ----------
def helecho(nombre, semilla):
    rnd = random.Random(semilla)
    M = Malla(nombre)
    n = 11
    for k in range(n):
        ang = 2 * math.pi * k / n + rnd.uniform(-0.2, 0.2)
        dx, dy = math.cos(ang), math.sin(ang)
        sx, sy = -dy, dx
        L = rnd.uniform(0.9, 1.3)
        nu = 7
        tono = rnd.uniform(0.85, 1.2)
        pasos = []
        for iu in range(nu + 1):
            u = iu / nu
            rr = 0.05 + u * L
            z = 0.12 + 0.55 * math.sin(u * 2.0) * (1 - u * 0.35) - 0.35 * u ** 2.2 * L
            w = 0.16 * math.sin(math.pi * min(1, u * 1.05)) ** 0.7 * (1 + 0.35 * math.sin(u * 40 + k)) + 0.012
            a = M.v((dx * rr + sx * w, dy * rr + sy * w, max(0.01, z)))
            b = M.v((dx * rr - sx * w, dy * rr - sy * w, max(0.01, z)))
            c = M.v((dx * rr, dy * rr, max(0.01, z) + 0.035))
            pasos.append((a, b, c, u))
        for iu in range(nu):
            a0, b0, c0, u0 = pasos[iu]; a1, b1, c1, u1 = pasos[iu + 1]
            col = lambda u: mez((0.07, 0.17, 0.04), (0.22, 0.42, 0.10), u + 0.15)
            cu0, cu1 = mult(col(u0), tono), mult(col(u1), tono)
            M.cara([a0, c0, c1, a1], [cu0, cu0, cu1, cu1])
            M.cara([c0, b0, b1, c1], [cu0, cu0, cu1, cu1])
            M.cara([a0, a1, c1, c0][::-1], [mult(cu0, .5)] * 4)
            M.cara([c0, c1, b1, b0][::-1], [mult(cu0, .5)] * 4)
    return M.objeto()

def exporta(obs, ruta):
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.export_scene.gltf(filepath=ruta, use_selection=True, export_format="GLB", export_yup=True, export_apply=True,
                              export_attributes=True, export_vertex_color="ACTIVE", export_active_vertex_color_when_no_material=True,
                              export_materials="NONE", export_normals=True, export_texcoords=True, export_image_format="NONE")

if __name__ == "__main__":
    limpia()
    obs = []
    for i, sd in enumerate((11, 29, 47)):
        obs.extend(pino(f"pino{i}", sd, True))
        obs.extend(pino(f"pinoL{i}", sd, False))
    for i, s in enumerate((3, 8, 15)):
        obs.append(roca(f"roca{i}", s, 4))
        obs.append(roca(f"rocaL{i}", s, 2))
    for i, s in enumerate((5, 9)):
        obs.append(arbusto(f"arbusto{i}", s))
    obs.append(tronco("tronco0", 7))
    obs.append(helecho("helecho0", 4))
    for o in obs:
        tris = sum(len(p.vertices) - 2 for p in o.data.polygons)
        print(o.name, "tri≈", tris)
    exporta(obs, OUT)
    print("OK", OUT)
