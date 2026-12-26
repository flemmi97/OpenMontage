# wait-free: joins new parts + v2 middle, encodes two-pass
set -e
S=/tmp/claude-0/s/440889570514/scratchpad/br; R=$1; O=/home/user/OpenMontage/ausgabe/backrooms_v3; mkdir -p $O $S/enc3; cd $S
[ $(ls $R/s*.mp4 | wc -l) = 10 ] || { echo "parts missing"; exit 1; }
ffmpeg -loglevel error -y -i full2/final.mp4 -vf "select='between(n,160,1311)',setpts=N/30/TB" -r 30 -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p $R/mid.mp4
python3 - $R <<'P'
import sys,glob,subprocess
R=sys.argv[1]; F=sorted(glob.glob(R+'/s*.mp4')); a=[f for f in F if int(f[-9:-4])<1000]+[R+'/mid.mp4']+[f for f in F if int(f[-9:-4])>1000]
i=sum([['-i',f] for f in a],[]); fc=''.join(f'[{k}:v]setpts=PTS-STARTPTS,format=yuv420p[v{k}];' for k in range(len(a)))+''.join(f'[v{k}]' for k in range(len(a)))+f'concat=n={len(a)}:v=1:a=0[o]'
subprocess.run(['ffmpeg','-loglevel','error','-y',*i,'-filter_complex',fc,'-map','[o]','-r','30','-c:v','libx264','-crf','14','-preset','fast','-pix_fmt','yuv420p',R+'/final.mp4'],check=True)
P
ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $R/final.mp4
