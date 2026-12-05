#!/bin/bash
# Render helper for WW1Ep1: renders frames START..END in 120-frame chunks, restarts itself if it dies,
# and pushes each finished chunk to the branch. usage: helper_ww1.sh START END TAG
S=$1; E=$2; TAG=$3; C=120; BR=ccr-ff0b3e6a-vdoyvs
R=/home/user/animated-shorts; P=$R/Stick3D-Pack; OUT=$P/02-videos/ww1-ep1/render-parts; mkdir -p $OUT
LOG=$OUT/helper-$TAG.log
names() { for ((a=S;a<=E;a+=C)); do b=$((a+C-1)); ((b>E)) && b=$E; echo "part_c_$(printf %05d $a)-$(printf %05d $b).mp4"; done; }
missing() { n=0; for f in $(names); do [ -s $OUT/$f ] || n=$((n+1)); done; echo $n; }
push() { cd $R; for f in $(names); do [ -s $OUT/$f ] && git add -f $OUT/$f; done
  git diff --cached --quiet && return 0
  git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qm "WW1 ep1 render: chunks $TAG" >> $LOG 2>&1
  for i in 1 2 3 4 5 6; do git pull -q --rebase origin $BR >> $LOG 2>&1 && git push -q origin HEAD:$BR >> $LOG 2>&1 && return 0; git rebase --abort >/dev/null 2>&1; sleep $((i*7)); done; }
while [ "$(missing)" -gt 0 ]; do
  if ! pgrep -f "render_chunks.sh WW1Ep1 $OUT $S " >/dev/null; then
    echo "$(date -u) (re)start, missing $(missing)" >> $LOG
    setsid nohup bash $P/tools/render_chunks.sh WW1Ep1 $OUT $S $E $C >/dev/null 2>&1 &
  fi
  push; sleep 60
done
push; echo "$(date -u) HELPER DONE $TAG" >> $LOG
