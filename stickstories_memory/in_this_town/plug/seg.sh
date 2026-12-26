# resumable render in 81-frame pieces: seg.sh <outdir>
export O=$1; cd /home/user/OpenMontage/remotion-composer
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
one() { a=$1; b=$((a+80)); [ $b -gt 1291 ] && b=1291; n=$(printf %05d $a); [ -f $O/s$n.mp4 ] && exit 0; npx remotion render $O/bundle PL $O/tmp_$n.mp4 --frames=$a-$b --muted --concurrency=1 $BE --crf=18 --log=verbose > $O/s$n.log 2>&1 && mv $O/tmp_$n.mp4 $O/s$n.mp4; }
export -f one
seq 0 81 1291 | xargs -P4 -I{} bash -c 'one {}'
echo "SEGDONE $(ls $O/s*.mp4 | wc -l)"
