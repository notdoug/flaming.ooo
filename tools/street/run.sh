#!/bin/sh
# ./run.sh <themes|all> [day,night] [width height samples]: renders on the M1 and copies the PNGs to $OUT
M=openclaw@10.0.0.93; OUT=${OUT:-/tmp/street}; cd "$(dirname "$0")"
ssh $M 'mkdir -p ~/skyline-render/src/street ~/skyline-render/out/street' && scp -q street.py $M:skyline-render/src/street/ &&
ssh $M "cd ~/skyline-render && ./Blender.app/Contents/MacOS/Blender -b -P src/street/street.py -- \$PWD/out/street $* 2>&1 | grep -E 'Error|Traceback|line [0-9]|DONE'"
mkdir -p "$OUT" && scp -q "$M:skyline-render/out/street/*.png" "$OUT"/
