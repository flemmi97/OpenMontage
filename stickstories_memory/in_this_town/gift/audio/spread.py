# nach words.py: Woerter, die nach einer Tonbeginn-Korrektur aufeinander kleben, mit Mindestdauer auseinanderziehen -> WGWords.ts
import json,re
W=json.load(open("words.json"))
md=lambda w:min(0.30,0.09+0.025*len(re.sub(r"[^A-Za-z]","",w)))
for a,b in zip(W,W[1:]):
    if b["s"]<a["s"]+md(a["w"]): b["s"]=round(a["s"]+md(a["w"]),2)
    a["e"]=min(max(a["e"],a["s"]+0.08),b["s"]); b["e"]=max(b["e"],b["s"]+0.08)
json.dump(W,open("words.json","w"))
open("WGWords.ts","w").write("// whisper large-v3, Wortanfaenge auf Tonbeginn korrigiert, 30 fps\nexport const MW: [string, number, number][] = "+json.dumps([[x["w"],round(x["s"]*30),round(x["e"]*30)] for x in W],ensure_ascii=False)+";\n")
print(" ".join(f"{x['w']}@{round(x['s']*30)}" for x in W))
