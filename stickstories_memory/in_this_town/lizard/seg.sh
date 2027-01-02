# render Liz0 in pieces, 4 at a time: seg.sh <outdir>
export O=$1; cd /home/user/OpenMontage/remotion-composer; mkdir -p $O
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
[ -d $O/bundle ] || npx remotion bundle projects/phone/index.tsx --out-dir $O/bundle --public-dir /home/user/OpenMontage/projects/phone/public > $O/bundle.log 2>&1
one() { a=$1; b=$2; n=$(printf %05d $a); [ -f $O/s$n.mp4 ] && exit 0; npx remotion render $O/bundle Liz0 $O/tmp_$n.mp4 --frames=$a-$b --muted --timeout=300000 --concurrency=1 $BE --crf=16 --log=verbose > $O/s$n.log 2>&1 && mv $O/tmp_$n.mp4 $O/s$n.mp4; }
export -f one
printf "%s\n" "0 32" "33 65" "66 98" "99 131" "132 164" "165 197" "198 230" "231 263" "264 296" "297 329" "330 362" "363 395" "396 428" "429 461" "462 494" "495 527" "528 560" "561 593" "594 626" "627 659" "660 692" "693 725" "726 758" "759 791" "792 824" "825 857" "858 890" "891 923" "924 956" "957 989" "990 1022" "1023 1055" "1056 1088" "1089 1121" "1122 1154" "1155 1187" "1188 1220" "1221 1253" "1254 1286" "1287 1319" "1320 1352" "1353 1385" "1386 1418" "1419 1451" "1452 1484" "1485 1517" "1518 1550" "1551 1583" "1584 1616" "1617 1649" "1650 1682" "1683 1715" "1716 1748" "1749 1781" "1782 1814" "1815 1850" | xargs -P4 -L1 bash -c 'one $0 $1'
echo "SEGDONE $(ls $O/s*.mp4 | wc -l)"
