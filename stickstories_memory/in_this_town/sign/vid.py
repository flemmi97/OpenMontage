# Aufruf: python3 vid.py klein.mp4
import sys; sys.path.insert(0,'../handy'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. 44 s YouTube Short "The Sign Only Counts HUMANS" (blocky 3D, one narrator, audience 8-16, serious tone). Rule: whoever says "I'm fine" as a lie stops being human: eyes die, breath stops, smile, wave. Twist: hero saves mom by letting her say the truth, then lies himself. The first frame already shows the end: 1 human left (crying mom in the crowd behind him, only one with breath).
Reply in max 170 words. The file is only 3 frames per second, do not call that a mistake. Fog, flicker, synchronized waving are on purpose.
A) Real visible or audible mistakes with exact time. "none" if none; do not invent any.
B) Does a 10 year old understand rule and twist? The one weakest moment and one concrete change without re-recording the voice.
C) Score 1-10, PUBLISH or FIX (one thing only).
D) Title: "The Sign Only Counts HUMANS" or better, max 45 characters.'''
both(P+'\nYour role: strict animation director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_sign",[sys.argv[1]])
