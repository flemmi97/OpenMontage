# render MapLong in pieces of 90 frames, 4 at a time (resumable): seg.sh <outdir>
export O=$1; cd /home/user/OpenMontage/remotion-composer; mkdir -p $O
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
[ -d $O/bundle ] || npx remotion bundle projects/phone/index.tsx --out-dir $O/bundle --public-dir /home/user/OpenMontage/projects/phone/public > $O/bundle.log 2>&1
one() { a=$1; b=$2; n=$(printf %05d $a); [ -f $O/s$n.mp4 ] && exit 0; for i in 1 2; do timeout -k 10 1500 npx remotion render $O/bundle MapLong $O/tmp_$n.mp4 --frames=$a-$b --muted --concurrency=1 --timeout=120000 $BE --crf=16 --log=verbose > $O/s$n.log 2>&1 && mv $O/tmp_$n.mp4 $O/s$n.mp4 && break; done; }
export -f one
for a in $(seq 0 90 7428); do b=$((a+89)); [ $b -gt 7428 ] && b=7428; echo "$a $b"; done | xargs -P4 -L1 bash -c 'one $0 $1'
echo "SEGDONE $(ls $O/s*.mp4 | wc -l) of 83"
