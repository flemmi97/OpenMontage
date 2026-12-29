# EINE Erzaehlstimme (Max, G1). python3 voices.py <ordner> <take> [key ...]
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V='8JuLid2mXzvEilCdaW22'
L={'01':"[energetic, storytelling] In this town, the school bus counts its kids. Right now it says FORTY-EIGHT. [spooky] Nobody has EVER gotten off.",
'02':"[tense] And when it hits FIFTY... it's full. Then it drives away. [scared] Forever.",
'03':"[fast] So every morning, we kids hide. [amused] My friend Leo hides as a mailbox. He's really good at it.",
'04':"[amused] Only Grandma WANTS to get on. But the bus says: kids only. She's been mad since nineteen eighty-seven.",
'05':"[worried] Then my baby brother saw a big yellow bus. [cute, happy] Beep beep!",
'06':"[horrified] Forty-nine.",
'07':"[brave] So I jumped in to get him out. [nervous] And that... was a mistake.",
'08':"[shouting, terrified] FIFTY!",
'09':"[scared, fast] The doors locked. The seat belts grabbed us. [slow, creepy] And the bus started to smile.",
'10':"[whispering] Then... knock, knock.",
'11':"[excited] Grandma jammed her walker in the door. [old lady voice, cheeky] Room for ONE more? [excited] she said.",
'12':"[amazed] Fifty... ONE?!",
'13':"[excited, building up] The windows bulged! The wheels popped! And the bus went... BUUURP!",
'14':"[laughing, excited] Kids flew everywhere! Even the ones from nineteen eighty-seven!",
'15':"[warm, proud] And Grandma? She finally got her ride.",
'16':"[ominous] But this morning, a NEW bus came. Forty-eight kids. Two empty seats.",
'17':"[creepy whisper] And one of them... is YOURS."}
O,T=sys.argv[1:3]
def go(k):
    b={"text":L[k],"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.12}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{O}/n{k}_{T}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
K=sys.argv[3:] or list(L); print('Schaetzung',sum(len(L[k]) for k in K)//2)
with cf.ThreadPoolExecutor(3) as e: print(T,'Credits',sum(e.map(go,K)))
