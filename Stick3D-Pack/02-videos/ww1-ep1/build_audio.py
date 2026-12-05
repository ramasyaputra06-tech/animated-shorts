#!/usr/bin/env python3
# Builds sfx-events.json, ambience.json, music.json for WW1 ep1 from the aligned words + the scene list in WW1Ep1.tsx
import json, re
W = json.load(open('words.json')) if False else json.load(open('../../engine/public/ww1-words.json'))
T = lambda i: W[min(i, len(W) - 1)]['start']
src = open('../../engine/src/videos/WW1Ep1.tsx').read()
SC = [(int(m.group(1)), m.group(2)) for m in re.finditer(r'^  \{ i: (\d+),(?: tr: "(\w+)",)?', src, re.M)]
D = round(W[-1]['end'] + 0.9, 2)
cuts = [0.0] + [round(T(i) - 0.08, 2) for i, _ in SC[1:]] + [D]
# --- ambience per scene (index -> layers)
trench = {"rain": 0, "wind": 0.5, "rumble": 0.5, "drips": 0.5}
amb = {}
for n in range(len(SC)): amb[n] = {"wind": 0.4}
for n in (0, 3, 4, 69): amb[n] = {"wind": 0.5, "rumble": 0.6, "drips": 0.5}
for n in (1,): amb[n] = {"wind": 0.6, "eerie": 0.3}
for n in (2, 8, 61): amb[n] = {"room": 0.3, "eerie": 0.3}
for n in range(9, 15): amb[n] = {"room": 0.5, "crowd": 0.15}
for n in (5, 34, 35, 36, 37, 38, 40, 41, 42, 63, 64, 65, 66): amb[n] = {"wind": 0.3, "crowd": 0.45}
for n in (39,): amb[n] = {"wind": 0.3, "crowd": 0.3}
for n in (43, 44): amb[n] = {"wind": 0.5, "eerie": 0.3}
for n in (20,): amb[n] = {"wind": 0.5, "waves": 0.7, "gulls": 0.3}
for n in (19,): amb[n] = {"wind": 0.3, "hum": 0.5, "rumble": 0.3}
for n in (24, 31, 47, 53): amb[n] = {"room": 0.5, "creak": 0.2}
for n in (62,): amb[n] = {"wind": 0.3, "crickets": 0.5}
for n in (54, 67): amb[n] = {"wind": 0.5, "rumble": 0.4}
for n in (68,): amb[n] = {"wind": 0.7, "rumble": 0.5}
for n in (16, 30, 33): amb[n] = {"wind": 0.4, "crickets": 0.3}
json.dump({"duration": D, "cuts": cuts, "level_db": -15, "scenes": [amb[n] for n in range(len(SC))]}, open('ambience.json', 'w'))
# --- sfx
ev = []
wh = {"whip": "whoosh_fast", "zoom": "whoosh", "flash": "whoosh_deep", "ghost": "whoosh_soft"}
for n, (i, tr) in enumerate(SC[1:], 1): ev.append({"t": round(T(i) - 0.15, 2), "sfx": wh.get(tr or "ghost", "whoosh_soft"), "db": 7})
add = lambda t, s, db=4: ev.append({"t": round(t, 2), "sfx": s, "db": db})
add(0.15, "impact", 2); add(T(3), "stampthud", 4); add(T(7) + 0.6, "ding", 6)
for k in range(4): add(T(7) + 0.5 + k * 0.35 + 0.5, "knock_hollow", 7)
add(T(17) + 0.2, "blast", 3); add(T(17) + 1.4, "blast", 6)
add(T(28), "stamp", 4); add(T(33) + 0.2, "impact", 3); add(T(50), "stamp", 4)
add(T(93) + 0.3, "page_flip", 4); add(T(123), "ding", 6)
add(T(131), "riser", 8); add(T(148), "stamp", 4)
add(T(200) + 0.5, "pop", 6); add(T(244), "stampthud", 4)
add(T(275), "stamp", 5); add(T(283), "stamp", 5)
for k in range(6): add(T(306) + 0.2 + k * 0.55 + 0.4, "knock_hollow", 5)
add(T(316), "hiss", 6); add(T(323) - 0.05, "blast", 1)
add(T(331) + 0.2, "page_flip", 5); add(T(343), "stamp", 4)
add(T(352), "hiss", 6); add(T(359), "stamp", 4)
add(T(431), "swing", 4); add(T(441), "blast", 1)
add(T(499), "stamp", 5); add(T(516), "ear_ring", 10); add(T(520), "wheel_creak", 5)
add(T(535) + 0.25, "impact", 0); add(T(536) + 0.3, "impact", 0); add(T(537), "ear_ring", 6)
add(T(538), "heart", 6)
add(T(587), "stamp", 5); add(T(600), "page_flip", 4); add(T(613), "tick", 4); add(T(621), "stampthud", 3)
add(T(635), "blast", 3); add(T(650), "stamp", 5)
for k in range(4): add(T(664) + 0.5 + k * 1.2, "typing", 8)
add(T(681) + 0.3, "chug", 4)
add(T(693), "stamp", 3); add(T(701), "stamp", 3); add(T(744), "slash", 3); add(T(748), "stamp", 3)
add(T(758), "blast", 5); add(T(787), "pop", 5)
for k in range(5): add(T(805) + k * 0.55, "click", 6)
add(T(836) + 0.2, "stamp", 6); add(T(853), "ding", 6); add(T(862) + 0.3, "chug", 5); add(T(878) + 0.2, "chug", 6)
add(T(898), "stampthud", 3); add(T(901) + 0.3, "blast", 2); add(T(909), "hiss", 4); add(T(912), "impact", 3)
add(T(915), "riser", 8); add(T(935), "success", 6)
ev.sort(key=lambda e: e["t"]); json.dump(ev, open('sfx-events.json', 'w'))
# --- music (minor)
c = cuts
sec = [[0, c[6], "tension"], [c[6], c[9], "rise"], [c[9], c[16], "ritual"], [c[16], c[25], "tension"], [c[25], c[30], "rise"],
       [c[30], c[34], "dark"], [c[34], c[37], "eerie"], [c[37], c[38], "rise"], [c[38], c[43], "tension"], [c[43], c[45], "heartbeat"],
       [c[45], c[51], "dark"], [c[51], c[61], "rise"], [c[61], c[63], "eerie"], [c[63], c[67], "ritual"], [c[67], c[70], "dark"], [c[70], D, "rise"]]
json.dump({"duration": D, "bpm": 84, "root": 57, "scale": "minor", "hits": [round(c[k], 2) for k in (1, 6, 30, 43, 50, 59, 69)], "stop": round(D - 0.4, 2), "sections": sec}, open('music.json', 'w'))
print("scenes", len(SC), "dur", D, "sfx", len(ev))
