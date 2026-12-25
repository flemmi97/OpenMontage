cd /tmp/claude-0/s/756142612128/scratchpad/fk; O=/home/user/OpenMontage/ausgabe/fake; mkdir -p $O
ffmpeg -v error -y -i raw.mp4 -c:v libx264 -b:v 2600k -preset medium -pix_fmt yuv420p -pass 1 -passlogfile p2 -an -f null /dev/null
ffmpeg -v error -y -i raw.mp4 -i mix_music.wav -c:v libx264 -b:v 2600k -preset medium -pix_fmt yuv420p -pass 2 -passlogfile p2 -c:a aac -b:a 128k -movflags +faststart -shortest $O/one_of_us_is_fake_musik.mp4
