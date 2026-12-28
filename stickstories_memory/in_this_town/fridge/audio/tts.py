# records takes: python3 tts.py <suffix> [ids]; one ElevenLabs credit per character
import json,subprocess,sys,concurrent.futures as cf
V=dict(N='8JuLid2mXzvEilCdaW22',X='B6uUx2p7cRgxseOUyP6P',S='T7TOOaZZ6tdlmJhBoEjH',M='JvgEoGZTM0liBoRIpear')
L=[l.split(' ',2) for l in open('../tts.txt').read().strip().split('\n')]; sfx=sys.argv[1]; ids=sys.argv[2:]
def go(l):
    i,s,t=l; f=f'raw/{i}_{sfx}.mp3'
    c=subprocess.run(['curl','-s','-o',f,'-w','%{http_code}','-X','POST',f'https://api.elevenlabs.io/v1/text-to-speech/{V[s]}?output_format=mp3_44100_128','-H','xi-api-key: proxy-placeholder','-H','content-type: application/json','-d',json.dumps(dict(text=t,model_id='eleven_v3',voice_settings=dict(stability=0.0,similarity_boost=0.8,speed=1.15)))],capture_output=True,text=True).stdout
    return i,c,len(t)
with cf.ThreadPoolExecutor(4) as e: R=list(e.map(go,[l for l in L if not ids or l[0] in ids]))
print('bad',[r for r in R if r[1]!='200'],'chars',sum(r[2] for r in R))
