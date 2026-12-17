"""Builds story/shots.json for "Segel Naga" Eps 5 ("Segel Palsu"), Chinese-drama style, Indonesian VO (the user's ElevenLabs voice).
Word times come from <workdir>/vo/words.json (forced alignment of vo/script.txt). Run: python3 story/build.py
Eps 1-4 = build_eps1.py ... build_eps4.py."""
import json, re, os, math
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.path.dirname(os.path.dirname(HERE))
WJ = json.load(open(os.path.join(WORK, "vo", "words.json")))
TOK = open(os.path.join(WORK, "vo", "script.txt")).read().split()
assert len(TOK) == len(WJ), (len(TOK), len(WJ))
END_CARD = round(WJ[-1]["end"] + 0.35, 2)
DURATION = round(END_CARD + 3.3, 2)

NORM = lambda x: re.sub(r"[^\w-]", "", x).lower()
def T(word, n=1, after=0):  # start time of the n-th occurrence of word at/after `after`
    k = 0
    for w in WJ:
        if NORM(w["word"]) == NORM(word) and w["start"] >= after - 1e-6:
            k += 1
            if k == n: return w["start"]
    raise KeyError(word)

# ---- captions (gaya B) ----
words = []
for i, (w, tk) in enumerate(zip(WJ, TOK)):
    words.append([round(w["start"], 3), tk])
    nxt = WJ[i + 1]["start"] if i + 1 < len(WJ) else None
    if nxt is None or nxt - w["end"] > 0.35: words.append([round(w["end"] + 0.15, 3), None])

def lw(pos, yaw_deg, l):  # local -> world (same as main.js lw); local +x = the character's RIGHT hand side
    y = math.radians(yaw_deg); return [round(pos[0] + l[0] * math.cos(y) + l[2] * math.sin(y), 3), round(pos[1] + l[1], 3), round(pos[2] - l[0] * math.sin(y) + l[2] * math.cos(y), 3)]
def yaw_to(a, b): return math.degrees(math.atan2(b[0] - a[0], (b[2] if len(b) == 3 else b[1]) - a[2]))
D = lambda t: round(t, 3)

# ---- key times (from the real voice) ----
tPagi, tUtusan, tPerdana, tTersenyum, tKaisar, tTunjuk, tChen, tChen2, tMembuka, tSegel, tBerkilau, tSemua, tJend, tBerlutut = T("Pagi"), T("utusan"), T("Perdana"), T("tersenyum"), T("Kaisar"), T("Tunjukkan"), T("Chen"), T("Chen", 1, 14.3), T("membuka"), T("Segel", 1, 16), T("berkilau"), T("Semua"), T("Jenderal"), T("berlutut")
tGao, tMenimang, tLalu, tMengetuk, tMeja, tKrak, tRetak, tLapisan, tIsinya, tKuningan, tPalsu, tKau, tChen3, tMenatap, tKata, tSeseorang = T("Gao", 1, 22), T("menimang"), T("lalu"), T("mengetuknya"), T("meja"), T("Krak"), T("retak"), T("Lapisan"), T("Isinya"), T("kuningan"), T("Palsu"), T("Kau"), T("Chen", 1, 35.5), T("menatap"), T("Kata-kata"), T("Seseorang")
tAtas, tDitangkap, tDan, tDicopot, tJend3, tMelepas, tLencana, tGemetar, tHamba, tSetia, tDi, tBibi, tMenuang, tSang, tGao3, tTipis = T("Atas"), T("ditangkap"), T("Dan", 1, 44), T("dicopot"), T("Jenderal", 1, 47), T("melepas"), T("lencananya"), T("gemetar"), T("Hamba"), T("setia"), T("Di", 1, 52), T("Bibi"), T("menuangkan"), T("sang"), T("Gao", 1, 55.5), T("tipis")
tPrajurit, tMengikat, tMenyeret, tLX, tBerlari, tTapi, tTombak, tMenghadang, tTeriak, tChenM, tMenoleh, tJaga, tJaga2, tKotaknya, tKenapa, tSiapa, tTulis, tJawab, tSubscribe = T("Prajurit"), T("mengikat"), T("menyeretnya"), T("Lin", 1, 60), T("berlari"), T("tapi"), T("tombak"), T("menghadang"), T("Chen", 1, 63.8), T("Chen", 1, 64.5), T("menoleh"), T("Jaga"), T("jaga", 1, 66.5), T("Kotaknya"), T("kenapa"), T("Siapa"), T("Tulis"), T("Jawabannya"), T("Subscribe")

# ---- places (hall floor y 0.3; the hall is open to the courtyard at z -4.3, columns at x +-1.7, z -4.75; gift table x -1.7..1.7, z -7.0..-6.4, top 1.08) ----
TOP = 1.08
BOXP = [1.0, TOP, -6.56]                                 # the old wooden box on the gift table (lid hinge at its back, front toward the courtyard)
BOXIN = [1.0, TOP + 0.026, -6.56]                        # the seal sits on the velvet inside
LIDF = [1.0, TOP + 0.25, -6.41]                          # front edge of the shut lid
CY, CYY = [1.45, 0.3, -6.04], 180                          # Chen Yu at the table, facing the box
GAO_IN, GAO, GAO2, GAO3 = [0.55, 0.0, -2.55], [0.8, 0.3, -5.98], [0.05, 0.3, -5.5], [-0.75, 0.3, -5.85]
LX = [2.45, 0.3, -5.3]
G5 = [3.4, 0.3, -6.1]                                      # General Wei (kneels here)
TAP = [0.6, TOP + 0.002, -6.52]                           # where Gao knocks the seal on the table
TT = [-3.45, 0.3, -8.5]                                   # the lacquered tea table (corner)
CUP = [-3.4, 0.3 + 0.634, -8.5]                           # Gao's cup on it
BR5 = [-3.35, 0.3, -7.86]
S0A, S1A = [-0.35, 0.3, -5.05], [2.95, 0.3, -5.55]       # Gao's escort inside the hall
S2A, S3A = [-0.9, 0.0, -3.3], [1.7, 0.0, -3.3]            # spearmen outside, flanking the way out
# recap (end of Eps 4): Lin Hao at the hall door, dragged by General Wei and a guard
LH_DOOR, LHY_DOOR = [-0.65, 0.3, -5.55], 154.0
G_DOOR, S0_DOOR = lw(LH_DOOR, LHY_DOOR, [0.52, 0, 0.12]), lw(LH_DOOR, LHY_DOOR, [-0.52, 0, 0.05])

def K(t, at, pose="idle", face="smug", tilt=0, **kw):
    d = dict(t=round(t, 3), at=at, pose=pose, face=face, tilt=tilt); d.update(kw); return d
HIDE = lambda t: dict(t=round(t, 3), at=[0, -50, 0], hide=True, pose="idle", face="smug", tilt=0)
W = lambda frm, dur: {"from": frm, "dur": dur}
ON = lambda who, l: {"on": who, "l": l}

b = dict(S01=0, S02=tPagi, S03=tPerdana, S04=tKaisar, S05=tChen2, S06=tSegel, S07=tSemua, S08=tJend, S09=tGao, S10=D(tKrak - 0.35), S11=tLapisan, S12=tPalsu, S13=tChen3, S14=tAtas,
         S15=tDan, S16=tJend3, S17=tHamba, S18=tDi, S19=tGao3, S20=tPrajurit, S21=tLX, S22=tTeriak, S23=tChenM, S24=tKotaknya, S25=tSiapa, S26=tTulis, S27=tJawab)
CUT = b["S02"]
assert list(b.values()) == sorted(b.values()), b

# ---- the seal's path (main.js eps5.sealK): offsets of the holding hands are in the seal's own frame (x across, y up, z toward its front) ----
CY_UP = lw(CY, CYY, [0.0, 1.18, 0.36]); CY_UP[1] -= 0.04
GAOY_T = 180                                              # Gao faces the table while he weighs and knocks
GAO_PALM = lw(GAO, GAOY_T, [0.17, 1.13, 0.36])
PALM = dict(who="gao", L=None, R=[0.0, -0.022, 0.0])
GRIP = dict(who="gao", L=None, R=[0.0, 0.165, 0.0])
TWO = dict(who="chenyu", L=[-0.085, 0.03, 0.0], R=[0.085, 0.03, 0.0])
up = lambda p, dy: [p[0], round(p[1] + dy, 3), p[2]]
tLift = tSegel - 0.15; tTake = tGao - 0.45; CRACK = D(tKrak + 0.02)
sealK = [dict(t=D(tLift), p=BOXIN, yaw=180, h=TWO), dict(t=D(tLift + 0.75), p=CY_UP, yaw=180, h=TWO), dict(t=D(tTake), p=CY_UP, yaw=180, h=TWO),
         dict(t=D(tTake + 0.6), p=GAO_PALM, yaw=180, h=PALM), dict(t=D(tMenimang + 0.3), p=up(GAO_PALM, 0.05), yaw=180, h=PALM), dict(t=D(tMenimang + 0.6), p=GAO_PALM, yaw=180, h=PALM),
         dict(t=D(tMenimang + 0.9), p=up(GAO_PALM, 0.05), yaw=180, h=PALM), dict(t=D(tMenimang + 1.2), p=GAO_PALM, yaw=180, h=PALM),
         dict(t=D(tLalu + 0.25), p=up(GAO_PALM, 0.03), yaw=180, h=GRIP), dict(t=D(tMengetuk + 0.35), p=TAP, yaw=180, h=GRIP), dict(t=D(tMengetuk + 0.6), p=up(TAP, 0.07), yaw=180, h=GRIP),
         dict(t=D(tMengetuk + 0.85), p=TAP, yaw=180, h=GRIP), dict(t=D(tMeja), p=up(TAP, 0.13), yaw=180, h=GRIP), dict(t=CRACK, p=TAP, yaw=180, h=GRIP)]
assert all(sealK[i]["t"] < sealK[i + 1]["t"] for i in range(len(sealK) - 1)), [k["t"] for k in sealK]

chars = {}
# ---- recap (night): Lin Hao shouting at the door, held by General Wei and a guard (end of Eps 4) ----
chars["linhao"] = [K(0, LH_DOOR, "worried", "worried", 0, facing=LHY_DOOR, talk=True, tremble=True), HIDE(CUT)]
# ---- Chen Yu ----
CYK = dict(facing=CYY)
TIE = ON("chenyu", [-0.045, 0.98, 0.3]), ON("chenyu", [0.045, 0.98, 0.3])
CY_EX, CY_EXY = [0.45, 0.3, -5.35], 0                     # after the cut to the arrest: by the way out, facing the courtyard
CY_OUT = [0.45, 0.0, -2.15]
chars["chenyu"] = [
    HIDE(0),
    K(CUT, CY, "rest", "calm", 0, cut=True, faceTo=[GAO_IN[0], GAO_IN[2]]),
    K(tPerdana, CY, "rest", "calm", 0, faceTo="gao"),
    K(tChen - 0.6, CY, "idle", "calm", 0, **CYK),
    K(tMembuka - 0.35, CY, "idle", "calm", 0, holdR=LIDF, bendMax=1.0, **CYK),
    K(tMembuka + 0.45, CY, "idle", "calm", 0, bendMax=1.0, **CYK),
    K(tSegel - 0.6, CY, "idle", "calm", 0, bendMax=1.5, **CYK),
    K(tSemua, CY, "idle", "calm", 0, **CYK),
    K(tGao, CY, "idle", "calm", 0, faceTo="gao"),
    K(tKrak, CY, "idle", "shocked", 0, faceTo=[TAP[0], TAP[2]]),
    K(tPalsu, CY, "idle", "shocked", 0, faceTo="gao"),
    K(tChen3, CY, "idle", "worried", -3, faceTo=[TAP[0], TAP[2]]),
    K(tSeseorang, CY, "idle", "side_eye_flat", 0, faceTo=[TAP[0], TAP[2]]),
    K(tAtas, CY, "idle", "worried", 0, faceTo="gao"),
    K(tDitangkap + 0.8, CY, "idle", "worried", 0, **CYK),
    K(tJend3, CY, "idle", "worried", -3, **CYK),
    K(tDi, CY, "idle", "worried", 0, **CYK),
    K(tPrajurit, CY_EX, "rest", "worried", 0, cut=True, facing=CY_EXY),
    K(tMengikat + 0.1, CY_EX, "idle", "worried", 0, facing=CY_EXY, holdL=TIE[0], holdR=TIE[1]),
    K(tMenyeret, CY_OUT, "idle", "worried", 0, facing=CY_EXY, holdL=TIE[0], holdR=TIE[1], **W(CY_EX, 2.35)),
    K(tMenoleh, CY_OUT, "idle", "worried", 0, facing=180, holdL=TIE[0], holdR=TIE[1]),
    K(tJaga, CY_OUT, "idle", "worried", 0, facing=180, talk=True, holdL=TIE[0], holdR=TIE[1]),
    K(tKotaknya, CY_OUT, "idle", "calm", 0, facing=180, holdL=TIE[0], holdR=TIE[1]),
]
# ---- Gao: walks in, smiles, asks for the seal, weighs it, knocks it on the table ... "Fake!" ... the decree; a thin smile at Bibi Rong ----
GY_CY = yaw_to(GAO, CY)
chars["gao"] = [
    HIDE(0),
    K(CUT, GAO_IN, "rest", "smug", 0, cut=True, facing=180),
    K(tUtusan - 0.1, GAO, "rest", "smug", 0, faceTo="chenyu", **W(GAO_IN, 2.6)),
    K(tKaisar, GAO, "rest", "smug", 0, faceTo="chenyu", talk=True),
    K(tChen - 0.2, GAO, "rest", "smug", 0, faceTo="chenyu"),
    K(tMembuka, GAO, "rest", "smug", 0, faceTo=[BOXP[0], BOXP[2]]),
    K(tTake - 0.5, GAO, "idle", "smug", 0, facing=GAOY_T, bendMax=0.9),
    K(tKrak + 0.4, GAO, "idle", "shocked", 0, facing=GAOY_T),
    K(tPalsu, GAO, "point", "grin_teeth", 0, faceTo="chenyu", talk=True),
    K(tChen3 - 0.3, GAO, "rest", "smug", 0, faceTo="chenyu"),
    K(tSeseorang + 0.6, GAO2, "rest", "smug", 0, faceTo="chenyu", **W(GAO, 0.95)),
    K(tAtas, GAO2, "rest", "side_eye_flat", 0, faceTo="chenyu", talk=True),
    K(tDan, GAO2, "rest", "smug", 0, faceTo="general", talk=True),
    K(tHamba + 1.0, GAO2, "rest", "smug", 0, faceTo="general"),
    K(tBibi, GAO2, "rest", "smug", 0, faceTo="bibirong"),
    K(tTipis - 0.5, GAO2, "rest", "wink_evil", 0, faceTo="bibirong"),
    K(tPrajurit, GAO3, "rest", "smug", 0, cut=True, faceTo=[CY_EX[0], CY_EX[2]]),
    K(tMenyeret + 0.5, GAO3, "rest", "smug", 0, faceTo=[CY_OUT[0], CY_OUT[2]]),
    K(tSiapa, GAO3, "rest", "wink_evil", 0, faceTo=[TAP[0], TAP[2]]),
]
# ---- Lin Xue ----
LX_EX = [1.4, 0.3, -5.8]; LX_WP, LX_EDGE, LX_STOP = [0.95, 0.3, -5.15], [0.68, 0.3, -4.36], [0.45, 0.15, -3.98]
chars["linxue"] = [
    HIDE(0),
    K(CUT, LX, "worried", "calm", 0, cut=True, faceTo=[GAO_IN[0], GAO_IN[2]]),
    K(tPerdana, LX, "worried", "worried", 0, faceTo="gao"),
    K(tChen2, LX, "worried", "calm", 0, faceTo=[BOXP[0], BOXP[2]]),
    K(tKrak, LX, "worried", "shocked", 0, faceTo=[TAP[0], TAP[2]]),
    K(tPalsu + 0.3, LX, "worried", "shocked", 0, faceTo="gao"),
    K(tChen3, LX, "worried", "worried", 0, faceTo="chenyu"),
    K(tDitangkap, [2.6, 0.3, -4.95], "worried", "shocked", 0, faceTo="chenyu", **W(LX, 0.5)),
    K(tJend3, [2.6, 0.3, -4.95], "worried", "worried", 0, faceTo="general"),
    K(tDi, [2.6, 0.3, -4.95], "worried", "worried", 0, faceTo="chenyu"),
    K(tPrajurit, LX_EX, "worried", "shocked", 0, cut=True, faceTo="chenyu"),
    K(tBerlari - 0.05, LX_WP, "worried", "shocked", 0, faceTo=[CY_OUT[0], CY_OUT[2]], **W(LX_EX, 0.6)),
    K(tBerlari + 0.45, LX_EDGE, "worried", "shocked", 0, faceTo=[CY_OUT[0], CY_OUT[2]], **W(LX_WP, 0.5)),
    K(tBerlari + 0.85, LX_STOP, "worried", "shocked", 0, faceTo=[CY_OUT[0], CY_OUT[2]], **W(LX_EDGE, 0.4)),
    K(tTeriak, LX_STOP, "up", "shocked", 0, faceTo=[CY_OUT[0], CY_OUT[2]], talk=True),
    K(tChenM, LX_STOP, "worried", "worried", 0, faceTo=[CY_OUT[0], CY_OUT[2]]),
]
# ---- General Wei: kneels before the seal; stripped of his rank, takes off his badge with a trembling hand ----
GY = yaw_to(G5, CY)
GK = dict(faceTo=[CY[0], CY[2]], kneel=1)
BADGE_CHEST = lw(G5, GY, [0.08, 0.97, 0.2])                # (probed: the badge anchor on his chest while kneeling)
BADGE_SHOW = lw(G5, GY, [0.14, 0.86, 0.4])
chars["general"] = [
    HIDE(0),
    K(CUT, G5, "rest", "calm", 0, cut=True, faceTo=[GAO_IN[0], GAO_IN[2]]),
    K(tPerdana, G5, "rest", "side_eye_flat", 0, faceTo="gao"),
    K(tChen2, G5, "rest", "calm", 0, faceTo=[CY[0], CY[2]]),
    K(tBerlutut - 0.05, G5, "rest", "calm", 0, **GK),
    K(tKrak, G5, "rest", "shocked", 0, **GK),
    K(tPalsu, G5, "rest", "shocked", 0, kneel=1, faceTo="gao"),
    K(tDan, G5, "rest", "shocked", 0, kneel=1, faceTo="gao"),
    K(tMelepas - 0.3, G5, "rest", "worried", 0, holdR=BADGE_CHEST, **GK),
    K(tMelepas + 0.55, G5, "rest", "worried", -4, holdR=BADGE_SHOW, tremble=True, **GK),
    K(tHamba, G5, "rest", "worried", 0, talk=True, holdR=BADGE_SHOW, **GK),
    K(tDi, G5, "rest", "worried", 0, holdR=BADGE_SHOW, **GK),
    K(tPrajurit, G5, "rest", "worried", 0, kneel=1, faceTo=[CY_EX[0], CY_EX[2]], holdR=BADGE_SHOW),
]
# ---- Bibi Rong: in the corner by the tea table; pours a cup for the Prime Minister ----
BRY = yaw_to(BR5, CUP)
chars["bibirong"] = [
    HIDE(0),
    K(CUT, BR5, "rest", "calm", 0, cut=True, faceTo=[GAO_IN[0], GAO_IN[2]]),
    K(tPerdana, BR5, "rest", "calm", 0, faceTo="gao"),
    K(tSegel, BR5, "rest", "calm", 0, faceTo=[CY_UP[0], CY_UP[2]]),
    K(tKrak, BR5, "rest", "shocked", 0, faceTo=[TAP[0], TAP[2]]),
    K(tPalsu + 0.4, BR5, "rest", "worried", 0, faceTo="gao"),
    K(tDi - 0.05, BR5, "rest", "calm", 0, facing=BRY),
    K(tTipis, BR5, "rest", "smug", 0, facing=BRY),
    K(tPrajurit, BR5, "rest", "calm", 0, faceTo=[CY_EX[0], CY_EX[2]]),
    K(tSiapa, BR5, "rest", "side_eye_flat", 0, faceTo=[TAP[0], TAP[2]]),
]
chars["nenek"] = [HIDE(0)]
chars["archer"] = [HIDE(0)]
# ---- soldiers: s0/s1 = Gao's escort (arrest Chen Yu and drag him out), s2/s3 = spearmen outside (cross their spears in front of Lin Xue) ----
GH = lambda: dict(holdR=ON("linhao", [0.21, 1.2, 0.0])); S0H = lambda: dict(holdR=ON("linhao", [-0.21, 1.2, 0.0]))
FR, FL = lw(CY, CYY, [0.5, 0, 0.0]), lw(CY, CYY, [-0.5, 0, 0.0])          # flanking Chen Yu at the table (his right / left)
XR, XL = lw(CY_EX, CY_EXY, [0.5, 0, 0.0]), lw(CY_EX, CY_EXY, [-0.5, 0, 0.0])
OR_, OL = lw(CY_OUT, CY_EXY, [0.5, 0, 0.0]), lw(CY_OUT, CY_EXY, [-0.5, 0, 0.0])
ARM_R, ARM_L = ON("chenyu", [0.21, 1.2, 0.0]), ON("chenyu", [-0.21, 1.2, 0.0])
S0_WP = [0.5, 0.3, -5.0]
chars["s0"] = [
    K(0, S0_DOOR, "rest", "side_eye_flat", 0, facing=LHY_DOOR, **S0H()),
    K(CUT, S0A, "rest", "side_eye_flat", 0, cut=True, facing=180),
    K(tPerdana, S0A, "rest", "side_eye_flat", 0, faceTo="chenyu"),
    K(tDitangkap - 0.1, S0_WP, "rest", "side_eye_flat", 0, faceTo="chenyu", **W(S0A, 0.8)),
    K(tDitangkap + 0.75, FR, "rest", "side_eye_flat", 0, faceTo="chenyu", **W(S0_WP, 0.95)),
    K(tDitangkap + 1.75, FR, "rest", "side_eye_flat", 0, facing=CYY, holdL=ARM_R, bendMax=1.2),
    K(tPrajurit, XR, "rest", "side_eye_flat", 0, cut=True, facing=CY_EXY, holdL=ARM_R, bendMax=1.2),
    K(tMenyeret, OR_, "rest", "side_eye_flat", 0, facing=CY_EXY, holdL=ARM_R, bendMax=1.2, **W(XR, 2.35)),
    K(tMenoleh - 0.25, OR_, "rest", "side_eye_flat", 0, facing=CY_EXY),
    K(tMenoleh + 0.4, OR_, "rest", "side_eye_flat", 0, faceTo="chenyu"),
]
chars["s1"] = [
    HIDE(0),
    K(CUT, S1A, "rest", "side_eye_flat", 0, cut=True, facing=200),
    K(tPerdana, S1A, "rest", "side_eye_flat", 0, faceTo="chenyu"),
    K(tDitangkap + 0.6, FL, "rest", "side_eye_flat", 0, faceTo="chenyu", **W(S1A, 1.0)),
    K(tDitangkap + 1.75, FL, "rest", "side_eye_flat", 0, facing=CYY, holdR=ARM_L, bendMax=1.2),
    K(tPrajurit, XL, "rest", "side_eye_flat", 0, cut=True, facing=CY_EXY, holdR=ARM_L, bendMax=1.2),
    K(tMengikat - 0.1, XL, "rest", "side_eye_flat", 0, faceTo="chenyu", holdL=TIE[0], holdR=TIE[1], bendMax=0.8),
    K(tMengikat + 0.9, XL, "rest", "side_eye_flat", 0, facing=CY_EXY, holdR=ARM_L, bendMax=1.2),
    K(tMenyeret, OL, "rest", "side_eye_flat", 0, facing=CY_EXY, holdR=ARM_L, bendMax=1.2, **W(XL, 2.35)),
    K(tMenoleh - 0.25, OL, "rest", "side_eye_flat", 0, facing=CY_EXY),
    K(tMenoleh + 0.4, OL, "rest", "side_eye_flat", 0, faceTo="chenyu"),
]
SP_Y = 180
SPH = lambda p, l: lw(p, SP_Y, l)
CROSS_T0 = D(tTombak - 0.45)
SP2_UP, SP3_UP = SPH(S2A, [0.24, 1.02, 0.22]), SPH(S3A, [0.24, 1.02, 0.22])
SP2_X, SP3_X = SPH(S2A, [-0.05, 1.12, 0.32]), SPH(S3A, [0.05, 1.12, 0.32])
spears = [dict(who="s2", cross=[[CROSS_T0, 1e9]], tip=[S3A[0] - 0.05, 2.05, S2A[2] - 0.32]),
          dict(who="s3", cross=[[CROSS_T0, 1e9]], tip=[S2A[0] + 0.05, 2.05, S3A[2] - 0.32])]
chars["s2"] = [HIDE(0), K(CUT, S2A, "rest", "side_eye_flat", 0, cut=True, facing=SP_Y, holdR=SP2_UP),
               K(CROSS_T0, S2A, "rest", "side_eye_flat", 0, facing=SP_Y, holdR=SP2_X)]
chars["s3"] = [HIDE(0), K(CUT, S3A, "rest", "side_eye_flat", 0, cut=True, facing=SP_Y, holdR=SP3_UP),
               K(CROSS_T0, S3A, "rest", "side_eye_flat", 0, facing=SP_Y, holdR=SP3_X)]
chars["general"].insert(0, K(0, G_DOOR, "rest", "side_eye_flat", 0, faceTo="linhao", **GH())); chars["general"].pop(1)

cast = [dict(name="chenyu", outfit="chenyu"), dict(name="linxue", outfit="linxue", scale=0.95), dict(name="nenek", outfit="nenek", scale=0.9),
        dict(name="linhao", outfit="linhao"), dict(name="general", outfit="general", scale=1.08), dict(name="bibirong", outfit="bibirong", scale=0.93),
        dict(name="gao", outfit="gao", scale=1.0), dict(name="archer", outfit="archer", scale=0.98)] + [dict(name=f"s{i}", outfit="soldier", traitSeed=40 + i) for i in range(4)]

# ---- shots ----
def S(id, start, end, path, look, fov=44, light="day", ease="easeInOutCubic", focus=None, trans="none", **kw):
    d = dict(id=id, start=round(start, 3), end=round(end, 3), transition_in=trans, lighting=light, fov=fov, path=path, look=look, ease=ease, focus=focus); d.update(kw); return d
ids = list(b.keys()); nxt = {ids[i]: (b[ids[i + 1]] if i + 1 < len(ids) else DURATION) for i in range(len(ids))}
B = lambda k: (b[k], nxt[k])
V3add = lambda a, d: [round(a[0] + d[0], 3), round(a[1] + d[1], 3), round(a[2] + d[2], 3)]
def face_cam(pos, yaw, off, d, h):
    r = math.radians(yaw + off); return [round(pos[0] + d * math.sin(r), 3), h, round(pos[2] + d * math.cos(r), 3)]
H = lambda p, h=1.68: [p[0], h, p[2]]
LHD_H = H(LH_DOOR)
CYH, GAOH, GAO2H, LXH, BRH, GKH = H(CY, 1.62), H(GAO, 1.62), H(GAO2, 1.62), H(LX, 1.55), H(BR5, 1.5), H(G5, 1.42)
SEALM = V3add(TAP, [0, 0.03, 0])
BOXC = [BOXP[0], TOP + 0.14, BOXP[2]]
shots = [
    S("S01", *B("S01"), [face_cam(LH_DOOR, LHY_DOOR, -6, 1.75, 1.7), face_cam(LH_DOOR, LHY_DOOR, -6, 1.4, 1.7)], [LHD_H, LHD_H], 54, light="night", focus="linhao", note="recap: 'I was framed!'"),
    S("S02", *B("S02"), [[1.9, 2.3, -8.6], [1.7, 2.15, -8.3]], [[0.6, 1.25, -3.6], [0.75, 1.3, -5.2]], 50, focus=3.6, note="morning: the Prime Minister walks into the hall"),
    S("S03", *B("S03"), [[1.42, 1.8, -7.5], [1.36, 1.78, -7.34]], [GAOH, GAOH], 46, focus="gao", note="Prime Minister Gao smiles kindly"),
    S("S04", *B("S04"), [[1.95, 1.95, -7.55], [1.8, 1.9, -7.4]], [[1.05, 1.6, -6.0], [1.05, 1.6, -6.0]], 48, focus="gao", note="'The Emperor wants proof' (over Chen Yu's shoulder)"),
    S("S05", *B("S05"), [[0.3, 1.95, -6.25], [0.4, 1.9, -6.3]], [BOXC, BOXC], 46, focus=1.6, note="Chen Yu opens the old wooden box"),
    S("S06", *B("S06"), [lw(CY, CYY, [-0.35, 1.45, 1.2]), lw(CY, CYY, [-0.3, 1.45, 1.0])], [V3add(CY_UP, [0, 0.1, 0]), V3add(CY_UP, [0, 0.08, 0])], 44, focus=1.1, note="the gold seal shines in his hands"),
    S("S07", *B("S07"), [[1.2, 2.35, -7.6], [1.05, 2.3, -7.45]], [[1.6, 1.2, -5.5], [1.6, 1.25, -5.55]], 54, focus=2.2, note="everyone holds their breath (from behind the table)"),
    S("S08", *B("S08"), [face_cam(G5, GY, -48, 2.1, 1.5), face_cam(G5, GY, -44, 1.95, 1.45)], [GKH, GKH], 46, focus="general", note="General Wei kneels"),
    S("S09", *B("S09"), [[0.25, 1.75, -7.55], [0.3, 1.68, -7.45]], [V3add(GAO_PALM, [0.1, 0.12, 0]), V3add(TAP, [0.05, 0.2, 0])], 48, focus=1.4, note="Gao weighs the seal ... knocks it on the table"),
    S("S10", *B("S10"), [[0.15, 1.45, -5.85], [0.2, 1.4, -5.95]], [SEALM, SEALM], 34, focus=0.8, noClear=True, note="Krak! the seal cracks"),
    S("S11", *B("S11"), [V3add(TAP, [-0.35, 0.3, 0.45]), V3add(TAP, [-0.28, 0.25, 0.36])], [SEALM, SEALM], 30, focus=0.55, noClear=True, note="the gold peels away: cheap brass inside"),
    S("S12", *B("S12"), [face_cam(GAO, GY_CY, 48, 2.0, 1.66), face_cam(GAO, GY_CY, 44, 1.85, 1.64)], [GAOH, GAOH], 52, focus="gao", note="'Fake!' cries Gao"),
    S("S13", *B("S13"), [face_cam(CY, CYY, 30, 1.9, 1.6), face_cam(CY, CYY, 26, 1.7, 1.6)], [CYH, CYH], 50, focus="chenyu", note="Chen Yu stares at the pieces"),
    S("S14", *B("S14"), [[0.6, 1.9, -4.4], [0.75, 1.85, -4.6]], [[1.1, 1.3, -5.9], [1.3, 1.3, -5.95]], 52, focus=1.9, note="'In the Emperor's name, Chen Yu is arrested'"),
    S("S15", *B("S15"), [[1.64, 1.65, -5.36], [1.55, 1.65, -5.38]], [GAO2H, GAO2H], 50, focus="gao", note="'and General Wei ... stripped of his rank'"),
    S("S16", *B("S16"), [face_cam(G5, GY, 25, 1.3, 1.25), face_cam(G5, GY, 22, 1.15, 1.22)], [V3add(BADGE_SHOW, [0, 0.1, 0]), V3add(BADGE_SHOW, [0, 0.12, 0])], 44, focus=1.1, note="he takes off his badge, hand trembling"),
    S("S17", *B("S17"), [face_cam(G5, GY, -40, 1.9, 1.45), face_cam(G5, GY, -36, 1.75, 1.42)], [GKH, GKH], 50, focus="general", note="'I stay loyal to the Prince'"),
    S("S18", *B("S18"), [[-3.1, 1.6, -9.65], [-3.15, 1.55, -9.5]], [[-3.38, 1.2, -8.2], [-3.38, 1.18, -8.25]], 48, focus=1.6, note="in the corner Bibi Rong pours tea for the Prime Minister"),
    S("S19", *B("S19"), [face_cam(GAO2, yaw_to(GAO2, BR5), 25, 1.9, 1.65), face_cam(GAO2, yaw_to(GAO2, BR5), 22, 1.7, 1.65)], [GAO2H, GAO2H], 46, focus="gao", note="Gao's thin smile"),
    S("S20", *B("S20"), [lw(CY_EX, CY_EXY, [-0.6, 1.55, 1.9]), lw(CY_EX, CY_EXY, [-0.4, 1.6, 2.6])], [lw(CY_EX, CY_EXY, [0, 1.1, 0.25]), lw(CY_EX, CY_EXY, [0, 1.2, 1.3])], 50, focus=2.0, note="soldiers tie his hands and drag him out"),
    S("S21", *B("S21"), [[2.5, 2.25, -0.95], [2.35, 2.15, -1.1]], [[0.6, 1.3, -4.1], [0.55, 1.3, -3.9]], 50, focus=2.6, note="Lin Xue runs after him; the spears block her"),
    S("S22", *B("S22"), [[1.0, 1.55, -2.85], [0.95, 1.55, -2.95]], [H(LX_STOP, 1.45), H(LX_STOP, 1.45)], 50, focus="linxue", note="'Chen Yu!' (through the crossed spears)"),
    S("S23", *B("S23"), [[0.95, 1.85, -3.6], [0.95, 1.82, -3.5]], [H(CY_OUT, 1.45), H(CY_OUT, 1.45)], 46, focus="chenyu", note="he looks back once: 'Look after Grandma ... and the box'"),
    S("S24", *B("S24"), [[1.45, 1.6, -5.95], [1.3, 1.5, -6.05]], [BOXC, V3add(BOXC, [0, -0.04, 0])], 36, focus=0.9, noClear=True, note="the box is empty"),
    S("S25", *B("S25"), [face_cam(BR5, yaw_to(BR5, TAP), 15, 1.7, 1.45), face_cam(BR5, yaw_to(BR5, TAP), 12, 1.5, 1.45)], [BRH, BRH], 50, focus="bibirong", note="who swapped the seal? (Bibi Rong)"),
    S("S26", *B("S26"), [face_cam(GAO3, yaw_to(GAO3, TAP) + 25, 0, 1.9, 1.65), face_cam(GAO3, yaw_to(GAO3, TAP) + 22, 0, 1.7, 1.65)], [H(GAO3, 1.62), H(GAO3, 1.62)], 48, focus="gao", note="Gao smiles"),
    S("S27", *B("S27"), [[1.0, 2.5, -5.3], [1.0, 3.3, -5.2]], [[0.8, 1.1, -6.5], [0.8, 1.0, -6.5]], 52, focus=2.4, ease="easeOutCubic", note="crane up over the broken seal: answer in Episode 6"),
]

F = lambda t, n, db=0: dict(t=round(t, 3), sfx=n, db=db)
SFX = [F(0.0, "whoosh_deep", -4), F(T("berteriak"), "impact", -8), F(tPagi - 0.2, "whoosh_soft", -6), F(tPagi + 0.2, "chime", -14), F(tUtusan + 0.3, "step_wood", -12), F(tUtusan + 0.8, "step_wood", -12),
       F(tPerdana, "riser", -12), F(tKaisar, "heart", -8), F(tTunjuk, "whoosh_fast", -8), F(tMembuka, "lantern_creak", -6), F(tSegel, "sparkle", -4), F(tBerkilau, "chime", -10),
       F(tSemua, "heart", -6), F(tBerlutut, "step_wood", -8), F(tMenimang, "heart", -8), F(sealK[9]["t"], "knock_hollow", -6), F(sealK[11]["t"], "knock_hollow", -6),
       F(CRACK, "glass", -2), F(CRACK + 0.03, "impact", -4), F(tRetak, "whoosh_deep", -6), F(tLapisan, "sparkle", -10), F(tKuningan, "heart", -4), F(tPalsu, "impact", -4), F(tPalsu + 0.1, "whoosh_fast", -6),
       F(tKata, "riser", -12), F(tSeseorang, "heart", -4), F(tAtas, "whoosh_deep", -6), F(tDitangkap, "impact", -8), F(tDitangkap + 0.4, "step_wood", -10), F(tDitangkap + 0.9, "step_wood", -12),
       F(tDicopot, "heart", -6), F(tMelepas + 0.3, "knock_hollow", -16), F(tHamba, "chime", -14), F(tMenuang, "chug", -12), F(tTipis, "heart", -10),
       F(tMengikat, "swing", -8), F(tMenyeret, "step_wood", -8), F(tMenyeret + 0.5, "step_wood", -8), F(tMenyeret + 1.0, "step_wood", -10), F(tBerlari, "step_wood", -8), F(tBerlari + 0.3, "step_wood", -8),
       F(tTombak - 0.2, "swing", -4), F(tTombak + 0.1, "impact", -6), F(tTeriak, "whoosh_deep", -4), F(tMenoleh, "heart", -6), F(tJaga2, "chime", -14), F(tKotaknya, "whoosh_soft", -8),
       F(tSiapa, "whoosh_fast", -6), F(tTulis, "heart", -8), F(tJawab, "riser", -8), F(tSubscribe, "pop", -2), F(END_CARD, "ding", -2), F(END_CARD + 0.15, "chime", -4), F(END_CARD + 1.35, "ding", -8)]

keywords = {"lin": "info", "hao": "info", "menukar": "bahaya", "kotak": "emosi", "pagi": "info", "utusan": "info", "istana": "info", "perdana": "ancaman", "menteri": "ancaman", "gao": "ancaman",
            "ramah": "bahaya", "kaisar": "info", "bukti": "ancaman", "segel": "emosi", "naga": "emosi", "emas": "harapan", "berkilau": "harapan", "napas": "info", "jenderal": "info", "wei": "info",
            "berlutut": "emosi", "menimang": "bahaya", "mengetuknya": "bahaya", "krak": "ancaman", "retak": "ancaman", "mengelupas": "bahaya", "kuningan": "bahaya", "murahan": "bahaya",
            "palsu": "ancaman", "menantu": "emosi", "miskin": "emosi", "pangeran": "emosi", "seseorang": "bahaya", "menukarnya": "bahaya", "ditangkap": "ancaman", "menipu": "ancaman",
            "dicopot": "ancaman", "lencananya": "emosi", "gemetar": "emosi", "setia": "harapan", "bibi": "info", "rong": "info", "teh": "bahaya", "tipis": "bahaya", "mengikat": "ancaman",
            "menyeretnya": "ancaman", "xue": "info", "tombak": "ancaman", "chen": "info", "yu": "info", "nenek": "emosi", "kosong": "bahaya", "komentar": "info", "episode": "emosi",
            "subscribe": "harapan", "notifikasi": "harapan"}
overlays = [dict(type="recap", t0=0.0, t1=D(CUT - 0.1), text="SEBELUMNYA…"), dict(type="badge", t0=D(CUT + 0.3), t1=D(b["S04"]), text="EPS 5"),
            dict(type="end", t0=END_CARD, t1=DURATION + 1, text="EPISODE 6", sub="SEGERA", y=0.2)]
eps4 = dict(teaTable=dict(at=TT, yaw=0), held=[])
eps5 = dict(sealK=sealK, crack=CRACK, tableY=TOP, glowOff=D(tGao), spears=spears, rope=dict(who="chenyu", t0=D(tMengikat + 0.45)),
            badge=dict(who="general", pick=D(tMelepas + 0.05), inHand=[0, 0.025, 0.03]), pour=[D(tMenuang + 0.1), D(tSang + 0.5)], cupAt=CUP, carryFrom=D(b["S18"] - 0.02))
story = dict(fps=60, width=1080, height=1920, duration=DURATION, charMode="3d", capStyle="phrase", cap=dict(scale=0.8, cx=0.5, cy=0.5),
    keywords=keywords, words=words, cast=cast, chars=chars, shots=shots,
    box=[dict(t=0, mode="table")], boxRest=BOXP, seal=dict(open=D(tMembuka + 0.05), glow=D(tMembuka + 0.6)), sealLightI=5,
    eps4=eps4, eps5=eps5, recap=[0.0, D(CUT)], cool=[[D(tKata), D(tAtas), 0.35], [D(tSiapa), D(tJawab), 0.25]],
    overlays=overlays, gateOpen=-10, shakes=[[CRACK, 0.012, 0.3], [tPalsu, 0.008, 0.3], [tTombak + 0.1, 0.008, 0.3]], blinks=[round(x * 3.1 + 1.3, 2) for x in range(30)],
    sfx=SFX, music=dict(bpm=64, root=50, mood="tense"))
json.dump(story, open(os.path.join(HERE, "shots.json"), "w"), indent=1)
print("shots", len(shots), "words", len(words), "dur", DURATION, "end", END_CARD, "crack", CRACK, "CY_UP", CY_UP, "GAO_PALM", GAO_PALM, "BADGE_CHEST", BADGE_CHEST)
