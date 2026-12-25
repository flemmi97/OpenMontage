# small preview: prev.sh <outdir> <nth> <scale>
S=/tmp/claude-0/s/440889570514/scratchpad/sp; O=$1; N=$2; SC=$3; mkdir -p $O; cd /home/user/OpenMontage/remotion-composer
BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
npx remotion bundle projects/phone/index.tsx --out-dir=$O/bundle --public-dir=/home/user/OpenMontage/projects/phone/public > $O/b.log 2>&1
for i in 0 1 2 3; do a=$((i*810)); b=$((a+809)); [ $b -gt 3233 ] && b=3233; npx remotion render $O/bundle SP $O/c$i.mp4 --frames=$a-$b --every-nth-frame=$N --scale=$SC --muted --concurrency=1 $BE --crf=20 --log=verbose > $O/c$i.log 2>&1 & done; wait; echo PREVDONE > $O/done
