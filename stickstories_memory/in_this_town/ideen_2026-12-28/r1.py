import json,subprocess,concurrent.futures as cf
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. YouTube Shorts, 35-45 s, one narrator, blocky 3D look, audience 8-16, watched on TV and phone. Our real data: median 1,375 views; best two: "your phone shows how close your MONSTER is" 30,047 and "never let your phone hit ZERO steps" 14,728. Both have a monster, a number counting down, an everyday object, personal danger. This is correlation, not proof.
Ideas:
1 FRIDGE: the number on every fridge door shows how full it is; at 0 it eats you. Boy's fridge is at 3; broccoli makes the number go DOWN. Twist: the fridge is not the monster, it is the cage for what lives behind it.
2 TALLEST: every night a giant takes the tallest kid, so everyone walks crouched, the teacher teaches on his knees. Our boy grew 1 cm overnight. Twist: the giant is looking for its own child, who is growing up here, and the boy keeps growing.
3 NEW YEAR (only until Dec 31): the old year is a giant monster over the town, fed at midnight; only fireworks keep it away, and they are all wet.
4 GIANT: the town lives on a sleeping giant, his pulse is a number in the sky, above 100 he wakes. Twist: he has been awake for years and pretends to sleep so nobody is scared.
Claude's ranking: 1, 2, 4, 3. Do not flatter. Max 220 words:
A) Your ranking with a score 1-10 each and the biggest weakness of each in one sentence. B) Where do you disagree with Claude? C) For your number one: the first frame, one improvement of the twist, and an ending that loops into the start without breaking the rule. D) Best title, max 45 characters.'''
def go(m,r):
    b=json.dumps(dict(contents=[dict(parts=[dict(text=P+'\nYour role: '+r)])]))
    o=json.loads(subprocess.run(['curl','-s','-m','110',f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent','-H','x-goog-api-key: proxy-placeholder','-H','content-type: application/json','-d',b],capture_output=True,text=True).stdout or '{}')
    try: return m,''.join(p.get('text','') for p in o['candidates'][0]['content']['parts'])
    except Exception: return m,str(o)[:400]
with cf.ThreadPoolExecutor(2) as e:
    for m,t in e.map(go,['gemini-pro-latest','gemini-flash-latest'],['story editor.','13-year-old viewer and retention analyst.']): print('#####',m,'\n'+t); open('ideen_2026-12-28/r1_'+m+'.txt','w').write(t)
