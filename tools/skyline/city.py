# The buildings, left to right. x and heights come from the wire drawing in index.html (height = 240 - y there). Read by skyline.py.
CREAM, WARM = '#d9c9a8', '#ffb45e'
# --- gold twin wings
gold = facade('#a88a56', '#96713a', 2.2, 2.1, .84, .62, .34, '#ffd08a', flood='#ff9a2e', power=.55, reach=50, metal=.4)
bow(18, 88, 90, gold, y=26, d=12, sag=9, roofline=lambda t: 82 + 13 * t, rim='#ffc25a'); bow(72, 151, 96, gold, y=8, d=12, sag=11, roofline=lambda t: 97 - 13 * t, rim='#ffc25a')
box(74, 86, 0, 100, facade('#c9a45a', '#8a6420', flood='#ff9a2e', reach=60, crown='#ffd27a', crownh=3, top=100), y=18, d=14)
box(20, 150, 0, 11, facade('#d8b98a', '#2a2a30', 4, 5, .7, .5, .8, flood='#ffb050'), y=-6, d=14)
box(150, 182, 0, 36, facade('#8fa2b8', '#2a4058', lamp='#cfe2ff', flood='#5a8cff', power=.4), y=22, d=20, deg=14)
# --- the black pyramid, its light, the obelisk and the sphinx
pm = facade('#0e1118', '#10151f', 2.3, 2.2, .86, .8, .1, '#ffd9a0', rough=.05, metal=.2)
import itertools
ap = (243, 62, 73); base = turned(243, 62, 130, 200, 27); base = [(243 + (x - 243) * 1, 62 + (y - 62), 0) for x, y in base]
xs = [p[0] for p in base]; k = 130 / (max(xs) - min(xs)); base = [(243 + (x - 243) * k, 62 + (y - 62) * k, 0) for x, y, _ in base]
for i in range(4):
    a, b = Vector(base[i]), Vector(base[(i + 1) % 4]); l = (b - a).length; h = (Vector(ap) - (a + b) / 2).length
    mesh([a, b, ap], [(0, 1, 2)], [[(0, .02), (l, .02), (l / 2, h)]], pm)
rods([[p, ap] for p in base], .55, plain('#6a707c', .4, glow='#cfe4ff', power=5)); turn(243, 62, [(0, 72), (2.6, 71), (1.4, 75), (0, 75.500)], plain('#ffffff', glow='#eaf4ff', power=40), 12)
prism(turned(315, -4, 6, 6, 12), 0, 41, plain('#c9a878', glow='#ff9a3a', power=.35), taper=.6); prism(turned(315, -4, 3.6, 3.6, 12), 41, 46, plain('#e8c890', .3, .8, '#ffc060', .8), taper=.02)
# --- the castle
box(350, 424, 0, 58, facade('#d9d2c6', '#2a2f3c', 2.7, 2.3, .55, .55, .42, flood='#ffd9a8', power=.35), y=44, d=16, deg=-6)
stone = facade('#e6e0d6', '#20222c', 3.4, 5, .32, .5, .5, flood='#ffe0c0', power=.75, reach=34)
def crenel(x0, x1, z, y, d, mat):
    box(x0, x1, 0, z, mat, y=y, d=d); x = x0
    while x < x1 - 1.4: box(x, x + 1.6, z, z + 2, mat, y=y, d=1.4); x += 3.1
crenel(326, 412, 21, 8, 10, stone); crenel(340, 398, 27, 16, 10, stone)
for i, (a, b, z, c) in enumerate(((328, 340, 44, 0), (346, 357, 58, 1), (364, 377, 70, 0), (384, 395, 58, 1), (400, 412, 46, 0))):
    cx, r, y = (a + b) / 2, (b - a) / 2, (4, 18, 24, 18, 4)[i]; col = ('#2a5bd7', '#c8202f')[c]
    turn(cx, y, [(r * .92, 0), (r * .92, z - 6), (r * 1.14, z - 3), (r * 1.14, z)], stone, 24)
    for q in range(12): w = 2 * math.pi * q / 12; box(cx + r * 1.08 * math.cos(w) - .7, cx + r * 1.08 * math.cos(w) + .7, z, z + 1.6, stone, y=y + r * 1.08 * math.sin(w) - .6, d=1.2)
    turn(cx, y, [(r * 1.05, z), (r * .52, z + 11), (.12, z + 24)], plain(col, .45, glow=col, power=.55), 24); rods([[(cx, y, z + 23), (cx, y, z + 28)]], .22, plain('#ffd54a', .3, 1, '#ffd54a', 1))
# --- little Manhattan
box(436, 453, 0, 64, facade('#8a5446', '#241a1c', 2.6, 2.5, .5, .55, .4, flood='#ff7a50', power=.5, crown='#ffd0a0', crownh=1.4, top=64), y=14, d=14, deg=10)
chr_ = facade('#cfcac0', '#2a2c34', 2.2, 2.4, .5, .62, .4, flood='#fff0d8', power=.5, reach=70); box(452, 472, 0, 80, chr_, y=18, d=16); steel = facade('#b8bcc4', '#e8e4d0', 1.7, 2.4, .6, .5, .85, '#fff2cc', metal=.6, flood='#fff4dc', power=.7)
z = 80
for w, h in ((17, 6), (14, 6), (10.500, 5), (7, 4.500), (4, 4)): box(462 - w / 2, 462 + w / 2, z, z + h, steel, y=26 - w / 2, d=w); z += h
turn(462, 26, [(1.7, z), (.15, 123)], plain('#d8dce4', .2, 1, '#ffffff', .8), 10)
emp = facade('#d2c4a4', '#262830', 1.9, 2.4, .46, .66, .42, flood='#fff0cc', power=.7, reach=90)
for x0, x1, z in ((470, 501, 60), (474, 497, 76), (477, 494, 94), (480, 491, 112)): box(x0, x1, 0, z, emp, y=20 + (x0 - 470) * .6, d=(x1 - x0) * .8)
box(482, 489, 112, 120, plain('#e8dcc0', glow='#fff4d8', power=2.2), y=28, d=7); turn(485.500, 31, [(2.2, 120), (1.5, 125), (.7, 127), (.12, 141)], plain('#dfe3ea', .3, .8, '#ffffff', 1.5), 10)
bri = facade('#b07a52', '#241c1a', 2.4, 2.5, .5, .55, .42, flood='#ffb070', power=.5); box(501, 513, 0, 70, bri, y=16, d=12); box(510, 521, 0, 56, bri, y=22, d=12); box(519, 529, 0, 72, bri, y=12, d=12, deg=-8); prism(turned(524, 18, 7, 7, 0), 72, 80, plain('#5a9a86', .5, .3, '#8affd8', .5), taper=.05)
verd = plain('#7fc0a4', .7, .1, '#7fe8c0', .5); box(526, 537, 0, 13, plain('#cbb894', glow='#ffd8a0', power=.35), y=-8, d=9)
turn(531.500, -3, [(3.2, 13), (2.8, 17), (2.2, 25), (1.7, 30), (.8, 31), (1.1, 33), (.7, 35), (.2, 35.500)], verd, 14); rods([[(532.5, -3, 29), (534.500, -3, 34), (534.800, -3, 40)]], .5, verd); turn(534.800, -3, [(.3, 40), (.9, 41), (.1, 44)], plain('#ffd27a', glow='#ffc23a', power=8), 8)
for i in range(7): a = math.pi * (i / 6); rods([[(531.500, -3, 34.500), (531.500 + 2.3 * math.cos(a), -3, 34.500 + 2.3 * math.sin(a))]], .14, verd)
red = plain('#d0203a', .4, .2, '#ff2a4a', 1.6); tr = [(538 - 100 * t, 2 + 6 * math.sin(t * 9), 17 + 9 * math.sin(t * 3.1) + 7 * math.sin(t * 14) * t) for t in [i / 90 for i in range(91)]]
rods([tr, [(x, y + 1.5, z) for x, y, z in tr]], .32, red); rods([[(438 + 10 * math.sin(a), 4 + a * .6, 24 - 10 * math.cos(a)) for a in [i * .16 for i in range(40)]]], .45, red); rods([[(x, y, z), (x, y, 0)] for x, y, z in tr[::6]], .22, plain('#c8ccd4', .5, .4))
# --- emerald glass, the pale tower with a cut roof
em = facade('#2f7a66', '#1c5a4c', 2.2, 2.2, .86, .74, .3, '#d8ffe8', flood='#12e08a', power=.75, reach=70, metal=.3, band='#3affb0', bandp=21, crown='#6affc0', crownh=2, top=86)
box(556, 586, 0, 86, em, y=14, d=18, deg=-12); bow(546, 566, 82, em, y=8, d=16, sag=-6); box(586, 607, 0, 52, em, y=18, d=20, deg=-18)
box(612, 672, 0, 58, facade('#dcd9e6', '#26304a', 2.5, 2.3, .6, .58, .4, '#ffdca8', flood='#b8c8ff', power=.5), y=24, d=18, deg=9); box(626, 664, 58, 66, facade('#dcd9e6', '#26304a', 2.5, 2.3, crown='#d8e2ff', crownh=1.5, top=8, flood='#b8c8ff', lit=.5), y=28, d=10)
# --- the half-size tower: real lattice
iron = plain('#7a5a38', .5, .5, '#ffa63a', 1.5); L = []; prof = [(24, 0), (17.500, 14), (12.500, 27), (8.6, 44), (6, 60), (4.1, 78), (2.7, 94), (1.7, 106)]
def leg(t):
    for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
        if t <= z1: return r0 + (r1 - r0) * (t - z0) / (z1 - z0)
    return 1.5
zs = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 106]; ey = 10
for za, zb in zip(zs, zs[1:]):
    ra, rb = leg(za), leg(zb); wa, wb = (ra * .34 + .8 if za < 30 else ra), (rb * .34 + .8 if zb < 30 else rb)
    for sx, sy in itertools.product((-1, 1), (-1, 1)):
        P = lambda r, z, i, j: (700 + sx * (r - i), ey + sy * (r - j), z)
        L += [[P(ra, za, 0, 0), P(rb, zb, 0, 0)]]
        if za < 30: L += [[P(ra, za, wa, 0), P(rb, zb, wb, 0)], [P(ra, za, 0, wa), P(rb, zb, 0, wb)], [P(ra, za, 0, 0), P(rb, zb, wb, 0)], [P(ra, za, wa, 0), P(rb, zb, 0, 0)], [P(ra, za, 0, 0), P(rb, zb, 0, wb)], [P(ra, za, 0, 0), P(ra, za, wa, 0)]]
        elif sx < 0: L += [[P(ra, za, 0, 0), P(rb, zb, 2 * rb, 0)], [P(ra, za, 2 * ra, 0), P(rb, zb, 0, 0)], [P(ra, za, 0, 0), P(ra, za, 2 * ra, 0)]]
rods(L, .34, iron); rods([[(700 + s * 16 * math.cos(a), ey - 17, 4 + 17 * math.sin(a)) for a in [i * math.pi / 16 for i in range(17)]] for s in (1,)], .5, iron)
for z, r in ((27, 14.500), (60, 7.500)): prism(turned(700, ey, 2 * r, 2 * r, 0), z, z + 2.2, plain('#8a6a42', .5, .4, '#ffc66a', 2.4))
turn(700, ey, [(2.2, 106), (2, 109), (.4, 111), (.15, 117)], plain('#d8b070', .4, .5, '#ffe0a0', 4), 10)
box(664, 738, 0, 13, facade('#d8ccb4', '#2a2c30', 3.6, 5.500, .55, .6, .75, flood='#ffc880', power=.7), y=34, d=16); prism(turned(722, 42, 26, 12, 0), 13, 20, plain('#4a6a78', .5, .4), taper=.7)
bow(716, 776, 56, facade('#d8cdb8', '#2a2c34', 2.6, 2.4, .5, .6, .42, flood='#ffcf90', power=.45), y=62, d=12, sag=6)
box(743, 760, 0, 60, facade('#a8b4d0', '#1c2a4a', 2.4, 2.3, .8, .6, .35, '#dfe8ff', flood='#5a7aff', power=.6, crown='#9ab8ff', crownh=1.5, top=60), y=24, d=14, deg=12)
rods([[(752, 4, 0), (752, 4, 76)]], .7, plain('#c8a860', .4, .6, '#ffd48a', .6))
bal = [(13.2 * math.sin(a), 87 - 13.2 * math.cos(a)) for a in [i * math.pi / 14 for i in range(15)]]
turn(752, 4, bal, plain('#2456d0', .35, glow='#2a6aff', power=.8), 32); turn(752, 4, [(13.4, 84.500), (13.7, 86), (13.7, 88), (13.4, 89.500)], plain('#ffd23a', .4, glow='#ffc23a', power=2.4), 32); turn(752, 4, [(9.6, 77.500), (10, 78)], plain('#ffd23a', glow='#ffc23a', power=2), 32)
for i in range(12): a = i * math.pi / 6; turn(752 + 11.3 * math.cos(a), 4 + 11.3 * math.sin(a), [(0, 93), (1, 94), (0, 95)], plain('#ffd23a', glow='#ffd23a', power=3), 8)
# --- the lake hotel
bel = dict(wall='#dcc79c', glass='#33302c', pu=2.5, pv=2.3, fu=.5, fv=.58, lit=.46, lamp='#ffc27a', flood='#ffb45e', power=.62, reach=70)
bow(778, 902, 60, facade(**bel), y=30, d=14, sag=16, roofline=lambda t: 50 + 26 * math.sin(math.pi * t) ** .8, rim='#ffd08a')
box(818, 862, 0, 80, facade(**bel, crown='#ffe0a8', crownh=1.6, top=80), y=36, d=16); box(832, 848, 0, 87, facade(**bel), y=33, d=16); turn(840, 41, [(6.500, 87), (6.500, 90), (5.4, 92.500), (3, 95), (.4, 96.500), (.2, 100)], plain('#8fb0a0', .4, .4, '#ffe0a0', .8), 20)
box(784, 898, 0, 9, facade('#e0cba0', '#3a3028', 3.4, 7, .55, .7, .9, flood='#ffc070', power=.9), y=12, d=10)
# --- leaning pink towers, blue curves
pink = facade('#6e4a5c', '#4a3044', 2.3, 2.2, .88, .7, .34, '#ffd0dc', flood='#ff2a78', power=.7, reach=80, metal=.3)
for x0, x1, za, zb, y, dg in ((916, 942, 113, 98, 14, 0), (939, 963, 96, 111, 6, 0)): prism(turned((x0 + x1) / 2, y + 9, x1 - x0, 16, dg), 0, za, pink, z1b=zb)
rods([[(916, 13.500, 0), (916, 13.500, 113), (942, 13.500, 98)], [(963, 5.500, 0), (963, 5.500, 111), (939, 5.500, 96)]], .5, plain('#ff8ab0', glow='#ff3f86', power=5))
blue = facade('#6f8cae', '#2c5478', 2.4, 2.1, .9, .74, .3, '#ffe2b8', flood='#3a8cff', power=.35, reach=60, metal=.5, rough=.04)
bow(973, 1006, 100, blue, y=26, d=12, sag=-7, roofline=lambda t: 87 + 20 * math.sin(t * 2.1), rim='#a8d8ff'); bow(999, 1035, 100, blue, y=8, d=12, sag=8, roofline=lambda t: 87 + 20 * math.sin((1 - t) * 2.1 + .1), rim='#a8d8ff')
# --- marble halls
cae = dict(wall='#e4dac6', glass='#2e3038', pu=2.4, pv=2.4, fu=.5, fv=.6, lit=.46, lamp='#ffca8a', flood='#ffc98a', power=.62, reach=90)
box(1048, 1100, 0, 98, facade(**cae, crown='#fff0d0', crownh=1.5, top=98), y=24, d=18, deg=-5); box(1056, 1093, 98, 109, facade(**cae), y=27, d=12); box(1064, 1090, 109, 120, facade(**cae, band=None, crown='#fff0d0', crownh=1.5, top=11), y=29, d=9); prism([(1062, 28), (1092, 28), (1092, 39), (1062, 39)], 120, 124, plain('#e8dec8', glow='#ffe0b0', power=.7), taper=.7)
box(1106, 1140, 0, 66, facade(**cae, crown='#fff0d0', crownh=1.3, top=66), y=32, d=18, deg=11)
white = plain('#ece4d4', .6, glow='#ffd8a0', power=.45); box(1052, 1130, 0, 3, white, y=-2, d=14); box(1052, 1130, 17, 21, white, y=-2, d=14); box(1056, 1126, 2, 17, plain('#6a5a48', glow='#ff9a4a', power=.9), y=9, d=3); [turn(1055 + i * 6.55, 1, [(1.15, 3), (.95, 17)], white, 12) for i in range(12)]
prism([(1070, -2), (1112, -2), (1112, 10), (1070, 10)], 21, 30, white, taper=.12)
# --- the bell tower
bri2 = facade('#a8684c', '#3a1c14', 5, 40, .12, .97, 0, flood='#ff8a50', power=.95, reach=140); box(1146, 1166, 0, 98, bri2, y=2, d=20); box(1144.500, 1167.500, 98, 101, white, y=.5, d=23); box(1149, 1163, 101, 116, plain('#4a3020', glow='#ffb060', power=1.6), y=5, d=14)
[box(x - 1.1, x + 1.1, 101, 116, white, y=1.2, d=2.2) for x in (1147.500, 1153, 1159, 1164.500)]; box(1144.500, 1167.500, 116, 121, white, y=.5, d=23); prism([(1146, 2), (1166, 2), (1166, 22), (1146, 22)], 121, 151, plain('#3f8a72', .5, .2, '#5affc0', .5), taper=.03); turn(1156, 12, [(.9, 150), (1.3, 152), (.2, 155), (.12, 162)], plain('#ffd54a', .25, 1, '#ffd54a', 3), 10)
box(1168, 1190, 0, 40, facade('#d8b898', '#2c2824', 2.6, 2.5, .5, .6, .5, flood='#ffb080', power=.6), y=22, d=16)
# --- the Sphere (its eye is drawn live on top)
def orb():
    n = Nodes('orb'); u, v, _ = n.uv(); g = n.geo(); k = n.noise(g['Position'], .035, 2)
    d = n.math('MULTIPLY', n.math('LESS_THAN', n.math('FRACT', n.math('DIVIDE', u, 1.1)), .72), n.math('LESS_THAN', n.math('FRACT', n.math('DIVIDE', v, 1.1)), .72)); face = n.math('POWER', n.math('MAXIMUM', 0, n.dot(g['Normal'], (-.35, -.85, .4))), 1.4)
    c = n.mix(n.math('MULTIPLY', n.math('SUBTRACT', k, .3), 2.5), rgb('#3a1ac8'), rgb('#2a8cff'))
    n.set(Base_Color=rgb('#0c1030'), Roughness=.3, Emission_Color=c, Emission_Strength=n.math('MULTIPLY', n.math('ADD', .35, n.math('MULTIPLY', d, .65)), n.math('MULTIPLY', n.math('ADD', .25, n.math('MULTIPLY', face, 1.3)), .5 + .7 * NIGHT))); return n.m
ball = [(50 * math.cos(a), 6 + 62 * math.sin(a)) for a in [-.1 + i * (math.pi / 2 + .1) / 24 for i in range(25)]]
turn(1236, 50, ball, orb(), 72); turn(1236, 50, [(52, 0), (52, 5), (50, 7)], plain('#20222c', .5, .4, '#6fa8ff', .6), 48)
# --- the bronze pair and the tall blue one
bro = dict(wall='#7e6048', glass='#5e4230', pu=2.3, pv=2.2, fu=.94, fv=.68, lit=.36, lamp='#ffcf98', flood='#ff9a50', power=.35, reach=60, metal=.5, rough=.05)
bow(1294, 1394, 118, facade(**bro), y=30, d=14, sag=22, roofline=lambda t: 112 + 12 * math.sin(math.pi * (.12 + .76 * t)), seg=34, rim='#ffd8a0'); bow(1374, 1442, 104, facade(**bro), y=6, d=13, sag=15, roofline=lambda t: 99 + 7 * math.sin(math.pi * t), seg=28, rim='#ffd8a0')
box(1300, 1438, 0, 9, facade('#a87a52', '#3a2a20', 3.6, 7, .6, .7, .85, flood='#ffb070', power=.8), y=-4, d=12)
fon = facade('#6a86ac', '#2c4c78', 2.3, 2.2, .92, .74, .3, '#dcecff', flood='#2a7aff', power=.6, reach=90, metal=.5, band='#4a9aff', bandp=33, rough=.04)
bow(1460, 1522, 130, fon, y=20, d=16, sag=-9, roofline=lambda t: 140 - 34 * abs(2 * t - 1) ** 3.2, seg=30, rim='#8ac4ff'); box(1452, 1530, 0, 14, facade('#a8b8d0', '#22304a', 3.6, 6, .7, .6, .7, '#dcecff', flood='#5a9aff', power=.8), y=2, d=14)
# --- the needle
con = plain('#e6e2da', .6, glow='#c8b8ff', power=.34)
for i in range(3): a = math.pi / 2 + i * 2.094; rods([[(1712 + 13 * math.cos(a), 12 + 13 * math.sin(a), 0), (1712 + 5.500 * math.cos(a), 12 + 5.500 * math.sin(a), 80), (1712 + 4.2 * math.cos(a), 12 + 4.2 * math.sin(a), 150)]], 2.1, con)
turn(1712, 12, [(5, 0), (3.4, 80), (3.2, 150)], con, 20)
pod = facade('#d8d8de', '#141c30', 2.2, 3.4, .86, .6, .9, '#ffdca0', flood='#c8b8ff', power=.5)
turn(1712, 12, [(4, 142), (13, 149), (24, 152)], con, 40); turn(1712, 12, [(24, 152), (26, 156), (25.500, 159)], pod, 40); turn(1712, 12, [(26, 155.500), (26.6, 156), (26, 156.500)], plain('#ff5ab0', glow='#ff3fa0', power=6), 40); turn(1712, 12, [(25.500, 159), (20, 162.500), (14, 164), (11, 164.500)], con, 40)
turn(1712, 12, [(11, 164.500), (11.4, 170), (11, 176)], pod, 28); turn(1712, 12, [(11.200, 176), (6, 177), (6, 184), (3, 185), (1.5, 190), (1.1, 198), (.4, 205)], plain('#c4685c', .5, glow='#ff4a5a', power=.8), 16); turn(1712, 12, [(0, 204.500), (1.5, 206), (0, 207.500)], plain('#ff4040', glow='#ff2020', power=20), 10)
box(1690, 1772, 0, 34, facade('#d8c8c0', '#26283a', 2.6, 2.4, .5, .6, .42, flood='#ff9ad0', power=.5), y=48, d=16, deg=7)
# --- where the wheel stands
box(1540, 1664, 0, 10, facade('#8a7a90', '#26222e', 3, 4.500, .7, .6, .75, '#ffd0a0', flood='#c06cff', power=.7), y=34, d=16); steelw = plain('#e8e4f0', .4, .5, '#ffd58a', .7); rods([[(1600, 6, 52), (1600 + s * w, 6 + w * .3, 0)] for s in (-1, 1) for w in (10, 21)], .9, steelw)
# ---------- the city behind: the wire drawing's back row, given depth ----------
BACK = [(-10,12,201),(8,41,162),(38,66,190),(64,98,179),(103,136,200),(133,156,173),(161,191,197),(193,224,193),(260,278,192),(286,315,176),(321,342,178),(347,368,160),(391,421,171),(420,438,184),(508,528,196),(534,552,171),(557,588,169),(585,621,194),(619,644,209),(650,671,161),(667,689,170),(686,714,168),(718,736,164),(741,769,185),(766,791,188),(798,829,159),(829,847,172),(854,875,164),(874,901,185),(901,933,163),(932,959,198),(966,1003,176),(1008,1035,154),(1036,1055,160),(1071,1104,202),(1102,1126,203),(1133,1160,207),(1162,1198,190),(1280,1299,192),(1299,1324,178),(1327,1347,201),(1343,1361,168),(1364,1399,168),(1406,1424,159),(1422,1460,195),(1467,1485,171),(1489,1525,209),(1530,1549,186),(1553,1569,196),(1572,1600,187),(1608,1640,164),(1643,1662,176),(1662,1678,173),(1678,1696,160),(1737,1759,196),(1764,1801,160)]
walls = ['#b8aa94', '#9aa2ae', '#c4b49a', '#8a7a6c', '#a8a0a8', '#7c8898']; glows = ['#ff5ab0', '#ffb060', '#6a8cff', '#ffb060', '#b060ff', '#ffc890']
def filler(x0, x1, z, y):
    i = R.randrange(6); box(x0, x1, 0, max(6, z), facade(walls[i], ('#22303c', '#1c2838', '#2c2a30')[i % 3], R.choice((2.2, 2.6, 3)), 2.3, R.choice((.5, .6, .86)), .58, R.choice((.2, .3, .42)), R.choice(('#ffc98a', '#ffdcb0', '#e4ecff')), flood=glows[i], power=R.choice((.12, .25, .5)), reach=26, crown=R.choice((None, None, glows[i])), crownh=1.3, top=max(6, z)), y=y, d=16, deg=R.uniform(-28, 28))
for x0, x1, y in BACK: q = R.uniform(90, 190); filler(x0, x1, (240 - y) * .92 - q * .07, q)
for i in range(330): # lower and further out, all the way past both edges
    x = R.uniform(-420, 2200); q = R.uniform(210, 460); w = R.uniform(9, 34); edge = max(0, -x, x - 1780) / 420; filler(x, x + w, R.uniform(5, 24) * (1 - .6 * min(1, edge)), q)
for i in range(60): x = R.choice((R.uniform(-330, 0), R.uniform(1775, 2100))); e = max(-x, x - 1775) / 330; w = R.uniform(14, 34); filler(x, x + w, R.uniform(10, 42) * (1 - .75 * e), R.uniform(20, 150))
# ---------- street level: signs, palms ----------
for x, h, a, b in ((104, 30, '#ffb020', '#ff3a6a'), (300, 26, '#3ad0ff', '#7a3aff'), (424, 34, '#ff2a4a', '#ffd23a'), (606, 30, '#12e08a', '#2a6aff'), (664, 24, '#ff7a2a', '#ff2a8a'), (774, 27, '#ff3aa0', '#6a3aff'), (908, 38, '#ff2a78', '#3a7aff'), (966, 28, '#b03aff', '#3ae0ff'), (1042, 33, '#ffb03a', '#ff4a2a'), (1137, 30, '#ff4a8a', '#ffd23a'), (1174, 27, '#3a8aff', '#ff3ac0'), (1290, 29, '#ff8a3a', '#ff2a5a'), (1446, 36, '#ff9a3a', '#ff3a8a'), (1532, 32, '#3ae0ff', '#3a5aff'), (1672, 34, '#ff3aa0', '#ffb03a'), (1744, 26, '#ffd23a', '#ff3a3a')):
    box(x - 4, x + 4, h * .45, h, screen(a, b), y=-14, d=2.4); box(x - 1.2, x + 1.2, 0, h * .45, plain('#3a3a44', .5, .6), y=-13.500, d=1.4); box(x - 4.500, x + 4.500, h, h + 1, plain('#ffffff', glow=a, power=6), y=-14.300, d=3)
for x, w, z, a, b, y in ((560, 13, 30, '#12e08a', '#e8ff3a', 13), (946, 11, 64, '#ff2a78', '#7a3aff', 5.500), (1500, 20, 40, '#2a7aff', '#b03aff', 8), (1016, 13, 20, '#3a9aff', '#ff3ac0', -2)): box(x - w / 2, x + w / 2, z - w * .9, z, screen(a, b, 2.2), y=y - 4, d=2)
trunk, leaf = plain('#6a4a34', .9), plain('#3a6a34', .7, glow='#5aa03a', power=.1); T, F1 = [], []
for i in range(150):
    x, y = R.uniform(-240, 2020), R.uniform(-26, -4); h = R.uniform(8, 14); b = R.uniform(-.8, .8); T.append([(x, y, 0), (x + b * .4, y, h * .6), (x + b, y, h)])
    for q in range(11): a = q * .571 + i; r = R.uniform(3, 4.4); F1.append([(x + b, y, h), (x + b + r * .55 * math.cos(a), y + r * .55 * math.sin(a), h + 1.2), (x + b + r * math.cos(a), y + r * math.sin(a), h - R.uniform(.4, 1.8))])
rods(T, .36, trunk); rods(F1, .3, leaf)
bush = plain('#2e5230', .9, glow='#4a8a3a', power=.05)
for i in range(420): x = R.uniform(-300, 2080); r = R.uniform(1.5, 3.4); turn(x, R.uniform(-24, 0), [(r, 0), (r * .9, r * .6), (r * .4, r), (0, r * 1.05)], bush, 8)
