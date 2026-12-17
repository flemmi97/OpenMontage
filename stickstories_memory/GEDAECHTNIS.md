# Stickstories – Gedächtnis (Stand 14.12.2026)

Alles, was wir bisher gemacht und vereinbart haben. Bei einer neuen Session diese Datei ZUERST lesen.

## 1. Feste Regeln (immer einhalten)
- Antworten auf Deutsch.
- Nie nach Secrets/API-Keys fragen. `GEMINI_API_KEY` kommt über den Proxy (Dummy `GEMINI_API_KEY=proxy-placeholder`). Secrets nie lesen/greppen.
- Kostenpflichtige Optionen immer erst besprechen.
- Kopierbare Texte: im Chat als Codeblock UND als .txt-Datei, immer mit Tags/Hashtags.
- Shorts unter 1 Minute, lange Videos über 5 Minuten. TikTok-only-Fassungen dürfen > 60 s sein (Creator Rewards brauchen > 1 Minute).
- TikTok: kein Standort, max. 5 Hashtags.
- Immer erinnern: „Nein, nicht speziell für Kinder“.
- KI-Kennzeichnung: „Nein“, solange keine KI-Stimme/KI-Musik drin ist.
- Handy-Dateien ≤ 45 MB.
- Bei Platzmangel nur eigene Temp-Dateien löschen.
- Jedes neue Video muss besser sein als die vorherigen.
- IMMER vor dem Rendern ein Vorschaubild zeigen und auf „Ja“ warten. Bei Bewegungs-Änderungen zusätzlich einen kurzen Vorschau-Clip (niedrige Auflösung, `--scale=0.5 --frames=a-b`).
- Nutzer legt Musik selbst drunter → nur SFX liefern.
- Keine Fehler: vor jedem Vorschaubild selbst QA machen (siehe Abschnitt 14).

## 2. Stil „stickstories“
- Kleinschrift, 2D, keine KI-Bilder.
- Erstes Bild = Hook.
- CTA: „follow if…“ + „send this to someone… ↗“. Jede Serienfolge endet mit Follow-Outro („part X? follow 🧠“, „+ follow“-Button, Share-Zeile).
- Strichmännchen-Hände: `mitt "#F6F1E7"`.
- Sprechblasen nie über Gesichtern und nie am Bildrand abgeschnitten.
- Keine rutschenden Füße.
- Sofort verständlich. Nutzer mag KEINE lahmen/kitschigen Storys, sondern relatable POV-Humor.
- Abgelehnt: own_ladder, the_applause, table_for_one. Gemocht: „pov: your brain at 3am“.

## 3. Kanal-Stand & Ziele
- TikTok: 7/10.000 Follower, 40.402/100.000 Views (30 Tage).
- YouTube: 48/500 Abos, 12.439/3 Mio. Shorts-Views ODER 0/3.000 Watch-Stunden, 3 Uploads in 90 Tagen.
- Strategie: täglich posten (19–22 Uhr), Gehirn-Serie als wiederkehrende Figur, TikTok-Fassungen > 1 Min, 2 lange YouTube-Videos pro Woche, auf Kommentare mit Video antworten, keine Follower kaufen.
- Bio (neu): „stick figures doing the things your brain does 🧠🤍 / new pov every week ↓“ → `stickstories_bio_v2.txt`.

## 4. Gehirn-Serie „pov: your brain“
| Folge | Datei | Inhalt | Outro |
|---|---|---|---|
| 1 | brain_at_3am.mp4 (36,1 s mit Outro) | 3 Uhr nachts: Winken 2014, „you too“ 2019, Song 2009, 6:00 Wecker | part 2? follow 🧠 |
| 2 | brain_in_shower.mp4 | Streit 2017 mit Kevin, Duschrede „WELL ACTUALLY“, „who are you talking to??“, „won the argument. 9 years too late.“ | part 3? follow 🧠 |
| 3 | brain_in_exam.mp4 | Prüfung: Werbejingle 2009, Katzenvideo 2016, „error 404“, „pencils down.“ → „OH!! MITOCHONDRIA!!“, „thanks, brain.“ | part 4? follow 🧠 |
| TikTok | brain_series_tiktok_long.mp4 (~97 s) | Folge 1–3 mit „part 1/2/3“-Einblendung, Outro am Ende | part 4? |

- Neue Klamotten (vom Nutzer abgenommen): Hemden mit Kragen, Knopfleiste, Brusttasche, Falten, Schatten; „you“ im blauen Flanell-Karohemd; Jeans mit gelben Ziernähten, Gürtel, Kniefalten; echte Schuhe (you: weiße Sneaker); Mädchen mit Faltenrock; Typ mit beiger Chino; Kevin mit Jeans + roten Sneakern; Kellner/Verkäufer mit Krawatte (Knoten + Streifen). In der Dusche bleibt er ohne Klamotten.
- Nächste Folgen (Ideen): „your brain at the party“, „…when someone says ‚we need to talk‘“, „…before a presentation“, oder Ideen aus Kommentaren („where should the brain go next?“).
- Texte für alle Plattformen: `brain_*_komplett.txt`, `brain_series_tiktok_long_texte.txt`.

## 5. Posting-Plan
- `posting_plan_30_tage.txt` (09.12.2026–07.01.2027): täglich 1 TikTok + 1 YT Short, Mi + Sa lange YouTube-Videos (sun, past_lives, moon, lottery, humans, things_nobody, parents).
- Noch zu bauen: Gehirn-Folgen 4–6, 59-s-Schnitte der langen TikTok-Videos für YT Shorts, Handy-Versionen ≤ 45 MB von sun/moon/humans/things_nobody.
- `kid_in_you_voice`: prüfen, ob KI-Stimme → dann KI-Kennzeichnung „Ja“.

## 6. Kommentare
- sun_gone_long: Antwort auf @quetamchuyen („which part was hardest…“) → `antwort_kommentar_sonne.txt`. Alice-Kommentar liken/anpinnen.

## 7. Technik
- Remotion 1080×1920, 30 fps. Render: `--concurrency=1 --gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
- Projekt: `remotion-composer/projects/brain/` – `Brain.tsx = cat head.part brain.part ep.part`. Kopie der Quellen in `stickstories_memory/brain_src/`.
- Compositions: Brain/Shower/Exam (ohne Outro), BrainF/ShowerF/ExamF (mit Outro, +78 Frames), *Cover, ClothesPreview.
- Rig2-Kleidung über `Look`: shirt, check, collar ("shirt"|"tee"), pocket, tie, pants, denim, belt, skirt, shoes, sole.
- Sound: synthetisch mit numpy/scipy (`scripts/sfxlib.py`), Outro-Sound wird an `sfx*_full.wav` angehängt; Mux mit loudnorm I=-16, AAC 192k.
- Fertige Videos: `projects/whatif-ink-brand/youtube_own_music/` (liegt NICHT in Git – nur im Container!).
- QA: `node qa_stills3d.mjs …` + `sheet.py` für Kontaktbögen; vor Render `rm -rf node_modules/.cache /tmp/remotion-webpack-bundle-*`.

## 8. Offen
- #21 Organic-House-Musikvideo (> 5 min, surreale Traumwelt) – nicht erneut angefragt.

## 9. Erkenntnisse aus Analytics (09.12.2026)
- Lange Videos laufen aktuell NICHT: sun_gone_long 20 Aufrufe, Ø 0:39 (12 %); things_nobody_tells_you 30 Aufrufe, Ø 0:42 (14 %).
- Problem = Einstieg: ~75 % springen in den ersten 30–40 s ab, danach flache Kurve.
- Konsequenz: Fokus auf Shorts (Gehirn-Serie, 59-s-Schnitte). Lange Videos nur noch als Test mit hartem Hook in den ersten 5 s (stärkster Moment zuerst, keine Ankündigung). Ziel > 35 % Ø-Wiedergabedauer.
- Past Lives v4 (neue Klamotten + Outro, ~8 h) vorerst zurückgestellt – Entscheidung des Nutzers offen.
- Gehirn-Folgen 1–3 final neu gerendert (09.12.): neue Klamotten + Follow-Outro, TikTok-Fassung 97,1 s.

## 10. Serie 2 „pov: your motivation“ (gestartet 09.12.2026)
- Figur: kleine Flamme mit rotem Schweißband (`Moti` in moti.part). Größe/Funken = Motivations-Level (lvl).
- Folge 1: motivation_at_11pm.mp4 (32,6 s mit Outro „part 2? follow 🔥“). 23:02 „BRO. tomorrow we change our life.“ → Plan-Zettel → Wecker 5:00 → „UNSTOPPABLE“ → 5:00 nur Zettel „brb 🔥“ → 3× snooze → 23:02 wieder → „it only works at 11pm.“
- Texte: motivation_at_11pm_komplett.txt. Compositions: Moti, MotiF (mit Outro), MotiCover. Brain.tsx = head+brain+ep+moti.
- Ideen Folge 2–4: january 1st, 1 hour before the deadline, at the gym.
- Lehre: Arme beim Jubeln nie vor dem Gesicht – hinteren Arm hinter dem Kopf hochnehmen.

## 11. Sidewalk Dance (Einzelvideo, Loop) – sidewalk_dance.mp4 (22,2 s, 6,6 MB)
- Idee: "pov: you try to walk past a stranger" → links/rechts ausweichen → Tango (Rose) → Disco → "6 hours later" → Taube läuft durch ("coo.") → beide ducken sich wie die Taube → BONK → "every. single. time." → Loop zurück zum Anfang.
- Fast ohne Text, international verständlich. Code: brain_src/walk.part (in Brain.tsx angehängt), Kamera-Zoom WZ=1.75, SFX: scripts/wk_sfx.py (Tango/Disco synthetisiert).
- Weitere Ideen in Reserve: "leaving a family party" (goodbye-Zähler), "phone at 1%" (Akku-Figur, Serie).

## 12. Neuer Kanal: "the glubs" (Frutiger Aero, 3D-Gelee-Figuren)
- Figuren: Aqua (Hauptfigur), Lime (mit Sprössling), Pink. Glas-Gelee-Körper (Transmission), klarer Glaskopf mit Augen, KEIN Fisch (User-Wunsch).
- Welt: Himmel-Gradient, 26k Grashalme, Meer, fluffige Wolken, Seifenblasen. Code: glubs_src/ (Aero.tsx = Figuren/Welt, Poke.tsx = Video 1).
- Konzept: wortlose, satisfying Gelee-Clips (10–20 s, Loop) zum Wachsen, später 1-min-Folgen "a day in glub world".
- Video 1: "don't touch the glub" (3x boop -> nope., Finger fliegt weg, Loop), 13 s, Texte: dont_touch_the_glub_texte.txt.
- Abgelehnt: Mind-Tricks/Zaubereien ("Leute wollen nicht selber denken").

## Brain ep. 5 "job interview" (Part 1/2) – 2026-12-10
- job.part (Office, ChairJ, DeskJ, Clipboard, SeriesTop-Badge, JobScene, JobP1/JobP2 + Full/Cover); Brain.tsx = cat head brain ep moti walk job
- Brain hat jetzt Prop `gl` (Brille, für ihr Hirn); FollowOutro/withOutro haben `sz` (Schriftgrößen)
- SFX: scratchpad job_sfx.py -> assets/sfx_job1_full.wav, sfx_job2_full.wav (inkl. Outro)
- Ausgabe: brain_job_interview_part1/2.mp4 (+cover, _texte.txt)
- Lehre: Arme beim Gestikulieren mit elb [-0.2,1] und Hand auf Brusthöhe, sonst Arm über Gesicht

## NEUE HAUPTSERIE: "he digs 1 meter every day" (digger) – ab 2026-12-10
- Grund: Hirn-Videos bringen Likes, aber keine Follower. Gold-Video "1 meter from gold" = größter Hit (16k).
- Konzept: Strichmann mit rotem Schal + Helm (= Profilbild) gräbt täglich 1 m. Zähler "day X · Y m deep".
  Jede Folge: Mini-Ereignis + Rätsel-Faden + Zuschauer-Wahl (⛏️/🛑 kommentieren) -> nächste Folge startet mit "you chose: …".
- Rätsel-Faden: day 1 Zettel "stop digging. it's not gold down there." -> "who wrote this?"
- Code: remotion-composer/projects/digger/Dig.tsx (Kopie von onepct/One.tsx + Mine pile/ladder-Props), DigDay1, DIG1_T=640.
  public: /home/user/OpenMontage/projects/digger/public, SFX: digger_src/dig1_sfx.py -> projects/digger/assets/sfx_day1.wav
- Nur SFX, Musik legt der Nutzer in TikTok drunter.

## 13. AKTUELLE HAUPTSERIE: "trapped in your phone" (ab 14.12.2026)
- Warum: Hirn-Videos = Likes/Views aber 0 Follower (19 Profilbesucher, keiner folgt). Digger day 1 wurde verworfen („viel besser“ gefordert).
  Lösung: Folgen ist TEIL DER STORY → Tür im Handy öffnet erst bei 100 Followern, Zähler an der Tür = echte Followerzahl.
- Figur: Strichmann mit rotem Schal (= Profilbild), dunkle Haare (`HAIR_P`), kein Helm. Er steckt in DEINEM Handy (Glas = Bildschirm, Klopfen von innen).
- Welt: dunkler Raum mit gedimmter App-Icon-Wand (zeigt sofort „im Handy“), Tür + grünes „exit“-Schild + gelbes Schloss „n/100 followers“.
- Jede Folge = ein neuer Fluchtversuch („escape attempt #n: …“ → ❌ failed), Ende: Zähler +1, Tür öffnet sich ein Stück.
- Ende/Versprechen (vom Nutzer gewünscht): Handy-Benachrichtigung „escape attempt #2 🔓 – tomorrow he climbs out through your notifications.“ + „follow if you want to see attempt #2.“ + „how should he escape? 👇“
  → Folge 2 MUSS am nächsten Tag kommen, Idee steht schon fest (durch die Benachrichtigungen klettern). Vorher aktuelle Followerzahl erfragen.
- Angepinnter Kommentar: „he needs 91 more followers to get out. how should he try next? best idea becomes escape attempt #3 👇“
- Folge 1 v1 gerendert (trapped_in_your_phone_ep1.mp4, 30 s) → vom Nutzer abgelehnt: „Animation muss besser sein“. v2 = komplett neue Bewegungen (siehe 14).
- Code: remotion-composer/projects/phone/ (Phone.tsx, Root.tsx; Kopie in stickstories_memory/phone_src/). Compositions Phone1 (PH1_T=924), Phone1Cover.
  public: /home/user/OpenMontage/projects/phone/public (Fredoka-woff2 + patrickhand.ttf), SFX: scripts/phone_sfx.py → scratchpad phone_sfx.wav.

## 14. LEHREN ANIMATION (aus Folge-1-Kritik, unbedingt anwenden)
Was schlecht war (v1): Figur „rannte“ nicht, sondern glitt steif durch die Luft; rutschte nach dem Aufprall stehend runter; lange eingefrorene Posen (Zeigen/Jubeln); Schal tot; leerer Raum.
Was jetzt Standard ist (v2, Phone.tsx):
- **Echter Laufzyklus** `runP(phase)`: Standbein bewegt sich lokal genau mit Körpertempo rückwärts → Füße stehen still am Boden; Phase = zurückgelegte Strecke / (4·Schrittlänge). Oberkörper 0.34 nach vorn, Hüfte wippt.
- **Sprint-Arme** (Nutzer-Kritik „Arme beim Rennen komisch“): NIE Hand zur Brust ziehen (T-Rex). Ellbogen ~90° gebeugt, ganzer Arm schwingt aus der Schulter ±1 rad gegengleich zum Bein; Ellbogen-Richtung pro Arm setzen (`elb` vorne, `elbB` hinten).
- **Erst erklären, dann Action** (Nutzer: „der Viewer soll wissen, was passiert, bevor die Action kommt“): Vor jedem Fluchtversuch ~4 s Plan-Szene – Figur zeigt aufs Ziel (Ziel leuchtet), gestrichelter Weg-Pfeil + 💥, 2–3 kurze Sprechblasen („this glass is all that's between me and you.“ → „if i hit it fast enough…“ → „…i'm OUT.“), Titel „escape attempt #n“ erscheint schon zu Beginn der Erklärung. Umsetzung: Zeit-Remap `remapP` (P0/PD) + `planSt`, SFX-Events ≥ P0 automatisch um PD verschoben.
- **Antizipation** vor jeder großen Aktion: Anlauf nehmen, Fuß scharren wie ein Stier, in die Hocke vor dem Sprung.
- **Hit-Stop + Squash**: 4 Frames Freeze beim Aufprall, Figur am Glas gestaucht, weißer Blitz, Riss im Display, Screen-Shake, „BONK“.
- **Slapstick-Fall** `fallP(θ)`: steif wie ein Brett nach hinten umkippen (Drehpunkt = Füße, θ beschleunigt u²), Aufschlag mit kleinem Abprall + Staubwolke, Sternchen kreisen über dem Kopf, dann aufsetzen (`SITP`) und Kopf reiben, dann aufstehen mit Vorlehnen.
- **Squash & Stretch** um die Füße (`sq`): Absprung strecken, Landung stauchen.
- **Schal mit Wind** (`wind`-Prop am Rig, aus Geschwindigkeit berechnet), Speedlines + Staub beim Sprint.
- **Nie stillstehen**: Atmen (Hüfte ±2.5), ungeduldiges Wippen auf Zehen, Finger-Stupsen beim Zeigen, 3 Ganzkörper-Zieher am Schloss (Hände bleiben am Schloss fixiert).
- **Jubel** = Hocke → großer Sprung mit angezogenen Beinen → Landung → zweiter kleiner Hüpfer → entspannen.
- Knie-Richtung pro Pose steuerbar (`kn`), für Sitzen/Liegen `kn: [0.3,-1]` (sonst knickt das Knie in den Boden).
- Arme nie übers Gesicht: Gesicht schaut lokal +x → Arme beim Fallen/Jubeln entweder unter Brusthöhe nach vorn ODER mit Ellbogen nach außen (`elb [1,0.1]`), Kopfreiben mit dem HINTEREN Arm (wird hinterm Kopf gezeichnet).
- Zähler/Schilder dürfen nicht von Beinen/Händen verdeckt werden (Schloss höher gesetzt, Figur weiter weg).
- **Arme müssen IMMER natürlich aussehen** (Nutzer: „bitte immer darauf achten, dass nichts komisch aussieht“):
  - Ruhepose: Arme hängen fast gestreckt neben dem Körper (Hand ≈ Schulter + 158 nach unten, `[16,-186]`/`[-2,-186]`), NICHT angewinkelt an der Hüfte („Hände in die Hüfte“-Look).
  - Gehen: Pendel-Arme aus der Schulter (gestreckt, ±0.42 rad), nicht angewinkelt.
  - Umkippen wie ein Brett: Arme gestreckt am Körper anlegen, beim Liegen flach neben dem Körper.
  - Aufprall: Arme fliegen nach hinten (Superman-Bauchklatscher), nie zur Brust.
  - Übergänge (z. B. Hände oben → unten) seitlich AUSSEN am Körper vorbei führen (Bogen-Offset), nie quer über Brust/Gesicht interpolieren.
  - Faustregel: Hand in Brusthöhe dicht am Körper = T-Rex = verboten.
- QA-Ablauf: Kontaktbögen von ALLEN schnellen Bewegungen in 3–6-Frame-Abständen (`qa_stills.mjs` + `sheet.py`), nicht nur Standbilder pro Szene. Fertiges Video zusätzlich mit `ffmpeg fps=10,tile=8x4` prüfen. GANZES Video alle 4–8 Frames durchsehen (sheet8.py, 8 Spalten), nicht nur die geänderte Szene.
- **LESEZEIT (User-Kritik: "Nachrichten gehen zu schnell weg"):** jede Sprechblase/Text mind. 1,2 s + 0,25 s pro Wort sichtbar (Faustregel: 2–3,5 s), lieber zu lang als zu kurz. Umsetzung ohne Animation neu zu timen: HOLDS-System in Phone.tsx (Story-Zeit wird an Stellen angehalten, Figur atmet/blinzelt/redet weiter auf raw-Zeit; SFX über rawOf() mappen). Texte, die über einen Hold hinweg ein-/ausfaden, auf raw-Zeit timen, sonst frieren sie halb sichtbar ein.

## 15. Einzelvideo "motivated vs disciplined vs obsessed" (15.12.2026, Vorschau)
- 3 Bahnen übereinander (orange/blau/rot, Stirnband-Farbe = Typ), gleiche Situationen: 5:00 am / it's raining / day 30 / 1 year later, Outro "motivation starts it. discipline finishes it. obsession never stops." + "which one are you? 👇 / follow if you're becoming #3." 37 s.
- Running gag: disciplined sagt immer nur "ok." -> am Ende "…nice." mit Medaille; obsessed läuft durchs Ziel weiter ("lap 2.").
- Code: phone_src/Mdo.tsx (nutzt exportierten Rig aus Phone.tsx, neue Rig-Prop `band`), SFX scripts/mdo_sfx.py. Texte: motivated_disciplined_obsessed_texte.txt.
- Lehre: Bei kleiner Figur (s=0.62) reichen die Arme nur ~100 px -> Requisiten (Wecker) in Reichweite legen; im Liegen seitlich NACH UNTEN greifen, nicht über den Kopf (Gesicht zeigt nach oben). Liegehöhe so wählen, dass der Kopf AUF dem Kissen liegt.
- User-Interesse: "9 Claude Animation styles" (3D Low-Poly, Battle 3D, Flat Glow, HD-2D Pixel, 3D Map, Glossy Space) – Testclip angeboten.

## 16. 3D-Testclips (15.12.2026) – test_battle_3d.mp4, test_3d_map.mp4 (je 10 s)
- Battle3D (phone_src/Battle.tsx): Low-Poly Three.js, Stirling Bridge 1297. InstancedMesh-Armeen (Schiltron-Ringe mit Piken nach außen, rote Kolonne zu zweit über die Brücke), Terrain mit Vertex-Farben + flatShading, Fluss, Brücke, Turm, Bäume, Fahnen (CanvasTexture). Kamera fährt von oben heran. Render ~6 min.
- Map3D (phone_src/Map3D.tsx): Pergament-CanvasTexture (2048) auf verschobener Ebene (Gebirge mit Höhenlinien), Labels in IM Fell English SC / Cormorant Garamond (fonts/), rote Tube-Route wächst pro Frame, Pin mit Puls-Ring, Meilenzähler. Kamera entlang der Routenrichtung drehen, damit die Route im Hochformat senkrecht liegt.
- Lehren: Meer NICHT hart absenken (Sägezahn-Rand); Texte über hellem 3D-Bild brauchen dunklen Verlauf; Canvas-Texturen erst nach Font-Load zeichnen (ThreeCanvas erst rendern wenn ready).

## 17. History-Kanal Pilot: "Battle #1 – Thermopylae" (15.12.2026, Vorschau v3 – wartet auf "Ja" für Final-Render)
- Code: phone_src/Thermo.tsx (Composition Thermo, THERMO_T=1785, ThermoCover). Echte Höhendaten (AWS Terrarium), Karte + Pass in 3D, Armeen instanziert mit Armen.
- Stimme: Gemini `gemini-3.8-flash-tts`, Voice **Alnilam**, Prompt-Format `# AUDIO PROFILE … # TRANSCRIPT` (scripts/thermo/style4.txt = "erzählt einem Freund nachts, nah am Mikro" – vom Nutzer gewählt, Version A).
  Lange Pausen per Whisper-Wortzeiten kürzen (fit.py), dann jeden Satz exakt auf alten Szenenstart legen → Bild muss nicht neu getimt werden.
- Nutzer-Feedback: Stimme muss sehr emotional UND persönlich sein (nicht Ansager). Ende KEIN "follow for battle #2" – nur Share-Zeile.
- Hook: Mythos-Bruch "everyone says 300 spartans. there were 7,000 greeks… and it still wasn't enough." Erstes Bild: Phalanx vorne, Perser dahinter (nicht zu nah, sonst klobige Schilde).
- Lehre: Instanzierte Pfeile nahe der Kamera = schwarze Balken → Kamera-Abstand-Culling (<20 m) und dünn/braun.
- KI-Kennzeichnung bei diesem Video: JA (KI-Stimme).
- Audio: projects/phone/assets/thermo_vo_final.wav + thermo_mix3.wav (nur Container).

## 18. "trapped in your phone" ep2 – Notifications (FINAL 17.12.2026: TT 8, YT 61 Follower)
- Code: phone_src/Phone2.tsx (PH2_T=1300, PhoneEp2TT n=8 Follower / PhoneEp2YT n=61), nutzt Exporte aus Phone.tsx. SFX: scripts/phone2/phone2_sfx.py (tt|yt).
- Lehren: Arm-Übergänge mit arc() seitlich AUSSEN herumführen; in der Hocke folgen die Hände der Hüfte (sonst T-Rex); Texte so kürzen, dass Lesezeit-Regel passt; Figur darf Schloss/Requisit nicht verdecken.

## 19. Neue Serie "In this town…" (Roblox-artiger Blockwelt-Trend, eigener Stil) – 15.12.2026
- Trend-Analyse: Weltregel im 1. Satz, 2–3 witzige Beispiele, Ich-Erzähler-Kind mit persönlichem Mysterium, Twist + Part 2. Wort-für-Wort-Untertitel groß in der Mitte, Schnitt alle 1–2 s, >1 min (Trend-Videos 2:14+).
- Trend-Stimmen sind hochgepitcht (165–300 Hz vs. Alnilam 78 Hz). Gewählt: Gemini **Puck**, Style "charismatic teenage storyteller" (scripts/town/style.txt), Kette: rubberband pitch +2 Halbtöne, tempo 1.06, formant=preserved, EQ +3 dB @3,2 kHz, −2 dB @250 Hz, acompressor. In Absätzen (c1–c5) generieren, Whisper-Diff gegen Text, Takes mit ähnlicher Median-Tonhöhe kombinieren. Gemini wiederholt manchmal den Text → "Read the transcript exactly once" in den Prompt + auf ersten Durchlauf schneiden. Rate-Limit 10 Requests/Minute pro Modell.
- Code: phone_src/Town.tsx (Stiltest 15 s + gemeinsame Helfer: Block-Rig makeRig/pose mit Gesichts-Canvas, Akku-Sprites batTex, Grau-Ausbreitungs-Shader grayify/GU, Welt buildWorld), phone_src/TownEp1.tsx (Folge 1 "life battery", 102 s, Shotliste SH, stage()), TownEp1Words.ts (Whisper-Wortzeiten in Frames). SFX: scripts/town/*.py.
- Lehren Hochformat-3D: horizontales Sichtfeld ist nur ~24° (fov 40) → zwei Figuren nebeneinander brauchen ≥5–6 m Kameraabstand; Kamera nie zwischen sitzende Figuren stellen (steckt sonst in Köpfen); immer JEDE Einstellung als Standbild prüfen. Akku-Sprites über Köpfen kollidieren mit Untertiteln → Untertitel bei y≈1150, bei Gesichts-Close-ups oben (430) bzw. zwischen Akku und Gesicht.
- KI-Kennzeichnung: JA (KI-Stimme). Keine Roblox-Logos/Assets, kein #roblox.

## 20. Einzelvideo "don't scroll." (17.12.2026, FINAL)
- 40 s, Loop-Ende (letztes Bild = Hook-Pose). Strichmännchen auf Kante, Daumen wischt, Jonglieren/BONK, Keks, Ein-Hand-Hängen, "…you stayed.", Herz, "oh no—".
- Code: remotion-composer/projects/phone/DontScroll.tsx (Comp DontScroll, DontScrollCover = still 820). Kopie in phone_src/.
- SFX: scripts/phone/ds_sfx.py (braucht sfxlib.py + Helfer aus phone3_sfx). Nur SFX, Musik legt der User drunter. KI = Nein.
- Output: youtube_own_music/dont_scroll_FINAL.mp4, dont_scroll_cover.jpg, dont_scroll_texte.txt
- Phone Ep3 "1% battery" (Phone3.tsx) ist gebaut + Vorschau, aber geparkt (User wollte erst etwas ohne Follower-Gaining).
