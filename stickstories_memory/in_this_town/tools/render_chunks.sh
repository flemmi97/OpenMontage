# renders 4 ranges in parallel, one process each: render_chunks.sh <Composition> <frames total> <workdir>
C=$1; N=$2; S=$3; mkdir -p $S
cd /home/user/OpenMontage/remotion-composer
BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
[ -f $S/bundle/index.html ] || npx remotion bundle projects/phone/index.tsx --out-dir=$S/bundle --public-dir=/home/user/OpenMontage/projects/phone/public
Q=$(( (N+3)/4 )); for i in 0 1 2 3; do a=$((i*Q)); b=$((a+Q-1)); [ $b -ge $N ] && b=$((N-1))
 npx remotion render $S/bundle $C $S/c$i.mp4 --frames=$a-$b --muted --concurrency=1 $BE --crf=18 > $S/c$i.log 2>&1 &
done; wait; echo CHUNKSDONE
