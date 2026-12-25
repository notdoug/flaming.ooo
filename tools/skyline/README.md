# The realistic skyline

`img/skyline/{night,dawn,day,sunset}.webp` (and `-s`, half size) are renders of a 3D model of the skyline. `js/skyline.js` lays the right one under
the live parts that `js/city.js` draws (Sphere eye, wheel, fountains, drop ride, searchlights) and hides the wire drawing.

**Back to the wire version:** `LOOK='wire'` at the top of `js/skyline.js`, raise `V` in `index.html`, push. To only look at it: `?skyline=wire`.
The wire drawing is untouched in `index.html` (`<svg class="sky">`) and also shows if a picture fails to load. Do not delete it: the wheel comes from it.

| File | What |
|---|---|
| `city.py` | The buildings. Same x and height as the wire drawing, so the live parts and click areas line up |
| `light.py` | Sun, sky, haze, mountains, camera, glow for each time of day |
| `skyline.py` | Materials (walls of windows) and shapes; the file to run |
| `webp.mjs` | PNG renders to the site's WebP files |

Render with Blender 5 (Cycles), about a minute a picture on an M1 Max:

    Blender -b -P skyline.py -- <out folder> night 2 96        # time of day, pixels per unit, samples; 0.8 24 is a 15-second draft
    node webp.mjs <out folder> ../../img/skyline

Then raise `V` in `js/skyline.js` (pictures) and in `index.html` (scripts).
