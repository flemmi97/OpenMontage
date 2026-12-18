# Referenz-TikToks (Nutzer, 18.12.) – was wir daraus lernen

Quelle: 4 Videos vom Nutzer geschickt (3× Kanal „negu.story“: Monster/Arena-Serie Part 3–5, 1× „profskellyy“: Huss-Rennen).
Nur **Inspiration für Technik/Stil** – keine Figuren, Orte oder Storys 1:1 übernehmen.
Download: `yt-dlp` geht, Hosts `vm.tiktok.com`, `www.tiktok.com`, `v16-/v19-webapp-prime.us.tiktok.com` sind im Netz freigegeben.

## 1. Licht & Bild (bestätigt „Look v2“)
- Starkes Hauptlicht + **tiefe, weiche Schatten**, Kontaktschatten unter Füßen/Objekten (AO).
- **Stimmungsfarben pro Akt**: Tag = blauer Himmel, weiches Licht; Gefahr = **roter Himmel**; Geheimnis = **dunkelblau mit leuchtenden Augen** (nie reines Schwarz).
- Warme Punktlichter (Fenster, Laternen, Fackeln) in dunklen Szenen = Tiefe.
- **Tiefenunschärfe**: Vorder-/Hintergrund weich, Figur scharf. **Bloom** auf Augen, Feuer, Magie.
- Farbige Rim-/Magie-Lichter (lila Aura, blaue Flammen) färben die Figur mit ein.

## 2. Figuren-Design
- **Haare** = viele dicke, modellierte Strähnen/Locken in Schichten (nicht ein Block), weich schattiert. Sie wippen nach (siehe 4).
- **Kleidung mit Details**: Gürtel, Knöpfe, Embleme, Flicken, Falten, Schmutz – je Figur ein Erkennungsmerkmal (z. B. Mütze mit Blitz + Schriftzug auf dem Pulli).
- **Gesichter**: Augenbrauen (wütend/traurig/überrascht), Wimpern, viele Mundformen (Schrei, Lachen, Zähne zusammenbeißen). **Leuchtende Augen** = Kraft/Monster.
- Gelenke wie bei R15: **Ellbogen und Knie knicken** – das macht die Bewegung lebendig.

## 3. Kamera & Schnitt
- Sehr viele **extreme Nahaufnahmen** (Gesicht füllt das Bild) im Wechsel mit **Totalen** (Arena voller Zuschauer, schwebende Insel von oben).
- **Untersicht** für Helden/Monster, **Over-the-Shoulder** in Gesprächen, angeschnittene Figuren im Vordergrund (Tiefe).
- **Bewegungsunschärfe/Speed-Streaks** bei schnellen Bewegungen, Kamerawackeln bei Einschlägen.
- Große **Menschenmengen** im Hintergrund für Größe/Bedeutung.
- Untertitel: **ein Wort**, weiße, runde, fette Schrift mit Schatten, Bildmitte. (Haben wir ähnlich – passt.)

## 4. Bewegung (Hauptpunkt laut Nutzer)
- **Rennen**: Oberkörper nach vorn gelehnt, **Fäuste pumpen abwechselnd bis auf Gesichtshöhe** (Ellbogen ~90° gebeugt), **hohe Knie**, deutliches Auf-und-Ab des Körpers, leichte Hüft-/Schulter-Gegendrehung. Held rennt **auf die Kamera zu**, Menge dahinter.
- **Jubeln/Schreien**: beide Fäuste hoch, abwechselnd pumpen, Mund weit offen, Kopf leicht nach hinten.
- **Nie stillstehen**: Atmen, Gewicht verlagern, Kopf neigen, Blick wandern lassen, kurze Blinzler.
- **Kopf führt**: bei Dialogen dreht erst der Kopf, dann der Körper; Figuren schauen sich an.
- **Vielfältige Posen**: Sitzen auf dem Boden mit angewinkelten Beinen, Knien, Zusammensacken, sich abstützen – nicht nur Stehen/Gehen.
- **Antizipation & Nachschwingen**: vor dem Sprung/Schlag kurz ausholen, nach der Landung einfedern (Squash).
- **Haare & Kleidung als Sekundärbewegung**: Strähnen hängen bei Kopfbewegung 2–4 Frames nach, federn bei Landung nach.

## 5. Umsetzung bei uns (To-do für die nächste Folge, mit Look v2)
1. `makeRig` erweitern: **Ellbogen + Knie** (Unterarm/Unterschenkel als eigene Gruppen). Damit: Fäuste-pumpen-Rennen, Sitzen mit Knick im Knie (Rollstuhl sieht natürlich aus), Knien.
2. Neuer Lauf-Zyklus `runPose(ph)`: lean 0.25, Arme Schulter ±1.2 + Ellbogen −1.6, Knie bis −1.4, bob 0.12, Hüfte ry ±0.15.
3. **Haar-Feder**: Haar-Gruppe am Kopf mit gedämpfter Feder (Rotation folgt der Kopf-Winkelgeschwindigkeit verzögert, deterministisch aus Frame-Historie berechnen, kein Zufall).
4. Gesichter: Augenbrauen-Ebene + 3–4 neue Mundformen (Schrei, Zähne, Grinsen offen).
5. Idle überall: Atmen + Gewichtsverlagerung + Kopfneigen (haben wir teils – verstärken).
6. Kamera: mehr extreme Nahaufnahmen + Untersicht, Speed-Streaks, DOF aus Look v2.
7. Vorher Vergleichs-Stills (alt vs. neu) dem Nutzer zeigen.
