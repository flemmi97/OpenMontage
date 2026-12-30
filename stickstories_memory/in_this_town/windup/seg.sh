# render Wind0 in pieces, 4 at a time: seg.sh <outdir>
export O=$1; cd /home/user/OpenMontage/remotion-composer; mkdir -p $O
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
[ -d $O/bundle ] || npx remotion bundle projects/phone/index.tsx --out-dir $O/bundle --public-dir /home/user/OpenMontage/projects/phone/public > $O/bundle.log 2>&1
one() { a=$1; b=$2; n=$(printf %05d $a); [ -f $O/s$n.mp4 ] && exit 0; npx remotion render $O/bundle Wind0 $O/tmp_$n.mp4 --frames=$a-$b --muted --concurrency=1 $BE --crf=16 --log=verbose > $O/s$n.log 2>&1 && mv $O/tmp_$n.mp4 $O/s$n.mp4; }
export -f one
printf "%s\n" "0 48" "49 98" "99 162" "163 197" "198 233" "234 282" "283 325" "326 369" "370 420" "421 472" "473 510" "511 548" "549 575" "576 598" "599 613" "614 659" "660 705" "706 751" "752 798" "799 850" "851 888" "889 926" "927 949" "950 977" "978 1009" "1010 1040" "1041 1108" "1109 1160" "1161 1207" "1208 1254" "1255 1299" "1300 1339" "1340 1380" "1381 1422" "1423 1457" "1458 1493" "1494 1525" "1526 1562" "1563 1604" "1605 1646" "1647 1688" "1689 1731" "1732 1759" "1760 1827" "1828 1882" "1883 1927" "1928 1973" "1974 2037" "2038 2080" | xargs -P4 -L1 bash -c 'one $0 $1'
echo "SEGDONE $(ls $O/s*.mp4 | wc -l)"
