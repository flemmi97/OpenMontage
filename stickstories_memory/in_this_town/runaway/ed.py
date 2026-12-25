import sys
def run(p,L):
    s=open(p).read()
    for a,b in L:
        n=s.count(a)
        if n!=1: print('!!',n,a[:70]); continue
        s=s.replace(a,b)
    open(p,'w').write(s)
