import sys; sys.path.insert(0,'../handy'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. 51 s YouTube Short "Never Let Your FRIDGE Hit ZERO" (blocky 3D, one narrator, audience 8-16). Rule: number on the fridge. Twist: it is not hunger, it is the strength to hold a monster hole shut. The broccoli joke pays off. The end loops into the start.
Claude already found and is fixing: white screen at 8.7 s (becomes black swallow), food carts overlapping at 9-11 s.
Claude's opinion: strongest are the first frame, the grab (24-28 s), the hole (33-35 s), the last shot with the falling number.
Reply in max 170 words. The file is only 6 frames per second, do not call that a mistake.
A) Real visible or audible mistakes with exact time. "none" if none; do not invent any.
B) Is the twist understood by a 10 year old? The one weakest moment and one concrete change without re-recording the voice.
C) Score 1-10, PUBLISH or FIX (one thing only).
D) Title: "Never Let Your FRIDGE Hit ZERO" or better, max 45 characters.'''
both(P+'\nYour role: strict animation director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_fridge",[sys.argv[1]])
