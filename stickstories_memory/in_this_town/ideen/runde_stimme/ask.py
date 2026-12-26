import json,urllib.request,concurrent.futures as cf
P='''Du bist ein sehr kritischer Stratege fuer TikTok und YouTube Shorts. Antworte auf Deutsch, knapp und ehrlich.
Kanal: blockige 3D-Kurzgeschichten im Trendformat "In this town ...", Englisch, 30-40 s, sehr kleiner Kanal (200-470 Aufrufe je TikTok). Held Max (Junge) ist zugleich Erzaehler. Bis vor kurzem sprach EINE Stimme alles; die letzten vier Folgen haben zusaetzlich Omas Stimme bzw. Monsterstimmen. Eindruck des Kanalbesitzers: andere "In this town"-Videos haben nur eine Stimme, mehrere Stimmen seien vielleicht nicht gut.
Aktuelle Folge (33 s): Regel "When you hide something, it GROWS". Max versteckt eine Scherbe, sie waechst. Oma: "Max? What was that?" Max: "NOTHING!" ... Oma: "What are you hiding?" Max (jetzt riesig): "Nothing?" Oma: "We don't hide things in this house." KNOCK KNOCK. Max: "Grandma... what's in the basement?" Oma: "NOTHING!"
VARIANTEN: A) zwei echte Stimmen (Max + Oma). B) nur Max: er erzaehlt in der Ich-Form und zitiert Oma ("Grandma yelled: what was that?"). C) nur Max' Stimme, er aeffft Oma uebertrieben nach; Omas Figur bewegt dazu den Mund.
FRAGEN: 1. Welche Variante fuer DIESE Folge und warum? 2. Welche als Grundregel fuer den Kanal? 3. Was spricht am staerksten gegen deine Wahl? 4. Woran wuerde man in den Zahlen erkennen, dass die Stimmen schuld sind und nicht das Thema? Trenne Wissen und Vermutung, erfinde keine Statistiken. Max 220 Woerter.'''
def ask(m):
    r=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',json.dumps({"contents":[{"parts":[{"text":P}]}],"generationConfig":{"maxOutputTokens":6000}}).encode(),{'Content-Type':'application/json','x-goog-api-key':'proxy-placeholder'})
    try: d=json.load(urllib.request.urlopen(r,timeout=100)); t=''.join(p.get('text','') for p in d['candidates'][0]['content']['parts'])
    except Exception as e: t='FEHLER '+str(e)
    open(f'ideen/runde_stimme/r1_{m}.txt','w').write(t); return m,t
with cf.ThreadPoolExecutor() as x:
    for m,t in x.map(ask,['gemini-pro-latest','gemini-3.8-flash']): print('=====',m,'\n',t)
