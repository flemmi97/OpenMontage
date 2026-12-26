import json,sys,urllib.request,urllib.error,concurrent.futures as cf
def one(m,p):
    d=json.dumps({"contents":[{"role":"user","parts":[{"text":p}]}],"generationConfig":{"temperature":0.6}}).encode()
    for k in range(2):
        try:
            j=json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',data=d,headers={'Content-Type':'application/json','x-goog-api-key':'proxy-placeholder'}),timeout=110)); return f"##### {j.get('modelVersion')} tokens {j.get('usageMetadata',{}).get('totalTokenCount')}\n"+''.join(q.get('text','') for q in j['candidates'][0]['content']['parts'])
        except urllib.error.HTTPError as e: r=f'{m} {e.code} {e.read()[:200]}'
        except Exception as e: r=f'{m} {e!r}'
    return r
def both(pp,pf,tag):
    with cf.ThreadPoolExecutor(2) as x: a=x.submit(one,'gemini-pro-latest',pp); b=x.submit(one,'gemini-flash-latest',pf); a,b=a.result(),b.result()
    open(tag+'_pro.txt','w').write(a); open(tag+'_flash.txt','w').write(b); print(a); print(); print(b)
