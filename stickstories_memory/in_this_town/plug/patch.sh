# patch.sh: re-render ranges into patch/ with a fresh bundle
S=/tmp/claude-0/s/440889570514/scratchpad/pl; export P=$S/patch; mkdir -p $P; cd /home/user/OpenMontage/remotion-composer
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
npx remotion bundle projects/phone/index.tsx --out-dir=$P/bundle --public-dir=/home/user/OpenMontage/projects/phone/public > $P/b.log 2>&1
printf '%s\n' 168-198 199-228 1078-1118 1119-1159 | xargs -P4 -I{} sh -c 'npx remotion render $P/bundle PL $P/{}.mp4 --frames={} --muted --concurrency=1 $BE --crf=16 --log=verbose > $P/{}.log 2>&1'
echo PATCHDONE
