import json,urllib.request,sys,concurrent.futures as cf
P='''Du bist ein sehr kritischer Stratege fuer TikTok und YouTube Shorts. Antworte auf Deutsch, knapp und ehrlich. Kein Lob ohne Grund.
Kanal: blockige 3D-Kurzgeschichten im Trendformat "In this town / In this world ...", Englisch, 35-40 s, Junge Max mit roten Haaren, Oma, Monster. Sehr kleiner Kanal.
ECHTE ZAHLEN: Ein Video hatte 13.800 Aufrufe, 91,8 % davon aus der TikTok-SUCHE (Suchende wollten vermutlich Teil 2 eines fremden Videos), Schnitt 8,7 s von 176 s, 2 % ganz gesehen, 3 Follower. Neuestes Video (36 s): 224 Aufrufe in 4 h, dann gestoppt, Schnitt 9,5 s, 14 % ganz gesehen, 14 % Likes, 0 geteilt, 0 Kommentare.
ECHTE SUCHVORSCHLAEGE: in this town: everyone goes partying / husshuss / the monster dances first / part 2 sword multiplier / part 2 cheat code / part 2 jungle / part 2 when you hide something / part 2 the longer your hair / part 2 animal / part 2 zoo keeper. in this world: when you turn 13 / there is no villain p4 / if you confess to your crush / the crown behind your back / when you die in your sleep part 2 / mythical creatures / my dad can beat up my dad / my crush / my mom is the greatest / my sister / my heart / my brother can see the past.
IDEEN:
1 HERZ: "In this world, when you have a crush, your heart jumps out and runs to them." Max jagt sein Herz durch die Schule. Ende: das Herz des Crushs kommt ihm entgegen.
2 VERSTECKT: "In this town, when you hide something, it grows." Max versteckt Omas kaputte Vase unterm Bett, sie hebt das Haus an. Ende: Omas Schrank beult sich noch schlimmer.
3 BRUDER: "In this world, my brother can see the past of anything he touches." Ende: er beruehrt Max und wird blass: "You're not my brother."
FRAGEN: (a) Stimmt meine Deutung der Zahlen, was uebersehe ich? (b) Rangliste der drei mit Note 1-10 fuer Halten nach Sekunde 9, Teilen, Suche. (c) Groesste Schwaeche des Siegers und konkrete Verbesserung. (d) Hast du eine klar bessere eigene Idee zu den Suchvorschlaegen? (e) Welche eine Idee wuerdest DU produzieren? Trenne Wissen und Vermutung. Max 450 Woerter.'''
def ask(m):
    r=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',json.dumps({"contents":[{"parts":[{"text":P}]}]}).encode(),{'Content-Type':'application/json','x-goog-api-key':'proxy-placeholder'})
    try:
        d=json.load(urllib.request.urlopen(r,timeout=170)); t=''.join(p.get('text','') for p in d['candidates'][0]['content']['parts'])
    except Exception as e: t='FEHLER '+str(e)+' '+(e.read().decode()[:300] if hasattr(e,'read') else '')
    open(f'ideen/runde_k/r1_{m}.txt','w').write(t); return m,t
with cf.ThreadPoolExecutor() as x:
    for m,t in x.map(ask,['gemini-pro-latest','gemini-3.8-flash']): print('=====',m,'\n',t)
