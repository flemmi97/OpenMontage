from vask import both
P='''Round 3, three-way discussion, my opinion counts the same. Blocky 3D animation, boy narrator, 35-45 s, seamless loop, viewers 7+ often with parents on TV. Phone counts down your daily steps; Grandma saved 4,000,000 since 1987 (all three of us gave this 9.5).
The channel owner wants a HARSHER punishment at zero than "stuck until midnight": a place nobody ever wants to go. No gore, no death.
OPTIONS
A THE TREADMILL (my favourite): at zero your shoes walk WITHOUT you. People get marched through the streets, clinging to lamp posts, all to the same black gate. Under the town: a gigantic endless treadmill hall, thousands walking in the dark, forever. Payoff: Grandma does not pull him out, she gets ON and runs so fast that the machine blows up and everybody is free.
B THE WAITING ROOM: the ground swallows you into an endless grey waiting room, ticket number 8,000,000, "now serving: 12".
C THE SHOE COLLECTOR: a giant under the town pulls you down by the soles and puts you on his shelf like a toy.
DRAFT SCRIPT FOR A
'''+open('skript_v1.txt').read()+'''
LOOP: "today I raced Grandma" explains why the phone says three again.
ANSWER, max 300 words: 1) score A, B, C 1-10. 2) Is A scary-exciting but still OK for kids? 3) Is anything unclear on first hearing, too long, or a logic hole (hopping, why not take shoes off: laces knot themselves; why the baby is safe: no phone)? 4) Give your exact line edits, keep it under 115 words. 5) What do you disagree with?'''
both(P,P,'h3',[])
