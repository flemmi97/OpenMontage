import sys; sys.path.insert(0,'../handy'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. 60.2 s YouTube Short / TikTok "We Live on a Giant Sloth. Never Yawn." (blocky 3D town, one narrator, audience 8-16). The owner wanted: no deep message, cool, crazy, about survival, a living outside world and a giant animal that acts. Story: a town lives on the belly of a giant sloth hanging by twelve claws over nothing. He copies everything the town does, so never yawn. A baby yawns, everybody yawns, he yawns, falls asleep and claws let go while a flower with teeth waits below. The boy tickles the belly button, he wakes, everybody grabs something, he copies and holds on. Then everybody claps... and he claps too. The end loops into the start. Cartoon logic (he hangs in the air while clapping) is on purpose.
Reply in max 200 words. The file is only 3 frames per second for you, do not call that a mistake.
A) Real visible or audible mistakes with exact time. "none" if none; do not invent any.
B) Does a 10 year old understand the rule, the danger and the last joke? The one second where most viewers would swipe away, and one concrete change without re-recording the voice.
C) Sound: is any effect too loud, too quiet or missing?
D) Score 1-10, PUBLISH or FIX (one thing only).
E) Best title, max 45 characters: "We Live on a Giant Sloth. NEVER Yawn!" or better.'''
both(P+'\nYour role: strict animation director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_sloth",[sys.argv[1]])
