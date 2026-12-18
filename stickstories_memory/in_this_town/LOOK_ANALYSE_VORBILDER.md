# Look-Analyse: 4 virale „In this town“-Videos (18.12.)

Quelle: 4 TikToks vom Nutzer (yjj53s 8,3 Mio · zaylento.yt 7,8 Mio + 8,9 Mio · grunklyxd 5,6 Mio).
Nur zur Inspiration für Stil/Technik – keine Figuren, Assets oder Geschichten übernehmen.
Vergleichsbild: unsere Likes-2-Frames vs. Vorbilder (`look_vergleich.jpg` hier im Ordner).

## Was die anders (besser) machen

### 1. Licht & Farbe (größter Unterschied)
- **Jede Szene hat eine Farbstimmung**: warmes Gold/Orange (Feuer, Sonnenuntergang), Rosa-Lila-Abend, kühles Blau-Lila für Nacht.
  Nacht ist bei denen **blau-violett und hell genug**, nicht schwarz/navy wie bei uns.
- **Glow/Bloom** auf Lampen, Sonne, Feuer, Fenstern; Lichtstrahlen mit Staubpartikeln.
- Weiche Schatten + Umgebungsverdeckung (AO) in Ecken → Objekte „sitzen“ in der Welt. Bei uns harte Schatten, flache Flächen.
- Hohe Sättigung, kräftige Komplementärfarben (Blau-Haus vor Grün, Orange vor Lila).

### 2. Detaildichte der Welt
- Überall Kleinkram: Wimpelketten, Laternen, Blumenkästen, Zäune, Kamine, Bänke, Fässer, Buntglas, Pflastersteine, Ziegelmuster, Bäume mit Volumen, Berge, Wolken, Skyline.
- Böden haben Textur (Pflaster, Gras-Rauschen, Fliesen, Holzdielen). Bei uns: leere Grundstücke, glatte Flächen.

### 3. Figuren
- **Große Gesichter** mit großen Augen + Glanzpunkt, Augenbrauen, Tränen, Röte, Schweißtropfen; Mimik wechselt **pro Satz**.
- Frisuren als vielschichtige Meshes (wuschelig, Stacheln), Accessoires (Flügel, Hüte, Kopfhörer, Stirnband, Ketten), Kleidung mit Details (Kordeln, Streifen, Logos, Taschen).
- Bei uns: kleine Gesichter, steife Figuren, wenig Accessoires.

### 4. Animation (= „Leben“)
- Figuren **tun dauernd etwas**: rennen (Arme schwingen, Speedlines), springen, jubeln, schlafen, Gewichte heben, fallen, zeigen, sich umdrehen.
- **Squash & Stretch**: Haus hüpft bei „HUSS!“, staucht beim Landen, Staubwolke.
- Kamera-Wackeln bei Aufprall, kleine Nachschwinger.
- Bei uns: meist stehende Figuren, Kamera fährt langsam.

### 5. Kamera
- **Weitwinkel ganz nah am Gesicht** (Gesicht füllt Bild, leichte Verzerrung) ↔ riesige Totale von oben (Landschaft mit Tilt-Shift-Unschärfe).
- Untersicht auf große Dinge (Schnecke, Turm), Schulterblick, schräge Winkel.
- **Tiefenunschärfe (DOF)**: Hintergrund weich → Figur springt raus.
- Fast jede Einstellung bewegt sich (Push-in, Schwenk, Orbit).
- Schnittfrequenz: 98–105 Schnitte / ~115 s (≈ 1,1 s pro Shot) bzw. 62–66 / 130–155 s (≈ 2 s).

### 6. Text/Grafik
- Untertitel: 1 Wort, weiß oder gelb, dunkle Kontur – fast wie unsere, aber **kleiner** und ohne „App-Optik“.
- Grafiken sind **in der Welt**: Preisschilder über Häusern (grün = steigt, rot = fällt, pulsieren), Comic-Soundwörter („HUSS!“ gelb, schräg, ploppen auf), Schilder („ELECTRICITY −$300“), Uhrzeit als Schild in der Szene („4:00 AM“).
- Unsere Pillen-Chips + Kommentar-Blasen mit Kreis-Avatar wirken wie UI/„Claude-Look“ → ersetzen.

## Was wir umbauen (Look v2) – alles in three.js/Remotion machbar, kostenlos
1. **Render-Pipeline**: EffectComposer aus `three/examples/jsm`: Bloom (UnrealBloomPass), AO (GTAOPass/SAOPass), Tiefenunschärfe (BokehPass), ACES-Tonemapping, Farb-Grading pro Szene (Warm/Abend/Nacht-Blau). Nacht = blau-lila, nie schwarz.
2. **Licht-Presets**: Hemisphere (Himmel/Boden farbig) + warmes Key-Light + farbiges Rim-Light + Environment-Map; weiche Schatten (PCFSoft, größere Map).
3. **Prop-Kit**: Zäune+Blumen, Blumenkästen, Kamine, Wimpel, Laternen, Bänke, Bäume (Low-Poly-Cluster), Wolken, Berge, Pflaster-/Ziegel-/Holztexturen (prozedural).
4. **Figuren v2**: größerer Kopf, Gesichter mit großen Augen + Glanzpunkt + Brauen, Mimik-Set (froh, Schock, weinen, wütend, fies, müde), Frisuren-Meshes in Schichten, Accessoires; **Posen-Bibliothek** (rennen, springen, jubeln, zeigen, fallen, sitzen, schlafen) + Squash/Stretch + Nachschwingen.
5. **FX**: Staubwolken, Funken/Glitzer, Glut, Speedlines, Schweißtropfen, Kamera-Shake, Comic-Soundwörter, Preis-/Zahlen-Schilder in der Welt statt Pillen-Chips.
6. **Kamera-Regeln**: jede Einstellung bewegt sich; Mix aus Weitwinkel-Close-up (fov 70–85), Untersicht, Totale mit DOF; ~1–1,5 s pro Shot.
7. **Kommentar-Darstellung neu**: statt Blase mit Kreis-Avatar → Kommentar als Schild/Plakat/Leuchtschrift am Haus.
