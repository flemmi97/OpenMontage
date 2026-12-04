# stickstories — Animation Playbook (Stand: „Der letzte Meter“ v2)

> **Pflichtlektüre vor jedem neuen stickstories-Video.**
> Der User hat v2 von „Der letzte Meter“ als „wirklich sehr gut“ bewertet. Das ist die **Mindest-Messlatte**.
> Jedes neue Video muss **mindestens dieses Niveau haben und sich weiter steigern** („wir müssen uns immer steigern“).
> Referenz-Code: `docs/stickstories/reference_last_meter/One.tsx` ab Zeile 725 (Rig, Swing, Mine, FX, Szenen M1–M7).
> Zum Arbeiten nach `remotion-composer/projects/<name>/` kopieren. Dieser Ordner ist gitignored, deshalb liegt die Kopie hier.

## 1. Was der User will (feste Regeln)

### Stil und Text
- 2D-Strichmännchen (2D läuft besser als 3D). Keine KI-Bilder.
- Text in Kleinbuchstaben, Fredoka-Font. Gold (#F5C451) für Schlüsselzeilen.
- Erstes Bild = Hook-Text sofort sichtbar (`at: -20`). **Kein Spoiler-Intro**, direkt in die Geschichte.

### Format
- Shorts ≤ 60 s (ideal 35–45 s), 9:16 (1080×1920, 30 fps).
- Lange Videos > 5 min.

### Ton
- Motivations-Shorts: **ohne Stimme und ohne Musik** und mit stummer AAC-Spur (der User legt selbst Musik drunter).
- In der Textdatei Musik-Hinweise mit Zeitmarken angeben.

### Schluss
- CTA-Pill „follow if …“
- Zeile „send this to someone … ↗“
- Outro „follow for more / STORIES / stickstories“

### Lieferung (Antwort auf Deutsch)
- Dateien: MP4 (Handy ≤ 45 MB), Cover-JPG und eine `_texte.txt`.
- Inhalt der Textdatei:
  - TikTok-Caption mit max. 5 Hashtags
  - angepinnter Kommentar
  - YT-Titel, Beschreibung, **Tags**
  - Hinweis „Nein, nicht speziell für Kinder“
  - kein Standort
  - KI-Hinweis
- Alle Texte zusätzlich im Chat als Codeblöcke ausgeben, Tags immer mit dabei.

## 2. Die Technik, die den Sprung gebracht hat

### 2.1 Eigenes IK-Rig statt starrer Figuren (`Rig`, `solve`, `ik2`)
- **Pose-Objekt**:
  - `hip` (lokal), `t` (Oberkörper-Neigung), `tilt` (Kopf)
  - Hand-Ziele `hF`/`hB` und Fuß-Ziele `fF`/`fB`
  - `elb` = Ellbogen-Präferenz
- **Two-Bone-IK** für Arme (84/78) und Beine (106/102). Die Knie zeigen nach vorne, die Ellbogen über einen Präferenz-Vektor.
- **Damit gehen alle Posen:** zweihändiger Griff, Hocken, Knien, Bücken/Aufheben, Klettern, Sitzen, Jubeln.
- **Zeichen-Reihenfolge:**
  1. hinteres Bein, hinterer Arm (gedimmt #C9BEAA)
  2. Werkzeug und Ghosts
  3. Torso, vorderes Bein, Schal, Kopf
  4. vorderer Arm
- **Outline:** `drop-shadow(0 0 2.5px rgba(12,8,14,0.95))`
- **Mimik (`Expr`):**
  - Brauen (−1 traurig … +1 entschlossen)
  - Blinzeln, Blick
  - offener Mund bei Anstrengung, Grinsen
  - Augenringe, animierte Schweißtropfen
  - Bandagen mit Blutpunkt
- **Requisiten:** Helm mit Stirnlampe. `solve()` liefert die Lampenposition und -richtung für den Lichtkegel.

### 2.2 Bewegungsprinzipien (Disney-Regeln konkret umgesetzt)
- **Keyframe-Zyklus mit Timing-Kontrast** (`SWK`):
  - Aufprall-Halt → Anheben → Ausholen → **Antizipation** (kurzes Halten) → Schlag
  - Der Schlag läuft mit **ease-in cubic in nur ~12 % des Zyklus** (3–4 Frames).
- **Smear und Ghosts:** 2 halbtransparente Kopien des Werkzeugs bei Phase-Offset −0.04/−0.08 während des Schlags.
- **Impact-Feedback, alles an `since` gekoppelt** (Frames seit dem Aufprall):
  - Kamera-Shake 7 Frames
  - Brocken mit Schwerkraft und Landung
  - Staubwolken (dezent, Opazität ≤ 0.2)
  - Funken bei jedem n-ten Schlag
- **Sekundärbewegung:**
  - Schal schwingt, Hüfte sinkt beim Schlag ein
  - Kopf neigt sich zum Ziel
  - Müdigkeit über `tired`: tiefer und langsamer
- **Klettern an echten Sprossen** (`climbPose`):
  - Gliedmaßen springen jeweils 2 Sprossen weiter (smoothstep im 2. Teil der Phase)
  - diagonale Paare (Hand vorne + Fuß hinten) sind phasenversetzt
  - der Körper bewegt sich kontinuierlich
  - Rückwärts-Klettern = `c` abnehmend
- **Übergänge zwischen Posen:** `mixP`/`lv`-Interpolation mit `sm()` (smoothstep), nie harte Schnitte.

### 2.3 Licht und Atmosphäre (`Mine`)
- **Dunkelheit:**
  - Vollbild-Rect mit SVG-**Mask**
  - Lichtlöcher als radiale Gradienten-Kreise mit `mixBlendMode: multiply`
  - Stärke nach Tiefe bzw. Stimmung (`dark`)
- **Additive Lichtschicht** (`mixBlendMode: screen`) über der Dunkelheit:
  - Lampen-Glow mit Flackern
  - Stirnlampen-Kegel (Gradient + Blur)
  - schwebende Staubpartikel im Lichtradius
  - Gold-Glow und Glints (4-Zack-Sterne mit `sin^6`-Twinkle)
- **Zeitraffer-Himmel:**
  - Tag/Nacht-Mix über `tl`, Sonne und Mond auf einer Bahn
  - Sterne bei Nacht
  - dazu ein Tageszähler-Pill, das erzählt Zeit ohne Worte
- **Weltdetails:** Erdschichten mit welligen Kanten, Steine, Wurzeln, ein Knochen, Stützbalken, Leiter, Erdhaufen, Bäume.
- **Reveal-Effekt:** Röntgen-Kreis (clipPath wächst) mit leuchtendem Ring. Die Maß-Klammer zeichnet sich per `strokeDashoffset` selbst.
- **Payoff:**
  - Risse mit Goldlicht wachsen pro Schlag
  - der Boden zerbricht in fallende Brocken
  - Lichtsäule, Bildschirm-Flash, Sparkles
  - Figur fällt mit Schwerkraft, landet mit Squash und springt jubelnd

### 2.4 Kamera
- Welt-Koordinaten und eine Kamera (`camY`, Zoom `k`). Helper `scr()` rechnet Welt → Bildschirm für HTML-Overlays (Sprechblasen, Labels).
- **Kamerafahrten erzählen:**
  - Start oben bei den Zweiflern, dann Fahrt hinunter zum Helden
  - Schwenk nach unten zum Reveal
  - Zoom-out ins Totalbild mit Kontrast-Bild: Aufgeber oben, Gewinner unten
- Text steht immer oben (top 220–260). Figuren-Köpfe müssen unterhalb des Textblocks bleiben, deshalb jede Szene darauf prüfen.

## 3. Workflow (bewährt)

1. Projekt anlegen: Kit kopieren (`Characters/Kit/World`, Kit-Teil von `One.tsx` bis Zeile 724), Fonts nach `projects/<name>/public`.
2. **Symbol-Kollisionen prüfen.** Das alte Kit hat z. B. schon `ik`, deshalb heißt die neue Funktion `ik2`.
3. QA-Stills prüfen:
   - Aufruf: `node qa_stills3d.mjs <entry> <comp> empty.json <public> <out> 0.4 <ZEITEN IN SEKUNDEN!>`
   - danach `sheet.py` ausführen
   - zusätzlich Detail-Crops über Bewegungssequenzen anschauen (jede 0.1 s eines Schlags, Klettern, Payoff)
4. Rendern mit `one_render.sh`:
   - Stücke à 600 Frames, `--concurrency=1 --gl=swangle`
   - Teile aneinanderhängen und `anullsrc` als stumme Tonspur dazu
   - **N muss = TOTAL sein**
5. Aufräumen: Der Platz ist knapp (~1 GB). `/tmp/remotion-webpack-bundle-*` und `renders/parts` löschen.
6. Cover:
   - Composition `*Cover` (Payoff-Frame + großer Titel)
   - `npx remotion still` ausführen, dann mit ffmpeg nach JPG

## 4. Nächste Stufe (beim nächsten Video ausprobieren)
- **Mehr Ausdruck:**
  - echte Hände/Fäuste statt Punkte
  - Augen mit Glanzpunkt
  - Augenbrauen-Animationen zum Text-Timing
- **Squash & Stretch am ganzen Körper:** Sprung, Landung, Aufprall.
- **Tiefe:**
  - Vordergrund-Parallax-Ebene (unscharf)
  - Tiefenschärfe-Blur auf dem Hintergrund
- **Licht und Farbe:**
  - Rim-Light an der Figur
  - Farbgrading pro Akt: kalt beim Tiefpunkt, warm beim Payoff
- **Bewegung und Schnitt:**
  - Motion-Blur über Sub-Frame-Ghosts auch für Kamera-Moves
  - Match-Cuts zwischen Szenen statt nur Fade-to-black
- **Text:** Text-Animationen mit Gewicht, z. B. Wort für Wort mit Bounce oder Shake beim Schlüsselwort.

## 5. Update „Der Berg“ (Rig v3), Code in `reference_mountain/Mountain.tsx`

### Neu dazugekommen
- **`Rig2`**: Augen mit Glanzpunkt, Fäustlinge (am Unterarm ausgerichtet), Bommelmütze, Rucksack, Wanderstock.
- **Wind**: Schal und Bommel wehen mit `wind`.
- **Atem** (`breath`): Wölkchen vor dem Mund.
- **Rim-Light**: zweiter farbiger drop-shadow (`rim`/`rimDir`).
- **Squash & Stretch** (`sq`) und Ganzkörper-Rotation (`rotB`).
- **`walkP`**: Gehzyklus mit Fuß-IK auf beliebigem Terrain (`gy(x)`). Das Terrain-Rauschen `gN` steckt in der Funktion, damit die Füße exakt auf dem gezeichneten Boden stehen.
- **`climb2`**: Klettern an Felsgriffen, die Griffe liegen auf dem HOLD-Raster.
- **`Mount`**:
  - Parallax-Bergketten (unscharf)
  - Haze, Sonne mit Strahlen, Mond, Sterne
  - Wolkenmeer, Schnee- und Sturm-Partikel, Windböen
  - unscharfe Vordergrund-Felsen, Blitz
- **`PAL`**-Paletten pro Akt (morning/high/storm/night/dawn/sunrise) plus `mixPal` für Übergänge. Dazu `Grade`-Overlay (soft-light) für die Farbstimmung.
- **`TxtW`**: Wörter erscheinen einzeln mit Pop, Rotation und Shake.
  - **Wichtig:** jede Zeile kurz halten (max. ~18 Zeichen bei 80–90 px). Sonst bricht sie um und steht schief, weil unsichtbare Wörter Platz belegen.

### Fehler, die passiert sind (nicht wiederholen)
- Griffe wurden nach oben über den Gipfel gezeichnet. Die Vorzeichen der Welt-y prüfen!
- Der Kletterer erreichte den Gipfel schon eine Szene zu früh. Die Höhen über Szenen hinweg durchrechnen.
- CTA-Pill und Hand-Text lagen über dem Helden. Im CTA-Frame immer prüfen.
- Auf dem Cover schien Szenentext durch. Einen Frame wählen, bevor der Text einsetzt.

### Lektionen aus dem User-Feedback zu „Der Berg“ v1 → v2
- **„Die Wege/Berge bewegen sich nicht, die Figuren wobbeln nur“** (Laufband-Effekt). Ursachen und Fixes:
  - Deko (Bäume, Steine, Pfosten, Grasbüschel) muss **in Weltkoordinaten verankert** sein: Seed pro Welt-Rasterindex (`grid(step, fn)` ab `Math.floor(x0/step)`), nie relativ zur Heldenposition.
  - Terrain-Sampling auf ein festes Raster (20 px) snappen, sonst „schwimmt“ die Bodenkante jeden Frame.
  - Die Kamera folgt mit Verzögerung (`cx = start + f*v*0.8`) und leichtem Schwanken, damit die Figuren sichtbar vorankommen.
  - Stärkere Parallax (`px = -camX*pf`), plus eine nahe Bergkette (pf 0.45) und Vögel.
  - Bei jedem Fußaufsatz Staub- bzw. Schneewölkchen (`stepsOf` + `Puffs`) und Fußspuren, die verblassen.
- **„Schatten unter dem Mann beim Klettern ist unlogisch“**: Schatten nur, wenn die Figur auf Boden steht (`shadow={0}` beim Klettern und in der Luft, nach dem Mantle einblenden).
- Klettergriffe: unregelmäßige Fels-Polygone mit Schneekappe genau auf dem Griff-Raster, dazu eine unebene Wandkante (`wallX(y)`), Simse, Risse und fallende Kiesel.

### Lektionen aus „Invisible Weight“, „the first step“, „1 cm“ und „past lives“ v3 (Standard ab jetzt)
- **Echte Proportionen:** 1 m ≈ 160 px bei Rig-Skala 0.62. Türen ca. 2 m, Tische ca. 0.75 m, Lampen ca. 4.5 m, Stockwerke ca. 3 m. Requisiten nie „nach Gefühl“ skalieren.
- **Hände:** normale Strichmännchen-Händchen (Punkt), keine Fäustlinge.
- **Kleidung:** In wortlosen Shorts keine Kleidung, nur Haare und Schal. In Erzähl-Videos nur dann Kleidung, wenn sie die Epoche oder Rolle erzählt.
- **Laufen ohne Rutschen:** Die Gangphase kommt aus der **zurückgelegten Strecke** (`dist` an `AdultPerson`, etwa 330·s px pro Doppelschritt), nicht aus der Zeit. Bei jeder Figur, die sich bewegt, `dist={x}` setzen. Laufgeschwindigkeit ca. 10 px/Frame bei s≈0.95; schneller sieht nach Rennen aus.
- **Stühle:** Die Lehne steht hinter der sitzenden Figur (`back = -face`).
- **Gebäude stehen auf dem Boden.** Jede Kulisse auf `G` bzw. die Bodenkante prüfen; nichts darf schweben.
- **Gegenstände in der Hand:** Brot, Tasse usw. werden an der Hand-Zielposition gezeichnet, und der Arm wird per `armTo` genau dorthin geführt. Ablauf: greifen, tragen, übergeben. Nie frei schwebend neben der Figur.
- **Sprechblasen:** immer **über** dem Kopf des Sprechers. Der Ausleger zeigt dorthin, wo niemand steht. Liegt die Blase außerhalb des Kamera-Zooms (`Zm`), muss sie die Zoom-Transformation mitmachen (`zk/zox/zoy` bei `Say`). Nie über Gesichtern oder zwischen zwei Köpfen.
- **Kopfbedeckungen:** Hüte sitzen mit flacher Unterkante auf dem Haar, ohne Haarlücke darunter. Schleifen, Dutt und Bänder gehören an den **Hinterkopf**, nie nach vorn.
- **Altern bzw. Verwandlung:** kein hartes Austauschen. In ca. 1 s Skala und Kopfgröße interpolieren, die Kleidung überblenden und dazu dezentes Funkeln.
- **Kein Zittern per x-Jitter:** Zittern wirkt im fertigen Video wie Bildruckler. Gefühl lieber über Gesicht, Haltung oder Kamera zeigen.
- **Tür-Auftritte:** Figuren kommen von außerhalb des Bilds mit natürlicher Geschwindigkeit herein, bremsen weich ab (ease-out) und bleiben stehen. `walk` blendet aus, statt hart umzuschalten.
- **Glow und Blitze:** weich und klein (blur, Opazität ≤ 0.4). Große weiße Scheiben waschen das Bild aus.
- **Speicherplatz:** `node_modules/.cache` (webpack) kann ca. 1 GB groß werden und hat schon Renders mit ENOSPC abgebrochen. Vor langen Renders löschen.
