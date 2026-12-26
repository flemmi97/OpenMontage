import sys; sys.path.insert(0,'..'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. This is version 3 (60 s) of our backrooms short for the channel Bit Stories (own blocky 3D look). The channel owner asked for a crazier film that first shows the whole town from above and how people live, then introduces the plot slowly. New: seconds 0-20 (10,000 rooms, desk highway, giant water cooler, "the lights have never gone out", crack) and the last 2 seconds (camera shoots up from Ezra, light wave, seamless loop into frame 0). The middle is unchanged from version 2, which you both rated PUBLISH (7 and 6 of 10).
Claude's opinion: opening is much stronger; the mountain of chairs, the bins as helmets and the lights all pay off later; risk is that the first plot event now comes at second 15.
Known and already being fixed: Ezra is too pale at 58.3-58.8 s.
Reply in max 230 words:
A) Real mistakes with exact time. Say "none" if none; do not invent any.
B) Do you agree with Claude's risk? Would you cut anything from 0-16 s, and exactly what?
C) Score 1-10 and verdict PUBLISH or FIX (one thing only).
D) Title max 45 characters: "We Live In 10,000 Yellow Rooms" vs "Something FELL Into The Backrooms", or better. One TikTok caption line that makes people watch the loop twice.'''
both(P+'\nYour role: strict animation and story director.',P+'\nYour role: 13-year-old viewer and retention analyst.',"video_v3",[sys.argv[1]])
