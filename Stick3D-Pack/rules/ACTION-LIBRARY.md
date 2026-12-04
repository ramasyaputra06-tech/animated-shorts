# ACTION LIBRARY (what exists; extend and log new entries)
## Implemented in engine/src/style/puppet.ts
- Pose params: mood (smile, grin, laugh, shock, worry, gulp, angry, deadpan), arms (down, up, hold, point, head, chest, box, shrug) + armK blend, nerv (tremble > 0.5, blush, brow twitch), sweat (sliding + flung drops), squash (+stretch/-squash), tilt, lookX, flip, hunch, air, walk phase + speed.
- Outfits: suit(+tie), blazer, leather, hoodie, shirt; hair: short, swept, bob, grey; glasses, badge, hat, shoe colour.
## Implemented patterns in examples/NvidiaDemo.tsx (copy, then adapt)
- Jump-back shock (anticipation squash -> stretch air -> landing squash), analytic stair hops + tumble + slide, walk-to-door-reach-open-walk-through, carrying a box (box follows hand with bob), crowd cheering behind a door with camera flashes, quake (throne shake with decay), counters, calendar circle draw, chart line draw.
## To build the first time they are needed (recipe)
- Throw: wind-up (arm back, squash) -> release at hand position -> projectile parabola p = p0 + v t + g t^2/2, spin, impact reaction.
- Pick up / put down: reach (arms: point to object height), grasp frame, object parented to hand with offset, release with settle.
- Eat / drink: object to mouth along arc, mouth opens (laugh/gulp mouth), chew bob 6 Hz small, swallow = throat dip + eyes close.
- Fight: stance, wind-up, strike with extended arm + stretch, hit-stop 3 frames, target knock-back with squash and tilt, cartoon-safe.
- Farm work: dig (arm arc + tool prop), sow (hand scatter + seed sprites), water (can tilt + droplet particles), growth (scale spring on sprout meshes timed to words), harvest (pull + carry basket).
- Fear / cry / celebrate: cower (hunch + tremble + arms head), tears particles, jump with arms up + confetti.
- Sit / stand: pose with chair contact, hips lower, legs bent (add `sit` leg mode to puppet.ts).
- Day->night: sun/moon on arc meshes + sky gradient plane + directional light colour + window glow; stars as small additive Glow sprites with twinkle; lamp glow turns on at dusk.
Add every new pose/prop here with its pose-param names and the scene where first used.
## Added in nvidia-v4 (engine/src/style/extra.tsx + puppet.ts)
- puppet.ts: `armR` / `armL` IK hand targets ([x, y] in puppet-height units, x from body centre, y from feet) + `armRK` / `armLK` blend. Used for: sipping a mug, lifting a crown off the head, carrying it, pushing a domino, holding press cameras / phones.
- extra.tsx helpers: `Cam` (Catmull-Rom camera path, micro handheld <=0.004, impact shake decaying < 0.5 s, FOV kicks), `camAt`, `FaceGroup` + `hand()` (props that stay glued to a puppet's hand).
- extra.tsx props: Arrow3D, Extrude (any outlined polygon), Domino (pivots on its leading edge; chain rule: next starts when angle = asin(gap/h), rest angle = acos(th/spacing)), Globe, Crown, Throne, SpotCone, Curtain, Lectern, Building (lit windows), StreetLamp, StreetSign, Taxi, Hydrant, Bench, Bin, Barrier, PressCam, ChipStack, Card, Dice, HangLamp, Mug, Stars.
- Patterns in videos/NvidiaV4.tsx: cable snap + falling arrow spearing the floor (parabolic drop + rotation + crack decal + debris arcs); mug released into a ballistic arc then a puddle; crown lift -> carry -> place with settle bounce; domino chain + winding small chain + hinged sign flipping up; 240 Hz crown physics sliding off a shaking throne and bouncing on a sphere; whip transition (translateX + blur).
## Added in wheeler (engine/src/videos/Wheeler.tsx + puppet.ts)
- puppet.ts new pose params: `lookY` (+1 = pupils up, e.g. staring up at a security camera), `juice` (0..1 yellow sheen + sliding drips on the face), `blind` (0..1 sleep-mask over the eyes = "can't see").
- Wheeler.tsx helpers (copy into the next video file): `wp(t, waypoints)` + `gait()` = piecewise walk path where walk phase = distance (no sliding, sprint = higher speed); `puppetTo()` = paint a puppet into any canvas (photos, TV screens, thought bubbles) with alpha; `kf()` keyframed prop path; `pop()` back-ease scale-in; `Couch`, `MoneyBag`, `SecCam` (aims at a target), `Gauge` (thermometer).
- Patterns: door that opens INTO a room (Door open=-1) for visitors; thought bubble with a fading mini-puppet; Polaroid ejects, develops, headless body (head painted over); lemon squeeze with falling drops + juice sheen; lateral track between two banks with a sprint; TV/CCTV screens drawn with the real puppet; police light-bar flashing red/blue glows; DK curve drawn progressively + gauges.
- props.tsx: WallDoor/SideWall now accept kinds plank|tile|carpet|marble too.
- scripts/stills.mjs works without /opt/pw-browsers (uses Remotion's own browser).
## Added in celeste (Mary Celeste) — style/anim.tsx + style/sea.tsx
- style/anim.tsx (import this instead of copying): `Scene` wrapper (ghost/zoom/flash/whip), `wp`/`gait` walk paths, `puppetTo`, `pop`, `kf`, `FadePerson` (puppet that fades out / ghost tint — vanishing people).
- style/sea.tsx: `Sky` (gradient + sun), `Ocean` (scrolling wave texture, cheap), `Fog` (drifting glow banks), `Ship` (brigantine: hull extrude, masts, torn sails, stern name board, bow = +x, deck y 2.7), `Lifeboat`, `Barrel` (+label), `Crate` (+label), `Lantern` (glow), `Rail` (posts + top rail), `ShipWheel` (spins), `Sail` (billows, torn option), `Rope` (cylinder between 2 points), `Coil`.
- Patterns in videos/Celeste.tsx: climbing a rope ladder over a rail (hull wall hides lower body, IK hands alternate on rungs, arc over the rail); descending a hatch ladder; lantern held via FaceGroup+hand(); wheel turning by itself; speech bubble "HELLO?!"; counting sign (0 -> 1,701); barrel field crane reveal (84 barrels); stern name reveal; flashback lineup with per-person highlight glow; ten ghosts fading one by one; dashed outline for a "missing" object; logbook handwriting reveal + calendar page flip + map pin drop; fumes (green rising glows) + thought bubble BOOM; lifeboat rowing into thickening fog while the ship drifts on.
## LIGHTING v2 + REAL WATER (v7) — applies to every video
- `Lights` (kit.tsx) is now a SUN RIG: warm key sun with REAL shadow maps (`castShadow`), sky/ground hemisphere bounce, cool fill, low ambient.
  Props: `sun` (direction light comes FROM, relative to `at`), `power` (0.35-0.5 interiors, 0.55-0.8 overcast/ghostly, 1-1.5 daylight), `at` (shadow centre), `spread` (shadow box half-size), `fill` (keep 0.7-1.3: too much fill KILLS the shadows), `sky`, `ground`.
  All Box/Cyl/Ball/Extrude cast+receive shadows; Surface (floors/walls) is lit (Lambert) and receives; `Surface cast` blocks the sun (walls/ceilings so light only enters through gaps); puppets cast real shadows from their silhouette.
  Every ThreeCanvas needs `shadows` (already in anim.tsx Scene). Do NOT use shadows="soft" (breaks under swangle).
- style/light.tsx: `LightBeam` (god-ray shaft with dust, from->to along the sun direction), `HotSpot` (sunlit floor patch), `PerfPanel` (real holes: sun dots through grates/perforated boards), `Glint`, `RimEdge`, `Grass` (crossed-card tufts, `skip` rect). toon textures: `grass`, `stone`.
- Light sources: `Lantern` (sea.tsx), `HangLamp`, `Lamp` now carry real pointLights.
- style/sea.tsx: `RealOcean` (three Water shader: mirror reflections, wave normal map generated in code, sun glitter; `mirror` 0.3-0.4 + `body` ~1 = BLUE sea, the approved look; colours: day #0b4a82, dusk #0a3c6c, ghostly #1f4260, storm #183a58, fog #2a5578), `Caustics` (dancing water light on hulls/boats), `SunDisc`, `SunGlint`, `Ship caustics` (on by default). Sails are braced (+0.7 rad) and double-sided so they read from the side.
- Rule: one sun direction per scene, reused for Lights + RealOcean + beams. Check 1 still per scene before rendering. Render long videos in 3 segments with --timeout=120000 (tools: see 02-videos/celeste for the concat recipe).
## v9: reference-gap upgrades + EGYPT kit (ramesses)
- Captions: use `<Captions compact />` (small 50px, thin stroke, like the reference shorts). Old big captions = `<Captions />`.
- puppet.ts: `front: "both"|"R"|"L"` draws arms IN FRONT of the body; `item: {kind: book|paper|box|bag, color, label, w, h}` = prop held between the front hands.
  Hand-in-hand: both puppets on the same z, hands meet at ONE world point BESIDE the small one (not behind its head); keep the background behind the clasp clean (black limbs vanish over other black outlines).
- puppet look: `headdress: nemes|pschent|khepresh|veil` (+`headColor` for veil), `collar` (broad Egyptian collar).
- style/world.tsx: `Clouds`/`Cloud` (small flat-bottom cumulus, y 40-70, z -120..-210), `Coast` (hills, tree lines, lighthouse), `Gulls`, `Moon` (unlit disc), `StringLights`. Put `<fog attach="fog">` in open scenes; keep Sky BEHIND everything (Sky z=-360, k=3) or distant props get hidden.
- style/egypt.tsx: HieroWall (painted registers), Column, Brazier (real point light + flame), LionBed, GoldThrone, Pylon, Palm, Dunes, Dagger, EyeOfHorus, Mummy (wrap 0..1, face calm|scream|king, goat, gash, xray), Sarcophagus, CTScanner, Jar, LinenRoll.
- tools/ambience.py stems added: fire, crickets, hum. tools/render_segments.sh <Comp> <outdir> <frames> = resumable 3-part render.
- Performance: every pointLight costs; >4 braziers in one shot ~halves render speed. Prefer Glow-only braziers in wide shots.
- Audio calibration (measured): motion/action SFX need db ~ +8 over the old defaults to sit 12-15 dB under the voice after ducking.
## v10: MUSIC + CAMERA WHOOSHES (audio only, no re-render needed)
- tools/music.py spec.json out.wav: synthesised score by sections (heartbeat, tension, oud [hijaz scale, Karplus-Strong plucks], dark, ritual [bells], rise, modern [arp], eerie [cluster swell]) + hits + stop (silence before the final sting). Example: 02-videos/ramesses/music.json.
- Mix recipe: music volume ~ -13 dB then sidechain-ducked by the voice (ratio 3), ambience ~ -4 dB ducked (ratio 4), then loudnorm I=-14 TP=-1.5. Target background floor (p10) ~ -27/-28 dB like the reference.
- Camera whooshes: whoosh_soft / whoosh_fast / whoosh_deep (make_sfx_motion.py). Place automatically from the camera keys: speed >=4 u/s -> deep, >=1.2 -> soft, FOV change >=6 -> fast; plus whoosh_fast 0.12 s before every whip/zoom cut; skip if another whoosh is within 0.6 s.
## v11: PUPPET v4 (smooth acting) + JAPAN 1945 kit (yamaguchi)
- puppet.ts v4: knees + elbows (2-bone IK), mitten hands with thumb, `gripR/gripL` 0 open..1 fist, eyelids + smooth blink, thick brows, nose, mouth with teeth/tongue,
  continuous face space (FACES / faceOf) -> `mood` + `mood2` + `moodK` blends any two moods; `face` overrides single values (e.g. {lid:0.8} = squinting/blind);
  `talk` 0..1 mouth flaps; `lean` (upper body), `headTilt`; `holdR/holdL: {kind: dagger|lantern|cup|torch|scroll|spear|case|hanko|paper|chalk, angle}` = prop drawn INSIDE the hand (no floating/clipping);
  look `bandage`; pose `soot` (burns), `ears` (ringing lines). Front arms + held props are drawn after the head (never hidden).
- style/anim.tsx: `moodAt(t, [[t, mood], ...], blend)` smooth mood timeline; `track(t, [[t, v]...])`, `track2` eased value / IK-target timelines (use these for EVERY arm move).
- style/japan.tsx: JpHouse, StreetClock(hm), Station(name), B29, Parachute, AtomicFlash(k flash, cloud rise; cartoon-safe), Shockwave, SteamTrain (+smoke), Rails, CherryTree, Crane (origami).
- align.py: tokens may contain ':' (times like 8:15); trailing ':' stripped.
- Sensitive history (war, deaths): no gore; show impact through light, sound, reactions and bandages.
## v12: HUMAN WALK v5 + KAWARA ROOFS + DRESSED JAPANESE STREET
- Walk v5 (puppet.ts): stance 60% (foot planted, slides back at ground speed) / swing 40% (foot lifts 34px, reaches forward), heel-strike toe-up, push-off heel-up,
  knees bend FORWARD, hips narrow, body bob lowest at contact, forward lean, arms swing opposite fore/aft. anim.tsx WALK = 5.9 (phase per world unit) = no foot sliding.
  Footstep SFX: one step every pi/5.9 world units travelled.
- style/roof.tsx KawaraRoof: real curved (sori) tile geometry with raised tile rows, upturned corners, instanced round eave tiles with tomoe faces, stacked ridge + oni-gawara,
  rafter ends; `single` = pent roof. GableEnd = curved plaster gable. Colours: charcoal/silver greys (#4f5866, #5a5f66, #4a525e, #545c68) — never orange for Japan.
- japan.tsx Machiya(kawara default): stone base, koshi lattice, noren with kanji, shoji, plaster + mushiko upper floor, red chochin lantern, vertical kanban sign.
  Street dressing: UtilityPole + Wire (sag), Pine, StoneLantern, Cart, WaterBarrel, Bicycle, DirtRoad (ruts + curbs), Mountains (layered haze).
- Layout rule: house front wall = z0 + 2, pent roof reaches z0 + 3.05; keep walkers >= 1 unit in front of it (no clipping); props on the house line at z0 + 3.
- Morning light: Lights warm #ffd59a, sun [-14, 8, 10] (low, long shadows across the street), power 1.6, sky #bcd6f2 / ground #c8a070; Day sky #3d86e0 -> #dcecfa, fog #d9e6f0.
- Cost: a dressed street renders ~16 frames/min on 4 CPU cores (vs ~30 for interiors).

## v13: Byzantine / Ottoman kit (style/byzantine.tsx), Constantinople 1453
- CityWall(p,L,h,d,ruin), WallTower(round, flag), Church(big = Hagia Sophia dome + minarets-free), CitySkyline(instanced, ruin), HarbourChain(a,b,sag,link,glow pulse for highlight).
- Galley (bow +x, instanced oars, lateen sail, crescent flag, tilt/roll for hauling), LogTrack(pts,n laid, grease shine), Horse (saddle ~y 2.5 → rider sy), Hill/hillH (shared height fn so props sit on the slope).
- Puppet: headdress turban/helmet/cap; held shield/bucket/rope/sword.
- Silhouette shot recipe: camera side-on low, Moon r≈46 at ~350 units directly behind the crest, fog far 3000 so the moon is not fogged.
- Map shot: portrait CanvasPlane 4.2×7.4 at 630×1110 px, camera straight down y≈9–10, fov 52 → fits 9:16 fully.
- Big year titles: use an HTML overlay (gradient text), not a 3D plane (avoids water reflection streaks).

## v17: Giza kit (style/giza.tsx) + true 16:9 framing — "Who really built the pyramids?" (Piramida, 1280x720)
- giza.tsx: gizaH height fn + SandGround/DesertRocks (pass the same H so props sit on dunes), Pyramid(built 0..1 layers, casing 0..1 white limestone), Ramp, GizaTrio,
  Block, Sledge(ropes, wet-sand pour), MudBox/MudHouse/Barracks (workers' town), MiniPyramidTomb/DomeTomb/Cemetery(reveal), Oven(smoke), BreadMold, BeerJar, BreadLoaf,
  Cow/Goat, UFO(beam), FilmCamera/Clapper (Hollywood myth set), Skeleton(heal, bend), NileBoat(load, sail), PapyrusSheet(glow, title), GangMark (red painted gang name),
  ForceGauge (pulling force bar), Tent.
- 16:9 in Cam (extra.tsx): when the canvas is wide, vertical fov x0.62 and a small pitch dip atan(0.1*tan(fov/2)) so 9:16-authored keys still frame the subject; Ov overlays
  scale 0.6 and sit at top*0.42; captions at 80% height, 44 px (Main.tsx). Still: author new 16:9 shots with the `ck(t,x,z,D,yaw,camY,fov,groundY)` helper (Piramida.tsx).
- Cam Catmull-Rom: never put a far "look" key right after close keys — the look overshoots into empty sky (blank beige frames). Add an intermediate key.
- Camera next to pits/terrain: keep camY above the local ground (pass gy), else the frame is blank.
- tools/music.py is vectorised (FFT low-pass, cached Karplus-Strong notes, cumsum envelopes): a 4-min score takes ~3 s instead of 30+ min.
- RENDER LONGEVITY: harness background tasks die at 2 h and take child processes with them (setsid/nohup does NOT survive). Use tools/render_chunks.sh
  (230-frame resumable chunks written via .tmp) inside a background task with timeout 7200000; on the "stopped" notification relaunch the same command, and schedule an
  hourly send_later check as backup. ~24 frames/min for 1280x720 at concurrency 4 with no other CPU load.
- PRO THUMBNAIL recipe (PiramidaThumb2, 1920x1080): 2-line hook max 3 words (white small line + huge yellow word, 14 px dark stroke), ONE big emotional face
  in the right third (mood "terrified" = open mouth; "shock" reads as a smile), story action mid-ground (crew hauling) pointed at by a short red arrow that ends
  ABOVE the heads. 3D look: turn landmarks 45° (rotY PI/4) so two faces show, SIDE sun (not backlight) + low fill (0.3) for lit/shadow faces; for a CLEAR landmark build it from inked Box steps (alternating tones, line 3) and push fog far (3000) so haze does not wash it; dramatic sunset sky with the hero landmark peak visible, edge vignette, then tools/glow.py glow(). No big plain props in the foreground.
