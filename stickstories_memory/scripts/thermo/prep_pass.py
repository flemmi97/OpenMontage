import sys; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from dem import *
import json
OUT='/home/user/OpenMontage/projects/phone/public/thermo/'
Z=13; X0=4607*256; Y0=3135*256
e=mosaic(Z,4607,4610,3135,3137)
mx=lon2x(22.537,Z)-X0; my=lat2y(38.797,Z)-Y0
PX=40075016.686/(2**Z*256)*math.cos(math.radians(38.797))
print(mx,my,PX)
w=e[::2,::2]
json.dump({'w':w.shape[1],'h':w.shape[0],'px':PX*2,'ox':-mx/2*PX*2,'oz':-my/2*PX*2,'d':[round(float(v),1) for v in w.ravel()]},open(OUT+'pass_wide.json','w'),separators=(',',':'))
x0,x1,y0,y1=300,660,330,570
l=e[y0:y1,x0:x1]
json.dump({'w':l.shape[1],'h':l.shape[0],'px':PX,'ox':(x0-mx)*PX,'oz':(y0-my)*PX,'d':[round(float(v),1) for v in l.ravel()]},open(OUT+'pass_local.json','w'),separators=(',',':'))
# report coast contour heights along x around monument
for T in (15,20,25):
  out=[]
  for x in range(320,660,40):
    col=e[:,x]; ys=[y for y in range(300,600) if col[y]>T]; out.append((round((x-mx)*PX), round((ys[0]-my)*PX) if ys else None))
  print(T,out)
