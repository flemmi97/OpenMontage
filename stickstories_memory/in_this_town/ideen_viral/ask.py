import sys; sys.path.insert(0,'../handy')
from concurrent.futures import ThreadPoolExecutor
from vask import one
q,o=sys.argv[1:3]; t=open(q).read()
M=['gemini-pro-latest','gemini-3.8-flash']
for m,a in zip(M,ThreadPoolExecutor(2).map(lambda m:one(m,t,[]),M)): open(f'{o}_{m}.txt','w').write(a); print(a,'\n')
