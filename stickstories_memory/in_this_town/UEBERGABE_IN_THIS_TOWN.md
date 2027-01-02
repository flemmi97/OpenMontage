# Übergabeprotokoll – Serie „In this town…“ (Roblox-artige Blockwelt-Videos)

Stand: 17.12.2026. Dieser Chat ist **nur** für die „In this town“-Videos da (Kanal **„Bit Stories“**, TikTok @bit.stories_).
Neuer Chat: **zuerst `START_NEUER_CHAT.md` befolgen**, dann diese Datei komplett lesen, dann **`MERKZETTEL.md`** (laufende Liste: getan / Fehler / Lehren), dann `stickstories_memory/in_this_town/` und `stickstories_memory/phone_src/` anschauen.
Aktuellster Stand liegt auf Branch **`claude/funny-meitner-971rjq`** (Repo `flemmi97/OpenMontage`); ältere Stände: `claude/serene-galileo-w11hgk`. Jeder Chat committet auf **seinen eigenen** Branch (steht in der System-Erinnerung).

### PFLICHT-REGEL: Wissen zwischen Chats teilen (17.12.)
- Chats teilen kein Gedächtnis. Das Repo ist das gemeinsame Gedächtnis.
- **Vor jeder neuen Folge** (und beim Start): neuesten Stand holen (`git fetch origin <letzter Branch>`, `git diff --numstat HEAD FETCH_HEAD -- stickstories_memory`, nur die vom anderen Chat geänderten Dateien übernehmen, MERKZETTEL zusammenführen – **nie** den ganzen Ordner per checkout überschreiben) und **MERKZETTEL.md lesen**.
- **Jeden Fehler und jede Lehre sofort** in MERKZETTEL.md (bzw. Regeln hier) eintragen, **committen und pushen** – nicht erst am Ende.
- Laufen mehrere Chats parallel: wichtige Lehren zusätzlich per `send_message` an die andere Sitzung schicken (nur als Hinweis).

---

## 1. Feste Regeln & Freigaben des Nutzers

### Sprache und Umgang
- Immer **auf Deutsch** antworten.
- **Nie nach Secrets/API-Keys fragen**, Secrets nie lesen oder greppen. Die Keys spritzt der Proxy ein:
  - **Gemini TTS:** Header `x-goog-api-key: proxy-placeholder` (siehe `tools/tts.py`).
  - **ElevenLabs:** `xi-api-key: proxy-placeholder` – **Kanalstimme**, siehe Abschnitt 4. Host immer `api.elevenlabs.io` (api.us.elevenlabs.io blockt der Proxy).
- **Kostenpflichtiges immer vorher besprechen** (Higgsfield, Everygen usw.). ElevenLabs-TTS mit der Kanalstimme F1 für eine freigegebene Folge ist freigegeben (≈ 2000–3500 Zeichen pro Folge; Stand 17.12. ca. 115.000 übrig, Creator-Abo). Neue Stimmen/Voice-Design vorher fragen.
- **Keine fremden Stimmen klonen** – nur den Klang annähern (Voice Design per Beschreibung).
- Löschen: **nur eigene Temp-Dateien**.
- „Mach keine Fehler“: keine QA-Abkürzungen. **Jede Einstellung als Standbild prüfen**, bevor der Nutzer etwas sieht.

### Ablauf und Freigaben
- **NEU (17.12.): Immer direkt voll (final) rendern** – keine Low-Res-Vorschau mehr abwarten. Vorher trotzdem jede Einstellung als Standbild prüfen. Danach fertiges Video + Vorschaubild schicken.
- **NEU (17.12.): Jeden einzelnen Frame prüfen** – nach dem Render: alle Frames als Kontaktbögen ansehen (48 Frames pro Bogen) + automatische Prüfung jedes Frames (schwarz/leer, Flackern, Kamera in Objekt = große einfarbige Fläche, Sprünge) + Ton-Transkript gegen Untertitel. Erst danach an den Nutzer schicken.
  - Ausnahme: Sagt der Nutzer ausdrücklich „schnell rendern“ / „final rendern“, direkt final rendern.
- Skript-Freigabe: erst Ideen (3–5), dann Skript als Text + .txt, dann auf „passt / mach die Folge“ warten.
- **Commit & Push** auf den oben genannten Branch ist erlaubt (Quellen nach `stickstories_memory/…`).
  - Commit-Trailer:
    ```
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
    Claude-Session: https://claude.ai/code/session_012jVDb2b3hRMW36ymwJe2vZ
    ```
  - Neue Session: den Trailer aus der System-Erinnerung nehmen.
- **Keine Pull Requests** ohne ausdrücklichen Wunsch.

### Längen
- Diese Serie: **über 1 Minute** (TikTok Creator Rewards), Ziel 90–130 s.
- Allgemein: Shorts ≤ 59,5 s; lange YouTube-Videos > 5 Min.

### Dateien
- Handy-Dateien **≤ 45 MB**: Two-Pass-x264 mit 2600k + AAC 128k → ~39 MB bei 114 s.
- Lieferung nur die Fassung **MIT „In this town“-Musik** (Nutzer will nur diese, für jede Folge).

### TikTok-Posting (immer dazuschreiben)
- Beschreibung + Hashtags im Chat als **Codeblock UND als .txt-Datei**.
- **Kein Standort**, **max. 5 Hashtags**: `#inthistown #roblox #robloxstory #animation #fyp`.
- **Roblox IMMER in Hashtags/Tags/Texte** (Nutzerwunsch 16.12., ersetzt die alte Regel „kein #roblox“). Gilt für TikTok UND YouTube. Weiterhin: keine Roblox-Logos/-Assets im Bild.
- Sound: **keinen hinzufügen** (Musik ist drin). Cover-Bild separat hochladen („Cover bearbeiten“ → „Hochladen“).
- **KI-generierte Inhalte: JA** (KI-Stimme).
- Immer erinnern: **„Nein, nicht speziell für Kinder“**.

### Rechtliches und Stil
- **Keine Roblox-Logos oder -Assets.** Kein bestehendes Spiel und keine fremde Figur 1:1 nachbauen. Eigener Stil, der nur „Roblox-artig“ wirkt.
- Referenz-Kanal zum Lernen: **Zay (@zaylento.yt)**.
  - Look, Tempo und Stimme orientieren sich daran.
  - Das Monster ist von seinem Monster-Video inspiriert (https://vm.tiktok.com/YG7Ld6fEv/), aber eine **eigene** Figur.

---

## 2. Stand der Folgen

| Folge | Datei (in `projects/whatif-ink-brand/youtube_own_music/`, NICHT in Git) | Status |
|---|---|---|
| Ep1 „life battery“ | town_… (TownEp1.tsx) | fertig |
| Town Full (Akku-Story, 1 Video) | TownFull.tsx | fertig, mit Musik |
| **Superpower – „except me“** | `superpower_FINAL_mit_musik.mp4` (114 s, 39 MB), `superpower_cover.jpg`, `superpower_tiktok_text.txt` | **fertig geliefert** 16.12. |
| **Monster – „the 3 AM monster“** | im alten Chat gemacht | **online** (17.12.), YouTube-Texte geliefert |
| **Price Tag** | PriceTag.tsx | **online** (17.12.) |
| **The dog who wouldn't talk** | Dog.tsx, DogWords.ts; Ausgabe `ausgabe/dog/` (gitignored) | Puck-Fassung geliefert, Nutzer: Stimme „schrecklich“ → **mit F1 neu vertont (17.12.), 98,3 s, Render + Frame-Check im Chat funny-meitner**; Texte in `dog/` |
| **Every lie becomes real** | Lies.tsx, LiesWords.ts (phone_src); Ausgabe `ausgabe/lies/` (gitignored): `every_lie_becomes_real_handy.mp4` (126,07 s, 43,1 MB), Cover, TikTok/YouTube-Text | **geliefert** 17.12. (funny-meitner) |
| **Town on a sleeping monster** (Monster-Rücken) | MB.tsx, MBWords.ts (phone_src); Ausgabe `ausgabe/monster_back/` (gitignored): `town_on_a_sleeping_monster_handy.mp4` (122,93 s, 42,3 MB), Cover, Texte; Skript/SFX/Texte in `in_this_town/monster_back/` | **geliefert** 17.12. (funny-meitner) |
| **Houses made of likes 2** (Follow-up Likes, echte Kommentare RIP_WE1RD + Luka the Great 4) | L2.tsx, L2Words.ts (phone_src); Ausgabe `ausgabe/likes_2/` (gitignored): `houses_of_likes_2_handy.mp4` (90,87 s, 31,3 MB), Cover, Texte; Skript/SFX/Texte/Cover in `in_this_town/likes_2/` | **geliefert** 18.12. (funny-meitner) |
| **Houses made of likes 3 – That's me** (Look v2; Caden „Mee“, melody..powell Mansion, Beobachter „Hey, that's me“) | L3.tsx, L3Words.ts (phone_src); Ausgabe `ausgabe/likes_3/` (gitignored): `houses_of_likes_3_handy.mp4` (95,5 s, 32,7 MB), Cover, Texte; Skript/VO/SFX/Texte/Cover/Likes-4-Ideen in `in_this_town/likes_3/` | **geliefert** 18.12. (funny-meitner) |
| **Houses made of likes 4 – His name is Scott** (Look v3; Namenswahl Scott, Tyty, Dd_boss, freya, Caden-Turm, Pizza-Party) | L4.tsx, L4Words.ts (phone_src); Ausgabe `ausgabe/likes_4/` (gitignored): `houses_of_likes_4_handy.mp4` (100,33 s, 34,4 MB), Cover, Texte; Skript/VO/SFX/Mix in `in_this_town/likes_4/` | **geliefert** 22.12. (funny-meitner); **nur TikTok** (YouTube bekommt eigene Fassung „His name is Gray“, geliefert, siehe nächste Zeile). Offen: Wie viele Likes bekommt Cadens Pizza-Party-Kommentar? |
| **Houses made of likes 4 – YouTube – His name is Gray** (Look v3; eigene Fassung mit YouTube-Kommentaren: Namenswahl Gray, Pia/Cedric, Fred im Wasserhaus) | LY.tsx, LYWords.ts (phone_src); Ausgabe `ausgabe/likes_4_youtube/`; Skript, Ton, Mix in `likes_4_youtube/` | **geliefert** 22.12. (funny-meitner); **nur YouTube**; `houses_of_likes_4_youtube_handy.mp4` (96,0 s, 33,1 MB), Cover „DON'T LIKE!“. Offen: Wie viele Likes bekommt Freds Kommentar? |
| **Every Door** (Look v3, schnell, Stimme G1 8JuLid2mXzvEilCdaW22 mit eleven_v3; Max muss aufs Klo, jede Tür führt in eine andere Welt, er bleibt in der falschen) | DR.tsx, DRWorld.tsx (phone_src); Ausgabe `ausgabe/doors/`; Skript, Ton, Mix, Werkzeuge in `doors/` | **geliefert** 23.12. (funny-meitner); `every_door_musik.mp4` (93,2 s, 32 MB), Cover „WRONG DOOR!“. Offen: Antworten auf „Which world would you stay in?“ |
| **Bless You** (Look v4, Stadtplatz, Stimme G1 eleven_v3; jeder Nieser 10x stärker, nur „bless you“ setzt zurück; Riese, Rathaus, Mond) | BY.tsx, BYWorld.tsx, BYWords.ts (phone_src); Ausgabe `ausgabe/achoo/`; Skript, Ton, Mix, Prüfwerkzeuge in `achoo/` | geliefert 24.12. (funny-meitner), 102,3 s, 35 MB; Urteil offen |
| **The Wrong Gift** (Weihnachten, Look v4 Nacht + Wohnzimmer, Stimme G1; ein Geschenk unter jedem Baum ist nicht vom Weihnachtsmann, es atmet; Hund Biscuit reißt es auf, Karte „Thanks for letting me out“, Augen im Baum) | WG.tsx, WGWorld.tsx, WGWords.ts (phone_src); Ausgabe `ausgabe/gift/`; Skript, Ton, Mischung, Prüfskripte in `gift/` | geliefert 24.12. (funny-meitner), 80 s, 27 MB; Urteil offen |
| **One of us is fake** (Look v4 Tag + Abend + Wiese, Stimme G1; jede Nacht Abstimmung, Federplatte schießt Leute aus der Stadt, alle außer Max haben einen Reißverschluss am Rücken, am Ende auch der Hund) | FK.tsx, FKWorld.tsx, FKWords.ts (phone_src); Ausgabe `ausgabe/fake/`; Skript, Ton, Mischung, Prüfskripte, `par.sh` (paralleler Render) in `fake/` | geliefert 25.12. (funny-meitner), 99 s; Urteil offen |
| **Presents Run Away… Except Mine** (Look v4 Schnee am Tag, Stimme G1; Geschenke laufen auf Beinen weg, das von Max jagt ihn, drin ist ein Welpe, am Ende kommt ein zweites; Schleife) | RA.tsx, RAWorld.tsx, RAWords.ts (phone_src); Ausgabe `ausgabe/runaway/`; Skript, Ton, Mischung, Prüfskripte in `runaway/` | 25.12. (funny-meitner), 41 s, erste kurze Testfolge; Urteil offen |
| **How Close Is Your Monster** (Look v4 Sommerplatz + Bus + Bad, Stimme G1; das Handy zeigt den Abstand zum eigenen Monster, die Kamera IST das Monster = der Zuschauer; Schleife) | FT.tsx, FTWorld.tsx, FTWords.ts (phone_src); `feet/`; Ausgabe `ausgabe/feet/your_monster_musik.mp4` | Testfolge 2, 25.12. |
| TikTok-Story-Bild | `stickstories_memory/kanal/stories/` | „2 NEW VIDEOS“ (Monster + Price Tag) geliefert |

- **Skript Monster v2:** `monster_3am_skript_v2.txt`.
  - Regel: Um 3 Uhr wählt das Monster ein Haus. Leo bricht alle 3 Regeln.
  - Twist: Das Monster schaut **an ihm vorbei**, die Familie am Tisch ist schon ersetzt („they had already moved in“).
  - Schluss: „Leo… close the door.“ (alt: „PART 2?“ – **gilt nicht mehr**: keine Parts, kein „Part 2?“; Geschichten enden oder bleiben offen.)
  - Der Nutzer hat v1 (weinender imaginärer Freund) **abgelehnt**: Ein solcher Twist nimmt die Spannung raus.
- **Offene Ideen:** keine Parts mehr. Neue Ideen müssen **sofort catchen**: nicht langweilig, ausgefallen, gerne Horror/Monster mit Spannung.

---

## 3. Erfolgsformel (aus Analyse der Top-Videos, Details: `stickstories_memory/TOWN_LEARNINGS.md`)
1. **Satz 1 = Regel der Stadt** („In this town, …“), visuell spektakulär. Das erste Bild ist Spektakel, kein Gesicht.
2. 3–6 schnelle konkrete Beispiele mit Stadtbewohnern (Mr. Peters, Mrs. Lee, Bürgermeister …).
3. „And me?“: Ich-Erzähler (Kind, Name nennen) als Ausnahme.
4. Versuche / Event, die ganze Stadt schaut zu.
5. Twist, der die Regel umdreht. Spannung **nicht** rausnehmen.
6. Letzter Satz = Pointe. **Keine Parts / kein „Part 2?“** (Nutzer 16.12.): Geschichte endet vollendet oder bewusst offen.

Weitere Eckdaten:
- Tempo: **3,3–3,6 Wörter/s**.
- Schnitt alle **1,6–2,8 s**.
- Untertitel: **ein Wort**, groß, mittig, Schlüsselwörter **#D4FF3A**, Gefahrwörter **#FF4D4D**, schwarze Outline.

---

## 4. KANALSTIMME (ab 17.12., vom Nutzer gewählt, für ALLE Videos): ElevenLabs „BitStories Narrator F1“
- voice_id **IhTlASVT3TOQ9vhIjCLs** (eigene Voice-Design-Stimme, kein Klon; Basis B2 REJODMANg9L6KRRgnwyv, Remix „etwas tiefere Grundhöhe, aufgeregt erzählt“).
- Modell `eleven_multilingual_v2`, Settings: stability 0.5, similarity 0.8, style 0.0, speaker_boost, **speed 1.2** (= Nutzer-Favorit „01 F1 schnell ruhig“). **Ab 17.12. (Nutzer): für neue Folgen speed 1.0–1.1 testen, Ziel ~3,3 W/s** (Analyse 17.12. in TOWN_LEARNINGS).
- Aufruf: `python3 tools/el_tts.py <i> r_<i>.mp3` im Ordner mit t0.txt…tN.txt (previous_text/next_text automatisch).
- **NIE nachträglich pitchen oder per rubberband strecken** → klingt metallisch/robotisch (Nutzer-Feedback). Erlaubt: silenceremove, Pausen kürzen (squeeze.py -40 0.22), highpass 80, acompressor, loudnorm.
- Kette: je Absatz silenceremove + apad 0.3 → concat → squeeze → `highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5` 48 kHz → vo.wav.
- Takes mit Whisper **large-v3** prüfen (small/medium verhören sich bei „dogs just“ usw.); fehlerhafte Absätze neu erzeugen (nicht deterministisch). Wort-Timings auch mit large-v3.
- Kosten: ElevenLabs-Credits ≈ Zeichenzahl (Folge ≈ 2000 + Nachtakes). Nutzer hat F1 für den Kanal freigegeben.
- ~4,0 Wörter/s, Median ~200 Hz.

## 4b. (VERALTET) Gemini-Stimme „3 fenrir“
- **Modell:** Gemini TTS `gemini-3.8-flash-tts`, Stimme **Fenrir**.
- **Style-Prompts:**
  - `tools/voice_style_fenrir_energetic.txt`: energetischer 14-jähriger Junge, für lustige Folgen.
  - `monster_audio/style.txt`: gruseliger Sleepover-Erzähler mit Flüstern, für Horror.
- **Aufruf:**
  ```
  python3 tools/tts.py gemini-3.8-flash-tts Fenrir "$(cat style.txt)\n" "<text>" out.wav
  ```
- **Limits:**
  - 10 Requests pro Minute → 7 s Pause zwischen Calls, bei 429 erneut versuchen.
  - **Tageslimit** pro Modell; am 16.12. erreicht nach ca. 15 Calls. Pro Absatz 2 Takes.
- **Ablauf:**
  1. Skript in Absätze teilen: `t0.txt … tN.txt`.
  2. Rohtakes `r_<i>_<a|b>.wav` erzeugen.
  3. Jeden Take mit dieser Kette bearbeiten → `p_*.wav`:
     ```
     rubberband=tempo=1.05,highpass=f=90,equalizer=f=3200:t=q:w=1:g=3,equalizer=f=250:t=q:w=1:g=-2,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5
     ```
     48 kHz mono, **kein** Pitch-Shift.
  4. `tools/pick.py` (`range(N)` anpassen) wählt per Whisper small.en die Takes aus: höchste Ähnlichkeit (SequenceMatcher), bei Gleichstand der kürzere.
  5. Zusammenfügen:
     - je Take `silenceremove` vorn und hinten + `apad=pad_dur=0.3`
     - concat
     - `rubberband=tempo=1.06:formant=preserved,loudnorm=I=-16:TP=-1.5` → `vo.wav`
  6. `tools/words.py` → `words.json` mit Wortzeiten.
  7. Daraus `XxxWords.ts` erzeugen: `MW: [wort, startFrame, endFrame][]`.
- Shots werden über **Wort-Index** gesetzt (siehe Monster.tsx `SHOTS`), so folgt alles automatisch der Stimme.
- Alte Stimme Puck (pitch +2) ist **abgelöst**.

---

## 5. Musik („In this town“ von Xoetsy – vom Nutzer gewünscht)
- **Datei:** `assets/in_this_town_music_full.m4a` (175,8 s Loop, 12-s-Periode).
- In WAV umwandeln:
  ```
  ffmpeg -i in_this_town_music_full.m4a -ar 48000 music_full.wav
  ```
- **Mischung:**
  - Musik auf Videolänge kürzen, 2 s Fade am Ende, `volume=0.24`.
  - `sidechaincompress threshold=0.02 ratio=5` unter Stimme+SFX.
  - Danach `loudnorm I=-16 TP=-1.5` (siehe `tools/final_template.sh`).
- **SFX** werden synthetisch in Python erzeugt (`tools/sfxlib.py` + Folgen-Skript, z. B. `monster_audio/mon_sfx.py` oder `phone_src/super_audio/super_sfx.py`):
  - SFX-Lautstärke 0.32
  - `sidechaincompress threshold=0.03 ratio=4` unter der Stimme
  - amix, loudnorm

---

## 6. Technik / Rendering

### Einrichtung in einem neuen Container
```
cp stickstories_memory/phone_src/*.ts* remotion-composer/projects/phone/   # inkl. index.tsx, Root.tsx, Town.tsx …
mkdir -p projects/phone/public && cp stickstories_memory/in_this_town/assets/fonts/* projects/phone/public/
cd remotion-composer && npm install   # falls node_modules fehlt
```
- `Root.tsx` importiert auch ältere Kompositionen (Phone, Thermo …). Falls eine fehlt, deren Import und `<Composition>` entfernen.
- Wichtige Dateien:
  - `Town.tsx`: gemeinsame Basis. Block-Rig `makeRig/pose`, Gesichter `faceMat`, Expressions `happy/grin/grumpy/tired/shocked/worried/creepy`, Welt `buildWorld(skip)`, Helfer `box/rb/part/M/tex`.
  - `Super.tsx`, `Monster.tsx`: Folgen.
  - `*Words.ts`: Wortzeiten.

### Typecheck
```
npx tsc --noEmit --jsx react-jsx --esModuleInterop --skipLibCheck --target es2020 --moduleResolution node projects/phone/Root.tsx
```

### QA-Standbilder
Siehe `tools/qa.sh`, Pfade anpassen.
```
node qa_stills.mjs projects/phone/index.tsx <Comp> tools/empty.json /home/user/OpenMontage/projects/phone/public <outdir> 0.5 "<sek,sek,…>"
```
- Kontaktbogen: `python3 tools/sheet8.py <outdir> 8`.
- ~20 Bilder dauern ~7 Min.

### Rendern
- Immer vorher `rm -rf node_modules/.cache`.
- `/tmp/remotion-webpack-bundle-*` **nicht** löschen, solange ein anderer Render läuft.
- Flags:
  ```
  --public-dir=/home/user/OpenMontage/projects/phone/public --muted --concurrency=2 --gl=swangle --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
  ```
- **Lange Renders:** Bash run_in_background IMMER mit `timeout: 7200000` (Standard bricht nach 30 min ab!) und in Teilen rendern (`--frames=0-949` usw.), danach mit ffmpeg concat zusammenfügen.
- Vorschau zusätzlich `--scale=0.5 --crf=24`; final `--crf=18` (concurrency 3, wenn nichts anderes läuft).
- Dauer: ~45 Min für 115 s final.
- Lange Jobs **immer** so starten, sonst werden sie gekillt:
  ```
  setsid nohup bash x.sh > log 2>&1 < /dev/null & disown
  ```
- Encode: two-pass 2600k (siehe `tools/final_template.sh`).
- Danach prüfen:
  - Dauer, Größe ≤ 45 MB, Audio vorhanden
  - Stichproben-Frames per ffmpeg
- Cover = Frame aus dem Hook.

### TikTok-Referenzen laden
```
python3 tools/meta.py <vm.tiktok.com-Link>
```
- Erzeugt `meta.json`.
- Video: `playAddr` mit Cookie-Jar + `Referer: https://www.tiktok.com/` laden.
- Frames: `ffmpeg fps=1/4`.

---

## 7. Look-Regeln (gelernt durch Fehler)
- **PFLICHT ab 24.12. (Nutzer): Objekte in der Welt reagieren auf Charaktere** (Seil hängt durch, Beet wackelt, Bank federt). Kontakt immer aus echten Handpositionen bauen; Details im MERKZETTEL 24.12. **Standard-Look ist v4** (`Look4.tsx`).
- **PFLICHT ab 24.12. (Nutzer): Charaktere haben immer Bodenkontakt und prallen sichtbar auf** (nie durch Boden/Gegenstände, nie schweben). `Phys.tsx`: `plant`, `fly`, `poseFlight`; Prüfung `tools/check_ground.py`. **Alles zu Look v4: `LOOK_V4_UEBERGABE.md` lesen.**
- **Kamera Hochformat:** Bei fov 40 ist die horizontale Breite ≈ 0,41 × Abstand.
  - Gesicht 1,8–2,4 m, halbnah 3,5–4 m, zwei Figuren ≥ 5–6 m.
  - Immer auf die Körpermitte zielen, nie auf die Füße. Das Rig ist ~2,5 m hoch, das Gesicht liegt bei root.y + 2,17.
  - Kamera nie in Wänden, Köpfen oder zwischen sitzenden Figuren. Nichts darf vor dem Motiv stehen (Bäume, Masten, Seil).
- **Schwarze Flächen** (Pupillen, Löcher): `MeshBasicMaterial`, nie Standard-Material mit niedriger roughness (spiegelt die Umgebung → beige).
- **Wolken/Transparentes:** Kamera nie durch Wolken fahren lassen (grauer Schleier); Einzelframe-Flackern per Ausreißer-Scan suchen.
- **Gesichter:**
  - Keine Eyeliner-Flügel.
  - Nie Expression `"none"` (Figur ohne Gesicht).
  - `creepy` = Mini-Pupillen, Augenringe, starres Zahngrinsen. Für „ersetzte“ Menschen: blasse Haut `#C9CDD4`, dunkle Kleidung.
- **Bild:**
  - Canvas-Filter `saturate(1.22) contrast(1.07)`, Nacht `saturate(1.1) contrast(1.12)`.
  - Vignette, satte Farben, große Weitwinkel mit vielen Figuren.
- **Monster** (freigegebener Look, `makeMonster()` in Monster.tsx):
  - Körper: glänzend schwarz (MeshPhysical clearcoat), spindeldürr, ~9,5 m, auf der Straße `sc 1.2`.
  - Gelenke und Rippen: Kugelgelenke, offener Rippenkorb aus Rippenbögen.
  - Kopf: Eierkopf, schräge Scheinwerfer-Augen mit Chromring und sichtbaren Lichtkegeln, rot glühendes Zahnfleisch, vergilbte Garagentor-Zähne auf der Kopfrundung.
  - Arme: sehr lange Arme, Finger mit 3 Gliedern und Krallen.
  - Bewegung: Knie knicken beim Gehen, Atmen, Kopf wiegt.
  - Nutzer-Feedback auf dem Weg dorthin: „gruseliger“, „dünner“, „wie bei Zay“, „viel besser“. Der klobige lila Erstentwurf wurde abgelehnt.
  - In Nahaufnahmen die Lichtkegel aus (`beam: 0`).

---

## 8. Offene Punkte
- Bei jeder Lieferung: Video + Cover + TikTok-Text (.txt + Codeblock) + YouTube-Text. Posting-Erinnerungen: kein Standort, max. 5 Hashtags, keinen Sound hinzufügen, KI = Ja, „Nein, nicht speziell für Kinder“; YouTube: „nicht speziell für Kinder“, „Veränderte/synthetische Inhalte: Ja“.
- Dog-Folge mit F1-Stimme: falls im alten Chat nicht mehr geliefert → aus `dog/audio_f1/vo.wav` + `DogWords.ts` (phone_src) neu mischen/rendern (SFX: `dog/dog_sfx.py`, Musik-Mix siehe Abschnitt 5), voller Frame-Check, Handy-Datei ≤45 MB, Cover = Frame 58 („MINE“).
- Neue Folge: Ideen vorschlagen, die sofort catchen (Horror/Monster läuft gut). **Keine Parts.**
- Kanalname: **Bit Stories** (erledigt). Kanal-Held: rothaariger Junge mit Stachelfrisur im blauen Hoodie (Details `stickstories_memory/TOWN_LEARNINGS.md`).


## Stand 26.12.: EINE Erzaehlstimme ist feste Regel
Nur Max (G1) spricht, andere Figuren werden zitiert. Begruendung und Beleg: MERKZETTEL „GRUNDREGEL (26.12.)“. Versteckt-Folge entsprechend neu vertont (34,4 s). Nach `pose2` immer `fitArms(r)` (HI.tsx).

## Stand 26.12. abends: Hausschild-Folge fertig
Quellen: house/ (Stimme, Toene, Render- und Pruefskripte) und phone_src/HS*.tsx. Lehren im MERKZETTEL. Wichtigste neue Pflicht: Wortanfaenge nach Pausen an der Lautstaerkekurve pruefen (`audio/fix.json`).

## Stand 26.12. spaeter Nachmittag: „Es klopft“ fertig
Datei `ausgabe/knock/every_door_tells_when_someone_knocks_musik.mp4` (37,1 s, 12,7 MB), Cover „WHO'S KNOCKING?“, Texte. Quellen: knock/ und phone_src/KN*.tsx/ts. Vorlage fuer die naechste Folge: knock/ (neuer Mix mit lauteren Toenen).

## Stand 27.12.: „Die Pfuetze“ fertig
Datei `ausgabe/puddle/every_puddle_shows_how_deep_musik.mp4` (34,2 s), Cover „36,000 FT DEEP?!“, Texte. Quellen: puddle/ und phone_src/PD*.ts(x). Neu wiederverwendbar in PDWorld.tsx: `monster()` (6,2 hoch, Maul, Brauen, Blick, Arme), `sign()` (Leuchtzahl zur Kamera), `drops()`, `breakage()` (Risse + Asphaltbrocken), `under()` (Schacht unter Wasser).

## Stand 27.12.: „Der Hund bellt DICH an“ fertig
Datei `ausgabe/bark/every_bark_shows_how_dangerous_musik.mp4` (27,7 s), Cover „100% / HE BARKS AT YOU!“, Texte (auch in bark/). Quellen: bark/ und phone_src/BK*.ts(x). Neu wiederverwendbar in BKWorld.tsx: `giant()` (Riese aus Wasser, sichtbar per Schnittebene), `bkDog()` (Hund mit Brauen), `cat()`, `gnome()`, `mailBits()`, `yard()` (Garten mit fallendem Zaun), `nozzle()`; in BK.tsx `jet()`/`hoseTo()` (Wasserstrahl, Schlauch) und Overlay `Target` (Zuschauer ist das Ziel). `bark/cut.py` schneidet Leerlauf nachtraeglich.

## Stand 27.12.: „Die Schneekugel“ fertig
Datei `ausgabe/globe/never_touch_this_snow_globe_musik.mp4` (23,8 s), Cover „WE'RE INSIDE IT!“, Texte (auch in globe/). Quellen: globe/ und phone_src/SG*.ts(x). Wiederverwendbar in SGWorld.tsx: `town()` (kleine verschneite Stadt), `globe()`, `skyHand()`/`finger()` (Riesenhand), `puffs()` (Wolken), `copyPose()`; in SG.tsx `reach()` (Haende an einen Gegenstand).

## Stand 27.12.: „Don't Speak Or You Sink!“ fertig
Datei `ausgabe/talk/dont_speak_or_you_sink_musik.mp4` (23,5 s), Cover „STOP TALKING!“, Texte (auch in talk/). Quellen: talk/ und phone_src/TK*.ts(x). Wiederverwendbar in TKWorld.tsx: `jelly()`/`plaza()` (weicher Boden mit Wellen), `square()` (Stadtplatz), `board()` (Schild mit Wechseltext), `bubble()` (Sprechblase), `bigWord()` (Riesenschrift), `zipper()` (Reissverschluss am Mund), `skyHole()` (Wolke, aus der Figuren fallen); in TK.tsx Seil mit Schwung (`mailRope`).

## Stand 27.12.: „Never Turn Off The Light!“ fertig
Datei `ausgabe/light/never_turn_off_the_light_musik.mp4` (23,2 s), Cover „0 STEPS LEFT!“, Texte (auch in light/). Quellen: light/ und phone_src/LT*.ts(x). Wiederverwendbar in LTWorld.tsx: `furry()` (Fellmonster 3,7 hoch, Brauen, Augen leuchten im Dunkeln), `room()` (Kinderzimmer mit langem Flur, Schalter, Zahlentafel), `wardrobe()` (Schrank mit Augen), `longArm()` (langer duenner Arm mit Hand), `plug()`, `granny()` (Haus mit Lichterketten). Offen: Gemini-Guthaben leer.

## Stand 28.12.: „Why Are There 2 HEARTS In My Room?!“ fertig
17,1 s, `ausgabe/hearts/two_hearts_in_my_room_musik.mp4` + cover.jpg + Texte. Quellen `hearts/`, `phone_src/BH*`, Kompositionen `BH` / `BHCover`. Ende gegenueber dem freigegebenen Skript geaendert (kein Ausspucken, beide Geminis dagegen), dem Nutzer bei der Abgabe gesagt. Offen: Zahlen nach Upload in KANAL_ZAHLEN.md Zeile 13.

## Stand 29.12.: „Why Is The Elevator Coming UP From Floor -99?!“ fertig
18,9 s, `ausgabe/elevator/elevator_from_floor_minus_99_musik.mp4` + cover.jpg + Texte. Quellen `elevator/`, `phone_src/EV*`, Kompositionen `EV` / `EVCover`. Abweichung vom Skript: Anzeige startet und endet bei -12 statt -9 (damit -9 genau auf dem Wort kommt), dem Nutzer bei der Abgabe gesagt. Offen: Zahlen nach Upload in KANAL_ZAHLEN.md Zeile 14.

## Stand 29.12.: „Never Be The 50th Kid On This Bus!“ fertig
61,1 s, `ausgabe/bus/never_be_the_50th_kid_musik.mp4` + cover.jpg + Texte. Quellen `bus/`, `phone_src/SB*`, Kompositionen `SB` / `SBCover`. Offen: Zahlen nach Upload in KANAL_ZAHLEN.md Zeile 15 (Vergleich mit „ZERO Steps“, 50,9 s: lohnt sich laenger?).

## Stand 29.12.: „Never Count Your Basement Stairs!“ fertig (neue, erwachsenere Richtung)
41,8 s, `ausgabe/stairs/never_count_your_basement_stairs_musik.mp4` + cover.jpg + Texte. Quellen `stairs/`, `phone_src/KS*`, Kompositionen `KS` / `KSCover`. Nutzerwunsch: weniger kindlich, Mix fuer Kinder und Erwachsene. Offen: Zahlen in KANAL_ZAHLEN.md Zeile 16, Vergleich mit dem Bus (Zeile 15).

## Stand 30.12.: „Never Hug Your Mom At 1!“ fertig
49,5 s, `ausgabe/hug/never_hug_your_mom_at_one_musik.mp4` + cover.jpg + Texte. Quellen `hug/`, `phone_src/HG*`, Kompositionen `HG` / `HGCover`. Offen: Zahlen nach Upload in KANAL_ZAHLEN.md Zeile 17 (wird sie oefter GETEILT als Treppe/Bus?).

## Stand 30.12.: „I Blew Out Everyone's Candle“ fertig
46,5 s, `ausgabe/candle/i_blew_out_everyones_candle_musik.mp4` + cover.jpg + Texte. Quellen `candle/` (Szenen in `candle/quelle/`), `phone_src/CD*`, Kompositionen `CD` / `CDCover`. Offen: Zahlen nach Upload in KANAL_ZAHLEN.md Zeile 18 (Vergleich mit der Umarmung, Zeile 17).

## Stand 30.12.: „In This World, You Fall UP!“ fertig
Datei ausgabe/up/in_this_world_you_fall_up_musik.mp4 (neu bauen: up/par.sh, join.py, mix_hs.sh, enc.sh). Quellen phone_src/UP*.ts(x), up/quelle/. Neue Schreibform „In this world…“ als Test neben „In this town…“.

## Stand 31.12.: „The Monster Is 97% FULL!“ fertig
Datei ausgabe/full/the_monster_is_97_percent_full_musik.mp4 (neu bauen: full/par.sh, join.py, mix_hs.sh, enc.sh). Quellen phone_src/NF*.ts(x), full/quelle/, Kompositionen `NF` / `NFCover`. Offen: Zahlen nach Upload in KANAL_ZAHLEN.md Zeile 20 (traegt eine reine Spass-Monsterwelt ohne Moral mehr als UP?).

## Stand 02.01.2027: „We Live Inside A GUMBALL Machine!“ fertig
- Dateien ausgabe/gum/, Quellen gum/ und phone_src/ (GU.tsx, GUWorld.tsx, GUWords.ts). 598 ElevenLabs-Credits. Lehren im Merkzettel.
- Richtung des Nutzers: Staedte an unmoeglichen Orten. Reserve: Waschmaschine, Bart eines Riesen.
- Offen: Zahlen auswerten, sobald der Nutzer sie zeigt.
