H=open('/home/user/OpenMontage/stickstories_memory/phone_src/CD.tsx').read().split('\n')
ln=lambda p:next(l for l in H if l.strip().startswith(p))
top='\n'.join(H[:14])+'\n'
i=next(i for i,l in enumerate(H) if l.strip().startswith('const act = ')); act='\n'.join(H[i:i+3])
import re
act=act.replace('const g = lowest(r) - Y','const g = lowest(r) - Y')
S=open('/tmp/claude-0/s/756142612128/scratchpad/up/shots.txt').read()
for k,v in {'@@SHOTAT':ln('const shotAt'),'@@L':ln('const L = (skin'),'@@TS':ln('const TS = '),'@@HITA':ln('const hitA'),'@@GAIT':ln('const gait'),'@@RIGS':ln('const R: Record'),'@@FC':ln('const fc = '),'@@HAND':ln('const hand = '),'@@ACT':act,'@@HEADP':ln('const headP')}.items():
    assert S.count(k+'\n')==1,k; S=S.replace(k+'\n',v+'\n')
open('UP.tsx','w').write(top+S)
