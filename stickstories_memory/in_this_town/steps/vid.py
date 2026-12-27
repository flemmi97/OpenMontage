import sys; sys.path.insert(0,'../backrooms'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. New 38 s short for the channel Bit Stories (own blocky 3D look, audience 8-16). Story: in this world houses run from the night; the boy is left behind, finds everyone alive in the night, runs with a lantern to tell the others, and becomes the light they flee from. The last shot flies into frame 0; his lantern light is already visible in frame 0.
Claude's opinion: strongest parts are the first frame and the switch to the starry night at 23.9 s; risk is that viewers miss the tiny lantern light in the wide shots, and that 20.4-22.1 s (black, silence, bark) could lose people.
Reply in max 230 words:
A) Real visible mistakes with exact time. Say "none" if none; do not invent any.
B) Do you agree with Claude's two risks? What exactly would you change?
C) Score 1-10 and verdict PUBLISH or FIX (one thing only).
D) Title max 45 characters: "The Night Eats Everything, So Our Houses Run" or better. One TikTok caption line that makes people watch the loop twice.'''
both(P+'\nYour role: strict animation and story director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_v1",[sys.argv[1]])
