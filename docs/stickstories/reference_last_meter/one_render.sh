#!/bin/bash
cd /home/user/OpenMontage/remotion-composer
P=/home/user/OpenMontage/projects/onepct; OUT=$P/renders/parts; mkdir -p $OUT
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
N=1155
for a in $(seq 0 600 $((N-1))); do b=$((a+599)); [ $b -gt $((N-1)) ] && b=$((N-1)); f=$OUT/part_$(printf %05d $a).mp4
  if [ -s $f ]; then d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f); python3 -c "import sys;sys.exit(0 if abs($d-($b-$a+1)/30)<0.1 else 1)" && continue; fi
  rm -f $OUT/tmp.mp4
  npx remotion render projects/onepct/index.tsx One $OUT/tmp.mp4 --public-dir=$P/public --frames=$a-$b --muted --crf=17 --concurrency=1 --gl=swangle --browser-executable $BR || exit 1
  mv $OUT/tmp.mp4 $f; echo "done $a $(date +%T)"
done
ls $OUT/part_*.mp4 | sed "s/^/file '/;s/$/'/" > $OUT/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $OUT/list.txt -f lavfi -i anullsrc=r=48000:cl=stereo -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart /home/user/OpenMontage/projects/whatif-ink-brand/youtube_own_music/last_meter.mp4 && echo "final ready"

