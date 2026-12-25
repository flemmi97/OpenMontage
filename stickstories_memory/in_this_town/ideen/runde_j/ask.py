import json,urllib.request,urllib.error,sys,concurrent.futures as cf,time
def go(a):
    m,P,search=a
    b={"contents":[{"role":"user","parts":[{"text":P}]}],"generationConfig":{"temperature":0.8}}
    if search: b["tools"]=[{"google_search":{}}]
    for tr in range(2):
        try:
            r=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",data=json.dumps(b).encode(),headers={"x-goog-api-key":"proxy-placeholder","Content-Type":"application/json"})
            c=json.load(urllib.request.urlopen(r,timeout=170))['candidates'][0]; return m,''.join(p.get('text','') for p in c['content']['parts']),[x.get('web',{}).get('title') for x in c.get('groundingMetadata',{}).get('groundingChunks',[])]
        except urllib.error.HTTPError as e: err=f'{e.code} {e.read()[:250]}'; time.sleep(3)
        except Exception as e: err=str(e)
    return m,'FEHLER '+err,[]
if __name__=='__main__':
    P=open(sys.argv[1]).read(); s=sys.argv[2]=='1'
    with cf.ThreadPoolExecutor(2) as ex:
        for m,t,q in ex.map(go,[(m,P,s) for m in ('gemini-pro-latest','gemini-3.8-flash')]): open(sys.argv[1][:-4]+'_'+m+'.txt','w').write(t); print('#####',m,'\n',t,'\nQUELLEN',q)
