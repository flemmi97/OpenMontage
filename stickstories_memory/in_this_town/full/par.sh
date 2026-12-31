#!/bin/bash
# par.sh <tag> a-b a-b ... : einmal buendeln, dann Abschnitte gleichzeitig (je 1 Tab)
cd /home/user/OpenMontage/remotion-composer; W=/tmp/claude-0/s/756142612128/scratchpad/full; T=$1; shift
rm -rf $W/bundle_$T; npx remotion bundle projects/phone/index.tsx --out-dir=$W/bundle_$T --public-dir=/home/user/OpenMontage/projects/phone/public > $W/bundle_$T.log 2>&1 || { echo BUNDLEFAIL; exit 1; }
export W T; printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 's=$(date +%s); npx remotion render $W/bundle_$T NF $W/seg_${T}_{}.mp4 --frames={} --muted --concurrency=1 --gl=swangle --crf=12 --timeout=180000 --log=verbose --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell > $W/seg_${T}_{}.log 2>&1 && echo "OK {} $(( $(date +%s)-s ))s" || echo "FAIL {}"'
rm -rf $W/bundle_$T; echo ALLDONE
