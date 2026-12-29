# Aufruf: python3 vid.py klein.mp4
import sys; sys.path.insert(0,'../handy'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. 40 s YouTube Short "NEVER Switch To Channel ZERO" (blocky 3D, one narrator, audience 8-16). Rule: the channel number is how close IT is (3 street, 2 door, 1 room, 0 = ?). Twist: channel up drags IT away, but it did not run away, it went INSIDE the TV (channel minus one). The first frame already shows -1, so the end loops into the start.
Claude's opinion: strongest are the first frame, "I could only see it on the TV" (19 s), channel ZERO (23-26 s) and the view out of the TV (34-36 s).
Reply in max 170 words. The file is only 3 frames per second, do not call that a mistake. TV static and scan lines are on purpose.
A) Real visible or audible mistakes with exact time. "none" if none; do not invent any.
B) Does a 10 year old understand the twist? The one weakest moment and one concrete change without re-recording the voice.
C) Score 1-10, PUBLISH or FIX (one thing only).
D) Title: "NEVER Switch To Channel ZERO" or better, max 45 characters.'''
both(P+'\nYour role: strict animation director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_tv",[sys.argv[1]])
