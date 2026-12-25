# Ground, mountains, air, sun and sky for each time of day, then the camera, the render and the finish. Read by skyline.py.
from mathutils import noise as MN
import numpy as np
LOOK = { # sky at the horizon, sky overhead, strength, sun colour, strength, azimuth (0 = behind the camera, + = right), height, haze colour, haze amount, exposure
 'night': ('#7a2f6a', '#0a0c2a', .32, '#8a9cff', .12, -50, 40, '#b0407a', .30, 1.25),
 'sunset': ('#ff8a4a', '#4a3a8a', .55, '#ff9a5e', 3.0, 72, 8, '#e08078', .34, 1.0),
 'dawn': ('#ffb08a', '#6a6ab8', .7, '#ffc4a0', 2.8, -70, 9, '#eab0a8', .36, 1.0),
 'day': ('#cfe2f4', '#3f7ac8', 1.0, '#fff2dc', 4.2, -42, 44, '#b8cfe8', .34, .92)}[PHASE]
hor, zen, sky_k, sun_c, sun_k, az, el, haze_c, haze_k, EXPO = LOOK
# valley floor: roads and house lights that run back to the hills
n = Nodes('floor'); px, py, _ = n.sep(n.geo()['Position']); cx, cy = n.math('DIVIDE', px, 3.1), n.math('DIVIDE', py, 13)
w = n.white(n.comb(n.math('FLOOR', cx), n.math('FLOOR', cy), 3)); hue = n.sep(w.outputs[1])
dx, dy = n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', cx), .5)), n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', cy), .5))
dot = n.math('MULTIPLY', n.math('MULTIPLY', n.math('LESS_THAN', dx, .2), n.math('LESS_THAN', dy, .26)), n.math('LESS_THAN', w.outputs[0], .5))
dim = n.math('MAXIMUM', 0, n.math('SUBTRACT', 1, n.math('DIVIDE', n.math('MAXIMUM', 0, n.math('SUBTRACT', py, 380)), 330)))
n.set(Base_Color=n.mix(n.noise(n.geo()['Position'], .03, 5), rgb('#6a5c50'), rgb('#a08a72')), Roughness=.95)
if NIGHT: n.set(Emission_Color=n.mix(n.math('LESS_THAN', hue[0], .72), rgb('#cfe0ff'), rgb('#ff9a3a')), Emission_Strength=n.math('MULTIPLY', n.math('MULTIPLY', n.math('MULTIPLY', dot, dim), n.math('GREATER_THAN', py, 150)), n.math('MULTIPLY', n.math('ADD', .4, hue[1]), 2.6 * NIGHT)))
mesh([(-1600, -60, 0), (3400, -60, 0), (3400, 760, 0), (-1600, 760, 0)], [(0, 1, 2, 3)], [[(0, 0)] * 4], n.m)
# a strip of street light to bounce up on the front row
if NIGHT: rods([[(-600, -44, 2), (2400, -44, 2)]], 1.2, plain('#ffffff', glow='#ff9a6a', power=5)).visible_camera = False
# mountains: the ridge line roughly follows the wire drawing's
RIDGE = [(0, 90), (79, 106), (166, 100), (256, 78), (343, 81), (416, 121), (485, 73), (540, 81), (583, 112), (630, 99), (700, 107), (764, 88), (865, 122), (951, 109), (1017, 105), (1068, 73), (1132, 112), (1220, 71), (1264, 114), (1343, 83), (1411, 114), (1459, 122), (1499, 109), (1588, 109), (1638, 112), (1748, 88), (1831, 82)]
def ridge(x):
    x = min(max(x, 0), 1830)
    for (a, p), (b, q) in zip(RIDGE, RIDGE[1:]):
        if x <= b: t = (x - a) / (b - a); t = t * t * (3 - 2 * t); return p + (q - p) * t
    return 82
step = 5 if PX > 1 else 9; nx, ny = int(3400 / step), int(420 / step); V, F = [], []
for j in range(ny + 1):
    for i in range(nx + 1):
        x, y = -800 + i * step, 640 + j * step; t = j / ny; hump = math.sin(min(1, t * 1.25) * math.pi / 2) ** 1.3
        f = MN.ridged_multi_fractal(Vector((x * .008, y * .008, 3)), .9, 2.1, 7, 1., 2.) / 2.6
        e = max(0, -x, x - 1780) / 800; pk = (ridge(x) * 1.03 - .07 * (640 + 336)) * (1 - .55 * min(1, e)); V.append((x, y, max(-2, pk * hump * (.62 + .5 * f))))
F = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
n = Nodes('rock'); g = n.geo(); p = n.sep(g['Position']); band = n.noise(n.comb(n.math('MULTIPLY', p[0], .25), 0, p[2]), .16, 5)
n.set(Base_Color=n.mix(band, rgb('#5a4038'), rgb('#b0765a')), Roughness=1.)
if NIGHT: n.set(Emission_Color=rgb('#4a2a72'), Emission_Strength=.16 * NIGHT)
rock = bpy.data.meshes.new('hills'); rock.from_pydata(V, [], F); rock.materials.append(n.m); S.collection.objects.link(bpy.data.objects.new('hills', rock))
# air: thin sheets between the rows; nearly clear in front of the hotels, thicker towards the hills
for y, k, up in ((80, .35, 60), (205, .6, 70), (470, .9, 75), (630, 1.25, 80)):
    n = Nodes('air'); t = n.t; z = n.sep(n.geo()['Position'])[2]; tr, em, mx = t.nodes.new('ShaderNodeBsdfTransparent'), t.nodes.new('ShaderNodeEmission'), t.nodes.new('ShaderNodeMixShader')
    em.inputs[0].default_value = rgb(haze_c); em.inputs[1].default_value = {'night': .32, 'sunset': .8, 'dawn': .85, 'day': .95}[PHASE]
    n.put(mx.inputs[0], n.math('MULTIPLY', n.math('EXPONENT', n.math('DIVIDE', n.math('MULTIPLY', n.math('MAXIMUM', z, 0), -1), up * .55)), min(.9, haze_k * k))); t.links.new(tr.outputs[0], mx.inputs[1]); t.links.new(em.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], n.out.inputs[0])
    o = mesh([(-1200, y, -5), (3000, y, -5), (3000, y, 260), (-1200, y, 260)], [(0, 1, 2, 3)], [[(0, 0)] * 4], n.m)
    for a in ('diffuse', 'glossy', 'shadow', 'transmission'): setattr(o, 'visible_' + a, False)
# sky, only seen in reflections and as light: the page paints its own behind the picture
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; t = W.node_tree; bg = t.nodes['Background'] if 'Background' in t.nodes else t.nodes.new('ShaderNodeBackground')
if not any(q.type == 'OUTPUT_WORLD' for q in t.nodes): t.nodes.new('ShaderNodeOutputWorld')
t.links.new(bg.outputs[0], next(q for q in t.nodes if q.type == 'OUTPUT_WORLD').inputs[0])
tc, sp, rp = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeSeparateXYZ'), t.nodes.new('ShaderNodeValToRGB')
t.links.new(tc.outputs['Generated'], sp.inputs[0]); t.links.new(sp.outputs[2], rp.inputs[0]); t.links.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = sky_k
rp.color_ramp.elements[0].color = rgb(hor); rp.color_ramp.elements[1].color = rgb(zen); rp.color_ramp.elements[1].position = .62
L = bpy.data.lights.new('sun', 'SUN'); L.color = rgb(sun_c)[:3]; L.energy = sun_k; L.angle = .02; o = bpy.data.objects.new('sun', L); S.collection.objects.link(o)
a, e = math.radians(az), math.radians(el); o.rotation_euler = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))).to_track_quat('Z', 'Y').to_euler()
# camera: straight on, no perspective, tipped 4 degrees down so that further away sits a little higher
tip = math.radians(4); wide = X1 - X0; C = bpy.data.cameras.new('c'); C.type = 'ORTHO'; C.ortho_scale = max(wide, TOP); C.clip_end = 5000
o = bpy.data.objects.new('c', C); S.collection.objects.link(o); S.camera = o; o.rotation_euler = (math.pi / 2 - tip, 0, 0)
up, back = Vector((0, math.sin(tip), math.cos(tip))), Vector((0, -math.cos(tip), math.sin(tip))); o.location = Vector(((X0 + X1) / 2, 0, 0)) + up * (TOP / 2 - 4) + back * 1500
S.render.engine = 'CYCLES'; c = S.cycles; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.transparent_max_bounces = 12; c.sample_clamp_indirect = 3; c.filter_width = 1.1
try:
    P = bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type = 'METAL'; P.get_devices()
    for d in P.devices: d.use = d.type == 'METAL'
    c.device = 'GPU'
except Exception as x: print('no GPU:', x)
r = S.render; r.resolution_x, r.resolution_y, r.resolution_percentage = round(wide * PX), round(TOP * PX), 100; r.film_transparent = True
r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_depth = '16'; r.image_settings.color_mode = 'RGBA'; r.filepath = f'{OUT}/{PHASE}.exr'
bpy.ops.render.render(write_still=True)
# ---------- finish: glow round the lights, film curve, soft side edges ----------
im = bpy.data.images.load(r.filepath); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4); col, al = a[..., :3] * EXPO, a[..., 3].clip(0, 1)
def blur(q, s):
    m = int(s * 3); k = np.exp(-np.arange(-m, m + 1) ** 2 / (2 * s * s)); k /= k.sum()
    for ax in (0, 1): q = np.apply_along_axis(lambda v: np.convolve(np.pad(v, m), k, 'valid'), ax, q)
    return q
bloom = np.zeros_like(col)
if NIGHT:
    hot = np.minimum(np.maximum(col - .75, 0), 5)
    for s, k in ((1.3, .3), (5, .16), (16, .10)): bloom += np.stack([blur(hot[..., i], s * PX / 1.) for i in range(3)], -1) * k * NIGHT
curve = lambda x: (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14)
bl = curve(bloom * .8).clip(0, 1); out = np.where(al[..., None] > 1e-4, col / np.maximum(al, 1e-4)[..., None], 0); out = curve((out + bloom / np.maximum(al, .25)[..., None]) * .8).clip(0, 1)
ga = bl.max(-1); A2 = 1 - (1 - al) * (1 - ga); out = np.where(A2[..., None] > 1e-4, (out * al[..., None] + (bl / np.maximum(ga, 1e-4)[..., None]) * (ga * (1 - al))[..., None]) / np.maximum(A2, 1e-4)[..., None], 0)
x = X0 + (np.arange(w) + .5) / PX; f = np.minimum((x + 258) / 230, (2038 - x) / 230).clip(0, 1); A2 = A2 * (f * f * (3 - 2 * f))[None]
srgb = np.where(out <= .0031308, out * 12.92, 1.055 * np.maximum(out, 1e-6) ** (1 / 2.4) - .055)
fin = bpy.data.images.new('fin', w, h, alpha=True); fin.pixels.foreach_set(np.concatenate([srgb, A2[..., None]], -1).astype(np.float32).ravel()); fin.file_format = 'PNG'; fin.filepath_raw = f'{OUT}/{PHASE}.png'; fin.save(); print('done', PHASE, w, h)
