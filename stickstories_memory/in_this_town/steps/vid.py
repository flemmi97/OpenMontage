import sys; sys.path.insert(0,'../handy'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. New 51 s short for the channel Bit Stories (own blocky 3D look, audience 8-16). Story: phones count down your steps; at zero your shoes lock and march you into a cave, which is really a monster's mouth with a rolling tongue. The boy uses his last 3 steps to save his baby brother and is dragged in; grandma has 4,000,000 saved steps, runs on the tongue until it burns, the monster coughs everyone out. In the end the VIEWER is the hungry monster (teeth around the screen), and the last shot flies into frame 0.
Claude's opinion: strongest parts are the reveal at 10.9 s, grandma at 37.7-44 s and the cough at 45 s; risk is that 17.5-25 s (dad, rolling, shower) slows down, and that 51 s is 10 s longer than our best video (41 s, 92% watched).
Reply in max 230 words:
A) Real visible mistakes with exact time. Say "none" if none; do not invent any.
B) Do you agree with Claude's risks? What exactly would you change without re-recording the voice?
C) Score 1-10 and verdict PUBLISH or FIX (one thing only).
D) Title max 45 characters: "Never Let Your Phone Hit ZERO Steps" or better. One TikTok caption line that makes people watch the loop twice.'''
both(P+'\nYour role: strict animation and story director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_steps",[sys.argv[1]])
