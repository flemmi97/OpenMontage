import sys; sys.path.insert(0,'handy'); from vask import both
P='''Three equal partners: Gemini Pro, Gemini Flash, Claude. YouTube Short "NEVER Switch To Channel ZERO", blocky 3D, one first-person narrator (a boy), audience 8-16, 43% of watch time on TV, target 30-35 s. Text in [] is the picture, not spoken. This is version 2 after your notes. SCRIPT:
'''+open('tv/skript_v2.txt').read()+'''
No flattery, no parts, no new characters. The scary thing must stay a threat (not secretly friendly). Max 230 words:
A) Logic holes a kid would notice.
B) The two weakest lines, each with your replacement of the same length or shorter.
C) Does the ending (it is now INSIDE the TV, looking out) become clear at once? If not, one better line.
D) Is there one line to delete?
E) Score 1-10, RECORD or FIX.'''
both(P+'\nYour role: strict story editor for kids horror comedy.',P+'\nYour role: 12-year-old viewer and YouTube Shorts retention analyst.','tv/s2',[])
