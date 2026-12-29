#!/usr/bin/env python3
"""The band. Writes each tune as MIDI, plays it on sampled instruments (FluidSynth + FluidR3 GM, MIT licence) and
encodes snd/*.mp3. Every dance tune is written against the dance's own clock (seconds since the line formed): the
pulses below are the ones DANCES in js/flock.js moves the birds by.   python3 -I tools/music/score.py [name ...]"""
import math, os, random, re, struct, subprocess, sys, tempfile
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SF2 = os.environ.get('SF2', '/usr/share/sounds/sf2/FluidR3_GM.sf2')
FLUIDSYNTH, FFMPEG = os.environ.get('FLUIDSYNTH', 'fluidsynth'), os.environ.get('FFMPEG', 'ffmpeg')
PI = math.pi
DANCE = 12.0      # js/flock.js ends a line at 12 s
TAIL = 1.2

STEP = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def key(n):
    if isinstance(n, int): return n
    m = re.match(r'^([A-G])(#|b)?(-?\d)$', n)
    return STEP[m[1]] + {'#': 1, 'b': -1, None: 0}[m[2]] + (int(m[3]) + 1) * 12

def tune(s):
    """'C5 - D5 .' -> [(note, start, length)], size. '-' holds, '.' rests."""
    out, at = [], 0
    for w in s.split():
        if w == '-' and out: out[-1][2] += 1
        elif w not in '.-': out.append([w, at, 1])
        at += 1
    return out, at

class Song:
    def __init__(self, seed=1):
        self.ev, self.chans, self.rnd = [], {}, random.Random(seed)
    def part(self, name, program, vol=100, pan=64, reverb=50):
        c = len(self.chans); c += c >= 9
        self.chans[name] = c
        for b in ([0xC0 | c, program], [0xB0 | c, 7, vol], [0xB0 | c, 10, pan], [0xB0 | c, 91, reverb]):
            self.ev.append((0, 0, bytes(b)))
    def note(self, part, n, t, dur, vel=90):
        c = 9 if part == 'drums' else self.chans[part]
        # a player is never dead on the beat or equally loud twice
        t = max(0, t + self.rnd.uniform(-.006, .006)); v = max(1, min(127, int(vel + self.rnd.uniform(-6, 6))))
        self.ev.append((t, 2, bytes([0x90 | c, key(n), v]))); self.ev.append((t + dur, 1, bytes([0x80 | c, key(n), 0])))
    def chord(self, part, notes, t, dur, vel=70, spread=0):
        for i, n in enumerate(notes): self.note(part, n, t + i * spread, dur, vel)
    def hit(self, n, t, vel=90): self.note('drums', n, t, .2, vel)
    def melody(self, part, notes, step, off=0, end=DANCE, vel=92, up=0, legato=.95, when=None):
        seq, size = tune(notes)
        for k in range(int((end - off) / step / size) + 2):
            for n, at, length in seq:
                t = off + (k * size + at) * step
                if t < end - .02 and (not when or when(t)): self.note(part, key(n) + up, t, min(length * step * legato, end - t), vel)
    def midi(self, path, length):
        self.ev.append((length, 3, b'\xff\x2f\x00'))
        data, last = bytearray(b'\x00\xff\x51\x03\x0f\x42\x40'), 0      # 60 bpm and 1000 ticks a beat: a tick is a millisecond
        for t, _, b in sorted(self.ev, key=lambda e: (round(e[0] * 1000), e[1])):
            d = round(t * 1000) - last; last += d
            v = [d & 127]
            while d > 127: d >>= 7; v.append((d & 127) | 128)
            data += bytes(reversed(v)) + b
        open(path, 'wb').write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, 1000) + b'MTrk' + struct.pack('>I', len(data)) + data)

def every(step, off=0, end=DANCE):
    k = 0
    while off + k * step < end - .02:
        yield k, off + k * step
        k += 1

KICK, STICK, SNARE, CLAP, LOWTOM, HAT, MIDTOM, OPENHAT, HITOM, CRASH, RIDE, TAMB, COWBELL, MARACAS, CLAVES, BLOCK = 36, 37, 38, 39, 45, 42, 47, 46, 50, 49, 51, 54, 56, 70, 75, 76
CHORD = {'G': ['B3', 'D4', 'G4'], 'C': ['C4', 'E4', 'G4'], 'D': ['A3', 'D4', 'F#4'], 'D7': ['C4', 'D4', 'F#4'],
         'A7': ['C#4', 'E4', 'G4'], 'Am': ['C4', 'E4', 'A4']}
ROOTS = {'G': ('G2', 'D2'), 'C': ('C3', 'G2'), 'D': ('D3', 'A2'), 'D7': ('D3', 'A2'), 'A7': ('A2', 'E2'), 'Am': ('A2', 'E2')}

def kick(s):
    b = 1 / 2.6
    s.part('tpt', 56, 100, 54); s.part('brass', 61, 92, 76); s.part('bones', 57, 80, 40); s.part('tuba', 58, 105); s.part('sax', 65, 70, 90)
    show = 'G4 A4 B4 D5 E5 - D5 . C5 D5 E5 G5 F#5 - D5 . G4 A4 B4 D5 G5 - E5 . F#5 E5 D5 B4 G4 - G5 .'
    s.melody('tpt', show, b / 2, b / 2, vel=100, legato=.85); s.melody('brass', show, b / 2, b / 2, vel=78, up=-12, legato=.85)
    s.melody('sax', show, b / 2, b / 2 , vel=60, legato=.8, when=lambda t: t > 6)
    bars = ['G', 'C', 'G', 'D7']
    for k, t in every(b, b / 2):
        c = bars[(k // 4) % 4]
        s.note('tuba', ROOTS[c][k % 2], t, b * .6, 100); s.chord('bones', CHORD[c], t + b / 2, b * .25, 66)
        s.hit(KICK, t, 100); s.hit(HAT, t + b / 2, 60)
        if k % 2: s.hit(SNARE, t, 95); s.hit(TAMB, t, 70)
        if k % 8 == 0: s.hit(CRASH, t, 80)
        if k % 16 == 15:
            for i in range(4): s.hit(SNARE, t + i * b / 4, 60 + i * 12)

def cancan(s):
    b = 1 / 3.2
    s.part('vln', 48, 115, 50); s.part('picc', 72, 72, 80); s.part('tpt', 56, 82, 70); s.part('horns', 60, 80, 40); s.part('tuba', 58, 105)
    galop = 'D4 - - - E4 G4 F#4 E4 A4 - A4 - A4 B4 F#4 G4 E4 - E4 - E4 G4 F#4 E4 D4 D5 C#5 B4 A4 G4 F#4 E4'
    s.melody('vln', galop, b / 2, b / 2, vel=104, up=12, legato=.8); s.melody('picc', galop, b / 2, b / 2, vel=70, up=24, legato=.6)
    s.melody('tpt', galop, b / 2, b / 2, vel=86, legato=.7, when=lambda t: t > 5)
    bars = ['D', 'A7', 'D', 'D', 'A7', 'A7', 'D', 'A7']
    for k, t in every(b, b / 2):
        c = bars[(k // 2) % 8]
        s.note('tuba', ROOTS[c][k % 2], t, b * .6, 102); s.chord('horns', CHORD[c], t + b / 2, b * .25, 72)
        s.hit(KICK, t, 96); s.hit(SNARE, t + b / 2, 76)
        if k % 16 == 0: s.hit(CRASH, t, 92)

def jig(s):
    b = 1 / 4.4; e = b * 2 / 3
    s.part('fiddle', 110, 112, 48); s.part('flute', 73, 78, 82); s.part('gtr', 25, 85, 36); s.part('acc', 21, 62, 88); s.part('bass', 32, 110)
    reel = ('B4 G4 G4 D4 G4 G4 B4 G4 B4 D5 C5 B4 C5 A4 A4 E4 A4 A4 C5 A4 C5 E5 D5 C5 '
            'B4 G4 G4 D4 G4 G4 B4 G4 B4 D5 C5 B4 C5 B4 C5 A4 D5 C5 B4 - G4 G4 - .')
    s.melody('fiddle', reel, e, b / 2, vel=100, up=12, legato=.9)
    s.melody('flute', reel, e, b / 2, vel=72, up=12, legato=.8, when=lambda t: t > 7.3)
    bars = ['G', 'G', 'G', 'G', 'Am', 'Am', 'Am', 'Am', 'G', 'G', 'G', 'G', 'C', 'D', 'G', 'G']
    for k, t in every(3 * e, b / 2):
        c = bars[k % 16]
        s.note('bass', ROOTS[c][k % 2], t, e * 2, 96); s.chord('gtr', CHORD[c], t + e, e * .8, 62, .008); s.chord('gtr', CHORD[c], t + 2 * e, e * .8, 74, .008)
        if k % 2 == 0: s.chord('acc', CHORD[c], t, 6 * e * .9, 52)
    for k, t in every(b, b / 2):
        s.hit(LOWTOM if k % 2 == 0 else TAMB, t, 82 if k % 2 == 0 else 62)
        if k % 8 == 4: s.hit(CLAP, t, 66)

def wave(s):
    s.part('str', 49, 100, 64, 80); s.part('harp', 46, 110, 40, 80); s.part('bells', 9, 90, 80, 80); s.part('mar', 12, 100, 54); s.part('timp', 47, 100); s.part('bass', 32, 100)
    prog = [['C3', 'G3', 'E4', 'C5'], ['A2', 'E3', 'C4', 'A4'], ['F2', 'C3', 'A3', 'F4'], ['G2', 'D3', 'B3', 'G4']]
    scale = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6']
    for k, t in every(1.9, .5):
        c = prog[k % 4]
        s.chord('str', c[1:], t, 1.85, 66); s.note('bass', c[0], t, 1.6, 92); s.note('timp', c[0], t, .8, 70)
        for i in range(12): s.note('harp', key(c[1 + i % 3]) + 12 * (i // 3), t - .45 + i * .036, .5, 44 + i * 4)
        for side, n in enumerate((4, 3)):
            for i in range(n):
                at = t + (i - (n if side else 0)) * .09
                s.note('mar', scale[i + 2 * side], at, .4, 88); s.note('bells', scale[i + 2 * side], at, .6, 48)
        s.hit(CRASH, t + .25, 52)
    for k, t in every(.475, .025):
        s.hit(MARACAS, t, 62 if k % 2 == 0 else 42)
        if k % 4 == 0: s.hit(KICK, t, 72)
        if k % 4 == 2: s.hit(STICK, t, 58)

def twist(s):
    b = PI / 6.9
    s.part('sax', 66, 105, 72); s.part('piano', 0, 92, 44); s.part('organ', 16, 55, 90); s.part('bass', 33, 112); s.part('gtr', 27, 70, 30)
    walk = 'C2 E2 G2 A2 A#2 A2 G2 E2 C2 E2 G2 A2 A#2 A2 G2 E2 F2 A2 C3 D3 D#3 D3 C3 A2 C2 E2 G2 A2 A#2 A2 G2 E2'
    s.melody('bass', walk, b / 2, vel=100, legato=.8)
    s.melody('sax', 'G4 . A#4 C5 - . C5 A#4 G4 - . . . . . . G4 . A#4 C5 - . D#5 D5 C5 - A#4 G4 - . . .', b / 2, vel=104, legato=.9)
    for k, t in every(b):
        f = (k // 4) % 8 in (4, 5)
        ch = ['A3', 'C4', 'D#4', 'F4'] if f else ['G3', 'A#3', 'C4', 'E4']
        s.chord('gtr', ch, t + b * .66, b * .2, 48)
        if k % 2: s.chord('piano', ch, t, b * .4, 86); s.hit(SNARE, t, 104); s.hit(CLAP, t, 60)
        else: s.hit(KICK, t, 106); s.chord('piano', ch, t, b * .2, 56)
        s.hit(RIDE, t, 72); s.hit(RIDE, t + b * .66, 50)
        if k % 8 == 0: s.chord('organ', ch, t, b * 8 * .95, 56)

def jump(s):
    b = 1 / 1.6
    s.part('bass', 38, 112); s.part('brass', 61, 108, 70); s.part('bari', 67, 90, 44); s.part('org', 18, 66, 80); s.part('ep', 4, 80, 38)
    for k, t in every(b):
        low = ['A1', 'A1', 'C2', 'D2'][k % 4]
        s.note('bass', low, t, b * .45, 110); s.note('bass', key(low) + 12, t + b * .75, b * .2, 84)
        s.hit(KICK, t, 118); s.hit(KICK, t + b * .75, 70); s.hit(SNARE, t + b / 2, 108); s.hit(CLAP, t + b / 2, 96)
        for i in range(4): s.hit(HAT, t + i * b / 4, 76 if i % 2 == 0 else 48)
        if k % 2: s.chord('ep', ['E4', 'G4', 'C5'], t + b * .25, b * .3, 70)
        if k % 8 == 0: s.hit(CRASH, t, 96)
    s.melody('brass', 'A4 . A4 . C5 . A4 . . . . . D5 C5 A4 . A4 . A4 . C5 . E5 - . . D5 C5 A4 - . .', b / 4, vel=104, legato=.8)
    s.melody('bari', 'A2 . A2 . C3 . A2 . . . . . D3 C3 A2 . A2 . A2 . C3 . E3 - . . D3 C3 A2 - . .', b / 4, vel=92, legato=.8)
    for k, t in every(b * 4, b * 2): s.chord('org', ['A3', 'C4', 'E4'], t, b * 1.8, 58)

def bang(s):
    b = PI / 7
    s.part('dist', 30, 92, 34, 40); s.part('over', 29, 92, 94, 40); s.part('lead', 30, 84, 64, 70); s.part('bass', 34, 118)
    riff = ['E2', 'E2', 'G2', 'E2', 'E2', 'A2', 'E2', 'A#2', 'E2', 'E2', 'G2', 'E2', 'D3', 'D3', 'C3', 'C3']
    for k, t in every(b / 2):
        r = key(riff[((k - 1) // 2) % 16])
        hard = k % 2 == 1
        for p in ('dist', 'over'): s.chord(p, [r, r + 7, r + 12], t, b / 2 * (.9 if hard else .55), 104 if hard else 72)
        s.note('bass', r - 12, t, b / 2 * .85, 110 if hard else 88)
        s.hit(HAT, t, 70)
    for k, t in every(b, b / 2):
        s.hit(SNARE if k % 2 else KICK, t, 120)
        if k % 2 == 0: s.hit(KICK, t + b / 2, 90)
        if k % 8 == 0: s.hit(CRASH, t, 110)
        if k % 8 == 7:
            for i, d in enumerate((HITOM, HITOM, MIDTOM, LOWTOM)): s.hit(d, t + i * b / 4, 104)
    s.melody('lead', '. . . . . . . . E5 - G5 A5 A#5 A5 G5 E5', b / 2, b / 2, vel=96, when=lambda t: t > 3.5)

def chicken(s):
    s.part('acc', 21, 112, 56); s.part('clar', 71, 96, 80); s.part('tuba', 58, 110); s.part('tpt', 56, 90, 40); s.part('bjo', 105, 70, 90)
    part = lambda t: int(t / 1.3 + 1e-6) % 3
    cluck = 'C5 C5 D5 D5 A4 A4 G4 . C5 C5 D5 D5 E5 - C5 .'
    s.melody('acc', cluck, PI / 12, PI / 24, vel=100, legato=.55, when=lambda t: part(t) == 0)
    s.melody('clar', cluck, PI / 12, PI / 24, vel=80, up=12, legato=.45, when=lambda t: part(t) == 0)
    for k, t in every(PI / 9):
        if part(t) == 1: s.note('tpt', ['C5', 'E5', 'G5', 'C6'][k % 4], t, .2, 100); s.note('acc', ['E4', 'G4', 'C5', 'E5'][k % 4], t, .25, 84); s.hit(CLAP, t, 92)
    for k, t in every(PI / 28):
        if part(t) == 2: s.note('clar', 'G5' if k % 2 else 'A5', t, .11, 84); s.hit(BLOCK, t, 70 if k % 2 else 90)
    for k, t in every(1.3 / 4):
        f = part(t) == 2
        ch = ['B3', 'D4', 'F4'] if f else ['C4', 'E4', 'G4']
        if k % 2 == 0: s.note('tuba', ('D2' if k % 4 else 'G2') if f else ('G2' if k % 4 else 'C3'), t, .2, 104); s.hit(KICK, t, 90)
        else: s.chord('bjo', ch, t, .12, 70); s.hit(SNARE, t, 66)

def conga(s):
    b = PI / 5.2
    s.part('tpt', 56, 100, 50); s.part('bone', 57, 82, 82); s.part('piano', 0, 92, 36); s.part('bass', 32, 116)
    mel = 'C5 . E5 . G5 . A5 - . . G5 . E5 . C5 - D5 . F5 . A5 . B5 - . . A5 . F5 . G5 -'
    s.melody('tpt', mel, b / 4, vel=102, legato=.85); s.melody('bone', mel, b / 4, vel=76, up=-12, legato=.85)
    montuno = ['C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'A4', 'G4', 'D4', 'F4', 'A4', 'D5', 'A4', 'F4', 'B4', 'G4']
    for k, t in every(b / 2):
        s.note('piano', montuno[k % 16], t, b * .35, 82); s.note('piano', key(montuno[k % 16]) + 12, t, b * .35, 62)
        s.hit([62, 63, 64, 63][k % 4], t, 84); s.hit(MARACAS, t, 60); s.hit(MARACAS, t + b / 4, 42)
    for k, t in every(b):
        s.note('bass', ['C2', 'G2', 'D2', 'G2'][(k % 4)], t, b * .7, 104); s.hit(COWBELL, t, 66)
        s.hit(KICK, t, 112 if k % 4 == 3 else 74)
        if k % 4 == 3: s.hit(CLAP, t, 100); s.hit(65, t + b / 2, 90)
    for k, t in every(b / 2):
        if k % 16 in (0, 3, 6, 10, 12): s.hit(CLAVES, t, 76)

def dragon(s):
    b = PI / 5.2
    s.part('dizi', 77, 108, 58, 80); s.part('koto', 107, 100, 84, 70); s.part('pipa', 106, 80, 40, 70); s.part('taiko', 116, 120); s.part('gong', 14, 80, 64, 100); s.part('str', 48, 70, 64, 80)
    mel = 'A4 - C5 D5 E5 - G5 E5 D5 - E5 D5 C5 - A4 - G4 - A4 C5 D5 - E5 D5 C5 D5 C5 A4 A4 - - .'
    s.melody('dizi', mel, b / 2, vel=104, up=12); s.melody('koto', mel, b / 2, vel=82)
    for k, t in every(b / 2):
        s.note('pipa', ['A3', 'E4', 'A4', 'E4'][k % 4], t, b * .3, 66)
    for k, t in every(b):
        s.note('taiko', 'A2' if k % 2 == 0 else 'E2', t, b * .8, 116)
        if k % 4 == 3: s.note('taiko', 'A2', t + b / 2, b * .4, 96)
        s.hit(BLOCK, t + b / 2, 72)
        if k % 8 == 0: s.note('gong', 'A2', t, 3, 100); s.hit(CRASH, t, 78); s.chord('str', ['A2', 'E3', 'A3'], t, b * 7.6, 60)

def parade(s):
    b = PI / 5.2
    s.part('tpt', 56, 105, 52); s.part('picc', 72, 68, 84); s.part('brass', 61, 76, 36); s.part('bones', 57, 84, 90); s.part('tuba', 58, 112); s.part('bells', 9, 62, 70)
    mel = 'C5 - E5 G5 C6 - G5 - A5 - F5 A5 G5 - - . F5 - D5 F5 E5 - G5 - D5 E5 F5 D5 C5 - - .'
    s.melody('tpt', mel, b / 4, vel=104, legato=.8); s.melody('picc', mel, b / 4, vel=72, up=12, legato=.6); s.melody('bells', mel, b / 4, vel=56, when=lambda t: t > 5)
    bars = ['C', 'C', 'C', 'C', 'C', 'C', 'G', 'G', 'G', 'G', 'C', 'C', 'G', 'G', 'C', 'C']
    for k, t in every(b / 2):
        c = bars[(k // 2) % 16]
        if k % 2 == 0: s.note('tuba', ROOTS[c][(k // 2) % 2], t, b * .55, 106); s.hit(KICK, t, 100); s.chord('brass', CHORD[c], t, b * .3, 58)
        else: s.chord('bones', CHORD[c], t, b * .22, 70)
        s.hit(SNARE, t, 88 if k % 4 == 2 else 58)
        if k % 8 >= 6: s.hit(SNARE, t + b / 4, 52)
        if k % 16 == 0: s.hit(CRASH, t, 90)

def heart(s):
    b = .3
    s.part('flute', 73, 100, 60, 90); s.part('cel', 8, 78, 80, 90); s.part('str', 49, 84, 60, 90); s.part('harp', 46, 100, 40, 80); s.part('bass', 32, 96)
    mel = 'E5 - G5 - - F5 E5 - - C5 - - D5 - F5 - - E5 D5 - - - - . E5 - G5 - - A5 G5 - - E5 - - F5 - E5 - D5 - C5 - - - - .'
    s.melody('flute', mel, b, vel=88, legato=1); s.melody('cel', mel, b, vel=52, up=12)
    prog = [['C3', 'E4', 'G4', 'C5'], ['A2', 'C4', 'E4', 'A4'], ['F2', 'A3', 'C4', 'F4'], ['G2', 'B3', 'D4', 'G4']]
    for k, t in every(b * 3):
        c = prog[(k // 2) % 4]
        s.note('bass', c[0], t, b * 2.5, 84); s.chord('str', c[1:], t, b * 3, 54)
        for i, n in enumerate(c[1:] + [c[2]]): s.note('harp', n, t + i * b * .7, b * 2, 58)

# Between dances: a slow bossa on the patio. Three times round eight bars, a different soloist each time.
BAR = 4 * 60 / 76
LOUNGE = 24 * BAR
def lounge(s):
    q = BAR / 4
    s.part('gtr', 24, 96, 44, 70); s.part('bass', 32, 96, 64, 40); s.part('vib', 11, 100, 78, 90); s.part('flute', 73, 74, 54, 100); s.part('mar', 12, 82, 36, 80); s.part('pad', 89, 46, 64, 90)
    prog = [('C2', 'G2', ['E3', 'B3', 'D4', 'G4']), ('A1', 'E2', ['G3', 'C4', 'E4', 'B4']), ('D2', 'A2', ['F3', 'C4', 'E4', 'A4']), ('G1', 'D2', ['F3', 'B3', 'E4', 'A4']),
            ('E2', 'B1', ['G3', 'B3', 'D4', 'G4']), ('A1', 'E2', ['G3', 'C#4', 'F4', 'A#4']), ('D2', 'A2', ['F3', 'C4', 'E4', 'A4']), ('G1', 'D2', ['F3', 'B3', 'D4', 'G4'])]
    solo = [
        ['. . G4 . B4 - D5 -', 'E5 - - C5 - - - .', '. . F4 . A4 - C5 -', 'B4 - - - - . . .', '. . B4 . D5 - G5 -', 'F5 - E5 - C#5 - - .', '. . E5 . D5 - C5 -', 'D5 - - - - - . .'],
        ['E5 - - . D5 - B4 -', 'C5 - - - . . E5 G5', 'F5 - - . E5 - C5 -', 'D5 - - - - . B4 D5', 'G5 - - . F#5 - D5 -', 'E5 - - - C#5 - A4 -', 'C5 - E5 - A5 - G5 -', 'E5 - D5 - - - . .'],
        ['G5 - - - E5 - - -', '. . . . C5 D5 E5 -', 'A5 - - - F5 - - -', '. . . . D5 E5 G5 -', 'B4 - - - D5 - - -', 'C#5 - - - - - E5 -', 'D5 - - - C5 - A4 -', 'B4 - - - - - - .']]
    for i in range(24):
        t = i * BAR; low, fifth, ch = prog[i % 8]; who = ['vib', 'flute', 'mar'][i // 8]
        # thumb on the root and fifth, fingers off the beat: the bossa pattern
        for at, n, d in ((0, low, 1.4), (1.5, fifth, .45), (2, fifth, 1.4), (3.5, low, .45)): s.note('bass', n, t + at * q, d * q, 72)
        for at in (0, 1, 2.5, 3.5) if i % 2 == 0 else (.5, 2, 3): s.chord('gtr', ch, t + at * q, q * .8, 56, .012)
        s.chord('pad', ch[:3], t, BAR * .98, 40)
        for at in range(8):
            s.hit(MARACAS, t + at * q / 2, 30 if at % 2 else 20)
        for at in (0, 1.5, 3) if i % 2 == 0 else (1, 2): s.hit(STICK, t + at * q, 30)
        s.melody(who, solo[i // 8][i % 8], q / 2, t, t + BAR, vel=78 if who != 'flute' else 70, legato=1.1)

DANCES = {f.__name__: f for f in (kick, jig, wave, twist, jump, bang, chicken, cancan, conga, dragon, parade, heart)}

def render(name, out):
    with tempfile.TemporaryDirectory() as tmp:
        mid, wav = os.path.join(tmp, 'a.mid'), os.path.join(tmp, 'a.wav')
        s = Song(name)
        if name == 'lounge':
            # three rounds are written twice and the second kept, so the tails of the end are under the start
            lounge(s)
            s.ev += [(t + LOUNGE, o, b) for t, o, b in list(s.ev) if b[0] & 0xF0 in (0x80, 0x90)]
            s.midi(mid, 2 * LOUNGE + 2)
        else:
            DANCES[name](s); s.midi(mid, DANCE + TAIL)
        subprocess.run([FLUIDSYNTH, '-niq', '-r', '44100', '-g', '0.6', '-o', 'synth.reverb.room-size=0.55', '-o', 'synth.reverb.level=0.7',
                        '-o', 'synth.reverb.width=0.8', '-o', 'synth.chorus.active=0', '-F', wav, SF2, mid], check=True, capture_output=True)
        # measure, then one fixed gain: every tune as loud as the next, the patio well under them
        if name == 'lounge': cut, loud = f'atrim={LOUNGE - .5}:{2 * LOUNGE + .5},asetpts=PTS-STARTPTS', -23
        else: cut, loud = f'atrim=0:{DANCE + TAIL},afade=t=out:st={DANCE}:d={TAIL}', -16
        m = subprocess.run([FFMPEG, '-hide_banner', '-i', wav, '-af', cut + ',ebur128=peak=true', '-f', 'null', '-'], check=True, capture_output=True, text=True).stderr
        lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
        subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', wav, '-af', f'{cut},volume={loud - lufs:.2f}dB,alimiter=limit=0.89:level=0',
                        '-ar', '44100', '-b:a', '128k', out], check=True)
        print(f'{name:8} {os.path.getsize(out) // 1024:5} KB  was {lufs} LUFS')

if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT, 'snd'), exist_ok=True)
    for n in sys.argv[1:] or [*DANCES, 'lounge']: render(n, os.path.join(ROOT, 'snd', n + '.mp3'))
