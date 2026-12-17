import re,json,sys,subprocess
links=sys.argv[1:]
out=[]
for i,u in enumerate(links):
    h=f'p{i}.html'
    subprocess.run(['curl','-sSL','-m','30','-A','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36','-c',f'ck{i}.txt','-o',h,u])
    s=open(h,encoding='utf-8',errors='ignore').read()
    m=re.search(r'<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>(.*?)</script>',s,re.S)
    try:
        it=json.loads(m.group(1))['__DEFAULT_SCOPE__']['webapp.video-detail']['itemInfo']['itemStruct']
    except Exception as e:
        print(i,'FAIL',e); continue
    v=it['video']; st=it.get('stats',{})
    d=dict(i=i,author=it['author']['uniqueId'],desc=it['desc'],dur=v.get('duration'),plays=st.get('playCount'),likes=st.get('diggCount'),shares=st.get('shareCount'),comments=st.get('commentCount'),music=it['music'].get('title')+' - '+it['music'].get('authorName',''),play=v.get('playAddr') or v.get('downloadAddr'))
    out.append(d); print(json.dumps({k:d[k] for k in d if k!='play'},ensure_ascii=False))
    print('   host:',re.sub(r'^https?://([^/]+)/.*',r'\1',d['play'] or ''))
json.dump(out,open('meta.json','w'),ensure_ascii=False)
