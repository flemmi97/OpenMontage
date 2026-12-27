import sys; sys.path.insert(0,'../handy'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. First LONG video (16:9, 4-5 min) for the channel Bit Stories (own blocky 3D look, audience 8-16, so far only 40-50 s Shorts; 41% of watch time is on TV). One narrator plus three character voices. Every shot is built as our own 3D animation, so locations are limited: town street, Max's room/kitchen, Mr. Finch's room, the town hanging in the sky.
This is version 2. Your round-1 points were used: the pen-ink drama is gone, the old man no longer gets saved by Mom saying his name, the preachy end is gone. Claude found one more hole: saying a name was enough before, so "Who's Max?" would have saved him; now somebody must REMEMBER. Claude's opinion: ready to record, except maybe small line trims.
SCRIPT:
'''+open('skript_v2.txt').read()+'''
Reply in max 220 words:
A) Remaining real logic holes (quote the line, give the replacement line). "none" is allowed.
B) The one slowest place, with a fix.
C) Last line "Do YOU?": keep or better?
D) Score 1-10 and RECORD or REWRITE. Title: "The Town That Fell UP" - agree?'''
both(P+'\nYour role: story editor for animated films.',P+'\nYour role: 13-year-old viewer and YouTube retention analyst.','s2',[])
