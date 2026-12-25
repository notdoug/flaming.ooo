# The street under the map: a casino front (or a film's own street) by day and by night, dressed for each holiday.
# Blender -b -P street.py -- <out folder> <theme,theme|all> [day,night] [width] [height] [samples]   -> <theme>-<phase>.png
import bpy, sys, math, random
import numpy as np
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]
OUT, WANT = A[0], A[1]; PHASES = A[2].split(',') if len(A) > 2 else ['day', 'night']
RW = int(A[3]) if len(A) > 3 else 2940; RH = int(A[4]) if len(A) > 4 else 528; SPP = int(A[5]) if len(A) > 5 else 96
def rgb(h):
    h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v) + (1,)

MATS = {}
TH = None
def mat(col, rough=.7, metal=0., glow=None, power=1.):
    k = (col, rough, metal, glow, power)
    if k not in MATS:
        m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = rgb(col); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
        if glow:
            b.inputs['Emission Color'].default_value = rgb(glow); b.inputs['Emission Strength'].default_value = power
        MATS[k] = m
    return MATS[k]

def wet(name, col_a, col_b, rough_wet, rough_dry, scale, bump=.0):
    """Paving or asphalt with puddles: noise picks where it is mirror-smooth."""
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']
    g = t.nodes.new('ShaderNodeNewGeometry'); n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 4
    t.links.new(g.outputs['Position'], n.inputs['Vector'])
    ramp = t.nodes.new('ShaderNodeMapRange'); ramp.inputs[1].default_value = .42; ramp.inputs[2].default_value = .62; ramp.inputs[3].default_value = rough_wet; ramp.inputs[4].default_value = rough_dry
    t.links.new(n.outputs[0], ramp.inputs[0]); t.links.new(ramp.outputs[0], b.inputs['Roughness'])
    fine = t.nodes.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = 9; fine.inputs['Detail'].default_value = 3; t.links.new(g.outputs['Position'], fine.inputs['Vector'])
    mix = t.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs[6].default_value = rgb(col_a); mix.inputs[7].default_value = rgb(col_b)
    t.links.new(fine.outputs[0], mix.inputs[0]); t.links.new(mix.outputs[2], b.inputs['Base Color'])
    if bump:
        bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
        t.links.new(fine.outputs[0], bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal'])
    b.inputs['IOR'].default_value = 1.45
    return m

def link(o):
    S.collection.objects.link(o); return o

def mesh(verts, faces, m, smooth=False):
    me = bpy.data.meshes.new('m'); me.from_pydata(verts, [], faces); me.materials.append(m)
    for p in me.polygons:
        p.use_smooth = smooth
    return link(bpy.data.objects.new('o', me))

def box(x, y, z, w, d, h, m, bevel=0.):
    """x, y: centre; z: bottom."""
    v = [(x + i * w / 2, y + j * d / 2, z + k * h) for k in (0, 1) for j in (-1, 1) for i in (-1, 1)]
    o = mesh(v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (1, 3, 7, 5), (3, 2, 6, 7), (2, 0, 4, 6)], m)
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 3
    return o

def tube(lines, r, m, cyclic=False):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 2; c.use_fill_caps = True
    for l in lines:
        s = c.splines.new('POLY'); s.points.add(len(l) - 1); s.use_cyclic_u = cyclic
        for p, q in zip(s.points, l):
            p.co = (*q, 1)
    o = bpy.data.objects.new('c', c); o.data.materials.append(m); return link(o)

BALL = None
def bulb(x, y, z, r, m):
    global BALL
    if BALL is None:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1); o = bpy.context.object; BALL = o.data.copy(); bpy.data.objects.remove(o)
    me = BALL.copy(); me.materials.clear(); me.materials.append(m)
    o = bpy.data.objects.new('b', me); o.location = (x, y, z); o.scale = (r, r, r); return link(o)

FONT = None
def text(s, x, y, z, size, m, fit=None):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .03; c.bevel_depth = .006
    if FONT:
        c.font = FONT
    o = bpy.data.objects.new('t', c); o.location = (x, y, z); o.rotation_euler = (math.pi / 2, 0, 0); o.data.materials.append(m); link(o)
    if fit:
        bpy.context.view_layer.update()
        if o.dimensions.x > fit:
            k = fit / o.dimensions.x; o.scale = (k, k, k)
    return o

def neon(col, power=5.):
    return mat('#101014', .4, 0, col, power)


def lit(col, night, day=0.):
    """Something that glows after dark and is only paint by day."""
    return mat(col if not NIGHT else '#141018', .35, 0, col, night if NIGHT else day)
def flat(y0, y1, z, m):
    mesh([(-200, y0, z), (200, y0, z), (200, y1, z), (-200, y1, z)], [(0, 1, 2, 3)], m)
def limb(pts, radii, m):
    c = bpy.data.curves.new('l', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 3; c.use_fill_caps = True
    s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, q, r in zip(s.points, pts, radii):
        p.co = (*q, 1); p.radius = r
    o = bpy.data.objects.new('l', c); o.data.materials.append(m); return link(o)


# ---------- what each day looks like ----------
# wall, trim: (by night, by day). neon: three tube colours. sky: (low, high) by night and by day. props: functions below.
BASE = dict(build='casino', name='FLAMINGO', sub='LAS VEGAS  \u2022  CASINO  \u2022  HOTEL', neon=('#ff2d7a', '#ffb02e', '#35e0ff'),
            wall=('#3a1c48', '#f6a9b8'), trim=('#5a2a62', '#10908c'), name_col=('#ff2d7a', '#e0145f'),
            night=('#8a2a70', '#140a34'), day=('#ffd9c2', '#1668d8'), ground=None, palms=True, props=(), hats=None, cloth=None)
def T_(**k):
    return dict(BASE, **k)
THEMES = {
    'everyday': T_(),
    'christmas': T_(sub='MERRY CHRISTMAS', neon=('#ff2a3a', '#34e07a', '#ffffff'), wall=('#123a30', '#f4ece0'), trim=('#7a1420', '#b01828'),
                    night=('#1a3a6a', '#050c24'), day=('#e4f0fa', '#4a8ac8'), ground='snow', props=('trees', 'snowmen', 'gifts', 'wreaths'), hats='santa', cloth=['#c81e2a', '#1a7a48', '#f4f4f4']),
    'newyear': T_(sub='HAPPY NEW YEAR', neon=('#ffd54a', '#ffffff', '#66ffff'), wall=('#14122a', '#e8dcc0'), trim=('#8a6a1a', '#b08a28'),
                  night=('#4a1f7a', '#05030f'), props=('fireworks', 'balloons', 'confetti'), hats='party', cloth=['#101014', '#e8c050', '#8a2be2']),
    'lunar': T_(sub='HAPPY LUNAR NEW YEAR', neon=('#ff2a2a', '#ffd54a', '#ff6a2a'), wall=('#4a0a12', '#e8d0a8'), trim=('#7a0a10', '#c01820'),
                night=('#8f2a1f', '#1a0208'), props=('lanterns', 'fireworks', 'crackers'), cloth=['#c81420', '#e8b02a', '#202028']),
    'mardigras': T_(sub='LAISSEZ LES BONS TEMPS ROULER', neon=('#a02be2', '#20b35a', '#ffc400'), wall=('#24104a', '#e4d0f4'), trim=('#0c5a30', '#1a8a50'),
                    night=('#3a0f66', '#0a0420'), props=('beads', 'balloons', 'masks', 'confetti'), cloth=['#8a2be2', '#1aa35a', '#ffc400']),
    'valentine': T_(sub='BE MINE', neon=('#ff2e83', '#ff9fc4', '#ffffff'), wall=('#4a0a30', '#ffd0dc'), trim=('#8a0c40', '#e0245a'),
                    night=('#a02a60', '#1a0414'), day=('#ffd8e4', '#7a8ae0'), props=('hearts', 'balloons', 'roses'), cloth=['#d81e3a', '#ff9fc4', '#f4f4f4']),
    'stpatrick': T_(sub='LUCKY NOTHING', neon=('#34e07a', '#ffd54a', '#aaff88'), wall=('#0a3020', '#e8f0d0'), trim=('#0c4a2a', '#128a40'),
                    night=('#1a6a4a', '#041410'), props=('rainbow', 'gold', 'clovers'), hats='tophat', cloth=['#128a40', '#0c5a30', '#e8b02a']),
    'easter': T_(sub='HAPPY EASTER', neon=('#ff8ac0', '#fff2a8', '#9fe8ff'), wall=('#3a2a6a', '#fff0c8'), trim=('#5a3a8a', '#9a70d0'),
                 night=('#7a5ab0', '#141a48'), day=('#ffe0ee', '#6aa8f0'), props=('eggs', 'bunnies', 'flowers', 'balloons'), cloth=['#c9a8f5', '#a8e0b0', '#fff2a8', '#ffb3d1']),
    'aprilfools': T_(sub='FREE MONEY (NOT)', neon=('#3fa0ff', '#ff5ac0', '#ffd54a'), wall=('#1a2a6a', '#bfe0ff'), trim=('#8a2a6a', '#e0509a'),
                     props=('balloons', 'jokes'), hats='party', cloth=['#ff5ac0', '#3fa0ff', '#ffd54a', '#60d060']),
    'cinco': T_(sub='FELIZ CINCO DE MAYO', neon=('#1fd06a', '#ffffff', '#ff2a4a'), wall=('#4a1a3a', '#f4b060'), trim=('#0a5a30', '#108a50'),
                night=('#c0461f', '#1a0838'), props=('papel', 'cacti', 'pinatas'), hats='sombrero', cloth=['#108a50', '#d81e3a', '#f4f4f4', '#ff8a1f']),
    'memorial': T_(sub='WE REMEMBER', neon=('#e8e8f0', '#d81e3a', '#4a7fe0'), wall=('#101838', '#eee8dc'), trim=('#1a2a5a', '#24408a'), night=('#24406a', '#040a18'), props=('flags',)),
    'veterans': T_(sub='THANK YOU, VETERANS', neon=('#e8c86a', '#d81e3a', '#4a7fe0'), wall=('#101838', '#eee4d0'), trim=('#1a2a5a', '#24408a'), night=('#3a3a6a', '#060a18'), props=('flags',)),
    'flamingoday': T_(sub='PINK FLAMINGO DAY', neon=('#ff2e83', '#ff9fc4', '#ff5fa8'), wall=('#5a1048', '#ff8fbc'), trim=('#8a1466', '#d01878'),
                      night=('#e0398f', '#24041c'), props=('lawnbirds', 'balloons'), cloth=['#ff2e83', '#ff9fc4', '#f4f4f4']),
    'july4': T_(sub='HAPPY 4TH OF JULY', neon=('#ff3b4f', '#ffffff', '#4a8fff'), wall=('#0c1844', '#f4f0e8'), trim=('#8a1020', '#c01428'),
                night=('#2a3f8a', '#030818'), props=('fireworks', 'flags', 'bunting'), hats='uncle', cloth=['#c01428', '#f4f4f4', '#1f3a9a']),
    'laborday': T_(sub='OFF DUTY', neon=('#20c8e0', '#ffe2a8', '#ff6fa0'), wall=('#0a3a5a', '#fff0cc'), trim=('#0a6a8a', '#1098b8'),
                   night=('#e07a5a', '#0c2450'), ground='sand', props=('umbrellas', 'floats'), hats='sun', cloth=['#20c8e0', '#ff6fa0', '#ffd54a']),
    'halloween': T_(sub='TRICK OR NOTHING', neon=('#ff8a1f', '#a050ff', '#7dff4a'), name_col=('#ff8a1f', '#d85a08'), wall=('#1c0a2a', '#7a5a8a'), trim=('#3a1050', '#2a1a30'),
                    night=('#c0501a', '#08020f'), day=('#ffb060', '#4a3a7a'), palms=True, props=('pumpkins', 'ghosts', 'graves', 'moon', 'bats', 'webs'), hats='witch', cloth=['#1a1020', '#5a1a80', '#e06a10']),
    'thanksgiving': T_(sub='HAPPY THANKSGIVING', neon=('#ff8a1f', '#e8b02a', '#e0442a'), name_col=('#ff8a1f', '#b83a1f'), wall=('#3a180c', '#f0d4a0'), trim=('#5a1c0c', '#a0381c'),
                       night=('#c8602a', '#1c0a14'), day=('#ffe0a8', '#4a80c8'), ground='autumn', props=('pumpkins', 'hay', 'corn', 'leaves', 'turkeys'), hats='pilgrim', cloth=['#8a3a18', '#d8881f', '#4a3a20']),
    'hanukkah': T_(sub='HAPPY HANUKKAH', neon=('#4a8fff', '#ffffff', '#ffd54a'), name_col=('#6aa8ff', '#1f4fc0'), wall=('#0a1a4a', '#e8eefa'), trim=('#1a3a8a', '#2a5ae0'),
                   night=('#2a56a8', '#030a26'), props=('menorah', 'dreidels', 'gifts'), cloth=['#2a5ae0', '#f4f4f4', '#1a2a5a']),
    # films and their own streets
    'tower': T_(build='tower', name='SAVE THE CLOCK TOWER', sub='STOPPED AT 10:04', neon=('#5fdcff', '#ffffff', '#ff8a1f'), wall=('#22283c', '#d8d4cc'),
                trim=('#3a4258', '#6a7488'), night=('#24406a', '#050a18'), palms=False, props=('lamps', 'bolt', 'oaks')),
    'hover': T_(name='FLAMINGO 2085', sub='WHERE WE ARE GOING', neon=('#ff4fb0', '#5ff6ff', '#ffe14a'), wall=('#1a0c48', '#c8d8f4'), trim=('#5a1a80', '#8a2ab0'),
                night=('#e0508a', '#10042a'), day=('#ffc8e8', '#3a70e0'), props=('flyers', 'holo')),
    'lanes': T_(build='lanes', name='FLAMINGO LANES', sub='COCKTAILS  \u2022  OPEN ALL NIGHT', neon=('#ff8a3c', '#fff1d6', '#1fb5ad'), name_col=('#ff8a3c', '#d85a10'),
                wall=('#0c3a3a', '#f4e0c0'), trim=('#8a4a1a', '#108a84'), night=('#a04a3a', '#0c0a20'), props=('pins',)),
    'dream': T_(build='dream', name='DREAM SEQUENCE', sub='JUST DROPPED IN', neon=('#ffd54a', '#ffffff', '#ff3a2a'), name_col=('#ffd54a', '#c8201a'),
                wall=('#100c18', '#40304a'), trim=('#8a1018', '#c8201a'), night=('#2a1040', '#020108'), day=('#d890c0', '#2a2a70'), ground='checker', palms=False, props=('pins', 'stars')),
    'park': T_(build='town', name='PAPER MOUNTAIN', sub='SNOW DAY', neon=('#c2568a', '#2f8f8a', '#e0a030'), name_col=('#ffffff', '#1d1d1d'), wall=('#3a2a4a', '#f4c430'), trim=('#6a3a6a', '#c2568a'),
               night=('#4a5a9a', '#0c1030'), day=('#d8f0ff', '#6ab0f0'), ground='snow', palms=False, props=('pines', 'peaks', 'snowmen', 'bus'), hats='beanie'),
    'soda': T_(build='shop', name='FLAMINGO FOUNTAIN', sub='REGULAR OR DIET?', neon=('#ff7a1f', '#fff1d6', '#7fe0c8'), name_col=('#ff7a1f', '#d85a10'),
               wall=('#3a1a10', '#fff1d6'), trim=('#1a5a50', '#2aa890'), night=('#a0506a', '#140a20'), props=('sodas', 'balloons')),
    'waffle': T_(build='shop', name='ALL-NIGHT DINER', sub='ORDER UP', neon=('#ffd400', '#ffffff', '#ff2a2a'), name_col=('#ffd400', '#c81820'),
                 wall=('#2a0c0c', '#e8e4dc'), trim=('#8a1018', '#d8222f'), night=('#4a3a5a', '#0a0814'), props=('waffles', 'lamps')),
}

# ---------- one picture ----------
def scene(key, PHASE):
    global S, NIGHT, BALL, MATS, FONT, R, TH
    NIGHT = PHASE == 'night'; TH = THEMES[key]; R = random.Random(5); MATS = {}; BALL = None
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; FONT = None
    for f in ('/System/Library/Fonts/Supplemental/Arial Black.ttf', '/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf'):
        try:
            FONT = bpy.data.fonts.load(f); break
        except Exception:
            pass
    ground(); BUILD[TH['build']]()
    far()
    if TH['palms']:
        palms()
    for p in TH['props']:
        PROPS[p]()
    crowd()
    if NIGHT:                                                                 # a soft fill from the street, so the trimmings read
        area(-18, 32, 7, '#ffd8c0', 650, 14, 70); area(18, 32, 7, '#c8d8ff', 650, 14, 70)
        if TH['build'] != 'casino':
            area(0, 44, 9, '#ffd8a0', 700, 16, 60)
    finish(key, PHASE)

F = 56.
def pick(i):
    return TH[i][0 if NIGHT else 1]
def cream():
    return mat(pick('wall'), .55)
def trim():
    return mat(pick('trim'), .4)
def dark():
    return mat('#141020' if NIGHT else '#3a3040', .5)
def glass():
    return mat('#20304a' if NIGHT else '#2a7a98', .05, .75)
def gold():
    return mat('#e0ae48', .2, 1)
def bm(i=0):
    return lit('#ffe4a0' if i % 2 else '#ffc860', 11 if i % 2 else 9, 1.4)
def nz(i):
    return TH['neon'][i % 3]

def ground():
    g = TH['ground']
    if g == 'snow':
        walk = wet('walk', '#c8d4ec', '#eef4ff', .35 if NIGHT else .6, .8, .3, .5); road = wet('road', '#6a7490', '#b8c4dc', .15, .7, .12, .4); plaza = walk
    elif g == 'sand':
        walk = wet('walk', '#b89060' if not NIGHT else '#4a3a3a', '#e0bc88' if not NIGHT else '#6a5454', .7, .9, .5, .8); road = walk; plaza = walk
    elif g == 'checker':
        walk = mat('#16121c', .12, .2); road = mat('#0c0a12', .08, .3); plaza = walk
    elif NIGHT:
        walk = wet('walk', '#40343c', '#6c5c66', .08, .5, .28, .3); road = wet('road', '#0c0b10', '#1c1a22', .05, .4, .12, .4); plaza = wet('plaza', '#4a2a30', '#6a4048', .1, .4, .3)
    else:
        walk = wet('walk', '#c89a80', '#e4bca0', .3, .7, .28, .3); road = wet('road', '#2c2a34', '#45424c', .35, .7, .12, .4); plaza = wet('plaza', '#b8584a', '#d8806a', .2, .45, .3)
    flat(4, 34, .16, walk); flat(34.4, 43, 0, road); flat(43.4, 70, .16, plaza)
    flat(70, 600, 0, mat('#2a1c28' if NIGHT else ('#e8eefa' if g == 'snow' else '#d0a070'), .9))
    seam = mat('#5a4c4a' if g != 'snow' else '#a8b4cc', .8)
    if g == 'checker':
        a = mat('#e8e0f0', .1, .2)
        for i in range(-32, 32):
            for j in range(0, 26):
                if (i + j) % 2:
                    box(i * 2 + 1, 5 + j * 2, .161, 2, 2, .004, a)
    elif g not in ('sand', 'snow'):
        for i in range(-60, 61):
            box(i * 1.6, 19, .158, .03, 30, .006, seam)
        for j in range(12):
            box(0, 6 + j * 2.4, .158, 240, .035, .006, seam)
    if g != 'sand':
        kerb = mat('#c8bcb0' if g != 'snow' else '#e8eefa', .6)
        box(0, 34.2, 0, 300, .4, .2, kerb, .04); box(0, 43.2, 0, 300, .4, .2, kerb, .04)
        for i in range(-30, 31):
            box(i * 4.6, 38.7, .004, 2.3, .14, .004, mat('#f4e8c0', .6))

def star(x, y, z, r, m, n=5):
    pts = [(x + math.sin(i * math.pi / n) * (r if i % 2 == 0 else r * .42), y, z + math.cos(i * math.pi / n) * (r if i % 2 == 0 else r * .42)) for i in range(2 * n)]
    mesh(pts, [tuple(range(2 * n))], m)

def neon_bird(x, y, z, k, flip):
    """A flamingo bent out of neon tube."""
    pink = lit('#ff3d9a', 9, 1.1); f = -1 if flip else 1
    P = lambda pts: [(x + f * a * k, y, z + b * k) for a, b in pts]
    curve = [(.1, 2.0), (.55, 2.05), (.85, 2.45), (.7, 2.95), (.75, 3.4), (1.15, 3.5), (1.4, 3.25)]
    tube([P(curve)], .1 * k, pink)
    tube([P([(-1.3, 1.6), (-.7, 2.15), (.1, 2.25), (.6, 1.95), (.4, 1.45), (-.35, 1.3), (-1.3, 1.6)])], .1 * k, pink)
    tube([P([(-.7, 1.8), (-.1, 1.6), (.35, 1.75)])], .06 * k, pink)
    tube([P([(0, 1.3), (.05, .65), (.02, 0), (.35, 0)]), P([(-.25, 1.3), (-.75, .85), (-.3, .55)])], .06 * k, pink)
    tube([P([(1.4, 3.25), (1.6, 3.0), (1.5, 2.85)])], .09 * k, lit('#ffd54a', 8, .8))

def nameboard(y, z, w, big, birds=True):
    h = 2.75
    box(0, y + .3, z, w, .4, h, mat('#1a0c24' if NIGHT else '#fff6e6', .35), .18)
    tube([[(-w / 2 + .2, y + .05, z + .2), (w / 2 - .2, y + .05, z + .2), (w / 2 - .2, y + .05, z + h - .2), (-w / 2 + .2, y + .05, z + h - .2)]], .075, lit(nz(2), 7, .9), True)
    for k in range(int((w - .6) / .4) + 1):
        bulb(-w / 2 + .3 + k * .4, y, z + h + .16, .085, bm(k))
    nc = TH['name_col']
    text(TH['name'], 0, y, z + 1.72, big, lit(nc[0], 4.5) if NIGHT else mat(nc[1], .2, .35), fit=w - 1.6)
    text(TH['sub'], 0, y, z + .6, .78, lit('#ffd54a' if key_film() else nz(1), 5) if NIGHT else mat('#14606e', .25, .2), fit=w - 2)
    if birds:
        neon_bird(-w / 2 - 1.9, y, z - .2, 1.0, False); neon_bird(w / 2 + 1.9, y, z - .2, 1.0, True)
def key_film():
    return TH['build'] != 'casino'

def doors(half, y, cols):
    n = int(half * 2)
    for k in range(n):
        px = -half + k + .5
        box(px, y + .45, .16, .92, .08, 3.9, lit(R.choice(cols), .9) if NIGHT else glass())
        box(px - .5, y + .36, .16, .07, .1, 4.0, gold())
    box(0, y + .36, 2.95, half * 2, .1, .08, gold())
    for dx in (-6, 0, 6):
        for a in range(0, 360, 45):
            cx, cy = dx + math.cos(math.radians(a)) * 1.25, y - .3 + math.sin(math.radians(a)) * .75
            tube([[(cx, cy, .16), (cx, cy, 2.75)]], .035, gold())
        box(dx, y - .3, 2.75, 2.8, 1.7, .22, gold(), .25)

def windows(x, y, z, cols, rows, dx=1.0, dz=2.6):
    for k in range(cols):
        for row in range(rows):
            on = R.random() < .6
            px = x + k * dx
            box(px, y, z + row * dz, .62, .1, 1.6, lit('#ffc878', 1.3) if NIGHT and on else glass(), .03)
            box(px, y - .04, z + row * dz - .14, .8, .12, .1, gold())

def casino():
    box(0, F + 5, 0, 44, 9, 12.5, cream()); box(0, F + .3, 12.5, 45, 1, .7, gold(), .05)
    for side in (-1, 1):
        box(side * 26.5, F + 7, 0, 9, 9, 8.5, cream()); box(side * 26.5, F + 2.4, 8.5, 9.6, .6, .5, gold(), .05)
        windows(side * 15.2 if side > 0 else -21.2, F + .42, 1.2, 7, 4)
        for x in (14.4, 22.0):
            box(side * x, F + .2, 0, .55, .6, 12.5, trim(), .06); tube([[(side * x, F - .14, .4), (side * x, F - .14, 12.2)]], .065, lit(nz(0), 7, .7))
    doors(11, F, ['#c87a30', '#e0a050', '#b86030'])
    box(0, F - 3.6, 4.35, 27, 7.6, .85, trim(), .1)
    box(0, F - 7.42, 4.45, 27.2, .12, .16, gold()); box(0, F - 7.42, 4.98, 27.2, .12, .16, gold())
    for k in range(73):
        bulb(-13.3 + k * .37, F - 7.5, 4.74, .09, bm(k))
    for i in range(30):
        for j in range(7):
            bulb(-13 + i * .9, F - 6.8 + j, 4.33, .07, bm(1))
    for k in range(34):                                                       # a striped valance under the canopy edge
        x = -13.2 + k * .8
        mesh([(x, F - 7.45, 4.36), (x + .8, F - 7.45, 4.36), (x + .4, F - 7.45, 3.92)], [(0, 1, 2)], mat('#ffffff' if k % 2 else pick('name_col'), .5))
    for x in (-13, -7.6, 7.6, 13):
        tube([[(x, F - 7, .16), (x, F - 7, 4.35)]], .17, gold()); box(x, F - 7, .16, .6, .6, .35, dark(), .05); box(x, F - 7, 4.0, .55, .55, .35, gold(), .08)
    hub = Vector((0, F - .1, 5.4))                                            # a fan of pink plumes over the name
    for i in range(17):
        a = math.radians(8 + i * 10.25)
        tube([[tuple(hub + Vector((math.cos(a) * 4.2, 0, math.sin(a) * 3.0))), tuple(hub + Vector((math.cos(a) * 9.6, 0, math.sin(a) * 6.3)))]], .1, lit(nz(i), 6, .5))
    tube([[tuple(hub + Vector((math.cos(a) * 9.9, 0, math.sin(a) * 6.5))) for a in [math.radians(k * 3) for k in range(1, 60)]]], .11, lit(nz(1), 8, .6))
    nameboard(F - 6.5, 5.3, 18.6, 2.05)

def tower():
    stone = mat(pick('wall'), .75); shade = trim()
    box(0, F + 6, 0, 26, 9, 6.6, stone)
    for i in range(5):
        box(0, F - 1 + i * .5, .16 + i * .22, 22 - i, 3 - i * .5, .22, stone, .03)
    for k in range(8):
        x = -10.5 + k * 3
        tube([[(x, F - .2, 1.2), (x, F - .2, 5.6)]], .42, stone); box(x, F - .2, 5.6, 1.1, 1, .35, stone, .05)
    box(0, F - .1, 5.95, 24, 1.4, .8, stone, .08)
    mesh([(-12, F - .8, 6.75), (12, F - .8, 6.75), (0, F - .8, 9.6)], [(0, 1, 2)], shade)
    box(0, F + 1, 6.6, 7, 3, 7, stone, .1)
    hub = (0, F - .7, 8.4)
    limb([(0, F - .55, 8.4), (0, F - .75, 8.4)], [1.55, 1.55], gold()); limb([(0, F - .7, 8.4), (0, F - .82, 8.4)], [1.35, 1.35], lit('#fff3cf', 2.2) if NIGHT else mat('#fff6e0', .4))
    for i in range(12):
        a = i * math.pi / 6
        tube([[(math.sin(a) * 1.05, F - .86, 8.4 + math.cos(a) * 1.05), (math.sin(a) * 1.25, F - .86, 8.4 + math.cos(a) * 1.25)]], .04, dark())
    for ang, ln in ((302, .7), (24, 1.0)):                                    # stopped at 10:04
        a = math.radians(ang); tube([[hub, (math.sin(a) * ln, F - .9, 8.4 + math.cos(a) * ln)]], .07, dark())
    for side in (-1, 1):
        windows(side * 15 if side > 0 else -21, F + 1.4, 1.0, 7, 2)
        box(side * 18, F + 6, 0, 9, 9, 6.2, mat('#4a2a30' if NIGHT else '#b8604a', .8)); box(side * 18, F + 1.4, 6.2, 9.4, .5, .4, stone, .04)
    for k in range(9):
        box(-12 + k * 3, F - .7, .2, .9, .1, 2.4, lit('#ffc861', 1.0) if NIGHT else glass())
    nameboard(F - 6.5, 3.6, 15, 1.35, False)
    for x in (-6.5, 6.5):
        tube([[(x, F - 6.2, .16), (x, F - 6.2, 3.7)]], .14, shade)

def lanes():
    box(0, F + 5, 0, 46, 9, 6.4, cream())
    for i in range(-8, 9):                                                    # a zigzag roof
        mesh([(i * 2.7 - 1.35, F - .3, 6.4), (i * 2.7 + 1.35, F - .3, 6.4), (i * 2.7 + 1.35, F - .3, 8.0)], [(0, 1, 2)], trim())
        tube([[(i * 2.7 - 1.35, F - .36, 6.4), (i * 2.7 + 1.35, F - .36, 8.0), (i * 2.7 + 1.35, F - .36, 6.4)]], .06, lit(nz(i), 6, .5))
    doors(18, F, ['#c87a30', '#e0a050', '#208a84'])
    box(0, F - 2.4, 4.35, 36, 4.8, .5, trim(), .1)
    for k in range(92):
        bulb(-17.8 + k * .39, F - 4.85, 4.6, .085, bm(k))
    nameboard(F - 5.2, 5.1, 19, 2.0, False)
    for side in (-1, 1):
        pin(side * 12.4, F - 5, 4.9, 1.75)
        limb([(side * 15.4, F - 5.2, 6.0), (side * 15.4, F - 5.0, 6.0)], [1.15, 1.15], mat('#e2572b', .15, .3))
        for dx, dz in ((-.25, .4), (.25, .42), (0, -.02)):
            bulb(side * 15.4 + dx, F - 5.25, 6.0 + dz, .14, dark())

def pin(x, y, z, k):
    white = mat('#fffaf0', .12)
    limb([(x, y, z + h * k) for h in (0, .15, .55, 1.05, 1.4, 1.7, 2.0, 2.15)], [r * k for r in (.28, .42, .55, .34, .2, .28, .24, .05)], white)
    for h in (1.38, 1.55):
        limb([(x, y, z + h * k), (x, y, z + (h + .08) * k)], [.24 * k, .25 * k], mat('#d81e28', .2))

def shop():
    box(0, F + 5, 0, 40, 9, 6.0, cream()); box(0, F + .2, 6.0, 41, 1.2, .5, gold(), .06)
    doors(17, F, ['#f0c060', '#e8b060', '#f8d890'])
    for k in range(40):                                                       # a striped awning
        x = -20 + k
        mesh([(x, F - .1, 4.9), (x + 1, F - .1, 4.9), (x + 1, F - 3, 3.9), (x, F - 3, 3.9)], [(0, 1, 2, 3)], mat(pick('trim') if k % 2 else '#fff6e6', .6))
        limb([(x + .5, F - 3, 3.86), (x + .5, F - 3.04, 3.86)], [.48, .48], mat(pick('trim') if k % 2 else '#fff6e6', .6))
    for side in (-1, 1):
        for y_ in (1.0, 2.2, 3.4, 4.6):
            tube([[(side * 18.4, F - .2, y_), (side * 21, F - .2, y_)]], .09, lit(nz(int(y_)), 6, .5))
    nameboard(F - 3.6, 5.2, 19, 1.85, False)

def town():
    cols = ['#e0a030', '#c2568a', '#2f8f8a', '#6a3fa0', '#d8552a', '#4a8a40', '#e0a030']
    for i, x in enumerate((-30, -20.5, -11.5, 11.5, 20.5, 30)):
        w, h = 7.4, 4.6 + (i % 3) * .5
        box(x, F + 2, 0, w, 3, h, mat(cols[i], .9))
        roof = mat(cols[i + 1], .9)
        mesh([(x - w / 2 - .5, F + .4, h), (x + w / 2 + .5, F + .4, h), (x, F + .4, h + 2.8)], [(0, 1, 2)], roof)
        mesh([(x - 1.5, F + .36, h + 1.96), (x + 1.5, F + .36, h + 1.96), (x, F + .36, h + 2.82)], [(0, 1, 2)], mat('#ffffff', .9))
        box(x, F + .45, .16, 1.3, .1, 2.3, mat('#4a2a18', .9))
        for dx in (-2.3, 2.3):
            box(x + dx, F + .45, 1.3, 1.5, .1, 1.3, lit('#ffd87a', 1.6) if NIGHT else glass()); box(x + dx, F + .4, 1.92, 1.6, .06, .1, dark()); box(x + dx, F + .4, 1.3, .1, .06, 1.3, dark())
    box(0, F + 2, 0, 9, 3, 3.6, mat('#8a3a26', .9))
    box(0, F + .45, .16, 2, .1, 2.4, lit('#ffc861', 1.2) if NIGHT else glass())
    nameboard(F - 1, 4.2, 14, 1.6, False)

def dream():
    for i in range(26):                                                       # a theatre of red drapes
        x = -38 + i * 3.05
        limb([(x, F + 6 + (i % 2), 0), (x, F + 6 + (i % 2), 13)], [1.7, 1.7], mat('#6a0a14' if NIGHT else '#b01a24', .65))
    for k in range(9):
        a = math.radians(30 + k * 15)
        tube([[(math.cos(a) * 3, F, 6 + math.sin(a) * 2), (math.cos(a) * 17, F, 6 + math.sin(a) * 8)]], .09, lit(nz(k), 6, .7))
    for i in range(12):                                                       # a stair up to nowhere
        box(0, F - 4 + i * .55, .16 + i * .24, 16 - i * .9, .55, .24, mat('#f0e8f4' if i % 2 else '#18121e', .25))
    nameboard(F - 6.5, 4.6, 17, 1.75, False)
    for x in (-21, -16, -11.5, 11.5, 16, 21):
        pin(x, F - 7, .16, 2.1 + (abs(x) > 14) * .5 - (abs(x) > 18) * .9)

BUILD = dict(casino=casino, tower=tower, lanes=lanes, shop=shop, town=town, dream=dream)

def far():
    if TH['build'] != 'town':
        for x, w, h in ((-78, 16, 26), (-57, 11, 19), (-44, 9, 14), (46, 8, 16), (56, 13, 23), (74, 17, 30)):
            box(x, 150, 0, w, 10, h, mat('#1c1a38' if NIGHT else R.choice(['#c8a8c0', '#e0c0a8', '#a8b8d0']), .6))
            for i in range(int(w / 1.6)):
                for j in range(int(h / 1.9)):
                    if R.random() < (.4 if NIGHT else .9):
                        box(x - w / 2 + 1 + i * 1.6, 144.9, 1.5 + j * 1.9, .8, .1, 1.0, lit('#ffc878', 1.6) if NIGHT else glass())
    snow = TH['ground'] == 'snow'
    for row, (y, lift, col) in enumerate(((380, 12, ('#1c0e34', '#a878a8')), (320, 0, ('#241238', '#8a5a78')))):
        pts = [(-420 + i * 14, y, 12 + lift + 15 * abs(math.sin(i * .47 + row * 2)) + R.uniform(-3, 6)) for i in range(61)]
        mesh([(p[0], p[1], -2) for p in pts] + pts, [(i, i + 1, 61 + i + 1, 61 + i) for i in range(60)], mat(col[0 if NIGHT else 1], 1))
        if snow:
            for p in pts[1:-1]:
                mesh([(p[0], p[1] - 1, p[2]), (p[0] - 7, p[1] - 1, p[2] - 6), (p[0] + 7, p[1] - 1, p[2] - 6)], [(0, 1, 2)], mat('#c8d4f4' if NIGHT else '#ffffff', .8))

def palms():
    greens = [mat('#2f7a3c', .5, 0, '#1f6a3a', .12) if NIGHT else mat('#2e9a2c', .45), mat('#4a9a48', .5, 0, '#2c8a4a', .16) if NIGHT else mat('#68c02c', .45), mat('#24603a', .55) if NIGHT else mat('#1c7a36', .5)]
    def palm(x, y, height, lean):
        seg = 24; pts = [(x + lean * (k / seg) ** 2, y, .16 + height * k / seg) for k in range(seg + 1)]
        for k in range(seg):
            r = .27 - .1 * k / seg
            limb([pts[k], pts[k + 1]], [r * 1.12, r * .9], mat('#a87c50' if k % 2 else '#8a6038', .85))
            if TH['ground'] == 'snow' and k < seg - 2:
                tube([[(x + lean * (k / seg) ** 2 + math.cos(k * 1.9) * (r + .04), y + math.sin(k * 1.9) * (r + .04), pts[k][2]), (x + lean * ((k + 1) / seg) ** 2 + math.cos((k + 1) * 1.9) * (r + .02), y + math.sin((k + 1) * 1.9) * (r + .02), pts[k + 1][2])]], .03, lit(nz(k), 9, 1.2))
        top = Vector(pts[-1])
        for f in range(17):
            az = f * 2 * math.pi / 17 + R.uniform(-.2, .2); ln = R.uniform(2.3, 3.3); rise = R.uniform(.3, 1.5)
            d = Vector((math.cos(az), math.sin(az) * .7, 0)); side = Vector((-d.y, d.x, 0)).normalized(); g = greens[f % 3]
            spine = [top + d * ln * t + Vector((0, 0, rise * math.sin(t * math.pi * .75) - 1.6 * t * t)) for t in [k / 22 for k in range(23)]]
            tube([[tuple(p) for p in spine]], .025, g)
            for k in range(1, 22):
                p, q = spine[k], spine[k + 1]; L = .7 * math.sin(math.pi * (k + 1) / 25) + .15
                for s in (-1, 1):
                    tip = p + side * s * L * .75 + (q - p) * 2.4 + Vector((0, 0, -L * .55))
                    mesh([tuple(p), tuple(q), tuple(tip)], [(0, 1, 2)], g)
        for a in range(4):
            bulb(x + lean + math.cos(a * 1.6) * .2, y - .15, .16 + height - .25 + math.sin(a) * .1, .17, mat('#7a5224', .6))
        if NIGHT:
            up = bpy.data.lights.new('u', 'SPOT'); up.energy = 1300; up.color = rgb('#ffcf90')[:3]; up.spot_size = .6; up.spot_blend = .6
            o = bpy.data.objects.new('u', up); o.location = (x, y - 1.4, .3); o.rotation_euler = (math.radians(170), 0, 0); link(o)
    for x, y, h in ((-35, 47, 7.4), (-28.5, 52, 6.2), (-19, 45.5, 7.0), (-16, 53, 5.6), (17, 53, 5.8), (20.5, 45.5, 6.8), (29, 51, 6.4), (36, 46, 7.6), (-43, 55, 6.5), (44, 55, 6.8)):
        palm(x, y, h, R.uniform(-.7, .7))
    for x in [v for v in range(-40, 41, 3) if abs(v) > 14]:                    # hedges with flowers
        box(x, 44.2, .16, 2.3, .7, .55, mat('#e8f0fa' if TH['ground'] == 'snow' else '#2a6a30', .9), .3)
        if not NIGHT and TH['ground'] != 'snow':
            for _ in range(26):
                bulb(x + R.uniform(-1.1, 1.1), 43.85, R.uniform(.45, .76), .07, mat(R.choice(['#ff3d8a', '#ffd21f', '#ff6a2a', '#ffffff']), .6))

# ---------- the trimmings ----------
def ball(x, y, z, r, col, rough=.2, metal=0.):
    bulb(x, y, z, r, mat(col, rough, metal))
def glow(x, y, z, r, col, night=8, day=1.2):
    bulb(x, y, z, r, lit(col, night, day))
def cone(x, y, z, r, h, m):
    n = 16; pts = [(x + math.cos(i * 2 * math.pi / n) * r, y + math.sin(i * 2 * math.pi / n) * r, z + (.12 if i % 2 else -.05)) for i in range(n)]
    mesh(pts + [(x, y, z + h)], [(i, (i + 1) % n, n) for i in range(n)], m)

def p_trees():
    for x, y, k in ((-22, 44.5, 1.15), (22, 44.5, 1.15), (-31, 46, .85), (31, 46, .85), (-15.2, 47, .7), (15.2, 47, .7)):
        limb([(x, y, .16), (x, y, 1)], [.3 * k, .25 * k], mat('#5a3a20', .9))
        for i in range(5):
            cone(x, y, .7 + i * 1.05 * k, (2.3 - i * .38) * k, 1.9 * k, mat(['#0c5a2a', '#106a34', '#147a3e'][i % 3], .7))
            r = (2.2 - i * .38) * k
            for a in range(9):
                an = a * .7 + i
                glow(x + math.cos(an) * r * .95, y - abs(math.sin(an)) * r, .85 + i * 1.05 * k + (a % 3) * .12, .11 * k, ['#ff3b4f', '#ffd54a', '#6ff0ff', '#ff4fa0'][a % 4])
        star(x, y - .3, .7 + 5.9 * k, .55 * k, lit('#ffd54a', 12, 2))
def p_snowmen():
    for x, y, k in ((-26, 43.6, 1.1), (26.5, 43.6, 1.0), (-11, 44, .75), (11.5, 44, .8)):
        snow = mat('#f8fbff', .5)
        for h, r in ((.8, .8), (1.85, .56), (2.65, .4)):
            bulb(x, y, h * k, r * k, snow)
        for dx in (-.14, .14):
            ball(x + dx * k, y - .37 * k, 2.73 * k, .05 * k, '#101010')
        limb([(x, y - .38 * k, 2.63 * k), (x + .05, y - .8 * k, 2.6 * k)], [.08 * k, .01], mat('#f28a24', .6))
        limb([(x, y, 2.22 * k), (x, y, 2.34 * k)], [.5 * k, .46 * k], mat('#c5122a', .8))
        limb([(x, y, 2.98 * k), (x, y, 3.04 * k)], [.5 * k, .5 * k], mat('#141014', .6)); limb([(x, y, 3.0 * k), (x, y, 3.5 * k)], [.3 * k, .3 * k], mat('#141014', .6))
        for s in (-1, 1):
            tube([[(x + s * .5 * k, y, 1.95 * k), (x + s * 1.2 * k, y, 2.4 * k)]], .04, mat('#5a3a20', .9))
def p_gifts():
    for x in (-24.5, -23, -20, -19, 19.5, 23.6, 25, -13, 13.4):
        k = R.uniform(.6, 1.2); c, rb = R.choice([('#d81e3a', '#ffd54a'), ('#1f4fa8', '#ffffff'), ('#1a8a4a', '#ff4fa0'), ('#f4f4f4', '#d81e3a')])
        box(x, 43.4, .16, k, k * .9, k * .85, mat(c, .3), .04); box(x, 43.4 - k * .46, .16, k * .18, .03, k * .86, mat(rb, .25, .4)); box(x, 43.4, .16 + k * .85, k * .18, k * .92, .02, mat(rb, .25, .4))
        tube([[(x - k * .28, 43.4, .16 + k * 1.05), (x, 43.4, .16 + k * .87), (x + k * .28, 43.4, .16 + k * 1.05)]], .06, mat(rb, .25, .4))
def wreath(x, y, z, r):
    for i in range(44):
        a = i * math.pi / 22
        bulb(x + math.cos(a) * r, y, z + math.sin(a) * r, r * .2, mat(['#106a34', '#147a3e'][i % 2], .8))
        if i % 6 == 0:
            glow(x + math.cos(a) * r, y - r * .25, z + math.sin(a) * r, r * .09, '#ff3b4f')
    for s in (-1, 1):
        limb([(x, y - r * .25, z - r), (x + s * r * .7, y - r * .25, z - r * 1.5)], [r * .1, r * .18], mat('#c5122a', .4))
def p_wreaths():
    for x in (-18.2, 18.2):
        wreath(x, F - .4, 6.4, 1.5)
    for i in range(90):                                                       # a garland along the canopy
        x = -13.4 + i * .3
        z = 4.3 - .35 * abs(math.sin(i * .26))
        bulb(x, F - 7.56, z, .15, mat('#147a3e', .8))
        if i % 4 == 0:
            glow(x, F - 7.75, z, .07, ['#ff3b4f', '#ffd54a'][i % 8 // 4])
def p_fireworks():
    rr = random.Random(3)
    for x, z, col in ((-46, 16, nz(0)), (-28, 19, nz(2)), (-62, 11, nz(1)), (30, 18, nz(1)), (48, 13, nz(0)), (66, 19, nz(2))):
        c = Vector((x, 110, z))
        for i in range(46):
            d = Vector((rr.uniform(-1, 1), rr.uniform(-.2, .2), rr.uniform(-1, 1))).normalized() * rr.uniform(4, 7)
            tube([[tuple(c + d * .45), tuple(c + d + Vector((0, 0, -.6)))]], .06 if NIGHT else .1, lit(col, 14, 1.0))
            glow(*(c + d + Vector((0, 0, -.6))), .17, col, 18, 1.4)
def balloon(x, y, z, col):
    bulb(x, y, z, .48, mat(col, .1, .25)); bulb(x, y, z - .12, .4, mat(col, .1, .25)); tube([[(x, y, z - .5), (x + .1, y, z - 1.4), (x, y, max(.2, z - 2.6))]], .012, mat('#e8e8e8', .5))
def p_balloons():
    cols = [nz(0), nz(1), nz(2), '#ffffff']
    for cx in (-24, -13.6, 13.6, 24):
        for i in range(9):
            balloon(cx + R.uniform(-1.2, 1.2), 44 + R.uniform(-.6, .6), R.uniform(2.6, 4.6), R.choice(cols))
def p_confetti():
    cols = [nz(0), nz(1), nz(2), '#ff4fa0', '#ffffff']
    for _ in range(900):
        x, y, z = R.uniform(-32, 32), R.uniform(30, 48), R.uniform(.2, 8) ** 1
        mesh([(x, y, z), (x + .12, y, z + .05), (x + .07, y, z + .2)], [(0, 1, 2)], lit(R.choice(cols), 1.5, .2))
def lantern(x, y, z, k):
    red = lit('#e0202a', 2.6, .5) if NIGHT else mat('#d8202a', .4)
    bulb(x, y, z, .62 * k, red); bulb(x - .25 * k, y, z, .52 * k, red); bulb(x + .25 * k, y, z, .52 * k, red)
    for dz in (.6, -.6):
        box(x, y, z + dz * k - .06, .6 * k, .5 * k, .14, gold(), .04)
    for dx in (-.12, 0, .12):
        tube([[(x + dx, y, z - .66 * k), (x + dx, y, z - 1.2 * k)]], .025, lit('#ffd54a', 3, .3))
def p_lanterns():
    for i in range(-11, 12):
        if abs(i) > 4:
            lantern(i * 2.9, 45, 5.6 - .9 * abs(math.sin(i * .8)), .9)
    tube([[(i * 1.0, 45, 6.6 - .9 * abs(math.sin(i / 2.9 * .8))) for i in range(-33, -12)], [(i * 1.0, 45, 6.6 - .9 * abs(math.sin(i / 2.9 * .8))) for i in range(13, 34)]], .03, gold())
    for i in range(-4, 5):
        lantern(i * 3, F - 7.8, 3.5, .5)
def p_crackers():
    for x in (-23, 23, -13.8, 13.8):
        tube([[(x, 43.8, .2), (x, 43.8, 4.4)]], .05, gold())
        for i in range(22):
            s = -1 if i % 2 else 1
            limb([(x, 43.7, 4.3 - i * .18), (x + s * .45, 43.7, 4.1 - i * .18)], [.1, .1], mat('#d81e28', .35))
def p_beads():
    cols = ['#8a2be2', '#1aa35a', '#ffc400']
    for row, (z, sag, y) in enumerate(((4.2, .7, F - 7.7), (3.9, 1.0, F - 7.65))):
        for i in range(140):
            x = -13 + i * 26 / 139
            ball(x, y, z - sag * abs(math.sin(x / 2.6 + row)), .12, cols[(i // 5 + row) % 3], .1, .8)
    for x in (-24, -20, 20, 24):
        for i in range(40):
            a = i / 39 * 2 * math.pi
            ball(x + math.cos(a) * 1.1, 43.6, 3.4 + math.sin(a) * 1.6, .13, cols[i // 7 % 3], .1, .8)
def p_masks():
    for x in (-18.2, 18.2):
        limb([(x, F - .4, 7), (x, F - .6, 7)], [1.5, 1.5], mat('#ffc400', .2, .8))
        for dx in (-.55, .55):
            limb([(x + dx, F - .7, 7.3), (x + dx, F - .72, 7.3)], [.33, .33], dark())
        tube([[(x - .7, F - .7, 6.4), (x, F - .7, 5.95), (x + .7, F - .7, 6.4)]], .1, mat('#8a0c2a', .4))
        for i in range(9):
            a = math.radians(20 + i * 17.5)
            tube([[(x + math.cos(a) * 1.4, F - .3, 7 + math.sin(a) * 1.4), (x + math.cos(a) * 3, F - .3, 7 + math.sin(a) * 2.8)]], .2, mat(['#8a2be2', '#1aa35a'][i % 2], .35))
def heart(x, y, z, k, m, r=.11):
    pts = [(x + k * 16 * math.sin(t) ** 3 / 16, y, z + k * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in [i * math.pi / 30 for i in range(60)]]
    tube([pts], r, m, True)
def p_hearts():
    for x in (-18.2, 18.2):
        heart(x, F - .5, 7, 2.6, lit('#ff2e83', 8, 1.0), .2); heart(x, F - .5, 7, 1.6, lit('#ff9fc4', 6, .8), .12)
    for i in range(-10, 11):
        if abs(i) > 4:
            heart(i * 2.9, 45, 5 - .7 * abs(math.sin(i)), .7, lit('#ff2e83', 6, .7), .1)
def p_roses():
    for x in (-26, -22, -18, -14.5, 14.5, 18, 22, 26):
        box(x, 43.4, .16, 1.2, .8, .8, mat('#fff0f4', .4), .1)
        for _ in range(24):
            ball(x + R.uniform(-.55, .55), 43.2 + R.uniform(-.3, .3), R.uniform(1.0, 1.55), .17, R.choice(['#d8102a', '#ff2e6a', '#a80820']), .5)
def p_rainbow():
    for i, c in enumerate(['#ff3b4f', '#ff8a1f', '#ffd54a', '#34e07a', '#4a8fff', '#8a2be2']):
        tube([[(math.cos(a) * (40 - i * 1.1), 100, math.sin(a) * (21 - i * 1.1) - 1) for a in [math.radians(k * 3) for k in range(0, 61)]]], .5, lit(c, 2.2, .7))
def p_gold():
    for x in (-23, 23):
        for h, r in ((.5, 1.0), (.9, 1.25), (1.35, 1.2), (1.7, 1.05)):
            limb([(x, 44, h - .3), (x, 44, h)], [r, r], mat('#20202a', .25, .7))
        for _ in range(130):
            a, r = R.uniform(0, 6.3), R.uniform(0, 1.05)
            ball(x + math.cos(a) * r, 44 + math.sin(a) * r * .7, 1.75 + (1.05 - r) * .6, .2, '#ffc82a', .2, 1)
        for _ in range(40):
            ball(x + R.uniform(-2, 2), 43 + R.uniform(-.5, .5), .25, .16, '#ffc82a', .2, 1)
def clover(x, y, z, k):
    m = lit('#2fd06a', 3, .1) if NIGHT else mat('#14a048', .4)
    for a in (90, 210, 330):
        cx, cz = x + math.cos(math.radians(a)) * .55 * k, z + math.sin(math.radians(a)) * .55 * k
        limb([(cx, y, cz), (cx, y - .12, cz)], [.5 * k, .5 * k], m)
    tube([[(x, y, z), (x + .25 * k, y, z - 1.2 * k)]], .09 * k, m)
def p_clovers():
    for x in (-18.2, 18.2):
        clover(x, F - .4, 7, 1.8)
    for x in (-30, -26, -14, 14, 26, 30):
        clover(x, 43.7, 1.7, .7)
def egg(x, y, z, k, a, b):
    limb([(x, y, z + h * k) for h in (0, .25, .65, 1.1, 1.45, 1.6)], [r * k for r in (.3, .6, .68, .52, .26, .03)], mat(a, .25))
    for h, r in ((.45, .66), (.95, .6)):
        limb([(x, y, z + h * k), (x, y, z + (h + .13) * k)], [r * k, (r - .02) * k], mat(b, .25))
def p_eggs():
    cols = [('#ff9fc4', '#ffffff'), ('#9fe8ff', '#8a2be2'), ('#fff2a8', '#ff4fa0'), ('#b3f0c9', '#1f4fa8')]
    for i, x in enumerate((-27, -23.5, -19.5, -13.5, -10.5, 10.5, 14, 19, 23, 27.5)):
        egg(x, 43.5 + R.uniform(-.4, .4), .16, R.uniform(.7, 1.4), *cols[i % 4])
def p_bunnies():
    for x, k in ((-21.5, 1.3), (21, 1.3), (-16, .8), (16.5, .8)):
        m = mat('#fdf8f4', .85)
        bulb(x, 44, .8 * k, .7 * k, m); bulb(x, 43.8, 1.75 * k, .48 * k, m)
        for s in (-1, 1):
            limb([(x + s * .2 * k, 43.8, 2.0 * k), (x + s * .36 * k, 43.8, 2.7 * k), (x + s * .46 * k, 43.8, 3.2 * k)], [.13 * k, .19 * k, .08 * k], m)
            ball(x + s * .17 * k, 43.36, 1.82 * k, .06 * k, '#201018')
        ball(x, 43.33, 1.65 * k, .08 * k, '#ff7aa2')
def p_flowers():
    for _ in range(260):
        x = R.choice([-1, 1]) * R.uniform(9, 34); h = R.uniform(.35, .9); y = R.uniform(43, 44)
        tube([[(x, y, .16), (x, y, h)]], .02, mat('#2f9a4a', .7))
        c = R.choice(['#ff4fa0', '#ffd21f', '#8a5af0', '#ff6a2a', '#ffffff'])
        for a in range(5):
            bulb(x + math.cos(a * 1.256) * .11, y, h + math.sin(a * 1.256) * .11, .085, mat(c, .5))
        ball(x, y - .07, h, .06, '#ffc81f')
def p_jokes():
    for x in (-18.2, 18.2):
        text('?', x, F - .6, 7, 4.4, lit('#ffd54a', 7, .9))
    for x, ch in ((-27, 'HA'), (27, 'HA'), (-22, '!'), (22, '!')):
        text(ch, x, 43.5, 2.6, 2.2, lit(nz(0), 6, .8))
def p_papel():
    cols = ['#ff2e83', '#1aa35a', '#ffd54a', '#4a8fff', '#ff8a1f', '#8a2be2']
    for z, y in ((6.4, 45), (5.4, 47)):
        for i in range(-30, 30):
            if abs(i) < 9 and y < 46:
                continue
            x = i * 1.15; dz = z - .6 * abs(math.sin(i * .26))
            mesh([(x, y, dz), (x + 1.0, y, dz), (x + 1.0, y, dz - .9), (x + .75, y, dz - .75), (x + .5, y, dz - .95), (x + .25, y, dz - .75), (x, y, dz - .9)], [tuple(range(7))], mat(cols[i % 6], .7))
    for i in range(30):
        x = -13 + i * .9
        mesh([(x, F - 7.6, 4.3), (x + .8, F - 7.6, 4.3), (x + .4, F - 7.6, 3.4)], [(0, 1, 2)], mat(cols[i % 6], .7))
def p_cacti():
    for x, k in ((-25, 1.2), (-21.5, .8), (22, .9), (26, 1.25), (-13.5, .6), (13.5, .6)):
        g = mat('#2a7a40', .7)
        limb([(x, 44, .16), (x, 44, 3.6 * k)], [.45 * k, .42 * k], g); bulb(x, 44, 3.6 * k, .42 * k, g)
        for s, h in ((-1, 1.5), (1, 2.2)):
            limb([(x, 44, h * k), (x + s * 1.0 * k, 44, h * k), (x + s * 1.05 * k, 44, (h + 1.2) * k)], [.28 * k, .28 * k, .26 * k], g); bulb(x + s * 1.05 * k, 44, (h + 1.2) * k, .26 * k, g)
def p_pinatas():
    cols = ['#ff2e83', '#1aa35a', '#ffd54a', '#4a8fff', '#ff8a1f']
    for x in (-17.6, 17.6):
        tube([[(x, F - 8, 9), (x, F - 8, 5.4)]], .03, mat('#ffffff', .5))
        for i in range(80):
            d = Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-1, 1))).normalized() * .85
            bulb(x + d.x, F - 8 + d.y, 4.6 + d.z, .25, mat(cols[int((d.z + 1) * 2.4) % 5], .8))
        for a in range(5):
            an = math.radians(90 + a * 72)
            limb([(x + math.cos(an) * .7, F - 8, 4.6 + math.sin(an) * .7), (x + math.cos(an) * 2, F - 8, 4.6 + math.sin(an) * 2)], [.5, .03], mat(cols[a], .7))
def flag(x, y, z, k):
    tube([[(x, y, .16), (x, y, z + 1.5 * k)]], .07, mat('#e0e4ea', .25, .9)); ball(x, y, z + 1.58 * k, .14, '#e8c050', .2, 1)
    def q(a, b):
        return (x + .08 + a * 2.6 * k, y + .22 * math.sin(a * 6.5), z + b * 1.5 * k)
    for s in range(7):
        for i in range(12):
            a0, a1 = i / 12, (i + 1) / 12; b0, b1 = s / 7, (s + 1) / 7
            canton = s >= 3 and i < 5
            mesh([q(a0, b0), q(a1, b0), q(a1, b1), q(a0, b1)], [(0, 1, 2, 3)], mat('#1f3a8a' if canton else ('#c8102e' if s % 2 == 0 else '#f4f4f4'), .6))
    for r in range(3):
        for c in range(4):
            a, b = .045 + c * .1, .52 + r * .16
            bulb(q(a, b)[0], q(a, b)[1] - .05, q(a, b)[2], .045 * k, mat('#ffffff', .5))
def p_flags():
    for x, y, k, z in ((-26, 44, 1.2, 3.6), (-20.5, 44, 1.0, 3.2), (-14.8, 44, .9, 2.8), (12.4, 44, .9, 2.8), (18, 44, 1.0, 3.2), (23.5, 44, 1.2, 3.6), (-33, 45, 1.1, 3.4), (30, 45, 1.1, 3.4)):
        flag(x, y, z, k)
def p_bunting():
    cols = ['#c01428', '#f4f4f4', '#1f3a9a']
    for i in range(14):
        x = -12.6 + i * 1.95
        for j in range(3):
            r = .9 - j * .28
            pts = [(x + math.cos(math.radians(a)) * r, F - 7.62 - j * .03, 4.35 + math.sin(math.radians(a)) * r) for a in range(180, 361, 20)]
            mesh(pts, [tuple(range(len(pts)))], mat(cols[(i + j) % 3], .6))
def p_umbrellas():
    for x, col in ((-25, '#ff4f8a'), (-19, '#ffd54a'), (-13.6, '#20c8e0'), (13.6, '#ff8a3c'), (19.5, '#20c8e0'), (25.5, '#ff4f8a')):
        tube([[(x, 43.8, .16), (x, 43.8, 3.1)]], .05, mat('#e8e8e8', .3, .6))
        for i in range(12):
            a, b = i * math.pi / 6, (i + 1) * math.pi / 6
            mesh([(x, 43.8, 3.5), (x + math.cos(a) * 2, 43.8 + math.sin(a) * 1.4, 2.6), (x + math.cos(b) * 2, 43.8 + math.sin(b) * 1.4, 2.6)], [(0, 1, 2)], mat(col if i % 2 else '#fff8ec', .6))
        box(x + .9, 43.2, .3, 1.4, .7, .14, mat(col, .6), .05)
def p_floats():
    for x, col in ((-22.2, '#ff5fa8'), (-11, '#ffd21f'), (11, '#20c8e0'), (22.6, '#ff8a3c')):
        for i in range(24):
            a = i * math.pi / 12
            bulb(x + math.cos(a) * .9, 43 + math.sin(a) * .6, .45, .3, mat(col if i % 4 < 2 else '#ffffff', .2))
def pumpkin(x, y, k, face=True):
    for i in range(10):
        a = i * math.pi / 5
        bulb(x + math.cos(a) * .42 * k, y + math.sin(a) * .3 * k, .16 + .62 * k, .56 * k, mat(['#e8701a', '#f08a26'][i % 2], .3))
    limb([(x, y, .16 + 1.1 * k), (x + .15 * k, y, .16 + 1.45 * k)], [.13 * k, .07 * k], mat('#4a6a24', .8))
    if face:
        m = lit('#ffd030', 12, 1.0) if NIGHT else mat('#3a1a04', .8)
        yy = y - .98 * k
        for s in (-1, 1):
            mesh([(x + s * .15 * k, yy, .16 + .72 * k), (x + s * .5 * k, yy, .16 + .7 * k), (x + s * .33 * k, yy, .16 + .98 * k)], [(0, 1, 2)], m)
        mouth = [(-.55, .5), (-.3, .36), (-.15, .46), (0, .34), (.15, .46), (.3, .36), (.55, .5), (.3, .18), (0, .12), (-.3, .18)]
        mesh([(x + a * k, yy, .16 + b * k) for a, b in mouth], [tuple(range(len(mouth)))], m)
def p_pumpkins():
    face = 'ghosts' in TH['props']
    for x, y, k in ((-27, 43.6, 1.2), (-24.6, 43.2, .7), (-20, 43.8, .95), (-13.5, 43.5, .8), (-11.6, 43.2, .5), (11.5, 43.4, .65), (13.8, 43.6, .9), (20.5, 43.3, .6), (23, 43.8, 1.1), (27.5, 43.4, .8)):
        pumpkin(x, y, k, face)
    for x in (-13, -7.6, 7.6, 13):
        pumpkin(x, F - 7.9, .42, face)
def p_ghosts():
    for x, z, k in ((-24, 4.6, 1.3), (25, 5.4, 1.1), (-14.5, 6.8, .8), (15.5, 3.6, .9)):
        m = mat('#f4f2ff', .5, 0, '#c8c0ff', .6 if NIGHT else .1)
        limb([(x, 44, z - 1.1 * k), (x, 44, z - .5 * k), (x, 44, z + .3 * k), (x, 44, z + .75 * k)], [.85 * k, .7 * k, .62 * k, .3 * k], m); bulb(x, 44, z + .4 * k, .62 * k, m)
        for s in (-1, 1):
            ball(x + s * .24 * k, 43.35, z + .45 * k, .12 * k, '#120818', .6)
        ball(x, 43.3, z, .16 * k, '#120818', .6)
def p_graves():
    for x, word in ((-30, 'R.I.P.'), (-17, 'NOTHING'), (17.5, 'THE DICE'), (30.5, 'R.I.P.')):
        s = mat('#6a6478', .9)
        box(x, 43.6, .16, 1.9, .4, 1.6, s, .06); limb([(x, 43.45, 1.76), (x, 43.75, 1.76)], [.93, .93], s)
        text(word, x, 43.3, 1.45, .42, mat('#f0ecff', .8), fit=1.6)
def p_moon():
    glow(-52, 200, 27, 6.5, '#fff0b8', 2.2, .9)
    for dx, dz, r in ((-1.8, 1.5, 1.4), (1.6, -1, 2.0), (2.2, 2.4, .9)):
        bulb(-52 + dx, 194, 27 + dz, r, mat('#c8b878', .9, 0, '#c8b878', .6))
def p_bats():
    for _ in range(26):
        x, z, k = R.uniform(-55, 55), R.uniform(9, 18), R.uniform(.5, 1.1)
        if abs(x) < 12:
            continue
        pts = [(0, .3), (.3, .45), (.45, .15), (1.2, .5), (2, .1), (1.5, 0), (1.2, -.3), (.8, 0), (.3, -.4), (0, -.15)]
        full = pts + [(-a, b) for a, b in reversed(pts[1:-1])]
        mesh([(x + a * k, 80, z + b * k) for a, b in full], [tuple(range(len(full)))], mat('#0a0410', .9))
def p_webs():
    for side in (-1, 1):
        cx, cz = side * 22.3, 11.5
        angs = [math.radians(180 + i * 18) if side > 0 else math.radians(270 + i * 18) for i in range(6)]
        for a in angs:
            tube([[(cx, F - .6, cz), (cx + math.cos(a) * 7, F - .6, cz + math.sin(a) * 7)]], .035, mat('#d8d4e8', .6, 0, '#a8a0c8', .5))
        for r in (1.8, 3.2, 4.7, 6.2):
            tube([[(cx + math.cos(a) * r, F - .6, cz + math.sin(a) * r) for a in angs]], .03, mat('#d8d4e8', .6, 0, '#a8a0c8', .5))
def p_hay():
    for x, z in ((-24, .16), (-22, .16), (-23, 1.16), (19, .16), (25.5, .16)):
        box(x, 44.4, z, 1.9, 1.1, 1.0, mat('#d8a83a', .95), .12)
        for dx in (-.5, .5):
            box(x + dx, 43.84, z, .08, .03, 1.0, mat('#7a5a20', .8))
def p_corn():
    for x in (-30, -28.6, -16.8, 16.6, 29, 30.4):
        for i in range(7):
            a = R.uniform(-.6, .6)
            tube([[(x + i * .06, 44.5, .16), (x + a * .6, 44.5, 2.4 + R.uniform(0, 1)), (x + a * 1.6, 44.5, 2.6 + R.uniform(-.4, .9))]], .06, mat(R.choice(['#d8b860', '#b89040']), .9))
        for i in range(3):
            limb([(x + i * .3 - .3, 44.2, 1.1 + i * .4), (x + i * .45 - .4, 44.1, 1.8 + i * .4)], [.17, .06], mat('#e8b02a', .5))
def p_leaves():
    for _ in range(1100):
        x = R.uniform(-34, 34); air = R.random() < .15
        y = R.uniform(14, 46); z = R.uniform(.5, 7) if air else R.uniform(.17, .22)
        k = R.uniform(.12, .26); m = mat(R.choice(['#d8701f', '#b83a1f', '#e8b02a', '#8a4a18']), .7)
        mesh([(x - k, y, z), (x, y - k * .5, z + (k * .7 if air else .01)), (x + k, y, z), (x, y + k * .5, z - (k * .7 if air else -.01))], [(0, 1, 2, 3)], m)
def p_turkeys():
    for x, k in ((-18, 1.0), (21.6, 1.1)):
        for i in range(11):
            a = math.radians(5 + i * 17)
            limb([(x, 44.2, 1.0 * k), (x + math.cos(a) * 1.6 * k, 44.2, (1.0 + math.sin(a) * 1.7) * k)], [.06, .32 * k], mat(['#a8401a', '#e8a020', '#6a3010'][i % 3], .6))
        bulb(x, 43.8, .95 * k, .75 * k, mat('#6a3a1c', .8)); limb([(x, 43.4, 1.3 * k), (x, 43.1, 2.0 * k)], [.24 * k, .17 * k], mat('#7a4424', .8)); bulb(x, 43.05, 2.1 * k, .27 * k, mat('#8a5a34', .8))
        limb([(x, 42.82, 2.07 * k), (x, 42.55, 1.98 * k)], [.09 * k, .01], mat('#f0a81f', .5)); ball(x + .06, 42.85, 1.85 * k, .09 * k, '#d81e28')
        for s in (-1, 1):
            ball(x + s * .12 * k, 42.82, 2.18 * k, .045, '#101010')
def p_menorah():
    for x in (-21, 21):
        g = gold()
        box(x, 44, .16, 2.4, .8, .35, g, .08); tube([[(x, 44, .4), (x, 44, 3.9)]], .14, g)
        for i in range(1, 5):
            tube([[(x + math.cos(a) * i * .62, 44, 3.4 + math.sin(a) * i * .62) for a in [math.radians(180 + k * 9) for k in range(21)]]], .09, g)
        for i in range(-4, 5):
            cx = x + i * .62; top = 3.4 + (.55 if i == 0 else 0)
            tube([[(cx, 44, top), (cx, 44, top + .55)]], .1, mat('#f4f4ff' if i % 2 else '#4a8fff', .4))
            limb([(cx, 44, top + .65), (cx, 44, top + .85), (cx, 44, top + 1.15)], [.1, .13, .01], lit('#ffb020', 14, 3))
def p_dreidels():
    for x, k in ((-27, 1.0), (-15, .8), (14.5, .9), (27, 1.1)):
        box(x, 43.6, .16 + .7 * k, 1.2 * k, 1.2 * k, 1.2 * k, mat('#2a6ae0', .25, .3), .12)
        cone_pts = [(x - .6 * k, 43.0, .16 + .7 * k), (x + .6 * k, 43.0, .16 + .7 * k), (x, 43.6, .16)]
        mesh(cone_pts, [(0, 1, 2)], mat('#1a4ab0', .25, .3))
        limb([(x, 43.6, .16 + 1.9 * k), (x, 43.6, .16 + 2.5 * k)], [.12 * k, .12 * k], mat('#e8f0ff', .3))
        text('\u05e0', x, 42.95, .16 + 1.3 * k, .8 * k, lit('#ffffff', 3, .5))
def p_lawnbirds():
    for x in (-29, -25.5, -22, -17, -13, 12.5, 16.5, 21.5, 25, 28.5):
        f = R.choice([-1, 1]); k = R.uniform(.75, 1.05); m = mat('#ff4f9a', .2); y = 43.2 + R.uniform(-.5, .5)
        for dx in (-.12, .12):
            tube([[(x + dx, y, .16), (x + dx, y, 1.3 * k)]], .035, mat('#a9adb5', .3, .8))
        limb([(x - f * .95 * k, y, 1.75 * k), (x - f * .4 * k, y, 1.7 * k), (x + f * .3 * k, y, 1.65 * k), (x + f * .55 * k, y, 1.65 * k)], [.05, .42 * k, .46 * k, .2 * k], m)
        limb([(x + f * .5 * k, y, 1.7 * k), (x + f * .9 * k, y, 2.1 * k), (x + f * .55 * k, y, 2.55 * k), (x + f * .8 * k, y, 2.95 * k)], [.17 * k, .12 * k, .11 * k, .13 * k], m)
        bulb(x + f * .85 * k, y, 2.98 * k, .2 * k, m); limb([(x + f * 1.0 * k, y, 2.98 * k), (x + f * 1.3 * k, y, 2.82 * k), (x + f * 1.3 * k, y, 2.66 * k)], [.1 * k, .07 * k, .01], mat('#f4e0d0', .4))
        ball(x + f * 1.25 * k, y, 2.74 * k, .07 * k, '#141014')
def lamp(x, y):
    tube([[(x, y, .16), (x, y, 3.6)]], .11, mat('#1c2a24', .3, .7)); box(x, y, .16, .5, .5, .4, mat('#1c2a24', .3, .7), .08); glow(x, y, 3.85, .34, '#ffd890', 14, .5)
    limb([(x, y, 4.15), (x, y, 4.35)], [.36, .05], mat('#1c2a24', .3, .7))
def p_lamps():
    for x in (-26, -16.5, 16.5, 26):
        lamp(x, 43.7)
def p_bolt():
    z = [(3.6, 30), (-.8, 23), (1.6, 21.5), (-1.2, 16.5), (.6, 15.5), (0, 13.6)]
    tube([[(a, F - .5, b) for a, b in z]], .16, lit('#bfeaff', 14, 2)); tube([[(0, F - .5, 13.6), (0, F - .5, 12)]], .07, mat('#cfd6e6', .3, .9))
def p_oaks():
    for x, k in ((-29, 1.2), (-36, 1.0), (29, 1.15), (36, 1.0), (-22.5, .8), (22.5, .8)):
        limb([(x, 47, .16), (x, 47, 2.6 * k)], [.42 * k, .3 * k], mat('#4a3420', .9))
        for _ in range(150):
            d = Vector((R.uniform(-1, 1), R.uniform(-.6, .6), R.uniform(-.8, .8)))
            if d.length > 1:
                continue
            bulb(x + d.x * 2.8 * k, 47 + d.y * 2 * k, 4.2 * k + d.z * 2.3 * k, R.uniform(.4, .7) * k, mat(R.choice(['#1c5a2c', '#2a6a30', '#347a34']), .8))
def p_flyers():
    for x, y, z, col, d in ((-30, 46, 6.8, '#ff4fb0', 1), (-17, 40, 2.0, '#c8d0dc', 1), (22, 44, 5.4, '#5ff6ff', -1), (34, 52, 8, '#ffe14a', -1), (-44, 70, 13, '#ffffff', 1), (46, 80, 15, '#ff4fb0', -1)):
        box(x, y, z, 4.6, 1.9, .5, mat(col, .1, .85), .24); box(x - .3 * d, y, z + .48, 2.2, 1.6, .55, mat('#0a0c14', .04, .6), .3)
        for wx in (-1.6, 1.6):
            limb([(x + wx, y, z - .05), (x + wx, y, z - .2)], [.65, .45], mat('#3a4450', .2, .9)); limb([(x + wx, y, z - .22), (x + wx, y, z - .28)], [.45, .45], lit('#5ff6ff', 16, 3))
        glow(x + 2.35 * d, y - .7, z + .25, .14, '#fff2d0', 20, 2)
        for k in range(5):
            tube([[(x - (2.4 + k * .2) * d, y - .5 + k * .25, z + .1 + k * .08), (x - (4 + k * .9) * d, y - .5 + k * .25, z + .1 + k * .08)]], .025, lit('#ff8a1f', 7, .8))
def p_holo():
    for x in (-18.4, 18.4):
        for i in range(12):
            tube([[(x - 2.6, F - .6, 2.4 + i * .65), (x + 2.6, F - .6, 2.4 + i * .65)]], .02, lit('#5ff6ff', 3, .5))
        neon_bird(x - .2, F - .8, 3, 1.7, x > 0)
def p_pins():
    for x, y, k in ((-25, 43.6, 1.5), (-22.6, 44.2, 1.3), (-20.3, 43.4, 1.15), (21, 43.5, 1.25), (23.3, 44.2, 1.45), (25.8, 43.4, 1.2)):
        pin(x, y, .16, k)
    for x, col in ((-16, '#e2572b'), (15.6, '#1fb5ad'), (-29, '#8a2be2'), (29, '#d81e3a')):
        bulb(x, 43.3, 1.1, .95, mat(col, .08, .3))
        for dx, dz in ((-.2, .3), (.18, .34), (0, .02)):
            ball(x + dx, 42.36, 1.1 + dz, .11, '#0a0a0c', .5)
def p_stars():
    for _ in range(70):
        x = R.uniform(-36, 36); z = R.uniform(1.5, 12)
        if abs(x) < 13:
            continue
        star(x, F + 2, z, R.uniform(.25, .7), lit(R.choice(['#ffd54a', '#ffffff']), 9, 1.4))
def p_pines():
    for x, y, k in ((-25.5, 45, 1.0), (-37, 47, 1.25), (-16, 47, .75), (16, 47, .75), (25.5, 45, 1.0), (37, 47, 1.25), (-44, 52, 1.1), (44, 52, 1.1)):
        limb([(x, y, .16), (x, y, 1.2 * k)], [.34 * k, .34 * k], mat('#6b4526', .9))
        for i, c in enumerate(('#1f6b3f', '#26804b', '#2f9558')):
            z, w, h = (1 + i * 1.6) * k, (2.6 - i * .7) * k, 2.8 * k
            mesh([(x - w, y - i * .05, z), (x + w, y - i * .05, z), (x, y - i * .05, z + h)], [(0, 1, 2)], mat(c, .9))
        mesh([(x - .45 * k, y - .2, z + h - 1.0 * k), (x + .45 * k, y - .2, z + h - 1.0 * k), (x, y - .2, z + h + .02)], [(0, 1, 2)], mat('#ffffff', .9))
def p_peaks():
    for x, h, w in ((-70, 26, 34), (-28, 19, 26), (20, 24, 30), (66, 29, 36)):
        mesh([(x - w, 200, 0), (x + w, 200, 0), (x, 200, h)], [(0, 1, 2)], mat('#3a4a78' if NIGHT else '#8fa7c4', .9))
        mesh([(x - w * .3, 199, h * .7), (x - w * .12, 199, h * .76), (x, 199, h * .68), (x + w * .12, 199, h * .77), (x + w * .3, 199, h * .7), (x, 199, h + .1)], [(0, 1, 2, 3, 4, 5)], mat('#c8d4f4' if NIGHT else '#ffffff', .9))
def p_bus():
    y = 38.4
    box(-23, y, .7, 9, 2.2, 2.1, mat('#f6b81c', .35), .25)
    for i in range(6):
        box(-26.4 + i * 1.25, y - 1.13, 1.75, .95, .04, .8, lit('#ffd87a', 1.4) if NIGHT else glass())
    text('SCHOOL BUS', -23, y - 1.16, 1.3, .55, mat('#1d1d1d', .8), fit=6)
    for wx in (-26, -20):
        limb([(wx, y - 1.1, .7), (wx, y - .9, .7)], [.65, .65], mat('#0a0a0c', .7)); ball(wx, y - 1.13, .7, .25, '#d0d0d8', .15, 1)
def p_sodas():
    for x, k, col in ((-24, 1.25, '#6b2d12'), (-20, .9, '#ff7a1f'), (20.5, 1.0, '#c81e56'), (24.5, 1.3, '#6b2d12')):
        limb([(x, 44, .16), (x, 44, 3.4 * k)], [.8 * k, 1.15 * k], mat(col, .08, .2))
        limb([(x, 44, 3.4 * k), (x, 44, 3.9 * k)], [1.2 * k, 1.15 * k], mat('#fff2dc', .7))
        for _ in range(26):
            a, r = R.uniform(0, 6.3), R.uniform(0, .9)
            bulb(x + math.cos(a) * r * k, 44 + math.sin(a) * r * k, 3.95 * k + (1 - r) * .4 * k, .3 * k, mat('#fff2dc', .7))
        tube([[(x, 44, 2.5 * k), (x + .7 * k, 43.6, 5.2 * k), (x + 1.4 * k, 43.6, 5.2 * k)]], .12 * k, mat('#e0202a', .25)); ball(x - .4 * k, 43.6, 4.5 * k, .3 * k, '#d8102a', .15)
def p_waffles():
    for x in (-23.5, 23.5):
        tube([[(x, 44, .16), (x, 44, 3.2)]], .18, mat('#c8ccd4', .25, .9))
        limb([(x, 43.9, 5.4), (x, 44.2, 5.4)], [2.4, 2.4], mat('#e0a040', .55))
        for i in range(-3, 4):
            h = math.sqrt(max(0, 2.3 ** 2 - (i * .6) ** 2))
            tube([[(x + i * .6, 43.82, 5.4 - h), (x + i * .6, 43.82, 5.4 + h)], [(x - h, 43.82, 5.4 + i * .6), (x + h, 43.82, 5.4 + i * .6)]], .1, mat('#a86a1c', .5))
        box(x, 43.6, 5.2, 1.0, .2, .7, mat('#ffe070', .35), .1)
        tube([[(x + math.cos(a) * 2.7, 43.9, 5.4 + math.sin(a) * 2.7) for a in [i * math.pi / 30 for i in range(60)]]], .1, lit('#ffd400', 8, .9), True)

PROPS = {n[2:]: f for n, f in list(globals().items()) if n.startswith('p_')}

# ---------- people ----------
def hat(h, k):
    t = TH['hats']
    if not t or R.random() < .25:
        return
    x, y, z = h[0], h[1], h[2] + .08 * k
    def disc(dz, r, c):
        limb([(x, y, z + dz), (x, y, z + dz + .03)], [r, r], mat(c, .8))
    def stem(a, b, ra, rb, c, lean=0.):
        limb([(x, y, z + a), (x + lean, y, z + b)], [ra, rb], mat(c, .7))
    if t == 'santa':
        disc(0, .15, '#f8f8ff'); stem(.02, .32, .13, .02, '#d0101c', -.12); bulb(x - .13, y, z + .32, .05, mat('#f8f8ff', .9))
    elif t == 'party':
        stem(0, .38, .11, .005, R.choice(['#ff4fa0', '#ffd54a', '#35e0ff']))
    elif t == 'witch':
        disc(0, .24, '#14101c'); stem(0, .45, .13, .005, '#14101c', -.08)
    elif t == 'tophat':
        disc(0, .2, '#0c6a30'); stem(0, .28, .12, .13, '#108a40')
    elif t == 'sombrero':
        disc(0, .4, '#d8a840'); stem(0, .22, .13, .07, '#d8a840')
    elif t == 'pilgrim':
        disc(0, .21, '#181014'); stem(0, .26, .14, .11, '#181014')
    elif t == 'uncle':
        disc(0, .2, '#f4f4f4'); stem(0, .36, .12, .13, '#c01428'); disc(.03, .14, '#1f3a9a')
    elif t == 'sun':
        disc(0, .3, '#f0e0a8'); stem(0, .12, .13, .1, '#f0e0a8')
    elif t == 'beanie':
        c = R.choice(['#c2568a', '#2f8f8a', '#e0a030', '#d8222f']); stem(-.04, .14, .14, .08, c); bulb(x, y, z + .19, .06, mat(c, .9))

SKIN = ['#e8b894', '#c89070', '#8a5a40', '#f0c8a8', '#a87050']
CLOTH = ['#d83a5a', '#2a6ab8', '#f0f0f0', '#222228', '#e8a830', '#2a8a70', '#8a3aa8', '#d86a30', '#6a8aa8']
def person(x, y, d, pose):
    k = R.uniform(.94, 1.1); sk = mat(R.choice(SKIN), .7); top = mat(R.choice(TH['cloth'] or CLOTH), .75); low = mat(R.choice(['#2a3048', '#1c1c22', '#8a7a68', '#3a5a80', '#f0e8d8']), .8)
    z = .16; hip = z + .9 * k; sh = z + 1.45 * k; st = .3 * math.sin(pose) * k
    for s, off in ((1, st), (-1, -st)):
        foot = (x + off * d, y + s * .1, z + .05 + (.07 if off < 0 else 0)); knee = (x + off * .55 * d + .05 * d, y + s * .1, z + .48 * k)
        limb([(x, y + s * .09, hip), knee, foot], [.1 * k, .075 * k, .05 * k], low); limb([foot, (foot[0] + .16 * d, foot[1], foot[2])], [.05, .045], dark())
        hand = (x - off * .8 * d, y + s * .29 * k, z + .88 * k)
        limb([(x, y + s * .2 * k, sh - .04), (x - off * .3 * d, y + s * .29 * k, z + 1.16 * k), hand], [.065 * k, .05 * k, .035 * k], top); bulb(*hand, .045, sk)
    limb([(x, y, hip - .06), (x + .02 * d, y, z + 1.15 * k), (x + .03 * d, y, sh), (x + .03 * d, y, sh + .08)], [.15 * k, .14 * k, .2 * k, .08 * k], top)
    head = (x + .05 * d, y, z + 1.7 * k); bulb(*head, .12 * k, sk); bulb(head[0] - .025 * d, head[1] + .02, head[2] + .035, .125 * k, mat(R.choice(['#1a1010', '#5a3420', '#c89a50', '#2a2020']), .8))
    hat(head, k)
    r = R.random()
    if r < .22:                                                               # a dress
        limb([(x, y, hip + .12), (x, y, z + .5 * k)], [.13 * k, .27 * k], top)
    elif r < .4:                                                              # wheeling a case in
        box(x - .55 * d, y, z + .06, .34, .24, .55, mat(R.choice(CLOTH), .4), .06); tube([[(x - .55 * d, y, z + .6), (x - .3 * d, y, z + .86)]], .02, dark())
    elif r < .55:                                                             # a hat
        limb([(head[0], head[1], head[2] + .09), (head[0], head[1], head[2] + .12)], [.23, .22], mat('#e8d8b0', .8)); bulb(head[0], head[1], head[2] + .12, .11, mat('#e8d8b0', .8))

# ---------- cars ----------
def car(x, y, col, d, long=4.4):
    paint = mat(col, .16, .55)
    box(x, y, .4, long, 1.85, .55, paint, .24)
    cab = mat('#0a0c14', .05, .5); cx, hl = x - .15 * d, long * .31
    pts = [(cx - hl, .93), (cx + hl, .93), (cx + hl * .5 - .05 * d, 1.46), (cx - hl * .6 - .05 * d, 1.46)]
    v = [(px, y + s, pz) for s in (-.84, .84) for px, pz in pts]
    o = mesh(v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], cab)
    md = o.modifiers.new('b', 'BEVEL'); md.width = .12; md.segments = 3
    box(cx - hl * .05 - .05 * d, y, 1.43, hl * 1.15, 1.6, .09, paint, .04)
    for px in (cx - .05, cx - hl * .62):
        box(px, y - .85, .94, .09, .03, .52, paint)
    for wx in (-long * .33, long * .33):
        for side in (-.92, .92):
            limb([(x + wx, y + side - .1, .38), (x + wx, y + side + .1, .38)], [.37, .37], mat('#0a0a0c', .7)); bulb(x + wx, y + side * 1.14, .38, .15, mat('#d0d0d8', .15, 1))
    for side in (-.62, .62):
        bulb(x + long / 2 * d, y + side, .7, .11, lit('#fff2d0', 28, .2)); bulb(x - long / 2 * d, y + side, .7, .09, lit('#ff2018', 16, .2))

def crowd():
    for x in (-31, -27.5, -24, -18, -14.5, -10, -3.5, -2.2, 4, 8.8, 12, 16.5, 23, 24.2, 30, 34):
        person(x + R.uniform(-.5, .5), R.uniform(45.5, 49.5), R.choice([1, -1]), R.uniform(.7, 2.4))
    if TH['build'] == 'casino':
        for x in (-9, -1, 3, 9.5):
            person(x, R.uniform(52, 54), R.choice([1, -1]), R.uniform(.4, 2.2))
    if TH['ground'] != 'sand' and 'flyers' not in TH['props']:
        car(-11.5, 50.6, '#ff5fa8' if TH['build'] == 'casino' else '#f4f0f4', 1, 7.4)
        car(24, 38.6, '#f0b414', -1)
        if 'bus' not in TH['props']:
            car(-33, 37, '#1ab0b8', 1)

def pick_day(i):
    return TH['day'][i]

def area(x, y, z, col, power, size, tilt):
    a = bpy.data.lights.new('a', 'AREA'); a.energy = power; a.size = size; a.color = rgb(col)[:3]
    o = bpy.data.objects.new('a', a); o.location = (x, y, z); o.rotation_euler = (math.radians(tilt), 0, 0); link(o)

def blur(q, s):
    m = int(s * 3); k = np.exp(-np.arange(-m, m + 1) ** 2 / (2 * s * s)); k /= k.sum()
    for ax in (0, 1):
        q = np.apply_along_axis(lambda v: np.convolve(np.pad(v, m, mode='edge'), k, 'valid'), ax, q)
    return q

def finish(key, PHASE):
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; t = W.node_tree; bg = t.nodes['Background']
    tc, sp, rp = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeSeparateXYZ'), t.nodes.new('ShaderNodeValToRGB')
    t.links.new(tc.outputs['Generated'], sp.inputs[0]); t.links.new(sp.outputs[2], rp.inputs[0]); t.links.new(rp.outputs[0], bg.inputs[0])
    E = rp.color_ramp.elements
    E[0].position = 0; E[1].position = .22
    E[0].color = rgb('#8a2a70' if NIGHT else '#b8dcfa'); E[1].color = rgb('#140a34' if NIGHT else '#1f6ac8')
    bg.inputs[1].default_value = .7 if NIGHT else .75
    if NIGHT:
        area(0, F - 4, 4.2, '#ffc880', 900, 14, 0); area(-24, 30, 12, '#ff5fb0', 1000, 14, 40); area(24, 30, 12, '#5fa0ff', 1000, 14, 40); area(0, 36, 9, '#ffd0a0', 500, 10, 70)
    else:
        L = bpy.data.lights.new('sun', 'SUN'); L.color = rgb('#ffd8a0')[:3]; L.energy = 5.2; L.angle = .012; o = bpy.data.objects.new('sun', L); link(o); o.rotation_euler = (math.radians(62), 0, math.radians(38))
        area(-20, 34, 10, '#8ab8ff', 500, 16, 55)
    C = bpy.data.cameras.new('c'); C.lens = 24; C.sensor_width = 36; cam = link(bpy.data.objects.new('c', C)); S.camera = cam
    cam.location = (0, 0, 2.3); cam.rotation_euler = (math.pi / 2, 0, 0)
    horizon = .62
    C.shift_y = -(.5 - horizon) * RH / RW
    C.dof.use_dof = True; C.dof.focus_distance = 42; C.dof.aperture_fstop = 1.6
    S.render.engine = 'CYCLES'; c = S.cycles; c.samples = SPP; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6
    try:
        P = bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type = 'METAL'; P.get_devices()
        for d in P.devices:
            d.use = d.type == 'METAL'
        c.device = 'GPU'
    except Exception as e:
        print('no GPU:', e)
    r = S.render; r.resolution_x, r.resolution_y = RW, RH; r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_depth = '16'; r.filepath = f'{OUT}/{key}-{PHASE}.exr'
    bpy.ops.render.render(write_still=True)

    # ---------- finish: glow round the lights, film curve ----------
    im = bpy.data.images.load(r.filepath); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); col = a.reshape(h, w, 4)[..., :3] * (1.1 if NIGHT else .82)
    hot = np.minimum(np.maximum(col - (.8 if NIGHT else 1.3), 0), 6) * (1 if NIGHT else .5)
    for s, k in ((2, .28), (8, .16), (26, .10)):
        col = col + np.stack([blur(hot[..., i], s) for i in range(3)], -1) * k
    out = ((col * (2.51 * col + .03)) / (col * (2.43 * col + .59) + .14)).clip(0, 1)
    if not NIGHT:                                                                 # richer colour by day
        lum = (out * np.array([.2126, .7152, .0722])).sum(-1, keepdims=True)
        out = (lum + (out - lum) * 1.22).clip(0, 1)
    srgb = np.where(out <= .0031308, out * 12.92, 1.055 * np.maximum(out, 1e-6) ** (1 / 2.4) - .055)
    fin = bpy.data.images.new('fin', w, h, alpha=True)
    fin.pixels.foreach_set(np.concatenate([srgb, np.ones((h, w, 1))], -1).astype(np.float32).ravel()); fin.file_format = 'PNG'; fin.filepath_raw = f'{OUT}/{key}-{PHASE}.png'; fin.save()

keys = list(THEMES) if WANT == 'all' else WANT.split(',')
for k_ in keys:
    for ph_ in PHASES:
        scene(k_, ph_)
        print('DONE', k_, ph_, flush=True)
