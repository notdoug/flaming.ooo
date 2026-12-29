# Music

`score.py` writes each dance tune and the patio bossa (original, in the early-sixties manner; keep it free of anyone's melody) as MIDI, plays them with FluidSynth on the FluidR3 GM soundfont (MIT licence) and encodes `snd/*.mp3`. Run it after changing a tune, then bump `?v=` in `js/fx.js`.

    python3 -I tools/music/score.py            # all of them
    python3 -I tools/music/score.py jig        # one

Needs `fluidsynth`, `fluid-soundfont-gm` and `ffmpeg`. Elsewhere, point `FLUIDSYNTH`, `FFMPEG` and `SF2` at them. Without root: `apt-get download` them and their dependencies, `dpkg -x` each into one folder and put its library folders in `LD_LIBRARY_PATH`.

Each dance file is 12 seconds plus a tail, and `js/fx.js` holds it to the dancers' clock. The pulses in `score.py` are the ones `DANCES` in `js/flock.js` moves the birds by: change both together. A new dance needs a function in `score.py` and its name in `TUNES` in `js/fx.js`.

What the owner asked for (2026-12-29): music that sits in the background. Written tunes with real changes, like the bossa; no percussion ticks, thumps or noise-based effects anywhere on the page. Headbangers is the exception and should sound properly metal.
