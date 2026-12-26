import json,urllib.request,sys,concurrent.futures as cf
P=open(sys.argv[1]).read(); R=sys.argv[2]
def ask(m):
    r=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',json.dumps({"contents":[{"parts":[{"text":P}]}]}).encode(),{'Content-Type':'application/json','x-goog-api-key':'proxy-placeholder'})
    try:
        d=json.load(urllib.request.urlopen(r,timeout=170)); t=''.join(p.get('text','') for p in d['candidates'][0]['content']['parts'])
    except Exception as e: t='FEHLER '+str(e)
    open(f'ideen/runde_m/{R}_{m}.txt','w').write(t); return m,t
with cf.ThreadPoolExecutor() as x:
    for m,t in x.map(ask,['gemini-pro-latest','gemini-3.8-flash']): print('=====',m,'\n',t)
