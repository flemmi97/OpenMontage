import sys,json,base64,subprocess,urllib.request,os
model,voice,style,text,out=sys.argv[1:6]
body={"contents":[{"parts":[{"text":(style+text)}]}],
 "generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":voice}}}}}
req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"proxy-placeholder"})
try: r=json.load(urllib.request.urlopen(req,timeout=180))
except urllib.error.HTTPError as e: print(e.code,e.read()[:400]); sys.exit(1)
p=r["candidates"][0]["content"]["parts"][0]["inlineData"]; raw=base64.b64decode(p["data"])
if raw[:4]==b"RIFF": open(out,"wb").write(raw)
else:
    open(out+".pcm","wb").write(raw); subprocess.run(["ffmpeg","-loglevel","error","-y","-f","s16le","-ar","24000","-ac","1","-i",out+".pcm",out],check=True); os.remove(out+".pcm"); print("ok",out,p.get("mimeType"))
