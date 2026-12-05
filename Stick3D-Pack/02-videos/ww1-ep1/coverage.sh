#!/bin/bash
# which 120-frame chunks of 0..9633 are on origin yet
cd "$(dirname "$0")/../../.."; git fetch -q origin ccr-ff0b3e6a-vdoyvs
have=$(git ls-tree --name-only origin/ccr-ff0b3e6a-vdoyvs Stick3D-Pack/02-videos/ww1-ep1/render-parts/ | xargs -n1 basename 2>/dev/null)
n=0; miss=""; for ((a=0;a<=9633;a+=120)); do b=$((a+119)); ((b>9633)) && b=9633
  f=part_c_$(printf %05d $a)-$(printf %05d $b).mp4; echo "$have" | grep -qx $f && n=$((n+1)) || miss="$miss $a"; done
echo "chunks on origin: $n/81"; echo "missing starts:$miss"
