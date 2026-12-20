#!/usr/bin/env python3
"""Auswertung von qa_probe.mjs: python3 qa_check.py probe.jsonl [cuts.csv]
Meldet: Kamera blockiert, Kopf (main) nicht sicher im Bild, Schild (main, ohne Kopf) angeschnitten,
Kopf verdeckt, Figur in Hindernis, versinkt/schwebt, Sprünge der Kopfposition innerhalb einer Einstellung."""
import json, sys
rows = {}
for l in open(sys.argv[1]):
    d = json.loads(l); rows[d['f']] = d          # React rendert doppelt -> dedupe
cuts = [int(x) for x in open(sys.argv[2]).read().replace('\n', ',').split(',') if x.strip()] if len(sys.argv) > 2 else []
shot = lambda f: sum(1 for c in cuts if c <= f)
bad = 0; prev = {}
for f in sorted(rows):
    d = rows[f]; iss = []
    if d.get('blocked'): iss.append('KAMERA IN GEOMETRIE (' + d['blocked'] + ')')
    for it in d['it']:
        n, b = it['n'], it['box']
        if it.get('main'):
            if 'h' in it:
                x, y = it['h']
                if not (-0.85 <= x <= 0.85 and -0.9 <= y <= 0.82): iss.append(f'{n}: Kopf nicht sicher im Bild {it["h"]}')
            elif b[0] < -0.98 or b[2] > 0.98 or b[1] < -0.98 or b[3] > 0.98: iss.append(f'{n}: angeschnitten {b}')
            if 'occ' in it: iss.append(f'{n}: Kopf verdeckt von {it["occ"]}')
        for k, t in (('hit', 'steckt in'), ('sink', 'versinkt'), ('float', 'schwebt')):
            if k in it: iss.append(f'{n}: {t} {it[k]}')
        if 'h' in it:
            p = prev.get(n)
            if p and p[0] == shot(f) and f - p[1] <= 3:
                dx = (abs(it['h'][0] - p[2][0]) + abs(it['h'][1] - p[2][1])) / (f - p[1])
                if dx > 0.12: iss.append(f'{n}: Sprung {dx:.2f}/Frame')
            prev[n] = (shot(f), f, it['h'])
    if iss: bad += 1; print(f, ' | '.join(iss))
print(f'QA: {len(rows)} Frames geprüft, {bad} mit Problemen')
