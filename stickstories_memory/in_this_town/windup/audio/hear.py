# asks both Geminis about pronunciation and delivery: python3 hear.py <mp3> "<question>"
import sys,json,base64,urllib.request
from concurrent.futures import ThreadPoolExecutor as X
def go(m):
    d=json.dumps({"contents":[{"role":"user","parts":[{"inlineData":{"mimeType":"audio/mp3","data":base64.b64encode(open(sys.argv[1],'rb').read()).decode()}},{"text":sys.argv[2]}]}]}).encode()
    try:
        j=json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',data=d,headers={'Content-Type':'application/json','x-goog-api-key':'proxy-placeholder'}),timeout=100)); return m+'\n'+''.join(q.get('text','') for q in j['candidates'][0]['content']['parts'])
    except Exception as e: return m+' '+repr(e)
print('\n\n'.join(X(2).map(go,['gemini-pro-latest','gemini-3.8-flash'])))
