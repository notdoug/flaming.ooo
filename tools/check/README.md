# Checks

Look at the site before publishing it. Each script serves this checkout itself, swaps the 3D map and the view counter for stand-ins, prints `ok` or `BAD` lines and exits 1 if anything is bad. The pictures still need a person to look at them.

| Script | What it does |
|---|---|
| `themes.mjs out.png [desktop\|phone] [theme ...]` | Every theme on one sheet. With all 25 give it two runs of half the list, or it takes over a minute |
| `rides.mjs out.png [scale] [hour] [filter]` | Every car, float, flyer and helicopter. `rides.mjs a.png 3 16.6 easter` looks closely at one, at sunset |
| `react.mjs out.png snow\|bathe\|ride\|duck\|dragon [phone]` | Makes the flamingos react |
| `weather.mjs out.png [phone]` | Rain, storm, wind, heat, snow and dust |
| `midnight.mjs out.png [phone]` | New Year's Eve, with the browser's clock set to seconds before midnight in Las Vegas |
| `sound.mjs` | Silent until switched on, then every sound is heard and none clips |
| `rules.mjs` | Pinned themes, dates, a dead counter, reduced motion |
| `speed.mjs [theme ...]` | Loading on a slow phone |

Needs Node and Playwright. If they are not where Node looks: `PLAYWRIGHT=/some/dir/ CHROMIUM=/usr/bin/chromium node tools/check/rules.mjs`. `SITE=https://flaming.ooo/` checks the live site instead of the checkout.

Run at most three at once on a small machine: the browser draws without a graphics card and uses about 1 GB.
