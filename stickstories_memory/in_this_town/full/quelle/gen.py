H=open('/home/user/OpenMontage/stickstories_memory/phone_src/UP.tsx').read().split('\n')
ln=lambda p:next(l for l in H if l.strip().startswith(p))
i=next(i for i,l in enumerate(H) if l.startswith('import { RY, FT')); top='\n'.join(H[:i])+'\n'
def blk(p,n):
    i=next(i for i,l in enumerate(H) if l.strip().startswith(p)); return '\n'.join(H[i:i+n])
S=open('/tmp/claude-0/s/756142612128/scratchpad/full/shots.txt').read()
for k,v in {'@@SHOTAT':ln('const shotAt'),'@@L':ln('const L = (skin'),'@@TS':ln('const TS = '),'@@HITA':ln('const hitA'),'@@GAIT':ln('const gait'),'@@HAND':ln('const hand = '),'@@ACT':blk('const act = ',3),'@@RUN':ln('const run = '),'@@FLYF':ln('const fly = ')}.items():
    assert S.count(k+'\n')==1,k; S=S.replace(k+'\n',v+'\n')
open('NF.tsx','w').write(top+S)
