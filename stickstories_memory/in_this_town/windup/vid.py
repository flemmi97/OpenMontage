# Aufruf: python3 vid.py klein.mp4
import sys; sys.path.insert(0,'../handy'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. 69 s YouTube Short / TikTok "The Boy Without a Key" (blocky 3D, one narrator, audience 8-16 plus parents). Story: everyone has a wind-up key and a number in the back, only Jonah has none. His mom winds up the whole street, but her number falls and Jonah's turning does nothing. In the workshop he finds plans for everybody and a photo of his first, sick mom, who built them all so he would never be alone. Mom reaches zero, he takes the tools, ends 0 -> 1.
Hidden clues on purpose: one plate on the table, height marks where only Jonah grows, dated plans.
Already known and being fixed: a flickering line on the street, photo too bright at 0:38, workshop door too dark at 0:27.
Reply in max 190 words. The file is only 3 frames per second, do not call that a mistake.
A) Other real visible or audible mistakes with exact time. "none" if none; do not invent any.
B) Does a 10 year old understand the twist and the ending? The one weakest moment and one concrete change without re-recording the voice.
C) Score 1-10, PUBLISH or FIX (one thing only).
D) Best title, max 45 characters: "Everyone Has a Key. Except Me.", "The Boy Without a Key" or better.'''
both(P+'\nYour role: strict animation director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_windup",[sys.argv[1]])
