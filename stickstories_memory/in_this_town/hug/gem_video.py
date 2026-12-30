# Fertiges Video an zwei Gemini-Modelle: python3 gem_video.py <video.mp4> <ausgabeordner>  (klein gerechnet, 3 Bilder/s, sparsam)
import base64,json,subprocess,sys,threading,urllib.request
V,O=sys.argv[1:3]; K=O+'/gem_klein.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',V,'-vf','scale=480:-2','-c:v','libx264','-crf','26','-c:a','aac','-b:a','96k',K],check=True)
Q="""You are a brutally honest short-form video editor. This is a finished vertical short (52 s, meant to loop) for TikTok / YouTube Shorts, blocky 3D animation, audience: families, kids 10+ and adults. You get no explanation of the story on purpose. Watch it WITH sound.
1. Retell the story in 3-4 sentences exactly as you understood it. What was unclear?
2. The first 3 seconds: would you keep watching? Why / why not?
3. At which timestamps would viewers swipe away?
4. List concrete visual, animation, caption or sound mistakes with timestamp (mm:ss.s). Only what you really saw or heard; mark each 'sure' or 'unsure'. If there are none, say so.
5. Voices and sound: intelligible? too loud / too quiet? any missing sound?
6. Does the ending work, does the loop work?
7. Score 1-10, and the ONE change that would help most.
Answer in at most 350 words."""
B=base64.b64encode(open(K,'rb').read()).decode()
def ask(m):
    d={"contents":[{"parts":[{"inlineData":{"mimeType":"video/mp4","data":B},"videoMetadata":{"fps":3}},{"text":Q}]}],"generationConfig":{"mediaResolution":"MEDIA_RESOLUTION_LOW","maxOutputTokens":8000}}
    r=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',json.dumps(d).encode(),{'Content-Type':'application/json','x-goog-api-key':'proxy-placeholder'})
    try: j=json.load(urllib.request.urlopen(r,timeout=240)); t=''.join(p.get('text','') for p in j['candidates'][0]['content'].get('parts',[])); t+='\n\nVERBRAUCH '+json.dumps(j['usageMetadata'])+' '+str(j['candidates'][0].get('finishReason'))
    except urllib.error.HTTPError as e: t=f'FEHLER {e.code} '+e.read().decode()[:400]
    open(f'{O}/gem_{m}.txt','w').write(t); print('=====',m,'\n'+t)
T=[threading.Thread(target=ask,args=(m,)) for m in ('gemini-pro-latest','gemini-3.8-flash')]; [t.start() for t in T]; [t.join() for t in T]
