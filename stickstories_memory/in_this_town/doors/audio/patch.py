# nach tight.py + spread.py: Wortanfaenge rund um Lacher/Seufzer von Hand (aus Huellkurve + small.en)
import json
W=json.load(open('words.json')); F={ (224,"She's"):231,(1013,'Upside-down'):1024,(1042,'world!'):1044,(1126,"Don't."):1131,(2192,'Aaaah.'):2209,(2237,'Best'):2257,(2257,'moment'):2263,(2271,'of'):2272,(2280,'life.'):2281,(2446,'Same'):2451,(2455,'kitchen.'):2459,(2470,'Same'):2475,(2478,'table.'):2483,(2493,'Same'):2498,(2503,'Mom.'):2506,(2724,"I'm"):2725,(2728,'staying.'):2731}
for x in W:
    k=(round(x['s']*30),x['w'])
    if k in F: x['s']=F.pop(k)/30; x['e']=max(x['e'],x['s']+.1)
print('nicht gefunden',F); json.dump(W,open('words.json','w'))
for a,b in zip(W,W[1:]): assert b['s']>a['s'],(a,b); a['e']=min(a['e'],b['s'])
open('DRWords.ts','w').write("// G1 eleven_v3, 30 fps\nexport const MW: [string, number, number][] = "+json.dumps([[x["w"],round(x["s"]*30),round(x["e"]*30)] for x in W],ensure_ascii=False)+";\n")
