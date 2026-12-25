cd /home/user/OpenMontage/remotion-composer; W=/tmp/claude-0/s/756142612128/scratchpad/ra
rm -rf $W/bundle_p; npx remotion bundle projects/phone/index.tsx --out-dir=$W/bundle_p --public-dir=/home/user/OpenMontage/projects/phone/public > $W/bp.log 2>&1
npx remotion render $W/bundle_p RA $W/prev.mp4 --every-nth-frame=${1:-8} --scale=0.25 --muted --concurrency=4 --gl=swangle --timeout=180000 --log=verbose --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell > $W/prev.log 2>&1
cd $W; rm -f pv_*.jpg; ffmpeg -v error -y -i prev.mp4 -vf "scale=170:-2,tile=14x5" -q:v 4 pv_%02d.jpg; ls pv_*; grep -c GROUND prev.log; python3 /home/user/OpenMontage/stickstories_memory/in_this_town/achoo/check_by.py prev.log
