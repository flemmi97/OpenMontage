# render only the new parts (0-595, 1748-1811); the middle comes from v2 final.mp4 (old frame 160-1311)
export O=$1; cd /home/user/OpenMontage/remotion-composer
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
[ -d $O/bundle ] || npx remotion bundle projects/phone/index.tsx --out-dir $O/bundle --public-dir /home/user/OpenMontage/projects/phone/public > $O/bundle.log 2>&1
one() { a=$1; b=$2; n=$(printf %05d $a); [ -f $O/s$n.mp4 ] && exit 0; npx remotion render $O/bundle B3 $O/tmp_$n.mp4 --frames=$a-$b --muted --concurrency=1 $BE --crf=16 --log=verbose > $O/s$n.log 2>&1 && mv $O/tmp_$n.mp4 $O/s$n.mp4; }
export -f one
printf "%s\n" "0 56" "57 113" "114 169" "170 241" "242 319" "1748 1811" "320 408" "409 495" "496 553" "554 595" | xargs -P4 -L1 bash -c 'one $0 $1'
echo "SEGDONE $(ls $O/s*.mp4 | wc -l)"
