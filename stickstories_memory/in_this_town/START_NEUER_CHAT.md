# Start für einen neuen Chat – „In this town…“ (Kanal Bit Stories)

Stand: 17.12.2026, geschrieben vom Chat `funny-meitner`.

## 1. Diese Nachricht in den neuen Chat einfügen

```
Wir machen die TikTok/YouTube-Serie „In this town…“ (Kanal Bit Stories). Antworte immer auf Deutsch.
Hole zuerst den neuesten Stand: git fetch origin claude/funny-meitner-971rjq und übernimm den Ordner
stickstories_memory/ von dort in deinen Branch (git checkout FETCH_HEAD -- stickstories_memory).
Lies dann stickstories_memory/in_this_town/START_NEUER_CHAT.md, danach komplett
UEBERGABE_IN_THIS_TOWN.md und MERKZETTEL.md im selben Ordner. Halte dich an alle Regeln dort.
Fang erst danach mit meiner Aufgabe an.
```

## 2. Was der neue Chat sofort wissen muss

**Pflicht-Regel Wissen teilen**
- Chats teilen kein Gedächtnis, das Repo ist das gemeinsame Gedächtnis.
- Vor jeder Folge den neuesten Stand holen und den MERKZETTEL lesen.
- Jeden Fehler und jede Lehre sofort eintragen, committen und pushen.

**Branch**
- Committen nur auf den eigenen Branch aus der System-Erinnerung. Keine PRs.
- Die Commit-Trailer stehen ebenfalls in der System-Erinnerung.

**Look und Figuren (ab 24.12. Pflicht):** `LOOK_V4_UEBERGABE.md` lesen: Standard-Look v4, Objekte reagieren auf Figuren, Figuren prallen auf den Boden auf, automatische Boden-Prüfung.

**Kanalstimme**
- **Neue Folgen ab 23.12.: „BitStories Narrator G1“, voice_id `8JuLid2mXzvEilCdaW22`, `eleven_v3` (Einstellungen: UEBERGABE Abschnitt 4).**
- Früher: ElevenLabs „BitStories Narrator F1“, voice_id `IhTlASVT3TOQ9vhIjCLs`.
- Modell `eleven_multilingual_v2`; Einstellungen stability 0.5, similarity 0.8, style 0, speed 1.2.
- Skript: `tools/el_tts.py`.
- Nachträglich nie pitchen oder strecken, das klingt metallisch.
- Prüfen mit Whisper large-v3.

**Keys und Kosten**
- Keys spritzt der Proxy ein, nie danach fragen und nie lesen.
- ElevenLabs-Host: `api.elevenlabs.io`.
- Kostenpflichtiges vorher besprechen. F1-TTS für eine freigegebene Folge ist erlaubt.

**Qualität**
- Kein Low-Res-Vorschaurender, direkt voll rendern.
- Danach jeden Frame prüfen: Kontaktbögen plus `framecheck.py`.
- Das Transkript gegen die Untertitel abgleichen.
- Erst dann liefern.

**Lieferung**
- Nur die Fassung mit der „In this town“-Musik.
- Handy-Datei ≤ 45 MB (Two-Pass x264 2600k + AAC 128k).
- Dazu Cover, TikTok-Text und YouTube-Text, jeweils als Codeblock und als .txt.

**Inhalt**
- Länge 90–130 s.
- Keine Parts, kein „Part 2?“.
- Keine Roblox-Logos oder -Assets, keine 1:1-Kopien.
- Roblox kommt aber immer in Hashtags und Texte, z. B. `#inthistown #roblox #robloxstory #animation #fyp`.

**Skript-Ablauf**
1. Ideen vorschlagen.
2. Skript als Text und als .txt schreiben.
3. Auf die Freigabe warten.

## 3. Wichtige Lehren (Details im MERKZETTEL)
- **Sprechblasen-Ende:** `b = W(nächster Schnitt) - 3`. Mit `-2` entstehen 1-Frame-Geisterblasen.
- **Einzelne Frames austauschen:**
  - `overlay=enable='eq(n,N)'` aus Python aufrufen, ohne Shell-Escaping.
  - `concat` von 1-Frame-Clips verliert Frames.
- **Kameras:**
  - Nie in Objekten oder Figuren.
  - Bei Szenen auf der Straße |z| < 5,5.
  - Gehweg-Höhe beachten (`walkY`).
- `qad.sh` erwartet Sekunden, keine Frames.

## 4. Stand am 17.12.
- **Online:** Superpower, Monster, Price Tag; außerdem das Story-Bild „2 NEW VIDEOS“.
- **Dog „the dog who wouldn't talk“:**
  - Mit F1 neu vertont, 98,3 s.
  - Audio liegt in `dog/audio_f1/`, die Timings in `phone_src/DogWords.ts`.
  - Render und Frame-Check liefen im Chat `funny-meitner`.
  - Falls noch nicht geliefert: siehe UEBERGABE Abschnitt 8.
- **Ausgabe:**
  - Fertige Videos liegen in `ausgabe/` (gitignored, nur im jeweiligen Container).
  - Im neuen Chat sind sie also nicht vorhanden, sie werden aus den Quellen neu gerendert.
