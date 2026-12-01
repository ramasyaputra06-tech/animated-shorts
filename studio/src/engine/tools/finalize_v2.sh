#!/bin/bash
# v2 final assembly: splice fixes -> join -> motion blur -> dissolves -> voice
set -e
cd /home/user/animated-shorts/studio
V=out/v2; T=$V/tmp; mkdir -p $T
# 1. splice the re-rendered deck section (frames 520-564) into part 470-704
if [ -f out/v2fix/ship_520-564.mp4 ] && [ ! -f $V/.spliced ]; then
  P=$V/part_470-704.mp4; mv $P $T/orig_470-704.mp4
  ffmpeg -v error -y -i $T/orig_470-704.mp4 -vf "select='lt(n\,50)',setpts=N/30/TB" -r 30 -c:v libx264 -crf 14 -pix_fmt yuv420p $V/part_470-519.mp4
  ffmpeg -v error -y -i $T/orig_470-704.mp4 -vf "select='gte(n\,95)',setpts=N/30/TB" -r 30 -c:v libx264 -crf 14 -pix_fmt yuv420p $V/part_565-704.mp4
  cp out/v2fix/ship_520-564.mp4 $V/part_520-564.mp4; touch $V/.spliced
fi
# 2. frame counts must add up to 1876
tot=0; for f in $(ls $V/part_*.mp4 | sort -t_ -k2 -n); do n=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 $f | tr -d ,); echo "$f $n"; tot=$((tot+n)); done; echo "total frames $tot"
# 3. join (video only)
ls $V/part_*.mp4 | sort -t_ -k2 -n | sed "s|^|file '$PWD/|;s|$|'|" > $T/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $T/list.txt -c copy $T/joined.mp4
# 4. motion blur on fast frames, 5. dissolves where place / time changes
python3 src/engine/tools/mblur.py $T/joined.mp4 $T/mb.mp4 7 0.6
python3 src/engine/tools/dissolve.py $T/mb.mp4 $T/dis.mp4 14.739,29.421,33.345,40.123,45.273,52.522 8 0
# 6. voice
mkdir -p out/final
ffmpeg -v error -y -i $T/dis.mp4 -i public/06_krakatoa/voice.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/final/06_krakatoa_v2.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact out/final/06_krakatoa_v2.mp4
echo FINALIZED
