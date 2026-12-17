import sys,json,base64,urllib.request
model,out,prompt=sys.argv[1],sys.argv[2],sys.argv[3]; imgs=sys.argv[4:]
parts=[{"inlineData":{"mimeType":"image/png" if f.endswith("png") else "image/jpeg","data":base64.b64encode(open(f,"rb").read()).decode()}} for f in imgs]+[{"text":prompt}]
body={"contents":[{"parts":parts}],"generationConfig":{"responseModalities":["IMAGE"],"imageConfig":{"aspectRatio":"16:9"}}}
req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"proxy-placeholder"})
try: r=json.load(urllib.request.urlopen(req,timeout=300))
except urllib.error.HTTPError as e: print(e.code,e.read()[:300]); sys.exit(1)
for p in r["candidates"][0]["content"]["parts"]:
    if "inlineData" in p: open(out,"wb").write(base64.b64decode(p["inlineData"]["data"])); print("ok",out); break
else: print(json.dumps(r)[:500])
