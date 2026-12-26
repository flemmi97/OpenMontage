import json,urllib.request,concurrent.futures as cf
R=lambda f:open('ideen/runde_k/'+f).read()
A,B,S=R('r1_gemini-pro-latest.txt'),R('r1_gemini-3.8-flash.txt'),R('skript_v1.txt')
def ask(m,own,oth):
    P=f'''Runde 2 einer Diskussion zu dritt (du, ein zweites Gemini-Modell, Claude). Deutsch, sehr kritisch, max 400 Woerter.
DEINE MEINUNG AUS RUNDE 1:\n{own}\n\nMEINUNG DES ANDEREN MODELLS:\n{oth}\n
CLAUDES ANTWORT: Ihr habt recht: 9,5 s ist ein Durchschnitt, daraus folgt nicht, dass die Leute genau bei Sekunde 9 gehen. HERZ ziehe ich zurueck und gehe mit VERSTECKT mit. Widerspruch: (1) Eure Schwellen (50 bzw. >60 % ganz gesehen) nennt ihr ohne Quelle und sie widersprechen sich. (2) "Video 1 hat dem Kanal massiv geschadet" ist eine Vermutung. (3) Keine blutruenstige Oma und kein Monster, das Max toeten soll: junges Publikum. (4) VERSTECKT allein ist vorhersehbar, deshalb meine Wendung in der Mitte: Max versteckt SICH SELBST und waechst.
SKRIPTENTWURF VON CLAUDE:\n{S}\n
AUFGABEN: (a) Wo gibst du nach, wo bleibst du dabei? (b) Funktioniert die Wendung "er versteckt sich selbst"? Ist die Regel jederzeit logisch und ohne Ton verstaendlich? (c) Welche Sekunden sind zu langsam oder ueberfluessig? Nenne konkrete Streichungen und Ersatzzeilen auf Englisch. (d) Ist das Ende stark genug fuer Kommentare und Teilen, passt es zur Schleife? (e) Text fuer Bild und Beschreibung, der den Suchbegriff "in this town when you hide something" trifft, ohne "part 2" vorzutaeuschen. (f) Note 1-10 und klares PRODUZIEREN oder NICHT.'''
    r=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',json.dumps({"contents":[{"parts":[{"text":P}]}]}).encode(),{'Content-Type':'application/json','x-goog-api-key':'proxy-placeholder'})
    try: t=''.join(p.get('text','') for p in json.load(urllib.request.urlopen(r,timeout=170))['candidates'][0]['content']['parts'])
    except Exception as e: t='FEHLER '+str(e)
    open(f'ideen/runde_k/r2_{m}.txt','w').write(t); return m,t
with cf.ThreadPoolExecutor() as x:
    for m,t in x.map(lambda a:ask(*a),[('gemini-pro-latest',A,B),('gemini-3.8-flash',B,A)]): print('=====',m,'\n',t)
