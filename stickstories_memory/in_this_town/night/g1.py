import sys; sys.path.insert(0,'/tmp/claude-0/s/440889570514/scratchpad/gem2'); from ask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. The owner chose "The walking town". Claude's script draft for a vertical blocky 3D short (target 42-48 s, one narrator = the boy hero, kids/teens, max about 110 spoken words):
'''+open('entwurf.txt').read()+'''
Claude's opinion: hero must want something (Grandpa, dog), so the reveal hits; the lantern hidden in frame 0 rewards the second watch; the loop is a bitter joke, not a bedtime story. Weak point may be lines 2 and 11.
Owner rules: see from above how they live, introduce the plot slowly, starts with "In this world", narrator must not describe what we already see, objects react to characters.
Max 230 words:
A) Score 1-10, honest. B) Exact line changes (old -> new), at most 4, simple English. C) One daily-life gag on running houses that is instantly funny and pays off later. D) Is "night = death/heaven" a risk for a young audience? If yes, how to make clear they are alive with one picture or word? E) Is the ending clear without explanation?  F) Title, max 45 characters.'''
both(P+'\nYour role: strict story director.',P+'\nYour role: 13-year-old viewer and retention analyst.','g1')
