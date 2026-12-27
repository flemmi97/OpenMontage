import sys; sys.path.insert(0,'../handy'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. New 34 s vertical YouTube Short for the channel Bit Stories (blocky 3D look, audience 8-16). It is a TEASER cut from our 4 minute story; the only goal: viewers click the linked full video. It ends on the upside down sky town with the text FULL STORY ON MY CHANNEL.
Claude's opinion: strong are the house tearing off (18-21 s) and the windows reveal (26-29 s); risk is the calm part at 4-8 s.
Reply in max 170 words:
A) Real visible or audible mistakes with exact time. "none" if none; do not invent any.
B) Do you agree with the risk? One change without re-recording, or leave it?
C) Score 1-10, PUBLISH or FIX (one thing only).
D) Best Short title, max 50 characters. Options: "This House Fell UP Into The Sky", "Those Aren't Stars... They're WINDOWS".'''
both(P+'\nYour role: strict animation director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_teaser",[sys.argv[1]])
