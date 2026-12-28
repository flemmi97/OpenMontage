import sys; sys.argv=['x']
src=open('ideen_2026-12-28/r1.py').read(); i=src.index("P='''"); j=src.index("def go"); 
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. YouTube Short, one narrator, blocky 3D, audience 8-16, 40-45 s. We build the FRIDGE idea. Claude changed the twist so the broccoli joke becomes the payoff. SCRIPT:
1 In this world, every fridge has a NUMBER. Never let it hit ZERO. [toothy fridge close up, then town of open dollhouses at night, a glowing number in each]
2 Everybody says: at zero, it gets so hungry it eats YOU.
3 So the whole town feeds them. Every single night.
4 Oscar forgot. His was at THREE!
5 He threw in pizza. FOUR! He threw in cake. FIVE!
6 He threw in broccoli. ...ONE. [fridge gags, spits it back]
7 Then the lights went out. ZERO.
8 The door flew open! It grabbed Oscar, pulled him INSIDE, and slammed shut.
9 But it didn't eat him. It was HIDING him.
10 Because behind the fridge there was a hole. And something was climbing out.
11 The number was never hunger. It was how long the fridge could hold it BACK.
12 Oscar only had one thing left. [the spat out broccoli]
13 Turns out, monsters hate broccoli too. [monster gags, is sucked back, fridge shuts the hole]
14 So check your number tonight. Because something behind it is checking too. [view from inside the hole; loops into line 1]
Do not flatter. Max 170 words: A) logic holes a kid would notice. B) the two weakest lines with your replacement (same length or shorter). C) score 1-10, RECORD or FIX. D) title, max 45 characters.'''
exec(src[:i]+'P=P0\n'.replace('P=P0','P='+repr(P))+src[j:].replace('/r1_','/r2_'))
