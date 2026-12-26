import sys; sys.path.insert(0,'/tmp/claude-0/s/440889570514/scratchpad/gem2'); from ask import both
new=open('skript_v3_alt.txt').read(); old=open('skript_v2.txt').read()
P='''Three partners (Gemini Pro, Gemini Flash, Claude) improve a 44 s vertical short for the channel Bit Stories (own blocky 3D look, one narrator, kids/teens). The channel owner watched the finished version and says: "It should be crazier. You should see from above how they live and what the town looks like, and then introduce the plot slowly." That decision is final; help make it excellent.
Finished script:
'''+old+'''
Claude's draft for the new opening (about 14 s extra):
'''+new+'''
Real channel data: most viewers leave in the first second, so frame 0 must already be spectacular; "slowly" must not mean empty. No existing backrooms films, games, level names or monsters may be copied.
Max 260 words:
A) Verdict on the draft, honest, 1-10.
B) The 3 best visual gags/facts of daily life in an endless yellow office maze, seen from above or in a fast dive (own ideas, instantly readable, one of them truly jaw-dropping in scale).
C) Which lines cut, which rewrite? Give your final lines 1-7, max 45 words in total.
D) Each opening detail should pay off later in the story. Name one detail and its payoff.
E) Is the new loop (camera shoots up until the first aerial frame) better than the old one?'''
both(P+'\nYour role: strict story director.',P+'\nYour role: 13-year-old viewer and retention analyst.','b4')
