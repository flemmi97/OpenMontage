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

## 8. Referenz 25.12. („What's at the other end of the string?“, Kanal oddfordstories, 121 s) – WICHTIGSTE STORY-REFERENZ
Nutzer 25.12.: „merken lernen weiterbilden“. Stand beim Ansehen: 1,2 Mio. Aufrufe in 2 Tagen, 158.700 Likes (13 %), 23.900 Mal geteilt, 11.608 gespeichert.
Nur **Bauweise** lernen. Faden, Krankenhaus/Koma, Bus, Figuren, Sätze **nicht** nachbauen.

**Handlung kurz:** Alle haben einen roten Faden am Arm, der in die Wolken geht. Zieht er, wird er abgeschnitten. Theo schneidet den Faden der Freundin June ab, alle jubeln. Dann zieht sein eigener, er lässt los und wacht im Krankenhaus auf: Die Stadt war das Koma nach einem Busunfall, der Faden war die Hand der Mutter. June, die er „gerettet“ hat, stirbt.

**Warum es so stark ist**
1. **Ein sichtbares, einfaches Ding trägt alles** (roter Faden). In jedem Bild da, ohne Ton verständlich, sofort im ersten Satz.
2. **Doppelter Boden:** Jede lustige Regel vom Anfang bekommt am Ende eine zweite, ernste Bedeutung: Vogelzwitschern = Herzmonitor, Skischuhe der Lehrerin = Gipsbeine, Bowlingkugel des Bürgermeisters = Gewicht am Krankenbett, Busfahrermütze = Busfahrer, „alle Kinder leben allein“ = keine Eltern dabei, 3-mal Ziehen = Mutter drückt die Hand.
3. **Versteckte Hinweise im Bild:** Alle Uhren stehen auf 8:17 = Unfallzeit in der Zeitung; Infusionsständer stehen auf der Straße; Fenstergitter/Bett wie im Krankenhaus. Nie erwähnt → vermutlich ein Grund für Kommentare und zweites Ansehen.
4. **Der Held macht aus guter Absicht das Falsche** (schneidet ab) und versteht es erst am Schluss. Zuschauer hat mitgejubelt → Schuldgefühl trifft doppelt.
5. **Zwei Wendungen:** erst Trost (Mama ist da), dann der Schlag (June). Die zweite kommt erst in den letzten 5 Sekunden.
6. **Ende ohne Erklärung:** Letzter Satz „It was just one long beep.“ (bei 116 s), danach 4 s **ohne Erzähler**: Blick von Theo, dann sein Arm. Kein „Part 2“, keine Frage, kein Aufruf.
7. **Gefühl statt nur Gefahr:** Freundschaft + Mama. Das wird geteilt.
8. **Titel = eine Frage**, die das Video beantwortet („What's at the other end of the string?“).

**Aufbau (Sekunden):** 0–4 Regel · 4–12 Gefahr · 13–27 vier lustige Alltagsfolgen (= Hinweise) · 28–38 Held + Merkwürdiges an ihm · 38–42 Freundin · 42–57 Krise + falsche Rettung · 57–64 Jubel, leises Unbehagen · 64–83 Held selbst dran, entscheidet sich um · 83–92 Wendung 1 · 92–108 Hinweise lösen sich auf · 108–121 Wendung 2 + Stille.

**Sprache:** 408 Wörter in 116 s (3,5 W/s), kurze Hauptsätze, einfache Wörter, ruhig erzählt, keine Rufe des Erzählers. Schlüsselsätze werden gespiegelt („I think I know that voice“ → „I knew that voice, too“).

**Bild:** 80 Schnitte, im Mittel 1,5 s, je Satzteil ein neues Bild. Extreme Nahaufnahmen, Untersicht mit Blick nach oben, Blick von oben. **Farbe je Akt:** Tag türkis/weiß → Nacht kräftig blau-lila mit hell beleuchteten Figuren → Wolken weiß → Krankenhaus mint/creme. Übergang: Weiß → Schwarz → Augenlid öffnet sich (Zuschauer = Held). Weiches Licht, runde Kanten, Haare aus vielen Kugeln, Stoffmuster und Nähte auf Decken, beschriftete Requisiten. Untertitel: ein Wort, gelbgrün, dicke dunkle Kontur, auf 2/3 Höhe. Ganz am Ende keine Untertitel.

**Regeln für unsere nächsten Skripte (Prüfliste)**
- [ ] Ein sichtbares Ding/eine Regel, die man ohne Ton in 2 s versteht.
- [ ] Mindestens **3 harmlose Details** vorne, die am Ende eine neue Bedeutung bekommen (als Tabelle ins Skript: Detail → wahre Bedeutung).
- [ ] 1–2 Hinweise **nur im Bild**, nie erklärt.
- [ ] Held trifft eine Entscheidung, die sich später als falsch oder schwer herausstellt.
- [ ] Zweite, kleinere Wendung in den letzten 5–8 s.
- [ ] Ein Mensch, der dem Helden wichtig ist.
- [ ] Letzter Satz kurz und schlicht, danach 2–4 s Bild ohne Stimme.
- [ ] Beim zweiten Ansehen muss alles aufgehen (keine Schummelei).
- Junge Zuschauer: traurig ja, aber nicht grausam; bei uns lieber hoffnungsvoller Schluss oder offener Ausgang statt Tod eines Kindes.

## 9. Referenz 29.12. („In this town, nobody never sleeps“, Kanal wayne.blox, 74 s)
Nutzer 29.12.: „schauen, lernen“. Stand: 1,8 Mio. Aufrufe seit 26.11., 173.100 Likes (9,6 %), 20.400 geteilt (1,1 %), 11.606 gespeichert, 452 Kommentare.
Nur **Bauweise** lernen. Schlaf-Regel, Doppelgänger, „Wakefield“, Sätze **nicht** nachbauen.
- **Aufbau:** 0–2 Satz + Stadt von oben · 2–5 einzige Regel (auf einem Schild) · 5–12 so lebt die Stadt (Laden, Schule, Tageszähler) · 12–16 Held will wissen warum · 16–23 Sirene + Warnung · 23–33 Fall eines Nachbarn, leeres Haus · 33–45 Held forscht nach, Überwachungskameras: alle starren auf dasselbe Haus · 45–57 Licht aus, Schritte, Handy-Alarm · 57–70 Figur im Flur mit seinen Kleidern, kein Gesicht · 70–74 er schläft ein, schwarz.
- **Warum es trägt:** (1) Regel = etwas, das jeder jeden Tag tut. (2) Uhrzeit als Spannungsleiter: 3:00 → 4:00 → 4:01 → 4:02, immer dieselbe rote Uhr. (3) Ein Satz kippt alles: „Someone in your house has fallen asleep – but I live alone.“ (4) Monster nur als Umriss ohne Gesicht, Kamera fährt langsam vom Schuh zum Kopf. (5) Der Held verliert ganz still, durch das, wovor am Anfang gewarnt wurde.
- **Bild:** Farbe je Akt: Nacht blau mit gelben Fenstern → heller Morgen → fast schwarz mit EINER roten Lichtquelle (Uhr/Handy). Spiegelnder Boden. Wichtiges steht als leuchtende Schrift im Bild (Schild, Uhr, Handy, Kamerabild mit REC und Uhrzeit). Blick durch Überwachungskameras. Im Mittel höchstens 1,9 s je Einstellung (mind. 40 Schnitte erkannt, dunkle Schnitte fehlen evtl.).
- **Schwächen, die wir besser machen:** Untertitel falsch („401:00am“) und über dem Handytext; Gesichter teils zu dunkel; Titel mit doppelter Verneinung; Rätsel „alle starren auf ein Haus“ wird nie aufgelöst.
- **Kanal:** 12 neueste Videos alle 64–84 s, Aufrufe 6.000 bis 1,3 Mio. Stark: „expiration date“ für Beziehungen (1,3 Mio.), „left or right side“ (911.000). Schwach: Monster/Dämonen ohne Alltagsregel (6.000–85.000), Ausnahme El Silbón (193.000). Vermutung: Regel über Beziehungen/Alltag zieht mehr als Monster allein.
- **Für uns:** 60–75 s testen statt immer ~44 s; ein Messgerät im Bild, das über das ganze Video weiterzählt; ein Kipp-Satz bei ~75 % der Laufzeit; dunkle Szenen mit nur einer Lichtquelle, Gesicht aber lesbar.

## 10. Referenz 01.01.2027 („a million of us live on a giant electric eel“, Kanal wompie.yt, 112 s)
Nutzer 01.01.: „sowas ist auch cool. Guck wie gut das animiert wurde vor allem mit der Außenwelt also dem Aal und das Meer“. Stand: 1,7 Mio. Aufrufe (hochgeladen 30.12.2026), 106.200 Likes (6,2 %), 3.533 geteilt, 5.832 gespeichert, 212 Kommentare.
Nur **Bauweise** lernen. Aal, Akku auf der Stirn, Laufbänder, Megalodon, Sätze **nicht** nachbauen.
- **Anfang (0–3 s), eine Kamerafahrt ohne Schnitt:** Gesicht des Tiers → über Stirn und Anzeige (42 %) → durch die Glaskuppel → mitten in den vollen Platz. Zeigt Tier, Regel und Stadt auf einmal. Erster Schnitt erst bei ca. 7 s.
- **Außenwelt Meer, warum sie so echt wirkt:** (1) helles Lichtnetz oben an der Wasseroberfläche, das sich bewegt; (2) Lichtstrahlen von oben; (3) Ferne wird blau und verschwimmt (Nebel), dadurch riesig; (4) Felssäulen in mehreren Tiefen, an denen man vorbeischwimmt (Tempo sichtbar); (5) bunte Korallen nur als kleine Farbtupfer, sonst alles blau; (6) Fischschwärme als Größenvergleich; (7) durch die Kuppel sieht man das Meer in JEDER Stadtszene: außen und innen gehören immer zusammen.
- **Tier:** ein langer Körper, der sich in Wellen biegt, die Stadt biegt sich mit. Haut glänzt leicht, feine leuchtende Adern. Großes Gesicht mit Lidern, Blickrichtung, Falten: spielt Angst, Müdigkeit, Freude ohne Worte.
- **Leuchtende Leitung** führt von jedem Gerät bis zum Kopf: erklärt die Regel ohne Text und lenkt den Blick.
- **Masse:** Hunderte Figuren gleichzeitig, alle tun dasselbe.
- **Aufbau:** 0–5 Regel · 5–15 Problem · 15–34 lustige Treppe (Kurbel, Rad, Laufband, Turbine, Kraftwerk der Reichen, Oma mit Ballons) · 35–40 Held + Hamster · 40–53 Schwäche des Tiers (Qualle, Plastiktüte) · 53–90 Jagd mit Prozentzahlen als Spannung (3, 14, 32, 56, 70, 80, 99) · 82 Idee: alle rennen sowieso, also Laufbänder umdrehen · 92 großer Blitz · 99–112 Feind bekommt einen Job, letzter Witz „Steve retired.“
- **Ton der Geschichte:** kein Lehrsatz, nur Spaß und verrückte Logik. Passt zum Wunsch des Nutzers vom 31.12.
- **Schwächen:** Untertitel sitzt mehrmals mitten auf dem Gesicht; Figurenaugen klein, Gesichter der Menschen steif.
- **Für uns:** Außenwelt genauso sorgfältig bauen wie den Ort der Figuren und in Innenszenen immer sichtbar lassen; ein lebendes Riesenwesen mit Gesicht als zweite Hauptfigur; Anfang als eine durchgehende Fahrt von ganz groß bis mitten in die Menge; eine Anzeige, die durch das ganze Video zählt.
