# Boden-Pruefung der Folge: python3 check_by.py <log> [<log> ...]
import re,sys,json
G={};H=set()
for p in sys.argv[1:]:
    for l in open(p,errors='ignore'):
        m=re.search(r'GROUND (\d+) (\w+) (\{.*?\}) FLOAT (\{.*?\})',l)
        if m: G[int(m[1])]=(m[2],json.loads(m[3]),json.loads(m[4]))
        m=re.search(r'HITS (\[.*\]\])',l)
        if m: H.add(m[1])
n0,n1=min(G),max(G); miss=[f for f in range(n0,n1+1) if f not in G]
bad=[(f,k,n,v) for f,(k,a,b) in sorted(G.items()) for n,v in list(a.items())+list(b.items()) if v<-0.03 or n[0]=='!']
print(f'Bilder {n0}-{n1}: {len(G)}, fehlend {miss[:8]}'); print('im Boden/schwebend:',len(bad)); seen={}
for f,k,n,v in bad: seen.setdefault((k,n),[]).append((f,v))
for q,l in seen.items(): print(' ',q,len(l),'Bilder',l[0],'schlimmstes',min(l,key=lambda x:-abs(x[1])))
print('Simulation in allen Tabs gleich:',len(H)<=1); sys.exit(bool(miss or bad or len(H)>1))
