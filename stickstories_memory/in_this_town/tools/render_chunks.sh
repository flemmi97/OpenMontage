# renders 4 ranges in parallel, one process each
S=/tmp/claude-0/s/440889570514/scratchpad/fin5
cd /home/user/OpenMontage/remotion-composer
BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
[ -f $S/bundle/index.html ] || npx remotion bundle projects/phone/index.tsx --out-dir=$S/bundle --public-dir=/home/user/OpenMontage/projects/phone/public
i=0; for r in 0-865 866-1731 1732-2597 2598-3463; do
 npx remotion render $S/bundle Knock $S/c$i.mp4 --frames=$r --muted --concurrency=1 $BE --crf=18 > $S/c$i.log 2>&1 &
 i=$((i+1)); done; wait; echo CHUNKSDONE
