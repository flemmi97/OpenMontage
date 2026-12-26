# final.mp4 (0-1747) + re-rendered ending -> two-pass file with music
set -e
S=/tmp/claude-0/s/440889570514/scratchpad/br; O=/home/user/OpenMontage/ausgabe/backrooms_v3; cd $S
FC="[0:v]trim=end_frame=1748,setpts=PTS-STARTPTS,format=yuv420p[a];[1:v]setpts=PTS-STARTPTS,format=yuv420p[b];[2:v]setpts=PTS-STARTPTS,format=yuv420p[c];[3:v]setpts=PTS-STARTPTS,format=yuv420p[d];[4:v]setpts=PTS-STARTPTS,format=yuv420p[e];[a][b][c][d][e]concat=n=5:v=1:a=0[o]"
IN="-i v3s/final.mp4 -i v3e/s01748.mp4 -i v3e/s01764.mp4 -i v3e/s01780.mp4 -i v3e/s01796.mp4"
ffmpeg -loglevel error -y $IN -filter_complex "$FC" -map "[o]" -r 30 -c:v libx264 -b:v 2550k -pass 1 -passlogfile enc3/X -an -f null /dev/null
ffmpeg -loglevel error -y $IN -i mix3_music.wav -filter_complex "$FC" -map "[o]" -map 5:a -r 30 -c:v libx264 -b:v 2550k -pass 2 -passlogfile enc3/X -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart $O/backrooms_v3_musik.mp4
