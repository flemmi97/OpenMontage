from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
W,H=1080,1920
LIL=lambda s: ImageFont.truetype("lilita-one-latin-400-normal.ttf",s)
FRE=lambda s: ImageFont.truetype("fredoka-latin-700-normal.ttf",s)
# background: channel banner, cover-cropped, blurred, slightly darkened
bg=Image.open("/home/user/OpenMontage/stickstories_memory/kanal/bit_stories_banner_ohne_titel.png").convert("RGB")
s=H/bg.height; bg=bg.resize((int(bg.width*s),H)); x0=(bg.width-W)//2; bg=bg.crop((x0,0,x0+W,H))
bg=bg.filter(ImageFilter.GaussianBlur(14)); bg=ImageEnhance.Brightness(bg).enhance(0.72)
img=bg.convert("RGBA")
def text(d,xy,t,f,fill,stroke=10,sc="#2B1B4A",anchor="mm"):
    d.text(xy,t,font=f,fill=fill,stroke_width=stroke,stroke_fill=sc,anchor=anchor)
d=ImageDraw.Draw(img)
# header (below TikTok top UI ~ 220px)
pill=FRE(40); tw=d.textlength("BIT STORIES",font=pill)
d.rounded_rectangle([W/2-tw/2-34,250,W/2+tw/2+34,318],radius=34,fill="#FFFFFF")
d.text((W/2,284),"BIT STORIES",font=pill,fill="#E63946",anchor="mm")
text(d,(W/2,420),"2 NEW VIDEOS",LIL(132),"#FFD23F",stroke=12)
text(d,(W/2,535),"OUT TODAY!",LIL(96),"#FFFFFF",stroke=10)
def card(path,crop,label,cx,cy,ang,col):
    im=Image.open(path).convert("RGB").crop(crop); cw,ch=440,600
    r=max(cw/im.width,ch/im.height); im=im.resize((int(im.width*r),int(im.height*r)))
    ox=(im.width-cw)//2; oy=(im.height-ch)//2; im=im.crop((ox,oy,ox+cw,oy+ch))
    b=18; c=Image.new("RGBA",(cw+2*b,ch+2*b+110),(0,0,0,0)); cd=ImageDraw.Draw(c)
    cd.rounded_rectangle([0,0,c.width-1,c.height-1],radius=36,fill="#FFFFFF")
    m=Image.new("L",(cw,ch),0); ImageDraw.Draw(m).rounded_rectangle([0,0,cw-1,ch-1],radius=24,fill=255); c.paste(im,(b,b),m)
    fs=58
    while cd.textlength(label,font=LIL(fs))>cw-30: fs-=2
    cd.text((c.width/2,ch+2*b+44),label,font=LIL(fs),fill=col,anchor="mm",stroke_width=3,stroke_fill="#2B1B4A")
    # shadow
    sh=Image.new("RGBA",c.size,(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle([0,0,c.width-1,c.height-1],radius=36,fill=(0,0,0,150))
    sh=sh.rotate(ang,expand=True,resample=Image.BICUBIC).filter(ImageFilter.GaussianBlur(16)); c=c.rotate(ang,expand=True,resample=Image.BICUBIC)
    img.alpha_composite(sh,(int(cx-sh.width/2+10),int(cy-sh.height/2+18))); img.alpha_composite(c,(int(cx-c.width/2),int(cy-c.height/2)))
card("mb.png",(40,260,1040,1250),"MONSTER TOWN",290,1000,5,"#7B2CBF")
card("huss_cover.jpg",(60,470,1020,1790),"HUSS",790,1040,-5,"#E63946")
d=ImageDraw.Draw(img)
# NEW stickers
for (x,y,a) in [(120,640,14),(960,680,-12)]:
    st=Image.new("RGBA",(190,190),(0,0,0,0)); sd=ImageDraw.Draw(st); sd.ellipse([5,5,185,185],fill="#FFD23F",outline="#2B1B4A",width=7); sd.text((95,98),"NEW",font=LIL(62),fill="#E63946",anchor="mm")
    st=st.rotate(a,expand=True,resample=Image.BICUBIC); img.alpha_composite(st,(x-st.width//2,y-st.height//2))
text(d,(W/2,1500),"WHICH ONE IS",LIL(84),"#FFFFFF",stroke=9)
text(d,(W/2,1595),"YOUR FAVORITE?",LIL(84),"#FFD23F",stroke=9)
img.convert("RGB").save("story_today.png"); print("ok")
