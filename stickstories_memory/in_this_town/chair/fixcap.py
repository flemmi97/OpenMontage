import subprocess,re,json
P='/home/user/OpenMontage/remotion-composer/projects/phone/ChairWords.ts'
for it in range(3):
    o=subprocess.run(['python3','cap.py'],capture_output=True,text=True).stdout; M={}
    for l in o.splitlines():
        q=re.match(r'(?:early \d+ )?(.*) (\d+) -> voice at (\d+)$',l)
        if q: M[(q[1],int(q[2]))]=int(q[3])
    W=json.loads(open(P).read().split(' = ',1)[1].rstrip().rstrip(';'))
    if not M: break
    for w in W:
        if (w[0],w[1]) in M: w[1]=M[(w[0],w[1])]
    for a,b in zip(W,W[1:]):
        if b[1]<a[1]+4: b[1]=a[1]+4
        a[2]=min(max(a[2],a[1]+3),b[1])
    W[-1][2]=max(W[-1][2],W[-1][1]+3)
    open(P,'w').write('export const HW: [string, number, number][] = '+json.dumps(W,ensure_ascii=False)+';\n')
print(o)
