#!/bin/bash
# keep render_chunks alive until ALLDONE
R=/home/user/animated-shorts/Stick3D-Pack/02-videos/stonehenge/render
while ! grep -q ALLDONE $R/render.log 2>/dev/null; do
  if ! pgrep -f "render_chunks.sh Stonehenge" >/dev/null; then
    echo "$(date) (re)start" >> $R/watchdog.log
    setsid nohup bash /home/user/animated-shorts/Stick3D-Pack/tools/render_chunks.sh Stonehenge $R 0 8524 >/dev/null 2>&1 &
  fi
  sleep 60
done
echo "$(date) done" >> $R/watchdog.log
