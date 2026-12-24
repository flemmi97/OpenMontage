# Look v4 – vollständige Übergabe (24.12., Chat funny-meitner)
Nutzer: „Das war wirklich perfekt“ → **Standard für alle zukünftigen Videos.** Dazu zwei feste Regeln (24.12.):
1. **„Objekte in der Welt sollen auch auf Charaktere reagieren.“**
2. **„Charaktere sollen immer auch mit dem Boden connecten. Lass sie aufstoßen auf den Boden.“** Nie durch Boden oder Gegenstände gleiten, nie einfach verschwinden.

## Dateien (`stickstories_memory/phone_src/` → `remotion-composer/projects/phone/`)
- `Look4.tsx`: Baukasten. `DAY4` (Licht), `POST4` (Farbe), `skyEnv`, `Mer` (viele Teile = ein Netz), `building`, `townHall`, `clockTower`, `fountain`, `stall`, `treeM`, `planter`, `flowersM`, `benchM`, `lampM`, `cloudM`, `hotAir`, `squareTex`, `hair4`, `face4`.
- `Phys.tsx`: Aufprall und Bodenkontakt (siehe unten).
- `V4Test.tsx`: Beispielszene, 10 s, Composition `V4` (in `Root.tsx` eingetragen). Braucht House, Look2, Look3, Town, LY.
- `in_this_town/look_v4/v4_sfx.py` (Ton; braucht `tools/sfxlib.py` daneben), `vergleich.jpg` (Vorbild oben, wir unten).
- `in_this_town/tools/qa_log.mjs` (Standbilder + Messwerte; nach `remotion-composer/` kopieren), `tools/check_ground.py`.

## Look
- `NeutralToneMapping` statt ACES, `skyEnv` statt RoomEnvironment, Vignette 0, kaum Nebel, Schatten 4096.
- Volle Stadt: feste Teile mit `Mer` verschmelzen; alles, was sich bewegen oder reagieren soll, als eigene Gruppe.
- Kamera weit, tief, leicht gekippt. Schrift: `strokeLinejoin: round`, `paintOrder: stroke fill`.
- Rauch schrumpfen lassen, nicht ausblenden (halbtransparentes Weiß wird vor dem Himmel lila).
- Offen: Pony weicher, Eis/Gegenstände nicht vors Gesicht.

## Objekte reagieren
- Gegenstand NACH `pose2` aus `r.hand[i].getWorldPosition` aufbauen. `Taut` = Seil durch beide Hände, `wraps` = Seil um die Hände, `bed`/`plants` = Beet wackelt, Blumen knicken, Erde fliegt.
- Zupacken zeigen, nicht nur Halten. Griff muss auf einem Standbild erkennbar sein.

## Bodenkontakt (`Phys.tsx`)
- `plant(r)` nach JEDEM `pose2` einer gehenden/stehenden/sitzenden Figur. `pose2` allein richtet nur nach zwei Fußpunkten aus: Füße steckten bis zu 0,14 im Boden (beim Vorbeugen 0,18).
- `fly(rig, i, {x,z,ry,v,spin,f0}, letztesBild, H)` einmal in `useMemo` rechnen, `poseFlight(...)` je Bild anwenden. Fliegen, Aufprall, 1–2 Hüpfer, Hinlegen, danach Kopf heben.
- `H(x,z)` = Höhe aller Hindernisse (Beispiel `HGT`: Brunnen, Bänke, Stände, Beete, Bäume, Laternen, Häuser). Für jede neue Kulisse anpassen!
- `hits` liefert Bild, Wucht und Ort jedes Aufpralls → daraus Staub, Kamerawackler und Ton (dumpfer Schlag) ableiten.
- Fallen: `GF.f` in der Simulation setzen (Haare federn über das globale Bild, sonst rechnet jeder Render-Tab anders und die Figur flackert). Wer auf einer Kante nur mit dem Arm aufliegt, schwebt → rutscht ab, bis der Körper trägt.
- Wer in einer späteren Einstellung noch gebraucht wird: nach dem Schnitt dort weitermachen, wo er war (Fallrichtung passt zur nächsten Einstellung). Alle anderen bleiben liegen, nicht ausblenden.

## Pflicht-Prüfung vor jeder Lieferung
1. Szene schreibt je Bild `GROUND … FLOAT …` (siehe V4Test), Render mit `--log=verbose`.
2. `python3 check_ground.py render.log <Bilder>` muss leer sein: nichts unter dem Boden, nichts schwebt, Simulation überall gleich.
3. Kontaktbögen ansehen und bei JEDER Nebenfigur fragen: Woran hält sie sich, worauf steht sie, was passiert beim Aufprall? (Beide Fehler hat der Nutzer im Hintergrund gefunden, nicht ich.)
