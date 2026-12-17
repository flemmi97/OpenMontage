until grep -q RENDERDONE /tmp/claude-0/s/886431615016/scratchpad/sp2/final.log; do sleep 15; done
cd /tmp/claude-0/s/886431615016/scratchpad/mo/sfx && python3 mon_sfx.py && cd /tmp/claude-0/s/886431615016/scratchpad/mo && ffmpeg -loglevel error -y -i vo.wav -i sfx/sfx.wav -filter_complex "[0:a]aresample=48000,apad=whole_dur=116,pan=stereo|c0=c0|c1=c0,asplit=2[v][sc];[1:a]volume=0.32[s];[s][sc]sidechaincompress=threshold=0.03:ratio=4[sd];[v][sd]amix=inputs=2:normalize=0:duration=shortest,loudnorm=I=-16:TP=-1.5" -ar 48000 mix.wav
ffmpeg -loglevel error -y -i mix.wav -i /tmp/claude-0/s/886431615016/scratchpad/song/music_full.wav -filter_complex "[1:a]atrim=0:116,afade=t=out:st=114:d=2,volume=0.24[m];[0:a]asplit=2[v][sc];[m][sc]sidechaincompress=threshold=0.02:ratio=5[md];[v][md]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5" -ar 48000 mix_music.wav
cd /home/user/OpenMontage/remotion-composer; rm -rf node_modules/.cache
npx remotion render projects/phone/index.tsx Monster /tmp/claude-0/s/886431615016/scratchpad/mo/final_v.mp4 --public-dir=/home/user/OpenMontage/projects/phone/public --muted --concurrency=3 --gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --crf=18
cd /tmp/claude-0/s/886431615016/scratchpad/mo
ffmpeg -loglevel error -y -i final_v.mp4 -c:v libx264 -b:v 2600k -pass 1 -an -f null /dev/null && ffmpeg -loglevel error -y -i final_v.mp4 -i mix_music.wav -c:v libx264 -b:v 2600k -pass 2 -c:a aac -b:a 128k -shortest -movflags +faststart final_musik.mp4
ffmpeg -loglevel error -y -i final_v.mp4 -i mix.wav -c:v libx264 -b:v 2600k -pass 2 -c:a aac -b:a 128k -shortest -movflags +faststart final_ohne.mp4
echo RENDERDONE
