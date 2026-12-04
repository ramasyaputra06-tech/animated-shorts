#!/bin/bash
R=/home/user/animated-shorts/Stick3D-Pack/02-videos/stonehenge/render-parts
mkdir -p $R
while ! grep -q ALLDONE $R/render.log 2>/dev/null; do
  if ! pgrep -f "render_chunks.sh Stonehenge" >/dev/null; then
    setsid nohup bash /home/user/animated-shorts/Stick3D-Pack/tools/render_chunks.sh Stonehenge $R 1150 2069 >/dev/null 2>&1 &
  fi
  sleep 60
done
