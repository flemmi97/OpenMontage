# render Fridge in pieces, 4 at a time: seg.sh <outdir>
export O=$1; cd /home/user/OpenMontage/remotion-composer; mkdir -p $O
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
[ -d $O/bundle ] || npx remotion bundle projects/phone/index.tsx --out-dir $O/bundle --public-dir /home/user/OpenMontage/projects/phone/public > $O/bundle.log 2>&1
one() { a=$1; b=$2; n=$(printf %05d $a); [ -f $O/s$n.mp4 ] && exit 0; npx remotion render $O/bundle Fridge $O/tmp_$n.mp4 --frames=$a-$b --muted --concurrency=1 $BE --crf=16 --log=verbose > $O/s$n.log 2>&1 && mv $O/tmp_$n.mp4 $O/s$n.mp4; }
export -f one
printf "%s\n" "0 43" "44 87" "88 117" "118 147" "148 207" "208 267" "268 308" "309 349" "350 398" "399 435" "436 467" "468 498" "499 525" "526 551" "552 589" "590 621" "622 659" "660 698" "699 744" "745 789" "790 835" "836 886" "887 937" "938 984" "985 1005" "1006 1057" "1058 1087" "1088 1117" "1118 1161" "1162 1205" "1206 1261" "1262 1296" "1297 1331" "1332 1365" "1366 1399" "1400 1445" "1446 1495" "1496 1544" | xargs -P4 -L1 bash -c 'one $0 $1'
echo "SEGDONE $(ls $O/s*.mp4 | wc -l)"
