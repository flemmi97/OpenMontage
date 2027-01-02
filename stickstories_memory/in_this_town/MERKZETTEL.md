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
- 17.12. Lernvideos (goopie 17 Mio, Zay 8,4 Mio, jexario 3 Mio) analysiert → `stickstories_memory/TOWN_LEARNINGS.md` Abschnitt „Analyse 17.12.“. Kern: Schnitt alle 0,8–1,2 s (wir 1,7), 2,9–3,3 W/s (wir 4,0 → F1 speed 1.0–1.1 testen), Regel+Geld-Eskalation, „But me? My name is…“, 3 Fehlversuche, Wendung durch die Regel, Schluss-Haken ohne Part 2.
- 17.12. Dog-Folge mit F1 GELIEFERT: 2950 Frames, 98,3 s, Handy 33,8 MB (ausgabe/dog/the_dog_who_wouldnt_talk_F1_handy.mp4). Frame-Check: alle 62 Bögen ok, Flags nur bekannt (rote Bühne, Blitz bei „a voice“, Abblende). Transkript large-v3 vs Untertitel 362/362, Versatz Median 0, max 4,6 f. Lehre: Neuvertonung = nur DogWords.ts + SFX + Mix neu, alle Shots/Bubbles folgen automatisch (W()-Bezüge) → ~45 Min inkl. Render.
- 17.12. FEHLER im Startprotokoll korrigiert (Hinweis Chat blissful-cerf): `git checkout FETCH_HEAD -- stickstories_memory` hätte dort eigene Arbeit gelöscht → jetzt diff --numstat + nur geänderte Dateien + MERKZETTEL zusammenführen. Aktive Chats: blissful-cerf (Branch claude/blissful-cerf-ua0gyn, Folge „Houses made of likes“, hat tools/qa_stills.mjs + framecheck.py).


## Übernommen von Chat blissful-cerf (Branch claude/blissful-cerf-ua0gyn, 17.12.)
| 17.12. | blissful-cerf | Neuer Chat gestartet, Stand von funny-meitner übernommen. Dog-Folge macht der andere Chat (nicht anfassen). Neue Folge: 5 Ideen vorgeschlagen (Laternen, Sirene zählt, Schatten, Anruf aus der Zukunft, Mini-Monster) | wartet auf Wahl |
| 17.12. | blissful-cerf | Nutzer: kein wiederkehrendes Element, eine Folge, die zum Folgen animiert. Skript v1 „What did you bring?“ (448 Wörter ≈ 115 s bei F1) → `move_in/move_in_skript_v1.txt`. Folgen-Aufruf eingebaut als Story-Regel (am Schild vorbeifahren = vergessen / „keep scrolling“) | wartet auf Freigabe |
| 17.12. | blissful-cerf | Nutzer: v1 zu indirekt – Follower sollen **explizit** angesprochen werden (z. B. mehr Likes auf Kommentar = besseres Haus). Skript v2 „Houses made of likes“ (376 Wörter ≈ 97 s) → `move_in/likes_town_skript_v2.txt`. Lehre: Follower-Aufruf darf direkt sein, Story-Metapher allein reicht dem Nutzer nicht | wartet auf Freigabe |
| 17.12. | blissful-cerf | Nutzer: „Passt, mach die Folge“ (Skript v2 „Houses made of likes“). F1-Stimme: 10 Absätze, alle beim 1. Take sauber (large-v3), vo.wav 102,4 s → `likes/audio_f1/` (vo.wav, words.json, Takes). Likes.tsx (45 Einstellungen) + LikesWords.ts + `likes/likes_sfx.py` | Render läuft |
| 17.12. | blissful-cerf | Nutzer-Regel: **ab jetzt nach jeder Folge MERKZETTEL/Übergabe aktualisieren (alle Chats)** | Regel |
| 17.12. | blissful-cerf | **Likes-Folge fertig**: `ausgabe/likes/houses_of_likes_FINAL_mit_musik.mp4` (104,07 s, 3122 Frames, 35,9 MB, F1 speed 1.2 – Nutzer: „Lass sie so, neues Tempo ab der nächsten Folge“). Render in 4 Teilen (`--frames`, concurrency 3, swangle) deutlich schneller als geschätzt (~25 statt 50 min). Framecheck: alle 66 Kontaktbögen ok, gemeldete „Sprünge“ (1219 Schatten, 1356/1407 Häuser schrumpfen, 2261 Schatten weicht, 3035–3047 Endkamera) gewollt. Transkript: 374/376 Wörter gleich (Rest = Musik-Bett-Verhörer). Cover + TikTok/YouTube-Text in `ausgabe/likes/` | geliefert |
| 17.12. | blissful-cerf | Nächste Folge: Nutzer will den „huss“-Trend **hinterfragen**. Skript v1 „Why do we huss?“ (347 Wörter ≈ 105–110 s bei speed 1.0–1.1) → `huss/huss_skript_v1.txt`. Eigene Variante, kein Titel/Held/Sound von synelite1 übernommen | wartet auf Freigabe |
| 17.12. | blissful-cerf | Stimmtest „huss“ (F1, speed 1.05, `ausgabe/huss_test/`): Nutzer „gut so“ – Aussprache + neues Tempo ok. Niesen als Erklärung abgelehnt → Skript v2: Grund bleibt ungeklärt (Gedenktafel: „I don't know either“), Schluss-Haken fragt Zuschauer nach dem Grund (344 Wörter) → `huss/huss_skript_v2.txt` | wartet auf Freigabe |
| 17.12. | blissful-cerf | Huss-Grund mehrfach verworfen (Riese, Geld/Party, Ball-/Kinder-Ideen, Name/Zeit/Echo). Nutzer-Klarstellungen: Basketball war nur Trend-Herkunft (Huss = Hustle-Typ), nicht kindgerecht nötig, Grund **simpel aber außergewöhnlich** und muss erklären, warum jeder (Bäcker, Oma…) in seinem Moment „huss“ sagt. Gewählt: **Huss = Zauberwort, dann gelingt alles**; Max sagte es nie → Pechvogel. Skript v3 → `huss/huss_skript_v3.txt` | wartet auf Freigabe |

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
- 17.12. funny-meitner: 5 neue Ideen nach Analyse-Aufbau → `ideen/ideen_2025-12-17_b.txt` (Geld=Größe, Wetter=Laune, Schlaf verkaufen, 10 s zurückspulen, Lügen werden wahr). Likes-Kommentar-Video später, wenn mehr Kommentare da sind. | wartet auf Wahl
- 17.12. funny-meitner: Nutzer wählt Idee 5 „Every lie becomes real“. Skript v1 (433 Wörter ≈ 130 s bei ~3,3 W/s) → `lies/lies_skript_v1.txt`. Wendung: Monster aus allen Lügen der Stadt wächst bei jeder Lüge, schrumpft bei Wahrheit; Max (kann nicht lügen) beginnt. | wartet auf Freigabe
- 17.12. funny-meitner: Skript v1 freigegeben. VO F1 mit **speed 1.15** (1.05 ergab 143 s ≈ 3,0 W/s = zu lang) → 9 Absätze, alle large-v3 = Text; squeeze keep 0.3 → 124,5 s, 433 Wörter ≈ 3,5 W/s. Ein-Wort-Absatz „…okay.“ an t7 gehängt (sonst klingt er abgehackt). Audio → `lies/audio_f1/`. | Szenen in Arbeit
- 17.12. funny-meitner (Lies-Szenen): `Lies.tsx` mit 105 Einstellungen (≈1,2 s/Schnitt), eigenes Lügen-Monster (Kasten-Körper mit Lügen-Wörter-Textur, Garagentor-Zähne, Größe per Keyframes `msc(f)`), BigNum-Zahlen (40 KG, 47×, 5,000,000, 30 YEARS, BIGGER/SMALLER), Denkblasen (gestrichelt). QA-Standbilder pro Einstellung (Mitte) in 3 Runden. Lehren:
  - **Kamera nie hinter die Häuserreihe** (z ≈ ±7…12 bei buildWorld) – Luftaufnahmen über der Straße (z≈0) machen.
  - **Hochformat: horizontale Sicht ist nur ~0,41 × Abstand (fov 40)** → riesige Köpfe brauchen ~7–8× Monster-Skala Abstand, sonst nur Auge im Bild.
  - Brauen-Vorzeichen prüfen: „angry“ = innere Enden runter (bei mir zuerst vertauscht → Monster sah traurig aus).
  - Innenraum „Schlafzimmer“ bei x=200 renderte nur Nebel/Fläche (Ursache unklar) → Szene stattdessen draußen nachts gedreht. Bei neuen Räumen immer erst ein Still von außen (Kamera weit weg) prüfen.
  - Figur mit Rücken zur Kamera (Oma GRAN) erst im Still bemerkt → bei Zwei-Personen-Szenen Blickrichtung (ry) vs. Kamera prüfen.
  - Sitzende Rigs behalten Stehhöhe (Kopf ~2,15) → Kamera-Ziel auf Kopfhöhe, nicht Sitzhöhe.
  - SFX `lies/lies_sfx.py` (liest LiesWords.ts direkt), Musik 0,24 + Sidechain, −15,9 LUFS.
- 17.12. funny-meitner: **Lies-Folge geliefert** → `ausgabe/lies/every_lie_becomes_real_handy.mp4` (126,07 s, 3782 Frames, 43,1 MB, −15,9 LUFS), Cover + Texte daneben. Render 4 Teile (~42 min). Framecheck: alle 79 Kontaktbögen angesehen, Flags alle gewollt (Blitze, BigNum, Schrumpfen, Nacht, Endblende). | geliefert
  - **Fehler gefunden im Framecheck: letzter Shot (BRUSHED)** – Monster am linken Rand angeschnitten, Arm des Bruders füllte rechte Hälfte. Die Standbild-QA lag in der Shot-MITTE vor dem Wachsen. Lehre: **Bei Shots mit Bewegung/Wachstum Stills am Anfang UND Ende prüfen, Schluss-Shot (Pointe) immer extra.** Fix: Kamera nach rechts (KX+1,1), Ziel aufs Monster; nur Frames 3694–3781 neu gerendert und per trim+concat (neu kodiert) eingesetzt, danach Frameanzahl geprüft.
  - Transkript large-v3 auf ganzer Datei: 2 Abweichungen („I was the only one“ doppelt, „lies“→„lobsters“) – **beides Whisper-Artefakte**; Ausschnitt-Transkription (vo.wav und Mix, 6-s-Fenster) zeigte korrekten Text. Lehre: Abweichungen immer am Ausschnitt gegenprüfen, bevor man neu vertont. Zahlen (40/50/47 …) sind nur Schreibweise. Timing-Versatz Median 0 Frames.
  - `qa_stills.mjs`-Variante mit FRAMES (statt Sekunden/Props) nicht committet (hätte das gemeinsame Skript geändert).
- 17.12. funny-meitner: Nutzer will mehr Action → Ideenrunde C (`ideen/ideen_2025-12-17_c_action.txt`), gewählt **Idee 4 „Stadt auf dem Rücken eines schlafenden Monsters“**. Skript v1 → `monster_back/monster_back_skript_v1.txt` (Schwäche: ansteckendes Gähnen = Lösung; See = Ohr; Haus fällt in die Wolken; 60-s-Countdown). | wartet auf Freigabe
- 17.12. funny-meitner: **Monster-Rücken-Folge geliefert** → `ausgabe/monster_back/town_on_a_sleeping_monster_handy.mp4` (122,93 s, 3688 Frames, 42,3 MB, −16,1 LUFS), Cover (Frame 2300: Monster läuft mit Stadt auf dem Rücken, ohne Untertitel) + TikTok/YouTube-Text daneben und in `monster_back/`. MB.tsx (~86 Einstellungen) in `phone_src/`, SFX `monster_back/mb_sfx.py`. | geliefert
  - Transkript large-v3: 426/427 Wörter gleich (Rest = Zahlen/„…“-Schreibweise; „toys“→„toy“ am Ausschnitt geprüft = korrekt). Timing-Versatz Median 0.
  - **Fehler im Cover gefunden:** Pupille (dunkles Material, roughness 0.3) spiegelte die Umgebung → beige statt schwarz. Fix: `MeshBasicMaterial` für Pupillen. Lehre: dunkle Flächen, die schwarz bleiben müssen (Pupillen, Löcher), nie mit niedriger roughness – Basic-Material nehmen.
  - **Framecheck-Funde:** (1) CAGE-Shot: Kamera fiel durch eine Wolke → 0,7 s grauer Schleier. Fix: Wolken in BED/ROOM/CAGE im Umkreis 45 der Kamera ausblenden, Teil 1900–2849 neu gerendert. (2) Frame 2362 (UNDER): Wolken für 1 Frame weg (deterministisch, Transparenz-Sortierung) → per `freezeframes` durch 2361 ersetzt. Lehre: **Einzelframe-Ausreißer-Scan** (|a−b| und |b−c| groß, |a−c| klein) über das ganze Video laufen lassen – findet Flackern, das der Sprung-Detektor nicht meldet; Treffer bei Wackel-Shots sind gewollt.
  - Render: Teile parallel mit QA-Stills bremsen sich gegenseitig (~14 statt 10 min pro Teil). MB.tsx während des Renders ändern ist ok, solange der laufende Teil schon gebundelt ist – spätere Teile nehmen aber den neuen Stand.
  - Beim Muxen kein `-shortest` mit `-c:v copy` (schnitt 2 Frames ab) → Frameanzahl nach jedem Schritt prüfen.
- 17.12. funny-meitner: Nutzer will Follow-up zur Likes-Folge (2 echte Kommentare: RIP_WE1RD „hi“ 2♥ + Antwort „yeah 😁“, Luka the Great 4 „Who is that?“ 4♥). Skript v1 „Houses made of likes 2“ → `likes_2/likes2_skript_v1.txt` (~340 Sprechwörter ≈ 110 s). Nur Name + Text zeigen, keine Profilbilder, nicht das Bild aus Lukas Kommentar (fremde Spielfigur). | freigegeben („Ja“)
- 18.12. funny-meitner: **Likes-2-Folge geliefert** → `ausgabe/likes_2/houses_of_likes_2_handy.mp4` (90,87 s, 2726 Frames, 31,3 MB, −16,0 LUFS), Cover (Frame 2652: grauer Fremder im Scheinwerfer neben „YOURS?“-Schild + großer Chip „WHO IS THAT?“) + Texte daneben und in `likes_2/`. L2.tsx/L2Words.ts in `phone_src/`, SFX `likes_2/l2_sfx.py`. | geliefert
  - VO: F1, Absätze t0–t6, „R.I.P.“ im 2. Vorkommen → 0,8-s-Pause; mit „R-I-P Weird's“ neu → ok. Anzeige über `disp()` (R-I-P→RIP, weird→WE1RD). VO zu kurz (<90 s) → Absatzpausen verlängert + END0 = letzte Wortzeit + 36.
  - **Framecheck-Fund:** SHOOK-Shot (Scheinwerfer wackelt): Jitter mit `sin(f*2.1)` = fast Nyquist → Figur blinkte ~8×/s hell/dunkel (Stroboskop, Lichtempfindlichkeit!). Fix: langsames Schwanken `sin(f*0.5)`, Amplitude halbiert; nur Frames 1733–1776 neu gerendert und per trim+concat eingesetzt (Schnitt genau auf Shot-Grenzen). Lehre: **Wackel/Jitter nie mit großen Frequenzen pro Frame – max. ~0,5 rad/Frame.**
  - Scheinwerfer-Lehren: SpotLight-Schatten wurden von der eigenen Turm-Plattform/Zinnen blockiert (diagonaler Schatten auf der Figur) → Lampe über die Geometrie setzen bzw. castShadow aus; Schild-Schatten fiel auf die Figur → Figur verschoben; helle graue Figur im Spot wird weiß/beige → dunkleres Grau + Intensität 9→5. Lampen-Nahaufnahmen = schwarze Kleckse → lieber weite Einstellungen.
  - Erstes Cover (Frame 1466) war schwach (Schild angeschnitten, kein Titel) → Frame mit ganzem Schild + großer Chip (`scale(1.9)`), über Props `fr` testbar.
  - Transkript large-v3: Rest nur Schreibweise (Luca/Luka, 3/three, r i p); „uh“ vor „Write“ = Atemgeräusch (Wahrscheinlichkeit 0,3, Silbenzählung passt) → ok. Einzelframe-Ausreißer-Scan: 0 Treffer.

## Look v2 – Test (12 s, Likes-2-Anfang neu gebaut) – geliefert als ausgabe/looktest/
- Quelle: phone_src/LookTest.tsx (Composition "LookTest"), SFX: tools/lt_sfx.py. Vergleich: ausgabe/looktest/vorher_nachher.mp4
- Post-Pipeline: RenderPass → Bokeh(DOF) → UnrealBloom (halbe Auflösung) → Output → Grade-Shader (Sättigung/Kontrast/Tint/Vignette/Grain).
- Bloom-Schwelle: Tag 1.5, Nacht 1.3. Sonst wird alles weiß. Punktlichter ×1, nicht ×5. Nacht = blau-lila (#141A5A/#5E45A8), nie schwarz.
- Neon: auf dunkle Platte direkt an die Hauswand (nicht frei im Garten), Füllfarbe getönt, Helligkeit 1.5–1.6, toneMapped:false.
- Getragene Objekte an die Weltposition der Hände hängen (hL/hR.getWorldPosition, vorher root.updateMatrixWorld(true)). Kiste oberhalb der Hände + etwas nach vorn, sonst verdeckt Arm/Kopf sie. Koffer an die Hand auf der Kameraseite.
- Comic-Wörter (BOOM!/BOING!) weg vom Gesicht platzieren. Winkender Arm darf das Schild nicht verdecken: Figur seitlich versetzen.
- Kamera frontal auf Schild + Figur, nicht schräg (Verandapfosten verdeckt sonst den Schriftzug).
- 18.12. funny-meitner: Nutzer findet Look v2 „Perfekt!“ → **Look v2 ist ab jetzt Standard** (Vorlage: phone_src/LookTest.tsx). Follow-up „Likes 3“: neue Kommentare auf Likes 2 – Caden „Mee“ (2♥, Antwort „Youre in!“ → „Yayy“), melody..powell „can i have a mansion pleaseee“ (2♥, Antwort „I can arrange that!!“), ohne Namen „Hey thats me“ (2♥). Skript v1 → `likes_3/likes3_skript_v1.txt` | wartet auf Freigabe
- 18.12. funny-meitner: **Likes-3-Folge geliefert** („That's me“, erste Folge im Look v2) → `ausgabe/likes_3/houses_of_likes_3_handy.mp4` (95,5 s, 2865 Frames, 32,7 MB, −16,0 LUFS), Cover (Frame 2475: schüchternes Gesicht + Comic-Wolke „NAME HIM?“, `L3Cover`) + Texte daneben und in `likes_3/`. L3.tsx/L3Words.ts in `phone_src/`, SFX `likes_3/sfx/l3_sfx.py`. Render ~35–45 min am Stück (2865 Frames, concurrency 3). | geliefert
  - Nach Likes 2 schrieb Caden nochmal „I would like a big cottage pleaseeeeeeeeee“ → Nutzer: für **Likes 4** aufheben (`likes_3/ideen_likes4.txt`: jedes e = ein Stockwerk, Cadens Hüpfhaus wird Turm; Namensvorschläge für den grauen Beobachter sammeln).
  - **Framecheck-Funde (15 Stellen, alle im Kontaktbogen gefunden, NICHT in den QA-Stills):** (1) 3 Schilder ploppen im Hook hinter Bäumen auf → Whip-Pan von Schild zu Schild, Pop-Zeitpunkte so gelegt, dass jedes ~6 Frames steht. (2) Zeigende/winkende Hand vor dem Herz-Zähler bzw. „mansion“ → Arm hoch statt zum Schild. (3) Kamera-Push schnitt die Schildränder ab (gerade die pinken e's = Pointe!) → Endabstand so wählen, dass Schildbreite < 2·d·tan(vFOV/2)·0,5625. (4) Herzen „She loves it“ lagen im Haus (z hinter der Fassade) → vor die Fassade. (5) Untertitel (top 1240) lagen über Schildtext/Gesicht → Kamera-Blickziel tiefer, damit Schild/Gesicht oberhalb ~60 % der Bildhöhe steht. (6) Scheinwerferkegel lag wie Glas über der Figur → Kegel im Shot ausblenden. (7) „No windows“-Shot zeigte nur eine Wandfläche (Kamera zu nah) → Totale. (8) Neon-Pfeil „↓“ als Text winzig (Fredoka hat kein ↓, Fallback-Font) → als SVG. (9) Seltsamer Arm (Augen abschirmen ohne Ellbogen sieht aus wie Arm seitlich) → einfache Überraschungspose.
  - Lehre: **QA-Stills prüfen nur einzelne Momente – Untertitel-Überlappung, Hände vor Text, Schilder hinter Bäumen fallen erst im Kontaktbogen auf.** Bei Folgen mit vielen Schildern: in den QA-Stills immer auch Frames prüfen, in denen ein Untertitel steht, und den Endframe jedes Push-ins.
  - Krabbeln: root.rotation.x = π/2 + Hüften −π/2 = Vierfüßler; Kamera seitlich, aber nicht durch Baumkronen (Bäume bei x+5,5 / z −7,2 je Grundstück).
  - Teil-Vergleich alt/neu per Graustufen-Differenz (68×120) zeigt genau die geänderten Bereiche → nur diese erneut als Kontaktbogen prüfen.


<!-- übernommen aus blissful-cerf (FETCH_HEAD 2ece204), 22.12. -->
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


- 22.12. funny-meitner: **Look v3 übernommen** (Look2/Look3/House/MoonTest/V3Test + qa_probe.mjs aus blissful-cerf, Compositions V3Look/V2Look in Root). Test-Stills ok. **Ab der nächsten Folge Look v3 statt LookTest (v2) als Standard**, inkl. qaProbe vor dem Render. Hinweis: Whip-Pan-Frames sind absichtlich unscharf → Framecheck-Flag „flach/Unschärfe“ an Schnitten ist dort gewollt.

- 22.12. funny-meitner, **Lehren Likes 4 (Look v3)**:
  - **`--public-dir` ist `/home/user/OpenMontage/projects/phone/public`** (NICHT `remotion-composer/projects/phone/public`, den Ordner gibt es nicht). Falscher Pfad = Schriften fehlen, Render läuft trotzdem durch und alle Schilder/Untertitel sind in Arial. `useFredoka` verschluckt den Fehler. Neu: `useFonts4` in L4.tsx bricht den Render ab, wenn die Schrift fehlt → für alle neuen Folgen nehmen.
  - Stills (qa_frames.mjs) und Voll-Render nutzen getrennte Pfade: Stills ok heißt nicht Render ok. Nach ca. 100 Frames ein Bild aus dem Voll-Render prüfen.
  - `live()` schiebt die Kamera um 14 % der Distanz vor: Rahmung immer am ENDE der Einstellung prüfen (Schilder, Tafeln und Köpfe liefen sonst aus dem Bild).
  - Pointe muss im Bild sein: beim Winken die Hand, beim Klopfen die ganze Figur, bei „ten e's“ alle zehn e.
  - Nachbar-Objekte (Bäume, Schilder) verdecken Kommentarschilder: vor jeder Schild-Einstellung prüfen, sonst ausblenden.
  - qa_probe-Treffer „hit obst“ am eigenen Haus/Balkon sind meist gewollt; „head out“, „occ“ und „float“ ernst nehmen.
  - **Untertitel-Timing:** `words.py` setzt das erste Wort nach einer Satzpause an den Anfang der Pause. In Likes 4 erscheinen einige Untertitel (und Schnitte) dadurch bis ca. 0,4 s vor dem Wort (gemessen an Every, A, Scott, So, Fairs, Frankie). Nächste Folge: Wortstart per Lautstärke auf den echten Einsatz schieben, BEVOR Schnitte daran gebaut werden.
  - **Cover:** Text nie über Kopf/Hut legen; Text unten (ca. y 1440-1640) auf freier Fläche, Bild vor Lieferung in voller Größe ansehen.
  - Render dauerte ca. 1,5 h für 3010 Bilder: Rahmung vorher komplett an Stills (Anfang UND Ende jeder Einstellung) klären.
- 22.12. funny-meitner, **Likes 4 YouTube-Fassung „His name is Gray“** (LY.tsx, `likes_4_youtube/`):
  - **TikTok und YouTube haben eigene Kommentare → eigene Fassung.** TikTok = Scott, YouTube = Gray. Nie auf der anderen Plattform posten; bei der nächsten Folge beide Welten getrennt weiterführen (YouTube: Gray wohnt am See, Fred im schwimmenden Haus, Pia/Cedric mit Zwillingshäusern; Tyty, Dd_boss und Freya gibt es dort nicht).
  - **Untertitel-Timing behoben:** `words.py` schiebt Wortanfänge auf den echten Tonbeginn (56 Korrekturen), danach `spread.py` (Mindestdauer je Wort). Buchstabierte Wörter (G. R. A. Y.) von Hand setzen. Schnitte erst danach festlegen.
  - **`remotion-composer/qa_multi.mjs`**: bündelt einmal, rendert Standbilder mit 4 Browsern parallel (27 Bilder in ca. 1,5 min). Nie mehrere qa_frames.mjs gleichzeitig starten: der gemeinsame Webpack-Cache geht kaputt.
  - ElevenLabs erlaubt höchstens 5 gleichzeitige Anfragen (429) → TTS in Gruppen von höchstens 4.
  - Tonkette als Skript: `audio_f1/vo_kette.sh`.
  - Tafel/Schild im Hochformat: ganze Breite passt nur, wenn Abstand × 0,41 (fov 40) bzw. × 0,52 (fov 50) größer als die Schildbreite ist, der Push kommt noch dazu.
  - **Im Vollrender gefunden (Standbilder hatten es nicht gezeigt), vor dem Render prüfen:** (1) Untertitel liegt auf Höhe ~1480 px: Tafelzeilen müssen am ENDE des Pushs darüber enden, sonst liest man „GRAY TWO“. (2) Namensschild mind. 0,8 s sichtbar, nicht erst nach dem Hereinlaufen starten. (3) Schilder, die per `rise()` hochkommen, erst AM Schnitt starten, sonst sieht man sie 3–4 Bilder zu früh in der alten Szene. (4) Comic-Text nie über dem Namensschild; Schrift nie in der Konturfarbe (schwarzes „QUACK!“ war unlesbar). (5) Comic-Text endet jetzt automatisch am Schnitt. (6) Hände nicht vor Schildtext.
  - QA-Standbilder daher mit 5 Bildern je Szene, plus die letzten 5 und ersten 5 Bilder um jeden Schnitt.
  - **Einzelne Abschnitte nachrendern** statt alles: `remotion bundle` einmal, dann `render <bundle> LY --frames=a-b` je Abschnitt, danach mit ffmpeg an den Bildnummern ersetzen.

- 23.12. funny-meitner: Nutzer will nächstes Video **schneller** und mit **jüngerer Stimme, Höhe wie F1** (F1 = Median ca. 197 Hz). Auswahl aus der ElevenLabs-Bibliothek (Hörproben gratis, `ausgabe/stimmen_jung/`): 1 Anatoly UgMQ92GJ3C3bUAtHUKyd, 2 James QhpsGjDKZmM9qRYdMhBD, 3 Alex yl2ZDV1MzN4HbQJbMihG, 4 Lukas wSqOdjeNqDrHcoK0zorF, 5 Lucius P e79RFuEzhsq38bytJLIt, 6 Carl BisSY1UaEgMipJLxtUuX, 7 Erby n27L8GNoVt7SPUboEQb7, 8 Jay HuzL5SjSLF79ufYBmYgt, 9 Libby ONj3VvKVfYlrWHLOjfGl. Entscheidung offen. Noch keine Credits verbraucht.
- 23.12. funny-meitner: Stimmtest gleicher Satz, alle auf F1-Höhe (ca. 205 Hz), `ausgabe/stimmen_jung/stimmen_test_gleiche_hoehe.mp4`, 308 Credits. eleven_multilingual_v2, speed 1.15, danach `rubberband=pitch=F:formant=preserved:pitchq=quality`. Anhebung in Halbtönen: Anatoly 3,2 · James 0,9 · Alex 3,0 · Lukas 1,6 · Lucius P 6,4 · Erby 6,5 · Jay 2,0. Achtung: Tonhöhe der Hörprobe ≠ Tonhöhe der echten TTS, immer an der TTS messen. Entscheidung offen.
- 23.12. **Nutzer: per Pitch angehobene Stimmen klingen „mega komisch, viel zu hoch, zu künstlich“ → Stimmen NICHT mehr mit rubberband hochziehen.** Messung war richtig (YIN bestätigt); gleiche Hz ≠ gleicher Höreindruck. Neuer Vergleich unbearbeitet: `ausgabe/stimmen_jung/stimmen_test_natuerlich.mp4` (0 Credits). Entscheidung offen.
- 23.12. F1 jünger per Remix (`remix_f1.py`, freigegeben bis ca. 600 Credits, verbraucht 532; ca. 1,2 Credits/Zeichen, 3 Varianten je Aufruf, Zähler läuft verzögert). „16 year old teenage boy“ → 403 Sicherheitsfilter; danach „adult man in his early twenties“ → ok. Vergleich `ausgabe/stimmen_jung/f1_juenger_vergleich.mp4`. generated_voice_id (noch NICHT gespeichert, Vorschau kann ablaufen): A1 yNJMI2UBj6pHdVyQu1OS, A2 c9tiEVVKUCPn3r2ScaxQ, A3 iHf7b7jEMCoLFCoycKR2, B1 8JuLid2mXzvEilCdaW22, B2 auLxWeS06keK63W9pejT, B3 VP7Iz8JRBcXSbTQ166MD, C1 UaztfpyNNqReXCfM8Z58, C2 8KAjrbVqTxbVTOvNWEtN, C3 CAPlrWQoJKF3JPqrm2uc. Entscheidung offen.
- 23.12. **Nutzer wählt B1 („ist gut, muss aber lebendiger werden“) → gespeichert als „BitStories Narrator G1“, voice_id 8JuLid2mXzvEilCdaW22.** F1 bleibt. Vier Spielweisen (`g1_lebendig.py`, `ausgabe/stimmen_jung/b1_lebendiger.mp4`): 1 v2 stab .3 style .35 speed 1.15 (4,0 W/s) · 2 v2 stab .2 style .65 speed 1.2 (4,5 W/s, verhaspelt „name. So“) · 3 eleven_v3 stab .5 [excited] (3,6 W/s) · 4 eleven_v3 stab 0 mit Tags (3,4 W/s). Entscheidung offen.
- 23.12. **Nutzer-Entscheidung Stimme neue Folge: G1 mit eleven_v3 (Spielweise 4, stab 0.0, speed 1.15), Lachen und andere Emotionen per Tag einbauen, „so natürlich wie möglich“** → Tags sparsam und nur wo die Geschichte sie trägt; jeden Take transkribieren (Tag darf nicht mitgelesen werden).
- 23.12. funny-meitner: Ideenrunde D → `ideen/ideen_2026-12-23_d_schnell.txt`, Empfehlung Idee 1 (Lachen = Schweben). Wartet auf Wahl.
- 23.12. Nutzer: „Mehr Ideen“ → Ideen 5–12 in derselben Datei, Empfehlung 10 (roter Knopf) und 12 (Stadt laeuft weg). Wartet auf Wahl.
- 23.12. Nutzer wählt Türen-Idee, „aber jede Tür führt in eine andere Welt“ → `doors/doors_skript_v1.txt`. Warum-Logik: alle benutzen Fenster, das Bad hat keins. Wartet auf Freigabe.
- 23.12. Nutzer: „Ja passt, mach die Folge“ → doors in Produktion (Stimme G1 v3, max 2500 Credits).
- 23.12. funny-meitner, **Folge „Every Door“ FERTIG** (DR.tsx, DRWorld.tsx, `doors/`): 93,2 s, 84 Einstellungen, 13 Welten, Stimme G1 (eleven_v3, 687 Credits). Harnblasen-Anzeige als roter Faden. Frage: „Which world would you stay in?“ → Antworten der Zuschauer sind Stoff für eine spätere Folge. Lehren:
  - **Weiße Räume/Flächen** (Bad, Toilettenwelt) überstrahlen sofort: Belichtung je Welt senken, Punktlichter schwächer, Boden/Tischdecke farbig. Leuchtschein HINTER die Tür, nie davor.
  - **Überraschungen auf Verrat prüfen:** Moms Schnurrbart schaute von hinten schon vor der Enthüllung heraus; das Auge war vor „blinked“ zu sehen. Alles, was erst später auftauchen darf, in früheren Einstellungen ausblenden.
  - **Comic-Blasen** am größten Punkt ihres Aufspringens (ca. Bild 4 bis 6) gegen feste Anzeigen oben prüfen, nicht in der Ruhegröße.
  - **In Abschnitten rendern** und fertige Abschnitte schon prüfen, während der Rest rendert (`doors/fs.py` = Bogen mit jedem 3. Bild). Fehlerstellen mit `fixr.sh a-b` nachrendern, `join.py` setzt bildgenau zusammen.
  - `tr.py` vergleicht am fertigen Video Stimme und Untertitel (Wortlaut und Zeit) in unter einer Minute. Abweichung über 12 Bilder ansehen.
- 23.12. Nutzer: Videos müssen so gut werden wie goopie.yt → Auswertung in `REFERENZ_TIKTOKS.md` Abschnitt 8. Plan „Look v4“ (Licht/Farbe ohne Grauschleier, volle Stadt, Haare, Weitwinkel) vorgeschlagen, wartet auf Go.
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
- 24.12. Look-v4-Test **v3** geliefert (`ausgabe/look_v4/look_v4_test_10s_v3.mp4`): Boden-Prüfung über alle 300 Bilder leer. Wartet auf Urteil und auf Go für „Bless You“ (`achoo/achoo_skript_v1.txt`, bis 2.500 Credits, noch NICHT freigegeben).
- 24.12. Nutzer: „Ja“ zu „Bless You“ (bis 2.500 Credits; verbraucht 1.093). funny-meitner, **Folge „Bless You“** (BY.tsx, BYWorld.tsx, `achoo/`): 102,3 s, 68 Einstellungen, Look v4. Lehren:
  - **Kamera im Hochformat:** halbe Bildbreite nur 0,24 bis 0,33 x Abstand. Zwei Figuren brauchen 9 bis 10 Abstand. Jede Einstellung an Anfang, Mitte, Ende prüfen.
  - **Gesicht muss zur Szene passen:** Der Riese lächelte beim Aufheben des Rathauses, obwohl er „very grumpy“ ist. Bei jeder Einstellung Miene gegen Text und Nachbareinstellungen prüfen.
  - **Requisiten durchgehend:** Der Bürgermeister fehlte in sechs Einstellungen in der Rathaustür. Wer „inside“ ist, muss in ALLEN Einstellungen dort sein.
  - **Etwas „auf der Nase“** am Hals-Knoten ausrichten (Lage UND Drehung), sonst rutscht es aus Kamerasicht aufs Auge.
  - **Staub nie als gleichmäßige Reihe** (sieht wie ein Rohr aus): Winkel, Abstand und Größe zufällig.
  - **Keine leeren Bilder nach dem Knall:** Wer wegfliegt, bleibt mit Rauchspur im Bild, die Kamera schwenkt mit, jemand reagiert.
  - **Zerstörung zeigen:** Kamera von oben, das Haus genau unter den Fuß stellen.
  - Wer abhebt, braucht ebenfalls `plant`: Beim Losfliegen kippen die Beine und stecken 1 bis 2 Bilder im Boden (`achoo/check_by.py` hat es gefunden).
  - Rahmung VOR dem Vollrender klären: Nachrendern kostete rund 500 Bilder.
  - **Kleine Deko groß prüfen:** Die Vögel flogen dem Riesen vors Gesicht und sahen aus wie Reißzwecken. Fiel erst am Cover auf. Vor Nahaufnahmen und Riesen ausblenden.
  - **Laut und Bild messen:** Bei Nieser 1 und 6 kam das CHOO rund 0,4 s nach dem Knall. Whisper-Wortanfang ist bei „A-CHOO“ der Anfang vom A. Lautbeginn an der Wellenform messen, dann nur schneiden und Stille verschieben (`achoo/audio/sync.py`, kein Dehnen, kein Pitch).
  - **Geliefert 24.12.** Video 35 MB, Cover „DON'T SNEEZE!“ (Bild 2070), Texte. Prüfung: Bodenprüfung ohne Fund, Transkript passt, -16,2 LUFS. Ton nur gemessen, nicht gehört. Urteil des Nutzers offen.
- 24.12. Nutzer: neue Folge zu Weihnachten → `ideen/ideen_2026-12-24_e_weihnachten.txt`, Empfehlung Idee 1 (Santa nimmt). Nutzer: „Noch mehr Ideen“ → Ideen 5–10 in derselben Datei, Empfehlung 5 (Riesen-Santa) und 1. Wartet auf Wahl.
- 24.12. Nutzer wählt Idee 10 (falsches Geschenk) → `gift/gift_skript_v1.txt`. Freigegeben („Gogogogog“, bis 2.000 Credits).
  - funny-meitner, **Folge „The Wrong Gift“** (WG.tsx, WGWorld.tsx, WGWords.ts, `gift/`): 80 s, 44 Einstellungen, Look v4 bei Nacht + Wohnzimmer. rund 1.090 Credits. Lehren:
  - **Handlung mit der Hand (klopfen, greifen) ausrechnen, nicht schätzen:** `knockAt()` in WG.tsx sucht den Schulterwinkel, bis die Hand auf Deckelhöhe ist, und stellt danach die Figur so hin, dass die Hand genau trifft. Vorher klopfte Max neben das Geschenk.
  - **Füße flach beim Bücken:** Hüfte + Knie + Körperneigung müssen zusammen 0 ergeben (`put()` zieht `lean` jetzt automatisch ab; dazu Hüfte = -Knie). Die Bodenprüfung merkt angehobene Fersen NICHT.
  - **Figur seitlich am Gegenstand, Kamera schräg von der Gegenstandsseite:** Dann sieht man Gesicht, Hand und Gegenstand. Baumseitige Hand nehmen.
  - **Punktlicht am Baum:** Köpfe unter 1,5 Abstand brennen weiß aus. In Nahszenen halbieren.
  - **Figur nie aus dem Bild laufen und dann hineinspringen lassen:** Kamera an die Laufposition koppeln, Pose überblenden (`mixP`).
  - **Gegenstand beim Tragen:** auf 0,8 verkleinern und auf Bauchhöhe, sonst verdeckt die Schleife das Gesicht. Größe beim Aufheben überblenden.
  - Miene „gasp“ hat geschlossene Augen: nicht verwenden, wenn die Figur gerade etwas ansieht (dann „shock“).
  - Schrift auf Karten: Abstand zu den Händen lassen und im Vollbild lesen.
  - **Whisper ordnet kurze Wörter vor/nach Pausen falsch zu:** „it“ stand 14, „I“ 30 Bilder zu früh im Bild. Vor dem Rendern `gift/wort_check.py vo.wav Words.ts` laufen lassen: Jeder Sprechabschnitt muss genau seine Wörter haben. Der Transkriptvergleich allein merkt das nicht zuverlässig.
  - **Geliefert 24.12.** Video 27 MB, Cover „DON'T OPEN IT!“ (Bild 1385), Texte. Bodenprüfung ohne Fund, -16,2 LUFS. Ton nur gemessen, nicht gehört. Urteil des Nutzers offen.
- **FESTE REGEL (Nutzer 24.12., aus dem anderen Chat übernommen): „Wenn Leute reden sollte sich immer nur der Mund bewegen anstatt die Augen und alles“.** Nie zwischen ganzen Mienen wechseln. Umsetzung auf Branch `claude/blissful-cerf-ua0gyn`: `Look4.tsx` `face4(r, "happy~2", …)` = Miene fest, Mundform 0–3; `say()`/`yell()` in `LUEp.tsx`. Vor der nächsten Folge in unser `Look4.tsx` übernehmen (BY.tsx `talk()` wechselt noch ganze Mienen, nicht kopieren).
- 25.12. Nutzer: neue Idee → `ideen/ideen_2026-12-25_f_silvester.txt`, Empfehlung 1 (Silvester-Sprung). Wartet auf Wahl.
- 25.12. Nutzer wählt Idee 4 (einer ist nicht echt) → `fake/fake_skript_v1.txt`. Pointe erweitert: alle außer Max haben einen Reißverschluss am Rücken. Wartet auf Freigabe (bis 2.500 Credits).
- 25.12. Nutzer: „Go“ → funny-meitner, **Folge „One of us is fake“** (FK.tsx, FKWorld.tsx, FKWords.ts, `fake/`): 99,3 s, 64 Einstellungen, Look v4 am Tag, im Abendlicht und auf der Wiese. rund 1.440 Credits. Lehren:
  - **Parallel rendern ist 3x schneller:** Ein Render nutzt nur einen von vier Kernen, auch mit `--concurrency=4`. `fake/par.sh <tag> a-b a-b …` bündelt einmal und rendert vier Abschnitte gleichzeitig mit je einem Tab: rund 1 Bild pro Sekunde statt 1 Bild in 3 Sekunden (2.980 Bilder in rund 50 Min., 9 von 15 GB Speicher).
  - **Erst Vorschau der ganzen Folge, dann der große Render:** `fake/prev.sh 8` (jedes 8. Bild, Viertelgröße) zeigt alle Einstellungen in Bewegung auf 6 Bögen, samt Bodenprüfung. So fielen Fehler vor dem Render auf.
  - **Offener Mund darf nicht immer grinsen:** Mundformen 1–3 waren ein Lächeln, auch bei „mad/oops/shock/flat“. `Look4.tsx` hat dafür jetzt `neg()` (oben rund, unten breit). Beim Essen „happy~n“ statt „eat“ nehmen, sonst schauen die Leute böse.
  - **Getragene Dinge an die Hände hängen, nicht an den Körper schätzen:** Tablett = Mittelpunkt beider Hände + Handhöhe (`trayAt`). Vorher schwebte es vor Mrs. Lee. Die Bodenprüfung merkt so etwas NICHT, also Hände immer im großen Standbild ansehen. Hund streicheln: Schulter -1,6, sonst steckt die Hand im Kopf.
  - **Bei Standbildern/Vorschau den Ordner `/home/user/OpenMontage/projects/phone/public` angeben**, nicht den unter remotion-composer, sonst fehlen die Schriften und der Render hängt.
  - Pausen: `fake/audio/pausen.py` findet Pausen, auf die kein Wortanfang folgt (Whisper-Fehler), vor dem Bauen laufen lassen.
  - Wimpelkette bei z 6 läuft in weiten Einstellungen vor der Tafel: dort ausblenden.
  - **Geliefert 25.12.** Video 34 MB, Cover „WHO IS FAKE?“ (Bild 2468), Texte. Bodenprüfung ohne Fund, Transkript passt, -16,1 LUFS. Ton nur gemessen, nicht gehört. Urteil des Nutzers offen.
- 25.12. Nutzer: noch ein Weihnachtsvideo, passend zum Auspacken am 25. in den USA → `spelling/spelling_skript_v1.txt` (Idee 6 aus Runde E, Max wird „Gary“). Wartet auf Freigabe (bis 2.500 Credits).
- 25.12. Nutzer zu „Spelling Counts“: „Eine bessere Idee?“ → drei neue in `ideen/ideen_2026-12-25_g_auspacken.txt`, Empfehlung 1 (Geschenke rennen weg). Wartet auf Auswahl.
- 25.12. Nutzer zeigt Kanalzahlen (Reichweite zu niedrig) → Auswertung und Plan in `KANAL_ZAHLEN.md` (VOR jeder neuen Folge lesen), kurzes Testskript `runaway/runaway_skript_v1.txt`. Wartet auf Freigabe und auf Studio-Screenshots.
- 25.12. Studio-Daten ausgewertet (`KANAL_ZAHLEN.md`): persoenliche Gefahr in Satz 1–3, "except mine", Hund, 40–45 s testen, keine TikTok-Werbung mehr. Skript v2 `runaway/runaway_skript_v2.txt` wartet auf Freigabe (bis 1.000 Credits).
- 25.12. Nutzer gibt „Presents Run Away… Except Mine“ frei („Ja“, bis 1.000 Credits). Erste kurze Testfolge.
  - funny-meitner, **Folge „Presents Run Away… Except Mine“** (RA.tsx, RAWorld.tsx, RAWords.ts, `runaway/`): 40,9 s, 26 Einstellungen, Look v4 im Schnee bei TAG, Schleife. 628 Credits (zwei Aufnahmen je Absatz). Lehren:
  - **Schleife bauen:** erste und letzte Einstellung benutzen DIESELBE Formel, die letzte mit `f - Gesamtlänge` (negative Zeit). Dann passt der Übergang von selbst. Musik nicht ausblenden, kein Schwarz am Ende.
  - **Bild 1 = Gefahr:** Läuft schon, Verfolger groß hinter der Hauptfigur, Name am Geschenk (MAX) erklärt den Witz ohne Ton.
  - **Kamera nicht in die Häuser stellen:** Südseite steht bei z = 31. Kamera höchstens z = 29,8, sonst Markise riesig vorn im Bild.
  - **Südhaus wirft Schatten bis z = 18:** Szenen ab z = 20 brauchen höhere Sonne (`high` in RA.tsx), sonst Gesichter grau.
  - **Liegende Figur:** `rz: PI/2`, unterer Arm flach nach vorn (aL = [-1.55, 0.05, -0.1]), sonst schwebt der Körper auf dem Arm. Bodenprüfung merkt das NICHT.
  - **Hund im Karton:** 0,3 nach hinten setzen, sonst schaut die Nase durch die Vorderwand.
  - **Schneeflocken** mindestens 3,6 von der Kamera weg, sonst weiße Kugeln vor dem Gesicht.
  - **Geschenk mit Maul:** Deckel (hinten gelagert) als Kiefer, Zähne innen am Deckel, Augen im Spalt. Wirkt sofort bedrohlich und bleibt lustig.
  - **Liegende Figur berichtigt:** Auch mit flachem unteren Arm blieb eine sichtbare Lücke unter dem Körper (Bodenprüfung ohne Fund, erst im großen Bild gesehen). Lösung: Schneehaufen unter die Figur (`heap()` in RA.tsx). Liegende immer groß ansehen.
  - **Untertitel nach Lachern/Pausen prüfen:** „A PUPPY“ stand auf dem Lachen, „MR“ und „HE“ 15–18 Bilder zu früh. `wort_check.py` merkt das nicht. `tr.py` (Abweichung > 12) VOR dem Vollrender auf `vo.wav` laufen lassen, dann kurze Ausschnitte nachmessen.
  - **Geliefert 25.12.** Video 14 MB, 40,9 s, Cover „IT'S CHASING ME!“ (Bild 32), Texte. Bodenprüfung ohne Fund, Transkript passt, -16,1 LUFS. Ton nur gemessen, nicht gehört. Urteil des Nutzers offen.
- 25.12. Nutzer gibt „Your phone shows how close your monster is“ frei („1“, bis 1.000 Credits). Zweite kurze Testfolge.
  - funny-meitner, **Folge „How Close Is Your Monster“** (FT.tsx, FTWorld.tsx, FTWords.ts, `feet/`): 41,3 s, 18 Einstellungen, Look v4 auf dem Sommerplatz + Bus + Bad, Schleife. **Die Kamera ist das Monster:** ihr Abstand zu Max' Gesicht ist immer die Zahl auf dem Handy (6 Fuß = 3,5 Einheiten, Funktion `at()`).
  - **Zuschauer als Figur:** eigene Pfoten hängen an der Kamera (`paw()`, Kameraraum), blitzen vor der Auflösung zweimal auf, danach erschrecken, abwinken, winken, wischen sie. Nebenfiguren schauen vorher schon erschrocken in die Kamera (Hinweis fürs zweite Ansehen).
  - **Abstandsschild** oben (Badge) = dieselbe Zahl wie auf dem Handy, funktioniert ohne Ton.
  - **Handy in der Hand:** `ph()` richtet den Bildschirm zur Kamera; Arm eng am Körper (rz ca. 0,1), sonst ist das Handy am Bildrand abgeschnitten. Beim Lesen halb zur Kamera drehen, sonst sieht man nur die Kante.
  - **ElevenLabs höchstens 5 Anfragen gleichzeitig:** zwei Fassungen nacheinander holen, nicht parallel (Fehler 429, kostet nichts).
  - **Fell aus Kegeln** zeigt dunkle Löcher (offene Böden) -> Kugeln nehmen.
  - Cover verrät die Pointe NICHT.
  - **Einfarbige Flächen im Hintergrund** (Handtuch als rotes Viereck) sehen wie Darstellungsfehler aus -> Stange, Streifen, Falten dazu. Ort muss ohne Ton erkennbar sein: in der Dusche hängt jetzt ein Duschkopf mit Tropfen vorn im Bild.
  - **Cover: Schrift nur zwischen Bild-y 240 und 1680**, sonst schneidet die Rasteransicht (3:4) sie ab.
  - **Geliefert 25.12.** Video 14 MB, 41,3 s, Cover „3 FEET AWAY!“ (Bild 508). Bodenprüfung ohne Fund, Transkript passt, -16,2 LUFS. Ton nur gemessen, nicht gehört. Urteil des Nutzers offen.
- 25.12. Nutzer: „Hol mal für eine kurze Folge alles raus was elevenlabs zu bieten hat“ -> **Fassung X der Monster-Folge** (Komposition `FX` in FT.tsx, FXWords.ts, `feet/el/`), 43,2 s, Urteil offen (Vergleich mit der alten Fassung).
  - **Stimmen (Bibliothek, eleven_v3, ohne Aufpreis, IDs in `el/voices.py`):** Oma = Grandma Rachel, Mr. Peters = Charlie, Handy = Eva, Monster = Nib. Max/Erzähler bleibt G1. Untertitel je Sprecher eigene Farbe (Oma rosa, Peters orange, Monster helllila, Handy rot/weiß).
  - **Geräusche (`el/sfx_gen.py`):** etwa 11 Credits je Sekunde, eine Stimmzeile 4–20 Credits. Immer 2 Fassungen. Tiefe Töne (Stampfer, Spannung) sind am Handy unhörbar -> anzerren und mit eigenen Tönen mischen; `el/vergl.py` misst ab 200 Hz.
  - Gemini als Hörprüfung taugt nur für Sprache, bei kurzen Geräuschen erfindet es Inhalte. Klangbild (showspectrumpic) ansehen.
  - Warnton nie auf den Wortanfang legen („Three“ wurde als „Brave“ verstanden) -> Ton 0,3 s vorher.
  - **Zeit einfügen ohne Vollrender:** `xm()` rechnet neue in alte Bilder um, einzelne Einstellungen laufen länger; nur geänderte Bereiche rendern, Rest aus raw.mp4 (`el/join_x.py`).
- 25.12. Nutzer: Haus-Skript erst Gemini fuer zwei Meinungen geben, dann entscheiden -> **Folge „Your Shadow Can Talk“** (SD.tsx, SDWorld.tsx, SDWords.ts, `shadow/`), 36,3 s, 17 Einstellungen, Schleife, rund 770 Credits.
  - **Ablauf Meinungen:** zwei verschiedene Modelle, gleiche Frage, Google-Suche an, Kanal anonym (`ideen/gemini_meinung.py`). Dann eigenes Skript, zweite Runde ohne Suche. Beide fanden unabhaengig dieselbe Schwaeche: Gefahr fuer den Helden kam zu spaet, Vergangenheitsform („I RAN“) bremst -> direkt rufen („RUN!“).
  - **Versteckter Hinweis ab Bild 0:** der zweite Schatten mit Hoernern steht schon da, niemand erwaehnt ihn; Kommentarfrage „Did you spot it in the first second?“.
  - **Sprechende Schatten:** flach gedrueckte Rigs (`makeShadow`, z-Skala 0.012) an der Wand, Augen/Mund als eigene Flaeche. Gelenkkugeln + Schulterbalken noetig, sonst schweben Arme und Kopf neben dem Koerper. Echter Schattenwurf der Figur AUS, sonst drei Schatten.
  - Wer umarmt, darf kein Gesicht verdecken: beide Arme pruefen. Winkende Hand steil nach oben, sonst abgeschnitten.
  - **Schleife:** auch `live()` und `GF.f` im letzten Shot mit q = f - T fuettern, sonst springt das Bild um einige Pixel.
  - Zaehler-Schild („SHADOWS 1/2/3“) erklaert die Folge ohne Ton.
  - **Geliefert 25.12.** 12,4 MB, Cover „THAT'S NOT ME!“ (Bild 440). Bodenpruefung ohne Fund, Transkript passt, -16,0 LUFS. Ton nur gemessen, nicht gehoert. Urteil offen.

- **26.12. Testfolge 4 „Your mirror is five seconds AHEAD“ (35 s, 1050 Bilder, mirror/, MI.tsx + MIWorld.tsx + MIWords.ts):**
  - **Echte Regel statt gemalter Tricks:** Spiegelbild = dieselbe Bewegungsfunktion mit f + 150 in einer Gruppe mit scale.z = -1. So passt alles auf das Bild genau. Oeffentliche Regel also immer: `maxAt(f)` echt, `maxAt(f + AH)` im Spiegel.
  - **Countdown-Kreis 5-4-3-2-1** erklaert die Folge ohne Ton und baut Spannung auf.
  - **FEHLER (vor Lieferung gefunden): Mund bewegte sich nicht**, weil Sprecher Max die Kennung "" hat und `o.mouth && ...` dann falsch ist. Immer `o.mouth !== undefined`. Pflicht: in JEDER Sprechzeile zwei Standbilder ansehen, ob der Mund aufgeht, auch beim Haupterzaehler.
  - **Sprecher muss zu sehen sein:** Pointe nicht nur mit Ruecken zeigen. Erst Spiegel (leer), dann Schnitt auf das Gesicht.
  - Haende/Krallen in Umarmungen unter Mundhoehe (Schulter-Pitch hoechstens ca. -0.95). Schaum unter den Mund.
  - Figuren erst NACH dem Schnitt umstellen (Schluessel auf Bild Schnitt - 1 mit Dauer 1), sonst rutschen sie sichtbar.
  - Gegenstand am Mund (Zahnbuerste): Spitze jedes Bild auf den Mundpunkt rechnen (`inMouth`) und weich ein-/ausblenden.
  - Spiegelraum: Boden-Verlaengerung nur in Gegenschuss sichtbar, sonst flimmern zwei Boeden. Schatten am Vorhang muss mit der Beule nach vorn wandern.
  - **Geliefert 26.12.** 12,0 MB, Cover „5 SECONDS AHEAD!“ (Bild 272). Bodenpruefung ohne Fund, 42 von 44 Woertern erkannt (fehlend „HA!“, „Uh...“), -16,0 LUFS, Spitze -3,4 dBFS. 619 ElevenLabs-Credits. Ton nur gemessen, nicht gehoert. Urteil offen.

## FESTE REGEL (Nutzer, 26.12.): Immer 3 Meinungen
Jede Idee, jedes Skript und jede wichtige Kanal-Entscheidung VOR der Vorlage beim Nutzer mit zwei Gemini-Modellen (gemini-pro-latest + gemini-3.8-flash) diskutieren: Runde 1 = unabhaengige Meinungen, Runde 2 = jeder antwortet auf die anderen, dann Ergebnis mit offen genannten Streitpunkten. Vorlage: ideen/runde_k/. Keine persoenlichen Daten des Nutzers mitschicken. Seit 26.12. auch das FERTIGE VIDEO (hide/gem_video.py), einmal je Folge.

- **26.12. Testfolge 5 „When you hide something, it GROWS“ (29,5 s, 885 Bilder, hide/, HI.tsx + HIWorld.tsx + HIWords.ts):**
  - **NEU, ab jetzt Pflicht: fertiges Video an beide Gemini-Modelle** (`hide/gem_video.py`, 480 px, 3 Bilder/s, etwa 8.500 Tokens je Modell). Nutzer hat Preisstufe 1 mit wenig Guthaben (2,52 EUR am 26.12.) -> nur einmal je Folge schicken. Danach JEDEN Hinweis am Bild pruefen: Pro erfand „Junge springt in die Vase“ und „Oma gleitet ohne Gehbewegung“. Echt waren: Schranktuer durch die Arme, Schrankszene zu langsam, Keller ohne Grollen. In der Token-Abrechnung steht kein Ton -> unklar, ob sie den Ton wirklich hoeren.
  - **Straffen ohne Neurender (`hide/straff.py`):** Pausen doppelt so schnell (jedes 2. Bild weg), `nf(f)` rechnet Toene und Woerter um. Tonschnitte nur in GEMESSENE Stille legen (zwei lagen erst im Atmer).
  - Wortende in `bau.py` nach Pegel kuerzen, sonst bewegt sich der Mund in Sprechpausen („Max. ... What are you hiding?“).
  - Federndes Wachsen schwingt ueber -> Hoehe begrenzen, sonst steckt der Kopf in der Decke.
  - Riesensohlen von vorn sahen wie ein Garagentor aus -> Fuesse als V drehen, rote Sohle mit Profil.
  - `SKY.top/hor/bot` muss jede Folge selbst setzen, sonst weisser Himmel. Tueren und Deckel, die zuschlagen, gegen die Figur davor pruefen.
  - **Geliefert 26.12.** Cover „DON'T HIDE ANYTHING!“ (Bild 503, ohne Keller-Pointe). Bodenpruefung ohne Fund, 45 von 46 Woertern erkannt (fehlend „Ugh!“), -16,1 LUFS, Spitze -3,9 dBFS. Rund 465 ElevenLabs-Credits. Ton nur gemessen, nicht gehoert. Urteil offen.
  - **Urteil Nutzer 26.12.: Oma-Stimme (Grandma Rachel) „sehr langweilig“**, nicht so interessant wie Max. Messung bestaetigt es: Zeile „We don't hide things“ hatte nur 4,9 Halbtoene Umfang. Nebenrollen brauchen genauso viel Schauspiel wie Max: Regie-Tags mit Gefuehlswechsel, Grossschreibung, Lacher/Atmer. Hoervergleich A Rachel lebhaft, B Nana Margaret, C Harriet, D Dolly (`hide/audio/oma_test.py`, Aufnahmen in `hide/raw/oma/`), Wahl offen.

## GRUNDREGEL (26.12., vom Nutzer freigegeben): EINE Erzaehlstimme
- Nutzer: „Keine anderen in this town Videos haben mehrere Stimmen.“ Geprueft: 12 fremde Videos (0,8–26,8 Mio. Aufrufe, je bis zu 60 s abgeschrieben): **in allen 12 erzaehlt eine Ich-Figur durchgehend, Dialoge werden zitiert** („Grandma said ...“), alle 2–3 s ein neuer kleiner Witz/Fakt. Unsere Folgen seit 25.12. waren Theaterstuecke mit Dialog. Einschraenkung: nur erfolgreiche Videos geprueft, also kein Beweis, dass die Stimme der Grund ist.
- Beide Gemini-Modelle haben ihre Meinung danach geaendert (ideen/runde_stimme/). Zitate knapp: „I lied:“, „She smiled:“ statt „and then she said“.
- Gilt ab sofort fuer ALLE neuen Folgen: nur Max (G1). Andere Figuren werden von ihm zitiert und leicht nachgeaefft; ihre Muender bewegen sich nur bei ihren Zitaten, bei „she said“ ist der Mund zu (Untertitel-Kennung „n“ = Erzaehler). Skript v3 der Versteckt-Folge: ideen/runde_stimme/skript_v3.txt.
- **Arm-Luecke (selbst gefunden, war in der ersten Lieferung drin):** seitlich gehobene Arme standen mit Abstand neben dem Koerper. `fitArms(r)` aus HI.tsx nach jedem `pose2` aufrufen (Schulter rutscht mit).
- Transkripte neu erstellen: Referenzvideos liegen nur im Scratchpad (ref/, insp/, ref5/).
- **Neue Stimme auf alte Bilder (Gemini Pro 3/10, zu Recht):** Text darf nie nacherzaehlen, was man schon gesehen hat. Der Satz muss zum Bild gehoeren, das gerade laeuft. Geloest mit „ONE tiny piece of Grandma's vase! ... Not so tiny anymore.“ (Kontrast Text/Bild). Kuenftig zuerst Erzaehltext, dann Bilder bauen; Standbilder > 2 s pruefen.
- Uebergang zur Schleife hoechstens 0,5 s (vorher 1,1 s Stillstand; beide Geminis einig).
- Gemini-Runde zum fertigen Video: Flash 6,5/10, Pro 3/10 (vor der Korrektur). Falsch waren „Oma bewegt den Mund nicht“ (dort spricht der Erzaehler) und „komplette Stille am Ende“ (gemessen -25,7 dB, also nur leiser).
- Credits: neue Sprachspur 682 statt freigegebener 500. Kuenftig VOR dem zweiten Take zusammenrechnen.
- Schlussfassung 34,4 s, 1032 Bilder: hide/join2.py (alter Render + neu gerenderte Bilder 100–317).

## 26.12. Folge „Every house shows how many people are INSIDE“ (Hausschild, 35,1 s, 1054 Bilder, house/, HS.tsx + HSWorld.tsx + HSWords.ts)
- **Wortzeiten nach Sprechpausen NIE nur von Whisper nehmen:** „TWO“, „GIGGLED“, „Way/Too/WIDE“ standen 13–20 Bilder zu frueh, weil Whisper die Pause dem naechsten Wort zuschlaegt. Der Transkript-Vergleich (84/84) merkt das nicht. Pflicht: Anfang jedes betonten Wortes an der Lautstaerkekurve pruefen. Korrektur je Aufnahme in `audio/fix.json` (Versatz pro Wort), `bau.py` uebernimmt sie. Danach Alarm, Blende, Mimik und Toene auf dieselben Bilder legen.
- Nur EIN offener Mund im Bild: der Mund der Figur, die gerade zitiert wird. Bei „Who's on the phone?“ sah Max mit offenem Schreckmund wie der Sprecher aus (`shut: true`).
- Keine weissen Staubbaelle bei Umarmung/Stopp: sahen neben den Fuessen wie Knochen aus.
- Figuren hinter Fenstern: Haende und Fuesse nach allen Seiten pruefen, sie stecken sonst durch die Hauswand (erst in 2,3-facher Vergroesserung gesehen). Waehrend einer Szene keine Figur langsam verschieben, ohne dass sie geht (Oma „glitt“).
- Canvas: nach `clip()` und neuem `beginPath()` malt `stroke()` den falschen Pfad -> Path2D verwenden.
- Geminis zum fertigen Video: Flash 6,5/10, Pro 5/10, beide verstanden die Geschichte ohne Erklaerung. Richtig: Suche zog sich, Oma glitt, Laecheln brauchte staerkeren Ton. Falsch: „Omas Mund bewegt sich nicht“, „Untertitel should fehlt“, „harte Schleife“ (gemessener Unterschied letztes/erstes Bild 1,1 von 255). Die Korrekturfassung haben sie nicht nochmal gesehen (Guthaben).
- 422 von 1.000 freigegebenen ElevenLabs-Credits. Nur einzelne Bildbereiche nachgerendert (`join.py`, Liste F).

## 26.12. Folge „Every door tells you when someone will KNOCK“ (Es klopft, 37,1 s, 1112 Bilder, knock/, KN.tsx + KNWorld.tsx + KNWords.ts)
- **Haende muessen das Moebel auch BERUEHREN:** Beim Sofa schwebten sie ueber der Lehne, Max schob Luft. Bodenpruefung und Uebersichtsblaetter melden das nicht. Pflicht: jede Schieb-/Halte-Szene in 1:1-Ausschnitten ansehen.
- **Enthuellung exakt aufs Wort:** Im Schluesselloch war Max schon bei „And“ ganz zu sehen statt bei „ME“. Schwenk so legen, dass er auf dem Pointen-Wort endet.
- **Toene im Mix messen, nicht nur in der Toenespur:** Klopfen war 5 dB leiser als die Stimme, beide Geminis hoerten Sog bzw. Moebelruecken nicht. mix_hs.sh jetzt sfx 0.55, ratio 3 (vorher 0.32, ratio 4).
- Schranktuer von vorn: wenn die Figur vor dem Griff steht, sieht man das Oeffnen nicht. Erst seitlich stehen, Tuer ganz auf, dann davortreten.
- Ins Portal saugen: Arme und Kopf ausblenden, sobald sie hinter der Portalflaeche sind, sonst stecken sie im Schrank.
- KNOCK!-Schriften nie gleichzeitig: 10–11 Bilder Lebensdauer, zweite an anderer Stelle.
- Cover: nicht den Blinzel-/Seufzer-Moment nehmen, sondern aufgerissene Augen.
- Geminis (Fassung vor der Korrektur): beide 8/10, beide verstanden die Geschichte. Beide: drei Moebelstuecke hintereinander (0:09–0:14) koennten zu lang sein -> an der Bindungskurve pruefen. Falsch: „Haende im Sofa/Kissen“, „kein Moebelton vorhanden“ (war da, zu leise), „Schleife ruckt“ (Unterschied 0,6 von 255; Pro nannte sie fehlerlos).
- 354 von 1.000 freigegebenen ElevenLabs-Credits.

## 27.12. Folge „Every puddle shows how DEEP it is“ (Die Pfuetze, 34,2 s, 1026 Bilder, puddle/, PD.tsx + PDWorld.tsx + PDWords.ts)
- **Zahlen im Bild nie am Rand oder Ton in Ton:** Hoch 9:16 zeigt nur 0,466 x Abstand in der Breite. Vor dem Bau rechnen: Schild + Figur muessen hineinpassen. Rote Zahl vor roter Tuer war unlesbar -> weisser Rand.
- **Grosse Bewegung ganz ins Bild:** Das Monster sprang waehrend eines Schnitts und einer Kamerafahrt hinter Max; ein Gemini las es als „teleportiert“. Loesung: weite, ruhige Kamera, vorher ducken, Kamera faehrt erst nach der Landung.
- **Tropfen:** Kugeln wirken wie Blasen und flogen durch den Koerper. `drops().add(..., Geschwindigkeit)` streckt sie in Flugrichtung; Start ausserhalb der Figur.
- **Erstes Bild muss leben:** Blasen, Ringe und Blinzeln laufen ueber die Schleifengrenze (Zeit q = f - T im Schluss).
- Gehaltenen Gegenstand so tief halten, dass der Mund frei bleibt (nur der Mund zeigt, wer spricht).
- Hinweis nur dort verstecken, wo er zur Logik passt: Augen IN der Pfuetze, nicht ein zweites Monster hinter dem Haus.
- Gesicht „gasp“ hat geschlossene Augen (Niesen!). Zum Staunen „oops“ oder „shock“.
- Standbilder: Bildnummern mit KOMMA trennen (`st.sh a "0,40,80"`).
- Geminis (Fassung vor der Korrektur): 8/10 und 4/10; beide verstanden alles und lobten die Schleife. Kritik an 0:03–0:05 (zwei flache Pfuetzen) -> an der Bindungskurve pruefen.
- 340 von 1.000 freigegebenen ElevenLabs-Credits.

## 27.12. Folge „Every bark shows how DANGEROUS something is“ (Der Hund bellt DICH an, 27,7 s, 830 Bilder, bark/, BK.tsx + BKWorld.tsx + BKWords.ts)
- **Leerlauf nachtraeglich schneiden ohne Neurendern:** `bark/cut.py` (Liste CUT) nimmt Bilder direkt vor harten Schnitten aus Stimme, Toenen und Bild (`join.py` liest dieselbe Liste). Vorher Pegel der Stimme im Schnittbereich ausgeben lassen, sonst wird ein Wort gekappt (ZERO endete spaeter als gedacht). 1,3 s gespart.
- **Stimme am Satzende pruefen:** n06 hatte 0,2 s nach dem letzten Wort einen Stoerlaut. Energiekurve bis zum Schluss ansehen.
- **Muetze/Hut am Kopf:** an `r.curls` haengen und um y = -0.62 verschieben (Koordinaten wie hair4), sonst schwebt sie.
- **Hand auf Tier:** Armwinkel in einer Schleife suchen, bis die Handhoehe zum Kopf passt, dann die ganze Figur in x/z nachruecken (Szene GOOD).
- **Wasserstrahl muss die Oberflaeche treffen:** Zielpunkt aus dem Koerperradius `gr(y)` berechnen, nicht fest davor setzen.
- **Durchsichtiger Riese:** zwei Durchgaenge (erst nur Tiefe, dann Farbe mit Randleuchten) + Schnittebene, damit er von oben nach unten sichtbar wird. Sonst sieht man innere Kanten.
- Seitlicher Schritt: `walkP(f * 0.38)` bei 2 Einheiten in 18 Bildern; 0.6 rutscht.
- Knurren/Schritte unter der Pointe leiser als die Stimme halten (Ziel: mindestens 5 dB darunter, mit cut-Pegeln messen).
- Geminis (Fassung vor der Korrektur): beide 7,5/10, beide verstanden alles, Schluss „brilliant/fantastic“. Berechtigt: Leerlauf 0:11–0:21, Strahl, Zaun, zu schwache Toene. Falsch: „harte Schleife“ (Unterschied 0,7 von 255; Pro nannte sie nahtlos). Offen: Gnom + Postbote (0:02–0:06) evtl. lang -> Bindungskurve.
- 297 von 1.000 freigegebenen ElevenLabs-Credits.

## 27.12. Folge „NEVER touch a snow globe“ (Die Schneekugel, 23,8 s, 714 Bilder, globe/, SG.tsx + SGWorld.tsx + SGWords.ts)
- **Welt in der Welt:** kleiner Max, Max und Riese kopieren in jedem Bild dieselbe Haltung (`copyPose`), Massstab S = 24. Dadurch versteht man die Logik ohne Erklaerung.
- **Kamera durch die Kugel:** Endkamera in der Kugel = Startkamera ueber der echten Stadt, geteilt durch S, dazu ein kurzer weisser Blitz. So geht die Schleife ohne sichtbaren Schnitt auf.
- **Der Text braucht eine sichtbare Ursache:** „BAD DOG!“ wirkte falsch, weil der Hund im Sturm nur mitflog (Hinweis von Gemini pro, berechtigt). Jetzt beisst der Hund in die Kugel und schuettelt sie.
- **Kein doppeltes Landen:** Max stand am Ende des Sturms schon am Boden und fiel nach dem Schnitt nochmal. Bilder vor dem Schnitt weglassen (cut.py), sodass Fallen in Fallen uebergeht. Letztes und erstes Bild jedes Schnitts vergleichen.
- **Riese hinter dem Riesen:** helle Silhouette sah aus wie eine Wolke. Dunkle Silhouette + zwei leuchtende Augen, die genau auf dem Pointenwort aufgehen, liest man sofort.
- **Nahaufnahme durch Glas:** Gegenstand nicht mit dem Koerper verdecken und nicht vors Gesicht; Hoehe der Kugel so waehlen, dass das Gesicht UEBER dem kleinen Haus steht.
- Fliegende Sachen im Sturm hinter die Hauptfigur legen (z -1.6), sonst fliegen Autos durch Koerper und Laterne.
- Schleife messen: Unterschied letztes->erstes Bild mit dem zwischen zwei normalen Nachbarbildern vergleichen (hier 8,8 gegen 7,5 bis 10,1), nicht mit einem festen Grenzwert.
- Geminis (Fassung vor der Korrektur): beide 8/10, beide verstanden die Idee und lobten die Schleife. Offen: Mitte 0:13-0:18 evtl. langsam -> an der Bindungskurve pruefen.
- 280 von 1.000 freigegebenen ElevenLabs-Credits.

## 27.12. Folge „Don't Speak Or You Sink!“ (Sprechen = Sinken, 23,5 s, 704 Bilder, talk/, TK.tsx + TKWorld.tsx + TKWords.ts)
- **Regel haengt an den Wortzeiten:** die Einsinktiefe wird aus TKWords berechnet (`EV`, `depth`), Bild, Wellen, Spritzer und Toene laufen dadurch genau auf dem Wort.
- **Index-Falle:** Wortnummern in Code immer gegen TKWords zaehlen (SPAGHETTI war um 1 verschoben).
- **Boden als Wackelpudding:** `jelly()` + `plaza()` (Hoehenfeld mit Delle, Rand und Wellen); alle Fuesse und Gegenstaende nehmen ihre Hoehe aus derselben Funktion `H(x,z)`.
- **Schluss muss die Richtung zeigen:** Fallen von oben gefilmt lasen BEIDE Geminis als „in die Luft geschossen“. Von der Seite, Fuesse zuerst aus einer Wolke = sofort klar.
- **Pausen in der Stimme kuerzen statt Bild schneiden:** Stille in bau.py herausnehmen, Satz spaeter beginnen, leere Bilder vor dem harten Schnitt mit CUT entfernen.
- **Mund zu als Standard:** Gesicht „shock/oops“ ohne ~0 hat einen offenen Mund. Hauptfigur ausserhalb der Woerter immer `~0`.
- Unsichtbare Figuren in jeder Szene ausdruecklich ausblenden (Hund stand sonst mitten im Bild).
- Geminis (Fassung VOR der Korrektur): 6,5 und 7/10. Berechtigt: Schluss, langsames „stop talking now“, steifes Seil, Apfel, Schildwechsel. Falsch: „Hund sinkt nicht“. Offen: Lehrerin 0:08-0:11 evtl. langsam -> Bindungskurve.
- 200 von 1.000 freigegebenen ElevenLabs-Credits.

## 27.12. Folge „Never Turn Off The Light!“ (Licht aus = Monster naeher, 23,2 s, 696 Bilder, light/, LT.tsx + LTWorld.tsx + LTWords.ts)
- **Eine Klickliste steuert alles:** `DK` (dunkel von-bis), `NUM` (Zahl), `MZ` (Platz des Monsters). Bild und Toene haengen an denselben Bildern.
- **Kamera hoch (y 3,4-3,8), wenn hinten etwas Wichtiges steht:** Bei Augenhoehe verdeckte Max' Kopf das Monster in jeder Einstellung.
- **Dunkel heisst nicht schwarz:** Augen und Zahl leuchten, Restlicht so hoch, dass Umrisse sichtbar bleiben (hemi 0,15). Sonst sieht man auf dem Handy nichts.
- **Tuer breiter als die Figur bauen** (Fellmonster 2,6 breit), sonst geht es durch den Rahmen.
- **Nahaufnahme mit grosser Figur:** erst den vorderen Arm aus dem Bild drehen; Kamera nie rechts vom Schrank (verdeckt die Steckdose).
- **Untertitel enden vor dem Szenenschnitt** (Regel in `Word`: Wort mit weniger als 5 Bildern Rest nach dem Schnitt wird dort ausgeblendet). Gerne uebernehmen.
- **Namen in Root.tsx:** `LT_T` gehoert schon LookTest, deshalb heisst die Komposition `LTO` / `LTOCover`.
- **Gemini-Guthaben ist leer (Fehler 402, 27.12.)**: fertiges Video wurde NICHT von den Geminis bewertet, nur das Skript davor.
- 242 von 1.000 freigegebenen ElevenLabs-Credits.
- **Nachtrag 28.12. (Gemini wieder aufgeladen):** Fertiges Video 7 (Flash) und 5 (Pro). Beide: Oma-Szene bricht die Spannung, steigende Zahl am Ende widerspricht der Regel, Bellen zu leise. -> Neue Fassung `..._ohne_oma_musik.mp4` (20,5 s): Oma raus (CUT 138-218), Arm leuchtet beim Wegziehen, Bellen lauter. Falsch: „kein Bellen“ (war da, aber leise). **Lehre: Wenn beide Geminis eine Szene schon im Skript streichen wollen, streichen. Kein Ortswechsel mitten in der Spannung.**

## 28.12. Folge „Why Are There 2 HEARTS In My Room?!“ (Bett ist das Monster, 17,1 s, 513 Bilder, hearts/, BH.tsx + BHWorld.tsx + BHWords.ts)
- **Beide Geminis (fertiges Video 1. Fassung: Flash 6,5 / Pro 5) wollten das Ausspucken am Ende weg**, obwohl beide das Skript mit 8,5 bewertet hatten. Ruelpser + Flug ist raus. Neu: Maul schnappt zu, gezackte Kiefer schliessen sich ueber dem Bildschirm (`Jaws`), 5 Bilder schwarz, Schleife. Neue Fassung nicht noch einmal bewertet.
- **Bewegung muss den naechsten Ort erklaeren:** Erst sprang Max hoch, landete wieder im Bett und lag dann ploetzlich darunter. Jetzt wirft ihn der Rums vom Bett auf den Boden.
- **Figur wird verschluckt:** erst nach hinten kippen, dann Kopf voran hinein, dann absenken, erst danach Deckel zu. Sonst geht der Kopf durch den Deckel.
- **Wer auf einer Decke sitzt, die sich woelbt, muss mit hoch** (y haengt an derselben Zahl wie die Decke).
- **Blick unter das Bett:** Kamera unter dem Bett (y 0,26), Kopf der Figur per `neck.getWorldPosition` an die Wunschstelle schieben statt Drehung raten.
- **„[relieved, laughing] Oh!“ wurde zu „Ho ho ho“, „[relieved sigh]“ zu „Ugh“.** „[relieved, happy] Oh, it's just ...“ in einem Atemzug klappt.
- **join.py: Schnitt (CUT) nicht genau 1 Bild neben eine Abschnittsgrenze legen**, das Einzelbild geht verloren und der Ton ist versetzt. Immer Bildzahl von raw.mp4 mit dem Ton vergleichen.
- Wiederverwendbar: `bed()` (Augen, Lider, Maul, Zunge, Beule), `room()`, Anzeige `clkMat(w)`, `Jaws`. 267 von 1.000 freigegebenen ElevenLabs-Credits.

## 29.12. Folge „Why Is The Elevator Coming UP From Floor -99?!“ (18,9 s, 566 Bilder, elevator/, EV.tsx + EVWorld.tsx + EVWords.ts)
- **Beide Geminis (fertiges Video, 1. Fassung): Flash 8, Pro 6.** Idee und Schleife gelobt. Umgesetzt: Alarmlicht, staerkeres Beben, lauterer Ton beim Hochrasen von -99; Pfote. Falsch: „Tueren bleiben offen“ (gehen bei 13,3 s zu, vom Monster verdeckt), „Mund bewegt sich nicht bei 8,5 s“ (Sprechpause). Neue Fassung nicht noch einmal bewertet.
- **Umarmung/Festhalten nie mit geratenen Winkeln:** Die Kralle steckte in Max' Bauch. Jetzt loest `clingArm()` den Monsterarm auf einen festen Punkt auf der Schulter (Ellbogen vorn), `setArm()` klappt beim Wechsel erst den Ellbogen ein, damit die Pfote nicht durchs Gesicht wischt. Uebergaenge immer Bild fuer Bild ansehen.
- **Zahl, die der Erzaehler nennt, muss genau auf dem Wort umspringen:** Start bei -12, damit „MINUS NINE“ exakt mit -9 zusammenfaellt.
- **Schleife mit Licht:** letzter Lichtwert muss auf den Wert von Bild 0 zurueck (Glut unter der Tuer).
- **Dellen als glatte Halbkugeln sehen wie Baelle aus** -> flacher Faustabdruck mit Knoecheln und Rissen. Delle ausblenden, wenn die Tuer aufgleitet.
- **Skript-Ersetzungen:** nach dem Verschieben von Bildnummern (+6) immer pruefen, ob der Ersetzungslauf wirklich „ok“ meldet, bevor man Bilder beurteilt.
- Wiederverwendbar: `hallway()` (Tueren, Dellen, Anzeige, Schachtbild, Knopf), `furry([5 Farben])`, `suitcase()`. 221 von 1.000 freigegebenen ElevenLabs-Credits.

## 29.12. Folge „Never Be The 50th Kid On This Bus!“ (61,1 s, 1834 Bilder, bus/, SB.tsx + SBWorld.tsx + SBWords.ts)
- **Lebendes Fahrzeug** `bus()` in SBWorld: Augen (lx, ly, lid, brow, pup), Mund aus zwei Kurven (smile, open, mw), Tuer, Beulen (bul), Raeder abwerfen (pop), Anzeige. `kid(i, retro)` = einfache Kinder fuer Gruppen, `strap()` = Gurt entlang einer Kurve.
- Gelernt: **Brauen-Vorzeichen zuerst pruefen** (sah traurig statt boese aus). **Pupille braucht Abstand zum Lid**, sonst flackert sie (Tiefenkampf). Lid ueber 0,3 verdeckt die Pupille: boese = 0,15-0,25, erschrocken = -0,35.
- **Zaehne nie als Kaesten** in einen gebogenen Mund setzen (ragen an den Mundwinkeln heraus): als Flaechen, die beiden Kurven folgen. Mund nie breiter als die Haube.
- Wird eine Requisite von der Figur verdeckt (Gehhilfe in der Tuer): Gegenschuss von innen statt Kamera-Schieberei. Schild/Pfosten bei Seitenfahrten vorher durchrechnen.
- Kinder in Fenstern bewegen den Mund nicht (nur Max spricht). Herausfliegende Figuren mind. 4 Bilder Abstand, sonst stecken sie ineinander.
- Leere Sitze muessen eindeutig sein: alle anderen Reihen besetzen.
- Geminis (Fassung 1): Flash 7,5, Pro 5. Richtig: Figuren ineinander, Gehhilfe schwebt, Gurtschloss zu leise, zu wenig Umgebung -> behoben. Falsch: „gleitet ohne Laufbewegung“. Nur Flash wollte die Kreidezeichnung streichen (bleibt, erklaert die Regel). Neue Fassung nicht noch einmal bewertet.
- Stimme: 66 s waren zu lang -> Pausen auf 5 Bilder gekuerzt + atempo 1,07 (Tonhoehe gleich). Credits: 671 (555 Stimme + 116 Geraeusche) von max. 1.200.

## 29.12. Folge „Never Count Your Basement Stairs!“ (41,8 s, 1253 Bilder, stairs/, KS.tsx + KSWorld.tsx + KSWords.ts) = Vorlage fuer den DUESTEREN, erwachseneren Stil
- **Filmlicht**: hemi nur 0,12-0,4, environmentIntensity 0,02-0,05, FogExp2 0,055, EIN SpotLight als Taschenlampe (I 15-150, je naeher das Ziel desto weniger, sonst ueberstrahlt helles Papier/weisse Schuhe), schwaches blaues Fuell-Licht an der Kamera fuers Gesicht, Staubpunkte, sichtbarer Lichtkegel (ShaderMaterial). bloom 0,42, thr 0,95, vig 0,42.
- **Treppen gehen**: `walk()` + Bein-IK mit Fussgelenk (Sohle immer waagerecht): Koerperhoehe = kleinste Hoehe, aus der beide Fuesse ihre Stufe erreichen. Schwungfuss erst nach vorn, dann runter (sonst durch die Stufenkante). Wiederverwendbar.
- **Text auf Stufen**: nur vordere 2/3 der Stufe beschriften, Nachbarstufen leer, Kamera steil von oben. Text hoechstens 41 % der Stufenbreite.
- **Zustand nie von der vorigen Szene erben** (Tuer stand je nach Render-Abschnitt anders -> Lichtsprung bei Bild 324). Jede Requisite am Anfang jedes Bildes auf Standard setzen.
- Tuer schwingt von der Figur WEG, sonst geht die Hand durch die Tuer.
- Schattenspiel an der Wand (`shadowPlay`) erzaehlt Gefuehle ohne Worte. Hinweise in den Requisiten: Riegel aussen, Messstriche nur bis 6, nasse Kinderfuesse nach OBEN.
- Papas Ruf: Hall + Bandpass auf Max' Stimme (keine zweite Stimme noetig).
- Geminis: beide 8/10 fuer Fassung 1. Umgesetzt: Pausen gekuerzt, Schritte und Klopfen lauter, Hall, klares Schlussbild (erster Max dreht sich zu uns). Neue Fassung nicht noch einmal bewertet.
- Credits: 588 (396 Stimme + 192 Geraeusche) von max. 900.
- **Einzelbild-Blitzer**: In dunklen Szenen mit starker Lampe + Bloom kann EIN Bild einen hellen Fleck haben (hier 267 und 904). Auf Kontaktbogen jedes 3. Bild leicht zu uebersehen -> nach jedem Render `blitz.py <video>` laufen lassen, Treffer mit Bild davor/danach ansehen, Fix wie `stairs/blitz_fix.sh`.
- Zaehltafel/Schilder: Endbild der Kamerafahrt pruefen, alle Ziffern muessen ganz im Bild bleiben. Lampe wird schwaecher, wenn sie auf helles Papier schwenkt.

## 30.12. Folge „Never Hug Your Mom At 1!“ (49,5 s, 1485 Bilder, hug/, HG.tsx + HGWorld.tsx + HGStreet.tsx + HGWords.ts) = Vorlage fuer Gefuehl, Umarmungen, Zahlen ueber Koepfen
- **Boden**: `plant()` hebt nur an, senkt nie ab -> kniende/sitzende Figuren schwebten 0,2-0,35. Fix: `root.position.y += Y - lowest(r)` (Option `free:true` in `act()`).
- **Haende**: `hand(n,i,Ziel,pol)` = Arm mit Schulter+Ellbogen auf einen Weltpunkt. Hand-Index haengt an der Figur: schaut sie weg (ry=PI), ist Index 0 = Welt +x.
- **Umarmung filmen**: `hug()`. Der Aermel des Grossen verdeckt schnell das Gesicht des Kindes. Loesung fuer die Gesichts-Nahaufnahme: Kamera fast genau hinter der Schulter, Kind weiter zur Seite, Erwachsener setzt sich auf die Fersen (lL/lR -1,05/2,45), Kinderhand UNTER dem Arm. IMMER ein Bild mit offenem Mund pruefen.
- **Hand an der Scheibe**: von hinten gefilmt sieht man nur den Aermel. Kamera seitlich an die Scheibe (Profil), dann sieht man beide Haende.
- **Leuchtzahlen**: Licht 1,5 zur Kamera vorziehen, sonst ueberstrahlen Haare. Zahl nie direkt auf den Kopf.
- Haarstil "flat" (Look4.tsx) = ohne die zwei abstehenden Straehnen („Hasenohren“) fuer alte Figuren.
- **Schnitte**: vor jedem CUT den Pegel der Stimme bildgenau ansehen, Untertitel-Ende ist nicht Stimmen-Ende (2 Schnitte lagen noch im Wort).
- Geminis (Fassung 1): Geschichte beim ersten Sehen verstanden; 7,5 und 6 von 10. Kritik: Leerlauf bei 0:20-0:25 (gekuerzt), Glockenton bei Null zu leise und Schritte (lauter gemacht), Einstiegssatz ist am Ende falsch (Absicht: der Irrtum der Stadt, vom Nutzer freigegeben).
- Credits: 592 (403 Stimme + 189 Geraeusche) von max. 900.
- **join.py verlor Bilder**: Abschnitte mit nur EINEM Bild verschwanden beim Zusammensetzen (hier 3 Bilder, Ton lief vor). Behoben (tpad + trim je Abschnitt, setpts=N/30/TB). Alte join.py-Kopien haben den Fehler noch: hug/join.py als Vorlage nehmen und nach JEDEM join Bildzahl = Tonlaenge pruefen.

## 30.12. REGEL (Nutzerwunsch): Mehrere Claude-KIs mit einbeziehen, zusaetzlich zu den zwei Geminis
- Per Agent-Werkzeug starten, parallel, jeweils OHNE Vorwissen und ohne die Meinung der anderen (sonst reden sie nach):
  1. **Zuschauer** (sonnet): bekommt nur Skript bzw. Kontaktboegen. Was verstanden, wo wegwischen?
  2. **Kritiker** (opus): sucht Logikfehler, Schwaechen, Aehnlichkeit zu alten Folgen (KANAL_ZAHLEN.md).
  3. **Bildpruefer** (sonnet), nur beim fertigen Film: sucht Fehler in den Einzelbildern (Boden, Haende, verdeckte Gesichter, Untertitel).
- Wann: Ideen, Skript, fertiger Film. Nicht bei Kleinigkeiten, es verbraucht das 5-Stunden-Kontingent.
- Claude sieht nur Bilder und hoert keinen Ton -> Ton und Bewegung beurteilen weiter die Geminis.
- Jeden Hinweis selbst an den Bildern pruefen. Dem Nutzer kurz zeigen, wer was gesagt hat.

## 30.12. Folge „I Blew Out Everyone's Candle“ (46,5 s, 1394 Bilder nach Schnitt, candle/, CD.tsx + CDWorld.tsx + CDStreet.tsx + CDWords.ts) = Vorlage fuer Kerzenlicht, Regen, Schattenfiguren
- **CD.tsx wird ERZEUGT** (gen.py + shots.txt, Kopien in candle/quelle/): nie direkt aendern.
- **Kerzenlicht**: Punktlicht dicht vor dem Gesicht ueberstrahlt sofort. Staerke 4-9 statt 13-22, Gesicht muss Augen UND Mund zeigen. Mit Fuell-Licht ausgleichen, nicht mit der Kerze.
- **Schattenfiguren** (`darken()`, `shadow()`): Dunkelheit auf das FERTIGE Licht rechnen, sonst glaenzen sie braun. Rand ca. (0.055,0.08,0.19), sonst unsichtbar.
- **Zwei Figuren halten etwas aneinander** (Anzuenden): Sprecher auf ry +-0.72 statt 1.15 drehen und Haende UNTER die Kerze, sonst ist das Gesicht den ganzen Satz verdeckt.
- **Requisite vor dem Gesicht** (Schirmstiel vor den Augen der Frau): Hand 0,25 weiter zur Kamera und seitlich, Endbild auf und zu pruefen.
- Hauptfigur bei „Deep breath“ halb aus dem Bild: Kamera-ENDE jeder Fahrt pruefen, nicht nur den Anfang.
- Schlussbild: grosse Kerze stand genau auf Opas Kopf („Hut“) -> Kamera schraeg, 9 ist jetzt ganz lesbar.
- Geminis (Fassung 1): Flash 8/10, Pro 4/10, beide verstehen die Geschichte. Umgesetzt: Schirm und Anzuenden lauter, 1,8 s Leerlauf raus, Schluss kuerzer. NICHT umgesetzt: Rueckblende streichen (nur Pro; Skript freigegeben), Mund von Mr. Crane (nur Max spricht). Falsch: „already/ACHOO fehlt im Untertitel“ (steht da). Beide nennen den Sprung Ende->Anfang hart. Neue Fassung nicht noch einmal bewertet.
- **Claude-Bildpruefer (sonnet)**: 9 Hinweise, 6 davon echt und behoben (Schirm im Gesicht, Max angeschnitten, Gesicht verdeckt, Mama ueberstrahlt, Opa mit „Hut“, Regenperlen). Fand mehr echte Bildfehler als beide Geminis -> immer einsetzen, sonnet reicht dafuer.
- **Cover deckt Fehler auf**: der Briefkasten war im Einstieg links angeschnitten (sah nach fremdem Arm aus), Max rutschte bei „HER“ aus dem Bild. Alle KIs und ich hatten es uebersehen -> Bildraender des Einstiegs (Bild 0-108) immer in gross ansehen.
- Credits: 538 (395 Stimme + 143 Geraeusche) von max. 900.

## 30.12. REGEL GEAENDERT (Nutzerwunsch): KEINE Geminis mehr, nur noch Claude-KIs
- „nicht mehr die geminis hiernach sondern nur noch Claude kis also dich und einen weiteren opus und sonnet“ = ich + 1x Opus (Kritiker) + 1x Sonnet (Zuschauer, beim fertigen Film Bildpruefer). Ersetzt alle frueheren Gemini-Regeln, auch beim fertigen Film.
- Folge: Claude hoert keinen Ton und sieht keine Bewegung -> Ton selbst messen (Transkript, Pegel je Effekt gegen Stimme, LUFS), Bewegung ueber dichte Bildfolgen pruefen.
- Nutzerwunsch: Der Opus-Pruefer muss Opus 5.6 sein. Am 30.12. im Protokoll geprueft: `model: opus` = Opus 5.6, `model: sonnet` = Sonnet 5.6. Bei jeder Runde kurz nachpruefen (Feld "model" in subagents/agent-<id>.jsonl), weil sich die Zuordnung aendern kann.

## 30.12. Folge „In This World, You Fall UP!“ (45,8 s, 1374 Bilder, up/, UP.tsx + UPWorld.tsx + UPWords.ts) = Vorlage fuer „In this world…“, Fliegen/Fallen, Seile, Ballons, Kopfueber-Welt
- UP.tsx wird ERZEUGT: up/quelle/shots.txt aendern, dann tc.sh (gen.py). Nie UP.tsx direkt.
- Pruefung nur Claude: Opus 5.6 (Kritiker) 7/10, Sonnet 5.6 (Bildpruefer) 7/10, beide zur ERSTEN Fassung. Danach alles Schwere behoben.
- LEHREN aus der Pruefung:
  - Der Ausloeser jeder Wendung muss IM BILD entstehen. Fehler: Seil war nach dem Schnitt schon um die Hand. Jetzt sinkt der Ballon neben ihm herab, das Seil wickelt sich, er merkt es nicht, das Maedchen schon.
  - Nie laenger als ca. 0,2 s leeres Weiss: wirkt wie Ladefehler. Weissblende auf 80 % deckeln, Figur bleibt als Umriss sichtbar.
  - Gerettete Figuren spaeter nicht bei den Verlorenen zeigen.
  - Wer hochkommt, kommt HINTER einer Kante hoch, nie aus dem Boden.
  - Kleine Dinge nie an einer langen geraden Schnur quer durchs Bild: lieber abreissen und der Weltregel folgen lassen (hier: nach oben fallen).
  - Seil um die Hand: enge Spirale mit 0,35 rad je Stueck; mit 0,9 rad sieht es wie Krallen aus.
  - Zahlen im Bild auf Verdeckung und halb angeschnittene Reste pruefen (WAIT zeigt sie erst ab dem Bild, in dem sie ganz passt).
- up/quelle/hands.py listet Haende, die ihr Ziel verfehlen; up/quelle/cuts.py zeigt letztes/erstes Bild jedes Schnitts.
- ElevenLabs: 523 von 900 Credits (Stimme 350, Toene 173).

## 31.12. Folge „The Monster Is 97% FULL!“ (51,2 s, 1537 Bilder, full/, NF.tsx + NFWorld.tsx + NFWords.ts) = Vorlage fuer Riesenmonster, Anzeige am Bauch, Dinge fressen
- Nutzerwunsch: „coole virale andere Welt mit einem Monster, nichts mit tiefer Bedeutung“. Also: Action, Spass, keine Moral.
- NF.tsx wird ERZEUGT: full/quelle/shots.txt aendern, dann tc.sh (gen.py holt Hilfszeilen aus phone_src/UP.tsx).
- Baukasten NFWorld: beast() (set(Pose), reach(Hand), mouthP, noseP), labels() (Zahlen in der Welt), FURN[], cannon(), bus(), cake(), flakes(), dust(). mats() der Menge aufhellen (1,5), sonst wirken Gesichter dunkel.
- Ideenrunde und Skript mit beiden Geminis (Nutzerwunsch), fertiger Film ebenfalls: Flash 8,5 / Pro 8 (1. Fassung), Flash 8,5 / Pro 7 (2. Fassung).
- LEHREN:
  - Schleife ueber RECHNEN: 40 + 20 + 37 = 97, „And that makes…“ -> „The monster is 97 percent full“. Beide Geminis: Schleife ist die Staerke.
  - Zwei Zahlen nie nebeneinander ueberdecken („3%“ vor „99.9%“ las sich wie „19.9%“). Monster seitlich stellen, Zahl auf die freie Seite.
  - Anzeige am Koerper weit genug vor das Fell setzen, sonst wachsen Haare durch die Zahl.
  - Alles, was gefressen wird, muss ankommen, BEVOR der Mund zugeht (Flugzeiten gegen das Oeffnen rechnen).
  - Das benannte Ding erst verschwinden lassen, wenn der Satz es nennt (Berg war 7 Bilder zu frueh weg).
  - Pointenzahl (0 %) darf nichts Grosses im Vordergrund verdecken (Bus nach hinten).
  - Gesicht „laugh/gasp/squint“ schliesst die Augen: bei Angst und Rennen „shock/oops“ nehmen.
  - Gemini hoert/sieht nur 3 Bilder/s und klein: „65 % falsch“ war nur der hochzaehlende Zaehler. Jeden Hinweis am Einzelbild pruefen.
- ElevenLabs: 679 von 900 Credits (Stimme 472, Toene 207).

## 02.01.2027 Folge „We Live Inside A GUMBALL Machine!“ (57,2 s, 1717 Bilder, gum/, GU.tsx + GUWorld.tsx + GUWords.ts) = Vorlage fuer „Stadt an unmoeglichem Ort“
- Nutzerwunsch: ein ganzes Volk an einem unmoeglichen Ort (wie Tasse, Aal, Faultier, Luftblasen), Berufe, Alltag, Gefahr nur durch diesen Ort, riesige Aussenwelt immer sichtbar. Kein Gegenstand als Mittelpunkt.
- GU.tsx wird ERZEUGT: gum/quelle/shots.txt aendern, dann tc.sh. Baukasten GUWorld: Kugeln mit Viertel, Bruecken, Glas-Shader, Schaumschrift (spiegelverkehrt von aussen), Wischspur, Automat, Muenze, Eimer, Laden, Riesenauge, Kaugummiblase.
- Bei dieser Folge keine Agenten und keine Geminis im fertigen Film (Nutzerwunsch, Kontingent). Allein geprueft.
- LEHREN:
  - Werkzeug in der Hand nie vor das Gesicht schwenken (Abzieher lag auf dem Gesicht): Bahn seitlich neben den Kopf legen.
  - Blinzeln am Riesenauge mit zwei flachen Lidern sieht aus wie ein Balken: weglassen.
  - Grosse Haende: Figur so nah stellen, dass die Hand Muenze und Kurbel wirklich erreicht.
  - Nach dem Wegnehmen der Muenze hoechstens 0,1 s leeres Bild, dann Schnitt.
  - Herauszoomen immer so beenden, dass die Hauptfigur noch erkennbar ist.
  - Kurze Woerter („Flip“, „Wipe“) an der Lautstaerkekurve pruefen: Whisper setzt sie zu kurz oder doppelt, Untertitel blitzt dann nur auf.
  - Tags ohne „for kids“, weil das Video als „nicht speziell fuer Kinder“ hochgeladen wird.
  - Technik: pow() im Glas-Shader begrenzen (NaN = weisse Bilder); Radierer immer volle Deckkraft; Hintergrundlauf mit timeout 7200000 starten (sonst Abbruch nach 30 min); hoechstens zwei Standbild-Laeufe gleichzeitig, 25 s versetzt; in Abschnitten von 30 bis 120 Bildern rendern; remotion still braucht --public-dir und --browser-executable.
- ElevenLabs: 598 von 900 Credits.
