# Boden-Pruefung ueber ALLE Bilder. Aufruf: python3 check_ground.py <render.log> <anzahl_bilder>
# Render vorher mit --log=verbose starten; die Szene schreibt je Bild "GROUND f [tiefster Punkt je Figur] FLOAT [Abstand zur Auflage]".
import re,sys,json
G={}; H=set()
for l in open(sys.argv[1],errors='ignore'):
    m=re.search(r'GROUND (\d+) (\[.*?\]) FLOAT (\[.*?\])',l)
    if m: G[int(m[1])]=(json.loads(m[2]),json.loads(m[3]))
    m=re.search(r'HITS (\[.*\]\])',l)
    if m: H.add(m[1])
n=int(sys.argv[2]); miss=[f for f in range(n) if f not in G]
sink=[(f,i,v) for f,(a,_) in sorted(G.items()) for i,v in enumerate(a) if v is not None and v<-0.03]
last=G[max(G)][1]; floaty=[(i,v) for i,v in enumerate(last) if v is not None and abs(v)>0.05]
print('Bilder geprueft',len(G),'fehlend',miss[:10]); print('im Boden:',len(sink),sink[:20]); print('schwebt im letzten Bild:',floaty); print('Simulation in allen Tabs gleich:',len(H)==1)
sys.exit(bool(miss or sink or floaty or len(H)!=1))
