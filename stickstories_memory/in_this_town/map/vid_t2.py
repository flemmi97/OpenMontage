import sys; sys.path.insert(0,'../handy'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. 38 s vertical YouTube Short, a TRAILER for our 4 minute animated movie on the channel Bit Stories (audience 8-16). The channel owner wants viewers to understand from the very first second that a longer video exists.
Claude's opinion: the big TRAILER title, the red sign and the first voice line make it clear; the gate at about 15 s was checked frame by frame and opens correctly.
Reply in max 130 words:
A) Real visible or audible mistakes with exact time. "none" if none; do not invent any.
B) Is it clear within 1 second that this is a trailer for a longer video? Is the sign too big or in the way?
C) Score 1-10, PUBLISH or FIX (one thing only).
D) Best title, max 50 characters: "TRAILER: The Town That Fell UP", "This House Fell UP Into The Sky (Trailer)", "Those Aren't Stars... They're WINDOWS".'''
both(P+'\nYour role: strict trailer director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_teaser2",[sys.argv[1]])
