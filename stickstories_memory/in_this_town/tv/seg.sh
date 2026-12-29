# render Tv0 in pieces, 4 at a time: seg.sh <outdir>
export O=$1; cd /home/user/OpenMontage/remotion-composer; mkdir -p $O
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
[ -d $O/bundle ] || npx remotion bundle projects/phone/index.tsx --out-dir $O/bundle --public-dir /home/user/OpenMontage/projects/phone/public > $O/bundle.log 2>&1
one() { a=$1; b=$2; n=$(printf %05d $a); [ -f $O/s$n.mp4 ] && exit 0; npx remotion render $O/bundle Tv0 $O/tmp_$n.mp4 --frames=$a-$b --muted --concurrency=1 $BE --crf=16 --log=verbose > $O/s$n.log 2>&1 && mv $O/tmp_$n.mp4 $O/s$n.mp4; }
export -f one
printf "%s\n" "0 45" "46 99" "100 131" "132 164" "165 207" "208 241" "242 275" "276 321" "322 345" "346 385" "386 426" "427 467" "468 516" "517 571" "572 629" "630 674" "675 719" "720 764" "765 805" "806 827" "828 845" "846 867" "868 902" "903 947" "948 989" "990 1023" "1024 1063" "1064 1103" "1104 1147" "1148 1190" | xargs -P4 -L1 bash -c 'one $0 $1'
echo "SEGDONE $(ls $O/s*.mp4 | wc -l)"
