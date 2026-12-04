#!/bin/bash
# usage: render_chunks.sh <CompId> <outdir> <startFrame> <endFrame> [chunk=230] [scale=1]
# Small resumable chunks (part_c_SSSSS-EEEEE.mp4, sorts after part_NN_*), written via .tmp so a killed run never leaves a broken file.
COMP=$1; OUT=$2; S=$3; E=$4; C=${5:-230}; SC=${6:-1}; cd "$(dirname "$0")/../engine"; mkdir -p "$OUT"
for ((a=S;a<=E;a+=C)); do b=$((a+C-1)); ((b>E)) && b=$E; o="$OUT/part_c_$(printf %05d $a)-$(printf %05d $b).mp4"; [ -s "$o" ] && continue
  for try in 1 2 3; do npx remotion render $COMP "$o.tmp.mp4" --frames=$a-$b --scale=$SC --gl=$(cat ../.gl-flag) --concurrency=4 --muted --timeout=900000 >> "$OUT/render.log" 2>&1 && mv "$o.tmp.mp4" "$o" && break; done
done
echo ALLDONE >> "$OUT/render.log"
