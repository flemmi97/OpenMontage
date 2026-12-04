import sys, glob, re
from PIL import Image, ImageDraw
d=sys.argv[1]; per=int(sys.argv[2]) if len(sys.argv)>2 else 8
num=lambda x: float(re.search(r"s_([\d.]+?)\.png$", x).group(1))
fs=sorted(glob.glob(f"{d}/s_*.png"), key=num)
for si in range(0,len(fs),per):
    lst=fs[si:si+per]; ims=[Image.open(f) for f in lst]; w,h=ims[0].size; cols=4; rows=(len(ims)+cols-1)//cols
    S=Image.new("RGB",(w*cols,h*rows),(0,0,0)); dr=ImageDraw.Draw(S)
    for i,(f,im) in enumerate(zip(lst,ims)): S.paste(im,((i%cols)*w,(i//cols)*h)); dr.rectangle([(i%cols)*w,(i//cols)*h,(i%cols)*w+70,(i//cols)*h+22],fill=(0,0,0)); dr.text(((i%cols)*w+6,(i//cols)*h+5),str(num(f)),fill=(255,255,0))
    S.save(f"{d}/sheet{si//per}.jpg")
print(len(fs))
