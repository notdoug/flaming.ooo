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

# One quiet room for all of them: wood, strings and breath. No brass, cymbals, claps or snare; a dance is told apart by
# its tune and who carries it, and keeps its feet by a soft bass on the pulse the birds step to.
VIB, MARIMBA, CEL, BOX, NYLON, BASS, PIZZ, HARP, STRINGS, CLAR, FLUTE, EP, KALIMBA, KOTO, ACC, WARM = 11, 12, 8, 10, 24, 32, 45, 46, 49, 71, 73, 4, 108, 107, 21, 89

def room(s, lead, second):
    s.part('lead', lead, 100, 56, 80); s.part('two', second, 80, 76, 90); s.part('gtr', NYLON, 82, 44, 70)
    s.part('bass', BASS, 92, 64, 45); s.part('pad', WARM, 50, 64, 90)

def bed(s, chords, pulse, off=0, per=4, pluck=True, brush=True):
    """Bass on every other pulse, a plucked chord between, a held pad under each bar of `per` pulses."""
    for k, t in every(pulse, off):
        low, fifth, ch = chords[(k // per) % len(chords)]
        if k % 2 == 0: s.note('bass', fifth if k % 4 else low, t, pulse * 1.5, 68)
        elif pluck: s.chord('gtr', ch, t, pulse * .9, 46, .014)
        if k % per == 0: s.chord('pad', ch, t, pulse * per * .98, 38)
        if brush: s.hit(STICK if k % 2 else KICK, t, 24 if k % 2 else 34)

G = ('G2', 'D2', ['B3', 'D4', 'G4']); C = ('C2', 'G2', ['C4', 'E4', 'G4']); D = ('D2', 'A2', ['A3', 'D4', 'F#4'])
A7 = ('A1', 'E2', ['C#4', 'E4', 'G4']); Am = ('A1', 'E2', ['C4', 'E4', 'A4']); Em = ('E2', 'B1', ['B3', 'E4', 'G4'])
F = ('F2', 'C2', ['C4', 'F4', 'A4']); G7 = ('G1', 'D2', ['B3', 'D4', 'F4'])

def kick(s):
    b = 1 / 2.6
    room(s, VIB, CLAR); bed(s, [G, C, G, D], b, b / 2)
    show = 'G4 A4 B4 D5 E5 - D5 . C5 D5 E5 G5 F#5 - D5 . G4 A4 B4 D5 G5 - E5 . F#5 E5 D5 B4 G4 - G5 .'
    s.melody('lead', show, b, b / 2, vel=68, legato=1.1)

def cancan(s):
    b = 1 / 3.2
    room(s, PIZZ, CEL); bed(s, [D, A7, D, D, A7, A7, D, A7], b, b / 2, per=2, brush=False)
    galop = 'D4 - - - E4 G4 F#4 E4 A4 - A4 - A4 B4 F#4 G4 E4 - E4 - E4 G4 F#4 E4 D4 D5 C#5 B4 A4 G4 F#4 E4'
    s.melody('lead', galop, b, b / 2, vel=74, up=12); s.melody('two', galop, b, b / 2, vel=38, up=12)

def jig(s):
    b = 1 / 4.4
    room(s, FLUTE, HARP); bed(s, [G, G, Am, Am, G, G, C, D], b * 2, b / 2, per=2, pluck=False, brush=False)
    reel = 'B4 G4 G4 D4 G4 G4 B4 G4 B4 D5 C5 B4 C5 A4 A4 E4 A4 A4 C5 A4 C5 E5 D5 C5'
    s.melody('lead', reel, b * 4 / 3, b / 2, vel=62, up=12, legato=1)
    for k, t in every(b * 2, b / 2):
        for i, n in enumerate([G, G, Am, Am, G, G, C, D][(k // 2) % 8][2]): s.note('two', n, t + i * b * 2 / 3, b * 2, 48)

def wave(s):
    room(s, MARIMBA, HARP); s.part('str', STRINGS, 78, 64, 90)
    prog = [C, Am, F, G7]
    scale = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6']
    for k, t in every(1.9, .5):
        low, _, ch = prog[k % 4]
        s.chord('str', ch, t, 1.9, 46); s.note('bass', low, t, 1.6, 62)
        for i in range(9): s.note('two', key(ch[i % 3]) + 12 * (i // 3), t - .5 + i * .055, .9, 30 + i * 3)
        for side, n in enumerate((4, 3)):
            for i in range(n): s.note('lead', scale[i + 2 * side], t + (i - (n if side else 0)) * .09, .5, 54)

def twist(s):
    b = PI / 6.9
    room(s, CLAR, VIB); bed(s, [C, C, C, C, F, F, C, C], b, brush=True)
    s.melody('lead', 'G4 . A#4 C5 - . C5 A#4 G4 - . . . . . . G4 . A#4 C5 - . D#5 D5 C5 - A#4 G4 - . . .', b / 2, vel=58, legato=1)
    for k, t in every(b * 4, b * 2): s.chord('two', ['E4', 'A#4', 'D5'], t, b * 1.5, 40)

def jump(s):
    b = 1 / 1.6
    room(s, EP, KALIMBA); bed(s, [Am, Am, F, G7], b, per=4)
    hook = 'A4 . C5 . E5 - D5 - C5 - A4 - . . . . A4 . C5 . G5 - E5 - D5 - C5 - . . . .'
    s.melody('lead', hook, b / 4, vel=60, legato=1.2); s.melody('two', hook, b / 4, b / 2, vel=34, up=12)

def bang(s):
    # the headbanging riff, played by the gentlest people available
    b = PI / 7
    room(s, MARIMBA, BASS); bed(s, [Em, Em, C, D], b, b / 2, per=8, pluck=False)
    riff = 'E3 E3 G3 E3 E3 A3 E3 A#3 E3 E3 G3 E3 D4 - C4 -'
    s.melody('lead', riff, b, b / 2, vel=64, up=12); s.melody('two', riff, b, b / 2, vel=54, up=-12)

def chicken(s):
    room(s, CLAR, BOX)
    part = lambda t: int(t / 1.3 + 1e-6) % 3
    cluck = 'C5 C5 D5 D5 A4 A4 G4 . C5 C5 D5 D5 E5 - C5 .'
    s.melody('lead', cluck, PI / 12, PI / 24, vel=58, legato=.7, when=lambda t: part(t) == 0)
    for k, t in every(PI / 9):
        if part(t) == 1: s.note('two', ['C5', 'E5', 'G5', 'C6'][k % 4], t, .6, 58); s.note('lead', ['E4', 'G4', 'C5', 'E5'][k % 4], t, .25, 46)
    for k, t in every(PI / 14):
        if part(t) == 2: s.note('two', 'G5' if k % 2 else 'A5', t, .3, 42)
    bed(s, [C, C, G7, C], 1.3 / 4, brush=False)

def conga(s):
    b = PI / 5.2
    room(s, MARIMBA, FLUTE); bed(s, [C, C, G7, G7], b, brush=False)
    mel = 'C5 . E5 . G5 . A5 - . . G5 . E5 . C5 - D5 . F5 . A5 . B5 - . . A5 . F5 . G5 -'
    s.melody('lead', mel, b / 2, vel=62); s.melody('two', mel, b / 2, vel=34)
    for k, t in every(b / 2): s.hit([62, 63, 64, 63][k % 4], t, 30)
    for k, t in every(b):
        if k % 4 == 3: s.hit(64, t, 52)

def dragon(s):
    b = PI / 5.2
    room(s, KOTO, FLUTE); bed(s, [Am, Am, G, Am], b, pluck=False, brush=False)
    mel = 'A4 - C5 D5 E5 - G5 E5 D5 - E5 D5 C5 - A4 - G4 - A4 C5 D5 - E5 D5 C5 D5 C5 A4 A4 - - .'
    s.melody('lead', mel, b / 2, vel=70); s.melody('two', mel, b / 2, vel=38, up=12, legato=1.1)
    for k, t in every(b * 2): s.hit(BLOCK, t + b, 30); s.hit(LOWTOM, t, 38)

def parade(s):
    b = PI / 5.2
    room(s, FLUTE, BOX); bed(s, [C, C, C, G7, G7, C, G7, C], b, per=2)
    mel = 'C5 - E5 G5 C6 - G5 - A5 - F5 A5 G5 - - . F5 - D5 F5 E5 - G5 - D5 E5 F5 D5 C5 - - .'
    s.melody('lead', mel, b / 2, vel=60); s.melody('two', mel, b / 2, vel=36, up=12)

def heart(s):
    b = .3
    room(s, FLUTE, HARP)
    mel = 'E5 - G5 - - F5 E5 - - C5 - - D5 - F5 - - E5 D5 - - - - . E5 - G5 - - A5 G5 - - E5 - - F5 - E5 - D5 - C5 - - - - .'
    s.melody('lead', mel, b, vel=60, legato=1.05)
    for k, t in every(b * 3):
        low, _, ch = [C, Am, F, G7][(k // 2) % 4]
        s.note('bass', low, t, b * 2.5, 56); s.chord('pad', ch, t, b * 3, 36)
        for i, n in enumerate(ch + [ch[1]]): s.note('two', n, t + i * b * .7, b * 2, 40)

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
        for at in ((0, 3, 6) if i % 2 == 0 else (2, 5)): s.hit(STICK, t + at * e, 22)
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
        subprocess.run([FLUIDSYNTH, '-niq', '-r', '44100', '-g', '0.6', '-o', 'synth.reverb.room-size=0.7', '-o', 'synth.reverb.level=0.7',
                        '-o', 'synth.reverb.width=0.8', '-o', 'synth.chorus.active=0', '-F', wav, SF2, mid], check=True, capture_output=True)
        # measure, then one fixed gain: every tune as loud as the next, the patio well under them
        if name == 'lounge': cut, loud = f'atrim={LOUNGE - .5}:{2 * LOUNGE + .5},asetpts=PTS-STARTPTS,lowpass=f=9000', -25
        else: cut, loud = f'atrim=0:{DANCE + TAIL},lowpass=f=9000,afade=t=in:d=1.2,afade=t=out:st={DANCE - 1.8}:d={TAIL + 1.8}', -24
        m = subprocess.run([FFMPEG, '-hide_banner', '-i', wav, '-af', cut + ',ebur128=peak=true', '-f', 'null', '-'], check=True, capture_output=True, text=True).stderr
        lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
        subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', wav, '-af', f'{cut},volume={loud - lufs:.2f}dB,alimiter=limit=0.89:level=0',
                        '-ar', '44100', '-b:a', '128k', out], check=True)
        print(f'{name:8} {os.path.getsize(out) // 1024:5} KB  was {lufs} LUFS')

if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT, 'snd'), exist_ok=True)
    for n in sys.argv[1:] or [*DANCES, 'lounge']: render(n, os.path.join(ROOT, 'snd', n + '.mp3'))
