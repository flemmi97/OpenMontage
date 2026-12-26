import sys; from vask import both
pro=open('video_v1_pro.txt').read(); fl=open('video_v1_flash.txt').read()
P='''Final round, three partners: Gemini Pro, Gemini Flash, Claude. This is version 2 of the 44 s backrooms short. Your two reviews of version 1:
--- PRO ---
'''+pro+'''
--- FLASH ---
'''+fl+'''
--- CLAUDE'S ANSWER ---
Accepted: no space, only an endless sky (camera now shoots up through cloud layers); snap zoom on jacket + bin before the last gasp; bin widened so the leg no longer cuts it; "CLONK!" when Ezra lands in the bin; stacking got a second camera angle; crying shot pushes in; feet no longer go through the face in the push.
Rejected after checking single frames: "Dad's mouth doesn't move" (it does, on every word); "door opens magically" (the kid opens it from outside, handle turns first); showing him put on the jacket (costs a second, line "He gives me his jacket" covers it).
Own fix nobody named: in version 1 the figure was missing in the light beam; now it stands there both times, the second time with Ezra's spiky hair as a hint.
Reply in max 200 words:
A) Real remaining mistakes with exact time. Say "none" if none; do not invent any.
B) Where do you still disagree with Claude or the other model?
C) Score 1-10 for version 2 and verdict: PUBLISH or FIX (only one thing).
D) Title: choose "Something FELL Into The Backrooms" or suggest a better one, max 45 characters. Caption: "Watch it twice. You'll notice who's under the dust." - keep or improve?'''
both(P+'\nYour role: strict animation and story director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_v2",[sys.argv[1]])
