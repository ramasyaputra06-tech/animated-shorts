# POV Pig War (San Juan Island 1859) — STATUS: GAMBAR DIAM DISETUJUI, MENUNGGU VOICE OVER
- Composition: `PigWar` (engine/src/videos/PigWar.tsx + style/pigwar.tsx), 30 fps, 11 scenes, est. ~49.5 s (PIG_CUTS estimated).
- Stills v2 approved (shine + bloom): stills/ and pigwar-gambar-diam-v2.png.
- Look: HD_FAST + HD_SHINE (Phong glints). Final encode must use tools/glow.py GLOW_FF (bloom/grade/vignette).
- NEXT when voice arrives: prep_voice.py voice script.txt → retime PIG_CUTS + overlays (BANG flash, year counter) → captions (noCaptions=false) → SFX (oink, chew, BANG, drums, cannons, ship horn, crickets, sad flute) + music → re-check stills → WAIT for user "render" → render 1080p30 scale 1.5 (render_segments.sh, 8 parts, timeout 900000, keepalive) → finish with GLOW_FF → mp4 + pack zip + cover/thumbnail + descriptions.
- Render estimate: 3.5–5 h (+30–45 min prep).
