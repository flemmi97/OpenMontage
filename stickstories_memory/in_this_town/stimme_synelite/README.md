# Stimme „wie synelite“ (Nutzerwunsch 16.12.)
Ziel (gemessen an synelite-Videos): Tonhöhe Median ~240–270 Hz, Spannweite p10–p90 ~175–345 Hz, ~3,7–4,1 Wörter/s.
Kette (Gemini-TTS, kostenlos über Proxy):
1. `tts.py gemini-3.8-flash-tts <Stimme> "$(cat style_synelite.txt)\n" "<Text>"` (Style-Format mit # AUDIO PROFILE / # PACING / # TRANSCRIPT – sonst liest das Modell die Anweisung vor!)
2. Stille vorn/hinten weg, `squeeze.py in out -40 0.22` (Pausen auf 0,22 s)
3. `rubberband=pitch=<240/Median>:tempo=<bis 1.4>`, highpass 90, Kompressor, loudnorm -16
Gemessene Faktoren (Testsatz): Fenrir pitch 1.21, Puck 1.30, Sadachbia 1.36, Achird 1.53, Zephyr 1.10; Tempo jeweils ~1.4.
Keine Stimme fremder Creator klonen – nur Klang annähern.
