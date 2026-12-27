import sys; sys.path.insert(0,'../handy'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. First LONG video (16:9, 4-5 min) for the channel Bit Stories (own blocky 3D look, audience 8-16, so far only 40-50 s Shorts; 41% of watch time is on TV). One narrator plus three character voices. Every shot is built as our own 3D animation, so locations are limited: town street, Max's room/kitchen, Mr. Finch's room, the town hanging in the sky.
Claude's opinion: strongest are "Those aren't stars, they're WINDOWS", the paper rain and "Who's Max?". Claude's worries: (1) minutes 0:30-1:30 are mostly talk; (2) is it clear why houses come back?; (3) the last lines must feel warm, not preachy.
SCRIPT:
'''+open('skript_v1.txt').read()+'''
Reply in max 380 words, simple English:
A) Logic holes a 12-year-old would notice (quote the line). Only real ones.
B) Where will viewers leave, and the exact replacement lines (max 5 rewrites, short spoken sentences).
C) Is the end strong? Better last line if you have one.
D) Is it too close to a known film, book or series? Name it.
E) Title (max 50 characters) and thumbnail idea. Score 1-10 for idea and for script.
Disagree with Claude where you see it differently.'''
both(P+'\nYour role: story editor for animated films.',P+'\nYour role: 13-year-old viewer and YouTube retention analyst.','s1',[])
