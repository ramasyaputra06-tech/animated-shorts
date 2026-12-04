#!/bin/bash
# Stonehenge finish: concat render parts -> mix audio (voice+sfx, ducked ambience+music, -14 LUFS) -> glow + unsharp -> final mp4
set -e; cd "$(dirname "$0")"; R=render; O=out
ls $R/part_*.mp4 | sort | sed "s|^|file '$PWD/|;s|$|'|" > $O/parts.txt
ffmpeg -y -v error -f concat -safe 0 -i $O/parts.txt -c:v libx264 -crf 10 -preset veryfast -pix_fmt yuv420p $O/video_raw.mp4
ffmpeg -y -v error -i $O/voice_sfx.wav -i $O/amb.wav -i $O/music.wav -filter_complex \
 "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[v][key];[1:a]volume=-2dB[am];[2:a]volume=-9dB[mu];[am][mu]amix=inputs=2:normalize=0[bed];[bed][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[duck];[v][duck]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" \
 -map "[a]" -t 284.14 $O/final_mix.wav
GLOW=$(python3 -I -c "import sys; sys.path.insert(0,'../../tools'); from glow import GLOW_FF; print(GLOW_FF)")
ffmpeg -y -v error -i $O/video_raw.mp4 -i $O/final_mix.wav -vf "$GLOW,unsharp=5:5:0.7" -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $O/Stonehenge-16x9.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact $O/Stonehenge-16x9.mp4
