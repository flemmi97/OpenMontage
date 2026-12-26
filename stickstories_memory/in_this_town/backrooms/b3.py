from ask import both
s=open('skript_v1.txt').read()
p=f"""Three equal writers (two Gemini models, Claude). We picked THE NEW KID. Claude wrote this script for a 40-second looping vertical 3D blocky animation for US kids/teens. One narrator voice speaks everything.
<<<{s}>>>
Claude rejected: 'flesh-colored monster' (confusing, everyone is a person) and the live-stream aquarium twist (needs explaining, no causal loop). The new twist is that the hero becomes the monster of his own story.
Be strict. Real facts: average watch time about 9 s, earlier films had a slow middle.
Answer in at most 230 words: 1) every line that is unclear, weak or unnatural to say, with a replacement of equal or shorter length; 2) will viewers understand the loop without explanation? If not, the smallest fix; 3) what must be SEEN in the first 2 seconds; 4) best YouTube title with ONE word in capitals; 5) score 1-10; PRODUCE or FIX."""
both(p,p,'b3')
