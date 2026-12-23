import json,os,sys,urllib.request,urllib.error,concurrent.futures as cf,time
B='https://api.elevenlabs.io/v1'; H={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"}
def call(p,b=None):
    try: return urllib.request.urlopen(urllib.request.Request(B+p,data=json.dumps(b).encode() if b else None,headers=H),timeout=150).read()
    except urllib.error.HTTPError as e: print(p,e.code,e.read()[:400]); return None
used=lambda:json.loads(call('/user/subscription'))['character_count']
if not os.path.exists('l/vid'):
    r=call('/text-to-voice',{"voice_name":"BitStories Narrator G1","voice_description":"Same voice as F1 but a little younger: an adult YouTuber in his early twenties, excited, fast energetic storytelling.","generated_voice_id":"8JuLid2mXzvEilCdaW22"})
    if not r: sys.exit(1)
    open('l/vid','w').write(json.loads(r)['voice_id'])
v=open('l/vid').read(); print('voice_id',v); u=used()
T=open('/home/user/OpenMontage/stickstories_memory/in_this_town/likes_4_youtube/audio_f1/t0.txt').read().strip()
E3="[excited] In this town, every follower gets a HOUSE! The more likes your comment gets... the BIGGER your house! [mischievously] Last time, the shy guy from the empty lot had no name. So I asked YOU. [laughs] And it got... complicated."
J={'1':("eleven_multilingual_v2",T,{"stability":.3,"similarity_boost":.8,"style":.35,"use_speaker_boost":True,"speed":1.15}),
'2':("eleven_multilingual_v2",T.replace('house. The','house! The').replace('house. Last','house! Last'),{"stability":.2,"similarity_boost":.75,"style":.65,"use_speaker_boost":True,"speed":1.2}),
'3':("eleven_v3","[excited] "+T,{"stability":.5,"similarity_boost":.8,"speed":1.15}),
'4':("eleven_v3",E3,{"stability":0.0,"similarity_boost":.8,"speed":1.15})}
def go(k):
    if os.path.exists(f'l/{k}.mp3'): return
    m,t,s=J[k]; d=call(f'/text-to-speech/{v}?output_format=mp3_44100_192',{"text":t,"model_id":m,"voice_settings":s})
    if d: open(f'l/{k}.mp3','wb').write(d); print('ok',k,len(t))
with cf.ThreadPoolExecutor(2) as e: list(e.map(go,J))
time.sleep(8); print('Credits',used()-u)
