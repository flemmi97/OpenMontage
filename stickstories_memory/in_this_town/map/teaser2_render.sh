# patch.sh <outdir> "a-b a-b ...": renders only these frame ranges with a fresh bundle, 4 at a time
export O=$1; cd /home/user/OpenMontage/remotion-composer; mkdir -p $O
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
[ -d $O/bundle ] || npx remotion bundle projects/phone/index.tsx --out-dir $O/bundle --public-dir /home/user/OpenMontage/projects/phone/public > $O/bundle.log 2>&1
one() { a=${1%-*}; b=${1#*-}; n=$(printf p%05d_%05d $a $b); [ -f $O/$n.mp4 ] && exit 0; for i in 1 2; do timeout -k 10 1500 npx remotion render $O/bundle MapTeaser2 $O/tmp_$n.mp4 --frames=$a-$b --muted --concurrency=1 --timeout=120000 $BE --crf=16 --log=verbose > $O/$n.log 2>&1 && mv $O/tmp_$n.mp4 $O/$n.mp4 && break; done; }
export -f one
echo "$2" | tr ' ' '\n' | xargs -P4 -I{} bash -c 'one {}'
echo "PATCHDONE $(ls $O/p*.mp4 | wc -l) of $(echo $2 | wc -w)"
