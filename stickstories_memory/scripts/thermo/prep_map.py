import sys; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from dem import *
import json
from scipy import ndimage as nd
OUT='/home/user/OpenMontage/projects/phone/public/thermo/'
Z=7; X0=70*256; Y0=47*256
e=mosaic(Z,70,74,47,51)
LON0,LON1,LAT0,LAT1=20.6,27.0,36.2,41.4
px0=lon2x(LON0,Z)-X0; px1=lon2x(LON1,Z)-X0; py0=lat2y(LAT1,Z)-Y0; py1=lat2y(LAT0,Z)-Y0
print(px0,px1,py0,py1)
W=2048; H=int(round(W*(py1-py0)/(px1-px0))); print('tex',W,H)
yy,xx=np.mgrid[0:H,0:W]
sx=px0+xx*(px1-px0)/(W-1); sy=py0+yy*(py1-py0)/(H-1)
el=nd.map_coordinates(e,[sy,sx],order=1)
el=nd.gaussian_filter(el,1.2)
land=el>0.5
land=nd.binary_opening(land,iterations=1)
# hillshade
gy,gx=np.gradient(nd.gaussian_filter(np.clip(el,0,None),1.5))
sc=1/180.0
nx_,ny_=-gx*sc*3,-gy*sc*3
L=np.array([-0.6,-0.6,0.55]);L/=np.linalg.norm(L)
nz=1/np.sqrt(1+nx_**2+ny_**2); shade=(nx_*L[0]+ny_*L[1]+L[2])*nz
shade=np.clip(shade,0,1)
rng=np.random.default_rng(7)
def noise(s,sig):
    n=rng.standard_normal((H//s+2,W//s+2)); n=nd.zoom(n,s,order=3)[:H,:W]; return nd.gaussian_filter(n,sig)
paper=noise(8,6)*0.5+noise(32,20)*1.4+noise(2,1)*0.25
img=np.zeros((H,W,3))
landC=np.array([233,218,184])/255; seaC=np.array([196,201,186])/255
alt=np.clip(el/1800,0,1)
for k in range(3):
    img[...,k]=np.where(land, landC[k]*(0.72+0.34*shade)-alt*0.10*(1 if k<2 else 1.4), seaC[k])
img+=paper[...,None]*0.035
# sea ripples
dist=nd.distance_transform_edt(~land)
for i,dd in enumerate([7,15,25,38]):
    band=np.exp(-((dist-dd)/0.9)**2)*(0.32-0.06*i)
    img-=band[...,None]*np.array([0.30,0.27,0.22])
# coastline ink
edge=land ^ nd.binary_erosion(land,iterations=2)
edge=nd.gaussian_filter(edge.astype(float),0.8)
img=img*(1-np.clip(edge*1.6,0,1)[...,None])+np.clip(edge*1.6,0,1)[...,None]*np.array([0.24,0.17,0.11])
# vignette / stains
vy=(yy/H-0.5);vx=(xx/W-0.5); vig=np.clip(1-((vx**2+vy**2)*1.1),0,1)
img*=(0.80+0.20*vig)[...,None]
img=np.clip(img,0,1)
Image.fromarray((img*255).astype(np.uint8)).save(OUT+'aegean_tex.jpg',quality=92)
# heights grid
GW=320; GH=int(round(GW*H/W))
g=nd.zoom(np.where(land,np.clip(el,0,None),-30.0),(GH/H,GW/W),order=1)
json.dump({'w':GW,'h':GH,'lon0':LON0,'lon1':LON1,'lat0':LAT0,'lat1':LAT1,'mx0':lon2x(LON0,Z),'mx1':lon2x(LON1,Z),'my0':lat2y(LAT1,Z),'my1':lat2y(LAT0,Z),'z':Z,'d':[int(round(v)) for v in g.ravel()]},open(OUT+'aegean_h.json','w'),separators=(',',':'))
print(GW,GH)
