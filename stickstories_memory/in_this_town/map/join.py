# join.py <base.mp4> <patchdir> <out.mp4>: puts patch pieces pAAAAA_BBBBB.mp4 into the base film, frame-exact
import sys,glob,re,subprocess,os,concurrent.futures as cf
base,pd,out=sys.argv[1:4]; T=7429; P=sorted((int(a),int(b),f) for f in glob.glob(pd+'/p*.mp4') for a,b in [re.search(r'p(\d+)_(\d+)',f).groups()])
w=out+'_parts'; os.makedirs(w,exist_ok=True); L=[]; c=0; J=[]
def cut(j): a,b,f=j; subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{max(0,a/30-0.001):.4f}','-i',base,'-frames:v',str(b-a+1),'-an','-c:v','libx264','-preset','fast','-crf','14','-pix_fmt','yuv420p','-threads','1',f],check=True)
def rec(j): f,g=j; subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-an','-c:v','libx264','-preset','fast','-crf','14','-pix_fmt','yuv420p','-threads','1',g],check=True)
R=[]
for a,b,f in P:
    if a>c: g=f'{w}/b{c:05d}.mp4'; J.append((c,a-1,g)); L.append(g)
    g=f'{w}/q{a:05d}.mp4'; R.append((f,g)); L.append(g); c=b+1
if c<T: g=f'{w}/b{c:05d}.mp4'; J.append((c,T-1,g)); L.append(g)
with cf.ThreadPoolExecutor(4) as x: list(x.map(cut,J)); list(x.map(rec,R))
open(w+'/l.txt','w').write(''.join(f"file '{os.path.abspath(g)}'\n" for g in L))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',w+'/l.txt','-c','copy',out],check=True)
print('frames',subprocess.run(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0',out],capture_output=True,text=True).stdout)
