# The street under the map

On laptops and desktops the flamingos dance in front of a rendered street: `img/street/<theme>-<day|night>.webp`, loaded by
`js/stage.js`. `everyday` is the Flamingo casino front; each holiday dresses it, and the films have their own buildings.
The name is the real casino's, the lettering and the neon bird are our own: do not copy the resort's logo.

| File | What |
|---|---|
| `street.py` | The whole scene. `THEMES` at the top: name, greeting, colours, ground, props, hats. A `p_…` function is a prop |
| `run.sh` | Renders on the M1 (Blender 5, about 20 s a picture) and brings the PNGs back |
| `webp.mjs` | PNG renders to the site's WebP files |

    OUT=/tmp/street ./run.sh all day,night 2940 528 96      # or a few themes: ./run.sh halloween,july4 night 1470 264 24 for a draft
    node webp.mjs /tmp/street ../../img/street

A new holiday needs an entry in `THEMES` with the same key as `js/holidays.js`; without one the everyday street shows.
Then raise `V` in `js/stage.js` (pictures) and in `index.html` (scripts).
