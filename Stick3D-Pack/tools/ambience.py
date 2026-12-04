#!/usr/bin/env python3
"""Synthesised AMBIENCE beds per scene (no downloads). usage: ambience.py spec.json out.wav
spec = {"duration": 54.15, "cuts": [0, 3.8, ...], "scenes": [{"waves":1,"wind":.7}, ...], "level_db": -15}
Stems: waves, waves_in (muffled, below deck), wind, gust (stormy wind), creak (wood), rumble (hull), drips, crowd, gulls, room, eerie.
Output: stereo 48 kHz, levelled `level_db` under the voice RMS (mix with voice ducking via mix_ambience in this file's docstring)."""
import numpy as np, wave, json, sys
SR = 48000
spec = json.load(open(sys.argv[1])); out = sys.argv[2]
D = spec["duration"]; N = int(D * SR); cuts = spec["cuts"]; scenes = spec["scenes"]
rng = np.random.default_rng(11)
def filt(x, lo, hi, slope=0.0):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = ((f >= lo) & (f <= hi)).astype(float)
    if slope: m *= np.where(f > 0, (np.maximum(f, 1) / max(lo, 1)) ** (-slope), 0)
    sm = int(len(m) * 0.0008) + 1; m = np.convolve(m, np.ones(sm) / sm, mode="same"); return np.fft.irfft(X * m, len(x))
def smooth(x, sec): k = max(1, int(sec * SR)); c = np.cumsum(np.insert(x, 0, 0)); y = (c[k:] - c[:-k]) / k; return np.concatenate([y, np.full(len(x) - len(y), y[-1])])
def slow(rate, n=N):  # smooth random 0..1 control signal
    pts = rng.random(int(D * rate) + 3); xs = np.linspace(0, len(pts) - 1, n); return np.interp(xs, np.arange(len(pts)), pts)
def norm(x): return x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
tt = np.arange(N) / SR
def waves(lo_cut=1600):
    base = filt(rng.standard_normal(N), 40, lo_cut, 0.8); swell = 0.55 + 0.45 * np.sin(2 * np.pi * 0.11 * tt + 1) * np.sin(2 * np.pi * 0.047 * tt + 2)
    wash = np.zeros(N); t0 = rng.uniform(0, 2)
    while t0 < D:
        L = rng.uniform(1.8, 3.2); i = int(t0 * SR); n = min(int(L * SR), N - i); e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2 * np.exp(-np.linspace(0, 3, n))
        wash[i:i + n] += filt(rng.standard_normal(n), 300, 4500, 0.5) * e * rng.uniform(0.6, 1.2); t0 += rng.uniform(2.5, 5.0)
    return norm(norm(base) * swell + 0.7 * norm(wash))
def wind(gusty=False):
    a = filt(rng.standard_normal(N), 150, 900, 0.6); b = filt(rng.standard_normal(N), 500, 2600, 0.6); k = slow(0.6 if gusty else 0.25)
    g = 0.35 + 0.65 * slow(1.2 if gusty else 0.4) ** (1.5 if gusty else 1); return norm((a * (1 - k) + b * k) * g)
def creak():
    y = np.zeros(N); t0 = rng.uniform(0.3, 1.5)
    while t0 < D:
        L = rng.uniform(0.35, 1.1); n = min(int(L * SR), N - int(t0 * SR)); x = np.arange(n) / SR
        rate = rng.uniform(35, 85) * (1 + 0.4 * np.sin(2 * np.pi * rng.uniform(0.8, 2) * x)); ph = np.cumsum(rate) / SR; pulses = (np.diff(np.floor(ph), prepend=0) > 0).astype(float)
        body = np.zeros(n)
        for f0 in (rng.uniform(220, 420), rng.uniform(600, 1100)): body += np.convolve(pulses, np.sin(2 * np.pi * f0 * np.arange(int(0.012 * SR)) / SR) * np.exp(-np.arange(int(0.012 * SR)) / SR * 260), mode="same")
        e = np.sin(np.pi * np.linspace(0, 1, n)) ** 0.7; i = int(t0 * SR); y[i:i + n] += body * e * rng.uniform(0.5, 1); t0 += rng.uniform(1.6, 3.8)
    return norm(filt(y, 150, 3000))
def rumble(): return norm(filt(rng.standard_normal(N), 25, 140, 0.4) * (0.6 + 0.4 * slow(0.3)))
def drips():
    y = np.zeros(N); t0 = rng.uniform(0.2, 1)
    while t0 < D - 1:
        x = np.arange(int(0.12 * SR)) / SR; f = rng.uniform(900, 1500) * (1 + 1.4 * x / 0.12); d = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 45); i = int(t0 * SR)
        for k, a in enumerate((1, 0.45, 0.22, 0.1)):  # cheap echo (hold reverb)
            j = i + int(k * 0.11 * SR); y[j:j + len(d)] += d[: max(0, min(len(d), N - j))] * a
        t0 += rng.uniform(0.7, 2.2)
    return norm(y)
def crowd():
    y = np.zeros(N)
    for v in range(10):
        syl = (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(3, 6) * tt + rng.uniform(0, 6))) ** 2 * (slow(0.5) > 0.35)
        y += filt(rng.standard_normal(N), rng.uniform(250, 450), rng.uniform(1100, 2200), 0.5) * smooth(syl, 0.03)
    return norm(y)
def gulls():
    y = np.zeros(N); t0 = rng.uniform(0.5, 2)
    while t0 < D - 1:
        for c in range(rng.integers(1, 4)):
            L = rng.uniform(0.25, 0.45); x = np.arange(int(L * SR)) / SR; f = 1300 + 900 * np.sin(np.pi * x / L) + 60 * np.sin(2 * np.pi * 30 * x)
            ph = 2 * np.pi * np.cumsum(f) / SR; s = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.sin(np.pi * x / L) ** 1.5
            i = int((t0 + c * 0.42) * SR); n = min(len(s), N - i); y[i:i + n] += s[:n] if n > 0 else 0
        t0 += rng.uniform(2.5, 5)
    return norm(y)
def room():
    base = filt(rng.standard_normal(N), 60, 700, 1.0); crack = (rng.random(N) > 0.99985).astype(float); crack = np.convolve(crack, np.exp(-np.arange(200) / 30) * rng.standard_normal(200), mode="same")
    return norm(norm(base) + 0.5 * norm(filt(crack, 1500, 7000)))
def eerie():
    d = sum(np.sin(2 * np.pi * f * tt + p) * a for f, p, a in ((55, 0, 1), (55.6, 1, 0.8), (82.4, 2, 0.5), (110.3, 0.5, 0.25)))
    air = filt(rng.standard_normal(N), 800, 3000, 0.4) * slow(0.15); return norm(norm(d) * (0.6 + 0.4 * slow(0.12)) + 0.5 * norm(air))
def fire():
    base = filt(rng.standard_normal(N), 80, 900, 0.8) * (0.7 + 0.3 * slow(2.0)); cr = np.zeros(N); t0 = 0.0
    while t0 < D: i = int(t0 * SR); n = min(int(0.02 * SR), N - i); cr[i:i + n] += rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 300) * rng.uniform(0.3, 1); t0 += rng.exponential(0.09)
    return norm(norm(base) + 0.8 * norm(filt(cr, 1500, 9000)))
def crickets():
    y = np.zeros(N)
    for v in range(4):
        f0 = rng.uniform(4200, 5200); rate = rng.uniform(14, 22); gate = (np.sin(2 * np.pi * rate * tt + v) > 0.3).astype(float) * (np.sin(2 * np.pi * rng.uniform(0.4, 0.9) * tt + v * 2) > -0.2)
        y += np.sin(2 * np.pi * f0 * tt) * smooth(gate, 0.004) * rng.uniform(0.5, 1)
    return norm(y)
def hum():
    h = sum(np.sin(2 * np.pi * f * tt) * a for f, a in ((60, 1), (120, 0.5), (180, 0.25), (240, 0.12))); fan = filt(rng.standard_normal(N), 200, 3000, 1.0)
    return norm(norm(h) * 0.6 + norm(fan) * 0.5)
GEN = {"fire": fire, "crickets": crickets, "hum": hum, "waves": lambda: waves(), "waves_in": lambda: waves(320), "wind": lambda: wind(), "gust": lambda: wind(True), "creak": creak, "rumble": rumble, "drips": drips, "crowd": crowd, "gulls": gulls, "room": room, "eerie": eerie}
used = sorted({k for s in scenes for k in s})
# per-stem gain envelopes from the scene table, crossfaded 0.35 s at cuts
def env(stem):
    g = np.zeros(N)
    for i, s in enumerate(scenes): a, b = int(cuts[i] * SR), int((cuts[i + 1] if i + 1 < len(cuts) else D) * SR); g[a:b] = s.get(stem, 0)
    return smooth(g, 0.35)
REL = {"fire": 0.45, "crickets": 0.12, "hum": 0.3, "waves": 1, "waves_in": 0.9, "wind": 0.6, "gust": 0.8, "creak": 0.55, "rumble": 1.0, "drips": 0.35, "crowd": 0.55, "gulls": 0.25, "room": 0.3, "eerie": 0.5}
L = np.zeros(N); R = np.zeros(N)
for st in used:
    e = env(st) * REL.get(st, 0.5)
    l = GEN[st](); r = GEN[st]() if st in ("waves", "wind", "gust", "crowd", "rumble", "waves_in", "room") else l * 0.85
    L += l * e; R += r * e
    print("stem", st)
fade = np.ones(N); n = int(1.2 * SR); fade[-n:] = np.linspace(1, 0, n); fade[: int(0.3 * SR)] = np.linspace(0, 1, int(0.3 * SR))
st = np.stack([L * fade, R * fade], 1); st /= np.max(np.abs(st)) + 1e-9; st *= 0.6
w = wave.open(out, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close(); print("wrote", out)
