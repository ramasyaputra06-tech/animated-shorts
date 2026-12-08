"""Builds story/shots.json for "Segel Naga" Eps 2 ("Panah Hitam"), Chinese-drama style, Indonesian VO (the user's ElevenLabs voice).
Word times come from <workdir>/vo/words.json (forced alignment of vo/script.txt). Run: python3 story/build.py
Eps 1 is story/build_eps1.py -> shots_eps1.json (open with ?ep=1)."""
import json, re, os, math
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.path.dirname(os.path.dirname(HERE))
WJ = json.load(open(os.path.join(WORK, "vo", "words.json")))
TOK = open(os.path.join(WORK, "vo", "script.txt")).read().split()
assert len(TOK) == len(WJ), (len(TOK), len(WJ))
DURATION = 92.0
END_CARD = 89.0

NORM = lambda x: re.sub(r"[^\w-]", "", x).lower()
def T(word, n=1, after=0):  # start time of the n-th occurrence of word (case-insensitive, punctuation ignored) at/after `after`
    k = 0
    for w in WJ:
        if NORM(w["word"]) == NORM(word) and w["start"] >= after - 1e-6:
            k += 1
            if k == n: return w["start"]
    raise KeyError(word)

# ---- captions (gaya B: phrases, revealed word by word; pauses clear the phrase) ----
words = []
for i, (w, tk) in enumerate(zip(WJ, TOK)):
    words.append([round(w["start"], 3), tk])
    nxt = WJ[i + 1]["start"] if i + 1 < len(WJ) else None
    if nxt is None or nxt - w["end"] > 0.35: words.append([round(w["end"] + 0.15, 3), None])

def lw(pos, yaw_deg, l):  # local -> world (same as main.js lw); local +x = the character's RIGHT hand side in this rig
    y = math.radians(yaw_deg); return [round(pos[0] + l[0] * math.cos(y) + l[2] * math.sin(y), 3), round(pos[1] + l[1], 3), round(pos[2] - l[0] * math.sin(y) + l[2] * math.cos(y), 3)]
def yaw_to(a, b): return math.degrees(math.atan2(b[0] - a[0], (b[2] if len(b) == 3 else b[1]) - a[2]))
def gate_roof_y(x, z):  # = gateRoofY in main.js = hipRoof(0, 13.5, 3.9, 3.6, 1.7, 1.5, 2.2, lift 0.6) in world/mansion.js
    hx, hz, ridge, h, lift, y0 = 3.6, 1.7, 2.2, 1.5, 0.6, 3.9; u, v = x / hx, (z - 13.5) / hz
    a = max(0, (abs(x) - ridge) / (hx - ridge)); m = min(1, max(a, abs(v)))
    return y0 + h * (1 - m) ** 1.55 + lift * abs(u) ** 7 * abs(v) ** 5 * 3 + lift * 0.25 * m ** 6

# ---- key times (from the real voice) ----
tTapi, tKecuali, tAwas, tSebuah, tLewat, tMenancap = T("Tapi"), T("Kecuali"), T('"Awas!"'), T("Sebuah"), T("lewat"), T("menancap")
tLengan, tGenggam, tLuka, tBulan, tTiga2 = T("Lengan"), T("Chen", 1, 17.0), T("Lukanya", 1, 20.0), T("bulan"), T("Tiga", 1, 24.0)
tAula, tPrajurit, tLinHao, tBibi, tMenuntun, tDuduk, tTuang = T("Aula"), T("Prajurit"), T("Lin", 1, 32.5), T("Bibi"), T("menuntun"), T("duduk"), T("menuangkan")
tJend, tAdaSurat, tTigaLalu, tDiBawahnya = T("Jenderal", 1, 40), T("Ada", 1, 42), T('"Tiga', 1, 43), T("Di", 1, 46)
tTerdiam, tSungai, tKepung, tTapi2, tAngin, tPemanah = T("Chen", 1, 49), T("sungai…"), T('"Kepung'), T("Tapi", 1, 57), T("angin."), T("Pemanahnya")
tLX3, tPemanah2, tDiBawahAtap, tBerkilau, tMemungut, tTusuk, tMilik, tDan, tNenekLihat, tBergetar = T("Lin", 1, 61), T("Pemanah", 1, 64), T("Di", 1, 68), T("berkilau"), T("Lin", 1, 70.5), T("Tusuk"), T("milik"), T("Dan", 1, 74.0), T("Nenek", 1, 77.9), T("bergetar.")
tSiapa, tRahasia, tSubscribe = T("Siapa", 1, 80.0), T("Rahasianya"), T("Subscribe")

# ---- places (hall floor y 0.3; courtyard y 0) ----
CY0, CY1, CY2, CY3 = [1.05, 0.3, -5.9], [0.3, 0.3, -5.85], [0.5, 0.3, -5.3], [0.3, 0.3, -5.2]       # Chen Yu: by the gift table / pushed aside / holding her wrist
LX0, LX1, LX2, LX3 = [1.62, 0.3, -5.75], [1.42, 0.3, -5.75], [1.38, 0.3, -5.35], [-0.4, 0.3, -5.05]  # Lin Xue
G0 = [3.4, 0.3, -5.0]; GPULL = [1.6, 0.3, -6.0]                             # General Wei: beside them / at the arrow
NK = [0, 0.3, -8.7]; NK_UP = [0, 0.3, -8.82]; SEAT = [0, 0.8, -9.4]          # Nenek: standing / at her chair / seated (seat top 0.8)
BR = [0.6, 0.3, -8.75]                                                        # Bibi Rong pours from Nenek's right
LH0, LH_HIDE = [-1.25, 0.3, -5.35], [-0.35, 0.3, -7.45]                        # Lin Hao: hall / hiding behind the gift table
HIT = [1.0, 1.2, -6.42]                                                       # the arrow strikes the box's front face
ARCH = [-1.2, round(gate_roof_y(-1.2, 13.5), 3), 13.5]                        # the archer on the gate roof ridge
ARCH_YAW = round(yaw_to(ARCH, HIT), 2)
PIN_REST = [0.55, 0.0, 12.2]; LX_PIN = [0.55, 0.0, 11.72]; PIN_LOW = [0.6, 0.52, 12.08]  # lowest point her hand reaches kneeling (the floor is out of frame there)                     # Nenek's hairpin on the stones under the gate roof; Lin Xue kneels for it
LX_HALL = [0.55, 0.3, -7.95]                                                   # Lin Xue confronts the seated Nenek (end)
OUT_CY, OUT_LX = [-0.38, 0, 1.0], [0.38, 0, 1.0]                              # outro in the courtyard (Eps 1 spot)
# Eps 1 recap places
R_CY, R_LH = [0.0, 0, 2.0], [-0.95, 0, 1.75]
R_GK, R_CY2, R_LX2 = [1.75, 0.3, -5.7], [2.6, 0.3, -5.45], [3.25, 0.3, -5.4]

def K(t, at, pose="idle", face="smug", tilt=0, **kw):
    d = dict(t=round(t, 3), at=at, pose=pose, face=face, tilt=tilt); d.update(kw); return d
HIDE = lambda t: dict(t=round(t, 3), at=[0, -50, 0], hide=True, pose="idle", face="smug", tilt=0)
W = lambda frm, dur: {"from": frm, "dur": dur}

# shot boundaries (cuts on the voice)
b = dict(S01=0, S02=2.0, S03=tTapi, S04=6.6, S05=tAwas - 0.02, S06=tSebuah, S07=tLewat, S08=13.3, S09=tLengan, S10=tGenggam, S11=tLuka, S12=tTiga2,
         S13=tAula, S14=tPrajurit, S15=tLinHao, S16=tBibi, S18=tDuduk, S19=tJend, S20=tAdaSurat, S21=tTigaLalu, S23=tTerdiam, S24=tKepung, S25=tTapi2,
         S26=tLX3, S27=tPemanah2, S27b=66.25, S28=tDiBawahAtap, S29=tMemungut, S30=tTusuk, S31=tDan, S32=tNenekLihat, S33=tSiapa, S34=tRahasia)

# ---- the arrow (flight in slow motion past Chen Yu's shoulder; release on "melesat") ----
T_REL = round(T("melesat…") - 0.05, 3)
arrow = dict(hit=HIT, embed=0.045, arc=0.12, tRel=T_REL, tHit=round(tMenancap, 3), draw=round(T_REL - 0.85, 3), nock=[0.04, 1.12, 0.34], drawLen=0.34,
             warp=[[T_REL, 0.0], [b["S07"], 0.62], [12.05, 0.935], [13.2, 0.984], [round(tMenancap, 3), 1.0]],
             scrap=round(tMenancap, 3), pull=dict(t0=round(tJend + 0.75, 3), t1=round(tJend + 1.55, 3), grip=0.3, hold=[0.2, 1.3, 0.36]),
             lay=dict(t=round(b["S21"], 3), tip=[1.6, 1.1, -6.86], dir=[-1, 0, 0]))
letter = dict(t0=round(b["S21"], 3), t1=round(b["S23"], 3), local=[0.0, 1.3, 0.46], tilt=0.12, out=True)
tea = dict(carry=[0.24, 0.92, 0.22], cupFrom=round(tDuduk, 3), cupLocal=[0, 0.6, 0.38], cupYaw=0, pour=[round(tTuang, 3), round(tTuang + 1.05, 3)],
           tremble=[[round(tNenekLihat + 1.2, 3), round(tRahasia - 0.2, 3)]])
pin = dict(rest=PIN_REST, restYaw=0.7, pick=round(b["S29"] + 0.55, 3), glints=[[b["S28"] + 0.9, b["S28"] + 1.6], [b["S28"] + 2.0, b["S28"] + 2.6]], heldPitch=0.0, heldYaw=0.0)

chars = {}
# ---- Chen Yu ----
chars["chenyu"] = [
    K(0, R_CY, "carry", "worried", -6),                                                   # recap 1 (Eps 1 opening)
    K(b["S02"], R_CY2, "idle", "smug", 0, faceTo="general"),                              # recap 2: the general kneels to him
    K(b["S03"], CY0, "idle", "closed_happy", 2, faceTo=[1.6, -4.0]),
    K(tAwas + 0.2, CY0, "idle", "shocked", 0, faceTo="linxue"),
    K(tAwas + 0.68, CY1, "worried", "shocked", -8, faceTo=[1.6, -4.0], **W(CY0, 0.55)),  # pushed aside
    K(tAwas + 1.3, CY1, "worried", "shocked", -6, faceTo=[1.0, -6.42]),
    K(tMenancap + 0.3, CY1, "worried", "shocked", 0, faceTo="linxue"),
    K(b["S10"], CY2, "worried", "worried", -4, faceTo="linxue", holdL=None),
    K(b["S10"] + 0.25, CY2, "worried", "worried", -6, faceTo="linxue", holdL=[0.95, 1.105, -5.2]),
    K(b["S12"], CY2, "worried", "shocked", -2, faceTo=[1.4, -4.6], holdL=[0.95, 1.105, -5.2]),
    K(b["S13"], CY2, "worried", "worried", 0, faceTo=[0.9, 0]),
    K(b["S15"], CY2, "worried", "worried", 0, faceTo=[0.9, 0]),
    K(b["S19"], CY3, "worried", "worried", 0, faceTo="general"),
    K(b["S23"], CY3, "idle", "side_eye_flat", -4, faceTo=[1.0, 0]),
    K(b["S24"], CY3, "worried", "worried", 0, faceTo=[0, 13.5]),
    K(b["S26"], [-1.3, 0.3, -6.0], "worried", "worried", 0, faceTo=[0, -9.4]),
    K(b["S34"], OUT_CY, "idle", "smug", 4),
    K(tSubscribe - 0.1, OUT_CY, "wave", "grin_teeth", 6),
    K(END_CARD + 0.4, OUT_CY, "cheer", "closed_happy", 4),
]
# ---- Lin Xue ----
pushL = lw(CY0, yaw_to(CY0, [1.6, 0, -4.0]), [0.2, 1.24, 0.02])
SHIELD_R = [0.99, 1.33, -5.72]
LX_W = lw(LX2, -90, [0.0, 0, 0]);  # (frame helper)
chars["linxue"] = [
    HIDE(0),
    K(b["S02"], R_LX2, "worried", "shocked", 0, faceTo="general"),
    K(b["S03"], LX0, "rest", "closed_happy", -4, faceTo="chenyu"),
    K(b["S04"], LX0, "worried", "shocked", 0, faceTo=[-1.2, 13.5]),
    K(tAwas, LX0, "worried", "shocked", 0, faceTo=[-1.2, 13.5], talk=True),
    K(tAwas + 0.5, LX1, "worried", "shocked", 0, faceTo="chenyu", holdL=pushL, **W(LX0, 0.4)),
    K(tAwas + 1.05, LX1, "worried", "shocked", 0, faceTo=[0.3, -5.6]),
    K(tAwas + 1.55, LX1, "worried", "shocked", 0, faceTo=[0.3, -5.6], holdR=SHIELD_R),
    K(tMenancap + 0.15, LX1, "worried", "shocked", 0, faceTo=[0.3, -5.6], holdR=[1.15, 1.25, -5.5]),
    K(b["S09"], LX2, "worried", "worried", -6, cut=True, facing=20, holdR=lw(LX2, 20, [0.06, 1.16, 0.3]), holdL=lw(LX2, 20, [0.05, 1.18, 0.21])),
    K(b["S10"], LX2, "worried", "worried", -4, cut=True, faceTo="chenyu", holdR=[0.95, 1.15, -5.2]),
    K(b["S12"], LX2, "worried", "worried", -8, faceTo="chenyu", holdR=[0.95, 1.08, -5.2]),
    K(b["S13"], LX2, "worried", "worried", 0, faceTo=[0.9, 0]),
    K(b["S19"], LX3, "worried", "worried", 0, faceTo="general"),
    K(b["S24"], LX3, "worried", "worried", 0, faceTo=[0, 13.5]),
    K(b["S26"], [0.6, 0, -1.0], "idle", "side_eye_flat", 0, facing=-70),
    K(b["S26"] + 1.0, [0.6, 0, -1.0], "idle", "side_eye_flat", 0, facing=70),
    K(b["S27"], [0.6, 0, -1.0], "idle", "side_eye_flat", -4, faceTo=[0, -9.4]),
    K(b["S29"], LX_PIN, "idle", "worried", 0, cut=True, facing=0, kneel=1, bendMax=1.25, holdR=lw(LX_PIN, 0, [0.06, 0.78, 0.34])),
    K(b["S29"] + 0.05, LX_PIN, "idle", "worried", 0, facing=0, kneel=1, bendMax=1.25, holdR=PIN_LOW),
    K(b["S29"] + 0.6, LX_PIN, "idle", "shocked", 0, facing=0, kneel=1, bendMax=1.25, holdR=lw(LX_PIN, 0, [0.08, 0.88, 0.36])),
    K(b["S31"], LX_PIN, "idle", "shocked", 0, facing=0, kneel=1, bendMax=1.25, holdR=lw(LX_PIN, 0, [0.08, 0.88, 0.36])),
    K(b["S32"], LX_HALL, "idle", "side_eye_flat", 0, cut=True, faceTo=[0, -9.4], holdR=lw(LX_HALL, yaw_to(LX_HALL, SEAT), [0.1, 1.22, 0.32])),
    K(b["S34"], OUT_LX, "idle", "closed_happy", -6),
    K(tSubscribe - 0.1, OUT_LX, "wave", "grin_teeth", -4),
    K(END_CARD + 0.4, OUT_LX, "cheer", "closed_happy", -4),
]
# ---- Nenek ----
hand_meet = [0.3, 1.0, -8.98]
chars["nenek"] = [
    HIDE(0),
    K(b["S03"], NK, "proud", "closed_happy", 0, faceTo=[1.0, -5.9]),
    K(tAwas + 0.2, NK, "worried", "shocked", 0, faceTo=[1.0, -5.9]),
    K(b["S13"], NK, "worried", "shocked", -4, faceTo=[0, 0], tremble=True),
    K(b["S16"], NK_UP, "worried", "worried", -4, facing=90),
    K(37.1, NK_UP, "worried", "worried", -4, facing=90, holdR=[hand_meet[0] - 0.04, hand_meet[1] - 0.04, hand_meet[2]]),
    K(37.55, SEAT, "rest", "calm", 0, facing=0, sit=1, sitH=0.5, sitDur=0.7, **W(NK_UP, 0.7)),
    K(tDuduk, SEAT, "rest", "closed_happy", 2, facing=0, sit=1, sitH=0.5),
    K(b["S19"], SEAT, "rest", "worried", 0, facing=0, sit=1, sitH=0.5),
    K(b["S32"], SEAT, "rest", "calm", 0, facing=0, sit=1, sitH=0.5),
    K(tNenekLihat + 0.9, SEAT, "rest", "shocked", -4, facing=0, sit=1, sitH=0.5),
    K(b["S33"], SEAT, "rest", "side_eye_flat", -6, facing=0, sit=1, sitH=0.5),
    K(b["S34"], SEAT, "rest", "side_eye_flat", -6, facing=0, sit=1, sitH=0.5),
]
# ---- Bibi Rong (new): from the kitchen side with the teapot ----
chars["bibirong"] = [
    HIDE(0),
    K(b["S16"], BR, "rest", "calm", 0, facing=-80, **W([2.75, 0.3, -8.35], 1.75)),
    K(b["S16"] + 1.8, BR, "rest", "worried", 0, faceTo="nenek"),
    K(37.1, BR, "rest", "calm", 0, faceTo="nenek", holdL=hand_meet),
    K(37.45, BR, "rest", "calm", 0, faceTo="nenek"),
    K(tDuduk + 0.5, BR, "rest", "closed_happy", 2, faceTo=[0, -9.06]),
    K(tTuang + 1.3, BR, "rest", "calm", 0, faceTo="nenek"),
    K(b["S27b"], BR, "rest", "calm", 0, faceTo="nenek"),
    K(b["S32"], BR, "rest", "worried", 0, faceTo="linxue"),
]
# ---- Lin Hao ----
chars["linhao"] = [
    K(0, R_LH, "laugh", "squint_laugh", 10, laughBob=True, facing=20),
    K(b["S02"], [-0.6, 0.3, -5.5], "worried", "shocked", -4, faceTo="general"),
    K(b["S03"], LH0, "hip", "side_eye_flat", 0, faceTo="chenyu"),
    K(tMenancap + 0.1, LH0, "worried", "shocked", 0, faceTo=[1.0, -6.42]),
    K(b["S15"], LH_HIDE, "worried", "shocked", 0, facing=5, kneel=1, tremble=True),
    K(b["S19"], LH_HIDE, "worried", "worried", 0, facing=5, kneel=1),
    HIDE(b["S32"]),
]
# ---- General Wei ----
chars["general"] = [
    HIDE(0),
    K(b["S02"], R_GK, "rest", "closed_happy", -10, faceTo="chenyu", kneel=1),
    K(b["S03"], G0, "rest", "smug", 0, faceTo=[1.0, -5.9]),
    K(tMenancap + 0.1, G0, "rest", "shocked", 0, faceTo=[1.0, -6.42]),
    K(b["S13"], G0, "rest", "shocked", 4, faceTo=[0, 6]),
    K(b["S19"], GPULL, "rest", "side_eye_flat", 0, faceTo=[1.0, -6.42]),
    K(b["S20"], GPULL, "rest", "side_eye_flat", 0, faceTo=[0.9, -4.0]),
    K(b["S21"], GPULL, "rest", "side_eye_flat", -4, faceTo=CY3),
    K(b["S23"], G0, "rest", "worried", 0, faceTo="chenyu"),
    K(b["S24"], G0, "point", "shocked", 6, faceTo=[0, 13.5], talk=True),
    K(b["S24"] + 1.3, G0, "point", "smug", 4, faceTo=[0, 13.5]),
    K(b["S25"], HIDE(b["S25"])["at"], hide=True),
]
chars["general"][-1] = HIDE(b["S25"])
# ---- the masked archer on the gate roof ----
chars["archer"] = [HIDE(0), K(b["S03"], ARCH, "rest", "side_eye_flat", 0, facing=ARCH_YAW, roof=True, roofDy=0.035, bendMax=1.0, mask=True), HIDE(b["S07"])]
# ---- soldiers: ring around the prince, then the roof hunt ----
RING = [[0.15, 0.3, -4.5], [0.95, 0.3, -4.45], [2.3, 0.3, -5.5], [2.2, 0.3, -6.2], [-0.3, 0.3, -5.65], [-0.45, 0.3, -4.75]]
RING2 = [[-1.0, 0.3, -4.5], [-0.35, 0.3, -4.45], [2.95, 0.3, -4.7], [3.25, 0.3, -6.1], [-0.9, 0.3, -5.6], [-2.7, 0.3, -5.4]]  # after the cut at S19 (clear of the general at the arrow)
RUN_TO = [[-0.9, 0, 2.2], [0.1, 0, 2.6], [1.2, 0, 1.6], [2.3, 0, 1.2], [-1.8, 0, 1.2], [-2.6, 0, 2.6]]
ROOF_POS = [[-1.6, 0, 10.6], [1.7, 0, 10.4], [-0.6, 0, 9.9], [2.7, 0, 9.6], [-2.8, 0, 9.8], [0.9, 0, 9.2]]
for i, p in enumerate(RING):
    frm = ([3.0, 0.3, -7.2] if i == 2 else [2.2, 0.3, -8.0]) if p[0] > 1.5 else [p[0], 0, p[2] + 2.6]; d = round(max(1.25, math.dist(frm, p) / 1.6), 2)  # right-hand pair come from inside the hall (no 30 cm platform climb)
    out = [p[0] * 2.5, 0, p[2] + 9.0]
    run_d = round(max(1.0, math.dist(p, RUN_TO[i]) / 2.25), 2)
    chars[f"s{i}"] = [HIDE(0), K(b["S14"] + 0.05 * i, p, "rest", "smug", 0, **W(frm, d)),
                      K(b["S14"] + 0.05 * i + d, p, "rest", ["side_eye_flat", "calm", "smug"][i % 3], 0, facing=round(yaw_to(CY2, p), 1)),
                      K(b["S19"], RING2[i], "rest", ["side_eye_flat", "calm", "smug"][i % 3], 0, facing=180),
                      *([K(b["S24"] + 0.5 + 0.08 * i, RUN_TO[i], "rest", "smug", 0, **W(RING2[i], round(max(1.0, math.dist(RING2[i], RUN_TO[i]) / 1.6), 2)))] if i not in (2, 3, 5) else [K(b["S24"], RING2[i], "rest", "side_eye_flat", 0, faceTo=[0, 13.5])]),
                      K(b["S25"], ROOF_POS[i], ["point", "rest", "point"][i % 3], ["shocked", "side_eye_flat", "worried"][i % 3], 0, faceTo=[ROOF_POS[i][0] * 0.6, 13.5]),
                      K(b["S25"] + 1.6 + 0.1 * i, ROOF_POS[i], "rest", ["worried", "side_eye_flat", "shocked"][i % 3], 0, faceTo=[0, 13.5]),
                      HIDE(b["S26"])]
# ---- guests: party, then panic ----
GP = [[-2.85, 0, -0.2], [2.85, 0, -0.2], [-3.73, 0, 1.32], [3.73, 0, 1.32], [-2.85, 0, 5.2], [2.85, 0, 5.2], [-3.73, 0, 3.68], [3.73, 0, 3.68]]
FLEE = [[-3.2, 0, -2.4], [2.4, 0, -2.9], [-6.4, 0, 2.4], [6.4, 0, 2.6], [-3.0, 0, 8.6], [3.1, 0, 8.8], [-2.6, 0, 1.9], [2.6, 0, 1.9]]
PARTY = ["cheer", "laugh", "wave", "rest"]
for i, p in enumerate(GP):
    L = [K(0, p, "laugh", "squint_laugh", 6, laughBob=True, faceTo=[0, 2.0])] if i in (0, 1) else [HIDE(0)]
    if i in (0, 1): L.append(HIDE(b["S02"]))
    L.append(K(b["S03"] + (i % 3) * 0.1, p, PARTY[i % 4], ["closed_happy", "grin_teeth", "squint_laugh", "calm"][i % 4], ((i * 7) % 11) - 5, laughBob=i % 2 == 1, faceTo=[0, -6]))
    L.append(K(tMenancap + 0.2 + 0.05 * i, p, "worried", "shocked", 0, faceTo=[0, -6]))
    d = round(max(1.3, math.dist(p, FLEE[i]) / 1.55), 2)
    L.append(K(b["S13"] + 0.1 * (i % 4), FLEE[i], "worried", "shocked", 0, **W(p, d)))
    L.append(K(b["S13"] + 0.1 * (i % 4) + d, FLEE[i], "worried", ["shocked", "worried"][i % 2], (i % 3 - 1) * 5, faceTo=[0, -5.5], tremble=i % 3 == 0))
    L.append(K(b["S26"], FLEE[i], ["worried", "rest", "hip"][i % 3], ["worried", "side_eye_flat", "shocked", "calm"][i % 4], 0, faceTo=[0.6, -1.0]))
    chars[f"g{i}"] = L

cast = [dict(name="chenyu", outfit="chenyu"), dict(name="linxue", outfit="linxue", scale=0.95), dict(name="nenek", outfit="nenek", scale=0.9),
        dict(name="linhao", outfit="linhao"), dict(name="general", outfit="general", scale=1.08), dict(name="bibirong", outfit="bibirong", scale=0.93),
        dict(name="archer", outfit="archer", scale=0.98)]
cast += [dict(name=f"s{i}", outfit="soldier", traitSeed=40 + i) for i in range(6)] + [dict(name=f"g{i}", guest=i + (1 if i >= 2 else 0) + (1 if i >= 5 else 0), scale=0.94 + (i % 3) * 0.04) for i in range(8)]

# ---- shots ----
def S(id, start, end, path, look, fov=44, light="night", ease="easeInOutCubic", focus=None, trans="none", **kw):
    d = dict(id=id, start=round(start, 3), end=round(end, 3), transition_in=trans, lighting=light, fov=fov, path=path, look=look, ease=ease, focus=focus); d.update(kw); return d
ids = list(b.keys()); nxt = {ids[i]: (b[ids[i + 1]] if i + 1 < len(ids) else DURATION) for i in range(len(ids))}
B = lambda k: (b[k], nxt[k])
LXH = lambda p, y=1.45: [p[0], y, p[2]]
shots = [
    S("S01", *B("S01"), [[0.3, 1.45, 4.7], [0.2, 1.43, 4.1]], [[-0.35, 1.15, 2.0], [-0.32, 1.18, 2.0]], 42, focus="chenyu", note="recap: the son-in-law they laughed at"),
    S("S02", *B("S02"), [[0.1, 1.62, -4.95], [0.3, 1.58, -5.0]], [[2.6, 1.25, -5.5], [2.6, 1.2, -5.5]], 50, focus="general", note="recap: the general kneels - a prince"),
    S("S03", *B("S03"), [[0.35, 1.65, -4.15], [0.2, 1.75, -2.6]], [[0.0, 2.2, 8.0], [-1.15, 5.9, 13.5]], 46, focus=17, note="no one sees the shadow on the gate roof"),
    S("S04", *B("S04"), [[1.0, 1.5, -4.05], [1.02, 1.5, -4.15]], [[1.62, 1.52, -5.75], [1.62, 1.54, -5.75]], 44, focus="linxue", note="except Lin Xue"),
    S("S05", *B("S05"), [[0.9, 1.55, -3.2], [0.8, 1.5, -3.45]], [[1.25, 1.2, -5.85], [0.95, 1.2, -5.85]], 46, focus="linxue", note="Awas! she pushes him"),
    S("S06", *B("S06"), [[0.35, 4.55, 9.9], [0.0, 4.75, 10.4]], [[-1.15, 6.15, 13.5], [-1.15, 6.2, 13.5]], 42, focus="archer", note="the masked archer draws and looses"),
    S("S07", *B("S07"), [[-1.1, 1.6, -3.9], [-1.0, 1.55, -4.2]], [[0.6, 1.38, -5.65], [0.65, 1.36, -5.8]], 40, focus=2.2, note="slow motion: the arrow passes a hand-span from his shoulder"),
    S("S08", *B("S08"), [[1.88, 1.5, -6.12], [1.8, 1.46, -6.16]], [[1.0, 1.18, -6.42], [1.0, 1.2, -6.42]], 40, focus=0.95, note="it strikes the wooden box"),
    S("S09", *B("S09"), [[0.75, 1.75, -3.6], [0.8, 1.7, -3.8]], [[1.38, 1.42, -5.35], [1.38, 1.44, -5.35]], 42, focus="linxue", note="her sleeve is torn"),
    S("S10", *B("S10"), [[0.95, 1.6, -3.2], [0.95, 1.55, -3.5]], [[0.93, 1.5, -5.25], [0.93, 1.5, -5.25]], 44, focus="chenyu", note="he takes her wrist"),
    S("S11", *B("S11"), [[0.83, 1.52, -4.86], [0.87, 1.46, -4.95]], [[1.03, 1.2, -5.19], [1.03, 1.2, -5.19]], 34, focus=0.3, note="the scratch... and a crescent birthmark"),
    S("S12", *B("S12"), [[1.25, 1.62, -3.6], [1.2, 1.6, -3.75]], [[0.42, 1.55, -5.3], [0.42, 1.57, -5.3]], 42, focus="chenyu", note="three years married, first time he sees it"),
    S("S13", *B("S13"), [[1.6, 2.7, -3.5], [1.5, 2.5, -2.9]], [[0.0, 0.9, 3.5], [0.0, 0.9, 3.5]], 54, focus=7, note="chaos: guests scatter"),
    S("S14", *B("S14"), [[1.2, 2.5, -1.8], [1.0, 2.3, -2.4]], [[0.85, 1.0, -5.1], [0.85, 1.0, -5.1]], 46, focus=3.4, note="soldiers ring the prince"),
    S("S15", *B("S15"), [[-1.05, 1.55, -5.85], [-0.95, 1.48, -6.05]], [[-0.35, 1.3, -7.45], [-0.35, 1.3, -7.45]], 46, focus="linhao", note="Lin Hao hides behind the gift table"),
    S("S16", *B("S16"), [[1.45, 1.85, -6.0], [1.3, 1.8, -6.2]], [[0.5, 1.35, -8.7], [0.3, 1.4, -8.95]], 46, focus="bibirong", note="Bibi Rong, the kind cook, guides Nenek to sit"),
    S("S18", *B("S18"), [[0.0, 1.95, -6.95], [0.05, 1.9, -7.05]], [[0.2, 1.55, -9.1], [0.2, 1.55, -9.1]], 40, focus="nenek", note="warm tea"),
    S("S19", *B("S19"), [[0.85, 1.72, -4.45], [0.9, 1.68, -4.6]], [[1.4, 1.64, -6.15], [1.45, 1.6, -6.1]], 46, focus="general", note="the general pulls out the arrow"),
    S("S20", *B("S20"), [[2.15, 1.78, -5.1], [2.1, 1.74, -5.18]], [[1.67, 1.55, -5.6], [1.67, 1.52, -5.6]], 38, focus=0.7, note="a letter tied to the shaft"),
    S("S21", *B("S21"), [[0.7, 1.64, -4.75], [0.73, 1.6, -4.82], [0.75, 1.55, -4.88]], [[1.21, 1.66, -5.75], [1.21, 1.6, -5.75], [1.21, 1.5, -5.75]], 34, focus=0.95, note="'Three years ago you escaped. Not this time.' + black-arrow sign"),
    S("S23", *B("S23"), [[0.6, 1.58, -3.4], [0.45, 1.58, -3.95]], [[0.3, 1.62, -5.2], [0.3, 1.62, -5.2]], 40, focus="chenyu", note="memory: pushed into the river"),
    S("S24", *B("S24"), [[3.9, 1.55, -3.4], [3.8, 1.6, -3.1]], [[3.35, 1.6, -5.0], [1.5, 1.4, 1.0]], 46, focus="general", note="'Surround the roof!'"),
    S("S25", *B("S25"), [[0.3, 1.1, 7.4], [0.0, 1.4, 8.4]], [[-0.6, 4.6, 13.5], [-1.0, 5.4, 13.5]], 50, focus=6, note="only wind on the roof"),
    S("S26", *B("S26"), [[0.95, 1.55, 0.3], [0.85, 1.55, 0.1]], [[-3.0, 1.2, 0.5], [3.4, 1.2, 2.2]], 46, focus=4, note="she studies the guests"),
    S("S27", *B("S27"), [[0.68, 1.46, -2.6], [0.66, 1.46, -2.45]], [[0.6, 1.5, -1.0], [0.6, 1.5, -1.0]], 36, focus="linxue", note="the archer knew when to shoot"),
    S("S27b", *B("S27b"), [[1.3, 1.75, 0.3], [1.2, 1.72, -0.1]], [[0.3, 1.6, -9.0], [0.3, 1.6, -9.0]], 26, focus=8.5, note="he must be at this party (Nenek + Bibi Rong in view)"),
    S("S28", *B("S28"), [[1.05, 0.45, 10.9], [0.9, 0.36, 11.4]], [[0.4, 0.12, 12.75], [0.42, 0.1, 12.7]], 36, focus=0.9, note="something glints on the stones"),
    S("S29", *B("S29"), [[0.5, 1.0, 13.1], [0.52, 0.98, 13.0]], [[0.55, 0.85, 11.72], [0.55, 0.95, 11.72]], 46, focus="linxue", note="she picks it up"),
    S("S30", *B("S30"), [[0.82, 1.22, 12.58], [0.78, 1.18, 12.5]], [[0.63, 0.885, 12.15], [0.63, 0.885, 12.15]], 36, focus=0.5, note="Nenek's gold hairpin"),
    S("S31", *B("S31"), [[0.66, 1.07, 12.24], [0.65, 1.04, 12.22]], [[0.63, 0.893, 12.155], [0.63, 0.893, 12.155]], 30, focus=0.15, note="the same black-arrow sign"),
    S("S32", *B("S32"), [[-1.2, 1.9, -7.4], [-1.05, 1.88, -7.55]], [[0.15, 1.6, -9.0], [0.15, 1.65, -9.0]], 44, focus="nenek", note="Nenek sees it - her cup trembles"),
    S("S33", *B("S33"), [[0.05, 1.95, -7.6], [0.02, 1.95, -8.1]], [[0.0, 1.9, -9.4], [0.0, 1.92, -9.4]], 36, focus="nenek", note="who is Nenek really?"),
    S("S34", *B("S34"), [[0, 1.45, 3.7], [0, 1.5, 3.25]], [[0, 1.25, 1.0], [0, 1.25, 1.0]], 44, focus="chenyu", ease="easeOutCubic", note="outro: subscribe + bell"),
]
for i in range(1, len(shots)):
    if shots[i]["transition_in"].startswith("dissolve"):
        shots[i]["start"] = round(shots[i]["start"] - 0.125, 3); shots[i - 1]["end"] = round(shots[i - 1]["end"] + 0.125, 3)

F = lambda t, n, db=0: dict(t=round(t, 3), sfx=n, db=db)
SFX = [F(0.0, "whoosh_deep", -3), F(b["S02"] - 0.05, "whoosh_soft", -6), F(b["S02"] + 0.4, "ding", -10), F(b["S03"] - 0.05, "riser", -10), F(b["S04"], "heart", -6),
       F(tAwas, "whoosh_fast", -4), F(tAwas + 0.6, "swing", -6), F(arrow["draw"], "rope_creak", -6), F(T_REL, "whoosh_fast", -2), F(b["S07"], "whoosh_deep", -2),
       F(tMenancap, "impact", 0), F(tMenancap + 0.02, "knock_hollow", -2), F(tMenancap + 0.1, "stampthud", -6), F(tLengan + 0.2, "slash", -12), F(tBulan, "chime", -8),
       F(tAula, "whoosh_soft", -4)] + [F(tPrajurit + 0.15 + k * 0.33, "stampthud", -14) for k in range(5)] + [
       F(tBibi + 0.3, "step_wood", -12), F(tTuang + 0.2, "hiss", -16), F(tJend + 0.8, "slash", -8), F(tAdaSurat, "page_flip", -6), F(tTigaLalu, "page_flip", -8), F(tDiBawahnya + 1.6, "stampthud", -6),
       F(tTerdiam, "riser", -12), F(tSungai, "whoosh_deep", -6), F(tKepung, "swing", -6)] + [F(tKepung + 0.6 + k * 0.3, "stampthud", -14) for k in range(5)] + [
       F(tTapi2, "whoosh_soft", -8), F(tAngin, "whoosh_soft", -6), F(tPemanah, "vanish", -8), F(tPemanah2, "heart", -8), F(tBerkilau - 0.1, "sparkle", -4), F(b["S28"] + 2.0, "sparkle", -8),
       F(tMemungut + 0.6, "pop", -10), F(tTusuk, "ding", -6), F(tDan, "riser", -8), F(T("hitam.", 1, 75), "impact", -4), F(tBergetar - 0.2, "glass", -14), F(tBergetar, "heart", -4),
       F(tSiapa, "whoosh_soft", -8), F(tRahasia, "whoosh_soft", -6), F(tSubscribe, "pop", -2), F(END_CARD, "ding", -2), F(END_CARD + 0.15, "chime", -4), F(END_CARD + 1.35, "ding", -8)]

keywords = {"pangeran": "emosi", "bayangan": "bahaya", "atap": "bahaya", "awas": "ancaman", "panah": "ancaman", "hitam": "bahaya", "bahu": "info",
            "robek": "ancaman", "bulan": "emosi", "sabit": "emosi", "kacau": "ancaman", "prajurit": "info", "bibi": "info", "rong": "info", "surat": "info",
            "lolos": "ancaman", "tidak": "ancaman", "sungai": "bahaya", "angin": "info", "pesta": "bahaya", "berkilau": "harapan", "tusuk": "emosi", "konde": "emosi",
            "nenek": "bahaya", "episode": "emosi", "subscribe": "harapan", "notifikasi": "harapan", "komentar": "info"}
overlays = [dict(type="recap", t0=0.0, t1=round(b["S03"], 3), text="SEBELUMNYA…"), dict(type="badge", t0=0.15, t1=round(b["S04"], 3), text="EPS 2"),
            dict(type="name", t0=round(tBibi + 0.3, 3), t1=round(tDuduk - 0.05, 3), name="BIBI RONG", role="juru masak keluarga Lin", col="#7CC8FF"),
            dict(type="end", t0=END_CARD, t1=DURATION + 1, text="EPISODE 3", sub="SEGERA", y=0.2)]
story = dict(fps=60, width=1080, height=1920, duration=DURATION, charMode="3d", capStyle="phrase", cap=dict(scale=0.8, cx=0.5, cy=0.5),
    keywords=keywords, words=words, cast=cast, chars=chars, shots=shots,
    box=[dict(t=0, mode="carry", by="chenyu"), dict(t=b["S02"], mode="table")], boxRest=[1.0, 1.08, -6.56],
    seal=dict(open=-6.0, glow=-5.0, lift=-4.0, present=-3.0, stow=round(b["S19"], 3)),
    arrow=arrow, letter=letter, tea=tea, pin=pin, wrist=dict(seg=3, ang=-0.75, scratch=round(tMenancap - 0.75, 3)), wind=[round(b["S25"], 3), round(b["S26"], 3)],
    recap=[0.0, round(b["S03"], 3)], cool=[[round(b["S23"], 3), round(b["S24"], 3), 0.55]], overlays=overlays, gateOpen=-10,
    shakes=[[tMenancap, 0.022, 0.35], [tKepung, 0.008, 0.2]], blinks=[round(x * 3.1 + 1.3, 2) for x in range(30)],
    sealLightI=2.2, sfx=SFX, crowd=[[b["S03"], tAwas - 0.1], [tAula, tLinHao]], music=dict(bpm=72, root=55, mood="tense"))
json.dump(story, open(os.path.join(HERE, "shots.json"), "w"), indent=1)
print("shots", len(shots), "words", len(words), "dur", DURATION, "archer", ARCH, "yaw", ARCH_YAW, "rel", T_REL, "hit", round(tMenancap, 3))
