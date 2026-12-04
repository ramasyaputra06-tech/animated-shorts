#!/bin/bash
# Build render/ from helper chunks (render-parts + render-alt), check full 0..8524 coverage with no overlap, then run finish.sh
set -e; cd "$(dirname "$0")"; rm -rf render; mkdir render
python3 - <<'P'
import glob, os, shutil, sys
files = [f for f in glob.glob('render-parts/part_c_*.mp4') + glob.glob('render-alt/part_c_*.mp4') + glob.glob('render-fix/part_c_*.mp4') if os.path.getsize(f) > 1024]
seg = sorted({(int(os.path.basename(f)[7:12]), int(os.path.basename(f)[13:18]), f) for f in files})
pick, nxt = [], 0
while nxt <= 8524:
    c = [s for s in seg if s[0] == nxt]
    if not c: sys.exit(f"GAP at frame {nxt}")
    s = max(c, key=lambda s: (s[2].startswith('render-fix'), s[1])); pick.append(s); nxt = s[1] + 1
for a, b, f in pick: shutil.copy(f, f"render/part_c_{a:05d}-{b:05d}.mp4")
print(len(pick), "chunks, frames 0..", nxt - 1)
P
bash finish.sh
