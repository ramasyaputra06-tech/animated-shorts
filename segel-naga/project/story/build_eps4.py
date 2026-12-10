"""Builds story/shots.json for "Segel Naga" Eps 4 ("Teh Beracun"), Chinese-drama style, Indonesian VO (the user's ElevenLabs voice).
Word times come from <workdir>/vo/words.json (forced alignment of vo/script.txt). Run: python3 story/build.py
Eps 1-3 = build_eps1.py / build_eps2.py / build_eps3.py."""
import json, re, os, math
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.path.dirname(os.path.dirname(HERE))
WJ = json.load(open(os.path.join(WORK, "vo", "words.json")))
TOK = open(os.path.join(WORK, "vo", "script.txt")).read().split()
assert len(TOK) == len(WJ), (len(TOK), len(WJ))
DURATION = 87.5
END_CARD = 84.2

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
def gate_roof_y(x, z):
    hx, hz, ridge, h, lift, y0 = 3.6, 1.7, 2.2, 1.5, 0.6, 3.9; u, v = x / hx, (z - 13.5) / hz
    a = max(0, (abs(x) - ridge) / (hx - ridge)); m = min(1, max(a, abs(v)))
    return y0 + h * (1 - m) ** 1.55 + lift * abs(u) ** 7 * abs(v) ** 5 * 3 + lift * 0.25 * m ** 6


# ---- key times (from the real voice) ----
tSaat, tLampu, tPadam, tDan, tLampu2, tKembali, tMenyala, tSemua, tLH, tDi, tBubuk, tPutih, tBukan, tBubuk2, tTanganku = T("saat"), T("lampu"), T("padam"), T("Dan"), T("Lampu", 2), T("kembali"), T("menyala"), T("Semua"), T("Lin"), T("Di", 1, 12.5), T("bubuk"), T("putih"), T("Bukan"), T("Bubuk", 2), T("tanganku")
tJend, tCengkeram, tPenjaga, tTangkap, tLX, tBerlari, tMemangku, tBibir, tNapas, tChen, tMencium, tPecahan, tRacun, tRacun2 = T("Jenderal"), T("mencengkeram"), T("Penjaga"), T("Tangkap"), T("Lin", 2), T("berlari"), T("memangku"), T("Bibirnya"), T("Napasnya"), T("Chen"), T("mencium"), T("pecahan"), T("Racun"), T("Racun", 2)
tIa, tKeluar, tPil, tPil2, tIni, tIni2, tTiga, tLX3, tGenggam, tNenekSel, tSekarang, tDiSudut, tBibi, tMemunguti, tBiar = T("Ia"), T("mengeluarkan"), T("pil"), T("Pil", 2), T("Ini", 1, 39), T("Ini", 1, 40.4), T("tiga"), T("Lin", 3), T("menggenggam"), T("Nenek", 1, 45), T("Sekarang"), T("Di", 1, 49), T("Bibi"), T("memunguti"), T("Biar")
tPara, tSeret, tTapi, tMeronta, tChen2, tDengar, tAku, tTapi2, tAku3, tDijebak, tSeseorang, tChen3, tBeku, tKotak, tSegel, tSiapa, tDan2, tTulis, tJawab, tSubscribe = T("Para"), T("menyeret"), T("Tapi"), T("meronta"), T("Chen", 2), T("Dengarkan"), T("Aku", 1, 61), T("Tapi", 2), T("Aku", 1, 64), T("dijebak"), T("Seseorang"), T("Chen", 3), T("membeku"), T("Kotak", 1, 70), T("Segel"), T("Siapa"), T("Dan", 1, 75), T("Tulis"), T("Jawabannya"), T("Subscribe")

# ---- places (hall floor y 0.3) ----
SEAT = [0, 0.8, -9.4]
CY_N, LX_C, LH_B, G_A, BR = [-0.75, 0.3, -8.72], [-1.3, 0.3, -8.25], [-2.2, 0.3, -7.65], [2.65, 0.3, -6.85], [0.62, 0.3, -8.7]   # the recap: end of Eps 3, seated Nenek grabs Chen Yu's arm
NK_F, NK_YAW = [-0.8, 0.3, -8.42], -90                   # Nenek lying on the floor (feet at NK_F, head towards +x), as at the end of Eps 3
NK_HEAD = [0.52, 0.54, -8.42]                             # her face (measured), looking up
CY_K = [1.02, 0.3, -8.98]                                 # Chen Yu kneels behind her head
LX_D, LX_M, LX_K = [-0.3, 0.3, -7.42], [-0.3, 0.3, -7.42], [-0.3, 0.3, -7.78]   # Lin Xue: after the lights / runs round her feet / kneels at her side
LH, LHY = [-2.2, 0.3, -7.65], 100                          # Lin Hao beside the tea table
TT = [-3.45, 0.3, -8.5]                                    # the lacquered tea table
G4 = [-1.95, 0.3, -8.85]                                   # General Wei after the lights
BR4 = [2.0, 0.3, -8.6]                                   # Bibi Rong after the lights
SH4 = [-1.25, 0.3, -9.35]                                   # most of the shards (the cup fell from Nenek's lap to the left of the chair)
PICK = [0.85, 0.302, -8.78]                                # one shard bounced near Chen Yu
GUARD = [[-2.6, 0.3, -5.25], [2.75, 0.3, -5.25]]
LH_WP, LH_DOOR = [-2.75, 0.3, -5.9], [-0.65, 0.3, -5.55]   # dragged out: past the gift table to the hall door

def K(t, at, pose="idle", face="smug", tilt=0, **kw):
    d = dict(t=round(t, 3), at=at, pose=pose, face=face, tilt=tilt); d.update(kw); return d
HIDE = lambda t: dict(t=round(t, 3), at=[0, -50, 0], hide=True, pose="idle", face="smug", tilt=0)
W = lambda frm, dur: {"from": frm, "dur": dur}
D = lambda t: round(t, 3)
ON = lambda who, l: {"on": who, "l": l}

b = dict(S01=0, S02=tLampu, S03=tLampu2, S04=tSemua, S05=tLH, S06=tDi, S07=tBukan, S08=tJend, S09=tPenjaga, S10=tLX, S11=tBibir, S12=tChen, S13=tRacun, S14=tIa, S15=tPil2,
         S16=tIni, S17=tLX3, S18=tNenekSel, S19=tDiSudut, S20=tBiar, S21=tPara, S22=tTapi, S23=tChen2, S24=tAku3, S25=tChen3, S26=tKotak, S27=tSiapa, S28=tDan2, S29=tTulis, S30=tJawab)

# ---- props ----
LAP_R = [0.1, 0.55, 0.4]
SHAT_T = D(tPadam + 0.45)
tea = dict(carry=[0.24, 0.92, 0.22], cupFrom=-1, cupYaw=0, pour=None, cupK=[dict(t=0, l=LAP_R)], oneHand=-1, shatter=SHAT_T, filled=0)
G_CY1, G_NK1 = [-0.3, 1.45, -9.12], [-0.36, 1.46, -9.06]
sword = dict(k=[[0, "low"], [D(b["S03"]), "sheath", 1]], glint=-9)
pin = {"rest": [0, -9, 0], "restYaw": 0, "pick": -1, "from": 99, "to": 99, "glints": []}
letter = dict(t0=-9, t1=-9)
arrow = dict(hit=[1.0, 1.2, -6.42], embed=0.045, arc=0.12, tRel=-5, tHit=-4, draw=-6, nock=[0.04, 1.12, 0.34], drawLen=0.34, warp=[[-5, 0.0], [-4, 1.0]],
             lay=dict(t=0, tip=[0.78, 1.0855, -6.85], dir=[-1, 0, 0]))

LHL = lambda l: lw(LH, LHY, l)
PALM0, PALM1, PALM2 = LHL([0.16, 1.02, 0.3]), LHL([0.1, 1.22, 0.3]), LHL([0.2, 1.24, 0.42])
SPILL_T = D(tTangkap + 0.45)
CYY = yaw_to(CY_K, NK_HEAD)
CYL = lambda l: lw(CY_K, CYY, l)
CY_CHEST, CY_SHOW, CY_NOSE = CYL([0.0, 0.8, 0.2]), CYL([0.1, 0.88, 0.36]), CYL([0.04, 1.12, 0.2])
NK_MOUTH = [0.62, 0.63, -8.47]
NK_HAND_L, NK_HAND_R = lw(NK_F, NK_YAW, [-0.4, 0.05, -0.86]), lw(NK_F, NK_YAW, [0.4, 0.05, -0.86])
NK_HAND_UP = [-0.04, 0.8, -8.08]
LX_LOOK = [-0.25, -8.42]
LX_SH, LX_HD = [-0.42, 0.53, -8.21], [-0.06, 0.58, -8.19]
BR_K = [-1.68, 0.3, -9.62]
BRY = yaw_to(BR_K, SH4)
BR_FLOOR, BR_UP = lw(BR_K, BRY, [0.0, 0.05, 0.36]), lw(BR_K, BRY, [0.08, 0.72, 0.3])
held = [dict(p="powder", who="linhao", side="R", t0=D(b["S03"]), t1=SPILL_T, off=[0, 0.026, 0]),
        dict(p="shard", who="chenyu", side="R", t0=D(tMencium + 0.33), t1=D(tIa - 0.25), off=[0, 0.0, 0.02], rest=PICK, restFrom=D(b["S03"]), restYaw=40),
        dict(p="shard", who="chenyu", side="R", t0=1e9, t1=1e9, rest=[PICK[0] - 0.05, PICK[1], PICK[2] + 0.06], restFrom=D(tIa - 0.25), restYaw=70),
        dict(p="pill", who="chenyu", side="R", t0=D(tKeluar + 0.55), t1=D(tIni + 0.75), off=[0, 0.038, 0.012]),
        dict(p="shard", who="bibirong", side="R", t0=D(tMemunguti + 0.45), t1=D(tPara), off=[0, 0.0, 0.02])]
eps4 = dict(teaTable=dict(at=TT, yaw=0), held=held, spill=dict(t=SPILL_T, at=LHL([0.16, 0.9, 0.36])))

chars = {}
# ---- Nenek: (recap) seated, grips Chen Yu ... (dark) ... on the floor, lips turning blue; Chen Yu gives her a pill; Lin Xue lifts her hand ----
SITK = dict(facing=0, sit=1, sitH=0.5)
LIEK = dict(facing=NK_YAW, lie=1, look=0.55, bendMax=0)
chars["nenek"] = [
    K(0, SEAT, "rest", "worried", -6, talk=True, holdL=G_NK1, **SITK),
    K(tLampu, SEAT, "rest", "shocked", 0, holdL=G_NK1, **SITK),
    K(b["S03"], NK_F, "rest", "faint_blue", 0, cut=True, holdL=NK_HAND_L, holdR=NK_HAND_R, **LIEK),
    K(tLX3 + 0.25, NK_F, "rest", "faint_blue", 0, holdL=NK_HAND_L, holdR=NK_HAND_UP, **LIEK),
]
# ---- Chen Yu ----
CK = dict(kneel=1, bendMax=1.8)
chars["chenyu"] = [
    K(0, CY_N, "idle", "shocked", 0, faceTo=G_CY1, bendMax=1.0, holdR=G_CY1),
    K(b["S03"], CY_K, "worried", "shocked", 0, cut=True, faceTo=NK_HEAD, **CK),
    K(tSemua + 0.2, CY_K, "worried", "shocked", 0, faceTo="linhao", **CK),
    K(tLX, CY_K, "idle", "worried", 0, faceTo=NK_HEAD, **CK),
    K(tChen, CY_K, "idle", "worried", 0, faceTo=NK_HEAD, holdR=[PICK[0], PICK[1] + 0.048, PICK[2]], **CK),
    K(tMencium + 0.35, CY_K, "idle", "worried", -2, faceTo=NK_HEAD, holdR=CYL([0.1, 0.75, 0.3]), **CK),
    K(tMencium + 0.8, CY_K, "idle", "worried", -3, faceTo=NK_HEAD, holdR=CY_NOSE, **CK),
    K(tRacun, CY_K, "idle", "worried", 0, faceTo=NK_HEAD, talk=True, **CK),
    K(tRacun2, CY_K, "idle", "side_eye_flat", 0, faceTo=NK_HEAD, talk=True, **CK),
    K(tIa - 0.6, CY_K, "idle", "worried", 0, faceTo=NK_HEAD, holdR=[PICK[0] - 0.05, PICK[1] + 0.048, PICK[2] + 0.06], **CK),
    K(tKeluar, CY_K, "idle", "worried", 0, faceTo=NK_HEAD, holdR=CY_CHEST, **CK),
    K(tPil - 0.3, CY_K, "idle", "worried", 0, faceTo=NK_HEAD, holdR=CY_SHOW, **CK),
    K(tPil2, CY_K, "idle", "worried", 0, faceTo=NK_HEAD, talk=True, holdR=CY_SHOW, **CK),
    K(tIni, CY_K, "idle", "worried", 0, faceTo=NK_HEAD, talk=True, holdR=NK_MOUTH, **CK),
    K(tIni2, CY_K, "idle", "worried", 0, faceTo="linxue", talk=True, **CK),
    K(tLX3, CY_K, "idle", "worried", 0, faceTo=NK_HEAD, **CK),
    K(tSekarang + 0.4, CY_K, "idle", "calm", 0, faceTo="linxue", **CK),
    K(tPara, CY_K, "idle", "worried", 0, faceTo="linhao", **CK),
    K(tChen2, CY_K, "idle", "worried", 0, faceTo="linhao", **CK),
    K(tChen3, CY_K, "idle", "shocked", 0, faceTo="linhao", **CK),
]
# ---- Lin Xue ----
chars["linxue"] = [
    K(0, LX_C, "worried", "worried", 0, faceTo="nenek"),
    K(b["S03"], LX_D, "worried", "shocked", 0, cut=True, faceTo=NK_HEAD),
    K(tSemua + 0.1, LX_D, "worried", "shocked", 0, faceTo="linhao"),
    K(tBerlari - 0.1, LX_K, "worried", "worried", 0, faceTo=LX_LOOK, **W(LX_D, 0.4)),
    K(tBerlari + 0.35, LX_K, "worried", "worried", 0, faceTo=LX_LOOK, kneel=1, bendMax=1.4, holdL=LX_SH, holdR=LX_HD),
    K(tBibir, LX_K, "worried", "worried", -4, faceTo=LX_LOOK, kneel=1, bendMax=1.4, holdL=LX_SH, holdR=LX_HD),
    K(tIni2, LX_K, "worried", "worried", 0, faceTo=LX_LOOK, kneel=1, bendMax=1.4, holdL=LX_SH),
    K(tLX3, LX_K, "worried", "worried", 0, faceTo=LX_LOOK, kneel=1, bendMax=0.7, holdR=[NK_HAND_UP[0] + 0.01, NK_HAND_UP[1] + 0.04, NK_HAND_UP[2] + 0.01], holdL=[NK_HAND_UP[0] - 0.08, NK_HAND_UP[1] - 0.01, NK_HAND_UP[2] + 0.02]),
    K(tNenekSel, LX_K, "worried", "worried", -3, faceTo=LX_LOOK, kneel=1, bendMax=0.7, talk=True, holdR=[NK_HAND_UP[0] + 0.01, NK_HAND_UP[1] + 0.04, NK_HAND_UP[2] + 0.01], holdL=[NK_HAND_UP[0] - 0.08, NK_HAND_UP[1] - 0.01, NK_HAND_UP[2] + 0.02]),
    K(tSekarang, LX_K, "worried", "calm", 0, faceTo=LX_LOOK, kneel=1, bendMax=0.7, talk=True, holdR=[NK_HAND_UP[0] + 0.01, NK_HAND_UP[1] + 0.04, NK_HAND_UP[2] + 0.01], holdL=[NK_HAND_UP[0] - 0.08, NK_HAND_UP[1] - 0.01, NK_HAND_UP[2] + 0.02]),
    K(tPara, LX_K, "worried", "worried", 0, faceTo=LX_LOOK, kneel=1, bendMax=0.7, holdR=[NK_HAND_UP[0] + 0.01, NK_HAND_UP[1] + 0.04, NK_HAND_UP[2] + 0.01], holdL=[NK_HAND_UP[0] - 0.08, NK_HAND_UP[1] - 0.01, NK_HAND_UP[2] + 0.02]),
]
# ---- Lin Hao: white powder in his palm ... grabbed ... dragged to the door, shouting back ----
LHK = dict(facing=LHY)
GH = lambda: dict(holdR=ON("linhao", [0.21, 1.2, 0.0]))
S0H = lambda: dict(holdL=ON("linhao", [-0.21, 1.2, 0.0]))
LHY_WP, LHY_DOOR = 125, round(yaw_to(LH_DOOR, CY_K), 1)
chars["linhao"] = [
    K(0, LH_B, "worried", "shocked", 0, faceTo="nenek"),
    K(b["S03"], LH, "idle", "shocked", 0, cut=True, holdR=PALM0, **LHK),
    K(tDi, LH, "idle", "shocked", -3, holdR=PALM1, **LHK),
    K(tBukan, LH, "idle", "shocked", 0, talk=True, tremble=True, holdR=PALM2, **LHK),
    K(tTanganku + 0.4, LH, "worried", "worried", 0, holdR=PALM2, **LHK),
    K(SPILL_T - 0.15, LH, "worried", "shocked", 0, **LHK),
    K(tTangkap + 1.5, LH, "worried", "worried", 0, **LHK),
    K(tPara + 0.07, LH_WP, "worried", "shocked", 0, keepYaw=True, facing=LHY_WP, **W(LH, 1.5)),
    K(tPara + 1.57, LH_DOOR, "worried", "shocked", 0, keepYaw=True, facing=LHY_DOOR, **W(LH_WP, 1.6)),
    K(tPara + 3.2, LH_DOOR, "worried", "shocked", 0, facing=LHY_DOOR, tremble=True),
    K(tChen2, LH_DOOR, "worried", "worried", 0, facing=LHY_DOOR, talk=True),
    K(tAku3, LH_DOOR, "worried", "shocked", 0, facing=LHY_DOOR, talk=True, tremble=True),
    K(tSeseorang, LH_DOOR, "worried", "worried", 0, facing=LHY_DOOR, talk=True),
    K(tChen3, LH_DOOR, "worried", "worried", 0, facing=LHY_DOOR),
]
# ---- General Wei: grabs Lin Hao's arm ("Penjaga! Tangkap dia!") and drags him out with a guard ----
G_GRAB = lw(LH, LHY, [0.62, 0, 0.05]); S0_GRAB = lw(LH, LHY, [-0.62, 0, 0.05])
G_WP, S0_WP = lw(LH_WP, LHY_WP, [0.52, 0, 0.12]), lw(LH_WP, LHY_WP, [-0.62, 0, 0.05])
G_DOOR, S0_DOOR = lw(LH_DOOR, LHY_DOOR, [0.52, 0, 0.12]), lw(LH_DOOR, LHY_DOOR, [-0.62, 0, 0.05])
chars["general"] = [
    K(0, G_A, "rest", "worried", 0, faceTo="nenek"),
    K(b["S03"], G4, "rest", "shocked", 0, cut=True, faceTo=NK_HEAD),
    K(tSemua + 0.3, G4, "rest", "side_eye_flat", 0, faceTo="linhao"),
    K(tJend - 0.2, G_GRAB, "rest", "side_eye_flat", 0, faceTo="linhao", **W(G4, 0.75)),
    K(tCengkeram - 0.25, G_GRAB, "rest", "side_eye_flat", 0, faceTo="linhao", **GH()),
    K(tPenjaga, G_GRAB, "rest", "shocked", 0, faceTo=[GUARD[0][0], GUARD[0][2]], talk=True, **GH()),
    K(tTangkap + 1.3, G_GRAB, "rest", "side_eye_flat", 0, faceTo="linhao", **GH()),
    K(tPara + 0.07, G_WP, "rest", "side_eye_flat", 0, faceTo="linhao", keepYaw=True, **W(G_GRAB, 1.5), **GH()),
    K(tPara + 1.57, G_DOOR, "rest", "side_eye_flat", 0, faceTo="linhao", keepYaw=True, **W(G_WP, 1.6), **GH()),
    K(tPara + 3.2, G_DOOR, "rest", "side_eye_flat", 0, faceTo="linhao", **GH()),
]
# ---- Bibi Rong: (recap) beside Nenek ... after the lights ... walks round behind the chair, kneels and picks up the shards ----
BRB, BRC = [1.65, 0.3, -10.2], [-1.25, 0.3, -10.3]
tBR = tRacun2 + 1.2
chars["bibirong"] = [
    K(0, BR, "rest", "shocked", 0, faceTo="nenek"),
    K(b["S03"], BR4, "rest", "shocked", 0, cut=True, faceTo=NK_HEAD),
    K(tSemua + 0.25, BR4, "rest", "worried", 0, faceTo="linhao"),
    K(tLX, BR4, "rest", "worried", 0, faceTo=NK_HEAD),
    K(tBR, BRB, "rest", "worried", 0, faceTo=BRC, **W(BR4, 1.4)),
    K(tBR + 1.4, BRC, "rest", "worried", 0, faceTo=BR_K, **W(BRB, 2.0)),
    K(tBR + 3.4, BR_K, "rest", "worried", 0, faceTo=SH4, **W(BRC, 0.85)),
    K(tBR + 4.3, BR_K, "rest", "calm", 0, faceTo=SH4, kneel=1, bendMax=1.8),
    K(tMemunguti, BR_K, "rest", "worried", 0, faceTo=SH4, kneel=1, bendMax=1.8, holdR=BR_FLOOR),
    K(tMemunguti + 0.6, BR_K, "rest", "worried", 0, faceTo=SH4, kneel=1, bendMax=1.8, holdR=BR_UP, tremble=True),
    K(tBiar, BR_K, "rest", "calm", 0, faceTo="linxue", kneel=1, talk=True, holdR=BR_UP),
    K(tPara, BR_K, "rest", "side_eye_flat", 0, faceTo="linhao", kneel=1),
    K(tTulis, BR_K, "rest", "side_eye_flat", 0, faceTo=[1.0, -6.56], kneel=1),
]
chars["archer"] = [HIDE(0)]
# ---- guards ----
chars["s0"] = [K(0, GUARD[0], "rest", "side_eye_flat", 0, facing=180), K(b["S03"], GUARD[0], "rest", "shocked", 0, cut=True, faceTo=NK_HEAD),
               K(tTangkap + 0.15, S0_GRAB, "rest", "side_eye_flat", 0, faceTo="linhao", **W(GUARD[0], 1.4)),
               K(tTangkap + 1.6, S0_GRAB, "rest", "side_eye_flat", 0, faceTo="linhao", **S0H()),
               K(tPara + 0.07, S0_WP, "rest", "side_eye_flat", 0, faceTo="linhao", keepYaw=True, **W(S0_GRAB, 1.5), **S0H()),
               K(tPara + 1.57, S0_DOOR, "rest", "side_eye_flat", 0, faceTo="linhao", keepYaw=True, **W(S0_WP, 1.6), **S0H()),
               K(tPara + 3.2, S0_DOOR, "rest", "side_eye_flat", 0, faceTo="linhao", **S0H())]
chars["s1"] = [K(0, GUARD[1], "rest", "side_eye_flat", 0, facing=180), K(b["S03"], GUARD[1], "rest", "shocked", 0, cut=True, faceTo=NK_HEAD),
               K(tSemua + 0.4, GUARD[1], "rest", "side_eye_flat", 0, faceTo="linhao")]

cast = [dict(name="chenyu", outfit="chenyu"), dict(name="linxue", outfit="linxue", scale=0.95), dict(name="nenek", outfit="nenek", scale=0.9),
        dict(name="linhao", outfit="linhao"), dict(name="general", outfit="general", scale=1.08), dict(name="bibirong", outfit="bibirong", scale=0.93),
        dict(name="archer", outfit="archer", scale=0.98)] + [dict(name=f"s{i}", outfit="soldier", traitSeed=40 + i) for i in range(2)]

# ---- shots ----
def S(id, start, end, path, look, fov=44, light="night", ease="easeInOutCubic", focus=None, trans="none", **kw):
    d = dict(id=id, start=round(start, 3), end=round(end, 3), transition_in=trans, lighting=light, fov=fov, path=path, look=look, ease=ease, focus=focus); d.update(kw); return d
ids = list(b.keys()); nxt = {ids[i]: (b[ids[i + 1]] if i + 1 < len(ids) else DURATION) for i in range(len(ids))}
B = lambda k: (b[k], nxt[k])
V3add = lambda a, d: [round(a[0] + d[0], 3), round(a[1] + d[1], 3), round(a[2] + d[2], 3)]
def face_cam(pos, yaw, off, d, h):
    r = math.radians(yaw + off); return [round(pos[0] + d * math.sin(r), 3), h, round(pos[2] + d * math.cos(r), 3)]
def orbit(tgt, ang, d, dy=0.0):
    r = math.radians(ang); return [round(tgt[0] + d * math.sin(r), 3), round(tgt[1] + dy, 3), round(tgt[2] + d * math.cos(r), 3)]
LHH = [LH[0], 1.68, LH[2]]; LHD_H = [LH_DOOR[0], 1.68, LH_DOOR[2]]
CYH = CYL([0, 1.15, 0.05]); LXH = lw(LX_K, yaw_to(LX_K, [LX_LOOK[0], 0, LX_LOOK[1]]), [0, 0.95, 0.15]); BRH = lw(BR_K, BRY, [0, 1.02, 0.12])
GY = yaw_to(G_GRAB, LH); BOX = [1.0, 1.16, -6.56]
shots = [
    S("S01", *B("S01"), [orbit([-0.38, 1.5, -9.05], 38, 2.7, 0.2), orbit([-0.38, 1.5, -9.05], 36, 2.45, 0.18)], [[-0.38, 1.5, -9.05], [-0.38, 1.5, -9.05]], 42, focus=2.6, note="recap: Nenek grips Chen Yu's arm"),
    S("S02", *B("S02"), [[0.6, 2.5, -6.2], [0.55, 2.45, -6.4]], [[0.0, 1.2, -9.0], [0.0, 1.15, -9.0]], 48, focus=2.8, note="the lamps go out ... a cup shatters in the dark"),
    S("S03", *B("S03"), [[2.4, 3.0, -6.3], [2.2, 2.75, -6.55]], [[-0.15, 0.55, -8.45], [-0.15, 0.55, -8.45]], 50, focus=3.0, note="the lamps come back on"),
    S("S04", *B("S04"), [LHL([-1.35, 1.95, -0.9]), LHL([-1.25, 1.9, -0.8])], [[0.5, 1.15, -8.4], [0.4, 1.2, -8.3]], 44, focus=3.2, note="every eye turns to one man (over Lin Hao's shoulder)"),
    S("S05", *B("S05"), [face_cam(LH, LHY, 20, 2.45, 1.62), face_cam(LH, LHY, 17, 2.2, 1.6)], [LHL([-0.3, 1.15, 0]), LHL([-0.25, 1.2, 0])], 42, focus="linhao", note="Lin Hao beside the tea table"),
    S("S06", *B("S06"), [LHL([0.28, 1.5, 1.0]), LHL([0.22, 1.45, 0.85])], [PALM1, PALM1], 34, focus=0.85, note="white powder in his palm"),
    S("S07", *B("S07"), [face_cam(LH, LHY, 18, 2.0, 1.72), face_cam(LH, LHY, 14, 1.8, 1.72)], [LHH, LHH], 54, focus="linhao", note="'It wasn't me!'"),
    S("S08", *B("S08"), [LHL([0.45, 1.6, 2.7]), LHL([0.4, 1.6, 2.5])], [LHL([0.35, 1.3, 0]), LHL([0.35, 1.3, 0])], 44, focus=2.5, note="General Wei grabs his arm"),
    S("S09", *B("S09"), [face_cam(G_GRAB, GY, 48, 2.3, 1.8), face_cam(G_GRAB, GY, 44, 2.1, 1.8)], [[G_GRAB[0], 1.75, G_GRAB[2]], [G_GRAB[0], 1.75, G_GRAB[2]]], 40, focus="general", note="'Guards! Seize him!'"),
    S("S10", *B("S10"), [[-1.4, 1.3, -9.15], [-1.3, 0.98, -9.1]], [[-0.3, 1.4, -7.55], [-0.28, 1.0, -8.05]], 50, focus=1.6, note="Lin Xue runs to Nenek (low, so her bowed face shows)"),
    S("S11", *B("S11"), [[0.1, 1.6, -8.58], [0.14, 1.45, -8.55]], [NK_HEAD, NK_HEAD], 36, focus=1.05, note="her lips turn blue, her breath fades (from above, face upright)"),
    S("S12", *B("S12"), [[1.6, 1.4, -7.55], [1.5, 1.35, -7.7]], [CYL([0.05, 0.75, 0.15]), CYH], 54, focus="chenyu", note="Chen Yu smells the shard"),
    S("S13", *B("S13"), [[0.4, 1.62, -7.42], [0.48, 1.6, -7.55]], [CYH, CYH], 44, focus="chenyu", note="'Black Flower poison. The Black Arrow's poison.'"),
    S("S14", *B("S14"), [[1.6, 1.5, -7.7], [1.5, 1.45, -7.85]], [CYL([0, 0.85, 0.2]), CYL([0.05, 0.92, 0.3])], 52, focus="chenyu", note="he takes a pill from his robe"),
    S("S15", *B("S15"), [V3add(CY_SHOW, [0.55, 0.2, 0.75]), V3add(CY_SHOW, [0.45, 0.17, 0.62])], [V3add(CY_SHOW, [0, 0.04, 0]), V3add(CY_SHOW, [0, 0.04, 0])], 30, focus=0.85, note="the palace pill"),
    S("S16", *B("S16"), [[1.45, 1.6, -7.25], [1.35, 1.5, -7.4]], [[0.65, 0.7, -8.5], [0.65, 0.7, -8.5]], 52, focus=1.6, note="'This won't cure her... only holds the poison three days'"),
    S("S17", *B("S17"), [[0.2, 1.2, -9.1], [0.15, 1.15, -9.0]], [[-0.14, 1.02, -8.02], [-0.18, 1.08, -8.04]], 46, focus=1.1, note="Lin Xue holds Nenek's cold hand (from Nenek's side)"),
    S("S18", *B("S18"), [[-1.0, 0.95, -9.45], [-0.95, 0.95, -9.35]], [[-0.26, 1.1, -8.2], [-0.26, 1.1, -8.2]], 44, focus="linxue", note="'Now it's our turn to save you' (low, so her bowed face shows)"),
    S("S19", *B("S19"), [lw(BR_K, BRY, [-1.3, 0.85, 1.7]), lw(BR_K, BRY, [-1.15, 0.82, 1.55])], [lw(BR_K, BRY, [0.05, 0.5, 0.25]), lw(BR_K, BRY, [0.05, 0.55, 0.25])], 50, focus=1.9, note="in the corner Bibi Rong picks up the shards"),
    S("S20", *B("S20"), [face_cam(BR_K, BRY, -30, 1.55, 1.35), face_cam(BR_K, BRY, -27, 1.4, 1.35)], [BRH, BRH], 58, focus="bibirong", note="'Let me clean it up, Miss'"),
    S("S21", *B("S21"), [[1.4, 2.3, -5.2], [1.2, 2.2, -5.1]], [[-2.1, 1.2, -7.2], [-1.0, 1.3, -5.6]], 48, focus=2.8, note="the guards drag Lin Hao out"),
    S("S22", *B("S22"), [[0.35, 1.7, -7.3], [0.3, 1.7, -7.0]], [LHD_H, LHD_H], 54, focus=2.0, note="at the door he struggles"),
    S("S23", *B("S23"), [face_cam(LH_DOOR, LHY_DOOR, 8, 2.1, 1.72), face_cam(LH_DOOR, LHY_DOOR, 6, 1.9, 1.72)], [LHD_H, LHD_H], 54, focus="linhao", note="'Chen Yu! Listen to me!'"),
    S("S24", *B("S24"), [face_cam(LH_DOOR, LHY_DOOR, -6, 1.75, 1.7), face_cam(LH_DOOR, LHY_DOOR, -6, 1.35, 1.7)], [LHD_H, LHD_H], 54, focus="linhao", note="'I was framed!'"),
    S("S25", *B("S25"), [face_cam(CY_K, yaw_to(CY_K, LH_DOOR), 0, 1.45, 1.5), face_cam(CY_K, yaw_to(CY_K, LH_DOOR), 0, 1.25, 1.5)], [CYH, CYH], 52, focus="chenyu", note="Chen Yu freezes"),
    S("S26", *B("S26"), [[1.65, 1.45, -5.75], [1.35, 1.35, -5.95]], [BOX, BOX], 34, focus=0.8, note="the wooden box ... holds the Dragon Seal"),
    S("S27", *B("S27"), [[0.6, 1.9, -7.6], [0.55, 1.85, -7.4]], [LHD_H, LHD_H], 44, focus=2.4, note="who sent Lin Hao?"),
    S("S28", *B("S28"), [[0.45, 1.25, -5.85], [0.6, 1.2, -5.95]], [BOX, BOX], 34, focus=0.9, note="what is really inside the box? (low)"),
    S("S29", *B("S29"), [face_cam(BR_K, yaw_to(BR_K, [1.0, 0.3, -6.56]), -25, 1.5, 1.35), face_cam(BR_K, yaw_to(BR_K, [1.0, 0.3, -6.56]), -22, 1.35, 1.35)], [BRH, BRH], 56, focus="bibirong", note="Bibi Rong's sidelong glance at the box"),
    S("S30", *B("S30"), [[0.2, 3.3, -6.3], [0.1, 4.4, -5.9]], [[-0.2, 0.6, -8.45], [-0.2, 0.5, -8.4]], 52, focus=3.2, ease="easeOutCubic", note="crane up: answer in Episode 5"),
]

F = lambda t, n, db=0: dict(t=round(t, 3), sfx=n, db=db)
SFX = [F(0.0, "whoosh_deep", -4), F(tSaat, "heart", -8), F(tLampu - 0.3, "lantern_creak", -8), F(tPadam, "whoosh_deep", -2), F(SHAT_T, "glass", 0), F(SHAT_T + 0.05, "impact", -10),
       F(tDan + 0.4, "impact", -6), F(tKembali, "whoosh_soft", -6), F(tMenyala, "chime", -14), F(tSemua, "riser", -10), F(tLH, "heart", -6), F(tBubuk, "sparkle", -10), F(tPutih, "heart", -4),
       F(tBukan, "whoosh_fast", -8), F(tJend, "step_wood", -10), F(tJend + 0.35, "step_wood", -12), F(tCengkeram, "swing", -6), F(tPenjaga, "whoosh_deep", -6), F(SPILL_T, "hiss", -16),
       F(tTangkap + 0.4, "step_wood", -12), F(tTangkap + 0.9, "step_wood", -14), F(tBerlari, "step_wood", -10), F(tBerlari + 0.35, "step_wood", -10), F(tBerlari + 0.7, "step_wood", -12),
       F(tBibir, "heart", -4), F(tNapas, "heart", -6), F(tNapas + 1.0, "heart", -10), F(tMencium + 0.4, "knock_hollow", -18), F(tRacun, "riser", -10), F(tRacun2, "whoosh_deep", -6),
       F(tPil, "sparkle", -6), F(tPil2, "chime", -12), F(tIni + 0.7, "heart", -8), F(tTiga, "heart", -4), F(tLX3, "whoosh_soft", -12), F(tSekarang, "chime", -14),
       F(tMemunguti + 0.3, "knock_hollow", -16), F(tMemunguti + 0.9, "knock_hollow", -18), F(tPara, "whoosh_fast", -6), F(tPara + 0.3, "step_wood", -8), F(tPara + 0.8, "step_wood", -8),
       F(tPara + 1.3, "step_wood", -10), F(tMeronta, "swing", -8), F(tChen2, "whoosh_deep", -6), F(tDijebak, "impact", -6), F(tSeseorang, "riser", -10), F(tBeku, "heart", -2),
       F(tKotak, "whoosh_deep", -6), F(tSegel, "sparkle", -4), F(tSiapa, "whoosh_fast", -6), F(tTulis, "heart", -8), F(tJawab, "riser", -8),
       F(tSubscribe, "pop", -2), F(END_CARD, "ding", -2), F(END_CARD + 0.15, "chime", -4), F(END_CARD + 1.35, "ding", -8)]

keywords = {"nenek": "bahaya", "pemimpin": "bahaya", "panah": "ancaman", "hitam": "bahaya", "padam": "ancaman", "tergeletak": "ancaman", "menyala": "info", "lin": "info", "hao": "info",
            "teh": "bahaya", "bubuk": "bahaya", "putih": "bahaya", "bukan": "emosi", "jenderal": "info", "tangkap": "ancaman", "memangku": "emosi", "membiru": "bahaya", "pelan": "ancaman",
            "racun": "bahaya", "bunga": "bahaya", "pil": "harapan", "istana": "harapan", "menyembuhkan": "harapan", "tiga": "ancaman", "hari": "ancaman", "dingin": "info",
            "menyelamatkan": "harapan", "suamiku": "emosi", "giliran": "emosi", "bibi": "info", "rong": "info", "gemetar": "bahaya", "bersihkan": "info", "menyeret": "ancaman",
            "meronta": "ancaman", "iri": "emosi", "pembunuh": "ancaman", "dijebak": "bahaya", "seseorang": "bahaya", "menukar": "bahaya", "kotak": "emosi", "membeku": "info",
            "segel": "emosi", "naga": "emosi", "komentar": "info", "episode": "emosi", "subscribe": "harapan", "notifikasi": "harapan"}
overlays = [dict(type="recap", t0=0.0, t1=D(b["S03"] - 0.1), text="SEBELUMNYA…"), dict(type="badge", t0=D(b["S03"] + 0.3), t1=D(b["S05"]), text="EPS 4"),
            dict(type="end", t0=END_CARD, t1=DURATION + 1, text="EPISODE 5", sub="SEGERA", y=0.2)]
story = dict(fps=60, width=1080, height=1920, duration=DURATION, charMode="3d", capStyle="phrase", cap=dict(scale=0.8, cx=0.5, cy=0.5),
    keywords=keywords, words=words, cast=cast, chars=chars, shots=shots,
    box=[dict(t=0, mode="table")], boxRest=[1.0, 1.08, -6.56], seal=dict(open=-6.0), sealLightI=0,
    arrow=arrow, letter=letter, tea=tea, pin=pin, sword=sword, wrist=dict(seg=3, ang=-0.75, scratch=-1), eps4=eps4,
    blackout=dict(off=D(tLampu + 0.05), dark=D(tPadam + 0.15), on=D(tKembali - 0.05)), shatter=dict(t=SHAT_T, at=SH4),
    recap=[0.0, D(b["S02"])], cool=[[D(tPadam), D(b["S03"]), 0.65], [D(tRacun), D(tIa), 0.3]],
    overlays=overlays, gateOpen=-10, shakes=[[SHAT_T, 0.01, 0.25], [tDijebak, 0.008, 0.3], [tBeku, 0.006, 0.3]], blinks=[round(x * 3.1 + 1.3, 2) for x in range(30)],
    sfx=SFX, music=dict(bpm=64, root=50, mood="tense"))
json.dump(story, open(os.path.join(HERE, "shots.json"), "w"), indent=1)
print("G_WP", G_WP, "S0_WP", S0_WP); print("shots", len(shots), "words", len(words), "dur", DURATION, "G_GRAB", G_GRAB, "S0_GRAB", S0_GRAB, "G_DOOR", G_DOOR, "S0_DOOR", S0_DOOR, "LHY_DOOR", LHY_DOOR)
