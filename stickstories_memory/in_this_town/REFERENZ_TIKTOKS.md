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

## 6. Look/Anim v3 = ALLE Nutzer-Referenzen zusammen (Nutzer 20.12.: „Orientiere dich daran“)
Quellen: negu.story (3×), profskellyy (Huss-Rennen), fruiiityvids (Frage-Stadt, `TOWN_LEARNINGS.md`), Zay (@zaylento.yt), neyroblox23 (Krimi-Short, MERKZETTEL „Look v3“).
Nutzer 20.12.: „Die Animationen an sich müssen auch besser sein und viel weniger Fehler“.
**Bewegung (Rig v3):**
- Antizipation vor jeder großen Aktion (ausholen 4–6 Frames), Überschwingen + Einfedern danach; Posen nie linear interpoliert, immer mit Ease + Overshoot.
- Kopf führt (Kopf dreht 3–5 Frames vor dem Körper), Augen wandern/blinzeln, Figuren schauen sich an.
- Füße kleben am Boden (kein Rutschen beim Drehen/Stehen), Gewicht verlagern, Atmen.
- Mund bewegt sich, wenn die Figur spricht (Mundformen im Takt der Stimme).
- Viele Posen-Typen: sitzen, knien, zusammensacken, abstützen, Fäuste pumpen, auf die Kamera zu rennen.
- Haare/Kleidung schwingen nach.
**Weniger Fehler (automatische Prüfung VOR dem Rendern, pro Einstellung):**
- Figur im Bild und nicht vom Rand abgeschnitten (Kopf ganz sichtbar), Hauptfigur nicht verdeckt (Strahl Kamera→Kopf).
- Keine Durchdringung: Figuren nicht in Boden/Hügel/Häusern/anderen Figuren; Kamera nicht in Geometrie.
- Keine Sprünge: Gelenkwinkel/Positionen ändern sich innerhalb einer Einstellung nicht ruckartig.
- Erst wenn die Prüfung leer ist, Stills ansehen, dann rendern.

## 7. Referenz 20.12. (neyroblox23, „In this town, every video you post pays you“, 42 s)
Achtung: derselbe Kanal macht ebenfalls „In this town…“-Shorts → Format-Nähe, daher **keine** Figuren, Sets (z. B. sein Neon-Studio mit Logo), Titel oder Gags übernehmen; nur Technik.
- **Look Tag:** sehr helle Bonbonfarben, Himmel als Verlauf rosa/lila → hellblau, Low-Poly-Berge mit Wasserturm, sattgrünes Gras, weiße Gehwege, weiche, helle Schatten, wenig Kontrast. Wirkt sauber und „teuer“.
- **Tempo:** erste 9 s längere Einstellung, danach **Schnitt alle ~1,1–1,3 s** (27 Schnitte in 42 s) – pro Satz ein neuer Ort (Montage).
- **Kamera:** Held läuft auf die Kamera zu, Kamera fährt rückwärts mit (frontal, leichte Untersicht); Drohnenflug über große Stadt mit Hochhaus-Skyline; schwebende Insel; Push-ins im Innenraum.
- **3D-Grafik im Bild:** riesige 3D-Zahl („$1,000“) mit Geld-Regen, Handy in der Hand mit eigener App-Oberfläche, eingeblendete Karten mit Aufrufzahlen, Eingabezeilen-Chip (Textleiste mit Play-Knopf) über der Szene, Konfetti.
- **Figur:** abgerundete Blockfigur, große Augen mit Glanzpunkten, keine dicken Lidstriche, Wimpern nur angedeutet, Stachelhaar modelliert; Gesten mit Handy, Arme hoch.
- **Untertitel:** ein Wort, **hellgelb mit dunkler Kontur**, eher klein, **auf Brusthöhe der Figur** (~60–65 % Bildhöhe).

## 8. Referenz 23.12. (goopie.yt, „everything you text actually happens“, 120 s, 3 Mio. Aufrufe, 298.200 Likes). Nutzer: „unsere Videos müssen so gut werden wie das hier“
Nur Technik und Aufbau übernehmen, keine Figuren, Gags, Texte oder Sets.
Gemessen (Referenz / unser „Every Door“): Sättigung 0,46 / 0,37 · Kontrast 0,22 / 0,18 · helle Spitzen p95 0,99 / 0,87 · gräuliche Fläche 22 % / 33 % · Schnitte ca. 80 in 120 s (alle ~1,5 s) / 84 in 93 s.
- **Tempo ist NICHT unser Problem.** Unterschied = Licht, Farbe, volle Kulisse, Ketten-Story.
- **Licht:** sattblauer Himmel mit Verlauf, scharf umrissene weiße Wolken, kräftige klare Sonne mit deutlichen Schlagschatten, Weiß darf fast weiß sein. Kein Grauschleier, keine dunklen Bildecken, kaum Nebel.
- **Kulisse:** Stadtblöcke mit mehrstöckigen Häusern, Markisen, Wimpel, Ballons, Vögel, Bäume in Grün UND Rosa, Blumenbeete, Grasbüschel, Pflasterfugen; Stadtplatz mit Uhrturm und Rathaus. Innenräume mit Decke, Balken, Lampen, Bildern.
- **Weitwinkel, tiefe Kamera, leicht gekippt**, Hände/Gegenstände riesig im Vordergrund, Blick über die Schulter, Handy in Ich-Sicht.
- **Figuren:** dicke modellierte Haarsträhnen mit Glanz, klares Kleidungsmerkmal, einfache dunkle Augen; Hände immer beschäftigt.
- **Story:** EINE sofort verständliche Regel → 10 schnelle Gags (je 2–4 s: Auslöser, wörtliche Folge, trockener Nachsatz „That was in March“) → große Gefahr ab ca. 55 % → Lösung mit derselben Regel → letzter Gag trifft den Helden durch dieselbe Regel.
- **Gags bleiben in der Welt:** Drache schaut später noch übers Dach, das riesige L liegt noch am Auto, Enten und Skelett stehen später in der Menge.
- Sprechblase mit dem auslösenden Text im Bild: Gag auch ohne Ton verständlich.
