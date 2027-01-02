# Übergabeprotokoll – Serie „In this town…“ (Roblox-artige Blockwelt-Videos)

Stand: 17.12.2026. Dieser Chat ist **nur** für die „In this town“-Videos da (Kanal **„Bit Stories“**, TikTok @bit.stories_).
Neuer Chat: **zuerst `START_NEUER_CHAT.md` befolgen**, dann diese Datei komplett lesen, dann **`MERKZETTEL.md`** (laufende Liste: getan / Fehler / Lehren), dann `stickstories_memory/in_this_town/` und `stickstories_memory/phone_src/` anschauen.
Aktuellster Stand liegt auf Branch **`claude/funny-meitner-971rjq`** (Repo `flemmi97/OpenMontage`); ältere Stände: `claude/serene-galileo-w11hgk`. Jeder Chat committet auf **seinen eigenen** Branch (steht in der System-Erinnerung).

### PFLICHT-REGEL: Wissen zwischen Chats teilen (17.12.)
- Chats teilen kein Gedächtnis. Das Repo ist das gemeinsame Gedächtnis.
- **Vor jeder neuen Folge** (und beim Start): neuesten Stand holen (`git fetch origin <letzter Branch>` und die Dateien in `stickstories_memory/` übernehmen) und **MERKZETTEL.md lesen**.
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
| **Houses made of likes** (blissful-cerf) | Likes.tsx; `ausgabe/likes/houses_of_likes_FINAL_mit_musik.mp4` (gitignored), Cover `likes/likes_cover.jpg` | **fertig geliefert** 17.12. |
| **Why do we huss?** (blissful-cerf) | Huss.tsx, HussWords.ts (`phone_src/`); `ausgabe/huss/why_do_we_huss_FINAL_mit_musik.mp4` (gitignored), Cover/Texte in `huss/` | **fertig geliefert** 17.12. (F1 speed 1.05) |
| **Everyone has a dragon… except me** (blissful-cerf) | Dragon.tsx, DragonWords.ts (`phone_src/`); `ausgabe/dragon/everyone_has_a_dragon_FINAL_mit_musik.mp4` (gitignored), Cover/Texte/SFX in `dragon/` | **fertig geliefert** 17.12. (F1 speed 1.05) |
| **The floor is lava… for real** (blissful-cerf) | Lava.tsx, LavaWords.ts (`phone_src/`); `ausgabe/lava/the_floor_is_lava_FINAL_mit_musik.mp4` (gitignored, 97,4 s, 2923 Frames, 33,3 MB), Cover (Frame 2300)/Texte/SFX in `lava/` | **v2 geliefert** 18.12. nach Nutzer-Feedback (Rollstuhl-Sitzhöhe, Laternen, Kronleuchter, Lava-Glitch, Baby) – komplett neu gerendert; Lehren im MERKZETTEL |
| **The night my house ran away** (blissful-cerf, Held Leo, erste Folge mit Rig v2 + Look v2) | House.tsx, HouseEp.tsx, HouseWords.ts, Look2.tsx (`phone_src/`); `ausgabe/house/the_night_my_house_ran_away_FINAL_mit_musik.mp4` (gitignored, 93,8 s, 2815 Frames, 32,3 MB), Cover (Frame 1270)/Texte/SFX/Audio in `house/` | **fertig geliefert** 18.12. (F1 speed 1.05); Ausreißer-Scan 0, Transkript = Untertitel |
| **The moon is on a rope** (blissful-cerf, Held Finn, Look v2) | MoonEp.tsx, MoonWords.ts (`phone_src/`); `ausgabe/moon/the_moon_is_on_a_rope_FINAL_mit_musik.mp4` (gitignored, 94,7 s, 2841 Frames, 32,5 MB), Cover (Frame 1486)/Texte/SFX in `moon/` | **fertig geliefert** 20.12. (F1 speed 1.05); Ausreißer-Scan 0, Transkript = Untertitel. Nächstes: Look v3 (siehe MERKZETTEL) |
| **Never cross the fence** (blissful-cerf, Held Milo, Look v3, Dinos) | DinoEp.tsx, DinoPrev.tsx, DinoWords.ts (`phone_src/`); `ausgabe/dino/never_cross_the_fence_FINAL_mit_musik.mp4` (gitignored, 94,1 s, 2822 Frames, 32,3 MB), Cover (Frame 1310)/Texte/SFX/Audio in `dino/` | **v4 geliefert** 22.12. (`never_cross_the_fence_v4_FINAL_mit_musik.mp4`, Skelett-Figuren via Skel4.tsx, IK-Beine, Langhals mit Augen/Beinen, echte Lianenblätter) nach Nutzer-Feedback zu v3-Fassung; alle 2822 Frames gegen Checkliste geprüft; Audio unverändert |
| **Don't open after 9 PM** (blissful-cerf, Held Theo, Hund Biscuit, Look v3, Rig v4) | KnockEp.tsx, KnockSet.tsx, KnockWords.ts (`phone_src/`); `ausgabe/knock/dont_open_after_9pm_FINAL_mit_musik.mp4` (gitignored, 115,5 s, 3464 Frames, 39,6 MB), Cover (HOWMANY+8)/Texte/SFX/Audio in `knock/` | **fertig geliefert** 22.12. (F1 speed 1.05); alle Frames gesehen, Transkript = Untertitel. Twist: der Erzähler ist selbst der Knocker (kein Schatten, blinzelt nie, „7“ gespiegelt, Matsch an den Schuhen) |
| **When the siren rings, don't move** (blissful-cerf, Held Nico, Monster „Watcher“) | SirenEp.tsx, SirenSet.tsx, SirenWords.ts (`phone_src/`); `ausgabe/siren/when_the_siren_rings_FINAL_mit_musik.mp4` (gitignored, 119,1 s, 3573 Frames, 40,8 MB), Cover (LEAN+25)/Texte/SFX/Mix/Audio in `siren/` | **fertig geliefert** 23.12. (F1 speed 1.05); alle Frames gesehen, Transkript = Untertitel. Twist: Der Watcher macht die Sirene selbst nach; er sieht sich im Spiegel und versteinert; am Ende ist die Statue weg |
| **Once a year, the whole town plays hide and seek** (blissful-cerf, Held Toby, Wesen „the Counter“, erste Folge mit Stimme G1 in diesem Chat) | HideEp.tsx, HideSet.tsx, HideWords.ts (`phone_src/`); `ausgabe/hide/hide_and_seek_FINAL_mit_musik.mp4` (gitignored, 129,4 s, 3882 Frames), Cover (HideCover)/Texte/SFX/Mix/Audio in `hide/` | **fertig geliefert** 23.12. (43,6 MB; G1, eleven_v3); alle Frames gesehen, Transkript = Untertitel, 7 Einstellungen nachgebessert. Twist: Der Counter zählt nur durch und bringt alle heim; wer nicht gefunden wird, bleibt für immer versteckt; Bruder Max war schon da |
| **Nobody is allowed to look up („Don't look up“)** (blissful-cerf, Held Eli, Riese „Big Guy“, Look v4, Stimme G1) | LUEp.tsx, LUWorld.tsx, LookWords.ts, BYWorld.tsx (`phone_src/`); `ausgabe/lookup/dont_look_up_musik.mp4` (gitignored, 117,0 s, 3510 Frames), Cover (LUCover)/Texte/SFX/Mix/Audio in `lookup/` | **fertig geliefert** 24.12. (39,4 MB; −16 LUFS); alle Frames geprüft, Bodenprüfung sauber; Nutzer-Kritik „nur der Mund soll sich bewegen“ umgesetzt, neue Fassung `dont_look_up_musik_v2.mp4` geliefert (diese gilt) |
| **In this world, there's a giant wall („The wall“)** (blissful-cerf, Held Sam, Mondjunge, Look v4, Stimme G1, Idee vom Nutzer) | WallEp.tsx, WallWorld.tsx, WallWords.ts (`phone_src/`); `ausgabe/wall/the_wall_musik.mp4` (gitignored, 116,3 s, 3490 Frames), Cover (WLCover)/Texte/SFX/Mix/Audio in `wall/` | **fertig geliefert** 25.12. (39,3 MB; −15,9 LUFS); alle Frames geprüft, Bodenprüfung sauber, Transkript = Untertitel. Twist: Nur das Drücken aus Angst hielt die Wand. Offener Schluss: Zimmer in der Wand mit warmem Tee |
| **It's Christmas morning („Santa left ALL the presents at MY house“)** (blissful-cerf, Held Ben, Hund, Santa, Look v4, Stimme G1) | SantaEp.tsx, SantaWorld.tsx, SantaWords.ts, WGWorld.tsx (`phone_src/`); `ausgabe/santa/santa_musik.mp4` (gitignored, 55 s, 1650 Frames), Cover (SACover, fr 24)/Texte/SFX/Mix/Audio in `santa/` | **fertig geliefert** 25.12.; alle Frames geprüft, Bodenprüfung sauber. Twist: Santa steckte die ganze Nacht im Kamin |
| **Our whole town is inside a giant spaceship („Don't land“)** (blissful-cerf, Held Kai, Fensterputzer, Look v4, Stimme G1) | ShipEp.tsx, ShipWorld.tsx, ShipWords.ts (`phone_src/`); `ausgabe/ship/ship_musik.mp4` (gitignored, 107,8 s, 3234 Frames), Cover (SPCover)/Texte/SFX/Mix/Audio in `ship/` | gebaut 25.12. Twist: der Zielplanet lebt und hat Hunger |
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

- **NEU ab 23.12. (Nutzer: „Mit der neuen Stimme“): „BitStories Narrator G1“, voice_id `8JuLid2mXzvEilCdaW22`, Modell `eleven_v3`, stability 0.0, similarity 0.8, speed 1.15, sparsame Emotions-Tags. Vorlage `hide/audio/g1_tts.py`. Nicht pitchen/strecken, jeden Take transkribieren. Der F1-Teil unten gilt für ältere Folgen.**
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

## Stand 26.12.2026
- Letzte fertige Folge: „Der leere Stuhl“ (Owen und Miles), Vorlage für zwei Welten (bunt/grau), blasse Geister-Figuren, Umarmung und Hinknien: `phone_src/ChairEp.tsx`, `ChairWorld.tsx`, Render-Skripte in `chair/`.
- Neueste fertige Folge: „Der Stöpsel im Meer“ (Noah und Toby), Vorlage für Wasser/Strudel, Kette, Wal, Riesenauge und eine Schleife mit Ursache: `phone_src/PlugEp.tsx`, `PlugWorld.tsx`. Fertige Videos immer zu dritt mit beiden Gemini-Modellen besprechen (`plug/vask.py`, Ablauf im MERKZETTEL).

- 26.12.2026: Nach `fixcap.py` immer auch `backrooms/fixcap2.py` laufen lassen (Wörter in Sprechpausen) und mit Whisper vergleichen, vor dem vollen Rendern. Neueste Vorlage für Folgen: `phone_src/BackEp.tsx` + Ordner `backrooms/`.
- 28.12.2026: Neueste fertige Folge: „Never Let Your FRIDGE Hit ZERO“ (Oscar). Neueste Vorlage: `phone_src/FridgeEp.tsx`, `FridgeWorld.tsx` + Ordner `fridge/` (sfx.py, mix.sh, seg.sh, fin.sh, vid.py). Einzelne Szene neu rendern: fertige Teile in neuen Ordner kopieren, nur das eine Teil weglassen, seg.sh starten (ca. 1 Minute).
- 29.12.2026: Neueste fertige Folge: „NEVER Switch To Channel ZERO“ (Finn). Neueste Vorlage: `phone_src/TvEp.tsx`, `TvWorld.tsx` + Ordner `tv/`. Kann ein echtes Live-Bild auf einem Bildschirm in der Szene zeigen (zweite Kamera).
- 29.12.2026: Fertige Folge davor: „The Sign Only Counts HUMANS“ (Caleb). Neueste Vorlage (Filmlicht, Nacht, Nebel, Menschenmenge, ernste Musik ohne Comic-Geräusche): `phone_src/SignEp.tsx`, `SignWorld.tsx` + Ordner `sign/`.
- 30.12.2026: Neueste fertige Folge: „Everyone Has a Key. Except Me.“ (Jonah, Aufzieh-Stadt, 69 s). Neueste Vorlage (Tag und Nacht, warmes Licht, ruhiges trauriges Ende): `phone_src/WindEp.tsx`, Ordner `windup/`.
- 02.01.2027: Neueste Folge: „We Live on a Giant Lizard. RUN!“ (Rio). Neueste Vorlage für Riesentiere aus EINER Haut: `phone_src/LizBody.tsx`, `LizWorld.tsx`, `LizEp.tsx` + Ordner `lizard/`. Keine Opus-/Sonnet-Helfer und keine Geminis benutzen (Nutzer 01.01.2027).
