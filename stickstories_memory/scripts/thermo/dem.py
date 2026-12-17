import numpy as np, math, sys
from PIL import Image
D='/tmp/claude-0/s/886431615016/scratchpad/tiles/'
def mosaic(z,x0,x1,y0,y1):
    rows=[]
    for y in range(y0,y1+1):
        rows.append(np.hstack([np.asarray(Image.open(f'{D}{z}_{x}_{y}.png').convert('RGB')).astype(np.float64) for x in range(x0,x1+1)]))
    a=np.vstack(rows); return a[...,0]*256+a[...,1]+a[...,2]/256-32768
def lon2x(lon,z): return (lon+180)/360*2**z*256
def lat2y(lat,z): return (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*2**z*256
