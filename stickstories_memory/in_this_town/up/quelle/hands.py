import re,sys,json
B={}
for l in open(sys.argv[1]):
    m=re.search(r'GROUND (\d+) (\w+) (\{.*?\}) FLOAT',l)
    if m:
        for k,v in json.loads(m[3]).items():
            if re.search(r'H[01]$',k) and v>0.06: B.setdefault((m[2],k),[]).append((int(m[1]),v))
for k,v in B.items(): print(k,len(v),'max',max(v,key=lambda q:q[1]),'von',v[0][0],'bis',v[-1][0])
