import sys; sys.path.insert(0,'/tmp/claude-0/s/440889570514/scratchpad/gem2'); from ask import both
P='''Round 2, three equal partners: Gemini Pro, Gemini Flash, Claude. Task: next Bit Stories short (35-60 s, own blocky 3D look, one narrator, boy hero) in ANOTHER world, jaw-dropping first frame from above, plot introduced slowly, twist loops into frame 0.
--- PRO ---
'''+open('r1_pro.txt').read()+'''
--- FLASH ---
'''+open('r1_flash.txt').read()+'''
--- CLAUDE ---
C1 THE SNOW GLOBE. "In this world, somebody shakes us every single day." Frame 0: a whole town under a giant glass dome on a gigantic shelf in a giant child's bedroom. Rule: when the hand comes, everybody holds on to something. The boy finds a tiny snow globe in his own attic, with a tiny town in it. He shakes it for fun - and his own sky shakes. He looks inside: a tiny boy is looking into a tinier globe. He holds it still, forever. Then his little sister picks it up... = frame 0.
C2 THE WALKING TOWN. "In this world, the night eats everything. So our houses run after the sun." Frame 0: hundreds of houses on legs march over a small planet at golden light, a black wall of night right behind. One leg of the boy's house breaks, they fall behind, the night swallows them - and it is full of stars and lanterns. The night was only following them to give back everything they ever dropped. Loop: he shouts to the others to stop, but they only see the night running after them.
C3 THE GIANT'S BACK. Town on a giant who has walked for 1,000 years; today he stops and breathes in to sneeze.
Claude's objections: Spotlight City, Shadow Walkers, Colour Leeches and Tethered Sky kill the hero or have an abstract ending; "falling up" and "light is lava" are common. Seesaw and Treadmill rules need explaining. Domino has a great image but no feeling. Five-Tile: viewers find the 2x2 loophole and stop believing.
Real data: our best Short (11,224 views in 15 h, normally about 1,400) was "your phone shows how close your monster is": everyday thing + danger + viewer is part of the punchline, 41 s, 79 % did not swipe away. Our weak point is holding viewers and being shared.
Max 220 words: A) Rank your top 3 of all 11 ideas with one honest reason each. B) Biggest weakness of C1 and C2 and one concrete fix each. C) Where is Claude wrong? D) One final winner with best first spoken line (max 12 words).'''
both(P+'\nYour role: strict story director.',P+'\nYour role: 13-year-old viewer and retention analyst.','r2')
