import json,base64,urllib.request,urllib.error,concurrent.futures as cf
def one(m,p,v):
    parts=[]
    for q in v: parts.append({"inlineData":{"mimeType":"video/mp4","data":base64.b64encode(open(q,'rb').read()).decode()},"videoMetadata":{"fps":4}})
    d=json.dumps({"contents":[{"role":"user","parts":parts+[{"text":p}]}],"generationConfig":{"temperature":0.5}}).encode(); r=''
    for k in range(2):
        try:
            j=json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',data=d,headers={'Content-Type':'application/json','x-goog-api-key':'proxy-placeholder'}),timeout=240)); return f"##### {j.get('modelVersion')}\n"+''.join(q.get('text','') for q in j['candidates'][0]['content']['parts'])
        except urllib.error.HTTPError as e: r=f'{m} {e.code} {e.read()[:300]}'
        except Exception as e: r=f'{m} {e!r}'
    return r
def both(pp,pf,tag,v):
    with cf.ThreadPoolExecutor(2) as x: a=x.submit(one,'gemini-pro-latest',pp,v); b=x.submit(one,'gemini-flash-latest',pf,v); a,b=a.result(),b.result()
    open(tag+'_pro.txt','w').write(a); open(tag+'_flash.txt','w').write(b); print(a); print('\n',b)
