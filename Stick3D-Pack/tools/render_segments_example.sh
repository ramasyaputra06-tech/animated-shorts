#!/bin/bash
cd /home/user/pack/Stick3D-Pack/engine
for r in 0-599 600-1199 1200-1628; do
  out=../02-videos/celeste/out/part_$r.mp4
  [ -s "$out" ] && continue
  for try in 1 2; do npx remotion render Celeste $out --frames=$r --gl=$(cat ../.gl-flag) --concurrency=4 --muted --timeout=120000 >> ../02-videos/celeste/render.log 2>&1 && break; done
done
echo ALLDONE >> ../02-videos/celeste/render.log
