#!/bin/bash
# final v2 render: 8 chunks, 4 parallel single-tab processes (concurrency 1 never produces tiled frames)
cd /home/user/animated-shorts/studio
B=out/bundle_v3
render() { local r=$1; local s=$(date +%s)
  npx remotion render $B Video out/v2/part_$r.mp4 --frames=$r --muted --concurrency=1 --timeout=240000 --crf=16 \
    --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome --gl=angle > out/v2/log_$r.txt 2>&1
  echo "$r exit $? secs $(( $(date +%s) - s ))" >> out/v2/status.txt; }
for wave in "0-234 235-469 470-704 705-939" "940-1174 1175-1409 1410-1644 1645-1875"; do
  for r in $wave; do render $r & done; wait
done
echo ALLDONE >> out/v2/status.txt
