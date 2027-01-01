# render Sloth0 in pieces, 4 at a time: seg.sh <outdir>
export O=$1; cd /home/user/OpenMontage/remotion-composer; mkdir -p $O
export BE="--gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
[ -d $O/bundle ] || npx remotion bundle projects/phone/index.tsx --out-dir $O/bundle --public-dir /home/user/OpenMontage/projects/phone/public > $O/bundle.log 2>&1
one() { a=$1; b=$2; n=$(printf %05d $a); [ -f $O/s$n.mp4 ] && exit 0; npx remotion render $O/bundle Sloth0 $O/tmp_$n.mp4 --frames=$a-$b --muted --concurrency=1 $BE --crf=16 --log=verbose > $O/s$n.log 2>&1 && mv $O/tmp_$n.mp4 $O/s$n.mp4; }
export -f one
printf "%s\n" "0 37" "38 74" "75 112" "113 137" "138 162" "163 191" "192 218" "219 260" "261 302" "303 344" "345 384" "385 422" "423 466" "467 510" "511 538" "539 565" "566 610" "611 640" "641 669" "670 701" "702 732" "733 768" "769 814" "815 842" "843 877" "878 908" "909 932" "933 957" "958 993" "994 1017" "1018 1042" "1043 1063" "1064 1093" "1094 1128" "1129 1176" "1177 1218" "1219 1248" "1249 1279" "1280 1316" "1317 1358" "1359 1402" "1403 1426" "1427 1451" "1452 1486" "1487 1521" "1522 1564" "1565 1605" "1606 1649" "1650 1683" "1684 1721" "1722 1763" "1764 1805" | xargs -P4 -L1 bash -c 'one $0 $1'
echo "SEGDONE $(ls $O/s*.mp4 | wc -l)"
