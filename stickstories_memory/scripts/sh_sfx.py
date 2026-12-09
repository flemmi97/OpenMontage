import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-OpenMontage/9b81838b-da31-5453-85e1-c44f351c61c2/scratchpad')
from sfxlib import *
m=Mix(900)
# shower water bed (louder when nothing else), muffled
w=bp(m.rng.normal(0,1,(m.N,2)),300,6000)*0.12+lp(m.rng.normal(0,1,(m.N,2)),400)*0.08
m.out+=w*(1-0.4*((m.fr>345)&(m.fr<600)))[:,None]
# humming at start
x=tt(1.4); m.add(lp(ss.sawtooth(2*np.pi*(200+30*np.sin(2*np.pi*2*x))*x),900)*np.sin(np.pi*x/1.4)*0.12,2)
pop(m,0); boing(m,14); thud(m,30,0.3)
voice(m,30,"hey. remember that argument from 2017?")
harp(m,106); voice(m,262,"you know what you should have said?")
# memory: kevin low voice, you tiny voice, wah
lowvoice(m,120,"your idea is kinda dumb."); voice(m,176,"…ok.",p=0.8,g=0.7); wah(m,186)
# the speech: loud low voice + epic chords
for a,txt in [(350,"well actually kevin"),(426,"my idea was great"),(502,"and your haircut is questionable")]:
    lowvoice(m,a,txt,g=1.6)
def chord(f0,ns,d=2.4,g=0.06):
    for q in ns:
        x=tt(d); m.add(ss.sawtooth(2*np.pi*q*x)*np.minimum(1,x/0.05)*np.exp(-x/1.2)*g,f0)
for i,(f0,ns) in enumerate([(345,[131,165,196]),(420,[147,185,220]),(498,[165,208,247]),(590,[196,247,294,392])]): chord(f0,ns)
for k in range(16):
    x=tt(0.1); m.add(lp(m.rng.normal(0,1,len(x)),200)*np.exp(-x/0.03)*0.5+np.sin(2*np.pi*55*x)*np.exp(-x/0.06)*0.4,345+k*15)
cheer(m,588,2.4); voice(m,592,"flawless 10/10")
# knock knock, silence-ish, mom voice, tiny no one
for f in [662,667,680,685]:
    x=tt(0.15); m.add((np.sin(2*np.pi*140*x)*np.exp(-x/0.03)+lp(m.rng.normal(0,1,len(x)),1500)*np.exp(-x/0.01))*0.7,f,1,-0.7)
lowvoice(m,690,"who are you talking to",g=1.2)
for k in range(3):
    x=tt(0.06); m.add(np.sin(2*np.pi*1200*x)*np.exp(-x/0.02)*0.12,700+k*4)  # record-scratch-ish blips
voice(m,744,"…no one.",p=0.75,g=0.6)
x=tt(1.5); m.add(np.sin(2*np.pi*65*x)*np.exp(-x/0.5)*0.35,800)
m.save("/home/user/OpenMontage/projects/brain/assets/sfx_shower.wav"); print("ok")
