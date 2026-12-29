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

# The dances are written the way the bossa is: a tune in whole phrases, real changes under it, a rhythm section with a
# figure of its own, and a last chord to land on. One quiet room for all: no brass, cymbals, claps or snare.
VIB, MARIMBA, CEL, BOX, NYLON, BASS, PIZZ, HARP, STRINGS, CLAR, FLUTE, EP, KALIMBA, KOTO, SAX = 11, 12, 8, 10, 24, 32, 45, 46, 49, 71, 73, 4, 108, 107, 66

# name: (bass root, bass fifth, rootless voicing)
CH = {'C': ('C2', 'G2', ['E3', 'G3', 'A3', 'D4']), 'C7': ('C2', 'G2', ['E3', 'A#3', 'D4', 'G4']), 'F': ('F2', 'C2', ['A3', 'C4', 'E4', 'G4']),
      'F7': ('F2', 'C2', ['A3', 'D#4', 'G4', 'C5']), 'G': ('G1', 'D2', ['B3', 'D4', 'E4', 'A4']), 'G7': ('G1', 'D2', ['B3', 'E4', 'F4', 'A4']),
      'D': ('D2', 'A1', ['F#3', 'A3', 'D4', 'E4']), 'D7': ('D2', 'A1', ['F#3', 'C4', 'E4', 'A4']), 'A7': ('A1', 'E2', ['G3', 'C#4', 'E4', 'F#4']),
      'Am': ('A1', 'E2', ['G3', 'B3', 'C4', 'E4']), 'Am7': ('A1', 'E2', ['G3', 'C4', 'E4', 'G4']), 'Dm': ('D2', 'A1', ['F3', 'A3', 'C4', 'E4']),
      'Em': ('E2', 'B1', ['G3', 'B3', 'D4', 'F#4']), 'Bm': ('B1', 'F#2', ['A3', 'D4', 'F#4', 'B4']), 'B7': ('B1', 'F#2', ['A3', 'D#4', 'F#4', 'B4'])}

def band(s, lead, second):
    s.part('lead', lead, 96, 58, 80); s.part('two', second, 74, 82, 90); s.part('gtr', NYLON, 92, 42, 60)
    s.part('bass', BASS, 98, 64, 40); s.part('pad', 89, 40, 64, 90)

def phrase(s, part, bars, bar, off, vel=64, up=0, legato=1.02):
    """One string a bar, evenly divided: eight words are eighth notes, six are a bar of 6/8."""
    for i, words in enumerate(bars):
        if words: s.melody(part, words, bar / len(words.split()), off + i * bar, end=min(DANCE, off + (i + 1) * bar), vel=vel, up=up, legato=legato)

def comp(s, chords, bar, off, figure, bass, beats=4, vel=50, pad=True):
    """figure and bass: places in the bar, in beats. The bass takes root and fifth in turn."""
    q = bar / beats
    for i, name in enumerate(chords):
        low, fifth, ch = CH[name]; t = off + i * bar
        for k, at in enumerate(bass): s.note('bass', fifth if k % 2 else low, t + at * q, q * .9, 70 if k == 0 else 58)
        for at in figure: s.chord('gtr', ch, t + at * q, q * .7, vel, .01)
        if pad: s.chord('pad', ch[:3], t, bar * .98, 36)

def land(s, name, note, t, *parts):
    """The last chord, rolled, with the tune coming to rest on it."""
    low, _, ch = CH[name]
    s.note('bass', low, t, 1.8, 72); s.chord('gtr', ch, t, 2, 56, .05); s.chord('pad', ch[:3], t, 1.8, 40)
    for i, p in enumerate(parts or ('lead',)): s.note(p, key(note) + 12 * i, t, 1.8, 62 - 14 * i)

def kick(s):
    # a swinging show tune, two-beat, for the line
    b = 1 / 2.6; bar = 4 * b; off = b / 2
    band(s, CLAR, VIB)
    comp(s, ['G', 'Em', 'Am7', 'D7', 'G', 'C', 'D7'], bar, off, (1, 3), (0, 2))
    phrase(s, 'lead', ['D5 - B4 D5 G5 - - -', 'E5 - D5 B4 G4 - - .', 'C5 - A4 C5 E5 - D5 C5', 'F#5 - - - D5 - - .',
                       'D5 - B4 D5 G5 - A5 B5', 'C6 - B5 A5 G5 - E5 -', 'F#5 - A5 - C5 - F#5 -'], bar, off, 64)
    for i in (1, 3, 5): s.chord('two', CH[['G', 'Em', 'Am7', 'D7', 'G', 'C'][i]][2], off + (i + .625) * bar, b, 40)
    land(s, 'G', 'G5', off + 7 * bar, 'lead', 'two')

def cancan(s):
    # Offenbach's galop, on tiptoe
    b = 1 / 3.2; bar = 4 * b; off = b / 2
    band(s, FLUTE, PIZZ)
    comp(s, ['D', 'A7', 'D', 'D', 'A7', 'A7', 'D', 'A7'], bar, off, (1, 3), (0, 2), vel=46, pad=False)
    galop = ['D5 - - - - - - -', 'E5 - G5 - F#5 - E5 -', 'A5 - - - A5 - - -', 'A5 - B5 - F#5 - G5 -', 'E5 - - - E5 - - -', 'E5 - G5 - F#5 - E5 -', 'D5 - D6 - C#6 - B5 -', 'A5 - G5 - F#5 - E5 -']
    phrase(s, 'two', galop, bar, off, 70, legato=.7); phrase(s, 'lead', galop, bar, off, 48, legato=.8)
    land(s, 'D', 'D5', off + 8 * bar, 'two', 'lead')

def jig(s):
    # the Irish Washerwoman on flute and harp, over a rolling guitar
    b = 1 / 4.4; e = b * 2 / 3; bar = 6 * e; off = b / 2
    band(s, FLUTE, HARP)
    washer = ['B5 G5 G5 D5 G5 G5', 'B5 G5 B5 D6 C6 B5', 'C6 A5 A5 E5 A5 A5', 'C6 A5 C6 E6 D6 C6', 'B5 G5 G5 D5 G5 G5', 'B5 G5 B5 D6 C6 B5', 'C6 B5 C6 A5 D6 C6', 'B5 - G5 G5 - .']
    again = washer[:2] + washer[6:7]
    changes = ['G', 'G', 'Am7', 'Am7', 'G', 'G', 'D7', 'G', 'G', 'C', 'D7']
    for i, name in enumerate(changes):
        low, fifth, ch = CH[name]; t = off + i * bar
        s.note('bass', low, t, e * 2.6, 72); s.note('bass', fifth, t + 3 * e, e * 2.6, 58)
        for k, n in enumerate((ch[0], ch[1], ch[2])): s.note('gtr', n, t + k * e, e * 3, 46); s.note('gtr', n, t + (3 + k) * e, e * 3, 40)
    phrase(s, 'lead', washer + again, bar, off, 58, legato=1)
    phrase(s, 'two', [''] * 8 + again, bar, off, 46, up=-12)
    land(s, 'G', 'G5', off + 11 * bar)

def wave(s):
    # one bar to a wave: the birds are the marimba, the flute sings over them
    bar = 1.9; off = .5
    band(s, FLUTE, MARIMBA); s.part('harp', HARP, 90, 30, 90); s.part('str', STRINGS, 66, 64, 90)
    changes = ['C', 'Am7', 'F', 'G7', 'C']
    comp(s, changes, bar, off, (), (0, 2.5))
    phrase(s, 'lead', ['G5 - - - E5 - G5 -', 'C6 - - - B5 - A5 -', 'A5 - - - F5 - A5 -', 'G5 - - F5 D5 - B4 -', 'C5 - E5 - G5 - - -'], bar, off, 56)
    scale = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6']
    for i, name in enumerate(changes):
        t = off + i * bar; ch = CH[name][2]
        s.chord('str', ch, t, bar, 40)
        for k in range(8): s.note('harp', key(ch[k % 4]) + 12 * (k // 4), t - .42 + k * .052, 1.2, 30 + k * 3)
        for side, n in enumerate((4, 3)):
            for j in range(n): s.note('two', scale[j + 2 * side], t + (j - (n if side else 0)) * .09, .5, 46)
    land(s, 'C', 'C6', off + 5 * bar, 'lead')

def twist(s):
    # a lazy swing blues for hips
    b = PI / 6.9; bar = 4 * b
    band(s, SAX, VIB)
    changes = ['C7', 'F7', 'C7', 'C7', 'F7', 'G7']
    for i, name in enumerate(changes):
        low, fifth, ch = CH[name]; t = i * bar; r = key(low)
        for k, up in enumerate((0, 4, 7, 9)): s.note('bass', r + up, t + k * b, b * .85, 68 if k == 0 else 58)
        for at in (1, 1.66, 3): s.chord('gtr', ch, t + at * b, b * .35, 46, .008)
    # swung: each beat in three
    phrase(s, 'lead', ['G4 . A#4 C5 - - . . E5 - D#5 C5', 'A4 - C5 D#5 - C5 A4 - . . . .', 'G4 . A#4 C5 - E5 G5 - - E5 . C5', 'A#4 - G4 - - . . . C5 . D5 D#5',
                       'F5 - D#5 C5 - A4 C5 - - . . .', 'D5 . D5 F5 - D5 B4 - A4 G4 - B4'], bar, 0, 62, up=-12)
    for i in (1, 3): s.chord('two', CH[changes[i]][2], (i + .66) * bar, b, 38)
    land(s, 'C7', 'C5', 6 * bar, 'lead', 'two')

def jump(s):
    # laid-back electric piano soul
    b = 1 / 1.6; bar = 4 * b
    band(s, VIB, EP)
    changes = ['Am7', 'Dm', 'G7', 'C']
    comp(s, changes, bar, 0, (), (0, 1.5, 2, 3.5))
    for i, name in enumerate(changes):
        for at in (0, 1.5, 3): s.chord('two', CH[name][2], (i + at / 4) * bar, b * .8, 46)
    phrase(s, 'lead', ['E5 - . G5 - A5 G5 E5', 'F5 - - E5 D5 - A4 C5', 'D5 - . F5 - G5 F5 D5', 'E5 - - - G5 - C6 -'], bar, 0, 62)
    land(s, 'Am7', 'A5', 4 * bar, 'lead')

def bang(s):
    # the exception to the quiet room: metal. Two rhythm guitars hard left and right, a picked bass, double kick
    b = PI / 7; bar = 4 * b; off = b / 2
    s.part('gl', 30, 112, 12, 25); s.part('gr', 29, 112, 116, 25); s.part('bass', 34, 118, 64, 10); s.part('lead', 30, 108, 56, 60); s.part('harm', 29, 96, 76, 60)
    s.ev.append((0, 0, bytes([0xC9, 16])))      # the power kit
    def power(n, t, d, v):
        r = key(n)
        for p in ('gl', 'gr'): s.chord(p, [r, r + 7, r + 12], t, d, v)
        s.note('bass', r - 12, t, d, 118)
    def gallop(t, n='E2'):      # one head-bang: an eighth and two sixteenths, palm muted
        for at, d, v in ((0, .32, 127), (.5, .17, 104), (.75, .17, 108)):
            power(n, t + at * b, d * b, v); s.hit(KICK, t + at * b, v)
    def held(n, t, beats=1):
        power(n, t, b * beats * .94, 127); s.hit(KICK, t, 127)
    s.hit(SNARE, 0, 118); s.hit(SNARE, off / 2, 127)
    for i, shape in enumerate(('A', 'B', 'A', 'C', 'A', 'B')):
        t = off + i * bar
        if shape == 'A': gallop(t); gallop(t + b); held('G2', t + 2 * b); gallop(t + 3 * b)
        elif shape == 'B': gallop(t); gallop(t + b); held('C3', t + 2 * b); held('D3', t + 3 * b)
        else: gallop(t); held('A#2', t + b); held('A2', t + 2 * b); held('G2', t + 3 * b)
        s.hit(CRASH if i % 2 == 0 else 57, t, 118)
        for k in range(4):
            s.hit(52 if i >= 4 else OPENHAT, t + k * b, 96)
            if k % 2: s.hit(SNARE, t + k * b, 127); s.hit(40, t + k * b, 110)
        if i in (3, 5):
            for k, d in enumerate((SNARE, SNARE, HITOM, HITOM, MIDTOM, MIDTOM, LOWTOM, 41)): s.hit(d, t + (2 + k / 4) * b, 112 + k)
    solo = ['E5 - - - G5 - A5 -', 'A#5 A5 G5 E5 D5 - E5 -']
    harmony = ['G5 - - - B5 - C6 -', 'D6 C6 B5 G5 F#5 - G5 -']
    phrase(s, 'lead', ['', ''] + solo, bar, off, 112, legato=1); phrase(s, 'lead', [''] * 4 + solo, bar, off, 118, legato=1)
    phrase(s, 'harm', [''] * 4 + harmony, bar, off, 104, legato=1)
    end = off + 6 * bar
    power('E2', end, DANCE - end, 127); s.hit(CRASH, end, 127); s.hit(KICK, end, 127); s.note('lead', 'E5', end, DANCE - end, 112); s.note('harm', 'B5', end, DANCE - end, 100)

def chicken(s):
    # a barnyard polka, a figure for each of the three moves
    fig = 1.3
    band(s, CLAR, BOX)
    changes = ['C', 'G7', 'C', 'F', 'G7', 'C', 'C', 'G7']
    comp(s, changes, fig, 0, (1, 3), (0, 2), vel=48, pad=False)
    phrase(s, 'lead', ['E5 E5 G5 E5 C5', 'F5 - D5 - B4 - G4 -', 'C5 D5 E5 D5 C5 D5 E5 G5', 'A5 A5 C6 A5 F5', 'G5 - F5 - D5 - B4 -', 'C5 D5 E5 F5 G5 A5 B5 C6',
                       'E5 E5 G5 E5 C5', 'D5 - F5 - B5 - G5 -'], fig, 0, 56, legato=.8)
    for i in (1, 4, 7): phrase(s, 'two', [''] * i + ['G5 . B5 . D6 . F6 .'], fig, 0, 44)
    land(s, 'C', 'C5', 8 * fig, 'lead', 'two')

def conga(s):
    # son cubano: the line walks, the fourth step is the big one
    b = PI / 5.2; bar = 4 * b
    band(s, FLUTE, MARIMBA)
    changes = ['C', 'F', 'G7', 'C']
    for i, name in enumerate(changes):
        low, fifth, ch = CH[name]; t = i * bar
        for at, n in ((0, low), (1.5, fifth), (3, low)): s.note('bass', n, t + at * b, b * .9, 74)
        for k, n in enumerate((0, 1, 2, 3, 1, 2, 3, 2)): s.note('two', key(ch[n]) + 12, t + k * b / 2, b * .45, 48 if k % 2 == 0 else 38)
    phrase(s, 'lead', ['. E5 G5 - A5 - G5 E5', '. F5 A5 - C6 - A5 F5', '. D5 F5 - G5 - B5 D6', 'C6 - - G5 E5 - C5 -'], bar, 0, 60)
    land(s, 'C', 'C6', 4 * bar, 'lead')

def dragon(s):
    b = PI / 5.2; bar = 4 * b
    band(s, KOTO, FLUTE); s.part('str', STRINGS, 62, 64, 90)
    changes = ['Am7', 'C', 'Dm', 'Em']
    for i, name in enumerate(changes):
        low, fifth, ch = CH[name]; t = i * bar
        s.note('bass', low, t, b * 3, 70); s.chord('str', ch[:3], t, bar, 36)
        for k, n in enumerate((0, 1, 2, 3, 2, 1, 2, 1)): s.note('gtr', ch[n], t + k * b / 2, b, 36)
    mel = ['A4 - C5 D5 E5 - - G5', 'E5 - D5 C5 D5 - E5 -', 'A5 - - G5 E5 - D5 C5', 'D5 - E5 - G5 - E5 D5']
    phrase(s, 'lead', mel, bar, 0, 72); phrase(s, 'two', mel, bar, 0, 40, up=12, legato=1.1)
    land(s, 'Am7', 'A4', 4 * bar, 'lead', 'two')

def parade(s):
    # a toy-soldier march
    b = PI / 5.2; bar = 4 * b
    band(s, FLUTE, BOX)
    changes = ['C', 'Am7', 'Dm', 'G7']
    comp(s, changes, bar, 0, (.5, 1.5, 2.5, 3.5), (0, 1, 2, 3), vel=42, pad=False)
    mel = ['G5 - E5 G5 C6 - - G5', 'A5 - G5 E5 C5 - E5 -', 'F5 - D5 F5 A5 - G5 F5', 'G5 - - F5 D5 - B4 -']
    phrase(s, 'lead', mel, bar, 0, 60, legato=.85); phrase(s, 'two', mel, bar, 0, 34, up=12, legato=.6)
    land(s, 'C', 'C6', 4 * bar, 'lead')

def heart(s):
    b = .3; bar = 3 * b
    band(s, FLUTE, HARP)
    changes = ['C', 'Am7', 'Dm', 'G7', 'C', 'Am7', 'F', 'G7', 'C', 'F', 'G7']
    for i, name in enumerate(changes):
        low, _, ch = CH[name]; t = i * bar
        s.note('bass', low, t, bar * .9, 62); s.chord('pad', ch[:3], t, bar, 36)
        for k, n in enumerate(ch[:3]): s.note('two', key(n) + 12, t + (k + .5) * b * .9, b * 2, 40)
    phrase(s, 'lead', ['E5 - G5', 'C6 - B5', 'A5 - F5', 'G5 - -', 'E5 - G5', 'A5 - C6', 'A5 - F5', 'D5 - -', 'E5 G5 C6', 'A5 - F5', 'D5 - B4'], bar, 0, 58, legato=1.05)
    land(s, 'C', 'C5', 11 * bar)

# Between dances: an original bossa in the manner of the early sixties records. Thirty-two bars, AABA, played twice:
# tenor sax first, then flute, with the vibraphone answering in the gaps.
BPM = 128
BAR = 4 * 60 / BPM
LOUNGE = 64 * BAR
def lounge(s):
    e = BAR / 8
    s.part('sax', 66, 88, 60, 85); s.part('flute', 73, 80, 58, 95); s.part('vib', 11, 76, 84, 95)
    s.part('gtr', NYLON, 100, 44, 60); s.part('bass', BASS, 100, 64, 35)
    Fma = ('F2', 'C2', ['A3', 'C4', 'E4', 'G4']); Bb = ('A#1', 'F2', ['G#3', 'C4', 'D4', 'G4']); Am7 = ('A1', 'E2', ['G3', 'C4', 'E4', 'B4'])
    D9 = ('D2', 'A1', ['F#3', 'C4', 'D#4', 'A4']); Gm = ('G1', 'D2', ['A#3', 'D4', 'F4', 'A4']); C13 = ('C2', 'G1', ['A#3', 'E4', 'A4', 'D5'])
    Db = ('C#2', 'G#1', ['F3', 'C4', 'D#4', 'G#4']); Bbm = ('A#1', 'F2', ['G#3', 'C#4', 'F4', 'C5']); Eb = ('D#2', 'A#1', ['G3', 'C#4', 'F4', 'C5']); Ab = ('G#1', 'D#2', ['G3', 'C4', 'D#4', 'A#4'])
    verse = [Fma, Fma, Bb, Bb, Am7, D9, Gm, C13]
    bridge = [Db, Db, Bbm, Eb, Ab, Ab, Gm, C13]
    head = ['C5 - - . A4 - - -', '. . G4 A4 C5 - E5 -', 'D5 - - - - . . .', '. . F4 G4 G#4 - C5 -', 'C5 - - B4 - - G4 -', 'A4 - F#4 - D#5 - - -']
    turn = head + ['D5 - - - A#4 - - -', 'A4 - G4 - - . . .']
    close = head + ['D5 - F5 - D5 - A#4 -', 'E5 - - - - . . .']
    middle = ['F5 - - - - . C5 -', 'D#5 - C#5 - C5 - - .', 'C#5 - - - - . G#4 -', 'A#4 - C5 - C#5 - - .',
              'D#5 - - - - . A#4 -', 'C5 - A#4 - G4 - - .', 'A#4 - D5 - F5 - - -', 'E5 - - - A#4 - . .']
    chords, tune_ = verse + verse + bridge + verse, turn + close + middle + close
    for i in range(64):
        t = i * BAR; low, fifth, ch = chords[i % 32]; who = 'sax' if i < 32 else 'flute'
        # the thumb: root, a push, fifth, a push
        for at, n, d, v in ((0, low, 2.7, 70), (3, fifth, .8, 46), (4, fifth, 2.7, 64), (7, low, .8, 44)): s.note('bass', n, t + at * e, d * e, v)
        # the fingers: the two-bar bossa figure, the second bar pushed
        for at in ((0, 3, 6) if i % 2 == 0 else (2, 5)): s.chord('gtr', ch, t + at * e, e * 1.7, 50, .008)
        s.melody(who, tune_[i % 32], e, t, t + BAR, vel=64 if who == 'sax' else 56, up=-12 if who == 'sax' else 0, legato=1.02)
        if i % 8 in (2, 7):
            for k, n in enumerate(ch[1:]): s.note('vib', key(n) + 12, t + (4 + k) * e, e * 4, 38)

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
        def play(song_mid, to, wet=True):
            subprocess.run([FLUIDSYNTH, '-niq', '-r', '44100', '-g', '0.6', '-o', f'synth.reverb.active={int(wet)}', '-o', 'synth.reverb.room-size=0.7',
                            '-o', 'synth.reverb.level=0.7', '-o', 'synth.reverb.width=0.8', '-o', 'synth.chorus.active=0', '-F', to, SF2, song_mid], check=True, capture_output=True)
        if name != 'bang': play(mid, wav)
        else:
            # the soundfont's own distortion is polite: render the guitars alone and drive them like an amp
            guitars = {s.chans[p] for p in ('gl', 'gr', 'lead', 'harm')}
            stems = []
            for i, keep in enumerate((lambda c: c in guitars, lambda c: c not in guitars)):
                part = Song(name); part.ev = [e for e in s.ev if keep(e[2][0] & 15) and e[2][0] != 0xFF]
                stems.append(os.path.join(tmp, f'{i}.wav')); part.midi(os.path.join(tmp, f'{i}.mid'), DANCE + TAIL)
                play(os.path.join(tmp, f'{i}.mid'), stems[-1], wet=False)
            amp = ('[0:a]highpass=f=75,volume=22dB,asoftclip=type=tanh,equalizer=f=750:t=q:w=1:g=-6,equalizer=f=2600:t=q:w=1:g=4,lowpass=f=6500,volume=-7dB[g];'
                   '[g][1:a]amix=inputs=2:normalize=0,acompressor=threshold=0.2:ratio=3:attack=5:release=80')
            subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', stems[0], '-i', stems[1], '-filter_complex', amp, wav], check=True)
        # measure, then one fixed gain: every tune as loud as the next, the patio well under them
        if name == 'lounge': cut, loud = f'atrim={LOUNGE - .5}:{2 * LOUNGE + .5},asetpts=PTS-STARTPTS,lowpass=f=9000', -25
        else: cut, loud = f'atrim=0:{DANCE + TAIL},lowpass=f=9000,afade=t=out:st={DANCE - .2}:d={TAIL + .2}', -24
        if name == 'bang': cut, loud = cut.replace('lowpass=f=9000,', ''), -18
        m = subprocess.run([FFMPEG, '-hide_banner', '-i', wav, '-af', cut + ',ebur128=peak=true', '-f', 'null', '-'], check=True, capture_output=True, text=True).stderr
        lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
        subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', wav, '-af', f'{cut},volume={loud - lufs:.2f}dB,alimiter=limit=0.89:level=0',
                        '-ar', '44100', '-b:a', '128k', out], check=True)
        print(f'{name:8} {os.path.getsize(out) // 1024:5} KB  was {lufs} LUFS')

if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT, 'snd'), exist_ok=True)
    for n in sys.argv[1:] or [*DANCES, 'lounge']: render(n, os.path.join(ROOT, 'snd', n + '.mp3'))
