#!/bin/bash
cd /home/user/OpenMontage/remotion-composer
P=/home/user/OpenMontage/projects/brain; O=/home/user/OpenMontage/projects/whatif-ink-brand/youtube_own_music
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
for pair in "BrainF:sfx:brain_at_3am:BrainCover" "ExamF:sfx_exam:brain_in_exam:ExamCover" "ShowerF:sfx_shower:brain_in_shower:none"; do
  IFS=: read C K N CV <<< "$pair"
  rm -rf node_modules/.cache
  npx remotion render projects/brain/index.tsx $C $P/v.mp4 --public-dir=$P/public --muted --crf=18 --concurrency=1 --gl=swangle --browser-executable $BR || exit 1
  ffmpeg -y -loglevel error -i $P/v.mp4 -i $P/assets/${K}_full.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-16:TP=-1.5 -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $O/$N.mp4 && rm $P/v.mp4 && echo "$C final ready"
  if [ "$CV" != none ]; then npx remotion still projects/brain/index.tsx $CV $P/cover.png --public-dir=$P/public --gl=swangle --browser-executable $BR && ffmpeg -y -loglevel error -i $P/cover.png -q:v 3 $O/${N}_cover.jpg && rm $P/cover.png && echo "$CV cover ready"; fi
done
DT="fontfile=/home/user/OpenMontage/projects/brain/public/patrickhand.ttf:fontsize=66:fontcolor=white:box=1:boxcolor=0x141A2A@0.88:boxborderw=22:x=44:y=300:enable='lt(t,3)'"
ffmpeg -y -loglevel error -i $O/brain_at_3am.mp4 -i $O/brain_in_shower.mp4 -i $O/brain_in_exam.mp4 -filter_complex "\
[0:v]trim=0:33.5,setpts=PTS-STARTPTS,drawtext=text='part 1':$DT[v0];[0:a]atrim=0:33.5,asetpts=PTS-STARTPTS[a0];\
[1:v]trim=0:30,setpts=PTS-STARTPTS,drawtext=text='part 2':$DT[v1];[1:a]atrim=0:30,asetpts=PTS-STARTPTS[a1];\
[2:v]setpts=PTS-STARTPTS,drawtext=text='part 3':$DT[v2];[2:a]asetpts=PTS-STARTPTS[a2];\
[v0][a0][v1][a1][v2][a2]concat=n=3:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 21 -preset medium -pix_fmt yuv420p -r 30 -c:a aac -b:a 160k -ar 48000 -movflags +faststart $O/brain_series_tiktok_long.mp4 && echo "compilation ready"
echo ALL DONE
