#!/bin/bash
# WW1 ep1: collect helper chunks (render-parts + render-fix), check full 0..9633 coverage, concat, mix audio, glow+unsharp -> out/WW1-Ep1-16x9.mp4
set -e; cd "$(dirname "$0")"; rm -rf render; mkdir -p render out
python3 - <<'P'
import glob, os, shutil, sys
files = [f for f in glob.glob('render-parts/part_c_*.mp4') + glob.glob('render-fix/part_c_*.mp4') if os.path.getsize(f) > 1024]
seg = sorted({(int(os.path.basename(f)[7:12]), int(os.path.basename(f)[13:18]), f) for f in files})
pick, nxt = [], 0
while nxt <= 9633:
    c = [s for s in seg if s[0] == nxt]
    if not c: sys.exit(f"GAP at frame {nxt}")
    s = max(c, key=lambda s: (s[2].startswith('render-fix'), s[1])); pick.append(s); nxt = s[1] + 1
for a, b, f in pick: shutil.copy(f, f"render/part_c_{a:05d}-{b:05d}.mp4")
print(len(pick), "chunks, frames 0..", nxt - 1)
P
O=out; ls render/part_*.mp4 | sort | sed "s|^|file '$PWD/|;s|$|'|" > $O/parts.txt
ffmpeg -y -v error -f concat -safe 0 -i $O/parts.txt -c:v libx264 -crf 10 -preset veryfast -pix_fmt yuv420p $O/video_raw.mp4
[ -s $O/voice_sfx.wav ] || (cd ../.. && python3 tools/mix_sfx.py 02-videos/ww1-ep1/voice-full.wav 02-videos/ww1-ep1/sfx-events.json 02-videos/ww1-ep1/out/voice_sfx.wav sfx)
[ -s $O/amb.wav ] || (cd ../.. && python3 tools/ambience.py 02-videos/ww1-ep1/ambience.json 02-videos/ww1-ep1/out/amb.wav)
[ -s $O/music.wav ] || (cd ../.. && python3 tools/music.py 02-videos/ww1-ep1/music.json 02-videos/ww1-ep1/out/music.wav)
ffmpeg -y -v error -i $O/voice_sfx.wav -i $O/amb.wav -i $O/music.wav -filter_complex \
 "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad,asplit=2[v][key];[1:a]volume=-2dB[am];[2:a]volume=-9dB[mu];[am][mu]amix=inputs=2:normalize=0[bed];[bed][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[duck];[v][duck]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" \
 -map "[a]" -t 321.11 $O/final_mix.wav
GLOW=$(python3 -I -c "import sys; sys.path.insert(0,'../../tools'); from glow import GLOW_FF; print(GLOW_FF)")
ffmpeg -y -v error -i $O/video_raw.mp4 -i $O/final_mix.wav -vf "$GLOW,unsharp=5:5:0.7" -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $O/WW1-Ep1-16x9.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact $O/WW1-Ep1-16x9.mp4
