import json,sys,threading,urllib.request
q=open(sys.argv[1]).read(); o=sys.argv[2]
def a(m):
    d={"contents":[{"parts":[{"text":q}]}],"generationConfig":{"maxOutputTokens":9000}}
    r=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',json.dumps(d).encode(),{'Content-Type':'application/json','x-goog-api-key':'proxy-placeholder'})
    try: j=json.load(urllib.request.urlopen(r,timeout=200)); t=''.join(p.get('text','') for p in j['candidates'][0]['content'].get('parts',[]))
    except urllib.error.HTTPError as e: t=f'FEHLER {e.code} '+e.read().decode()[:300]
    open(f'{o}_{m}.txt','w').write(t); print('=====',m+'\n'+t)
T=[threading.Thread(target=a,args=(m,)) for m in ('gemini-pro-latest','gemini-3.8-flash')]; [t.start() for t in T]; [t.join() for t in T]
