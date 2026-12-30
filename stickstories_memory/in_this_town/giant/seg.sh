# render Giant0 in pieces, 4 at a time: seg.sh <outdir>
export O=$1; cd /home/user/OpenMontage/remotion-composer; mkdir -p $O
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
[ -d $O/bundle ] || npx remotion bundle projects/phone/index.tsx --out-dir $O/bundle --public-dir /home/user/OpenMontage/projects/phone/public > $O/bundle.log 2>&1
one() { a=$1; b=$2; n=$(printf %05d $a); [ -f $O/s$n.mp4 ] && exit 0; npx remotion render $O/bundle Giant0 $O/tmp_$n.mp4 --frames=$a-$b --muted --concurrency=1 $BE --crf=16 --log=verbose > $O/s$n.log 2>&1 && mv $O/tmp_$n.mp4 $O/s$n.mp4; }
export -f one
printf "%s\n" "0 38" "39 77" "78 136" "137 195" "196 261" "262 302" "303 343" "344 389" "390 435" "436 472" "473 509" "510 542" "543 586" "587 629" "630 664" "665 699" "700 735" "736 762" "763 798" "799 834" "835 878" "879 921" "922 949" "950 980" "981 1012" "1013 1059" "1060 1127" "1128 1171" "1172 1229" "1230 1282" "1283 1324" "1325 1365" "1366 1417" "1418 1467" "1468 1511" "1512 1559" "1560 1627" "1628 1691" "1692 1727" "1728 1764" "1765 1798" "1799 1833" "1834 1887" "1888 1943" "1944 1998" | xargs -P4 -L1 bash -c 'one $0 $1'
echo "SEGDONE $(ls $O/s*.mp4 | wc -l)"
