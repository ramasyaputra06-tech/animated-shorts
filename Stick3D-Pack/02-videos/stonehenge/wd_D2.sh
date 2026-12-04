#!/bin/bash
# helper D, round 2: frames 5750-6209 (230-frame chunks), then 7130-7589 (115-frame chunks), one at a time
R=/home/user/animated-shorts/Stick3D-Pack/02-videos/stonehenge/render-parts
T=/home/user/animated-shorts/Stick3D-Pack/tools/render_chunks.sh
ok(){ for f in "$@"; do [ $(stat -c%s "$R/$f" 2>/dev/null || echo 0) -gt 1024 ] || return 1; done; }
P1="part_c_05750-05979.mp4 part_c_05980-06209.mp4"
P2="part_c_07130-07244.mp4 part_c_07245-07359.mp4 part_c_07360-07474.mp4 part_c_07475-07589.mp4"
mkdir -p $R
while true; do
  if ! ok $P1; then ARGS="5750 6209"
  elif ! ok $P2; then ARGS="7130 7589 115"
  else break; fi
  pgrep -f "render_chunks.sh Stonehenge" >/dev/null || setsid nohup bash $T Stonehenge $R $ARGS >/dev/null 2>&1 < /dev/null &
  sleep 60
done
