# st.sh <name> "<frames>" [cols] [w]: landscape stills + sheet
S=/tmp/claude-0/s/440889570514/scratchpad/map; cd /home/user/OpenMontage/remotion-composer
node qa_multi.mjs projects/phone/index.tsx MapLong $S/$1 ${5:-0.4} "$2" 4 2>&1 | grep -E "FEHLER|QADONE|rror" | tee -a /dev/null | cut -c1-300
python3 - "$S/$1" "${3:-3}" "${4:-640}" <<'P'
import sys,glob
from PIL import Image,ImageDraw
d,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); F=sorted(glob.glob(d+'/f*.jpg')); h=w*9//16; r=(len(F)+c-1)//c
im=Image.new('RGB',(c*w,r*h)); dr=ImageDraw.Draw(im)
for i,p in enumerate(F): im.paste(Image.open(p).resize((w,h)),((i%c)*w,(i//c)*h)); dr.text(((i%c)*w+6,(i//c)*h+6),p[-9:-4],fill=(255,0,0))
im.save(d+'.jpg',quality=88)
P
