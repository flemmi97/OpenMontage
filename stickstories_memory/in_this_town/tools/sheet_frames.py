import sys,glob,json
from PIL import Image,ImageDraw
d=sys.argv[1]; names=dict((f,k) for k,f in json.loads(open(sys.argv[2]).read().splitlines()[1])) if len(sys.argv)>2 else {}
fs=sorted(glob.glob(f"{d}/f*.jpg")); per=10
for si in range(0,len(fs),per):
  ims=[Image.open(f) for f in fs[si:si+per]]; w,h=ims[0].size; cols=5; rows=(len(ims)+cols-1)//cols
  S=Image.new("RGB",(w*cols,h*rows)); dr=ImageDraw.Draw(S)
  for i,(f,im) in enumerate(zip(fs[si:si+per],ims)):
    x,y=(i%cols)*w,(i//cols)*h; S.paste(im,(x,y)); fr=int(f.split("/f")[-1][:5]); dr.rectangle([x,y,x+150,y+20],fill=(0,0,0)); dr.text((x+4,y+4),f"{fr} {names.get(fr,'')}",fill=(255,255,0))
  S.save(f"{d}/sheet{si//per}.jpg")
print(len(fs))
