import sys; from vask1 import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. New LONG video (4:08, 16:9) for the YouTube channel Bit Stories (own blocky 3D look, audience 8-16, 40% watch on TV). First long story of the channel. Story: every night at nine one house vanishes and everybody forgets it, only Max keeps names in a notebook. He finds a forgotten brother Sam, jumps into the next house, it falls UP into the sky town; Max fades; he drops the pages, people read them, houses fall back; nobody wrote down Max himself; Mom finds the pencil marks, remembers him, he falls home. Last light: a house nobody knows.
The film is sampled at only 1 frame per second, so do not judge smoothness, and do not report things that need motion.
Claude's opinion: strongest are the house falling up (1:38-1:46), the turn to the sky town (1:49-1:55), the paper rain and landings (2:41-3:00) and the empty page (3:06). Risk: 0:39-1:20 (dinner, marks, tree, Mom has no idea) is calm and could lose viewers; the title must promise the house falling up.
Reply in max 260 words:
A) Real visible or audible mistakes with exact time. Say "none" if none; do not invent any.
B) Do you agree with Claude's risk? Is there one cut (without re-recording) that helps, or should it stay?
C) Score 1-10 and verdict PUBLISH or FIX (one thing only).
D) Pick the best title or improve: 1 "Every Night, One House FALLS UP Into The Sky" 2 "In This Town, Houses Don't Disappear... They Fall UP" 3 "He Followed A House Into The Sky (And Found His Brother)". Thumbnail: scared boy hanging from a torn-off house flying above the town at night, text "IT FELL UP!". Good?'''
both(P+'\nYour role: strict animation and story director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_map",[sys.argv[1]])
