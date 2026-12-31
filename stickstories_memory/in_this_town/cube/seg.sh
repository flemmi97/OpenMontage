# render Cube0 in pieces, 4 at a time: seg.sh <outdir>
export O=$1; cd /home/user/OpenMontage/remotion-composer; mkdir -p $O
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
[ -d $O/bundle ] || npx remotion bundle projects/phone/index.tsx --out-dir $O/bundle --public-dir /home/user/OpenMontage/projects/phone/public > $O/bundle.log 2>&1
one() { a=$1; b=$2; n=$(printf %05d $a); [ -f $O/s$n.mp4 ] && exit 0; npx remotion render $O/bundle Cube0 $O/tmp_$n.mp4 --frames=$a-$b --muted --concurrency=1 $BE --crf=16 --log=verbose > $O/s$n.log 2>&1 && mv $O/tmp_$n.mp4 $O/s$n.mp4; }
export -f one
printf "%s\n" "0 39" "40 78" "79 117" "118 155" "156 194" "195 238" "239 279" "280 304" "305 330" "331 362" "363 396" "397 429" "430 459" "460 498" "499 545" "546 587" "588 628" "629 669" "670 710" "711 759" "760 781" "782 817" "818 852" "853 900" "901 940" "941 985" "986 1005" "1006 1026" "1027 1051" "1052 1072" "1073 1098" "1099 1122" "1123 1161" "1162 1198" "1199 1235" "1236 1289" "1290 1345" "1346 1403" "1404 1463" "1464 1512" "1513 1548" "1549 1583" "1584 1638" | xargs -P4 -L1 bash -c 'one $0 $1'
echo "SEGDONE $(ls $O/s*.mp4 | wc -l)"
