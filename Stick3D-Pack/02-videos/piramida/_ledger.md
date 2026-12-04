# Who really built the pyramids? — STATUS: SELESAI (16:9 YouTube)
- Composition `Piramida` (engine/src/videos/Piramida.tsx + style/giza.tsx), 1280x720, 30 fps, 7352 frames (245.07 s), 36 scenes, English CapCut TTS voiceover.
- Format switched 9:16 -> 16:9 at user request; Cam wide adaptation (fov x0.62 + pitch dip) + per-scene ck() keys re-framed and checked in stills.
- Audio: sfx-events.json (40, sparse), ambience.json (36 scenes), music.json (ritual/oud/tension/eerie/rise/dark/modern, hits 5.6/48/149.4/182.9/190.3);
  finish.sh = concat parts -> mix (amb -2 dB, music -9 dB, sidechain-ducked under voice) -> loudnorm -14 LUFS -> GLOW_FF + unsharp -> out/Piramida-16x9.mp4.
- Render: parts 0-2 via render_segments.sh, rest via render_chunks.sh (230-frame chunks) after the 2 h task limit killed a detached render.
- Export: 99-exports/Piramida-16x9.mp4.
- glow.py GLOW_FF now starts with format=gbrp (without it blend=screen ran on YUV chroma -> whole video pink). Fixed before export.
- Thumbnail: composition PiramidaThumb (1920x1080) + tools/glow.py glow() -> 99-exports/thumbnail-Piramida-16x9.jpg, 02-videos/piramida/thumbnail-16x9.jpg.
- Thumbnail v2 (pro): PiramidaThumb2 -> 99-exports/thumbnail-Piramida-16x9-v2.jpg
- Thumbnail v3: hook THEY LIED TO YOU + struck SLAVES? tag, 45° side-lit pyramid -> 99-exports/thumbnail-Piramida-16x9-v3.jpg
- Thumbnail v4: + bottom question box SO WHO BUILT IT? -> 99-exports/thumbnail-Piramida-16x9-v4.jpg
- Thumbnail v5 (FINAL): question box SO WHO BUILT THE PYRAMIDS? -> 99-exports/thumbnail-Piramida-16x9-v5.jpg
- Thumbnail v6 (FINAL): inked step pyramid (30 Box steps, alternating gold tones, line 3, unfinished top blocks), sun from right, fog far 3000 -> 99-exports/thumbnail-Piramida-16x9-v6.jpg
