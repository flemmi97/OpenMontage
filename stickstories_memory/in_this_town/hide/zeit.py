# Zeitplan der Fassung mit Oma B: Bild im Video F <-> Bild der Szene f (gleiche Tabelle steht in HI.tsx als XM)
XM=[(0,0,240,240),(240,246,265,271),(265,271,280,300),(280,300,518,538),(518,538,641,620),(641,620,693,672),(693,672,806,748),(806,748,988,930)]
def nf(f):
    for F0,f0,F1,f1 in XM:
        if f<f0: return F0
        if f<f1: return F0+(f-f0)*(F1-F0)/(f1-f0)
    return F1+f-f1
