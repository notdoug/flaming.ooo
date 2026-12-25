# The realistic skyline, rendered with Blender Cycles. Run: Blender -b -P skyline.py -- <out folder> <night|sunset|dawn|day> [pixels per unit] [samples] [x0 x1]
# One Blender unit = one unit of the page's skyline SVG (viewBox 0 0 1780 244, ground at y=240): x is the same, z = 240 - y, y is depth.
# Every landmark stands where the wire drawing has it, because the Sphere's eye, the wheel, the fountains and the click areas sit on top.
import bpy, sys, math, random
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]
OUT, PHASE = A[0], A[1]
PX = float(A[2]) if len(A) > 2 else 2
SPP = int(A[3]) if len(A) > 3 else 128
X0, X1 = (float(A[4]), float(A[5])) if len(A) > 5 else (-260, 2040)
TOP, NIGHT = 244, {'night': 1, 'sunset': .55, 'dawn': .4, 'day': 0}[PHASE]
R = random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
def rgb(h):
    h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v) + (1,)

# ---------- materials ----------
class Nodes:
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear()
        s.out = s.t.nodes.new('ShaderNodeOutputMaterial'); s.b = s.t.nodes.new('ShaderNodeBsdfPrincipled'); s.t.links.new(s.b.outputs[0], s.out.inputs[0])
    def put(s, sock, v):
        if v is None: return
        if hasattr(v, 'links') or isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
        else: sock.default_value = v
    def math(s, op, a, b=None, c=None):
        n = s.t.nodes.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, b, c)): s.put(n.inputs[i], v)
        return n.outputs[0]
    def mix(s, f, a, b, blend='MIX'):
        n = s.t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = blend; n.clamp_result = False
        s.put(n.inputs[0], f); s.put(n.inputs[6], a); s.put(n.inputs[7], b); return n.outputs[2]
    def noise(s, vec, scale, detail=2):
        n = s.t.nodes.new('ShaderNodeTexNoise'); s.put(n.inputs['Vector'], vec); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; return n.outputs[0]
    def white(s, vec):
        n = s.t.nodes.new('ShaderNodeTexWhiteNoise'); n.noise_dimensions = '3D'; s.put(n.inputs[0], vec); return n
    def comb(s, x, y, z):
        n = s.t.nodes.new('ShaderNodeCombineXYZ')
        for i, v in enumerate((x, y, z)): s.put(n.inputs[i], v)
        return n.outputs[0]
    def sep(s, v): n = s.t.nodes.new('ShaderNodeSeparateXYZ'); s.put(n.inputs[0], v); return n.outputs
    def dot(s, a, b):
        n = s.t.nodes.new('ShaderNodeVectorMath'); n.operation = 'DOT_PRODUCT'; s.put(n.inputs[0], a); n.inputs[1].default_value = b; return n.outputs['Value']
    def uv(s): return s.sep(s.t.nodes.new('ShaderNodeUVMap').outputs[0])
    def geo(s): return s.t.nodes.new('ShaderNodeNewGeometry').outputs
    def set(s, **k):
        for n, v in k.items(): s.put(s.b.inputs[n.replace('_', ' ')], v)

cache = {}
def facade(wall='#c9bda6', glass='#20303c', pu=2.6, pv=2.3, fu=.62, fv=.6, lit=.3, lamp='#ffc98a', flood=None, power=1., reach=60., metal=.0, crown=None, crownh=0, band=None, bandp=0, top=100., glow=1., rough=.08):
    """A wall of windows. u runs along the wall and v up it, both in units. Glass mirrors the sky; at night rooms light up and lamps wash the walls."""
    key = str(sorted(locals().items(), key=lambda q: q[0]))
    if key in cache: return cache[key]
    n = Nodes('facade'); u, v, _ = n.uv(); seed = R.random() * 90
    cu, cv = n.math('DIVIDE', u, pu), n.math('DIVIDE', v, pv); iu, iv = n.math('FLOOR', cu), n.math('FLOOR', cv)
    ru, rv = n.math('FRACT', cu), n.math('FRACT', cv)
    win = n.math('MULTIPLY', n.math('MULTIPLY', n.math('LESS_THAN', ru, fu), n.math('LESS_THAN', rv, fv)), n.math('GREATER_THAN', v, .01))
    w = n.white(n.comb(iu, iv, seed)); r1 = w.outputs[0]; hue = n.sep(w.outputs[1])
    group = n.white(n.comb(n.math('FLOOR', n.math('DIVIDE', iu, 3)), iv, seed + 5)).outputs[0]                       # suites light up side by side
    on = n.math('LESS_THAN', n.math('ADD', n.math('MULTIPLY', r1, .65), n.math('MULTIPLY', group, .35)), .17 + lit * .5)
    grime = n.noise(n.comb(u, n.math('MULTIPLY', v, .25), seed), .22, 4)
    body = n.mix(n.math('MULTIPLY', grime, .45), rgb(wall), tuple(c * .55 for c in rgb(wall)[:3]) + (1,))
    pane = n.mix(n.math('MULTIPLY', hue[1], .5), rgb(glass), tuple(min(1, c * 1.7) for c in rgb(glass)[:3]) + (1,))
    n.set(Base_Color=n.mix(win, body, pane), Roughness=n.math('SUBTRACT', .75, n.math('MULTIPLY', win, .75 - rough)), Metallic=n.math('MULTIPLY', win, .55 + metal))
    # every pane hangs a hair out of true, which is what makes real curtain walls shimmer
    g = n.geo(); off = n.t.nodes.new('ShaderNodeVectorMath'); off.operation = 'MULTIPLY_ADD'; n.put(off.inputs[0], n.comb(n.math('SUBTRACT', hue[0], .5), n.math('SUBTRACT', hue[1], .5), n.math('SUBTRACT', hue[2], .5)))
    off.inputs[1].default_value = (.045,) * 3; n.put(off.inputs[2], g['Normal']); nn = n.t.nodes.new('ShaderNodeVectorMath'); nn.operation = 'NORMALIZE'; n.put(nn.inputs[0], off.outputs[0]); n.set(Normal=nn.outputs[0])
    if NIGHT:
        room = n.mix(hue[2], rgb(lamp), n.mix(.4, rgb(lamp), rgb('#fff0dc')))
        curtain = n.math('ADD', .1, n.math('MULTIPLY', n.math('POWER', hue[0], 3.), 1.5))
        e = n.mix(1, room, n.comb(*[n.math('MULTIPLY', n.math('MULTIPLY', on, win), n.math('MULTIPLY', curtain, 1.5 * NIGHT * glow))] * 3), 'MULTIPLY')
        add = lambda a, col, f: n.mix(f, a, col, 'ADD')
        if flood:
            fall = n.math('ADD', n.math('EXPONENT', n.math('DIVIDE', n.math('MULTIPLY', v, -1), reach * .55)), .1)
            side = n.math('ADD', .3, n.math('MULTIPLY', n.math('MAXIMUM', 0, n.dot(g['Normal'], (.42, -.9, 0))), .85))                # lamps stand front right, so corners read
            fall = n.math('MULTIPLY', fall, side)
            pools = n.math('ADD', .7, n.math('MULTIPLY', n.math('SINE', n.math('MULTIPLY', u, .7)), .3))               # one lamp after another along the foot
            dark = n.math('SUBTRACT', 1, n.math('MULTIPLY', win, .72))
            e = add(e, rgb(flood), n.math('MULTIPLY', n.math('MULTIPLY', fall, pools), n.math('MULTIPLY', dark, .62 * power * NIGHT)))
        if crown: e = add(e, rgb(crown), n.math('MULTIPLY', n.math('GREATER_THAN', v, top - crownh), 2.2 * NIGHT))
        if band: e = add(e, rgb(band), n.math('MULTIPLY', n.math('LESS_THAN', n.math('FRACT', n.math('DIVIDE', v, bandp)), .55 / bandp), 1.6 * NIGHT))
        n.set(Emission_Color=e, Emission_Strength=1.)
    cache[key] = n.m; return n.m
def plain(col, rough=.7, metal=0., glow=None, power=1., always=False):
    key = ('p', col, rough, metal, glow, power, always)
    if key not in cache:
        n = Nodes('plain'); g = n.geo(); k = n.noise(g['Position'], .5, 4)
        n.set(Base_Color=n.mix(n.math('MULTIPLY', k, .4), rgb(col), tuple(c * .55 for c in rgb(col)[:3]) + (1,)), Roughness=rough, Metallic=metal)
        f = 1 if always else NIGHT
        if glow and f:
            e = power * f
            if power < 1.2: e = n.math('MULTIPLY', n.math('ADD', .25, n.math('MULTIPLY', n.math('MAXIMUM', 0, n.dot(g['Normal'], (.5, -.86, 0))), .95)), e)
            n.set(Emission_Color=rgb(glow), Emission_Strength=e)
        cache[key] = n.m
    return cache[key]
def screen(a, b, power=3.):
    """A video wall: moving colours, frozen."""
    n = Nodes('screen'); u, v, _ = n.uv(); s = R.random() * 99
    k = n.noise(n.comb(u, v, s), .22, 1); k2 = n.noise(n.comb(v, u, s + 7), .5, 0)
    c = n.mix(n.math('MULTIPLY', n.math('SUBTRACT', k, .3), 2.4), rgb(a), rgb(b)); c = n.mix(n.math('GREATER_THAN', k2, .62), c, (1, 1, 1, 1))
    n.set(Base_Color=(.02, .02, .02, 1), Emission_Color=c, Emission_Strength=.5 * power * (.45 + .55 * NIGHT)); return n.m

# ---------- shapes ----------
def mesh(verts, faces, uvs, mat, smooth=False):
    m = bpy.data.meshes.new('m'); m.from_pydata(verts, [], faces); l = m.uv_layers.new()
    for p, q in zip(m.polygons, uvs):
        for i, k in zip(p.loop_indices, q): l.data[i].uv = k
        p.use_smooth = smooth
    for q in mat if isinstance(mat, list) else [mat]: m.materials.append(q)
    o = bpy.data.objects.new('o', m); S.collection.objects.link(o); return o
ROOF = lambda: plain('#6f6a66', .9)
def prism(pts, z0, z1, mat, taper=1., roof=None, z1b=None, parapet=.9, u0=0.):
    """Stand a footprint up. taper narrows the top; z1b tilts it (height at the right end)."""
    n = len(pts); cx = sum(p[0] for p in pts) / n; cy = sum(p[1] for p in pts) / n; xa = min(p[0] for p in pts); xb = max(p[0] for p in pts)
    if sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n)) < 0: pts = pts[::-1]
    h = lambda p: z1 if z1b is None else z1 + (z1b - z1) * (p[0] - xa) / max(.001, xb - xa)
    V = [(x, y, z0) for x, y in pts] + [(cx + (x - cx) * taper, cy + (y - cy) * taper, h((x, y))) for x, y in pts]; F, U, run = [], [], u0
    for i in range(n):
        j = (i + 1) % n; d = math.dist(pts[i], pts[j]); F.append((i, j, n + j, n + i))
        U.append([(run, .02), (run + d, .02), (run + d, h(pts[j]) - z0), (run, h(pts[i]) - z0)]); run += d
    o = mesh(V, F, U, mat); top = [(x, y, z) for x, y, z in V[n:]]
    if taper > .02: mesh(top, [tuple(range(n))], [[(0, -1)] * n], roof or ROOF())
    return o
def turned(cx, cy, w, d, deg):
    """A box turned to show two sides, sized so that it still covers w from the front."""
    a = math.radians(deg); c, s = math.cos(a), math.sin(a); d = min(d, w * .55 / max(.05, abs(s))) if s else d; L = (w - d * abs(s)) / c
    return [(cx + x * c - y * s, cy + x * s + y * c) for x, y in ((-L / 2, -d / 2), (L / 2, -d / 2), (L / 2, d / 2), (-L / 2, d / 2))]
def box(x0, x1, z0, z1, mat, y=0, d=16, deg=0, **k): return prism(turned((x0 + x1) / 2, y + d / 2, x1 - x0, d, deg), z0, z1, mat, **k)
def bow(x0, x1, z1, mat, y=0, d=12, sag=10, seg=22, z0=0, roofline=None, lean=0, rim=None):
    """A curved slab. sag > 0: hollow towards us, like most of the big hotels; < 0: bulging. roofline(t) gives the height along it."""
    front = [(x0 + (x1 - x0) * i / seg, y + sag * (1 - (2 * i / seg - 1) ** 2) + lean * i / seg) for i in range(seg + 1)]
    back = [(p[0], p[1] + d) for p in front]; zt = [roofline(i / seg) if roofline else z1 for i in range(seg + 1)]; V, F, U, m = [], [], [], seg + 1
    V = [(x, yy, z0) for x, yy in front] + [(x, yy, z) for (x, yy), z in zip(front, zt)] + [(x, yy, z0) for x, yy in back] + [(x, yy, z) for (x, yy), z in zip(back, zt)]
    if rim: rods([[(x, yy - .3, z) for (x, yy), z in zip(front, zt)]], (.6 if NIGHT else .45), plain('#8c857c', glow=rim, power=2.6))
    run = 0
    for i in range(seg):
        l = math.dist(front[i], front[i + 1]); F.append((i, i + 1, m + i + 1, m + i)); U.append([(run, .02), (run + l, .02), (run + l, zt[i + 1] - z0), (run, zt[i] - z0)]); run += l
    F += [(0, m, 3 * m, 2 * m), (seg, 2 * m + seg, 3 * m + seg, m + seg)]; U += [[(0, .02), (0, zt[0]), (d, zt[0]), (d, .02)], [(0, .02), (d, .02), (d, zt[-1]), (0, zt[-1])]]
    o = mesh(V, F, U, mat, False)
    for p in list(o.data.polygons)[:seg]: p.use_smooth = True
    mesh(V[m:2 * m] + V[3 * m:], [(i, i + 1, m + i + 1, m + i) for i in range(seg)], [[(0, -1)] * 4] * seg, ROOF()); return o
def turn(cx, cy, prof, mat, n=32, smooth=True, k=1.):
    """Spin a profile [(radius, z)...] round an upright axis."""
    V = [(cx + r * math.cos(2 * math.pi * i / n), cy + k * r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]; F, U = [], []
    for j in range(len(prof) - 1):
        for i in range(n):
            q = (i + 1) % n; F.append((j * n + i, j * n + q, (j + 1) * n + q, (j + 1) * n + i)); c = 2 * math.pi * max(prof[j][0], .5) / n
            U.append([(i * c, prof[j][1]), (i * c + c, prof[j][1]), (i * c + c, prof[j + 1][1]), (i * c, prof[j + 1][1])])
    return mesh(V, F, U, mat, smooth)
def rods(lines, r, mat, cyclic=False):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 1; c.use_fill_caps = True
    for l in lines:
        s = c.splines.new('POLY'); s.points.add(len(l) - 1); s.use_cyclic_u = cyclic
        for p, q in zip(s.points, l): p.co = (*q, 1)
    o = bpy.data.objects.new('c', c); o.data.materials.append(mat); S.collection.objects.link(o); return o
exec(open(__file__.rsplit('/', 1)[0] + '/city.py').read())
exec(open(__file__.rsplit('/', 1)[0] + '/light.py').read())
