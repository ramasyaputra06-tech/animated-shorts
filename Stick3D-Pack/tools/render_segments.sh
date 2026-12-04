#!/bin/bash
# usage: render_segments.sh <CompId> <outdir> <totalFrames> [parts=3] [scale=1]  -> resumable parts + ALLDONE in <outdir>/render.log
COMP=$1; OUT=$2; N=$3; P=${4:-3}; SC=${5:-1}; cd "$(dirname "$0")/../engine"; mkdir -p "$OUT"
for ((i=0;i<P;i++)); do a=$((N*i/P)); b=$((N*(i+1)/P-1)); o="$OUT/part_$(printf %02d $i)_$a-$b.mp4"; [ -s "$o" ] && continue
  for try in 1 2 3; do npx remotion render $COMP "$o" --frames=$a-$b --scale=$SC --gl=$(cat ../.gl-flag) --concurrency=4 --muted --timeout=900000 >> "$OUT/render.log" 2>&1 && break; done
done
echo ALLDONE >> "$OUT/render.log"
