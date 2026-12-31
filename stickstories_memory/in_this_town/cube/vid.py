import sys; sys.path.insert(0,'../handy'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. 54.6 s YouTube Short / TikTok "Never Visit the Last Side of Earth" (blocky 3D, one narrator, audience 8-16 plus parents). The owner wanted: no deep message, just a cool, creative, crazy world. Story: the Earth is a cube with five known sides, nobody may visit the last one. He goes, finds one round black hole, remembers four round lakes, five, two, three, six islands: they live on a dice. A giant hand picks it up and throws. The end loops into the start. Hidden on purpose: the small square "moon" in the first seconds is the second dice; clouds cover some lakes at the start.
Reply in max 200 words. The file is only 3 frames per second for you, do not call that a mistake.
A) Real visible or audible mistakes with exact time. "none" if none; do not invent any.
B) Is the twist understood by a 10 year old, and is it given away too early? The one second where most viewers would swipe away, and one concrete change without re-recording the voice.
C) Sound: is any effect too loud, too quiet or missing?
D) Score 1-10, PUBLISH or FIX (one thing only).
E) Best title, max 45 characters: "Never Visit the Last Side of Earth" or better.'''
both(P+'\nYour role: strict animation director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_cube",[sys.argv[1]])
