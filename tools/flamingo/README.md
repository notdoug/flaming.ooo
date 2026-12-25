# Flamingo photo parts

`img/flamingo.webp` is cut from two Wikimedia Commons photos, original size:

| Save as | File on Commons | Licence |
|---|---|---|
| `full030.jpg`  | `File:Flamingo walking (38733359000).jpg` (U.S. Fish and Wildlife Service) | public domain |
| `full075.jpg`  | `File:American Flamingo (Phoenicopterus ruber), Long Cay, Crooked Island, Bahamas 3.jpg` | CC0 |

`node build.mjs <folder with the two photos> <output folder>` writes `flamingo.webp` (needs Playwright + Chromium) and prints the part
rectangles for `R` in `js/bird.js`. After a rebuild, raise `?v=` in `js/bird.js` and `index.html`.

- `js/art.js` lights every vehicle, flyer and weather sprite, and seats or flies flamingos in them (markers explained at its top).
- `js/bird.js` draws a bird from the parts; `js/wardrobe.js` has every costume, by name; `js/holidays.js` says who wears what.
- Pages elsewhere (the kitchen TV) set `window.BIRD_PHOTO` and `window.BIRD_FONT` before loading them.
