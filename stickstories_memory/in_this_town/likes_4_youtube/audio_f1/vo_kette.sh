#!/bin/bash
# r_N.mp3 (TTS) -> vo.wav ; Nutzung: bash vo_kette.sh <Ordner mit r_0.mp3 …> [Pausenlänge]
set -e; S=$1; K=${2:-0.30}; D=$(cd "$(dirname "$0")"; pwd); : > $S/l.txt
for f in $(ls $S/r_[0-9]*.mp3 | sort -V); do i=$(basename $f .mp3 | tr -d r_)
 ffmpeg -y -v error -i $f -af "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,apad=pad_dur=0.35" -ar 48000 -ac 1 $S/p_$i.wav; echo "file '$S/p_$i.wav'" >> $S/l.txt; done
ffmpeg -y -v error -f concat -safe 0 -i $S/l.txt $S/cat.wav
python3 $D/squeeze.py $S/cat.wav $S/sq.wav -40 $K
ffmpeg -y -v error -i $S/sq.wav -af "highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5" -ar 48000 -ac 1 $D/vo.wav
