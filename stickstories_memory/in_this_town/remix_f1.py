import json,sys,base64,urllib.request,urllib.error,time
B='https://api.elevenlabs.io/v1'; H={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"}
T=open('/home/user/OpenMontage/stickstories_memory/in_this_town/likes_4_youtube/audio_f1/t0.txt').read().strip()
X=" Keep the same natural pitch, not higher. Natural and clean, not cartoonish."
D={'A':"Same voice and same accent, but a little younger: an adult man in his early twenties, fresh and bright, telling a story to his friends."+X,
'B':"Same voice and same accent, but a little younger: an adult YouTuber in his early twenties. More excited and faster, energetic storytelling with quick pacing."+X,
'C':"Same voice and same accent, but a little younger: a cheeky, casual adult man in his early twenties with a playful, slightly sarcastic attitude."+X}
def used(): return json.load(urllib.request.urlopen(urllib.request.Request(B+'/user/subscription',headers=H)))['character_count']
for k in sys.argv[1:]:
    u=used(); print(k,'Zeichen',len(T),'vorher',u)
    b={"voice_description":D[k],"text":T,"output_format":"mp3_44100_192"}
    try: d=json.load(urllib.request.urlopen(urllib.request.Request(B+'/text-to-voice/IhTlASVT3TOQ9vhIjCLs/remix?output_format=mp3_44100_192',data=json.dumps(b).encode(),headers=H),timeout=200))
    except urllib.error.HTTPError as e: print(e.code,e.read()[:500]); sys.exit(1)
    for i,p in enumerate(d['previews'],1):
        open(f'r/{k}{i}.mp3','wb').write(base64.b64decode(p['audio_base_64'])); open(f'r/{k}{i}.id','w').write(p['generated_voice_id']); print(k,i,p['generated_voice_id'],p.get('duration_secs'))
    time.sleep(4); print('verbraucht',used()-u,flush=True)
