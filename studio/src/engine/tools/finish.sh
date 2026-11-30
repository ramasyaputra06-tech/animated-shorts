#!/bin/bash
# ENGINE tool: join chunked renders, add the voice track, and make review contact sheets.
# usage: finish.sh <parts dir> <voice.wav> <out.mp4>     (parts are part_<a>-<b>.mp4, rendered with --muted)
#        finish.sh --sheet <video.mp4> <out.png> [every seconds=0.5] [from s] [to s]
set -e
if [ "$1" = "--sheet" ]; then
  v=$2; out=$3; step=${4:-0.5}; from=${5:-0}; to=${6:-9999}
  tmp=$(mktemp -d)
  ffmpeg -v error -ss "$from" -to "$to" -i "$v" -vf "fps=1/$step,scale=180:320,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='%{pts\:hms}':x=4:y=4:fontsize=14:fontcolor=white:box=1:boxcolor=black@0.6" "$tmp/f_%04d.png"
  n=$(ls "$tmp" | wc -l); cols=10; rows=$(( (n + cols - 1) / cols ))
  ffmpeg -v error -y -i "$tmp/f_%04d.png" -vf "tile=${cols}x${rows}:padding=2:color=white" -frames:v 1 "$out"
  rm -rf "$tmp"; echo "sheet $out ($n frames)"; exit 0
fi
dir=$1; voice=$2; out=$3
list=$(mktemp)
for f in $(ls "$dir"/part_*.mp4 | sort -t_ -k2 -n); do echo "file '$(realpath "$f")'" >> "$list"; done
ffmpeg -v error -y -f concat -safe 0 -i "$list" -i "$voice" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$out"
rm -f "$list"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact "$out"
