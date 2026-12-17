set -e
P="r_0_a r_1_c r_2_a r_3_b r_4_a r_5_b r_6_a r_7_b"
L=""; for p in $P; do ffmpeg -v error -y -i $p.wav -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.3" -ar 24000 -ac 1 c_$p.wav; L="$L -i c_$p.wav"; done
n=$(echo $P | wc -w); ffmpeg -v error -y $L -filter_complex "concat=n=$n:v=0:a=1" raw_cat.wav
python3 squeeze.py raw_cat.wav sq.wav -40 0.22
