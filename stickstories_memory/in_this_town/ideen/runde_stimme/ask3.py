import json,urllib.request,concurrent.futures as cf
P='Runde 3, Deutsch, sehr knapp. Kurzvideo "In this town, when you hide something, it GROWS", eine Erzaehlstimme (Junge Max).\nBILD fest: Sek 0-3,3 Vase faellt, Max kickt eine Scherbe unters Bett, springt aufs Bett, Scherbe waechst riesig und hebt das Bett an die Decke; dazu "In this town, when you hide something... it GROWS." Danach steckt Max auf dem Bett an der Decke, unter ihm die riesige Scherbe, die noch einmal waechst. Dann stopft er sie in den Schrank.\nPROBLEM: Bisher sagt er an der Decke rueckblickend "I broke Grandma\'s vase. So I hid ONE tiny piece under my bed." (4 s, Text hinkt hinter dem Bild her).\nVORSCHLAG: A) "It was just ONE tiny piece of Grandma\'s vase!" (Scherbe waechst) "...Not so tiny anymore." (zusammen ca. 4,5 s statt 6 s) und am Schluss den stillen Uebergang zur ersten Einstellung von 1,1 auf 0,6 s kuerzen.\nFRAGEN: 1. Loest A das Problem, ja/nein? 2. Falls nein, ein besserer englischer Satz mit hoechstens 9 Woertern. 3. Spricht etwas gegen die Kuerzung am Schluss? Max 80 Woerter.'
def ask(m):
    r=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',json.dumps({"contents":[{"parts":[{"text":P}]}],"generationConfig":{"maxOutputTokens":6000}}).encode(),{'Content-Type':'application/json','x-goog-api-key':'proxy-placeholder'})
    try: d=json.load(urllib.request.urlopen(r,timeout=100)); t=''.join(p.get('text','') for p in d['candidates'][0]['content']['parts'])
    except Exception as e: t='FEHLER '+str(e)
    open(f'ideen/runde_stimme/r3_{m}.txt','w').write(t); return m,t
with cf.ThreadPoolExecutor() as x:
    for m,t in x.map(ask,['gemini-pro-latest','gemini-3.8-flash']): print('=====',m,'\n',t)
