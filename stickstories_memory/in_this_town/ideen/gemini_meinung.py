import json,urllib.request,sys,concurrent.futures as cf,time
S=open('skript_v1.txt').read()
P=f"""You are a brutally honest short-form video strategist (YouTube Shorts + TikTok). Judge an animated short BEFORE production. Date: December 2026.
FORMAT: blocky toy-like 3D animation (Roblox-style look, original characters), 9:16, 40-50 s, fast cuts, own voice for each character, seamless loop, every episode starts "In this town, ...". Hero: Max, red hair. Family friendly, funny-scary. A very small new channel; goals: retention over 80 %, shares, comments, follows. No parts, no "part 2". What worked before: everyday thing + personal danger to Max in the first seconds.

SCRIPT A (planned):
{S}
IDEA B: "In this town, your GPS knows the future." GPS: "Turn left. Or don't. You'll see." To Max it only says: "Do not turn around."
IDEA C: "In this town, your shadow talks back." All shadows gossip about their owners. Max's shadow whispers: "That's not me behind you."

First use Google Search to check what currently works in animated Shorts/TikTok story content, Roblox-style animation and talking-object / horror-comedy shorts (late 2026). Only claim a trend if you found a source; otherwise say it is your guess.
Then answer briefly:
1. Trends you actually found (max 4, with source).
2. Scores 1-10 for A, B, C: hook, retention, shareability, comments; and the winner. If you know a clearly better idea in the same format, give ONE (idea D) with its twist.
3. Script A line by line: where will viewers swipe away? What is confusing, slow, or not funny? Is the double twist (harmless monster, then hungry house) good? Does the loop sentence work?
4. Exact rewritten lines you would change (only those), keeping total spoken words under 105.
5. Verdict: PRODUCE AS IS / PRODUCE WITH CHANGES / DROP."""
def go(m):
    b={"contents":[{"role":"user","parts":[{"text":P}]}],"tools":[{"google_search":{}}],"generationConfig":{"temperature":0.7}}
    for tr in range(2):
        try:
            r=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",data=json.dumps(b).encode(),headers={"x-goog-api-key":"proxy-placeholder","Content-Type":"application/json"})
            d=json.load(urllib.request.urlopen(r,timeout=170)); c=d['candidates'][0]; t=''.join(p.get('text','') for p in c['content']['parts'])
            g=c.get('groundingMetadata',{}); return m,t,[x.get('web',{}).get('title') for x in g.get('groundingChunks',[])],g.get('webSearchQueries')
        except urllib.error.HTTPError as e: err=f'{e.code} {e.read()[:250]}'; time.sleep(3)
        except Exception as e: err=str(e)
    return m,'FEHLER '+err,[],[]
if __name__=='__main__':
    with cf.ThreadPoolExecutor(2) as ex:
        for m,t,s,q in ex.map(go,sys.argv[1:]): open(m+'.txt','w').write(t); print('#####',m,'\n',t,'\nQUELLEN',s,'\nSUCHE',q)
