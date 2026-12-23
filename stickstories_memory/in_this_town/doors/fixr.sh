# fixr.sh a-b ... : neu buendeln und Bereiche nachrendern
W=/tmp/claude-0/s/756142612128/scratchpad/dr; cd /home/user/OpenMontage/remotion-composer
npx remotion bundle projects/phone/index.tsx --out-dir=$W/bundle2 --public-dir=/home/user/OpenMontage/projects/phone/public > $W/fix.log 2>&1 || { echo BUNDLEFAIL; exit 1; }
for r in "$@"; do npx remotion render $W/bundle2 DR $W/fix/$r.mp4 --frames=$r --muted --concurrency=4 --gl=swangle --crf=12 --timeout=180000 --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell >> $W/fix.log 2>&1 && echo ok $r || echo FAIL $r; done
