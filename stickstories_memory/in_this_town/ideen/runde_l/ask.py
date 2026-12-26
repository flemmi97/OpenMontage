import json,urllib.request,sys,concurrent.futures as cf
P='''Du bist ein sehr kritischer Stratege fuer YouTube Shorts. Antworte auf Deutsch, knapp und ehrlich, trenne Wissen und Vermutung, erfinde keine Statistik.
Kanal: blockige 3D-Kurzgeschichten "In this town ...", Englisch, Junge Max erzaehlt allein in Ich-Form, publikumsfreundlicher Grusel mit Witz, ab ca. 10 Jahren. Kleiner Kanal, ueblich 190-1.400 Aufrufe in den ersten Stunden.
AUSREISSER (41 s, nach 15 h): 11.224 Aufrufe (8x ueblich), 96 % Shorts-Feed, 79,1 % angesehen / 20,9 % weggewischt (Kanalschnitt 67,8 / 32,2), 91 % durchschnittlich gesehen, 102 Likes, +21 Abos, 48 % der Wiedergabezeit auf TV. Kam in Schueben nach 7 h und 13 h.
Sein Skript: "In this town, your phone tells you how close your monster is. Grandma's? Four thousand miles. Mr. Peters? Nine hundred. Mine? Six feet. I ran. Six feet. I took the bus. Six feet. I locked myself in the bathroom. Three feet. I checked the shower. Nothing. Behind me. Nothing. Two feet. Wait. Every time I look behind me it's in FRONT of me. (schaut in die Kamera) It's YOU. You've been following me this whole time. Please don't leave. Because when YOU swipe away, the next one comes. And the next one is... six feet." (Schleife). Die Kamera war das Monster, Abstand gross als Zahl im Bild.
VERGLEICH: Schatten-Folge "your shadow can talk" (36 s, mehrere Stimmen, 13 h): 1.020 Aufrufe, 96,6 % gesehen. Raumschiff-Folge: 3.313. Weihnachtsgeschenk-Folge: 3.537.
IDEEN fuer die naechste Folge (ca. 40 s):
1 HAUSSCHILD: "In this town, every house shows how many are inside." Ein Schild mit Zahl. Max und Oma: 2. Heute steht da 3. Max sucht alle Zimmer ab, die Zahl bleibt 3. Dann ruft Oma an: sie ist seit einer Stunde einkaufen. Oma steht aber neben ihm in der Kueche. Schild springt auf 4.
2 DER NAECHSTE: direkte Fortsetzung. "You swiped away. So the next one came." Das neue Monster ist nett, und Max braucht den Zuschauer (altes Monster) zurueck.
3 WER SCHAUT ZU: "In this town, your phone shows how many eyes are watching you." Oma: 2. Max: 11.214, und niemand ist im Raum.
4 RUECKWAERTS: "In this town, every monster gets a phone that shows how close its human is." Gleiche Geschichte aus Sicht des Monsters.
FRAGEN: (a) Was hat den Ausreisser wahrscheinlich getragen, was laesst sich NICHT aus den Zahlen schliessen? (b) Rangliste der vier mit Note 1-10. (c) Fortsetzung oder neue Geschichte mit gleichem Bauplan? (d) Eine eigene bessere Idee mit Pointe. (e) Welche EINE wuerdest du drehen und was ist ihre groesste Schwaeche? Max 420 Woerter.'''
def ask(m):
    r=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',json.dumps({"contents":[{"parts":[{"text":P}]}]}).encode(),{'Content-Type':'application/json','x-goog-api-key':'proxy-placeholder'})
    try:
        d=json.load(urllib.request.urlopen(r,timeout=170)); t=''.join(p.get('text','') for p in d['candidates'][0]['content']['parts'])
    except Exception as e: t='FEHLER '+str(e)+' '+(e.read().decode()[:300] if hasattr(e,'read') else '')
    open(f'ideen/runde_l/r1_{m}.txt','w').write(t); return m,t
with cf.ThreadPoolExecutor() as x:
    for m,t in x.map(ask,['gemini-pro-latest','gemini-3.8-flash']): print('=====',m,'\n',t)
