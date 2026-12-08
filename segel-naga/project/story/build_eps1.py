"""Builds story/shots.json for "Hadiah Kotak Kayu" (Chinese-drama style, Indonesian VO).
Word times come from <workdir>/vo/words.json (forced alignment of vo/script.txt). Run: python3 story/build.py"""
import json, re, os, math
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.path.dirname(os.path.dirname(HERE))
WJ = json.load(open(os.path.join(WORK, "vo", "eps1", "words.json")))
TOK = open(os.path.join(WORK, "vo", "eps1", "script.txt")).read().split()
assert len(TOK) == len(WJ), (len(TOK), len(WJ))
DURATION = 73.5

def T(word, n=1, after=0):  # start time of the n-th occurrence of word (case-insensitive) at/after `after`
    k = 0
    for w in WJ:
        if w["word"].lower() == word.lower() and w["start"] >= after:
            k += 1
            if k == n: return w["start"]
    raise KeyError(word)

# ---- captions: one word (or a tiny-word pair) at a time, punctuation from the script; clear on pauses ----
words = []; i = 0
while i < len(WJ):
    w, tk = WJ[i], TOK[i]; core = re.sub(r"[^\w-]", "", tk)
    if len(core) <= 2 and i + 1 < len(WJ) and not tk.endswith((".", ",", "?", "…", "!")) and WJ[i + 1]["start"] - w["end"] < 0.25:
        words.append([round(w["start"], 3), tk + " " + TOK[i + 1]]); j = i + 1
    else:
        words.append([round(w["start"], 3), tk]); j = i
    nxt = WJ[j + 1]["start"] if j + 1 < len(WJ) else None
    if nxt is None or nxt - WJ[j]["end"] > 0.35: words.append([round(WJ[j]["end"] + 0.12, 3), None])
    i = j + 1

# ---- places ----
NK = [0, 0.3, -8.7]                    # grandmother, in front of her chair
BOXSPOT = [1.0, 0.3, -6.08]            # where Chen Yu sets the box down (facing the table)
CY2 = [2.6, 0.3, -5.45]; LX2 = [3.25, 0.3, -5.4]   # Chen Yu + Lin Xue after they step aside (hall, right bay)
LH = [-0.2, 0.3, -5.55]                # Lin Hao in the hall
GEN_BOX = [1.0, 0.3, -6.08]; GEN_KNEEL = [1.75, 0.3, -5.7]
t_gate, t_gen, t_open, t_glow, t_segel, t_kneel = T("gerbang"), T("Jenderal"), T("membukanya"), T("Cahaya"), T("Segel"), T("berlutut")
t_jatuh, t_follow = T("jatuh"), T("Follow")
CUP_FALL = math.sqrt(2 * (1.02 + 0.3 - 0.02 - 0.3) / 9.8)

def K(t, at, pose="idle", face="smug", tilt=0, **kw):
    d = dict(t=round(t, 3), at=at, pose=pose, face=face, tilt=tilt); d.update(kw); return d
HIDE = lambda t: dict(t=round(t, 3), at=[0, -50, 0], hide=True, pose="idle", face="smug", tilt=0)

chars = {}
chars["chenyu"] = [
    K(0, [0.0, 0, 2.0], "carry", "worried", -6),
    K(7.0, [-1.5, 0, 3.6], "sweep", "side_eye_flat", -8, facing=55),
    K(10.1, [-1.5, 0, 3.6], "sweep", "worried", -12, facing=40),
    K(12.5, [-1.5, 0, 3.6], "sweep", "worried", -16, faceTo="linhao"),
    K(13.16, [0.9, 0, 6.5], "rest", "worried", -4, faceTo=[0, -8]),
    K(19.8, BOXSPOT, "carry", "worried", -4, **{"from": [1.2, 0, -1.2], "dur": 2.35}),
    K(22.15, BOXSPOT, "carry", "worried", -4, facing=180),
    K(23.05, BOXSPOT, "idle", "worried", -10, facing=-10),
    K(25.1, BOXSPOT, "idle", "worried", -14, faceTo="linhao"),
    K(28.4, BOXSPOT, "idle", "worried", -10, facing=200),
    K(30.4, BOXSPOT, "idle", "worried", -6, faceTo="linxue"),
    K(31.85, BOXSPOT, "idle", "closed_happy", 4, hold=[1.31, 1.12, -5.84], holdSide="R"),
    K(33.05, CY2, "idle", "smug", 0, faceTo=[0, 13.5]),
    K(36.0, CY2, "idle", "smug", 0, faceTo="general"),
    K(51.6, CY2, "proud", "smug", 0, faceTo="general"),
    K(53.6, CY2, "idle", "smug", 4, faceTo="general"),
    K(57.4, CY2, "idle", "closed_happy", 6, faceTo=[3.45, -4.4]),
    K(58.2, CY2, "idle", "grin_teeth", 8, faceTo=[3.45, -4.4], hold=[2.93, 1.12, -5.43], holdSide="R"),
    K(59.6, CY2, "idle", "grin_teeth", 6, faceTo=[3.45, -4.4], hold=[2.93, 1.12, -5.43], holdSide="R", talk=True),
    K(63.15, CY2, "idle", "closed_happy", 6, faceTo=[3.45, -4.4], hold=[2.93, 1.12, -5.43], holdSide="R"),
    K(66.15, [-0.38, 0, 1.0], "idle", "smug", 4),
    K(t_follow - 0.1, [-0.38, 0, 1.0], "wave", "grin_teeth", 6),
    K(71.4, [-0.38, 0, 1.0], "cheer", "closed_happy", 4),
]
chars["linxue"] = [
    HIDE(0),
    K(13.16, [2.7, 0.3, -5.6], "rest", "worried", 0, faceTo=[0, -8.7]),
    K(19.8, [2.7, 0.3, -5.6], "rest", "worried", 0, faceTo="chenyu"),
    K(30.3, [1.62, 0.3, -5.84], "rest", "worried", 0, faceTo="chenyu", **{"from": [2.7, 0.3, -5.6], "dur": 0.98}),
    K(31.3, [1.62, 0.3, -5.84], "rest", "closed_happy", -6, faceTo="chenyu"),
    K(31.85, [1.62, 0.3, -5.84], "rest", "closed_happy", -8, hold=[1.31, 1.12, -5.8], holdSide="L"),
    K(33.05, LX2, "worried", "worried", 0, faceTo=[0, 13.5]),
    K(36.0, LX2, "worried", "worried", 0, faceTo="general"),
    K(t_glow, LX2, "worried", "shocked", 0, faceTo=[1.0, -6.6]),
    K(t_kneel, LX2, "worried", "shocked", 0, faceTo="chenyu"),
    K(57.4, LX2, "rest", "closed_happy", -6, faceTo=[2.4, -4.4]),
    K(58.2, LX2, "rest", "closed_happy", -8, faceTo=[2.4, -4.4], hold=[2.93, 1.12, -5.43], holdSide="L"),
    K(66.15, [0.38, 0, 1.0], "idle", "closed_happy", -6),
    K(t_follow - 0.1, [0.38, 0, 1.0], "wave", "grin_teeth", -4),
    K(71.4, [0.38, 0, 1.0], "cheer", "closed_happy", -4),
]
chars["nenek"] = [
    HIDE(0),
    K(13.16, NK, "proud", "closed_happy", 0),
    K(15.2, NK, "proud", "closed_happy", 4, facing=0),
    K(T("giok") - 0.2, NK, "proud", "grin_teeth", 6, facing=-10),
    K(19.8, NK, "proud", "smug", 0, faceTo=[1.0, -5]),
    K(23.1, NK, "proud", "side_eye_flat", -6, faceTo=[1.0, -5]),
    K(T("bahkan") - 0.2, NK, "hip", "side_eye_flat", -10, facing=-70),
    K(33.05, NK, "proud", "worried", 0, facing=0),
    K(38.3, NK, "wave", "closed_happy", 6, facing=0),
    K(T("Tapi") + 1.6, NK, "proud", "grin_teeth", 4, faceTo="general"),
    K(43.9, NK, "worried", "worried", 0, faceTo="general"),
    K(t_glow, NK, "worried", "shocked", 0, faceTo=[1.0, -6.6]),
    K(t_kneel, NK, "worried", "shocked", 0, faceTo="general"),
    K(T("Nenek", 4) - 0.1, NK, "worried", "shocked", -4, faceTo="chenyu", tremble=True),
    K(60.0, NK, "worried", "worried", -6, faceTo="chenyu", tremble=True),
    K(66.15, NK, "worried", "worried", -6, faceTo="chenyu"),
]
chars["linhao"] = [
    K(0, [-0.95, 0, 1.75], "point", "squint_laugh", 8, laughBob=True, facing=15),
    K(1.8, [-0.95, 0, 1.75], "laugh", "squint_laugh", 10, laughBob=True, facing=20),
    K(7.0, [3.0, 0, 9.0], "hip", "smug", 0),  # (off screen)
    K(10.1, [-2.7, 0, 4.7], "hip", "smug", 0, **{"from": [-2.4, 0, 7.5], "dur": 1.85}),
    K(12.0, [-2.7, 0, 4.7], "point", "smug", 6, facing=100),
    K(12.6, [-2.7, 0, 4.7], "laugh", "squint_laugh", 8, laughBob=True, facing=95),
    K(13.16, [-0.6, 0.3, -7.45], "proud", "smug", 0),
    K(T("emas") - 0.15, [-0.6, 0.3, -7.45], "cheer", "grin_teeth", 6),
    K(T("sutra"), [-0.6, 0.3, -7.45], "proud", "smug", 0),
    K(19.8, LH, "hip", "smug", 0, faceTo="chenyu"),
    K(T("tertawa"), LH, "laugh", "squint_laugh", 8, laughBob=True, facing=25),
    K(T("Kotak", 1, 25), LH, "point", "squint_laugh", 6, facing=20, talk=True),
    K(T("Pantas"), LH, "point", "wink_evil", 8, facing=20, talk=True),
    K(T("menumpang") + 0.5, LH, "laugh", "squint_laugh", 10, laughBob=True, facing=20),
    K(28.4, [-0.6, 0.3, -5.5], "laugh", "squint_laugh", 6, faceTo="chenyu"),
    K(33.05, [-0.6, 0.3, -5.5], "cup", "smug", 0, faceTo=[0, 13.5], cup=True),
    K(36.0, [-0.6, 0.3, -5.5], "cup", "smug", 0, faceTo="general", cup=True),
    K(t_glow, [-0.6, 0.3, -5.5], "cup", "worried", 0, faceTo=[1.0, -6.6], cup=True),
    K(t_kneel, [-0.6, 0.3, -5.5], "cup", "shocked", 0, faceTo="general", cup=True),
    K(t_jatuh - CUP_FALL - 0.02, [-0.6, 0.3, -5.5], "worried", "shocked", -4, faceTo="chenyu"),
]
chars["ipar1"] = [HIDE(0), K(13.16, [-1.4, 0.3, -7.45], "proud", "smug", 0), K(T("giok") - 0.15, [-1.4, 0.3, -7.45], "cheer", "grin_teeth", 6),
    K(T("emas"), [-1.4, 0.3, -7.45], "proud", "smug", 0), K(19.8, [-1.25, 0.3, -6.0], "proud", "smug", 0, faceTo="chenyu"),
    K(T("tertawa"), [-1.25, 0.3, -6.0], "laugh", "squint_laugh", 8, laughBob=True, faceTo="chenyu"),
    K(33.05, [-1.25, 0.3, -6.0], "worried", "worried", 0, faceTo=[0, 13.5]), K(36.0, [-1.25, 0.3, -6.0], "worried", "worried", 0, faceTo="general"),
    K(t_glow, [-1.25, 0.3, -6.0], "worried", "shocked", 0, faceTo=[1.0, -6.6]), K(t_kneel, [-1.25, 0.3, -6.0], "worried", "shocked", 0, faceTo="general")]
chars["ipar2"] = [HIDE(0), K(13.16, [0.6, 0.3, -7.45], "proud", "smug", 0), K(T("sutra") - 0.15, [0.6, 0.3, -7.45], "cheer", "grin_teeth", 6),
    K(19.8, [-1.95, 0.3, -5.5], "hip", "smug", 0, faceTo="chenyu"), K(T("tertawa"), [-1.95, 0.3, -5.5], "laugh", "squint_laugh", 8, laughBob=True, faceTo="chenyu"),
    K(33.05, [-1.95, 0.3, -5.5], "worried", "worried", 0, faceTo=[0, 13.5]), K(36.0, [-1.95, 0.3, -5.5], "worried", "worried", 0, faceTo="general"),
    K(t_glow, [-1.95, 0.3, -5.5], "worried", "shocked", 0, faceTo=[1.0, -6.6]), K(t_kneel, [-1.95, 0.3, -5.5], "worried", "shocked", 0, faceTo="general")]
# the general: marches in through the gate, stops at the box, opens it, raises the seal, kneels to Chen Yu
gA0 = t_gen - 0.1
chars["general"] = [
    HIDE(0),
    K(gA0, GEN_BOX, "rest", "smug", 0, facing=180, **{"from": [0, 0, 15.8], "dur": 9.7}),  # one steady march (~2.3 m/s)
    K(gA0 + 9.75, GEN_BOX, "rest", "smug", 0, facing=180),
    K(t_segel - 0.6, GEN_BOX, "rest", "smug", 4, facing=180),
    K(51.42, GEN_KNEEL, "rest", "smug", 0, faceTo="chenyu", **{"from": GEN_BOX, "dur": 0.64}),
    K(52.08, GEN_KNEEL, "rest", "closed_happy", -4, faceTo="chenyu"),
    K(t_kneel, GEN_KNEEL, "rest", "closed_happy", -10, faceTo="chenyu", kneel=1),
    K(T("Hamba"), GEN_KNEEL, "rest", "smug", -12, faceTo="chenyu", kneel=1),
]
SOLDIER_POS = [[-1.1, 0, 9.5], [1.1, 0, 9.5], [-1.1, 0, 7.5], [1.1, 0, 7.5], [-1.1, 0, 5.5], [1.1, 0, 5.5]]
for i, p in enumerate(SOLDIER_POS):  # two files through the gate; the front pair marches furthest, each pair 0.6 s behind
    k = 2 - i // 2; t0 = gA0 + 0.5 + k * 0.6 + (i % 2) * 0.05; fr = [p[0], 0, 16.6]; d = round(math.dist(fr, p) / 1.9, 2)
    chars[f"s{i}"] = [HIDE(0), K(t0, p, "rest", "smug", 0, **{"from": fr, "dur": d}), K(t0 + d, p, "rest", ["side_eye_flat", "calm", "smug"][i % 3], 0, facing=180),
                      K(t_kneel + 0.15 + i * 0.05, p, "rest", ["closed_happy", "calm", "side_eye_flat"][i % 3], -12, facing=180, kneel=1)]
# guests around the courtyard tables + two relatives in the hall
GP = [[-2.85, 0, -0.2], [2.85, 0, -0.2], [-3.73, 0, 1.32], [3.73, 0, 1.32], [-2.85, 0, 5.2], [2.85, 0, 5.2], [-3.73, 0, 3.68], [3.73, 0, 3.68], [-4.4, 0.3, -7.6], [4.4, 0.3, -7.6]]
PARTY = ["cheer", "laugh", "wave", "rest"]
for i, p in enumerate(GP):
    L = [HIDE(0)] if i not in (0, 1) else [K(0, p, "laugh", "squint_laugh", 6, laughBob=True, faceTo=[0, 2.0])]
    if i in (0, 1): L.append(HIDE(7.0))
    for k, t0 in enumerate([13.16, 14.5, 16.0, 17.6]):
        L.append(K(t0 + (i % 3) * 0.13 * (k > 0), p, PARTY[(i + k) % 4], ["closed_happy", "grin_teeth", "squint_laugh", "calm", "smug"][(i * 2 + k) % 5], ((i * 7) % 11) - 5, faceTo=[0, -6]))
    L.append(K(19.8 + (i % 4) * 0.1, p, ["rest", "hip", "proud"][i % 3], ["smug", "side_eye_flat", "calm", "wink_evil"][i % 4], 0, faceTo=[1.0, -5.9]))
    L.append(K(23.3 + (i % 3) * 0.12, p, ["laugh", "point", "laugh", "hip"][i % 4], ["squint_laugh", "grin_teeth", "wink_evil", "smug", "squint_laugh"][i % 5], 8 if i % 2 else -8, laughBob=i % 4 != 3, faceTo=[1.0, -5.9]))
    L.append(K(30.6, p, ["rest", "hip"][i % 2], ["smug", "side_eye_flat", "calm"][i % 3], 0, faceTo=[1.0, -5.9]))
    L.append(K(t_gate + 0.2 + (i % 4) * 0.15, p, ["worried", "rest"][i % 2], ["shocked", "worried", "side_eye_flat"][i % 3], 0, faceTo=[0, 13.5]))
    L.append(K(36.4 + (i % 3) * 0.1, p, ["worried", "rest", "proud"][i % 3], ["worried", "shocked", "calm", "smug"][i % 4], 0, faceTo="general"))
    L.append(K(t_glow + 0.1 * (i % 3), p, "worried", "shocked", 0, faceTo=[1.0, -6.6]))  # everyone stunned: same on purpose
    L.append(K(t_kneel + 0.2, p, ["worried", "worried", "rest"][i % 3], ["shocked", "worried", "shocked"][i % 3], -6 if i % 2 else 6, faceTo="general"))
    chars[f"g{i}"] = L

cast = [dict(name="chenyu", outfit="chenyu"), dict(name="linxue", outfit="linxue", scale=0.95), dict(name="nenek", outfit="nenek", scale=0.9),
        dict(name="linhao", outfit="linhao"), dict(name="ipar1", guest=2), dict(name="ipar2", guest=5), dict(name="general", outfit="general", scale=1.08)]
cast += [dict(name=f"s{i}", outfit="soldier", traitSeed=40 + i) for i in range(6)] + [dict(name=f"g{i}", guest=i + (1 if i >= 2 else 0) + (1 if i >= 5 else 0), scale=0.94 + (i % 3) * 0.04) for i in range(10)]

# ---- shots ----
def S(id, start, end, path, look, fov=44, light="night", ease="easeInOutCubic", focus=None, trans="none", **kw):
    d = dict(id=id, start=start, end=end, transition_in=trans, lighting=light, fov=fov, path=path, look=look, ease=ease, focus=focus); d.update(kw); return d
b = [0, 3.5, 7.0, 10.1, 13.16, 15.23, 19.8, 23.2, 28.4, 30.58, 33.05, 34.98, 38.44, 40.62, 45.9, 49.0, 51.58, 54.4, 56.2, 57.54, 63.2, 66.15, DURATION]
shots = [
    S("S01", b[0], b[1], [[0.3, 1.45, 4.7], [0.15, 1.42, 3.85]], [[-0.35, 1.15, 2.0], [-0.3, 1.2, 2.0]], 42, focus="chenyu", note="hook: Chen Yu holds the old box, Lin Hao laughs"),
    S("S02", b[1], b[2], [[0, 2.2, 10.4], [0, 6.2, 9.4]], [[0, 1.3, -1.0], [0, 1.0, -6.0]], 50, focus=12, trans="dissolve_0.25", note="crane up: the mansion at night"),
    S("S03", b[2], b[3], [[0.1, 0.9, 6.3], [-0.4, 1.1, 5.5]], [[-1.5, 0.7, 3.6], [-1.5, 0.85, 3.6]], 46, "day", focus="chenyu", note="day: three years sweeping"),
    S("S04", b[3], b[4], [[-1.6, 1.45, 8.7], [-1.9, 1.4, 8.1]], [[-2.1, 1.05, 4.1], [-2.1, 1.1, 4.1]], 50, "day", focus="chenyu", note="Lin Hao sneers"),
    S("S05", b[4], b[5], [[-6.4, 2.4, 8.6], [-3.0, 2.6, 9.2]], [[-1.0, 1.2, 0.0], [0.0, 1.2, -2.5]], 48, focus=10, note="party wide"),
    S("S06", b[5], b[6], [[-0.9, 1.75, -4.3], [0.4, 1.7, -4.45]], [[-1.0, 1.3, -7.1], [0.2, 1.3, -7.2]], 46, focus=2.8, note="relatives show off their gifts"),
    S("S07", b[6], b[7], [[-0.35, 1.6, -4.4], [-0.3, 1.55, -4.3]], [[1.15, 1.1, -1.4], [1.12, 1.15, -3.2], [1.0, 1.25, -5.4]], 50, focus="chenyu", arrive=22.3, note="Chen Yu brings the old wooden box"),
    S("S08", b[7], b[8], [[0.3, 1.55, -2.3], [0.45, 1.5, -2.75]], [[0.45, 1.2, -5.7], [0.45, 1.25, -5.7]], 42, focus="linhao", note="Lin Hao mocks"),
    S("S09", b[8], b[9], [[0.75, 1.78, -5.0], [0.62, 1.72, -5.35]], [[0, 1.3, -8.7], [0, 1.35, -8.7]], 40, focus="nenek", note="grandmother won't touch it"),
    S("S10", b[9], b[10], [[0.95, 1.5, -2.6], [1.05, 1.42, -3.0]], [[1.33, 1.3, -5.85], [1.33, 1.25, -5.85]], 40, focus="linxue", note="only Lin Xue holds his hand"),
    S("S11", b[10], b[11], [[0.4, 0.9, 4.0], [0.3, 1.0, 5.0]], [[0, 2.0, 13.5], [0, 1.9, 13.5]], 46, focus=9, note="the gate opens"),
    S("S12", b[11], b[12], [[0.0, 1.1, 7.2], [0.0, 1.25, 4.6]], [[0, 1.5, 13.0], [0, 1.5, 9.6]], 42, focus="general", note="General Wei marches in with his soldiers"),
    S("S13", b[12], b[13], [[0.65, 1.72, -5.0], [0.55, 1.68, -5.3]], [[0, 1.35, -8.7], [0, 1.4, -8.7]], 42, focus="nenek", note="everyone thinks he came for Grandmother"),
    S("S14", b[13], b[14], [[-0.9, 1.62, -7.65], [-0.75, 1.6, -7.6]], [[0.2, 1.4, 2.5], [1.0, 1.45, -5.95]], 44, focus="general", arrive=44.2, note="he walks past everyone to the box"),
    S("S15", b[14], b[15], [[0.0, 1.65, -7.75], [0.3, 1.55, -7.55]], [[1.0, 1.3, -6.5], [1.0, 1.4, -6.4]], 44, focus=1.6, note="he opens it: golden light"),
    S("S16", b[15], b[16], [[0.4, 1.25, -7.7], [0.6, 1.2, -7.5]], [[1.0, 1.7, -6.2], [1.0, 1.75, -6.2]], 50, focus="general", note="the Dragon Seal, raised"),
    S("S17", b[16], b[17], [[0.1, 1.62, -4.95], [0.3, 1.58, -5.0]], [[2.6, 1.25, -5.5], [2.6, 1.2, -5.5]], 50, focus="general", note="the general kneels: Prince"),
    S("S18", b[17], b[18], [[1.35, 1.6, -3.3], [1.2, 1.5, -3.5]], [[-0.55, 1.2, -5.5], [-0.5, 0.8, -5.4]], 42, focus="linhao", note="the cup falls"),
    S("S19", b[18], b[19], [[0.55, 1.68, -5.25], [0.45, 1.62, -5.55]], [[0, 1.3, -8.7], [0, 1.32, -8.7]], 36, focus="nenek", note="grandmother trembles"),
    S("S20", b[19], b[20], [[3.0, 1.6, -2.7], [2.95, 1.58, -3.1]], [[2.92, 1.55, -5.45], [2.92, 1.55, -5.45]], 40, focus="chenyu", note="he smiles at his wife"),
    S("S21", b[20], b[21], [[2.0, 1.8, -3.0], [0.0, 5.5, 6.0]], [[2.4, 1.3, -5.4], [0.5, 1.0, -4.0]], 46, focus=8, trans="dissolve_0.25", note="pull back: only one passed the test"),
    S("S22", b[21], b[22], [[0, 1.45, 3.7], [0, 1.5, 3.25]], [[0, 1.25, 1.0], [0, 1.25, 1.0]], 44, focus="chenyu", ease="easeOutCubic", note="outro: follow"),
]
for i in range(1, len(shots)):
    if shots[i]["transition_in"].startswith("dissolve"):
        shots[i]["start"] = round(shots[i]["start"] - 0.125, 3); shots[i - 1]["end"] = round(shots[i - 1]["end"] + 0.125, 3)

F = lambda t, n, db=0: dict(t=round(t, 3), sfx=n, db=db)
SFX = [F(0.0, "whoosh_deep", -2), F(3.45, "whoosh_soft", -6), F(6.9, "whoosh_soft", -4), F(7.6, "sand", -12), F(9.0, "sand", -12), F(12.55, "slash", -10), F(13.05, "chime", -4),
       F(T("giok"), "sparkle", -8), F(T("emas"), "sparkle", -8), F(T("sutra"), "sparkle", -8), F(22.85, "knock_hollow", -2), F(T("Kotak", 1, 25), "pop", -8),
       F(t_gate - 0.1, "wheel_creak", -2), F(t_gate + 1.3, "impact", -6)] + [F(t_gen - 0.1 + k * 0.42, "stampthud", -14) for k in range(7)] + [
       F(41.0, "whoosh_soft", -8), F(t_open - 0.05, "lock", -3), F(t_glow - 0.6, "riser", -4), F(t_glow, "sparkle", 0), F(t_glow + 0.05, "success", -6), F(t_segel, "ding", -3),
       F(t_kneel + 0.45, "stampthud", -1), F(t_kneel + 0.6, "stampthud", -8), F(t_jatuh - 0.05, "glass", 0), F(T("gemetar"), "heart", -4), F(T("Aku"), "chime", -12),
       F(63.1, "whoosh_soft", -6), F(t_follow, "pop", -2), F(71.6, "success", -6)]
story = dict(fps=60, width=1080, height=1920, duration=DURATION, charMode="3d",
    keywords=["hadiah", "ditertawakan", "mengguncang", "negeri", "dihina", "giok", "emas", "sutra", "kotak", "kayu", "menumpang", "gerbang", "jenderal", "segel", "naga", "kaisar", "berlutut", "pangeran", "gelar", "lulus", "follow"],
    words=words, cast=cast, chars=chars, shots=shots,
    box=[dict(t=0, mode="carry", by="chenyu"), dict(t=7.0, mode="hide"), dict(t=19.8, mode="carry", by="chenyu"), dict(t=22.3, mode="table", **{"from": "chenyu"})],
    boxRest=[1.0, 1.08, -6.56], seal=dict(open=round(t_open, 3), glow=round(t_glow, 3), lift=round(t_segel - 0.75, 3), present=round(t_kneel - 0.3, 3)),
    cup=dict(drop=round(t_jatuh - CUP_FALL - 0.02, 3), fall=round(CUP_FALL, 3)), gateOpen=round(t_gate - 0.1, 3),
    shakes=[[t_kneel + 0.45, 0.018, 0.3], [t_jatuh, 0.012, 0.25]],
    blinks=[round(x * 3.1 + 1.3, 2) for x in range(24)],
    sealLightI=2.2, sfx=SFX, crowd=[[13.3, 19.4], [23.4, 28.3]], music=dict(bpm=76, root=57, mood="tense"))
json.dump(story, open(os.path.join(HERE, "shots_eps1.json"), "w"), indent=1)
print("shots", len(shots), "words", len(words), "dur", DURATION, "cupDrop", story["cup"], "seal", story["seal"])
