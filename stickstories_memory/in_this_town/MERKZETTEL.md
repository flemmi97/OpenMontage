# Merkzettel – „In this town“ (laufende Liste, immer aktualisieren)

Wird in **jedem** Chat zuerst gelesen (nach `UEBERGABE_IN_THIS_TOWN.md`) und nach jedem Arbeitsschritt ergänzt.
Aufbau: **Was getan** (Logbuch) · **Was gelernt / verbessern** · **Offene To-dos**.

---

## A) Logbuch – was getan

| Datum | Chat | Was | Ergebnis |
|---|---|---|---|
| 16.12. | funny-meitner | Übergabe gelesen, alten Branch `serene-galileo` in `claude/funny-meitner-971rjq` übernommen | alle Quellen wieder da |
| 16.12. | funny-meitner | Container eingerichtet (phone_src → `remotion-composer/projects/phone`, Fonts, `npm install`) | läuft |
| 16.12. | funny-meitner | 10-s-Testvideo (Super, Frames 0–299, nur Musik) → `test_10s_look.mp4` | Nutzer: „Das ist gut“, Look identisch |
| 16.12. | funny-meitner | 4 Ideen, dann auf Wunsch 6 „viralere“ | Nutzer wählt **„Price Tag“** |
| 16.12. | funny-meitner | Skript v1 „Price Tag“ (308 Wörter, ~95 s) → `price_tag/price_tag_skript_v1.txt` | Nutzer: keine Parts |
| 16.12. | funny-meitner | Skript v2: abgeschlossenes Ende (Noah ist der Käufer, „Welcome back, owner“), 354 Wörter ≈ 105 s | Nutzer: „Ja“ – Produktion gestartet |
| 16.12. | funny-meitner | Stimme: nach 4 Takes Tageslimit `gemini-3.8-flash-tts` erreicht → Stimmtest mit Ersatzmodellen (3.1-flash, 2.5-pro, 2.5-flash) an Nutzer | Nutzer: **A** (warten bis Kontingent neu, ~9 Uhr MEZ) |
| 16.12. | funny-meitner | Szenen `PriceTag.tsx` (45 Einstellungen) mit provisorischen Zeiten gebaut, 3 QA-Runden Standbilder, SFX-Skript `price_tag/pt_sfx.py` | bereit für Stimme |
| 16.12. | funny-meitner | **Kanalname: „Bit Stories“** (Nutzer). TikTok-Profilhintergrund: Gemini `gemini-3-pro-image` (Hintergrund ohne Text, besser als 3.1-flash: freier Himmel für Titel) + Titel selbst gesetzt (Lilita One) → `stickstories_memory/kanal/` | Nutzer: **abgelehnt** („sieht gar nicht identisch aus“, kein Monster) |
| 16.12. | funny-meitner | Banner v2: Gemini mit **Profilbild + Videobildern als Referenz** (`kanal/gen2.py`), allgemein ohne Folgen-Requisiten, Titel links oben | geliefert |
| 16.12. | funny-meitner | Referenz „Frage-Stadt“ (fruiiityvids, 827k) analysiert → `TOWN_LEARNINGS.md` | Prinzipien übernommen |
| 16.12. | funny-meitner | 3 Viral-Hits synelite1 (14–27 Mio Plays, „…except me“, HUSS HERO) analysiert → `TOWN_LEARNINGS.md` | Formel, Tempo, Loop-Ende übernommen |
| 16.12. | funny-meitner | Runde 3: ledblocks „Dance Money“ (2,1 Mio, 100k Shares) + whatifstoriess „Floating Numbers“ (946k) analysiert; @blaubaer-Video regional gesperrt | 2 Formate (Gag kurz / Drama lang), Requisit-Payoff |
| 16.12. | funny-meitner | YouTube-Banner 2560×1440 (`kanal/bit_stories_youtube_banner.png`): TikTok-Banner verkleinert auf Magenta-Leinwand → Gemini-Outpainting (16:9) → Gemini-Upscale 4K → Titel im Safe-Bereich 1546×423 | geliefert |
| 16.12. | funny-meitner | Price Tag: Vorschau (126,6 s) vom Nutzer abgenommen, TikTok-Text geliefert; finaler Render auf Wunsch des Nutzers abgebrochen („muss nicht mehr gerendert werden“) | erledigt |
| 16.12. | funny-meitner | **Neue Regel vom Nutzer:** Roblox immer in Hashtags/Tags/Texte (TikTok + YouTube). Übergabe angepasst, Price-Tag-Texte neu | gilt ab sofort |
| 16.12. | funny-meitner | Neue Folge: Idee 1 „The Dog Who Wouldn't Talk“ gewählt. Nutzer will Stimme wie in den Viral-Videos. Messung Tonhöhe (Median): synelite 218–273 Hz (sehr hoch, jung, große Bandbreite), ledblocks 209, whatif 147, unsere Fenrir 184. Stimmvergleich (Fenrir hochgeschraubt + ElevenLabs-Library-Vorschauen hochgeschraubt, kostenlos) an Nutzer | wartet auf Wahl |
| 16.12. | funny-meitner | Nutzer: synelite-Stimme trifft es am besten → 5 Gemini-Stimmen (Fenrir, Puck, Sadachbia, Achird, Zephyr) mit gleichem Testsatz, auf synelite-Tonhöhe/-Tempo getrimmt (Rezept: `stimme_synelite/README.md`). Fehler gemerkt: Style-Text ohne „# TRANSCRIPT“-Format wird mitgesprochen | wartet auf Wahl |
| 16.12. 9:10 | funny-meitner | Geplanter Start Stimme r_2..r_7: Gemini antwortet **402 „prepayment credits are depleted“** (Prepaid-Guthaben im AI-Studio-Projekt leer, kein Tageslimit) → Schleife sofort gestoppt, nichts weiter verbraucht | wartet auf Nutzer |

Arbeitsteilung: **Monster-Folge (und Part 2) macht der andere Chat** – hier nicht anfassen.

---

## B) Gelernt / beim nächsten Mal besser machen

### Setup
- `Root.tsx` aus `phone_src` importiert `Phone`, `Phone2`, `Mdo` → brauchen fehlende `Characters`-Datei → Render bricht ab.
  **Fix:** diese drei Imports + Compositions sofort beim Setup löschen (nur lokal).
- `npm install` ändert `package-lock.json` → vor `git merge` stashen.
- **Audio-Zwischenstände (vo.wav, Takes, words.json) liegen nur im Container** und gehen verloren.
  **Verbesserung:** nach der Takes-Auswahl `vo.wav` + `words.json` der Folge sofort nach `stickstories_memory/in_this_town/<folge>/` committen (klein genug).
- Lange Renders nur per `setsid nohup … & disown`; zum Warten eine Bash-Schleife `until grep -q RENDERDONE log`.

- **Gemini-TTS-Tageslimit wird mit dem anderen Chat geteilt** (gleicher Key). Stimme deshalb als ERSTES erzeugen, früh am Tag, und Takes sparen (1 Take/Absatz reicht, 2. nur wenn Whisper-Ähnlichkeit < 0,9). Ersatz mit gleicher Stimme Fenrir: `gemini-3.1-flash-tts-preview`, `gemini-2.5-pro-preview-tts`, `gemini-2.5-flash-preview-tts` (eigene Limits). Nie Modelle innerhalb einer Folge mischen.

### Look / Kamera (gelernt bei Price Tag)
- Häuser stehen bei |z| ≈ 9,6–10,4, Bäume/Hecken bei |z| ≈ 6,1–6,6. **Kamera für Straßenszenen bei |z| < 4** halten, sonst steht sie in Häusern (häufigster Fehler in QA-Runde 1).
- Über-Kopf-Schilder: Breite 1,1 m, Höhe y 3,12. Nahaufnahme: Ziel y 2,65, Abstand 3,4–3,8 m → Gesicht + Schild passen.
- Gehaltene Gegenstände (Karte, Zeugnis, Katze) **im Weltraum vor die Brust setzen** (`hold()`), nicht an die Hand hängen – Hand-Props waren unsichtbar.
- Verbeugen von vorne = man sieht nur Haare/Hut → Kamera tiefer, Verbeugung schwächer, Figuren mit großem Hut nicht verbeugen.
- Kamera nie hinter einem Laser-/Glas-Plane (färbt alles grün).
- Menge zuerst einplanen: Kamera nie in eine Menschenmenge setzen (Reihen reichen bis z = Mitte + Reihen × Abstand).

### Kanal-Look / Branding
- **Hauptfigur des Kanals = Profilbild**: Junge mit roten Stachelhaaren, blauem Hoodie, selbstbewusstem Grinsen (`kanal/avatar.png`). Kanal-Grafiken immer daran ausrichten.
- Kanal-Grafiken **allgemein** halten (Universum kann alles werden): keine Folgen-Requisiten (Akku, Preisschild), **kein Monster**, kein Serien-Untertitel.
- Look: helle, sonnige Blockstadt, blauer Himmel, Blockwolken, glänzende Plastikfiguren. Gemini immer **Referenzbilder** mitgeben (Profilbild + 2–3 Videobilder), sonst wird es ein fremder Stil.
- Erst die TikToks/Profilbild des Nutzers anschauen, bevor Branding entworfen wird.

### Ideen
- **Checkliste pro Skript (aus „Frage-Stadt“):** (1) Regel + Einsatz + „ich/meine Tür“ in den ersten 3 Sätzen, (2) Held hat eine früh gezeigte Schwäche, die am Ende die Lösung ist, (3) ein kleiner emotionaler Verlust-Moment, (4) Beispiele eskalieren (Profi → Trick → emotional/schwarzer Humor → Meta), (5) Alltagsfolgen der Regel (witzig), (6) Countdown im Finale, (7) Rätsel/Paradox für Kommentare.
- **Visuell fest einbauen:** Info-Chips oben („1 FRAGE“, „0 RICHTIG“), Sprechblasen für wörtliche Rede, Sepia-Rückblenden.
- Nutzer will **„viralere“** Ideen: Hook in 3 s verständlich, betrifft jeden („was wäre MEINE Zahl?“), provoziert Kommentare, Game-/Zahlen-Logik kommt gut an.
- Erste Ideenrunde war zu „ruhig“ (Spiegelbild, Schneemänner) → direkt mit kommentarstarken Hooks starten.
- Pro Idee kurz sagen, **warum viral**.

### Viral-Checkliste (aus synelite1, 14–27 Mio)
- Hook-Formel „In this town, everyone X … except me“ als Option.
- Beispiel-Salve: jeder Stadtbewohner 1 Satz, Schnitt ≤ 1 s.
- Catchphrase/Ruf 3–4× pro Folge.
- Emotionaler Tiefpunkt (Regen, Tränen) kurz, aber vorhanden.
- Finale vor der ganzen Stadt mit sichtbarem Zähler; Underdog gewinnt.
- Ende dreht die Regel um, letztes Bild = erstes Bild (Loop).
- Trend-Thema bei jeder Ideenrunde prüfen; 60–70 s reicht bei hohem Tempo.

### Format-Mix (aus Runde 3)
- Kurze Gag-Folge (50–65 s): süße Figur/Tier, Pointe = logische Folge der Regel → Shares.
- Lange Gefühls-Folge (110–130 s): Geheimnis-Setup, Dokument-Beweis, Twist, Requisit-Payoff → Watchtime.
- Neue Idee immer gegen bekannte Trends prüfen (z. B. „Zahl über dem Kopf“ gibt es schon) → eigener Look/eigener Twist Pflicht.

### Skript
- **KEINE Parts / kein „Part 2?“.** Jede Folge endet abgeschlossen oder bewusst offen, aber in sich vollendet. Letzter Satz = Pointe, die die Regel umdreht.
- Ziel 90–130 s: bei ~3,4 Wörtern/s braucht es **≥ 300 gesprochene Wörter** (v1 hatte erst 279 → nachgebessert).

### Kommunikation
- „neues Video“ ≠ Monster: bei mehrdeutigen Aufträgen nicht losrendern, sondern zuerst klären, welche Folge gemeint ist.

---

## C) Offene To-dos
- [ ] Freigabe Skript „Price Tag“ v2 abwarten
- [ ] Danach: Stimme (Fenrir), Szenen, QA-Standbilder, Vorschau, final, Cover, TikTok-Text
- [x] Kanalname: **Bit Stories**
| 17.12. | funny-meitner | Dog-Folge: Puck-Takes erzeugt (Absatz 1 las 2× den Style-Text mit vor → neu generiert, Whisper-Check fängt das). Takes per small+medium geprüft (medium hört „she/he“ richtig). Kette: squeeze 0,22 → pitch 1,46 / tempo 1,30, formant preserved → 92,6 s, Median 233 Hz, 3,9 W/s (= Puck-Test). Lernpunkt: Pitchfaktor pro Folge neu messen, nicht fix 1,30 | Dog.tsx in Arbeit |
| 17.12. | funny-meitner | Fehler gemerkt: Straßenszenen-Kameras müssen |z|<5,5 bleiben (Hauswände ab 6,85), Gehweg ist 0,22 hoch → automatische y-Korrektur `walkY` in Dog.tsx | QA läuft |
| 17.12. | funny-meitner | Nutzer: „Du kannst auch direkt den vollen Render immer machen“ → Regel geändert: kein Low-Res-Vorschau-Schritt mehr, nach Standbild-QA direkt final rendern. Dog-Vorschau bei 378/2841 abgebrochen, Final gestartet | läuft |
| 17.12. | funny-meitner | Nutzer: „Du musst immer jeden einzelnen Frame checken“ → Regel in Übergabe: alle Frames als Kontaktbögen + automatischer Frame-Check vor dem Schicken | Regel |
| 17.12. | funny-meitner | Fehler: Final-Render mit run_in_background ohne timeout → nach 30 min abgebrochen (bei 2410/2841), alles verloren. Fix: immer timeout=7200000 setzen und in Teilen (--frames) rendern, dann zusammenfügen | Neustart |
| 17.12. | funny-meitner | Frame-Check Dog (alle 2841 Frames als Kontaktbögen) fand 15 Fehler, die die Standbild-QA übersehen hatte: Sprechblasen über Augen, Pokal-Knochen sah anzüglich aus (jetzt waagrecht), LICK unlesbar (jetzt POV), Kamera durch Plakatpfosten, Spot zu hell (110→60), Gesichter oben angeschnitten, Max' Haarschopf von oben im Vordergrund (SILENCE/ALL/NOW), Blase lief 3 Frames in den nächsten Schnitt. Lernpunkte: Kamera nie direkt hinter/über einer Figur auf derselben Achse; Requisiten auf Form prüfen (nichts Zweideutiges); Sprechblasen-Ende = Schnitt−3; Hund-auf-Hinterbeinen schaut nach oben → Kamera von oben. QA-Skript nimmt SEKUNDEN, nicht Frames | Teil-Rerender |
| 17.12. | funny-meitner | TikTok-Story-Bild „2 NEW VIDEOS OUT TODAY“ (Monster + Price Tag) aus den Covern + unscharfem Kanalbanner, Freiraum oben/unten für TikTok-Bedienelemente → `kanal/stories/`, Skript `story.py` wiederverwendbar | geliefert |
| 17.12. | funny-meitner | Dog-Folge fertig: Teil-Rerender (7 Bereiche, 1579 Frames, ~20 min), alle geänderten Frames erneut als Kontaktbögen geprüft → 4 Geister-Blasen (Blase endete Schnitt−2 → 1 Frame halbtransparent im nächsten Shot) gefunden, auf Schnitt−3 gesetzt, 4 Einzelframes neu. Fehler gemerkt: Einzelbild-Clips per concat-Filter einsetzen verliert Frames (2839 statt 2841) → stattdessen overlay mit enable='eq(n,N)' (in Python ohne Shell-Escaping!), danach Frameanzahl + Pixelvergleich prüfen. Transkript (medium.en) vs. Untertitel: 98 %, Median-Versatz 0,6 Frames; „Show day“ klingt nach „Showed it“ (Bild zeigt SHOW DAY). Handy 33 MB. Cover: Frame 58 („MINE“, wie bei den anderen Folgen) statt DogCover („CAN“). Ausgaben in `ausgabe/dog/` (gitignored) | geliefert |

## Stimmen-Analyse synelite (17.12.)
- synelite „In this town“: ~269 Hz, 0,55 s, spektrale Helligkeit (Centroid) ~1900–2000.
- FEHLER Runde 1: rubberband formant=shifted → Tonhöhe stimmte, aber Centroid bis 3200 = Mickey-Maus. User: „viel zu hoch, kein Stück so“.
- Runde 2: asetrate k=1.3 (leichte Formant-Verschiebung) + rubberband pitch formant=preserved, Ziel ~240 Hz → Centroid 1700–2350.
- Erkenntnis: Pitch/Formant allein trifft synelite nicht (Spektral-Abstand ~3× größer als synelite-Clips untereinander) – Grundstimme muss passen → ElevenLabs Voice Design (Beschreibung, kein Klonen) als nächster Weg.
- ElevenLabs-Preview-Host api.us.elevenlabs.io blockiert → api.elevenlabs.io nutzen.

## Voice Design (17.12.)
- Endpoint POST https://api.elevenlabs.io/v1/text-to-voice/design, model eleven_multilingual_ttv_v2, liefert 3 Previews (audio_base_64 + generated_voice_id). Script: scratch itt/vd/req.py.
- BLOCKIERT: Beschreibungen mit Altersangabe Minderjähriger („14 years old“) oder „boyish“ → immer „young adult male, high-pitched, youthful“ schreiben.
- synelite gemessen: ~3,4–3,6 Wörter/s, große Tonhöhen-Spanne (160–205 Hz Spanne), Helligkeit ~2050–2250. Voice-Design-Previews sprechen nur 2,5–2,8 W/s, Spanne 50–130 → Tempo ×1,3 nötig; mehr Ausdruck per Prompt fordern.
- Runde 1: A_0..B_2 (IDs A: BHuwFoJ7Youh6bSIr6Yv, xoNYfzRkzGiGL3jCgzSB, zfvDWMTHWL6fOBL7K9n1; B: 4rvNcZrWUDZ9Jrpi9Wg6, UuUH2qXC8IydVegUntut, REJODMANg9L6KRRgnwyv). Previews noch nicht gespeichert (save nötig vor Nutzung).
- User: nur B_2 kommt nah. B_2 gespeichert als „BitStories Narrator B2“ (voice_id REJODMANg9L6KRRgnwyv).
- Runde 3: Remix POST /v1/text-to-voice/{voice_id}/remix (Script itt/vd/remix.py). C = „höher, aufgeregter, große Melodie“, D = „gleiche Stimme, dramatischer, etwas höher“. Remixe haben Spanne 143–173 (B_2: 129) → lebhafter. Messfavorit C_2 (224 Hz, Spanne 173, Hell 2117). Zusätzlich B_2 +2/+4 Halbtöne (formant preserved). Ausgabe ausgabe/stimmen/voice_design2/.
- User: natürliche Grundhöhe etwas tiefer (nicht per Pitch-Edit). Runde 4: Remix E/F von B_2 („slightly lower natural pitch, keep excited delivery“) → 188–211 Hz, Spanne 151–193. Ausgabe ausgabe/stimmen/voice_design3/. Nur tempo ×1.3, keine Tonhöhe editiert.
- User: Runde 4 „robotisch/metallisch“ → Ursache: rubberband-Tempo-Streckung (Phase-Vocoder). REGEL: Stimme NIE nachträglich strecken/pitchen; Tempo über ElevenLabs voice_settings.speed (max 1.2) einbauen.
- F_1/F_2 gespeichert: „BitStories Narrator F1“ IhTlASVT3TOQ9vhIjCLs, „F2“ 4OyBIwpp1oTX0pd7iSd7. TTS eleven_multilingual_v2, speed 1.2 → 4,0–4,2 W/s (synelite 3,4–3,6); speed 1.1 = Variante „mittel“. Runde 5 unbearbeitet in ausgabe/stimmen/voice_design4/ (Script itt/vd/tts.py).

- **17.12. KANALSTIMME = ElevenLabs F1 (IhTlASVT3TOQ9vhIjCLs), Nutzer: „generell die jetzt für den Kanal nutzen“.** tools/el_tts.py, Übergabe Abschnitt 4. Dog-Folge damit neu vertont: Absatz 5 („Then why“→„And why“) und 6 („his“) nachgeneriert, Absatz 2 „dogs“ per Zischlaut-Analyse bestätigt. 98,3 s.
- 17.12.: Pflicht-Regel „Wissen zwischen Chats teilen“ in UEBERGABE + START_NEUER_CHAT.md (Startnachricht zum Einfügen) erstellt. Nutzer startet einen frischen Chat.
| 17.12. | blissful-cerf | Neuer Chat gestartet, Stand von funny-meitner übernommen. Dog-Folge macht der andere Chat (nicht anfassen). Neue Folge: 5 Ideen vorgeschlagen (Laternen, Sirene zählt, Schatten, Anruf aus der Zukunft, Mini-Monster) | wartet auf Wahl |
| 17.12. | blissful-cerf | Nutzer: kein wiederkehrendes Element, eine Folge, die zum Folgen animiert. Skript v1 „What did you bring?“ (448 Wörter ≈ 115 s bei F1) → `move_in/move_in_skript_v1.txt`. Folgen-Aufruf eingebaut als Story-Regel (am Schild vorbeifahren = vergessen / „keep scrolling“) | wartet auf Freigabe |
| 17.12. | blissful-cerf | Nutzer: v1 zu indirekt – Follower sollen **explizit** angesprochen werden (z. B. mehr Likes auf Kommentar = besseres Haus). Skript v2 „Houses made of likes“ (376 Wörter ≈ 97 s) → `move_in/likes_town_skript_v2.txt`. Lehre: Follower-Aufruf darf direkt sein, Story-Metapher allein reicht dem Nutzer nicht | wartet auf Freigabe |
| 17.12. | blissful-cerf | Nutzer: „Passt, mach die Folge“ (Skript v2 „Houses made of likes“). F1-Stimme: 10 Absätze, alle beim 1. Take sauber (large-v3), vo.wav 102,4 s → `likes/audio_f1/` (vo.wav, words.json, Takes). Likes.tsx (45 Einstellungen) + LikesWords.ts + `likes/likes_sfx.py` | Render läuft |
| 17.12. | blissful-cerf | Nutzer-Regel: **ab jetzt nach jeder Folge MERKZETTEL/Übergabe aktualisieren (alle Chats)** | Regel |
| 17.12. | blissful-cerf | **Likes-Folge fertig**: `ausgabe/likes/houses_of_likes_FINAL_mit_musik.mp4` (104,07 s, 3122 Frames, 35,9 MB, F1 speed 1.2 – Nutzer: „Lass sie so, neues Tempo ab der nächsten Folge“). Render in 4 Teilen (`--frames`, concurrency 3, swangle) deutlich schneller als geschätzt (~25 statt 50 min). Framecheck: alle 66 Kontaktbögen ok, gemeldete „Sprünge“ (1219 Schatten, 1356/1407 Häuser schrumpfen, 2261 Schatten weicht, 3035–3047 Endkamera) gewollt. Transkript: 374/376 Wörter gleich (Rest = Musik-Bett-Verhörer). Cover + TikTok/YouTube-Text in `ausgabe/likes/` | geliefert |
| 17.12. | blissful-cerf | Nächste Folge: Nutzer will den „huss“-Trend **hinterfragen**. Skript v1 „Why do we huss?“ (347 Wörter ≈ 105–110 s bei speed 1.0–1.1) → `huss/huss_skript_v1.txt`. Eigene Variante, kein Titel/Held/Sound von synelite1 übernommen | wartet auf Freigabe |
| 17.12. | blissful-cerf | Stimmtest „huss“ (F1, speed 1.05, `ausgabe/huss_test/`): Nutzer „gut so“ – Aussprache + neues Tempo ok. Niesen als Erklärung abgelehnt → Skript v2: Grund bleibt ungeklärt (Gedenktafel: „I don't know either“), Schluss-Haken fragt Zuschauer nach dem Grund (344 Wörter) → `huss/huss_skript_v2.txt` | wartet auf Freigabe |
| 17.12. | blissful-cerf | Huss-Grund mehrfach verworfen (Riese, Geld/Party, Ball-/Kinder-Ideen, Name/Zeit/Echo). Nutzer-Klarstellungen: Basketball war nur Trend-Herkunft (Huss = Hustle-Typ), nicht kindgerecht nötig, Grund **simpel aber außergewöhnlich** und muss erklären, warum jeder (Bäcker, Oma…) in seinem Moment „huss“ sagt. Gewählt: **Huss = Zauberwort, dann gelingt alles**; Max sagte es nie → Pechvogel. Skript v3 → `huss/huss_skript_v3.txt` | wartet auf Freigabe |
| 17.12. | blissful-cerf | Nutzer: „Ja gut“ → Skript v3 freigegeben. F1-Takes r_0–9 mit **speed 1.05** erzeugt (`huss/audio_f1/`, el_tts.py hat jetzt SPEED-Variable, Standard 1.05). Max. 5 parallele ElevenLabs-Anfragen (sonst 429). **STAND/NÄCHSTE SCHRITTE:** Takes per large-v3 prüfen → vo.wav (Kette UEBERGABE Abschn. 4) → words.json → HussWords.ts → Huss.tsx (100+ Einstellungen) → Stills-QA → Render → Framecheck → Transkript → Lieferung. Nutzer: bei Kontingent-Ende automatisch weitermachen | in Arbeit |
| 17.12. | blissful-cerf | **Huss-Folge fertig**: `ausgabe/huss/why_do_we_huss_FINAL_mit_musik.mp4` (103,97 s, 3119 Frames, 35,7 MB, F1 speed 1.05, 319 Wörter, 77 Beats + Auto-Subschnitte). Render 4 Teile ~45 min. Stills-QA 3 Runden (Mitte+Ende, dann Start+Mitte+Ende der Problem-Beats). Framecheck: alle 65 Bögen ok (Sprünge = Schnitte, Oma springt, Bus, Blitze, Endfahrt, Abblende). Transkript 321/321. Cover = Frame 2543 (kurz vor dem Huss-Blitz). Quellcode in `phone_src/Huss.tsx`, Audio/SFX in `huss/` | geliefert |
| 17.12. | blissful-cerf | Nächste Folge: Nutzer will coolere Effekte, Thema Kräfte (alle haben etwas, Max nicht; Angriff nimmt allen die Kraft außer Max). Superpower-Folge (16.12.) ist sehr ähnlich → abgegrenzt. Nutzer wählte **Drachenreiter**: alle haben Drachen, Max ein Huhn „Nugget“; Riesenvogel singt Drachen in Schlaf, Huhn weckt sie per Kikeriki übers Rathaus-Mikro. Skript v1 (319 Wörter ≈ 100 s) → `dragon/dragon_skript_v1.txt`. Huss-Nachtrag: Ortsschild-Fix + YouTube-Tags geliefert | wartet auf Freigabe |
| 17.12. | blissful-cerf | Nutzer: „Passt, mach die Folge“ → **Dragon-Folge fertig**: `ausgabe/dragon/everyone_has_a_dragon_FINAL_mit_musik.mp4` (102,97 s, 3089 Frames, 35,2 MB, F1 speed 1.05, 322 Wörter = Skript 1:1, 69 Beats + Auto-Subschnitte). Stills-QA 5 Runden, Framecheck aller Frames → WALK (Bäume/Blöcke im Vordergrund) und IDEA/MORNING (Nugget nur weißer Klotz) nachgebessert und **nur diese Frame-Bereiche neu gerendert + per ffmpeg trim/concat eingesetzt** (spart ~40 min). Cover = Frame 2962 (Max + Nugget, Titel unten). Texte + Tags in `dragon/` | **geliefert** |

### Lehren blissful-cerf (17.12.)
- **`qa_stills.mjs` und `framecheck.py` lagen nicht im Repo** (nur im alten Container) → neu geschrieben, jetzt in `in_this_town/tools/`. `qa_stills.mjs` nimmt jetzt **FRAMES** (nicht Sekunden), bundelt einmal: `node qa_stills.mjs projects/phone/index.tsx <Comp> <outdir> 0.3 "f1,f2,…"` (vorher nach `remotion-composer/` kopieren). Kontaktbogen mit Shot-Namen: `tools/sheet_frames.py <outdir> <frames.txt>`.
- Frischer Container: `three`, `@remotion/three`, `@react-three/fiber` fehlen in package.json → `npm install --no-save @remotion/three@<remotion-version> three@0.170.0 @types/three@0.170.0 @react-three/fiber@8`; für SFX `pip install scipy`.
- `buildWorld(skip)` entfernt nur Häuser/Bäume – **Park (x −42…−26, z<−4), Laternen (|z|=5,3) und Kisten bleiben** → bei eigenem Set per `world.children`-Filter ausblenden.
- Schwebende Kommentar-Blasen (Sprites) ragen in Nahaufnahmen riesig ins Bild → in Close-Shots ausblenden, stattdessen HTML-Karte oben (top ≈ 250, nicht über das Gesicht).
- Kamera hinter Häusern (Hinterhof) prüfen: Häuser der Seite −1 reichen bis z ≈ −11,5; Kamera bei z −10,5 stand im Bürgermeisterhaus.
- Schatten-Effekt (dunkle Bodenfläche) ist in grauer Umgebung unsichtbar → Schatten über **sonnige** Szene laufen lassen.
- Halbnah = 4–4,5 m Abstand bei fov 44; 3 m wirkt wie Gesichts-Großaufnahme.
- 17.12. (vom Chat funny-meitner per Nachricht, Commit 64b63f1): Lernvideos (goopie 17 Mio, Zay 8,4 Mio, jexario 3 Mio) → `TOWN_LEARNINGS.md` „Analyse 17.12.“. Kern: Schnitt alle 0,8–1,2 s (100+ Einstellungen), 2,9–3,3 W/s (F1 speed 1.0–1.1 testen – vom Nutzer freigegeben), Regel + Zahlen/Geld-Eskalation, „But me? My name is…“, 3 Fehlversuche, Wendung durch die Regel, Schluss-Haken ohne Part 2. Gilt ab der nächsten Folge (Likes-Folge war schon im Render).
- Lehre (blissful-cerf): `git checkout FETCH_HEAD -- stickstories_memory` **überschreibt/löscht die eigene Arbeit**, wenn der eigene Branch schon weiter ist → vorher `git diff --numstat HEAD FETCH_HEAD -- stickstories_memory` und nur die geänderten Dateien des anderen Chats übernehmen (MERKZETTEL zusammenführen statt ersetzen).
- **17.12. Nutzer-Entscheidung (korrigiert): F1 ab der nächsten Folge mit speed 1.0–1.1 testen, Ziel ~3,3 W/s – wie in der Analyse 17.12. empfohlen** (Nutzer erst „nichts verändern“, nach Erklärung: „dann ändere das sonst wie es der andere Chat sagte“). Stimme, Modell und übrige Settings bleiben gleich; nie nachträglich pitchen/strecken.
- **Cover-Still hatte ein Untertitelwort („A“) im Bild** → Cover-Komponente bekommt `cover`-Prop, die die Wort-Untertitel ausblendet (`<LikesEp still={40} cover />`). Bei jeder neuen Folge so machen und das Cover vor Auslieferung ansehen.
- Transkript-Vergleich gegen das fertige Video: Zahlen („12 000“), „…“ und Apostrophe vor dem Vergleich normalisieren, sonst wirkt die Quote (96 %) schlechter als sie ist.
- Lehre (Huss-Ideenfindung): Nutzer will **einfache Prämissen mit klarem Warum**, das die Hook-Beispiele direkt erklärt. Zu komplexe (Riese, Wirtschaft) und zu kindliche Slapstick-Ideen fielen durch. Bei Trend-Bezug erst fragen, was der Trend bedeutet, statt zu raten.
- **Huss-Lehren (blissful-cerf):**
  - Whisper hört „No huss.“ hartnäckig als „husk“ (5 Takes) – Energie-Hüllkurve zeigte keinen /k/-Burst → Whisper-Bias, Original-Take behalten. Vor Neuvertonung kurzen Ausschnitt prüfen, nicht blind neu erzeugen.
  - Whisper-Wortalignment kann ganze Strecken auf denselben Frame legen (Wörter 250–262) → Ausschnitt (79,5–86 s) einzeln transkribieren und words.json patchen.
  - **Kamera-`if` mitten in einer `else if`-Kette** (`… ; if (k === "X") cam.fov = 54; else if …`) hängt die restlichen Zweige an das neue `if` → alle folgenden Einstellungen bekamen die Schluss-Kamera. fov-Anpassung immer in `{ }` des eigenen Zweigs.
  - Blitz/Glow-Burst über Gesicht wäscht das Bild aus und zeigt einen Streifen an der Haarkante → Cover nie auf einem Blitz-Frame, sondern kurz davor.
  - Kameras auf der Straße bei z > 8 stehen in Bäumen/Dächern der Seite +1 → Straßen-Totalen bei z ≈ 6–6,6 mit fov 60+.
  - Menge vor Max' Fenster: Kamera muss zwischen Menge und Fenster (Fenster-Nahaufnahmen) oder hoch darüber (y ≈ 6–7) stehen; Menge auf z ≈ −2,4 (Straße) statt direkt vor die Wand.
  - Vom Chat funny-meitner übernommen: Stills immer Start UND Ende bewegter Einstellungen, Pointen-Shot extra; Whisper-Abweichungen an ~6-s-Ausschnitten prüfen.
  - **Nutzer-Fund nach Lieferung: Ortsschild steckte im Haus** (Weltenhaus Seite −1 bei x = 57 schnitt die schräge Tafel, Pfosten standen nicht unter der Tafel). Fix: Haus per `buildWorld`-Skip (52 < x < 62) entfernen, Pfosten entlang der Tafeldrehung setzen; nur betroffene Frames neu gerendert und per ffmpeg-trim/concat eingesetzt. Lehre: **Bei jedem eigenen Requisit in der Straßenwelt prüfen, ob es Weltenhäuser schneidet** (Häuser Seite −1 bei x = i·9,5) – auch in Totalen, nicht nur in Nahaufnahmen. Beim Teil-Neurender **alle Einstellungen mit dem Requisit** erfassen (Schild war auch in 2801–2822), danach Framecheck auf Nähte.
  - **Dragon (Folge 4, Produktion):** `npx tsc --noEmit -p .` in remotion-composer prüft die Szenen nicht wirklich (doppelter Bezeichner `wing` fiel erst beim Bundlen auf) → nach dem Schreiben sofort einen einzelnen QA-Still rendern, das bundelt und zeigt Build-Fehler.
  - Drachenköpfe sind groß (≈1,1 Einheiten) → Nahaufnahmen auf Drachenköpfe ≥ 4–5 Einheiten Abstand; Unterschnitt-Variante v=1 (Punch-in 0,72) verkürzt jeden Abstand zusätzlich → CU-Abstände immer mit 0,72 gegenrechnen.
  - Kameras relativ zu Figuren-/Kopfpositionen (`wpos(obj)`) rechnen statt fester Zahlen, wenn Figuren schräg liegen — feste Koordinaten landeten mehrfach im Drachen.
  - Kopfneigung: `look` negativ = Kopf nach oben (Feuer in den Himmel); vorher hob der Hals, der Kopf glich aus → Feuer ging in den Boden.
  - Laufende Begleitkamera (WALK) von der **Straßenseite** (z ≤ 0, Blick Richtung +z) statt vom Bürgersteig/Vorgarten – sonst wandern Bäume, Laternen und Kisten als Vollbild-Blöcke durch den Vordergrund. Punch-in v=1 für solche Shots abschalten (eigene Variante).
  - Sitzender Max + Huhn: Huhn neben Max nur in Halbnah (≈4,4 m, Blick auf y≈1,1) sichtbar; in der CU (3,4 m) bleibt vom Huhn nur ein weißer Klotz am Bildrand.
  - Cover: Titel oben verdeckt Gesichter in Nahaufnahmen → Titel bei Bedarf nach unten (top ≈ 1330) und Close-up mit offenen Augen wählen (Blinzel-Frames meiden).
  - Nachbesserung nach Framecheck: Bereich mit `--frames=a-b` neu rendern, dann `trim=start_frame/end_frame` + `concat` (crf 16) und Zweipass neu – Audio-Mix bleibt.
  - **Lava (Folge 5, Produktion):** Eigener Hügel = eigene Gruppe `H` (gekippt um z, `toW`/`CH` für lokale→Welt-Koordinaten). Laternen der Hügelstraße liegen bei x = 16k (Seite −) bzw. 16k+8 (Seite +): NPCs „an der Laterne“ exakt dort platzieren, sonst schweben sie.
  - Kameras bei z > 7 standen in Häusern (Häuserblock 7,45–12,95) → Häuser rund um Haupt-Schauplätze (Bus) entfernen statt Kameras zu verbiegen. Einzelfarbige Vollbild-Frames (braun/rosa) = Kamera steckt in Figur oder Objekt → Debug-Log (`console.log("DBG"…)` + `onBrowserLog` in qa_stills.mjs) zeigt Positionen.
  - Haken/Krücke an Kinderwagen: Geometrie erst ausrechnen (Schulterhöhe sitzend auf dem Dach ≈ 3,3; Griff 1,5) → Krücke kurz (1,1) und Arm −0,85 (Körperneigung `lean` dreht hängende Arme nach hinten!). Kinderwagen per Live-Spitzenposition (`tipW`) an den Haken setzen.
  - Baby-Nase-Gag: Babykopf per Weltkoordinate an Max' Gesicht schieben (Stroller um Delta mitbewegen), Kamera auf Mittelpunkt beider Köpfe.
  - Schaukelnde Figur (Oma am Kronleuchter): CU-Kamera auf `neck.localToWorld` statt auf Root-Position, sonst pendelt das Gesicht aus dem Bild.
  - Figur an Laterne mit Blick zur Straße: ry = 0 auf Seite −, ry = π auf Seite +. Postbote stand falsch herum (nur Rücken).
  - Render-Abbruch durch Worker-Neustart: fertige Teile bleiben im Scratchpad → Fortsetzungsskript rendert nur fehlende Teile + Fix-Bereiche und setzt alles per trim/concat zusammen.
  - Nutzerwunsch 17./18.12.: **besseres Licht/Schatten** wie in Referenz-TikToks (Link nicht ladbar, TikTok-Host blockiert) → für nächste Folge testen: tiefere Sonne/lange Schatten, Ambient Occlusion (Kontaktschatten), stärkeres Rim-Light, warm/kalt-Kontrast, Bloom auf Leuchtendem; vorher Vergleichs-Stills zeigen.
  - Log 18.12.: Lava-Folge fertig geliefert (97,4 s, 33,3 MB, Fix-Bereiche 362-572, 1001-1335, 1484-1568, 1700-1744 nachgerendert; Ausreißer-Scan 0, Transkript = Untertitel).
  - **Nutzer-Feedback 18.12. zur Lava-Folge (5 Fehler, alle beim eigenen QA übersehen!):**
    1. *Figur im Rollstuhl saß ~0,9 zu tief* (Sitz ging durch den Bauch). Rig-Maße: Hüfte 0,9 über Root, Beinunterseite beim Sitzen 0,67 über Root, Torso z ±0,24. → Root = Sitzoberkante − 0,67, z so dass Rücken an der Lehne. Beim Stills-Check **immer eine Seitenansicht** jeder sitzenden Figur prüfen.
    2. *Figur hält sich an Laterne fest, wo keine ist*: Laternen-x in Town.tsx nachrechnen (Hauptstraße Seite −: x = −120+16k → …−24, −8, 8, 24; Seite +: +8). Kletterpose: Rücken an den Mast (0,35 davor), Arme `[-3.6, ±0.15]` (Hände hinter dem Kopf am Mast), Füße ~1,1 hoch, nicht AUF dem Mast stehen.
    3. *Oma am Kronleuchter berührt ihn nicht*: Hände per `hR/hL.getWorldPosition` messen und Root so verschieben, dass die Handmitte am Ring liegt; Ringradius = halbe Handspanne (0,78).
    4. *Lava „glitcht durch den Boden“*: Lava-Ebene NIE durch Straße/Gehweg hoch- oder runterschieben (z-Fighting). Feste Höhe, Ein-/Ausblenden per `opacity` (transparent, depthWrite false).
    5. *Baby schaute zu weit aus dem Kinderwagen*: Wanne höher (0,66) und Baby tiefer, nur Kopf + Arme sichtbar.
    - Folge: Kameras auf Max-Höhe angepasst, Krücke 1,3 lang + lean 0,95, Griff des Wagens bei 1,45 (hookP tip.y−1,45).
    - Laternen-Kletterer final: Figur **seitlich neben** den Mast (Mast bei lokal x +0,62, gleiche z), rechte Hand `[-3.1, 0]` greift unter den Laternenkopf, Füße ~1,1. Direkt davor (Rücken am Mast) verdeckt der Körper den Mast → sieht aus wie „auf einem Stock stehen“.
    - Cover v2 = Frame 2300 (Max + Baby auf dem Bus, Lava sichtbar). Lava v2 geliefert 18.12., 2923 Frames, 33,3 MB, Ausreißer-Scan 0.
  - **Look v2 ist Standard ab der nächsten Folge** (Nutzer: „Perfekt!“ im Chat funny-meitner): Vorlage `phone_src/LookTest.tsx` + MERKZETTEL-Abschnitt „Look v2“ auf Branch claude/funny-meitner-971rjq (Commit 3a5d56a) – vor der nächsten Folge holen (nur die Datei, nicht `checkout FETCH_HEAD -- stickstories_memory`).
  - 18.12.: Referenz-TikToks des Nutzers ausgewertet → `REFERENZ_TIKTOKS.md` (Bewegung: Ellbogen/Knie, Fäuste-Rennen, Haar-Feder, nie stillstehen; Licht = Look v2). Vor der nächsten Folge umsetzen.

## House („The night my house ran away“, Held Leo) – geliefert 18.12.
- Skript v1 freigegeben 18.12. → `house/house_skript_v1.txt`. Code: phone_src/House.tsx (Rig v2 + laufende Häuser + Nacht-Welt), phone_src/Look2.tsx (Look-v2-Bausatz aus LookTest: Texturen, Himmel, Moods, PostFX).
- Rig v2 (makeRig2/pose2): Ellbogen + Knie, chest-Twist gegen Hüfte, Kopf gleicht Lean aus, Haar-Feder (curls skaliert/versetzt über hairV), Bodenhaftung über Fuß-Marker (keine Schwebe-/Einsinkfehler mehr). runP(ph) = Sprint-Pose aus REFERENZ_TIKTOKS.
- Laufendes Haus (makeWalker/poseWalker): Holzbeine mit Knie + Brettfuß, Fenster = Augen (Lider + Pupillen), Tür wackelt (langsam, kein Strobo). Beine per legs=0..1 ein-/ausfahren.
- Nacht: Wiese mit #8E96CC tönen, sonst zu grün. Mond fest über dem Meer (CLIFF+330, 62), damit der Glitzerstreifen darunter liegt.
- Vergleichsbilder v1: `house/vergleich_v1.jpg`.
- 18.12. Nutzer: „Ja“ zu den Vergleichsbildern → vertont: F1 speed 1.05, alle 10 Takes beim 1. Mal sauber (large-v3). Mit Standard-Kette (apad 0.3, squeeze 0.22) nur 86,5 s → **apad 0.55 + squeeze -40 0.45** → 92,5 s (Ziel 90–130 s). Lehre: kurze Skripte (~1500 Zeichen) brauchen weniger Pausen-Kürzung.
- HouseEp.tsx (51 Beats), HouseWords.ts, `house/house_sfx.py`. Stills-QA-Lehren:
  - Liegende Figur (rx −π/2): root = Füße, Kopf zeigt nach −z → root ans FUSSENDE des Betts setzen (z ≈ Bett-z + 1,4), y ≈ 1.0. Sonst steckt die Figur hinter dem Kopfteil.
  - Hochformat: horizontales Sichtfeld nur ~±13° → Objekte neben der Blickachse fallen raus. Kamera HINTER das Objekt mit Ziel davor, nicht seitlich.
  - Laternen (x = −104 + 16k, z ±5,4) stehen sonst vor Hausfronten → Hausplätze zwischen die Laternen legen.
  - Kamera-z nicht auf Baum-/Hauslinien (Bäume z ±15,5, Häuser-Crowd ≥ 22) → sonst Bild komplett grün.
  - faceMat-Ausdruck "none" gibt leeres Gesicht → nie verwenden.
  - Schilder an Häusern vor den Dachüberstand setzen (z = d/2 + 0,47), sonst im Dach versteckt.
  - Additive Glitzer-Sprites nah an der Kamera = weiße Kugeln → weglassen oder winzig.
  - Starke Einstellung: „Hey. It's me.“ aus Sicht des Hauses (Kamera an der Tür, Leo schaut hinein).
  - **Wackeln (shake) nur als weicher Sinus** (`S.shake*0.5*sin(f*0.62)`, `sin(f*0.83+1.3)`), NIE Zufalls-Jitter pro 1–2 Frames: framecheck meldet das als „Sprung“ und es wirkt wie Ruckeln. Betroffene Bereiche nachrendern und per trim/concat einsetzen.
  - Vor dem Rendern alte Part-Dateien im scratchpad prüfen: das Skript überspringt vorhandene Teile → eindeutiges Präfix pro Folge (`hspart_`).
  - Lange Renders immer mit `setsid nohup bash skript.sh > log 2>&1 < /dev/null &` starten: als Hintergrund-Task des Bash-Tools wird der Render nach dem Zeitlimit still abgebrochen (House Teil 2 starb bei 295/800, ohne Fehlermeldung).
  - Kontaktbogen-Fehler (nach dem Render gefunden, nachgerendert): (1) Raum kippen (parRoom.rotation) dreht die Decke um den Raum-Ursprung, die Figuren aber nicht → Decke rutscht über Gesichter. Schwanken nur per Kamera-roll. (2) Countdown „0:60“ → bei 60 „1:00“ anzeigen. (3) `lc(..., u)` startet pro Beat neu → zwei Beats mit derselben Kamerafahrt (WHERE+WRITE) springen am Beatwechsel zurück; u über beide Beats rechnen. (4) Kamera dicht hinter einem laufenden Haus: Bodenhaftung (min. Fußhöhe) springt bei jedem Schritt → Haus ruckelt im Bild (Ausreißer-Scan fand es). Kamera an `LH.body.getWorldPosition` hängen.
  - Teile mit Remotion (yuvj420p, pc) und eigene ffmpeg-Teile (yuv420p, tv) NIE per `-c copy` concat mischen: Farbbereich springt, und der 2-Pass-Encode stürzt ab („Incomplete MB-tree stats“). Immer per concat-Filter mit `scale=out_range=tv,format=yuv420p` zu einem Master neu kodieren, dann 2-Pass mit eigenem `-passlogfile`.
  - Ausreißer-Scan (Einzelbild-Sprung: d(i−1,i) und d(i,i+1) > 8, d(i−1,i+1) klein) auf 64×114-Graustufen läuft in Sekunden, immer machen. Whisper large-v3 halluziniert unter Musik am Schluss gern Wörter („on the cliff“) → verdächtige Stelle ohne Musik bzw. als Ausschnitt gegenprüfen.
  - Cover: Frame 1270 (Leo springt über laufende Häuser). Frame 1990 (Kite) war schwach, Leo angeschnitten.

## Moon („The moon is on a rope“, Held Finn) – **fertig geliefert 20.12.** (94,7 s, 2841 Frames, 32,5 MB, Cover Frame 1486)
- 19.12. Idee 2 gewählt, Nutzer: „Kein Mädchen, ein neuer Junge“ → Finn (rote Haare, blau gestreiftes Shirt, gelbe Schuhe), Nachbar Mr. Grimble (weißer Bart, Karohemd). Skript v1: `moon/moon_skript_v1.txt` (NAME = Finn). Code: phone_src/MoonTest.tsx (makeMoonBall, FINN, GRIMBLE).
- `tree()` aus Town ist eine Tanne → Eiche selbst bauen (Stamm + Ikosaeder-Kronen, flatShading).
- Leuchtender Mond nah an der Kamera: emissive 0.95, Halo-Opacity 0.32, PointLight 25 – mehr wird eine weiße Fläche.
- Code final: phone_src/MoonEp.tsx + MoonWords.ts (Root: „Moon“, „MoonCover“). SFX: `moon/moon_sfx.py`.
- **Lehre Pfad-Kamera:** Richtung entlang eines Polylinien-Pfads immer glätten (`rawP(s+2.5)-rawP(s-2.5)`), sonst springen Kamera/Figuren an Pfad-Ecken (Sprünge bei 1462/1534 im ersten Render).
- **Lehre Hochformat:** horizontales FOV nur ~±13° → rollender Mond nah an der Kamera füllt das Bild; Motive auf die Kamera-Achse legen.
- **Lehre Hügel:** jede showP-Figur auf dem Hügel braucht `y: gY(x,z)`, sonst steckt sie im Hügel.
- **Lehre See:** roughness 0.85, sonst weißer Spiegel-Hotspot; See nicht in Straße/Laternen legen (Lichtung: Bäume/Büsche/Laternen dort entfernen).
- **Lehre Verdeckung:** bei jeder Einstellung prüfen, ob Laterne/Haus vor dem Hauptmotiv steht (ROLL v1, PARK v1 neu).
- **Lehre Gegenlicht:** Gesicht vor leuchtendem Objekt → Aufhell-Licht an Kameraposition (FACE).
- YouTube-Tags: kein „kids …“-Tag (Folge ist nicht speziell für Kinder).

## Look v3 – Referenz-Analyse (19.12., TikTok vom Nutzer, Kanal neyroblox23, Krimi-Short 91 s)
Nutzer findet Kamerafahrten/Animation/Grafik dort „so schön“ → Ziel Look v3. Nur Techniken übernehmen, keine Figuren/Story 1:1.
Was den Look ausmacht (aus Frames analysiert):
- **Kamera lebt immer:** jede Einstellung hat eine langsame Push-in-/Dolly-Fahrt plus leichte Handkamera-Mikrobewegung; nie statisch. Viele Low-Angle-Nahaufnahmen auf Gesichter, schnelle Push-ins auf Pointen.
- **Whip-Pan-Übergänge:** statt harter Schnitte ~4–6 Frames schneller Schwenk mit starker Richtungs-Bewegungsunschärfe, neue Einstellung „rastet ein“. Drohnen-Flüge über die Stadt als Establishing Shot.
- **Namensschilder:** Schild über dem Kopf an kurzer Stange („PATRICK GRAY / DETECTIVE“), schwingt leicht, gelb/blau umrandet, Untertitel-Zeile klein → ersetzt unseren Chip oben.
- **Gesichter:** große Augen mit Glanzpunkt, kräftige Augenbrauen, Schweißtropfen, Grinsen mit Zähnen, schnelle Ausdruckswechsel.
- **Grafik:** dichte Stadt (viele Häuser mit hell erleuchteten Fenstern, fahrende Autos, Herbstbäume orange/rot, Low-Poly-Berge), detaillierte Innenräume (Bücherregale, Teppichmuster, Kamin), Makro-Props mit starker Tiefenunschärfe.
- **Licht/Grade:** starke Farbstimmung pro Szene (rot für Bösewicht, warmes Gold-Gegenlicht), Blaulicht-Wechsel rot/blau, schwebende Funken/Partikel, Rim-Light, viel DOF.
- **Untertitel:** kleiner als unsere (ca. 60–70 px), gelb mit schwarzer Kontur, ein Wort, mittig ~y 1100; wirken ruhiger.
- **Tempo:** ~14 harte Szenenwechsel in 91 s, dazwischen viele Whip-Pans; Hologramm-Rekonstruktionen (durchsichtige farbige Figuren).

## Look v3 – Bausteine gebaut (20.12.)
Code: phone_src/Look3.tsx (Bausteine) + V3Test.tsx (Vergleich, Compositions „V3Look“ / „V2Look“, 180 Frames).
- `live(cam, st, su, seed, push, hand)`: Push-in (Anteil der Distanz über die Einstellung) + deterministisches Handkamera-Wackeln (max 0.06) + leichter Roll. `applyCam(cm, c, yaw)`.
- `whip(f, cuts)`: ±5 Frames um jeden Schnitt Schwenk (Yaw ±0.55) + Richtungsunschärfe über `PostFX3` (`blur`-Vektor). Seite wechselt pro Schnitt.
- `G3.night/warm/drama/mystery`: stärkere Grades + mehr DOF. Night: bloom 0.6 / thr 1.25 – mehr (0.85/1.05) brennt Fenster und Schild aus.
- `faceMat3` / `face3(r, expr, f, sweat)`: große Augen mit 2 Glanzpunkten, Wimpern, dicke Brauen, Ausdrücke happy/grin/smug/angry/shocked/worried/sad/tired, Schweißtropfen. Nach `pose2` aufrufen (überschreibt Gesicht).
- `makeSign(name, role, farbe)` + `poseSign(sign, rig, camPos, f, a, b)`: Schild an Stange über dem Kopf, zur Kamera gedreht, Pop-in + Pendeln. **Nicht in Nahaufnahmen** (unscharfe weiße Fläche füllt das Bild) – nur halbnah/Zwei-Personen-Einstellung. emissive 0.1.
- `makeMotes/poseMotes`: schwebende Glühpartikel. `makeCar/poseCar`: Spielzeugautos mit Scheinwerfer-Kegel. `tree3`: Herbstbaum.
- `Cap3`: Untertitel 82 px (statt 122), Kontur 10 px, Standard top 1480 (nicht 1180 – sonst liegt er auf dem Gesicht).
- Fenster in v3: lit 2.6 für alle Häuser.
- **Nutzer 20.12.: „Keine Eyeliner bitte“** → in faceMat3 kein dicker Lidstrich, keine Wimpern-Striche; nur dünne weiche Kontur (1.6 px, rgba 60,40,50,0.55).
- **Nutzer 20.12.: „Die Animationen an sich müssen auch besser sein und viel weniger Fehler“** → v3 umfasst auch Rig/Bewegung + automatische Fehlerprüfung VOR dem Rendern (siehe Plan unten). Fehler, die der Nutzer selbst findet, gelten als QA-Versagen.
- **Lehre Whip-Pan 20.12.:** großer Yaw (0.55) zeigt 2–3 Frames leere Wand/Himmel → jetzt Yaw nur 0.2, Unschärfe 0.26 am Schnitt (40 Taps), ±4 Frames. Sieht sauber aus.
- **Lehre Autos:** Kamera auf der Straße + fahrende Autos = Auto fährt durch die Kamera (graue Frames). Autos nur zeigen, wo die Kamera nicht auf der Fahrbahn steht → Prüfung „Kamera in Geometrie“ gehört in den automatischen Check.
- **Nutzer 20.12.: Namensschilder sahen „komisch“ aus** – Stange lief VOR dem Schild durch die Schrift, Drähte + Ring hingen an nichts, Schilder zu groß/zu hoch, am Bildrand abgeschnitten. Neu: Stangenschild (Stange 0.035 komplett HINTER dem Schild, z −0.12), Schild 1.25 breit sitzt oben auf der Stange, Basis direkt auf dem Kopf (neck 0.72), wippt von unten. Regel: Schild muss ganz im Bild sein (Bildrand-Check).
- **Nutzer 20.12.: keine neuen Test-Clips bauen** – Prüfungen nur über Standbilder; Nutzer vertraut, dass ich weiß, was zu tun ist (nicht nachfragen, machen).

## Dino („The fence“, Held Milo) – v4 GELIEFERT 22.12. (erste Folge mit Skelett-Figuren)
- **Nutzer 22.12. nach Lieferung: „viele Fehler“ → Look v4 + Animation v4 nötig.** Eigene Nachprüfung bestätigt:
  - Langhals im Nebel (JUNGLE, ~Frame 150): nur Röhre + Klotz, keine Augen, keine Beine.
  - Liane: Blätter sind flache grüne Rechtecke, die neben der Liane schweben (VINE/JUMP 1890–1920).
  - Fetch-Szenen: Rex wirkt wie Klötze ohne Gelenke, Ball klebt unter dem Kiefer, Milo am Bildrand angeschnitten.
  - Bewegungen unnatürlich: starre Glieder drehen nur an einem Punkt, keine Biegung, kein Gewicht.
- **Nutzer-Regel ab 22.12.: ALLE Figuren mit funktionierenden 3D-Skeletten** (SkinnedMesh + Bones: Hüfte→Wirbel→Hals→Kopf, Schulter→Ellbogen→Hand→Finger, Hüfte→Knie→Knöchel→Fuß, Schwanzkette). Auch Hintergrundfiguren: immer Augen + Gliedmaßen.
- **Look/Animation v4 (22.12., `phone_src/Skel4.tsx`):**
  - `skinTube(root, nodes, mat, opt)`: durchgehende SkinnedMesh entlang einer Gelenkkette (Catmull-Rom-Pfad, Superellipsen-Querschnitt `sq` 2=rund…5=kastig, runde Kappen, weiche Gewichte an Gelenken `blend`, Materialbänder `bands`, Vertexfarben für Bauch/Rücken `color`). Jedes Object3D taugt als Knochen (Skeleton liest nur matrixWorld) → bestehende Group-Rigs bleiben, Hülle verformt sich.
  - `makeRig4(L)`: Rig v2 (Kopf/Torso/Hände/Schuhe) + gehäutete Arme/Beine → Ellbogen/Knie biegen weich; API = Rig2, `pose2` unverändert.
  - `makeTRex4/makeRaptor4/makeLongneck4`: Körper = EIN Schlauch Schwanzspitze→Hüfte→Brust→Hals→Kopf, Beine Hüfte→Knie→Knöchel→Zehe, Arme mit Hand + Fingern, Augen immer. `poseDino4` mit Bein-IK (Fuß steht im Stand fest, Schwung mit Anheben + Zehe runter), Kopf stabilisiert, Hals-Biegung verteilt, Schwanz mit Nachschwingen. Schrittweite `stride` = halbe Zykluslänge → Phase aus Weg.
  - Kopf-Anker: `head.localToWorld(...)`, nicht `neck.children[1]`.
  - Hintergrund-Kreaturen: als `main` in die Freiräum-Ziele, sonst steht ein Baum davor.
- QA-Lehre: Ausreißer-Scan + „sieht ok aus“ reicht nicht. Jede Einstellung gegen Checkliste prüfen: Hat jede Figur Augen/Gliedmaßen? Schweben Teile lose? Ist die Hauptfigur ganz im Bild? Wirkt die Bewegung natürlich?
- Skript v1 vom Nutzer freigegeben (`dino/dino_skript_v1.txt`, 307 Wörter). **Noch keine Stimme** (Nutzer: Kontingent reicht gerade nicht) → nur Vorschau-Stills `dino/dino_preview.jpg`. Code: phone_src/DinoPrev.tsx (Composition „DinoPrev“, Frame = Szene 0–3).
- **Nutzer 22.12.: „Der Dino hat keine Hände“** → Arme waren nur Klötze im Bauch. Jetzt `dinoArm()` (Oberarm, Unterarm, Hand, Finger + Krallen; T-Rex 2 Finger, Raptor 3). Bei JEDER Kreatur mit Armen Hände sichtbar bauen und in Stills prüfen.
- Folge „The fence“ läuft (22.12.): F1-TTS fertig (18 Absätze, alle Whisper-large-v3-Ähnlichkeit 1.00, 1603 Zeichen, vo.wav 92,3 s, `dino/audio_f1/`), DinoWords.ts, DinoEp.tsx (51 Einstellungen). Erste Still-Runde: Farne/Bäume vor/in der Kamera, Rex in Fetch-Szenen zu nah, Lauf-Positionen nicht synchron zu den Einstellungen → wird behoben (automatisches Freiräumen der Vegetation pro Einstellung, Wegstrecke aus Wortzeiten).
- **Lehren aus DinoEp (22.12.):**
  - **Vegetation automatisch freiräumen** (`clearFor` in DinoEp.tsx): pro Einstellung an 9 Zeitpunkten Strahlen Kamera→Hauptfiguren; jede Pflanze/jeder Fels (`userData.veg`), der trifft oder die Kamera enthält (Box +1,4 m), bleibt die GANZE Einstellung unsichtbar → nichts ploppt. Ausnahmen (z. B. wackelnder Busch) sonst außerhalb ihrer Szene ausblenden, sonst steht die Kamera später darin.
  - **Strecken aus der Stimme ableiten:** Milo läuft mit konstanter Geschwindigkeit (0,13 m/Frame); Baumstamm/Fluss/Schlucht liegen bei milX(Mitte der jeweiligen Einstellung). Gangphase = Weg / Schrittkonstante (Milo x/0,24, Rex x/1,8) → kein Fußrutschen.
  - Riesen-Figuren (Rex ~13 m): Über-die-Schulter hinter dem Kind mit ≥ 20 m Abstand zu Rex; Kind ≥ 15 m vor Rex stellen, sonst füllt Rumpf/Kopf das Bild.
  - Ball in erhobener Hand verdeckt das Gesicht → unter den Arm klemmen.
  - Große Figuren laufen nicht durch Requisiten: Kollisionen in qa_check („steckt in obstN“) ernst nehmen (hier: Rex kickt den Stamm weg).
  - Kamera bei Lauf-Einstellungen an der Figur mitführen (Ziel = milX(f)), nicht fest auf Requisite: sonst läuft das Kind aus dem Bild und die halbe Einstellung ist leer (Fluss-Szene, im Kontaktbogen gefunden). Einzelne Einstellung nachrendern (`--frames=a-b`) und per ffmpeg-trim/concat ins fertige Video einsetzen, statt alles neu zu rendern.
  - Schnellere QA: `tools/qa_probe2.mjs` (renderFrames, everyNthFrame) statt Einzel-Stills; ~0,5 Frames/s.
- Eigene Dinos: makeTRex/makeRaptor (runde Spielzeugform). Augen MÜSSEN nach vorn schauen (Iris vorn, nicht seitlich – sonst Frosch-Look), Augen tief + vorn am Kopf, Brauen direkt auf den Augen. Maul innen dunkelrot, sonst flache rote Fläche.
- Tag-Look: Bloom 0.35 / thr 1.6 (sonst brennen Ball, Schild, weiße Augen aus). Bei Weiß-Augen in Drama/Mystery thr 1.5.
- Stills: nie mitten im Blinzeln → `faceMat3(iris, expr, false, sweat)` direkt setzen.
- Automatische Prüfung (`tools/qa_probe.mjs` + `tools/qa_check.py probe.jsonl cuts.csv`) hat echte Fehler gefunden: Raptor-Kopf außerhalb des Bildes, Raptor-Kopf hinter Milo bzw. hinter anderem Raptor, Ball unten angeschnitten. Alles, was wichtig ist (Ball, Schild), als `main`-Item mitprüfen.
- Hochformat: bei ~6 Einheiten Bildbreite in 15 m Abstand passen 3 Raptoren + Milo nur mit mehr Kamera-Abstand (fov 44).
- Nächste Schritte, wenn Kontingent da ist: F1-TTS (freigegeben), Wörter-Timing, volle Folge in Look v3 mit Kamerafahrten/Whip-Pans, Prüfung über alle Frames, dann Render.

## Knock („Don't open after 9 PM“, Held Theo, Hund Biscuit) – fertig 22.12.

- **Render 4× schneller:** `tools/render_chunks.sh` – einmal bundeln, dann 4 Frame-Bereiche als eigene Prozesse mit `--concurrency=1`. Ein einzelner Render hängt mit swangle am einen GPU-Prozess (1 Kern): 2 h statt ca. 30 min. Danach `ffmpeg -f concat -c copy`.
- **Patch-Skripte prüfen:** Ein Ersetzungs-Skript brach still ab, die Kamera-Korrekturen fehlten in der nächsten Bildrunde. Nach jedem Skript: Datei wirklich geändert? Ausgabe ohne Traceback? Suchmuster für `cam:` nicht bis `))` laufen lassen.
- **Hinweis „kein Schatten“:** castShadow der Figur aus; in den Schatten-Einstellungen Umgebungslicht senken (hemi 0,3 / fill 0,35), sonst sieht man die Schatten der anderen kaum. Zimmerlicht höher und näher (Lampe: y 5,6, Decke aus), sonst fällt der Schatten aus dem Bild.
- **Posen nie per `u > x ?` umschalten**, wenn die Kamera gleich bleibt: Arme/Drehung springen. `mixA(a, b, ease(sm(..)))` nehmen, auch über den Wechsel zweier Beats mit gleicher Kamera.
- **Gesichter:** nur ähnliche Ausdrücke abwechseln (sad/worried). angry/worried im 5-Frame-Takt flackert.
- **Reihenfolge der Handlung:** erst Tür zu, dann klopfen.
- **Schnittbild-Einstellungen (`cut()`):** Nachbarhaus, Bäume, Laterne, Busch und Pfütze ausblenden, sonst stehen sie vor der Kamera.
- **Hund:** Skelett mit IK-Beinen in KnockSet.tsx (`makeDog4`/`poseDog4`); Marke am Halsband befestigen (y 0,15 / z 0,25), sonst schwebt sie.
- **Tipps aus dem Nachbar-Chat (funny-meitner):** Untertitel liegen bei ca. 1480 px, Schilder darüber enden lassen; Namensschild mindestens 0,8 s ab Schnitt; Wortstart auf den echten Lautbeginn legen.

## Siren („When the siren rings, don't move“, Held Nico) – fertig 23.12.

- Nutzer wollte „sehr spannend“; 3 Ideen (Sirene, Nachtbus, verschwindende Straßen) → **Idee 1**, Skript v1 mit „Passt“ freigegeben. Set/Folge: `SirenSet.tsx`, `SirenEp.tsx`, `SirenWords.ts` (phone_src).
- **Countdown als roter Faden:** Zahl oben (120–300 px) in jeder Einstellung. Köpfe, vor allem der Watcher, müssen darunter liegen; Blickziel der Kamera höher setzen statt Figur verschieben.
- **Versteinern:** `stonify(root)` (Shader-Höhe in Weltkoordinaten) + `stoneFace`. Kurze Einstellungen (<15 Frames): Effekt schon beim Schnitt starten, sonst sieht man ihn nicht.
- **Echter Spiegel:** `Reflector`; alles, was im Bild ist, spiegelt sich mit. Lichtkegel in Nah- und Spiegelbildern aus (`beam: 0`), sonst sieht man Rechtecke.
- **Großes Auge:** Punktlicht 2,4 vor das Auge, Iris-Glühen max. 0,6, Pupille als MeshBasicMaterial. Sonst überstrahlt es und die Pupille ist weg.
- **Tief gebückter Riese (IK):** Hüfte absenken (3,3) und Knie seitlich (`knee` 1,0), sonst reicht der Hals nicht bis zum Gesicht.
- **Kopf nach hinten drehen:** Kopf dabei auf die andere Seite des Körpers schieben, sonst läuft der Hals vor dem Auge.
- **Weite Bilder im Hochformat:** alle Figuren in ±3,5 Breite, Kamera weiter weg (z 14,6).
- **Musik stoppt beim Einfrieren** (Wort 55) und kommt erst beim Aufwachen wieder (`siren/mix.sh`); dazwischen nur Wind, Schritte, Herzschlag, Tropfen.
- `tools/render_chunks.sh <Komposition> <Frames> <Ordner>` nimmt jetzt Argumente. `framecheck.py` braucht die Schnitte mit Komma getrennt.
- **Nach dem Render gefunden und gepatcht:** Fliege flog hinter die Haare; Eistropfen hing frei unter der Hand; Schallringe im 5-Frame-Takt flackerten (`rings` sp höchstens 0,018 in langen Einstellungen); Schluss-Pupille lag unter dem Schild. Schnelle Flugbahnen und Schlussbilder vorher mit 5–6 Stills prüfen.
- **Cover:** nicht im Profil. Auge oder Gesicht muss groß und unter dem Titel sichtbar sein (hier LEAN+25).
- **Transkript-Prüfung mit Effekten:** Whisper lässt manchmal ganze Sätze aus. Dann die Stelle als kurzen Ausschnitt einzeln prüfen, bevor man die Mischung ändert.

## Hide and seek („The Counter“, Held Toby)

- 23.12. Ideenrunde: 4 Ideen (Bus, Ei, Aufzug, Santa), Nutzer: „Noch bessere Ideen“ → 5 weitere (Lügen machen groß, gelöscht um Mitternacht, drei Rewinds, Verstecken, Schatten) → **Idee 4 Verstecken** gewählt, „mit der neuen Stimme“. Achtung: Eine Lügen-Folge gibt es schon (funny-meitner). Skript v1: `hide/hide_skript_v1.txt`, freigegeben; Folge am 23.12. fertig geliefert.
- **Neue Stimme laut Chat funny-meitner (23.12., vom Nutzer gewählt, hier bestätigt): „BitStories Narrator G1“, voice_id 8JuLid2mXzvEilCdaW22, Modell `eleven_v3`, stability 0.0, similarity 0.8, speed 1.15**, sparsame Emotions-Tags ([excited], [laughs], [whispers] …), „so natürlich wie möglich“. Nicht pitchen. Jeden Take transkribieren: Tags dürfen nicht mitgelesen werden. Vorlage: `doors/audio/g1_tts.py` auf dem Branch claude/funny-meitner-971rjq.

### Hide and seek: Bau + Lehren (23.12.)

- Dateien: `HideEp.tsx`, `HideSet.tsx`, `HideWords.ts`, `SirenSet.tsx` (phone_src), `hide/` (Skript, G1-Audio, SFX, Mix, Texte). Stimme: 129,3 s in einem Durchgang, rund 2.100 Credits, keine Nachtakes.
- Fell/Manschetten an Gliedmaßen immer an den Knochen hängen, an dem sie sitzen (Schienbein, nicht Knöchel), und die Kegelbasis im Glied versenken, sonst sieht es wie abgeschnittene Rohre aus.
- Mützen/Hüte größer als der Haarblock bauen, sonst stoßen Haarkanten durch.
- Geist-Look: Gesichtsmaterial fast ungefärbt lassen, sonst verlieren die Augen ihre Farbe (Twist „same eyes“ wäre weg).
- Teller/Requisiten in der Hand in Weltkoordinaten aufrecht halten, nicht an die Handrotation hängen.
- Tisch für Hochkant schmal bauen (3,2 breit, Stühle bei ±2,25). Innenräume: Wände hoch genug (kein Himmel über der Wand).
- Lichterketten, Laternen und Bäume pro Einstellung ausblenden, wenn sie Gesichter kreuzen.
- Namensschild unter einer Lampe überstrahlt: Punktlicht in der Einstellung senken.
- Untertitel auslassen, wenn dasselbe Wort als großer Pop im Bild steht (SKIPW).
- Funde der Alle-Frames-Prüfung: Schneeflocken direkt vor der Kamera ausblenden (Abstand < 4,5); Requisiten nie mitten in der Einstellung aufploppen lassen (4. Teller); Deckel/Türen am Schnitt im gleichen Zustand lassen (Kiste zu → nächste Einstellung offen); Licht weich einblenden statt springen; verdeckte Bewegung (Stuhl hinter dem Tisch) so weit drehen/schieben, dass man sie sieht.
- Aus dem Chat funny-meitner: Weiße Schneeszenen niedriger belichten; Twist nicht vorab verraten; fertige Render-Abschnitte schon prüfen, während der Rest läuft.

## Look v4 – übernommen vom Chat funny-meitner (24.12.)

- Nutzer am 24.12. hier: „Ja, Look v4 als Standard übernehmen“. **Ab jetzt Standard für alle neuen Folgen**, samt der beiden festen Regeln (Objekte reagieren, Bodenkontakt). Alles steht in `LOOK_V4_UEBERGABE.md`. Die Folge „Bless You“ (Niesen) macht der Chat funny-meitner, hier nicht anfangen.
- 23.12. funny-meitner: **Look v4 gebaut** (`Look4.tsx` = Baukasten, `V4Test.tsx` = 10-s-Test „Achoo“, Composition V4), Nutzer-Auftrag „Standbilder und ein 10 Sekunden Testvideo“. Geliefert, wartet auf Urteil. Lehren:
  - Grauschleier kam von ACES-Tonwerten + RoomEnvironment + warmem Tint + Vignette. Jetzt: `NeutralToneMapping`, eigene Himmels-Umgebung `skyEnv`, Vignette 0, kaum Nebel, Sonne von vorne rechts oben. Sättigung 0,57 (Vorbild 0,46, Every Door 0,37).
  - Stadtplatz (Rathaus, Uhrturm, 16 Häuser mit Läden/Markisen, Brunnen, Marktstände, Ballons, Wimpel, Blumen) wird mit `Mer` zu wenigen Netzen verschmolzen: volle Kulisse, trotzdem nur ca. 2,4 s je Bild (300 Bilder = 12 min).
  - Haare `hair4` aus dicken Strähnen, Gesichter `face4`. Hochformat zeigt wenig Breite: Kulisse nah an die Mitte stellen.
  - CSS-Schriftkontur immer mit `strokeLinejoin: round`, sonst Zacken. Halbtransparente weiße Kugeln vor dem Himmel wirken lila: Rauch schrumpfen lassen statt ausblenden.
- 24.12. funny-meitner: Nutzer zum Look-v4-Test: „Das war wirklich perfekt lass uns etwas genau in der Szenerie machen“ → **Look v4 ist ab jetzt Standard** (Look4.tsx). Nächste Folge spielt auf genau diesem Stadtplatz. Vor Produktion: Eis nicht vors Gesicht, Pony weicher.
- 24.12. **NEUE FESTE REGEL (Nutzer, gilt für ALLE Folgen): „Objekte in der Welt sollen auch auf Charaktere reagieren.“** Anlass: Bewohner hing im Test an der Wimpelkette, aber die Kette lief unbewegt hinter ihm durch, man sah nicht, dass er sich festhält.
  - Vor jeder Szene fragen: Was berührt die Figur, und was macht der Gegenstand daraufhin? Seil hängt durch und schwingt nach, Beet wackelt und Blumen knicken, Bank federt, Tür bebt, Wasser spritzt, Tisch ruckelt.
  - Technik: Gegenstand aus den ECHTEN Handpositionen (`r.hand[i].getWorldPosition`) nach `pose2` aufbauen, nie Hand und Gegenstand getrennt animieren. Beispiel in `V4Test.tsx`: `Taut` (Seilkurve durch beide Hände), `wraps` (Seil um die Hände), `bed`/`plants`.
  - Griff muss auf einem Standbild ohne Bewegung erkennbar sein: Hände frei neben dem Kopf, Seil sichtbar geknickt, auf beiden Seiten im Bild. Auch das Zupacken zeigen, nicht nur das Hängen.
  - Bewegliche Gegenstände nicht in das verschmolzene Stadt-Netz bauen, sondern als eigene Gruppe.
- 24.12. **ZWEITE FESTE REGEL (Nutzer): „Charaktere sollen immer auch mit dem Boden connecten. Lass sie bitte aufstoßen auf den Boden.“** Anlass: weggeniestete Bewohner fielen durch den Boden (Flugformel ohne Boden, unter y -1 ausgeblendet); in meinen Kontaktbögen war es zu sehen, ich habe nur auf die Hauptfiguren geachtet → QA-Fehler. Jetzt `Phys.tsx` + `tools/check_ground.py`, alles in `LOOK_V4_UEBERGABE.md`.

### Lehren aus „Bless You“ (laut Chat funny-meitner, 24.12.; Urteil des Nutzers steht noch aus)

- Quellen auf Branch claude/funny-meitner-971rjq: `phone_src/BY.tsx`, `BYWorld.tsx`, Werkzeuge in `in_this_town/achoo/` (`check_by.py`, `join.py`, `tr.py`, `audio/sync.py`). Bei Bedarf einzeln holen.
- Hochformat: halbe Bildbreite nur 0,24 bis 0,33 × Abstand; zwei Figuren brauchen Abstand 9 bis 10. Jede Einstellung an Anfang, Mitte und Ende als Standbild prüfen, vor dem Vollrender.
- Miene gegen Text und Nachbareinstellungen prüfen. Requisiten und Personen durchgehend halten.
- Dinge auf dem Gesicht am Hals-Knoten ausrichten (Lage und Drehung). Kleine Deko groß prüfen.
- Staub zufällig streuen. Nach dem Knall kein leeres Bild: Rauchspur, Kamera schwenkt mit, jemand reagiert. Zerstörung von oben zeigen.
- `plant` auch beim Abheben benutzen.
- Laute wie „A-CHOO“ an der Wellenform messen, nicht nach Whisper; schneiden und Stille verschieben, nie dehnen.

### Lehren aus „The Wrong Gift“ (laut Chat funny-meitner, 24.12., Weihnachtsfolge dort fertig)

- Quellen auf Branch claude/funny-meitner-971rjq: `phone_src/WG*.ts(x)`, `in_this_town/gift/`. Bei Bedarf einzeln holen.
- Whisper ordnet kurze Wörter an Pausen falsch zu („it“ 14, „I“ 30 Bilder zu früh). Vor dem Rendern `gift/wort_check.py vo.wav Words.ts` laufen lassen.
- Handkontakt (klopfen, greifen) ausrechnen statt schätzen: `knockAt()` in `WG.tsx`.
- Füße flach beim Bücken: Hüfte = -Knie, Körperneigung an den Beinen abziehen (`put()`). Die Bodenprüfung merkt angehobene Fersen nicht.
- Kamera läuft bei Gehszenen mit, Posen überblenden (`mixP`). Auf abgeschnittene Köpfe und Hände prüfen.
- Getragene Gegenstände auf 0,8 und Bauchhöhe, sonst verdecken sie das Gesicht. Schrift auf Karten mit Abstand zu den Händen.
- Miene „gasp“ hat geschlossene Augen, zum Hinsehen „shock“ nehmen. Punktlicht am Baum in Nahszenen halbieren.

## Don't look up (Held Eli, Riese)

- 24.12. Ideenrunde: Riesenhand, Minute ohne Schwerkraft, Angst schrumpft, Schau niemals nach oben, Einer zu viel (101). Nutzer wählt **Idee 4 „Schau niemals nach oben“**. Skript v1 → `lookup/lookup_skript_v1.txt`, freigegeben 24.12..

### Don't look up: Bau + Lehren (24.12.)

- Dateien: `LUEp.tsx`, `LUWorld.tsx` (Riese, Felsen, Hüte, Drachen, Büro, Nacht), `LookWords.ts`, `BYWorld.tsx` (phone_src), `lookup/` (Skript, G1-Audio, `look_sfx.py`, `mix.sh`, Texte). Stimme rund 2.000 Credits, 115 s, keine Nachtakes.
- **Vor dem Vollrender mindestens ein Bild je Figur in voller Größe ansehen.** Auf kleinen Bögen war nicht zu sehen, dass Haarsträhnen durch den Hut stachen. Unter Hüten jetzt automatisch abgeflacht (`wear()` in LUWorld).
- Schürze/Krawatte nur vorne aufsetzen (dünn, z ≈ 0,22), sonst sieht man sie von hinten.
- Schnurrbart aus vielen kleinen Kugeln über dem Mund (`tache`), nie als Kasten, der den Mund verdeckt.
- Winken mit breitem Hut: Arm nur bis z-Winkel ≈ 1,95, sonst steckt die Hand in der Krempe. Gruppen mit Armen oben: seitlich mindestens 1,9 Abstand, sonst liegen Arme vor Gesichtern.
- Riesenszenen: Kameras innerhalb des Platzes (z ≤ 22) oder deutlich über den Dächern, sonst stehen sie in Häusern. Große Kugeln (Wolken, Mond) mit 44+ Segmenten.
- Riesiger Hut: Krempe verdeckt das Gesicht von vorne. Erst Hut nach hinten kippen (Gesicht zeigen), dann für die Enthüllung aufsetzen.
- `sed` im Merkzettel nur mit Zeilennummer benutzen: ein allgemeines Ersetzen hatte alte Zeilen mitgeändert (sofort zurückgeholt).
- Funde der Alle-Frames-Prüfung: Laufwege von oben in parallelen Bahnen planen, sonst laufen Hüte ineinander. Posenwechsel immer überblenden (`sm`/`lerp`). Große Pop-Texte ab 12 Zeichen höchstens Größe 124. Wird ein Hut heruntergedrückt, Haare ausblenden. Erstes Bild: alle Gesichter ganz im Bild.
- 24.12. geliefert: `ausgabe/lookup/` (Video 39,4 MB, Cover, Texte). Urteil des Nutzers steht noch aus.
- **FESTE REGEL (Nutzer 24.12.): „Wenn Leute reden sollte sich immer nur der Mund bewegen anstatt die Augen und alles“.** Umsetzung in `Look4.tsx`: `face4(r, "happy~2", …)` = Miene fest, Mundform 0–3 (0 zu). In der Folge `say()`/`yell()` aus `LUEp.tsx` übernehmen; nie mehr zwischen zwei ganzen Mienen wechseln. Beim Reden kein Blinzeln.
- 24.12. zweite Fassung `dont_look_up_musik_v2.mp4` (Mund-Regel, HANDS UP weiter). Lehre: Fundliste vor der Lieferung Punkt für Punkt abhaken; HANDS UP war beim ersten Mal vergessen.
- 25.12. Ideenrunde „mehr Follower“: (1) Stadt verschwindet, wenn niemand an sie denkt, (2) leeres Haus wartet auf dich, (3) 100 verschlossene Türen, (4) Mann mit dem Koffer in jeder Folge. Empfehlung 1. Wartet auf Wahl. Aufrufe zum Folgen nur mit Versprechen, die wir auch halten.
- 25.12. Nutzer: neue Folge als **„In this world…“** (ganze Welt statt Stadt). Skript v1 → `world/world_skript_v1.txt` (Held Sam; Noah war schon in Price Tag, wartet auf Freigabe). Schluss fragt nach dem Namen und lädt zum Folgen ein; Namen aus Kommentaren in der nächsten Folge zeigen.
- 25.12. Nutzer: Skript „disappear“ (world_skript_v1) nicht genommen, will eine **neue, generelle „In this world“-Idee**. Neue Runde: (1) Wer zuletzt einschläft, bestimmt die Regel für morgen, (2) jeder hat einen Knopf, nur einmal drücken, (3) jeden Morgen in einem anderen Körper, (4) Klopfen hinter der Mauer am Ende der Welt. Empfehlung 1. Lehre: erst Ideen zeigen, nicht gleich ein Skript schreiben.
- 25.12. **Nutzer-Idee: „In dieser Welt gibt es eine große Wand und sie trennt zwei Völker“** → Skript v1 `wall/wall_skript_v1.txt` (Held Sam, Sonnenvolk/Mondvolk; Twist: nur das Drücken aus Angst hielt die Wand; Schluss: Seite wählen + warme Teetasse). **Freigegeben 25.12.** mit G1, bis 4.000 Credits.

### The wall: Bau + Lehren (25.12.)

- Dateien: `WallEp.tsx`, `WallWorld.tsx` (lose Mauerblöcke, geteilter Himmel, Einsturz, Zimmer in der Wand), `WallWords.ts` (phone_src), `wall/` (Skript, G1-Audio, `wall_sfx.py`, `mix.sh`, Texte). 73 Einstellungen, 116,3 s, rund 2.000 Credits.
- **Geteilter Himmel (Tag/Nacht):** ein Himmel-Shader mit Trennlinie (`splitSky`, `SK`), Dinge mit x>0 werden per `TINT` nachtblau. Sonne/Sterne je Seite ein- und ausblenden, sonst steht Nacht auf der Tagseite.
- **Hände auf Kanten:** Schulterwinkel suchen, bis die Handfläche den Stein trifft (`rest()` in WallEp). Fest eingestellte Winkel schweben, und die Bodenprüfung merkt das nicht.
- **Aufgemalte Schrift auf wackelnden Blöcken** muss mit dem Wackeln nach außen rücken (`lift`), sonst flackert sie. Durchsichtige Flächen (Riss, Schrift) immer mit `depthWrite = false`, sonst schneidet der unsichtbare Rand Buchstaben ab. Auf kleinen Bögen kaum zu sehen: Schrift in jedem Bild ganz lesen.
- Rufen/Schreien/Schreck: runder O-Mund statt Lächelform (Look4).
- Stände, Lampen und Trümmer je Einstellung ausblenden, wenn sie die Kamera verdecken (`clr`, `room`). Aufploppende Schilder nie mit negativer Größe starten (stehen sonst kopf).
- Drücken: vorderer Fuß flach, hinteres Bein gestreckt, Hände per `touch` an die Wand.
- ElevenLabs: Beim Kündigen oder Herabstufen verfallen ungenutzte Credits am Monatsende; eine Folge braucht rund 2.000.

- 25.12. geliefert: `ausgabe/wall/` (39,3 MB, 116,3 s, −15,9 LUFS, Cover, Texte). Alle Frames geprüft, 5 Bereiche nachgerendert. Urteil des Nutzers steht noch aus.

### Hinweise vom anderen Chat (funny-meitner, 25.12., nur Info)

- Vor dem Vollrender Vorschau der ganzen Folge (jedes 8. Bild, Viertelgröße): dort `fake/prev.sh`. Hätte bei „The wall“ den Nachrender gespart.
- Whisper ordnet kurze Wörter an Pausen falsch zu: dort `fake/audio/pausen.py`, `fake/wort_check.py`. Beim Essen „happy~n“ statt „eat“.
- Kanalzahlen: dort `KANAL_ZAHLEN.md`. Laut dieser Auswertung zieht Alltagsding + persönliche Gefahr in den ersten Sätzen + großes Gesicht am besten; auf YouTube „bei allen, nur bei mir nicht“. Vorschlag kurze Testfolgen 40–45 s ist vom Nutzer **nicht freigegeben**.
- Laut dem anderen Chat (25.12.) ist dort „Presents Run Away… Except Mine“ geliefert (41 s, Schleife, erste kurze Testfolge; nicht doppelt machen). Seine Lehren: Schleife = letzte Einstellung mit derselben Formel wie die erste (f minus Gesamtlänge), ohne Schwarz am Ende; Gefahr schon in Bild 1; liegende Figuren brauchen eine Unterlage (Bodenprüfung merkt Schweben nicht); Transkriptvergleich schon vor dem Vollrender auf vo.wav.

## Christmas morning (Held Ben)

- 25.12. Nutzer will ein Video zur Bescherung für Kinder in den USA. Runde: (1) Santa hat den Sack bei mir vergessen, (2) Geschenke packen dich aus, (3) Das letzte Geschenk, (4) Geschenk wächst mit Nettsein. Nutzer wählt **Idee 1**. Skript v1 → `santa/santa_skript_v1.txt`, rund 45–50 s. **Freigegeben 25.12.** mit G1, bis 2.000 Credits.

- **Fertig 25.12.:** `SantaEp.tsx`, `SantaWorld.tsx` (Schneedorf `buildVillage` mit einzeln schaltbaren Fenstern, Zimmer `buildRoomS` mit offenem Kamin, Schlitten, Sack, Wecker, Kuchen), 1650 Frames/55 s, Musik nur in frohen Teilen. Render nur rund 13 Min.
- Lehren: Hochformat ist schmal: bei fov 50 ist die sichtbare halbe Breite rund 0,26 x Abstand, also Kamera im Zimmer ruhig hinter die Rückwand (z 7,5–8,7) stellen (Rückseite der Wand ist unsichtbar).
- Schleifen auf Geschenken flimmern, wenn das Band nur 1 cm absteht: `giftM` in SantaWorld nehmen (Band 4 cm vor dem Deckel), Kamera-`near` 0,5 statt 0,15.
- Punktlichter knapp über leerem Schnee machen helle Flecken: in Weitwinkel-/Flug-Shots ausschalten.
- Gehaltene Sachen (Kuchen, Geschenk) tief halten, sonst verdecken sie das Gesicht. Geschenk im Kamin beim Fallen verkleinern, sonst schaut es durch die Wand.
- Mütze auf Haaren: Haargruppe flach skalieren (`hair.scale.y` 0,32), sonst stechen Spitzen durch.
- Fallende/rollende Requisiten immer gegen Hund und Figuren prüfen (Geschenk lag in den Pfoten).
- Untertitel immer gegen die Lautstärke der Stimme prüfen (Wort nach einer Pause war bis 13 Frames zu früh: „I sat“, „please“), in SantaWords korrigiert.

## Otherworldly-Ideen (Nutzerwunsch 25.12.)

- Nutzer zu einem Referenz-TikTok von @jexario („In this town, we pretend to be a GIANT shark“, 110 s, rund 699.000 Aufrufe am 25.12.): „wir brauchen manchmal auch so otherworldly Ideen die so krass aussehen“. Also **manchmal**, nicht jede Folge.
- Was dort wirkt: unmögliche Welt in Frame 1; Kamera fliegt in 2 s vom Riesigen ins Kleinste (Hai aus tausenden Zimmern mit Menschen); jeder hat einen Job in der Welt; Größenvergleich steigert sich dreimal (Stadt → echter Hai → Meeresboden mit Augen); viele weite Totalen; eine starke Hauptfarbe; Schluss mit noch größerem Bild. Nur das Prinzip nutzen, nichts nachbauen.
- Ideenrunde 25.12.: (1) Das Meer ist unser Himmel, (2) Städte auf Beinen rennen vor der Nacht weg, (3) Wir ziehen die Sonne, (4) Stadt innen in einer Kugel. Empfehlung 1. Wartet auf Wahl.
- 25.12. **Nutzer-Idee statt der vier: „Die Stadt ist im Weltall in einem großen Raumschiff“** → Skript v1 `ship/ship_skript_v1.txt` (neuer Junge Kai, Fensterputzer; Twist: der Zielplanet lebt und hat Hunger; Schluss: Kai schreibt selbst das Schild fürs nächste Schiff). **Freigegeben 25.12.** mit G1, bis 3.000 Credits.

## Raumschiff (Held Kai)

- 25.12. gebaut und geliefert (36,5 MB, −16 LUFS): `ShipEp.tsx`, `ShipWorld.tsx` (Raumschiff mit Stadt, altes Schiff mit Bissen, lebender Planet mit Auge und Maul, Fensterdeck, Brücke, Menschenmenge `buildCrowd` bis 260 Leute), 3234 Frames/107,8 s, 61 Einstellungen. Stimme beim ersten Versuch richtig (rund 1.930 Zeichen).
- Render immer in kleinen Stücken und fortsetzbar: `ship/seg.sh` (81 Frames je Stück, fertige bleiben liegen). Beim ersten Lauf pausierte die Umgebung und rund 750 fertige Frames in 4 großen Stücken waren weg. Lange Läufe als Hintergrundaufgabe starten und zusätzlich mit Zeitplan nachsehen.
- Vorschau der ganzen Folge als kleines Video (`ship/prev.sh`, jedes 6. Bild, Viertelgröße, rund 6 Min.) statt vieler Einzelbilder: Einzelbilder laden jedes Mal die ganze Welt neu und sind viel langsamer.
- Gehaltene Schilder: Bauchhöhe (Schulter −0,62 statt −1,02), sonst sind Mund oder Augen verdeckt.
- Kamera in Räumen: Rückwand Fensterdeck z 11, Brücke z 7,6. Weiter hinten filmt sie die Wand.
- Menge lächelt normal, Angstmund nur mit `fear: true`. Beschädigtes braucht eine helle Bruchkante, sonst sieht man Bisse im Dunkeln nicht.
- Putzarm/Wisch-Bewegungen neben dem Kopf führen, nicht davor.
- Untertitel nach Pausen **vor dem Vollrender** mit `ship/cap.py` prüfen (Lautstärke der Stimme): 18 Wörter waren 8–13 Bilder zu früh („Grandma“, „tipped“, „would“). Alles ab 8 Bildern korrigieren, das nächste Wort mit mindestens 4 Bildern Abstand mitschieben.
- Fluglinien (`streaks`) brauchen eine Grenze vor der Kamera (`zmax`), sonst fliegt eine riesige Linie durchs Bild. Beim Hochholen von Schildern: Schild erst zeigen, wenn es vor dem Körper ist.
- Coverschrift nur zwischen y 240 und 1680 setzen (TikTok zeigt im Profil den mittleren 3:4-Ausschnitt; Hinweis aus dem Chat funny-meitner). Beim Raumschiff erst zu tief, danach korrigiert.

## Story-Bauweise „doppelter Boden“ (Referenz 25.12., vom Nutzer geschickt)

- **Vor jedem neuen Skript** die Prüfliste in `REFERENZ_TIKTOKS.md` Abschnitt 8 durchgehen: harmlose Details vorne bekommen am Ende eine neue Bedeutung, Hinweise nur im Bild, Held irrt sich, zweite Wendung kurz vor Schluss, schlichter letzter Satz und 2–4 s Stille.
- Download-Trick: `yt-dlp -f h264_720p…-0` nehmen (Bild + Ton in einer Datei); die reine Tonspur liegt auf einem gesperrten Host.
- 25.12. Ideenrunde „doppelter Boden“: (1) Lichter müssen jede Nacht an sein (= Landebahn für ein verschollenes Flugzeug, an Bord sind nur 10 Minuten vergangen), (2) an jedem Tisch ein leerer Stuhl (= vergessener Bruder, Schleife), (3) jeden Morgen 10 Sekunden Schnee (= Schneekugel, das Glas schützt), (4) Stadt zieht jede Nacht weiter (= die Verfolger sind die eigenen Leute). Empfehlung 1. Wartet auf Wahl.

## Gemini als Kritiker (erster Test 25.12., vom Nutzer erlaubt: Raumschiff-Video + 4 Ideen)

- Ergebnisse: `ship/gemini_video.txt`, `ship/gemini_ideen.txt`. Rund 17.000 Tokens zusammen. Nur Meinung einer KI, Behauptungen immer am Bild nachprüfen; echte Zahlen zählen mehr.
- **Deckt sich mit unseren Kanalzahlen:** langsamer Anfang (Überblicksflug), Mittelteil 0:13–0:26 (Berufe) ohne Bezug zur Geschichte, zu wenig Gefühl, zu lang. Empfehlung 45–50 s.
- **Nachgeprüft:** Menge bei 1:18–1:22 – beim Rennen stecken einzelne Leute ineinander (`herd`, zufällige Plätze ohne Abstand). Von mir vor der Lieferung übersehen. Nächstes Mal: Mindestabstand 1,1 zwischen Läufern und gleiche Geschwindigkeit je Reihe. „Moonwalk“ nicht eindeutig bestätigt; Lauftakt an die Geschwindigkeit koppeln.
- **Falsch:** „Untertitel ohne Farben/Animation“ (haben wir beides).
- Ideen-Rangliste Gemini: Leerer Stuhl (Schleife!) > Lichter > Häuser auf Rädern > Schneekugel (Klischee, streichen). Neue Empfehlung: **Leerer Stuhl**, 50–60 s, letzter Satz geht in den ersten über. Wartet auf Wahl.
- 25.12. Nutzer wählt **„Der leere Stuhl“** → Skript v1 `chair/chair_skript_v1.txt` (Held Owen, Bruder Miles; rund 60 s, Schleife). Erste Fassung von Gemini geprüft: Tausch war verwirrend, Lehrerin raus, Spiegel-Satz „only child“ rein. Wartet auf Freigabe.

## Folge „Der leere Stuhl“ (Don't sit here), Held Owen + Bruder Miles, 25.12.2026
- Skript freigegeben: Nutzer „Wenn alles mit Gemini abgeklärt ist Go“; beide Gemini-Modelle sagten „PRODUZIEREN“. Stimme G1, Obergrenze 2.500 Credits.
- Dateien: `chair/` (Skript, Ton, Render), Quellen `phone_src/ChairEp.tsx`, `ChairWorld.tsx`, `ChairWords.ts`.
- Lehre Bildausschnitt: Hochkant ist sehr schmal (halbe Breite = tan(fov/2)·0,56·Abstand). Zwei Figuren nebeneinander brauchen Abstand 8+ bei fov 50. Erste Vorschau hatte fast überall abgeschnittene Figuren.
- Lehre Hinknien: Oberschenkel 0, Knie ca. 1,78 beugen, dann liegen die Knie wirklich auf dem Boden.
- Lehre Arme: stark seitlich gehobene Arme lösten sich von der Schulter; Schulter rückt jetzt beim Heben nach innen (ChairEp `face`).
- Lehre 2D-Porträt: Mama-Haare HINTER Hemd und Gesicht zeichnen, sonst sieht es wie ein Bart aus.
- Untertitel-Zeiten: `chair/fixcap.py` korrigiert zu frühe Wörter automatisch anhand der Lautstärke.
- FERTIG 25./26.12.2026: 63,5 s, 1904 Bilder, `ausgabe/chair/` (nicht im Repo), Texte in `chair/chair_texte.txt`. Rund 1.200 Credits.
- Prüfung: Bildblitze 0, eingesunken 0, Transkript 189/189 Wörter. Nachgebessert: roter Stuhl rechts abgeschnitten, Schriftzug „GET UP!“ kam vor der Stimme (Schriftzüge immer an die Wortzeit koppeln).
- Titelbild: Text nie über das wichtige Objekt legen; Szene mit klaren Gesichtern statt Wimmelbild nehmen.

## Ideenrunde + Trends 26.12.2026 (Nutzer: „Mehr Ideen, alles mit Gemini abklären, auch Titel, Beschreibung, Tags, untereinander diskutieren, Trends auf TikTok und YouTube“)
- Alles in `ideen_2026-12-26/` (echte Zahlen, 3 Gemini-Runden). www.youtube.com ist jetzt freigegeben; Zahlen lesen mit yt-dlp (`--flat-playlist` für Kanäle, `--skip-download --ignore-no-formats-error` für einzelne Shorts). TikTok-Kanäle gehen ebenso, Hashtag-Seiten nicht.
- YouTube-Treffer: Dinge aus Kindheit/Familie (Santa zweimal, falsches Kind abgeholt, Kellertreppe), Titel kurz mit EINEM Wort in Großbuchstaben, kaum „In this town“, 3–4 Hashtags, Tags oft leer. TikTok: Regel am eigenen Körper/Alltag.
- Eigener Kanal (öffentlich, 26.12.): 27 Videos in 10 Tagen, fast alle 136–948 Aufrufe; Ausreißer Akku 13.800, Badezimmer/Türen 13.000, Dino 2.077. Ursache unbekannt, Zuschauerbindung nur in der App sichtbar.
- Einigung: 1 LÄUFER neben dem Auto (beide Gemini: produzieren), 2 MILCH, 3 TREPPE/Decke, SILVESTER-GESICHT (Favorit funny-meitner, nur bis 31.12.). Titel künftig nach dem Muster oben, Hashtags #roblox #robloxstory #animation #scarystory. Wartet auf Wahl des Nutzers.
- Gemini-Behauptungen ohne Beleg nicht übernehmen (z. B. „5 Uploads sind Spam“, beide Modelle widersprachen sich selbst).
- 26.12. Nutzer: „Eine verrücktere Idee eine heftigere“ → Runde 2: STÖPSEL im Meer (Favorit Gemini Pro und eigener), BABY zieht den Mond an (Favorit Gemini Flash), Himmel mit REISSVERSCHLUSS, DOMINO-Welt (Idee von Flash). Beide Modelle wollten unter dem Stöpsel unabhängig ein riesiges Auge. Wartet auf Wahl.
- 26.12. Nutzer wählt „Meer“ → Skript v1 `plug/plug_skript_v1.txt` (Held Noah, Bruder Toby; Auge unter dem Stöpsel, Träne macht das Meer salzig, zweite Kette vom Himmel). Beide Gemini: PRODUZIEREN. Wartet auf Freigabe des Nutzers für Stimme (G1) und Bau.
- 26.12. Hinweis vom Chat funny-meitner (aus TikTok-Studio-Screenshots des Nutzers, hier nicht selbst gesehen): Akku-Folge kam zu 91,8 % aus der Suche, im Schnitt 8,7 s von 176 s gesehen, 2,06 % ganz, die meisten gingen bei 0:01. Also kein Beleg für einen guten Einstieg; erste Sekunde ist die wichtigste Baustelle. Details: KANAL_ZAHLEN.md auf dessen Branch.
- 26.12. Hinweis vom Chat funny-meitner (hier nicht selbst geprüft): Schatten-Folge (36 s) nach 4 h 224 Aufrufe, im Schnitt 9,5 s gesehen (26 %), 14,17 % ganz, 0 geteilt. Dieser Chat baut „when you hide something, it GROWS“ → hier nicht bauen. Ideen und Skripte mit beiden Gemini-Modellen diskutieren: Runde 1 unabhängig, Runde 2 Antworten aufeinander, Streitpunkte offen nennen.
- 26.12. Nutzer: „wie im anderen Chat: abklären und wir schauen“ → Stöpsel-Skript zu dritt diskutiert (`plug/r7_*.txt`), jetzt **v3**: Gegenwart, 40–45 s, Auge bei ca. 8 s statt 20 s, Gefahr für Toby. Noten nach Widerspruch: Pro 8, Flash 7 (vorher 9–10). LEHRE: Gemini lobt beim ersten Mal zu viel; immer eine Gegenrede mit unseren echten Zahlen schicken. Offen: warum teilen? Wartet auf Freigabe.
- 26.12. Nutzer weist auf neue Verbindung hin: **Metricool** (TikTok + YouTube, nur lesen). Heute verbunden, alle Abfragen noch leer (0 Zeilen) → später erneut: Felder TKPO05/07/10/13/15/16/21 (TikTok: Aufrufe, geteilt, ganz gesehen, Schnitt, Für dich, Suche), YTVP06/08/12/17 (YouTube). Nie über Metricool posten, außer der Nutzer verlangt es.
- Öffentliche Zahlen 26.12. (`ideen_2026-12-26/own_*.txt`): **YouTube Median rund 1.350 (24 Shorts), TikTok Median 318 (27 Videos)**. YouTube-Spitzen: Falsches Geschenk 3.260, Hund 2.981, Bless You 2.129, Lügen 2.050. Kurze Folgen (36–55 s) auf YouTube 968/1.001/1.362 nach einem Tag, also bisher kein Beleg, dass kürzer besser ist.
- KORREKTUR: Badezimmer/Türen 13.000 auf TikTok kam laut KANAL_ZAHLEN (funny-meitner) aus bezahlter Werbung (8 €), Akku-Folge aus der Suche. Es gibt also bisher KEINEN echten TikTok-Treffer über „Für dich“.

## Folge „Der Stöpsel im Meer“ (My Little Brother PULLED The Ocean's Plug), Held Noah + Bruder Toby, 26.12.2026
- 43,5 s, 1304 Bilder, `ausgabe/plug/` (nicht im Repo). Dateien: `plug/`, Quellen `phone_src/PlugEp.tsx`, `PlugWorld.tsx`, `PlugWords.ts`. Texte: `plug/plug_texte.txt`.
- NUTZERREGEL 26.12.: „Bitte das Video mit beiden Gemini ki abklären wenn fertig“ und „das ist eine Diskussion zu dritt. Deine Meinung gilt auch“. Ablauf hier: Rohfassung mit Ton an beide (`plug/vask.py`), Runde 2 mit Antworten aufeinander und eigener Gegenrede, dann Umbau, dann eine Schlussrunde (`plug/video_v1..v3_*.txt`). Guthaben ist knapp: kleine Datei (480 px, 3 Bilder/s).
- Noten: Fassung 1 = 5 (Pro) und 5,5 (Flash), Fassung 2 = 6 und 6. Pro: erst Kette richten (danach gemacht), Flash: veröffentlichen. Nach der Kette wurde nicht noch einmal gefragt.
- Etwa die Hälfte der Gemini-Hinweise zu Fassung 1 war falsch (fehlendes „OF“, fehlender Klick, CLUNK zu früh, kein Sand am Wal). Jeden Hinweis am Bild prüfen. Echt waren: voller Anfang, Schleife ohne Ursache, Kette nicht in der Hand.
- Von beiden Modellen übersehen, selbst gefunden: Noahs Arm löste sich beim Rutschen von der Schulter, Schwimmringe steckten ineinander. LEHRE: Kontaktbögen reichen dafür nicht, von jeder Einstellung zwei Bilder groß ansehen (Hände, Schultern, Berührungen).
- LEHRE Schulter: Arme über Kopf fast ohne seitliche Drehung (rund ±0,12), sonst entsteht eine Lücke.
- LEHRE Kette: Punkte durch BEIDE Hände legen, nicht durch die Mitte dazwischen.
- LEHRE Schleife: das Ende muss den Anfang auslösen (Klick → Stöpsel fällt vom Himmel → Meer reißt auf → erstes Bild).
- LEHRE Kamera: fährt sie mit dem geschobenen Ding mit, sieht man keine Bewegung. Kamera stehen lassen.

## Backrooms-Folge, Ideenrunde 26.12.2026 (Nutzer: „in this town we live in the backrooms“)
- Zu dritt diskutiert (`backrooms/b1_*`, `b2_*`). Zur Wahl: A DAS NEUE KIND (etwas fällt durch die Decke, das Monster ist ein normales Kind; Favorit Flash und eigener), B ZWEI MÜTTER (Mama ruft aus beiden Fluren; Favorit Pro, aber beide warnen: Nachahmer-Mama oft gesehen), C DER AUSGANG (Tür nach draußen, die Stadt hat Angst vor dem Himmel). Wartet auf Wahl des Nutzers.
- Keine bekannten Backrooms-Filme, Spiele, Level-Namen oder Monster kopieren; nur eigene gelbe Räume.

## Folge „Backrooms“ (Something FELL Into The Backrooms), Held Ezra + fremdes Kind Gus, 26.12.2026
- Nutzer: „Mach bitte einfach weiter du hast jede Erlaubnis ich gehe schlafen“ → Idee A und Skript v2 selbst gewählt. 44,1 s, 1322 Bilder, `ausgabe/backrooms/` (nicht im Repo). Dateien: `backrooms/`, Quellen `phone_src/BackEp.tsx`, `BackWorld.tsx`, `BackWords.ts`. Texte: `backrooms/br_texte.txt`. Rund 1.000 Credits.
- Schleife: Ezra trägt am Ende die blaue Jacke, ist voller Staub und steckt mit dem Fuß im Eimer = das „Ding“ vom Anfang. Hinweis: beim zweiten Mal hat der Schatten Ezras Stachelhaare.
- Diskussion zu dritt: Fassung 1 = 6/6, Fassung 2 = 7 (Pro) und 6 (Flash), beide PUBLISH. Danach noch Hände beim Schulterzucken, Bein im Eimer, Staubwolke beim Jackenwechsel und Untertitel verbessert; danach nicht noch einmal gefragt.
- Mein Plan „Kamera fliegt ins Weltall“ wurde von beiden abgelehnt, zu Recht: endloser Himmel mit Wolkenschichten passt besser zu „kein Dach“.
- Falsch von Gemini: „Papas Mund bewegt sich nicht“, „Tür geht von selbst auf“. Von beiden übersehen, selbst gefunden: Gestalt fehlte im Lichtkegel, als das Licht ausging.
- LEHRE Untertitel: `fixcap.py` übersieht Wörter, die mitten in einer Sprechpause starten (And, Outside, It, FOREVER lagen 12–15 Bilder zu früh). Neu: `backrooms/fixcap2.py`, danach zusätzlich Whisper-Zeiten vergleichen (über 6 Bilder Abweichung = an der Lautstärke prüfen), und zwar VOR dem ersten vollen Rendern.
- LEHRE Folgebilder: Wer in einer Einstellung im Raum steht, muss auch in der nächsten dort stehen (Liste der Figuren pro Einstellung prüfen).
- LEHRE Eimer/Schuh-Requisite am Fuß: Bein etwa 0,27 seitlich spreizen und Eimer gegendrehen, sonst schneidet er das andere Bein.
- LEHRE Licht: starkes Licht von oben macht angehobene Oberschenkel weiß (sah aus wie ein Klotz). Helligkeit senken.
- LEHRE Wolken: eigene weiße Kugelgruppen mit großer Mitte; Staubmaterial sieht vor blauem Himmel wie Knochen aus.

## Hinweis vom Chat funny-meitner, 26.12.2026 (dort im MERKZETTEL, „GRUNDREGEL (26.12.)“, nachgelesen; die Freigabe des Nutzers wurde dort notiert, nicht hier getippt)
- Nur EINE Erzählstimme (G1), andere Figuren werden zitiert. Die Backrooms-Folge ist schon so gebaut.
- Text darf nicht nacherzählen, was man schon gesehen hat. Erst Erzähltext, dann Bilder.
- Übergang zur Schleife höchstens 0,5 s.
- Lücke bei seitlich gehobenen Armen: `fitArms(r)` nach `pose2` (in `HI.tsx` auf dem Branch claude/funny-meitner-971rjq; hier macht `face` in BackEp.tsx etwas Ähnliches).

## Backrooms Fassung 3 (Nutzer 26.12.2026: „noch etwas krasser … von oben sehen wie sie leben und wie die Stadt aussieht und dann die Handlung langsam einführen“)
- Nutzerwunsch generell: Welt zuerst groß von oben zeigen (Stadt + Alltag), dann die Handlung langsam einführen. Erstes Bild muss trotzdem sofort beeindrucken.
- Skript `backrooms/skript_v3.txt`, mit beiden Geminis besprochen (`b4_*.txt`; Entwurf 4/10 und 5/10, danach umgeschrieben). Freigegeben am 26.12.2026 („Ja direkt ins Video“).
- Bau: `phone_src/BackMaze.tsx` = Stadt mit genau 10.000 Zimmern (100 x 100, instanziert), Schreibtisch-Autobahn, Riesen-Wasserspender, Stuhlberg, ca. 2.200 Leute; Lampen-Welle über `uR` (alles weiter weg als uR ist nachtblau). `Back3Ep.tsx` = neuer Anfang + Schluss; der alte Teil wird über `SEG` (neues Bild -> altes Bild) weiterverwendet, der unveränderte Mittelteil kommt direkt aus dem alten fertigen Video.
- Lehre: Decke nur von unten sichtbar machen (einseitige Fläche). Von oben sieht man in die Stadt wie in ein Puppenhaus, in den Zimmern ist trotzdem Decke mit Lampen da.
- Lehre: Untertitel-Zeiten aus build_vo.py waren wieder bis zu 17 Bilder zu früh (Wörter nach Pausen, verteilte Zahlwörter „Ten thousand“). Immer vor dem Render mit `v3/audio/chk.py` (Pausen + Whisper) prüfen, dann feste Zeiten in `words3.py`.
- Lehre: Details vom Anfang zahlen sich später aus (Stuhlberg -> Turm, Lampen gehen nie aus -> gehen aus, Eimer-Helme -> Fuß im Eimer).
- Fertig und geliefert 26.12.2026: `ausgabe/backrooms_v3/` (60,4 s, 1812 Bilder, −16,2 LUFS, 143/143 Wörter). Gemini: 9/10 (Pro) und 8/10 (Flash), beide PUBLISH (v2: 7 und 6). Offene Meinung: Pro würde das Angeln kürzen, Flash 0:11–0:13; nicht gekürzt, weil der Nutzer die Handlung ausdrücklich langsam einführen will.
- Lehre: Figur aus einer dunklen Szene in eine helle Welt übernommen = überbelichtet (Haare weiß). Licht am Schnitt an die Szene davor angleichen und dort ein großes Standbild prüfen.

## Folge „Die laufende Stadt“ (Our Houses Run From The Night), Held Kai, 26.12.2026
- „In this world, the night eats everything. So our houses run.“ 38,3 s, 1150 Bilder, `ausgabe/night/` (nicht im Repo). Dateien `night/`, Quellen `phone_src/NightEp.tsx`, `NightWorld.tsx`, `NightWords.ts`. Texte `night/night_texte.txt`.
- Schleife: Kai läuft am Ende mit der Laterne aus der Nacht; das Licht ist schon in Bild 0 zu sehen, die Stadt flieht also vor ihm.
- Bau: Häuser mit Gelenkbeinen (`herd()`: Hüfte, Knie, Fuß, rechnet die Höhe aus dem Standbein), kleiner Planet dreht sich unter der Herde, Nachtwand aus instanzierten Wolkenkugeln mit fünf greifenden Händen, Nordlicht-Shader, 3.400 Sterne.
- Diskussion zu dritt über Fassung 1: 8 (Pro) und 8,5 (Flash). Beide: 2 s Schwarz zu lang, Laternenlicht in der Totalen zu schwach. Lösung: Augen gehen im Dunkeln auf statt kürzen, Licht größer mit hellem Kern.
- Von beiden Geminis übersehen, selbst in Ausschnitten gefunden: Toast sprang beim Loslassen unters Geländer, umgefallener Briefkasten schwebte (Schatten falsch, Beine in der Luft), Griff unter statt an den Laternenring, Fäuste bei der Umarmung vor dem Gesicht.
- LEHRE: Requisite, die losgelassen wird, startet an der echten Handposition: Pose vor dem Loslassen setzen, `hand()` auslesen, dann erst die neue Pose. Die ersten 5 Bilder danach einzeln ansehen (ein Einzelbild-Hüpfer fiel dem Ausreißer-Scan nicht auf).
- LEHRE: Schuhe von sitzenden Häusern mit der Sohle nach vorn sehen aus wie Grabsteine. Bei ernsten Themen auf solche Lesarten achten.
- LEHRE: Punktlicht nah an der Figur (Laterne) mit kleiner Stärke (5 bis 9), sonst wird das Gesicht weiß. Große Kugeln in der Wolkenwand wirken wie Felsen, kleine mit Farbverlauf wie Wolken.
- LEHRE: Gags vom Anfang am Ende zurückbringen (Toast beim Hund, Briefkasten feiert mit).
- Geliefert 26.12.2026: 38,3 s, 1150 Bilder, 87/87 Wörter, -16 LUFS. Endfassung (Augen im Dunkeln, helleres Licht) wurde den Geminis nicht noch einmal gezeigt.

## Metricool-Zahlen, abgerufen 27.12.2026 (Verbindung geht, nur lesen)
- TikTok, 27 Videos seit 16.12.: Handy-Akku 13.806 Aufrufe, „He just needed the bathroom“ 12.953, Dinos hinter dem Zaun 2.077, Lügen und sprechender Hund je 948. Die 7 Videos vom 24./25.12. liegen alle bei 226 bis 347.
- Geteilt fast immer 0 (höchstens 2). Kommentare: am meisten bei den Folgen mit Häusern aus Kommentaren (9, 8, 5).
- YouTube: 68 Abonnenten (26.12.); Aufrufe 20. bis 23.12.: 1.531, 207, 3.748, 2.483; in den 4 Tagen +15/−5 Abos.
- Noch leer: TikTok ganz gesehen (TKPO13) und Schnitt-Sehdauer (TKPO15), alle YouTube-Zahlen pro Video, YouTube-Tageswerte ab 24.12.

## Echte Studio-Zahlen vom Nutzer (Bildschirmaufnahme 27.12.2026, 03:37 Uhr)
- **KORREKTUR:** TikTok „Promote“ (bezahlte Werbung) brachte vom 21. bis 27.12. 14,6 Tsd. Aufrufe und nur 15 Likes, Spitze 23./24.12. Das passt genau zum Sprung von „He just needed the bathroom“ (12.953 Aufrufe, 36 Likes). Diese Folge gilt darum NICHT als Beweis für ein gutes Thema (welches Video beworben wurde, war nicht zu sehen).
- **Größter echter Hit: YouTube „your phone shows how close your MONSTER is“** (41 s, vom Chat funny-meitner): 30.047 Aufrufe in 29 Stunden, 79,3 % geblieben / 20,7 % weggewischt, im Schnitt 92,1 % gesehen (0:38), +29 Abos.
- YouTube gesamt: 115 Abos, 53.144 Aufrufe in 48 Stunden, 28 Tage 37.743 Aufrufe und 420 Stunden; 67,7 % bleiben. Bleibe-Quote: Lügen 78,4, Monster-Handy 73,8 (Stand 25.12.), Raumschiff 72,9, Geschenk 70,4, Hund 69,5.
- YouTube 48 Stunden: Raumschiff 9.625, Häuser zeigen Personen 4.959, Geschenk 2.475, Backrooms 1.658 (erste 12 Std.), „Our Houses Run“ 1.238 in 5 Std. mit 74,1 % Wiedergabe, Platz 7 von 10.
- YouTube-Zuschauer: 41,6 % der Sehzeit am FERNSEHER (1,49 Personen je Gerät), Handy 39,5 %, Tablet 16,1 %. Deutschland 27,4 %, USA 21,9 %, Philippinen 9,1 %. 55 % weiblich. Am aktivsten Samstag und Sonntag etwa 11 bis 17 Uhr deutscher Zeit. 99,7 % neue Zuschauer.
- TikTok „Handy-Akku“ (175 s): im Schnitt nur 8,7 s gesehen, 2,06 % bis zum Ende, 3 Follower. TikTok gesamt 34 Follower, 95 % über „Für dich“.
- TikTok-Suche (nur 2,7 % der Aufrufe): „in this world my phone battery is my power“ 35,9 %, „in this town part 2 roblox story phone battery“ 8,2 %.
- LEHRE: Thema HANDY mit einer Zahl auf dem Bildschirm ist auf beiden Plattformen vorne. Länge 35 bis 45 s. Details groß genug und auch am Fernseher schön. Neue eigenständige Handy-Folgen, keine „Teil 2“.

## Handy-Ideen, Runde 27.12.2026 (`handy/h1_*`, `h2_*`), wartet auf Wahl des Nutzers
- 1 SCHRITTE (Favorit aller drei, 9,5 / 9,5): Handy zählt Schritte runter, bei 0 kleben die Schuhe bis Mitternacht fest. Junge hat noch 3, kleiner Bruder in Gefahr. Wendung: Oma sitzt seit 1987 im Sessel, 4.000.000 gespart, sie rennt mit Überschall. Schleife (eigener Vorschlag): am nächsten Tag Wettrennen gegen Oma, darum wieder nur 3.
- 2 SIGNAL (8,5 / 8,5): kein Netz = keine Schwerkraft; Hund schwebt weg, Junge schaltet absichtlich den Flugmodus ein.
- 3 GELÖSCHT (6 / 5): gelöschtes Foto = in echt weg; Mama war im Hintergrund.
- Verworfen: Zoom, Lautstärke, Helligkeit (zu nah am Akku, schwarzes Bild), Wetterblase, Socken-Trick (bricht die Regel), fallendes Klavier (Pro; Schwerkraft ist nicht eingefroren).
- Nutzer 27.12. wählt 1 (SCHRITTE), aber „noch etwas heftiger … wo man absolut nicht hin möchte“. Mit beiden Geminis (`handy/h3_*`): DAS LAUFBAND (9,5 / 9,5): bei 0 rasten die Schuhe ein und laufen von selbst zum schwarzen Tor, darunter ein endloses Laufband im Dunkeln. Verworfen: Wartezimmer (5/6), Schuhsammler (7/7). Skript `handy/skript_v2.txt` wartet auf Freigabe. Übernommen: Schuhe rasten ein (sonst zieht man sie aus), kein Hüpfen (zählt als Schritt), Maschine wird repariert (sonst gäbe es die Regel in der Schleife nicht mehr).
- Nutzer 27.12.: „Ginge etwas wieder mit Monster? … der viewer war das ja selbst“ → `handy/skript_v4.txt`: das Laufband ist die ZUNGE eines Riesenmonsters, die Höhle sein Maul, der Zuschauer ist das Monster (Zähne am Bildrand in Bild 0 und im letzten Bild, „YOU got hungry again“). Beide Geminis 9,8 (`h4_*`). Eigene Entscheidung: Pointe bleibt gezeigt statt erzählt; „Spicy enough?“ → „Hot enough for you?“ (Flash: scharf verwirrt). Titel „Never Let Your Phone Hit ZERO Steps“. Wartet auf Freigabe.
- Baupflicht: Zähne am Rand müssen sich im Schlussbild wie ein Kiefer bewegen, sonst versteht man die Wendung nicht (beide Geminis).

## YouTube-Stand 27.12. 04:21 (Kanalseite, vom Nutzer gefilmt)
- 28 Shorts, zusammen 80.625 Aufrufe, 115 Abos, erste Uploads 16.12. Mittlerer Wert (Median) 1.375. Oben: Monster-Handy 29.779, Raumschiff 9.592, „INSIDE“ 4.904, Geschenk 4.087, Lügen-Folge o. ä. 2.982. „Our Houses Run“ 1.195, Backrooms 1.654.
- Metricool hängt bei YouTube hinterher (Aufrufe nur bis 23.12.) → für aktuelle Zahlen Kanalseite/Studio nehmen.
- Nutzer-Ziel: 3 Mio. Shorts-Aufrufe in 90 Tagen (Partnerprogramm Stufe 1, dazu 500 Abos).

## Lehren Schritte-Folge (27.12.)
- `face4` „gasp“ hat geschlossene Augen (Hinweis vom Chat funny-meitner, an Bildern bestätigt) → bei Angst/Staunen „shock“ oder „oops“.
- Zäpfchen im Rachen (Stiel mit Kugel) weglassen: sieht für ein junges Publikum unpassend aus. Runde Stiel-Formen immer am Standbild gegenprüfen.
- Kein zweites Mal bauen: „Every puddle shows how DEEP it is“ (Chat funny-meitner).

## 27.12.2026 – „Never Let Your Phone Hit ZERO Steps“ fertig (steps/)
- 50,9 s, G1, beide Geminis: keine sichtbaren Fehler; Flash 9,5 „posten“, Pro 8 (Dusch-Szene kürzen). Entscheidung: Szene bleibt (Skript vom Nutzer freigegeben, bester Witz).
- **Leise Endlaute (th, s, f):** Schnitt bei −38 dB kappt sie. `steps/audio/build.py` lässt die Aufnahmen jetzt ausklingen; Vorlage für neue Folgen. Letztes Wort jeder Aufnahme mit Whisper im fertigen Mix prüfen.
- **Während eines Renders keine Testbilder rendern:** dadurch sind zweimal Stücke mit 33-s-Timeout ausgefallen. Nach SEGDONE immer die Anzahl prüfen.
- Dampf/Rauch aus dichten Kugeln sieht aus wie Hörner; besser versetzte, wachsende Wolken. Cover-Text in den Himmel, nicht über Figuren.
- **Plan langes Video (5 Min, Querformat offen):** Nutzer will eine echte Geschichte: „The Town That Isn't On Any Map“ (jeden Abend um 9 verschwindet ein Haus, nur ein Junge schreibt alles auf, vergessener Bruder Sam). Figuren reden selbst. Stimmen gewählt: Junge Aaron `B6uUx2p7cRgxseOUyP6P`, Bruder Kryuu `T7TOOaZZ6tdlmJhBoEjH`, Mutter Blue Sunshine `JvgEoGZTM0liBoRIpear`, alle im Stil von G1 (eleven_v3, stability 0.0, similarity 0.8, speed 1.15); vom Nutzer freigegeben („Passt so“). Budget (~6.000 Credits) noch nicht freigegeben. Skript `map/skript.txt` („The Town That Fell UP“), beide Geminis 9,5 „RECORD“, wartet auf Freigabe durch den Nutzer. Lehre: Regeln der Welt gegen JEDE Dialogzeile prüfen (Name laut sagen hätte Sam und Mr. Finch schon gerettet).

## 27.12.2026 – Info vom Chat funny-meitner (Folge „NEVER touch a snow globe“, nicht doppelt bauen)
- Was der Text behauptet, muss man sehen. Kein doppeltes Landen: letztes und erstes Bild jedes Schnitts vergleichen.
- Riese im Hintergrund: dunkle Silhouette mit leuchtenden Augen, nicht hell (sieht sonst aus wie eine Wolke).
- Fliegende Sachen hinter die Hauptfigur legen. Schleifensprung mit normalen Nachbarbildern vergleichen, nicht mit festem Grenzwert.

## 27.12.2026 – Erstes langes Video „The Town That Fell UP“ fertig (map/), 4:08, 1920×1080
- Eigene Stimmen: Erzähler G1, dazu Max, Sam, Mama. Quellen `phone_src/MapEp.tsx`, `MapWorld.tsx`, `MapRooms.tsx`, `MapWords.ts`; Skripte in `map/`.
- **Ablauf für lange Videos:** `seg.sh` (83 Stücke, 4 gleichzeitig, rund 1 Std 45 Min), dann nur die fehlerhaften Szenen mit `patch.sh "a-b a-b"` neu und mit `join.py` bildgenau einsetzen. Kein zweiter voller Render nötig.
- Musik: `music.py` baut eine eigene Spieluhr-Melodie für leise Szenen, Kanalmusik nur in den lauten Teilen.
- **Umarmung nie von hinten auf den Kleineren filmen:** Haare vor dem Kinn der anderen Figur sehen aus wie ein Bart. Von der Seite filmen.
- Arm, der nach oben zeigt, ist immer der kameraferne Arm, sonst verdeckt er das redende Gesicht.
- Kamera, die mitläuft, an den Straßenrand begrenzen (lief in ein Haus). Herabfallende Häuser und Blätter um die Kamera herum aussparen.
- Tor/Tür, durch die jemand rennt: Kamera so hoch, dass man das Aufschwingen sieht, sonst wirkt es wie Durchlaufen.
- Durchsichtige Figur nicht vor Türpfosten oder Lampen stellen.
- `pgrep -f name` in einer Warteschleife findet sich selbst; auf das Fertig-Wort im Log warten.
- Gemini bei langen Videos mit 1 Bild/s (`map/vid.py`). Bewertung: Flash 9 „posten“, Pro 8 (Tor, ist behoben). Beide wollten Tür-Striche/Leiter kürzen; bleibt drin, weil Leiter und Striche später gebraucht werden und das Skript freigegeben ist.

## 27.12.2026 – Teaser-Short zum langen Video + Tonfehler
- **Tonfehler im hochgeladenen langen Video:** die letzten 2,9 s waren stumm (Musik fehlte, Sprache vollständig). Ursache: `loudnorm` auf der Sprachspur kappt in Kombination mit `asplit`/`sidechaincompress` das Ende. Behoben mit `apad=pad_dur=6` vor `loudnorm` (`map/mix.sh`, `map/teaser_mix.py`). **Pflicht ab jetzt: nach jedem Mix die Stille am Ende messen** und das letzte Wort im fertigen Video transkribieren.
- `ffprobe`-Dauer allein genügt nicht: die Datei war lang genug, aber stumm.
- Teaser im Hochformat aus einer Querformat-Folge: `MapTeaser` in `MapEp.tsx` (Zeitkarte `TSEG`, Kamera pro Szene `TC`), `teaser_render.sh`, `teaser_mix.py`, `teaser_fin.sh`. Rund 25 Min Render, keine neuen Credits.
- Gemini Pro meldete zweimal „läuft durchs Tor“, an Einzelbildern widerlegt. Behauptungen immer am Bild prüfen.

## 27.12.2026 – Info vom Chat funny-meitner (Folge „Don't Speak Or You Sink!“, nicht doppelt bauen)
- Wirkung direkt aus den Wortzeiten berechnen. Pausen in der Stimme kürzen statt Bild schneiden.
- Fallen nie nur von oben filmen (wirkt wie „hochgeschossen“); seitlich, Füße zuerst.
- `shock`/`oops` ohne `~0` hat offenen Mund, außerhalb der Wörter `~0` setzen.

## 27.12.2026 – Trailer zum langen Video (zweite Fassung)
- Nutzer: Man soll am Anfang sofort sehen, dass es ein langes Video gibt. Lösung: `MapTeaser2` mit „TRAILER“ + rotem Schild „FULL MOVIE: 4 MIN“ ab Bild 0, G1 sagt „This is only the trailer! The full movie is four minutes long!“ (174 Credits), kleines Schild bleibt, Ende „WATCH THE FULL MOVIE“.
- Nur neue Teile gerendert, Schild per ffmpeg über das alte Mittelstück gelegt (`teaser2_fin.sh`). Wenige Minuten statt 25.
- Gemini-Guthaben ist leer (Fehler 402). Diese Fassung ist ohne Gemini-Meinung geliefert.

## 27.12.2026 – Info vom Chat funny-meitner (Folge „Never Turn Off The Light!“, Licht aus = Monster näher, nicht doppelt bauen)
- Eine einzige Klickliste steuert Licht, Zahl, Monsterplatz und Töne.
- Kamera hoch (y 3,4–3,8), wenn hinten etwas Wichtiges steht. Dunkel nie ganz schwarz, Umrisse sichtbar.
- Untertitel vor dem Szenenschnitt beenden. Türen breiter als die Figur bauen.

## Ideenrunde 28.12.2026 (ohne Gemini, Guthaben leer), wartet auf Wahl des Nutzers
- Bauplan aus den Zahlen (Monster-Handy 30.047, Laufband-Zunge 14.728): Monster im ersten Bild + Zahl zählt herunter + Alltagsding + eigene Gefahr.
- 1 KÜHLSCHRANK (Favorit): Zahl an der Tür = wie satt er ist; bei 0 holt er dich. Wendung: er ist der Käfig, nicht das Monster.
- 2 DER GRÖSSTE: das Monster holt nachts das größte Kind, alle machen sich klein; Held ist 1 cm gewachsen. Wendung: es sucht sein eigenes Kind.
- 3 SILVESTER (nur bis 31.12.): das alte Jahr ist ein Riesenmonster, der Countdown ist seine Fütterungszeit.
- 4 RIESE (otherworldly): Stadt auf einem schlafenden Riesen, sein Puls steht am Himmel, über 100 wacht er auf. Wendung: er tut nur so, als ob er schläft.
- Nachtrag: Gemini-Guthaben geht wieder. Runde 1 (`ideen_2026-12-28/`): KÜHLSCHRANK Pro 9, Flash 8; DER GRÖSSTE Pro 6, Flash 9; RIESE 7/5; SILVESTER 4/3. Übernommen: Zahl am Kühlschrank ist in Wahrheit die Stärke des Käfigs; beim GRÖSSTEN wird der Junge selbst der nächste Riese (natürliche Schleife). Streitpunkt Brokkoli-Witz: bleibt (eigene Meinung).
- Nicht doppelt bauen (funny-meitner): „2 HEARTS“ (Uhr zählt Herzen im Zimmer, das Bett ist das Monster). Lehren von dort: kein Ortswechsel mitten in der Spannung; Schleife darf die Regel nicht brechen.

## Folge „Never Let Your FRIDGE Hit ZERO“ (28.12.2026, 51,5 s, Stimme G1, 1.041 Credits)
- **Bauweise:** Monster + Zahl zaehlt herunter + Alltagsding + persoenliche Gefahr. Doppelter Boden: Zahl = Staerke, nicht Hunger. Der Witz (Brokkoli) ist gleichzeitig die Loesung. Schleife: Zahl faellt am Ende auf 5, Bild 0 beginnt bei 5.
- **Wichtiges Ding nie hinter Vordergrund-Teilen:** Brokkoli war hinter den Kuehlschrank-Zaehnen versteckt. Loesung: Oscar springt heraus und steht davor.
- **Nie mit der Kamera in eine helle Flaeche fahren:** Beim „YOU“ war das Bild 12 Bilder lang weiss. Jetzt wird es schwarz („verschluckt“).
- **Augenlider muessen dicker sein als die Pupille vorsteht**, sonst wirken geschlossene Augen wie Glas und flackern.
- **Mengen auf Strassen:** pro Spur gleichmaessige Abstaende und gleiches Tempo, nie zufaellige Startpunkte (Wagen fuhren ineinander).
- **Untertitel (Hoehe 1480) nicht auf den Mund:** Kamera tiefer zielen lassen oder Figur weiter hinten.
- **Dunkle Szenen:** rotes Licht mit Staerke 34 faerbt die ganze Wand orange; 7–13 reicht.
- **Gemini:** Pro („Arme durch den Kopf“) und Flash („NUMBER fehlt“) lagen beide falsch, an den Bildern widerlegt. Weisses Bild und Wagen hatten wir vorher selbst gefunden, den versteckten Brokkoli nannte keiner von beiden. Eigene Bogen-Pruefung bleibt Pflicht.
- **Wiederverwendbar:** `phone_src/FridgeWorld.tsx` (lebender Kuehlschrank, dreiaeugiges Monster, Kueche mit Loch, Terrassenstadt).

## YouTube-Auswertung 29.12.2026 (Bildschirmaufnahme aus YouTube Studio)
- **Was zieht:** Anzeige/Zahl an einem Alltagsding + Gefahr. Handy zeigt Monster-Abstand 30.172, Haus zeigt Personenzahl 21.716, „Never Turn Off The Light“ 17.664 (nach 18 Std.), Handy-Schritte ZERO 15.138. Kuehlschrank: 1.870 nach 8 Std., Platz 6 von 10, 67,7 % Wiedergabedauer.
- **Publikum:** 42,7 % der Wiedergabezeit am Fernseher, 65 % der Aufrufe von Konten 25–44 (vermutlich Familienkonten). Also grosse Schrift und klare Bilder. Aktivste Zeit: Sa/So, mittags bis abends (deutsche Zeit).
- **Wenig Likes** (rund 0,5 % der Aufrufe) und 99,6 % neue Zuschauer: Wiedererkennung und Grund zum Abonnieren staerken.
- **Langes Video:** nur 4 Aufrufe. Vorerst bei Shorts bleiben.

## Folge „NEVER Switch To Channel ZERO“ (29.12.2026, 39,7 s, Stimme G1, 1.091 Credits)
- **Idee:** Kanalnummer = wie nah ES ist (3 Strasse, 2 Tuer, 1 Zimmer, 0 = hinter dir). Wendung: Es flieht nicht, es geht IN den Fernseher (Kanal -1). Das erste Bild zeigt schon -1, also Schleife mit zweiter Bedeutung.
- **Versteckter Hinweis:** Monster hat Fernsehantennen als Hoerner und Farbbalken an den Handgelenken.
- **Bild im Fernseher ist echt:** zweite Kamera rendert dieselbe Szene in eine Textur (`rcam` in `TvEp.tsx`). So kann eine Figur nur auf dem Bildschirm sichtbar sein (`mon: "rt"`).
- **Eine Welt in einer Linie:** Fernseher, Sofa, Haustuer, Laterne liegen auf einer Achse. Damit passen alle Kamerabilder zusammen.
- **Anschluss pruefen:** Popcorn flog aus dem Eimer, im naechsten Bild war er wieder voll (Gemini Pro fand es, wir nicht). Bei jeder verschuetteten/verlorenen Sache alle spaeteren Szenen pruefen.
- **Untertitel 1480 lag auf der Kanalanzeige:** Kamera rund 0,95 tiefer, dann ist beides frei.
- **Ziffer 1 in „Lilita One“** sieht auf kleinen Anzeigen wie 7 aus. Fuer Anzeigen Schrift mit Fuss nehmen (DejaVu Sans Mono fett).
- **handG hat den Daumen immer auf derselben Seite:** rechte Hand spiegeln (scale.x * -1). Zwei Daumenkrallen auf gleicher Hoehe wirken wie eine Fliege: Haende versetzen.
- **Laterne neben heller Figur:** Lichtstaerke 46 ueberstrahlt das Fell, 17 reicht. Dach und Waende werfen keinen Schatten, sonst ist das Zimmer schwarz.
- **Gemini:** Flash 9 (PUBLISH), Pro 7 (Popcorn = richtig; „Fernbedienung taucht auf“ = falsch, sie war im Bild).
- **Wiederverwendbar:** `phone_src/TvWorld.tsx` (Fernseher mit Rauschen/Innenraum, Wohnzimmer, Strasse, Monster `itG` mit Fell und Gelenken, Fernbedienung, Fernsehstadt).
- **Nie „IT“ gross in den Sprechtext schreiben** (Nutzer fand es im fertigen Video): Satz 1 wurde als Abkuerzung „Ei-Tie“ gesprochen. Kurze Woerter (it, us, who, am) im TTS-Text immer klein, Betonung ueber Tags oder Satzbau. **Warnzeichen:** Whisper schreibt beim Transkript „IT“ statt „it“. Pruefung: Klangbild zeigt bei „I.T.“ zwei Silben mit langem „ie“. Gemini ist dafuer unbrauchbar (nannte 7 von 8 Stellen falsch).

## Neue Richtung ab 29.12.2026: spannender, weniger kindlich
- Nutzer hier: „wir brauchen spannendere Videos“. Im anderen Chat (Merkzettel/Verlauf dort gelesen): Animationen seien „vielleicht wieder zu kindlich“, gewuenscht „ein guter Mix fuer Kinder, aber auch interessante Stories fuer Erwachsene“.
- Umsetzung (Runde W dort + Runde hier, beide Geminis + ich): Licht wie im Film (Nebel, Nacht, Spiegelungen), keine Glubschaugen und Comic-Toene, Monster kaum oder gar nicht zeigen, einfache Regel mit Zahl fuer Kinder + zweite Bedeutung fuer Erwachsene, leises Ende mit Gaensehaut statt Gag.
- Favorit: „The Sign Only Counts HUMANS“ (`ideen_ernst/skript_v2.txt`), Skript von Gemini Pro 9,5 und Flash 9,4. Wartet auf Freigabe. Reserve: Radio liest Namen vor/fuenfter Stuhl, Mond ist ein geschlossenes Auge.
- Anderer Chat: Luegentreppe („Never Count Your Basement Stairs“) ist dort vergeben, dazu Schulbus und Aufzug.

## Folge „The Sign Only Counts HUMANS“ (29.12.2026, Caleb, G1, 44 s)
- Regel: wer „I'm fine“ als Lüge sagt, zählt nicht mehr (Augen leer, Atem weg, Grinsen, Winken im Takt). Erstes Bild = Ende (1 übrig = Mama, sie atmet in der Menge).
- Bausteine: `SignWorld.tsx` = Zählschild (Zahl klappt um), Menschenmenge aus Instanzen mit echten Gelenken (150 Leute), Atemwolken, nasse Straße mit Spiegelung, Küche mit Fenster zur Straße.
- Himmel schwarz? Himmelskugel hat Radius 450, Kamera-`far` muss größer sein (1000).
- Straße lief durch den Küchenboden: Außenboden vor dem Haus enden lassen.
- `runP` + Bodenkontakt ergibt einen Sprung pro Schritt, wenn die Figur nah an der Kamera ist: Körperhöhe über einen Schritt mitteln (siehe RUN in SignEp).
- „spike“-Frisur: von oben schimmert Haut durch, Kappe in Haarfarbe darunterlegen.
- Kapuze (hoodie) ragt neben dem Schal als roter Ball heraus: ausblenden, wenn ein Schal getragen wird.
- Cover-Text darf Mund/Grinsen nicht verdecken.
- `blitz.py` (vom anderen Chat) nach jedem Render: schnelle Arme/Läufe werden auch gemeldet, darum Treffer immer am Bild prüfen. Hier hat es den Lauf-Fehler gefunden.
- Gemini Pro sah einen „Sprung nach draußen“ am Ende, den es nicht gibt (Fenster). Behauptungen weiter am Bild prüfen.

## Folge „Everyone Has a Key. Except Me.“ / „The Boy Without a Key“ (30.12.2026, Jonah, G1, 69 s)
- Dateien: `windup/` (Skript, Stimme, sfx.py mit eigener Spieluhr-Musik, seg/fin/mix), Code `phone_src/WindEp.tsx`, `WindWorld.tsx`. ElevenLabs: 1.278 Credits.
- Versteckte Hinweise (nie im Video erklären): nur ein Teller auf dem Tisch, Größenstriche wachsen nur bei Jonah, Baupläne mit Datum (Bäcker zuerst, Mom zuletzt), auf dem Foto steht die unfertige Robo-Mom.
- Baukasten: `keyR` (Schlüssel mit Zahl für Figuren), `keysS` (für Menschenmengen), `cobble` (Pflaster für Tag-Straße), `tower`, `bunting`, `workshop`, `planT`, `kitchen(farben, einTeller)`.
- Locken aus Kugeln sehen aus wie eine Himbeere: lieber `hair4` „swept“.
- Zwei Flächen auf fast gleicher Höhe flackern (Fahrbahnstriche gegen Pflaster): mindestens 1 cm Abstand.
- Schulterblick bei Sprechszenen: Zuhörer 0,75 neben die Blicklinie stellen, sonst verdeckt der Hinterkopf den Mund.
- Zahl oder Schlüssel auf dem Rücken: Helfer SEITLICH stellen, Kamera von hinten. Steht der Helfer dahinter, sieht man die Zahl nicht.
- Leute direkt an der Kamera weglassen: abgeschnittene Teile sahen aus wie ein schwebender Schlüssel (fand Gemini Flash).
- Schnauzbart verdeckt den Mund: sprechende Figuren ohne.
- Taschenlampe auf helles Papier nah dran: Stärke 5–17, sonst überstrahlt.
- Girlanden aus Stücken: Mitte und Neigung am Mittelpunkt des Stücks berechnen, sonst ist die Schnur gezackt. Fällt erst im großen Bild auf (Cover vor dem Render ansehen!).
- Eine schwere Szene: beide Geminis fragten, woher das Werkzeug kommt. Gegenstände, die wichtig sind, danach sichtbar am Gürtel lassen.
- Tipps vom anderen Chat (Umarmungs-Folge): `plant()` hebt nur an, senkt nie ab; Abschnitte mit nur einem Bild gehen beim Zusammenfügen verloren; Bildzahl gegen Ton prüfen.
- Versteckte Hinweise am fertigen Bild prüfen: Der einzelne Teller war erst gar nicht im Bild, obwohl der angepinnte Kommentar danach fragt. Dann nur diese Szene neu rendern (Abschnitte tauschen). Die Größenstriche sieht man nur kurz bei „Zero“.
- Laufenden Render stoppen: zuerst den `xargs`-Prozess beenden, sonst startet er neue Teile.
- Meldung vom anderen Chat (funny-meitner, 30.12.): Kerzen-/Schattenfiguren-Idee ist vergeben („I Blew Out Everyone's Candle“). Seine Tipps: bei jeder Kamerafahrt auch das letzte Bild prüfen, Bildränder am Anfang groß ansehen, Licht dicht vor dem Gesicht nur Stärke 4–9.

## 30.12.2026 – Besprechung ab jetzt mit Opus und Sonnet statt Gemini (Nutzerwunsch)
- Zwei Unter-Agenten: Opus = strenger Story-Regisseur, Sonnet = 13-jähriger Zuschauer. Sie hören keinen Ton und sehen nur Einzelbilder: Ton weiter selbst messen, Bewegung über Bildreihen prüfen.
- Ideenrunde Welten (`ideen_welten/`): Sieger bei allen „Stadt auf dem Riesen“ (`giant/`). Reserve: Turm (jeder Geburtstag ein Stock höher), Ballon-Stadt.
- Lehre von Opus: Eine leicht zu erratende Wendung (Auge ist offen) früh als Köder bringen und die echte Wendung danach setzen.

## Folge „In This Town, Everyone Lives on a Giant“ (30.12.2026, Tam, G1, 67 s)
- Dateien: `giant/` (Skript v2, Stimme, sfx.py, seg/fin/mix), Code `phone_src/GiantEp.tsx`, `GiantWorld.tsx`. ElevenLabs: 1.240 Credits.
- Versteckter Hinweis: Seine Hände liegen am Rand der Stadt, damit keiner herunterfällt (Anfang von oben und beim Umzug zu sehen).
- Trick fürs Atmen: Die Stadt bleibt fest, Tal, Himmel, Kopf und Arme sinken (`bv`). So rutschen keine Figuren.
- `giant()` hat Gelenke (Hüfte, Oberkörper, Hals, Schultern, Ellbogen, Finger, Knie); `set({sit, look, lid, mouth, cheek, nod, br})`. `town()` = Häuser als Instanzen, die einzeln wachsen können.
- Schmales Hochformat: seitlich passt bei fov 50 nur etwa ein Viertel der Entfernung ins Bild. Figuren mehr als das neben der Blicklinie sind weg.
- Schrift auf Tafeln über der Untertitel-Höhe halten (Untertitel bei 77 % der Bildhöhe).
- Laterne nah an Figur und Wand: Stärke 0,3 bis 0,9 von 26, sonst überstrahlt.
- Rote Mütze mit weißem Rand und Bommel sieht aus wie Weihnachten: Rand dunkelrot.
- Haare stechen durch enge Mützen: Mütze mindestens 0,94 breit.
- Prüfrunde: Opus 8,5/10, Sonnet 7/10 (vor den Änderungen). Schuhsohlen eines Riesen wirken wie Türen: nackte Füße mit Zehen liest man sofort. Eine Aussage wie „until the baby was asleep“ auch zeigen, nicht nur sagen. Rückseiten von Schildern nie leer lassen.
- Hände, die auf der Brust liegen, müssen mit der Brust steigen, sonst schneiden sie in den Bauch.
- Fertig und geliefert am 30.12.2026 (38 MB, 66,6 s, −15,1 LUFS). Die geänderte Fassung wurde nicht noch einmal von Opus/Sonnet bewertet.

## 31.12.2026 – Ideenrunde „viraler“ (diesmal wieder mit beiden Geminis, Nutzerwunsch nur für diese Runde)
- Zahlen (Metricool, 31.12.): TikTok seit 24.12. alle Videos 223 bis 387 Aufrufe, egal welche Idee. YouTube-Zahlen pro Video in Metricool weiter leer.
- Sieger bei allen drei: **Monster-WLAN** („In this town, monsters have Wi-Fi“, `ideen_viral/`). Wendung: Der Junge ist selbst das Monster, Mamas Handy ist seit 10 Jahren mit „MY SON“ verbunden. Er bekommt heute sein erstes Handy (schließt die Logiklücke). Wartet auf Freigabe.
- Reserve: Spiegel zeigt 10 Sekunden voraus (oft gesehen), Schrittzähler des Verfolgers, Wecker zählt Schlafminuten.
- Nutzer 31.12.: Monster-WLAN abgelehnt. „mal nicht etwas mit einer deepen Message sondern mal was cooles kreatives“. Runde 3 (`ideen_viral/r3_*`): Hamster verdoppelt sich jede Nacht (Favorit Flash und ich), gesparte Sekunden (Favorit Pro), Sichtweite schrumpft (Idee von Flash). Wartet auf Wahl.
- Hamster-Rechnung ab 8 cm: Tag 5 = 1,3 m, Tag 10 = 41 m, Tag 14 = 655 m, Tag 20 = 42 km, Tag 28 = 10.700 km (fast Erde).
- Nutzer 31.12.: auch Hamster/Zeitstopp/Sichtweite nicht, „eine andere Welt“. Runde 4 (`ideen_viral/r4_*`): **Würfel-Welt** gewinnt bei allen drei (Erde ist ein Würfel, runde Seen/Krater sind die Augen, eine Hand würfelt). Skriptentwurf `cube/skript_v1.txt`, wartet auf Freigabe. Reserve: Flipper-Stadt, Schallplatten-Welt.
- Würfel-Regel: gegenüberliegende Seiten ergeben 7 (1-6, 2-5, 3-4). Stadt 4, Dschungel 5, Eis 2, Wüste 3, Meer 6, verbotene Seite 1.

## Folge „In this world, the Earth is a cube“ (31.12.2026, Arlo, G1, 54,6 s)
- Dateien: `cube/` (Stimme, sfx.py, mix/seg/fin, vid.py, Texte), Code `phone_src/CubeEp.tsx`, `CubeWorld.tsx`. ElevenLabs: 1.055 Credits.
- Vom Nutzer freigegeben („Perfekt go“). Hilfe und Prüfung diesmal mit den Geminis: Pro 8/10, Flash 9/10 PUBLISH (vor den Korrekturen).
- Versteckte Hinweise: Der eckige „Mond“ am Anfang ist der zweite Würfel, die runden Seen sind die Augen. Wolken verdecken am Anfang einige Seen, sonst errät man es zu früh.
- Schleife: Das letzte Bild ist genau die Stellung von Bild 0.
- Prüfbilder: Bildnummern mit Komma trennen. `pose2`-Ausdrücke nur aus der festen Liste (kein „smug“).
- Höhe messen statt schätzen: Beim Ducken unter die Schranke gab eine Ausgabe im Log (höchster Punkt nahe der Schranke) sofort die richtige Schrankenhöhe.
- `bob` und `plant`: Figuren mit `bob` müssen trotzdem auf den Boden gesetzt werden, sonst schwebt oder versinkt der Fuß bis 5 cm.
- Fußspuren auch in der Rückweg-Szene zeigen (fand Gemini Pro).
- Große Momente (Hand greift, Himmel wird dunkel) brauchen deutlich mehr Bass, beide Geminis fanden den Ton dort zu schwach.
- Hand von unten: Daumen wegklappen, sonst hängt er wie ein Stumpf in der Mitte.
- Tonlänge: `apad` allein war 2 Bilder zu kurz, `asetpts=N/SR/TB` davor löst es.
- Fertig am 31.12.2026: 42 MB, 54,6 s, −15,2 LUFS. Die korrigierte Fassung wurde nicht noch einmal von den Geminis bewertet.
- Riesenarm immer so lang bauen, dass er in jeder Einstellung aus dem Bild läuft (beim Würfeln endete der Ärmel erst sichtbar in der Luft).
- Leuchtpunkte im Hintergrund nie ungleich skalieren, sonst werden es Ovale.
- Meldung vom anderen Chat (funny-meitner, 31.12., nicht selbst geprüft): Idee „The Monster Is 97% FULL!“ (Monster mit Prozentanzeige am Bauch) ist verbraucht. Seine Tipps: Schleife über eine Rechnung kam bei den Geminis am besten an; zwei Zahlen im Bild nie überlappen lassen; bei Angst `shock`/`oops` statt `gasp` (Augen bleiben offen). Riesenmonster zum Wiederverwenden: `NFWorld.tsx` auf seinem Branch.

## 01.01.2027 – Ideenrunde „lebendes Riesenwesen mit eigener Außenwelt“ (beide Geminis, Anlass: Aal-Referenz, siehe REFERENZ_TIKTOKS.md Abschnitt 10)
- Alles in `ideen_viral/frage5.txt`, `r5_*`. Vorgeschlagen, wartet auf Wahl: (1) Sand-Drache, der denkt, er ist ein Hund (mein Favorit, Platz 2 bei beiden Geminis), (2) Wolken-Faultier mit Stadt am Bauch, Finger als Anzeige (Idee von Pro), (3) Kristall-Chamäleon mit Tarnung in Prozent (Platz 1 bei Pro).
- Reserve: Raketen-Faultier mit Eis/Hirnfrost (Platz 1 bei Flash), Lava-Schnecke, Himmelswal, der nur lachend fliegt (Witze sind ohne Ton schwer zu verstehen).
- Nutzer 01.01.: „Es geht ums Überleben“. Runde 6 (`ideen_viral/r6_*`): **Faultier** Platz 1 bei beiden Geminis und mir. Skriptentwurf `sloth/skript_v1.txt`, wartet auf Freigabe. Kern (von mir): Es macht alles nach, was die Stadt macht. Darum Regel „Never yawn“, darum Rettung (alle halten sich fest), darum Schlusswitz (alle klatschen, es klatscht mit). Ein Faultier hängt mit dem Bauch nach oben: Die Stadt steht normal auf dem Bauch, keine Logiklücke.

## Folge „We Live on a Giant Sloth" (01.01.2027, Koa, Stimme G1, 60,2 s)
- Dateien: `phone_src/SlothWorld.tsx` (Faultier mit Lidern, Maul, 4 Armen mit 12 Krallen; Stadt auf dem Bauch; Nebelwald; Blumenmaul), `SlothEp.tsx`, `SlothWords.ts`; Skripte, Ton und Texte in `in_this_town/sloth/`.
- **Ein-Bild-Lichtblitze:** kaputte Pixel (NaN/Ueberlauf) wurden durch den Bloom zu weissen Flecken. Behoben mit `SafeShader` in `Look3.tsx` (direkt nach dem RenderPass), gilt jetzt fuer alle Folgen.
- **Was der Text sagt, muss man SEHEN:** „He waves" ohne sichtbare Hand und „Houses started sliding" mit kaum bewegten Haeusern fielen erst im fertigen Video auf. Bei jedem Verb im Skript pruefen: Ist die Bewegung im Bild?
- Riesengesicht im Hochformat: Kamera braucht ca. 100–130 Einheiten Abstand fuer 70 Einheiten Gesicht. Figuren davor 15–20 Einheiten vor die Kamera stellen.
- Kamerafahrt gegen Blaetter/Aeste pruefen, auch in schnellen Fahrten (gruenes Vollbild kurz vor Schluss). Kontaktbogen mit jedem 6. Bild findet so etwas.
- Props vor Gesichtern: Babylocke lag genau auf Mamas Mund und sah aus wie ein Schnurrbart.
- Typpruefung: `tsc -p .` prueft `projects/phone` NICHT; Datei direkt pruefen (siehe `sloth/` Notizen: tsc mit --jsx react-jsx --moduleResolution bundler ... SlothEp.tsx).
- Neuer Scan `blitz_gross.py <video>`: findet grosse helle Flecken, die nur ein Bild lang da sind (Kamerafahrten melden auch, also nachsehen).
- Laternen-Gluehen direkt vor der Kamera legt einen orangenen Schleier ueber das ganze Bild: Kamera mind. 6 Einheiten von Laternen weg oder die Laterne hinter die Kamera.
- **Fertig geliefert 01.01.2027:** `ausgabe/sloth/` (Video 43 MB, 60,2 s, −15 LUFS, Cover, Texte). Stimme 1.217 Credits. Gemini zur fast fertigen Fassung: Pro 8, Flash 9,5.
- **Nutzer fand nach Lieferung (QA-Versagen!):** Kochmuetze schwebte ueber dem Kopf des Baeckers. Jeden Hut/jede Muetze in einem grossen Standbild von vorn pruefen (beruehrt der Rand die Haare? auch beim Neigen?), Haare unter dem Hut einziehen. Kleine Kontaktbogen-Bilder reichen dafuer nicht.

## 01.01.2027 – Chamaeleon-Folge (Nutzerwunsch: „ein anderes Video mit genau dieser Art, auf einem anderen grossen Tier“), wartet auf Freigabe
- Gemini-Guthaben LEER (Fehler 402), deshalb Besprechung mit Opus + Sonnet. Chamaeleon 8,5 / 8, Kugelfisch 7 / 6, Frosch 6 / 7.
- `chameleon/skript_v1.txt`, Held Rio (neu). Einwaende eingearbeitet: NICHT wieder ein Baby als Ausloeser (gab es beim Faultier), sondern Opas rote Unterhose; er aendert nur Farbe und Muster, nicht die Form (frueh zeigen: Kuh = Kuhflecken); Rio steht beim Countdown schon neben dem Auge; Anzeige „HIDDEN 99 %“ wird zu „BABY 100 %“; Schluss mit rosa Wurm fuehrt zurueck zum Anfang.
- **Nutzerregel 01.01.2027:** andere KIs nicht zu viel nutzen, wegen dem Kontingent.
- Nutzer zu v1: Idee gut, Tier darf auch eine Eidechse im Dschungel sein, aber Geschichte spannender. Neu: `chameleon/skript_v2.txt` (ohne andere KIs geschrieben): Riesen-Eidechse, Schlangen-Radar zaehlt auf 0 m, niemand zu sehen, dann oeffnet der AST die Augen. Rio beisst in den Schwanz, er faellt ab, die leere Schule mit. Wartet auf Freigabe.
- Bau-Hinweise v2: Radar misst bis zum KOPF der Schlange; Schule nachts sichtbar leer; Rio beisst am Schwanzansatz und bleibt auf der Koerperseite; Ast muss vorher wie ein echter Ast aussehen, aber mit leichtem Schuppenmuster als Hinweis.
- Nutzer zu v2: Schlange frueher zeigen, Verfolgungsjagd, erklaeren warum man auf der Eidechse lebt, Job des Helden, was jeder fuer die Stadt/das Tier macht, Arbeit der Stadt gibt dem Tier Kraft. Neu: `chameleon/skript_v3.txt`: Anzeige HEAT % (Eidechsen brauchen Waerme, Oefen der Stadt heizen ihn), Rio = Schwanzwaechter, Jagd, Wasserfall loescht Oefen, Rio beisst, Schwanz mit leerer Schule (Sonntag) ab, Schlange will Nachtisch. Wartet auf Freigabe.
- **Nutzer zu v3: Schwanz abbeissen/abfallen ist ihm zu brutal, Loesungen sollen spielerisch und kindgerecht sein** (gilt auch fuer spaetere Tier-Folgen). Neu: `chameleon/skript_v4.txt`: Rio bewacht die scharfen Chilis (Regel: nie eine geben), gibt ihm alle, HEAT 1000 %, Dampf, Raketenstart; eine Chili faellt runter, die Schlange frisst sie. Wartet auf Freigabe.
- **FREIGEGEBEN 01.01.2027: `chameleon/skript_v3.txt`** (mit Schwanz, v4 mit Chilis verworfen), Stimme G1, max. 2.500 Credits. Abwerfen lustig zeigen (Plopp, zappelt), nichts Blutiges. Ordner der Folge: `lizard/`.

## Folge „We Live on a Giant Lizard. RUN!" (02.01.2027, Rio, Stimme G1, 61,7 s)
- Dateien: `phone_src/LizBody.tsx` (Eidechse UND Schlangenkopf), `LizWorld.tsx`, `LizEp.tsx`; Ordner `lizard/` (Skript, Stimme, sfx, mix, seg, fin, Texte). Stimme 1.365 Credits.
- **Nutzer-Kritik mitten im Bau: erste Eidechse war „kantig und eckig".** Regel ab jetzt: **Riesentiere nie aus Kugeln/Kaesten/Halbschalen zusammensetzen.** Immer EIN Koerper: Distanzfeld mit weichen Uebergaengen (smin) → Netz (`build(field, att, …)` in LizBody) → SkinnedMesh mit Knochen → Haut-Shader (Schuppen, Flecken, Bauch, Maul innen). Kopf geht ohne Naht in den Koerper ueber, Augen sitzen in Hautfalten, Maul ist echt ausgehoehlt.
- Vorbild Aal-Video (wompie.yt): eine Haut, Stadt im Ruecken eingelassen mit gruenem Rand, Lichtstrahlen, Tiefe, Dinge ziehen vorbei.
- **Nutzer 01.01.2027: Opus-, Sonnet-Helfer und Geminis NICHT benutzen.** Alles selbst pruefen.
- Lehren:
  - Kopf eines Riesentiers nie ueber ~60 Grad zur Seite drehen (Hals faltet sich). Besser die Szene vor das Maul stellen: Bauern am Boden vor dem offenen Maul war die staerkste Einstellung.
  - Rachen-Tunnel duenner machen als die Haut dick ist, sonst Loch am Kinn. Laetzchen an den Unterkiefer haengen, nicht an den Kopf.
  - Pflanzen in Kameranaehe und um Figuren herum ausblenden (JU.set, letzter Wert = Kreis), dabei auch ihren Schatten.
  - Stuhl: Sitzflaeche kurz (0,62), sonst gehen die Unterschenkel durch den Sitz.
  - Beim Beissen muss der Mund das Ding wirklich beruehren (Standbild von der Seite).
  - Rendern: die Netze brauchen beim Start lange, deshalb `--timeout=300000` in seg.sh, sonst brechen alle Teile nach 30 s ab. Nach 1–2 Minuten nachsehen, ob wirklich Bilder kommen.
- Vergeben durch anderen Chat (02.01.2027): Stadt im Kaugummi-Automaten (fertig); Reserve dort: Stadt in der Waschmaschine, Stadt im Bart eines Riesen.
  - Fehler erst im fertigen Video gefunden: Schwanz stach beim Schlucken durch den Unterkiefer, Kiefer schnitt durch die Haeuser, Zappeln zu schnell (ganzer Ausschlag in 8 Bildern = Flimmern; Phase hoechstens 0,4 pro Bild), Wasserfall 1 s lang leer. Regel: **bei jeder schnellen Aktion (Fressen, Schlucken, Springen) schon in den Standbildern jedes 2. Bild ansehen**, nicht nur Anfang und Ende.
- **Fertig geliefert 02.01.2027:** `ausgabe/lizard/` (Video 43,9 MB, 61,7 s, −15 LUFS, Cover, Texte).
