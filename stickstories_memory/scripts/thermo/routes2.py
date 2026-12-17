import sys,json; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from dem import *
from PIL import ImageDraw
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
J=json.load(open('/home/user/OpenMontage/projects/phone/public/thermo/aegean_h.json'))
GW,GH=J['w'],J['h']; E=np.array(J['d'],float).reshape(GH,GW)
land=E>0
def g(lon,lat): return ((lon2x(lon,7)-J['mx0'])/(J['mx1']-J['mx0'])*(GW-1),(lat2y(lat,7)-J['my0'])/(J['my1']-J['my0'])*(GH-1))
def route(cost,wps):
    N=GW*GH; idx=np.arange(N).reshape(GH,GW)
    # simpler explicit
    rows=[];cols=[];w=[]
    for dy,dx,L in ((0,1,1),(1,0,1),(1,1,1.414),(1,-1,1.414)):
        y0,y1=0,GH-dy; x0,x1=max(0,-dx),GW-max(0,dx)
        A=idx[y0:y1,x0:x1]; B=idx[y0+dy:y1+dy,x0+dx:x1+dx]
        c=(cost.ravel()[A.ravel()]+cost.ravel()[B.ravel()])/2*L
        ok=np.isfinite(c); rows+= [A.ravel()[ok],B.ravel()[ok]]; cols+=[B.ravel()[ok],A.ravel()[ok]]; w+=[c[ok],c[ok]]
    M=coo_matrix((np.concatenate(w),(np.concatenate(rows),np.concatenate(cols))),shape=(N,N)).tocsr()
    fin=np.argwhere(np.isfinite(cost))
    def snap(p):
        k=np.argmin((fin[:,0]-p[1])**2+(fin[:,1]-p[0])**2); return (fin[k,1],fin[k,0])
    wps=[snap(p) for p in wps]
    path=[]
    for (p,q) in zip(wps[:-1],wps[1:]):
        s=int(round(p[1]))*GW+int(round(p[0])); t=int(round(q[1]))*GW+int(round(q[0]))
        _,pred=dijkstra(M,indices=s,return_predecessors=True)
        seg=[t]
        while seg[-1]!=s: seg.append(pred[seg[-1]]); assert seg[-1]>=0,'unreachable'
        seg=seg[::-1]; path+= [(i%GW,i//GW) for i in (seg if not path else seg[1:])]
    P=np.array(path,float)
    for _ in range(6): P[1:-1]=(P[:-2]+P[1:-1]*2+P[2:])/4
    return P[::3].tolist()+[P[-1].tolist()]
dsea=nd.distance_transform_edt(~land); dland=nd.distance_transform_edt(land)
# fleet: sea only, prefers offshore; Athos canal cells allowed
cs=np.where(land,np.inf,1+4*np.exp(-dsea/2.5))
cx,cy=g(23.92,40.44); 
for yy in range(int(cy)-2,int(cy)+3):
  for xx in range(int(cx)-2,int(cx)+3): cs[yy,xx]=1
FLEET=route(cs,[g(26.30,40.10),g(25.0,40.15),g(23.6,39.85),g(23.30,39.30),g(23.15,39.08)])
ca=np.where(land,1+np.clip(E,0,None)/250+3*np.exp(-dland/1.5),np.inf)
for (lo,la) in [(26.40,40.20),(26.42,40.24)]:
    x,y=g(lo,la); ca[int(round(y))-1:int(round(y))+2,int(round(x))-1:int(round(x))+2]=1
ARMY=route(ca,[g(26.40,40.20),g(26.42,40.26),g(26.05,40.87),g(24.9,40.95),g(23.6,40.75),g(22.95,40.64),g(22.25,40.05),g(22.42,39.64),g(22.43,38.92),g(22.537,38.797)])
json.dump({'army':ARMY,'fleet':FLEET},open('/home/user/OpenMontage/projects/phone/public/thermo/routes.json','w'))
im=Image.open('/home/user/OpenMontage/projects/phone/public/thermo/aegean_tex.jpg'); W,H=im.size; d=ImageDraw.Draw(im)
s=W/(GW-1)
for P,c in ((ARMY,(170,30,20)),(FLEET,(20,40,110))): d.line([(x*s,y*s) for x,y in P],fill=c,width=6)
im.resize((1000,int(1000*H/W))).save('/tmp/claude-0/s/886431615016/scratchpad/routes.jpg')
print(len(ARMY),len(FLEET))
