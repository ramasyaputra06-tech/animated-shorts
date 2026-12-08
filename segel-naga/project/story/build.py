"""Builds story/shots.json for "Segel Naga" Eps 3 ("Rahasia Nenek"), Chinese-drama style, Indonesian VO (the user's ElevenLabs voice).
Word times come from <workdir>/vo/words.json (forced alignment of vo/script.txt). Run: python3 story/build.py
Eps 1 = build_eps1.py (?ep=1), Eps 2 = build_eps2.py (?ep=2)."""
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
tDan, tNenek1, tLX, tMenyodor, tNenekQ, tAula, tLH, tMundur, tJend, tHunus, tPedang = T("Dan"), T("Nenek"), T("Lin"), T("menyodorkan"), T("Nenek", 2), T("Aula"), T("Lin", 2), T("mundur"), T("Jenderal"), T("menghunus"), T("pedangnya")
tNenekLet, tLetak, tYa, tEmpat, tLalu1, tKelompok, tAku, tTapi1, tChen, tTiga, tMereka = T("Nenek", 3), T("meletakkan"), T("Ya"), T("Empat"), T("lalu"), T("Kelompok"), T("Aku", 1, 25), T("Tapi"), T("Chen"), T("Tiga"), T("Mereka")
tTapi2, tKau, tLalu2, tLXterpaku, tPernik, tLaluKenapa, tKarena, tMata, tAda, tBibi, tDatang, tTeh, tMinum, tTangan = T("Tapi", 2), T("Kau"), T("Lalu", 1, 41), T("Lin", 1, 45.9), T("Pernikahannya"), T("Lalu", 1, 50.5), T("Karena"), T("mata-mata"), T("ada", 1, 54), T("Bibi"), T("datang"), T("teh"), T("Minum"), T("Tangan")
tNenekMinum, tTeguk, tMenarik, tLengan, tDengar, tTiba, tLampu, tPadam, tGelap, tCangkir, tSaat, tMenyala, tNenekLantai, tSiapa, tTulis, tJawab, tSubscribe = T("Nenek", 1, 62.5), T("meneguknya"), T("menarik"), T("lengan"), T("Dengar"), T("Tiba-tiba"), T("lampu"), T("padam"), T("Gelap"), T("cangkir", 1, 72), T("Saat"), T("menyala"), T("Nenek", 1, 74), T("Siapa"), T("Tulis"), T("Jawabannya"), T("Subscribe")

# ---- places (hall floor y 0.3) ----
SEAT = [0, 0.8, -9.4]                                   # Nenek seated (seat top 0.8), facing the hall (+z)
LX_A, LX_B, LX_C = [0.62, 0.3, -7.95], [0.62, 0.3, -8.3], [-1.3, 0.3, -8.25]   # Lin Xue: recap spot / offering the pin / beside Chen Yu after the cut at "Lalu aku"
CY_A, CY_N = [-0.7, 0.3, -7.85], [-0.75, 0.3, -8.72]    # Chen Yu: listening / beside Nenek's chair (she grabs his arm)
LH_A, LH_B = [-1.9, 0.3, -7.95], [-2.2, 0.3, -7.65]     # Lin Hao: steps back one pace
G_A = [2.65, 0.3, -6.85]                                # General Wei (right of the gift table)
BR_FROM, BR = [2.25, 0.3, -8.45], [0.62, 0.3, -8.7]     # Bibi Rong: from the kitchen side to Nenek's right
HIT = [1.0, 1.2, -6.42]                                 # recap: the arrow strikes the box
ARCH = [-1.2, round(gate_roof_y(-1.2, 13.5), 3), 13.5]; ARCH_YAW = round(yaw_to(ARCH, HIT), 2)
# after the lights come back on
NK_F, NK_YAW = [-0.8, 0.3, -8.42], -90                  # Nenek lying on the floor in front of her chair: feet at NK_F, head towards +x
CY_K = [1.02, 0.3, -8.98]                                # Chen Yu kneels by her
LX_D, BR_D, G_D, LH_D = [-1.5, 0.3, -8.15], [1.6, 0.3, -7.95], [2.2, 0.3, -7.6], [-2.2, 0.3, -7.65]
SHARD_AT = lw(NK_F, NK_YAW, [-0.38, 0, -0.62])          # the cup fell from her left hand side

def K(t, at, pose="idle", face="smug", tilt=0, **kw):
    d = dict(t=round(t, 3), at=at, pose=pose, face=face, tilt=tilt); d.update(kw); return d
HIDE = lambda t: dict(t=round(t, 3), at=[0, -50, 0], hide=True, pose="idle", face="smug", tilt=0)
W = lambda frm, dur: {"from": frm, "dur": dur}
D = lambda t: round(t, 3)

# shot boundaries (cuts on the voice)
b = dict(S01=0, S02=1.65, S03=tDan, S05=tLX, S06=tNenekQ, S07=tAula, S08=tLH, S09=tJend, S10=tNenekLet, S11=tYa, S12=tEmpat, S13=tKelompok, S14=tAku, S15=tChen,
         S16=tMereka, S17=tTapi2, S18=tKau, S19=tLalu2, S20=tLXterpaku, S21=tPernik, S22=tLaluKenapa, S23=tKarena, S24=tAda, S25=tBibi, S26=tTeh, S27=tTangan,
         S28=tNenekMinum, S29=tMenarik, S30=tDengar, S31=tTiba, S32=tGelap, S33=tSaat, S34=tSiapa, S35=tTulis, S36=tJawab)

# ---- props ----
T_REL, T_HIT = 1.05, 2.35
arrow = dict(hit=HIT, embed=0.045, arc=0.12, tRel=T_REL, tHit=T_HIT, draw=0.2, nock=[0.04, 1.12, 0.34], drawLen=0.34, warp=[[T_REL, 0.0], [T_HIT, 1.0]],
             lay=dict(t=D(b["S03"]), tip=[0.78, 1.0855, -6.85], dir=[-1, 0, 0]))
letter = dict(t0=D(b["S03"]), t1=D(b["S03"]))        # (the letter was taken off the arrow in Eps 2)
POUR = [D(tTeh + 0.12), D(tTeh + 1.2)]
LAP, LOW, MOUTH, LAP_R = [0, 0.6, 0.38], [0, 0.5, 0.42], [0, 0.97, 0.3], [0.1, 0.55, 0.4]
tea = dict(carry=[0.24, 0.92, 0.22], cupFrom=-1, cupYaw=0, pour=POUR, tremble=[[D(tMenyodor + 0.1), D(tAula + 0.3)]],
           cupK=[dict(t=0, l=LAP), dict(t=D(tLetak), l=LOW, dur=1.0),
                 dict(t=D(tNenekMinum), l=MOUTH, dur=0.45), dict(t=D(tNenekMinum + 0.45), l=MOUTH, tilt=0.95, dur=0.45),
                 dict(t=D(tNenekMinum + 1.05), l=[0, 0.9, 0.32], tilt=0, dur=0.35), dict(t=D(tMenarik - 0.25), l=LAP_R, dur=0.5)],
           drunk=D(tNenekMinum + 0.9), oneHand=D(tMenarik), shatter=D(tCangkir))
LXY_B = yaw_to(LX_B, SEAT)
PIN_HOLD, PIN_OUT = lw(LX_B, LXY_B, [0.1, 1.2, 0.3]), lw(LX_B, LXY_B, [0.12, 1.26, 0.37])
pin = {"rest": [0, -9, 0], "restYaw": 0, "pick": -1, "from": D(b["S03"]), "to": D(b["S19"]), "heldPitch": 0.0, "heldYaw": 0.0, "glints": []}
sword = dict(k=[[0, "sheath"], [D(tHunus - 0.05), "draw"], [D(tYa + 0.2), "low", 0, 0.8], [D(b["S33"]), "up", 1]], glint=D(tHunus + 1.0), up=dict(g=[0.24, 1.16, 0.36], d=[0.45, 0.78, 0.45]))
# Chen Yu's hand / Nenek's grip on his wrist (she pulls him closer on "lengan")
G_CY0, G_NK0 = [-0.36, 1.46, -9.06], [-0.42, 1.47, -9.0]
G_CY1, G_NK1 = [-0.3, 1.45, -9.12], [-0.36, 1.46, -9.06]

chars = {}
# ---- Nenek: seated with her tea cup ... drinks ... grabs Chen Yu's arm ... (blackout) ... on the floor ----
NK_HAND_L, NK_HAND_R = lw(NK_F, NK_YAW, [-0.4, 0.05, -0.86]), lw(NK_F, NK_YAW, [0.4, 0.05, -0.86])
SITK = dict(facing=0, sit=1, sitH=0.5)
chars["nenek"] = [
    K(0, SEAT, "rest", "side_eye_flat", 0, **SITK),
    K(tMenyodor, SEAT, "rest", "worried", -2, **SITK),
    K(tAula, SEAT, "rest", "calm", 0, **SITK),
    K(tYa, SEAT, "rest", "calm", 2, talk=True, **SITK),
    K(tEmpat, SEAT, "rest", "worried", 0, talk=True, **SITK),
    K(tChen, SEAT, "rest", "calm", 0, **SITK),
    K(tMereka, SEAT, "rest", "worried", -3, talk=True, **SITK),
    K(tLXterpaku, SEAT, "rest", "calm", 0, **SITK),
    K(tKarena, SEAT, "rest", "side_eye_flat", 0, talk=True, **SITK),
    K(tBibi, SEAT, "rest", "calm", 0, **SITK),
    K(tNenekMinum, SEAT, "rest", "calm", 0, **SITK),
    K(tMenarik, SEAT, "rest", "worried", -4, holdL=G_NK0, **SITK),
    K(tLengan, SEAT, "rest", "worried", -6, holdL=G_NK0, **SITK),
    K(tDengar, SEAT, "rest", "worried", -6, talk=True, holdL=G_NK0, **SITK),
    K(tTiba, SEAT, "rest", "shocked", 0, holdL=G_NK0, **SITK),
    K(b["S33"], NK_F, "rest", "faint", 0, cut=True, facing=NK_YAW, lie=1, look=0.55, bendMax=0, holdL=NK_HAND_L, holdR=NK_HAND_R),
]
# ---- Lin Xue: offers the pin ... after the cut stands back ... shocked by the body ----
chars["linxue"] = [
    K(0, LX_A, "idle", "side_eye_flat", 0, faceTo="nenek", holdR=lw(LX_A, yaw_to(LX_A, SEAT), [0.1, 1.2, 0.3])),
    K(tMenyodor - 0.25, LX_B, "idle", "side_eye_flat", 0, faceTo="nenek", holdR=PIN_HOLD, **W(LX_A, 0.6)),
    K(tMenyodor + 0.4, LX_B, "idle", "side_eye_flat", 0, faceTo="nenek", holdR=PIN_OUT),
    K(tNenekQ, LX_B, "idle", "worried", 0, faceTo="nenek", holdR=PIN_OUT, talk=True),
    K(tAula, LX_B, "idle", "worried", 0, faceTo="nenek", holdR=PIN_OUT),
    K(tYa + 0.3, LX_B, "idle", "shocked", 0, faceTo="nenek", holdR=PIN_HOLD),
    K(tEmpat, LX_B, "idle", "shocked", -2, faceTo="nenek", holdR=PIN_HOLD),
    K(b["S19"], LX_C, "worried", "worried", 0, cut=True, faceTo="nenek"),
    K(tLXterpaku, LX_C, "worried", "shocked", 0, faceTo="chenyu"),
    K(tPernik + 1.2, LX_C, "worried", "worried", -4, faceTo="chenyu"),
    K(tLaluKenapa, LX_C, "idle", "worried", 0, faceTo="nenek", talk=True),
    K(tKarena, LX_C, "idle", "worried", 0, faceTo="nenek"),
    K(tBibi, LX_C, "idle", "calm", 0, faceTo="bibirong"),
    K(tNenekMinum, LX_C, "idle", "calm", 0, faceTo="nenek"),
    K(tMenarik, LX_C, "worried", "worried", 0, faceTo="nenek"),
    K(b["S33"], LX_D, "worried", "shocked", 0, cut=True, faceTo=[0.0, -8.45]),
]
# ---- Chen Yu ----
chars["chenyu"] = [
    K(0, CY_A, "idle", "worried", 0, faceTo="nenek"),
    K(tMenyodor, CY_A, "idle", "worried", 0, faceTo="linxue"),
    K(tNenekQ, CY_A, "idle", "worried", 0, faceTo="nenek"),
    K(tYa, CY_A, "worried", "shocked", 0, faceTo="nenek"),
    K(tChen, CY_A, "idle", "worried", -3, faceTo="nenek"),
    K(tTiga, CY_A, "idle", "worried", -4, faceTo="nenek", talk=True),
    K(tMereka, CY_A, "worried", "shocked", 0, faceTo="nenek"),
    K(tTapi2 + 0.8, CY_A, "idle", "worried", 4, faceTo="nenek"),
    K(tPernik, CY_A, "idle", "worried", 0, faceTo="linxue"),
    K(tLaluKenapa, CY_A, "idle", "worried", 0, faceTo="nenek"),
    K(tBibi + 0.1, CY_N, "idle", "worried", 0, faceTo="nenek", **W(CY_A, 1.15)),
    K(tBibi + 1.3, CY_N, "idle", "calm", 0, faceTo="nenek"),
    K(tMenarik - 0.3, CY_N, "idle", "worried", 0, faceTo=G_CY0, bendMax=1.0, holdR=G_CY0),
    K(tLengan, CY_N, "idle", "shocked", -4, faceTo=G_CY1, bendMax=1.0, holdR=G_CY1),
    K(tTiba, CY_N, "idle", "shocked", 0, faceTo=G_CY1, bendMax=1.0, holdR=G_CY1),
    K(b["S33"], CY_K, "worried", "shocked", 0, cut=True, faceTo=[0.45, -8.42], kneel=1),
]
# ---- Lin Hao: one step back (keeps facing Nenek) ----
chars["linhao"] = [
    K(0, LH_A, "hip", "side_eye_flat", 0, faceTo="nenek"),
    K(tMundur - 0.6, LH_A, "worried", "shocked", 0, faceTo="nenek"),
    K(tMundur + 0.15, LH_B, "worried", "shocked", 0, faceTo="nenek", keepYaw=True, **W(LH_A, 0.6)),
    K(tKelompok, LH_B, "worried", "worried", 0, faceTo="nenek", tremble=True),
    K(tAku, LH_B, "worried", "shocked", 0, faceTo="nenek"),
    K(tMata + 0.3, LH_B, "idle", "side_eye_flat", 0, faceTo="nenek"),
    K(tBibi, LH_B, "idle", "side_eye_flat", 0, faceTo="bibirong"),
    K(b["S33"], LH_D, "worried", "shocked", 0, cut=True, faceTo=[0.0, -8.45], tremble=True),
]
# ---- General Wei: draws his jian ----
chars["general"] = [
    K(0, G_A, "rest", "side_eye_flat", 0, faceTo="nenek"),
    K(tHunus - 0.1, G_A, "rest", "shocked", 0, faceTo="nenek"),
    K(tHunus + 1.2, G_A, "rest", "side_eye_flat", -2, faceTo="nenek"),
    K(tYa, G_A, "rest", "worried", 0, faceTo="nenek"),
    K(tBibi, G_A, "rest", "side_eye_flat", 0, faceTo="bibirong"),
    K(tNenekMinum, G_A, "rest", "side_eye_flat", 0, faceTo="nenek"),
    K(b["S33"], G_D, "rest", "shocked", 0, cut=True, faceTo=[0.0, -8.45]),
]
# ---- Bibi Rong: brings warm tea, pours, stays ----
chars["bibirong"] = [
    HIDE(0),
    K(tBibi, BR, "rest", "calm", 0, faceTo="nenek", **W(BR_FROM, 1.55)),
    K(tBibi + 1.55, BR, "rest", "calm", 0, faceTo="nenek"),
    K(tMinum, BR, "rest", "closed_happy", 2, faceTo="nenek", talk=True),
    K(tTangan, BR, "rest", "worried", 0, faceTo="nenek", talk=True),
    K(tNenekMinum, BR, "rest", "calm", 0, faceTo="nenek"),
    K(tTiba, BR, "rest", "shocked", 0, faceTo="nenek"),
    K(b["S33"], BR_D, "rest", "shocked", 0, cut=True, faceTo=[0.0, -8.45]),
]
# ---- the masked archer (recap + memory of the Black Arrow) ----
ARK = dict(facing=ARCH_YAW, roof=True, roofDy=0.035, bendMax=1.0, mask=True)
chars["archer"] = [K(0, ARCH, "rest", "side_eye_flat", 0, **ARK), HIDE(b["S02"]), K(b["S13"], ARCH, "rest", "side_eye_flat", 0, **ARK), HIDE(b["S14"])]
# ---- guards at the hall entrance ----
GUARD = [[-2.6, 0.3, -5.25], [2.75, 0.3, -5.25]]
for i, p in enumerate(GUARD):
    chars[f"s{i}"] = [K(0, p, "rest", "side_eye_flat", 0, facing=180), K(b["S33"], p, "rest", "shocked", 0, cut=True, faceTo=[0.0, -8.45])]

cast = [dict(name="chenyu", outfit="chenyu"), dict(name="linxue", outfit="linxue", scale=0.95), dict(name="nenek", outfit="nenek", scale=0.9),
        dict(name="linhao", outfit="linhao"), dict(name="general", outfit="general", scale=1.08), dict(name="bibirong", outfit="bibirong", scale=0.93),
        dict(name="archer", outfit="archer", scale=0.98)] + [dict(name=f"s{i}", outfit="soldier", traitSeed=40 + i) for i in range(2)]

# ---- shots ----
def S(id, start, end, path, look, fov=44, light="night", ease="easeInOutCubic", focus=None, trans="none", **kw):
    d = dict(id=id, start=round(start, 3), end=round(end, 3), transition_in=trans, lighting=light, fov=fov, path=path, look=look, ease=ease, focus=focus); d.update(kw); return d
ids = list(b.keys()); nxt = {ids[i]: (b[ids[i + 1]] if i + 1 < len(ids) else DURATION) for i in range(len(ids))}
B = lambda k: (b[k], nxt[k])
NKH = [0, 1.9, -9.4]                                     # Nenek's face (seated)
GY = yaw_to(G_A, SEAT); CYY = yaw_to(CY_A, SEAT); LHY = yaw_to(LH_A, SEAT); LXYC_CY = yaw_to(LX_C, CY_A); LXYA = yaw_to(LX_A, SEAT)
def face_cam(pos, yaw, off, d, h):  # camera in front of a character (pos, facing yaw), turned off degrees round, at height h
    r = math.radians(yaw + off); return [round(pos[0] + d * math.sin(r), 3), h, round(pos[2] + d * math.cos(r), 3)]
LXY_C = yaw_to(LX_C, SEAT)
def orbit(tgt, ang, d, dy=0.0):  # camera d metres from tgt, in direction ang (degrees, 0 = +z = towards the hall front), dy above it
    r = math.radians(ang); return [round(tgt[0] + d * math.sin(r), 3), round(tgt[1] + dy, 3), round(tgt[2] + d * math.cos(r), 3)]
PIN_A = lw(LX_A, LXYA, [0.1, 1.2, 0.33]); LXF_B = [LX_B[0], 1.72, LX_B[2]]; LXF_C = [LX_C[0], 1.7, LX_C[2]]; CYF = [CY_A[0], 1.75, CY_A[2]]
GCH = lw(G_A, GY, [0, 1.15, 0.1]); LHC = lw(LH_A, LHY, [0, 1.35, 0])
shots = [
    S("S01", *B("S01"), [[0.35, 4.55, 9.9], [0.0, 4.75, 10.4]], [[-1.15, 6.15, 13.5], [-1.15, 6.2, 13.5]], 42, focus="archer", note="recap: the masked archer looses"),
    S("S02", *B("S02"), [[1.88, 1.5, -6.12], [1.8, 1.46, -6.16]], [[1.0, 1.18, -6.42], [1.0, 1.2, -6.42]], 40, focus=0.95, note="recap: it strikes the box beside the prince"),
    S("S03", *B("S03"), [lw(LX_A, LXYA, [0.78, 2.0, -0.65]), lw(LX_A, LXYA, [0.72, 2.0, -0.55])], [[(PIN_A[0] + 0.0) / 2, 1.6, (PIN_A[2] - 9.4) / 2], [0.0, 1.85, -9.4]], 40, focus=0.75, note="recap: the hairpin points to Nenek (over Lin Xue's shoulder)"),
    S("S05", *B("S05"), [[4.0, 1.78, -8.95], [3.8, 1.74, -8.88]], [[0.3, 1.5, -8.85], [0.3, 1.52, -8.85]], 42, focus=3.4, note="Lin Xue holds out the gold hairpin"),
    S("S06", *B("S06"), [face_cam(LX_B, LXY_B, 25, 2.3, 1.75), face_cam(LX_B, LXY_B, 22, 2.1, 1.75)], [LXF_B, LXF_B], 38, focus="linxue", note="'Nenek... this is yours, isn't it?'"),
    S("S07", *B("S07"), [[0.5, 3.05, -4.7], [0.35, 2.85, -5.1]], [[0.0, 1.1, -8.6], [0.0, 1.1, -8.6]], 54, focus=4.5, note="the hall falls silent"),
    S("S08", *B("S08"), [lw(LH_A, LHY, [1.2, 1.55, 2.0]), lw(LH_A, LHY, [1.1, 1.5, 1.9])], [LHC, lw(LH_A, LHY, [0, 1.35, -0.2])], 40, focus="linhao", note="Lin Hao steps back"),
    S("S09", *B("S09"), [face_cam(G_A, GY, 28, 2.9, 1.55), face_cam(G_A, GY, 24, 2.6, 1.55)], [lw(G_A, GY, [0.15, 1.45, 0]), lw(G_A, GY, [0.15, 1.5, 0])], 44, focus="general", note="General Wei draws his sword"),
    S("S10", *B("S10"), [[0.0, 1.78, -6.85], [0.0, 1.74, -7.05]], [[0.0, 1.5, -9.35], [0.0, 1.48, -9.35]], 38, focus="nenek", note="Nenek slowly lowers her cup"),
    S("S11", *B("S11"), [orbit(NKH, 10, 1.95, 0.05), orbit(NKH, 10, 1.75, 0.04)], [NKH, NKH], 34, focus="nenek", note="'Yes. It is mine.' (the pin at the frame edge)"),
    S("S12", *B("S12"), [orbit(NKH, -3, 1.55, 0.02), orbit(NKH, -3, 1.3, 0.02)], [NKH, NKH], 30, focus="nenek", note="'Forty years ago I was one of the Black Arrow'"),
    S("S13", *B("S13"), [[1.7, 3.2, 8.1], [1.25, 3.45, 8.7]], [[-1.2, 5.6, 13.5], [-1.2, 5.75, 13.5]], 40, focus="archer", note="memory: the Black Arrow assassins"),
    S("S14", *B("S14"), [orbit([0, 1.5, -9.4], -6, 3.0, -0.1), orbit([0, 1.5, -9.4], -6, 2.5, -0.1)], [[0, 1.6, -9.4], [0, 1.65, -9.4]], 40, focus="nenek", note="'but the Black Arrow never lets its members go' (low push-in)"),
    S("S15", *B("S15"), [face_cam(CY_A, CYY, -30, 2.2, 1.78), face_cam(CY_A, CYY, -28, 2.0, 1.78)], [CYF, CYF], 38, focus="chenyu", note="'Three years ago... at that river...'"),
    S("S16", *B("S16"), [orbit(NKH, -8, 2.2, 0.02), orbit(NKH, -8, 2.0, 0.02)], [NKH, NKH], 34, focus="nenek", note="'They ordered me to kill you'"),
    S("S17", *B("S17"), [face_cam(CY_A, CYY, 30, 2.2, 1.78), face_cam(CY_A, CYY, 28, 2.05, 1.78)], [CYF, CYF], 38, focus="chenyu", note="'but I pulled you out of the water'"),
    S("S18", *B("S18"), [orbit(NKH, 8, 2.2, 0.02), orbit(NKH, 8, 2.0, 0.02)], [NKH, NKH], 34, focus="nenek", note="'you never saw my face'"),
    S("S19", *B("S19"), [[-0.2, 2.2, -4.6], [-0.22, 2.1, -4.95]], [[-0.4, 1.45, -8.6], [-0.4, 1.45, -8.6]], 54, focus=3.8, note="'I arranged your marriage to Lin Xue'"),
    S("S20", *B("S20"), [face_cam(LX_C, LXYC_CY, -45, 2.1, 1.72), face_cam(LX_C, LXYC_CY, -45, 1.95, 1.72)], [LXF_C, LXF_C], 38, focus="linxue", note="Lin Xue is stunned"),
    S("S21", *B("S21"), [[-0.3, 2.5, -4.15], [-0.32, 2.4, -4.5]], [[-0.5, 1.45, -8.4], [-0.5, 1.5, -8.4]], 50, focus=4.0, note="her marriage was Nenek's way to protect the prince"),
    S("S22", *B("S22"), [face_cam(LX_C, LXY_C, -30, 2.2, 1.72), face_cam(LX_C, LXY_C, -28, 2.05, 1.72)], [LXF_C, LXF_C], 38, focus="linxue", note="'Then why did you always insult him?'"),
    S("S23", *B("S23"), [orbit(NKH, 15, 1.9, 0.02), orbit(NKH, 15, 1.7, 0.02)], [NKH, NKH], 34, focus="nenek", note="'Because their spies are in this house'"),
    S("S24", *B("S24"), [[0.05, 2.3, -8.88], [0.0, 2.3, -8.85]], [[-2.3, 1.5, -7.3], [2.8, 1.5, -8.3]], 44, focus=3.0, note="who are the spies? (slow pan across the hall to the side door)"),
    S("S25", *B("S25"), [[1.45, 1.75, -10.7], [1.2, 1.72, -10.5]], [[2.15, 1.4, -8.4], [0.5, 1.4, -8.7]], 44, focus="bibirong", note="Bibi Rong brings warm tea"),
    S("S26", *B("S26"), [[-0.22, 1.62, -8.35], [-0.18, 1.6, -8.42]], [[0.05, 1.35, -8.98], [0.05, 1.35, -8.98]], 34, focus=0.75, note="she pours"),
    S("S27", *B("S27"), [[0.98, 1.68, -10.45], [0.95, 1.66, -10.35]], [[0.62, 1.6, -8.7], [0.62, 1.61, -8.7]], 38, focus="bibirong", note="'Your hands are so cold, Madam'"),
    S("S28", *B("S28"), [orbit(NKH, 12, 1.9, 0.0), orbit(NKH, 12, 1.75, -0.02)], [[0, 1.8, -9.38], [0, 1.82, -9.38]], 34, focus="nenek", note="Nenek drinks"),
    S("S29", *B("S29"), [orbit([-0.38, 1.5, -9.05], 38, 2.7, 0.2), orbit([-0.38, 1.5, -9.05], 36, 2.5, 0.18)], [[-0.38, 1.5, -9.05], [-0.38, 1.5, -9.05]], 42, focus=2.6, note="she grabs Chen Yu's arm"),
    S("S30", *B("S30"), [orbit(NKH, 4, 1.6, 0.0), orbit(NKH, 4, 1.3, 0.0)], [[-0.08, 1.88, -9.35], [-0.1, 1.88, -9.35]], 32, focus="nenek", note="'The leader of the Black Arrow is...'"),
    S("S31", *B("S31"), [[-1.75, 2.0, -6.75], [-1.8, 1.95, -6.8]], [[-3.15, 3.4, -5.2], [-3.15, 3.42, -5.2]], 44, focus=2.1, note="suddenly the lamps go out"),
    S("S32", *B("S32"), [[0.6, 2.5, -6.2], [0.55, 2.45, -6.35]], [[0.0, 1.2, -9.0], [0.0, 1.2, -9.0]], 48, focus=2.8, note="darkness... a cup shatters"),
    S("S33", *B("S33"), [[-1.6, 2.85, -5.9], [-1.3, 2.4, -6.5]], [[0.0, 0.55, -8.45], [0.0, 0.5, -8.45]], 48, focus=2.6, note="the lamps come back: Nenek lies on the floor"),
    S("S34", *B("S34"), [[-0.3, 2.05, -6.7], [-0.32, 2.05, -6.75]], [[1.6, 1.55, -7.95], [-2.2, 1.5, -7.65]], 44, focus=2.0, note="who poisoned her tea?"),
    S("S35", *B("S35"), [[0.35, 2.1, -6.5], [0.38, 2.0, -6.7]], [[0.45, 0.65, -8.6], [0.45, 0.62, -8.6]], 40, focus=1.1, note="the shards of the cup"),
    S("S36", *B("S36"), [[0.2, 3.3, -7.0], [0.1, 4.3, -6.9]], [[-0.1, 0.5, -8.45], [-0.1, 0.45, -8.45]], 50, focus=3.0, ease="easeOutCubic", note="crane up: answer in Episode 4"),
]

F = lambda t, n, db=0: dict(t=round(t, 3), sfx=n, db=db)
SFX = [F(0.0, "whoosh_deep", -3), F(arrow["draw"], "rope_creak", -6), F(T_REL, "whoosh_fast", -2), F(b["S02"], "whoosh_deep", -4), F(T_HIT, "impact", 0), F(T_HIT + 0.02, "knock_hollow", -2),
       F(b["S03"] + 0.3, "sparkle", -8), F(tNenek1, "heart", -6), F(tMenyodor + 0.3, "sparkle", -6), F(tNenekQ, "heart", -8), F(tAula, "whoosh_soft", -6), F(tAula + 0.2, "ear_ring", -18),
       F(tMundur + 0.15, "step_wood", -8), F(tHunus + 0.3, "draw", -2), F(tHunus + 1.0, "ping", -8), F(tLetak + 0.8, "knock_hollow", -16), F(tYa, "heart", -6),
       F(tEmpat, "riser", -12), F(tKelompok, "whoosh_deep", -4), F(tAku, "whoosh_soft", -8), F(tTiga, "whoosh_deep", -8), F(tMereka, "heart", -8), F(tTapi2 + 2.0, "splash", -14),
       F(tLalu2, "chime", -12), F(tLXterpaku, "heart", -6), F(tLaluKenapa, "whoosh_soft", -10), F(tMata, "riser", -10), F(tBibi + 0.2, "step_wood", -12), F(tBibi + 0.8, "step_wood", -14),
       F(POUR[0] + 0.2, "hiss", -16), F(tTeguk, "sniff", -16), F(tMenarik, "swing", -10), F(tDengar, "heart", -6), F(tDengar + 1.6, "heart", -6), F(tTiba, "riser", -6),
       F(tPadam - 0.3, "lantern_creak", -8), F(tPadam, "whoosh_deep", -2), F(tCangkir, "glass", 0), F(tCangkir + 0.05, "impact", -10), F(tSaat + 0.3, "whoosh_soft", -6),
       F(tNenekLantai, "impact", -4), F(tNenekLantai + 0.05, "heart", -2), F(tSiapa, "whoosh_fast", -6), F(tTulis, "heart", -8), F(tJawab, "riser", -8),
       F(tSubscribe, "pop", -2), F(END_CARD, "ding", -2), F(END_CARD + 0.15, "chime", -4), F(END_CARD + 1.35, "ding", -8)]

keywords = {"panah": "ancaman", "hitam": "bahaya", "pangeran": "emosi", "nenek": "bahaya", "tusuk": "emosi", "konde": "emosi", "milikmu": "bahaya", "hening": "info",
            "mundur": "info", "pedangnya": "ancaman", "milikku": "bahaya", "anggota": "bahaya", "pembunuh": "ancaman", "bayaran": "ancaman", "keluar": "harapan",
            "melepaskan": "ancaman", "sungai": "bahaya", "membunuhmu": "ancaman", "menarikmu": "harapan", "air": "info", "wajahku": "emosi", "pernikahanmu": "emosi",
            "tersembunyi": "info", "terpaku": "emosi", "melindungi": "harapan", "menghinanya": "emosi", "mata-mata": "bahaya", "curiga": "ancaman", "bibi": "info", "rong": "info",
            "teh": "bahaya", "dingin": "info", "pemimpin": "bahaya", "adalah": "bahaya", "padam": "ancaman", "gelap": "ancaman", "pecah": "ancaman", "tergeletak": "ancaman",
            "meracun": "bahaya", "komentar": "info", "episode": "emosi", "subscribe": "harapan", "notifikasi": "harapan"}
overlays = [dict(type="recap", t0=0.0, t1=D(b["S05"]), text="SEBELUMNYA…"), dict(type="badge", t0=D(b["S05"] + 0.1), t1=D(b["S07"]), text="EPS 3"),
            dict(type="end", t0=END_CARD, t1=DURATION + 1, text="EPISODE 4", sub="SEGERA", y=0.2)]
story = dict(fps=60, width=1080, height=1920, duration=DURATION, charMode="3d", capStyle="phrase", cap=dict(scale=0.8, cx=0.5, cy=0.5),
    keywords=keywords, words=words, cast=cast, chars=chars, shots=shots,
    box=[dict(t=0, mode="table")], boxRest=[1.0, 1.08, -6.56], seal=dict(open=-6.0, glow=-5.0, lift=-4.0, present=-3.0, stow=-1.0), sealLightI=0,
    arrow=arrow, letter=letter, tea=tea, pin=pin, sword=sword, wrist=dict(seg=3, ang=-0.75, scratch=-1),
    blackout=dict(off=D(tLampu + 0.05), dark=D(tPadam + 0.15), on=D(b["S33"])), shatter=dict(t=D(tCangkir), at=SHARD_AT),
    recap=[0.0, D(b["S05"])], cool=[[D(tLalu1), D(b["S14"]), 0.55], [D(tTiga), D(b["S16"]), 0.55], [D(tPadam), D(b["S33"]), 0.65]],
    overlays=overlays, gateOpen=-10, shakes=[[T_HIT, 0.022, 0.35], [tCangkir, 0.01, 0.25], [tNenekLantai, 0.012, 0.3]], blinks=[round(x * 3.1 + 1.3, 2) for x in range(30)],
    sfx=SFX, music=dict(bpm=66, root=52, mood="tense"))
json.dump(story, open(os.path.join(HERE, "shots.json"), "w"), indent=1)
print("shots", len(shots), "words", len(words), "dur", DURATION, "S33", round(b["S33"], 3), "shard", SHARD_AT)
