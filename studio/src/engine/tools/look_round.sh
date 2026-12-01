#!/bin/bash
# ENGINE tool: one measured round of the premium-light loop. usage: look_round.sh <label> <bundle> "<exp flags or empty>"
# renders the fixed frame list (out/look/frames.txt) with the flags, and again with +noshadow, then prints the numbers
cd /home/user/animated-shorts/studio
L=$1; B=$2; E=$3; D=out/look/$L; rm -rf $D $D.ns; mkdir -p $D $D.ns
F=$(cat out/look/frames.txt)
EXP="$E" node src/engine/tools/stills.mjs $B $D $F >/dev/null 2>&1 &
EXP="${E:+$E+}noshadow" node src/engine/tools/stills.mjs $B $D.ns $F >/dev/null 2>&1 &
wait
python3 src/engine/tools/look_measure.py $D "$L" $D.ns
