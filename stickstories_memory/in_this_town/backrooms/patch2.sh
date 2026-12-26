# patch.sh: re-render ranges into patch/ with a fresh bundle
S=/tmp/claude-0/s/440889570514/scratchpad/br; export P=$S/patch2; mkdir -p $P; cd /home/user/OpenMontage/remotion-composer
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
npx remotion bundle projects/phone/index.tsx --out-dir=$P/bundle --public-dir=/home/user/OpenMontage/projects/phone/public > $P/b.log 2>&1
printf '%s\n' 60-112 440-480 958-1007 1008-1056 | xargs -P4 -I{} sh -c 'npx remotion render $P/bundle BR $P/{}.mp4 --frames={} --muted --concurrency=1 $BE --crf=16 --log=verbose > $P/{}.log 2>&1'
echo PATCHDONE
