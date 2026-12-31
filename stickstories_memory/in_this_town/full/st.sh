#!/bin/bash
# st.sh <name> <frames> [cols]
cd /home/user/OpenMontage/remotion-composer; O=/tmp/claude-0/s/756142612128/scratchpad/full/$1; rm -rf $O; node qa_log.mjs projects/phone/index.tsx NF $O ${5:-0.34} "$2" ${6:-4} > $O.log 2>&1; grep -E "FEHLER|QADONE|rror" $O.log | head -8; python3 ../stickstories_memory/in_this_town/achoo/check_by.py $O.log | tail -n +2 | head -8
ffmpeg -v error -y -pattern_type glob -i "$O/*.jpg" -vf tile=${3:-6}x${4:-4}:padding=4 -frames:v 1 $O.png
