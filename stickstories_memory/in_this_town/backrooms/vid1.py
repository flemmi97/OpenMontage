import sys; from vask import both
P='''You are one of three partners (Gemini Pro, Gemini Flash, Claude) reviewing the finished first cut of a 44 s vertical short for the kids/teens channel "Bit Stories" (TikTok + YouTube Shorts, own blocky 3D look). Title idea: a town lives in the backrooms; a "thing" falls through the ceiling; it is a kid from outside; the hero Ezra helps him home, falls back wearing the blue jacket, covered in dust, foot stuck in a bin: now HE is the thing the town hides from. The end loops into the start.
Watch the video closely. Be concrete and honest, no politeness.
Claude already found and will fix: (1) after the lights go out (0:05-0:07 and 0:38-0:40) the figure is missing in the light beam; (2) Gus runs on the spot around 0:31-0:32; (3) the sky shot 0:33 stands still, plan: camera shoots up through the clouds into space with stars and a planet; (4) dad is cut off at the left edge 0:08-0:10; (5) crying shot 0:14-0:16 too far away; (6) dust cloud at 0:03-0:04 hides the figure too long.
Answer in max 280 words:
A) Visible mistakes with exact time (only what you really see; body parts intersecting, floating, wrong hands, unreadable moments).
B) The 2 moments where viewers swipe away, and why.
C) Is the twist/loop understood without help? What single change makes it clearer?
D) Opinion on Claude's plan (3).
E) Score 1-10 for this version.
F) Title (max 45 characters, one word in capitals) and one TikTok caption that makes people comment or share.'''
both(P+'\nYour role: strict animation and story director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_v1",[sys.argv[1]])
