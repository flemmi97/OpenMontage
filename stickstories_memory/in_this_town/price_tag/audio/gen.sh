cd /tmp/claude-0/s/756142612128/scratchpad/pt
for i in 0 1 2 3 4 5 6 7; do for k in a b; do
  [ -s r_${i}_$k.wav ] && continue
  for try in 1 2 3 4 5; do
    python3 tts.py gemini-3.8-flash-tts Fenrir "$(cat style.txt)
" "$(cat t$i.txt)" r_${i}_$k.wav && break
    sleep 30
  done
  sleep 7
done; done
echo GENDONE
