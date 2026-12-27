# render Steps in pieces, 4 at a time: seg.sh <outdir>
export O=$1; cd /home/user/OpenMontage/remotion-composer; mkdir -p $O
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
[ -d $O/bundle ] || npx remotion bundle projects/phone/index.tsx --out-dir $O/bundle --public-dir /home/user/OpenMontage/projects/phone/public > $O/bundle.log 2>&1
one() { a=$1; b=$2; n=$(printf %05d $a); [ -f $O/s$n.mp4 ] && exit 0; npx remotion render $O/bundle Steps $O/tmp_$n.mp4 --frames=$a-$b --muted --concurrency=1 $BE --crf=16 --log=verbose > $O/s$n.log 2>&1 && mv $O/tmp_$n.mp4 $O/s$n.mp4; }
export -f one
printf "%s\n" "0 59" "60 117" "118 185" "186 225" "226 276" "277 327" "328 369" "370 429" "430 477" "478 524" "525 574" "575 631" "632 704" "705 767" "768 804" "805 846" "847 888" "889 935" "936 963" "964 997" "998 1031" "1032 1080" "1081 1129" "1130 1185" "1186 1206" "1207 1277" "1278 1331" "1332 1383" "1384 1445" "1446 1485" "1486 1525" | xargs -P4 -L1 bash -c 'one $0 $1'
echo "SEGDONE $(ls $O/s*.mp4 | wc -l)"
