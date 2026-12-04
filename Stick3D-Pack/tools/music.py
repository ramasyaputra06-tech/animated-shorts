#!/usr/bin/env python3
"""Synthesised score (no downloads). usage: music.py spec.json out.wav
spec = {"duration": 54.0, "bpm": 80, "root": 62, "scale": "hijaz", "sections": [[t0, t1, "mood"], ...], "hits": [t, ...], "stop": 53.3}
moods: heartbeat (drone + heartbeat), tension (drone + drum pulse), oud (melody + soft drum), dark (drone + low plucks),
ritual (melody + bells), rise (pad swell + fast plucks), modern (synth arp + pad), eerie (dissonant cluster swell).
Claude cannot hear: levels are measured; the user's ears decide."""
import numpy as np, wave, json, sys
SR = 48000; spec = json.load(open(sys.argv[1])); out = sys.argv[2]
D = spec["duration"]; N = int(D * SR); rng = np.random.default_rng(5); tt = np.arange(N) / SR
SC = {"hijaz": [0, 1, 4, 5, 7, 8, 10, 12], "minor": [0, 2, 3, 5, 7, 8, 10, 12]}[spec.get("scale", "hijaz")]
root = spec.get("root", 62); beat = 60 / spec.get("bpm", 80)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(y, x, t0, g=1.0):
    i = int(t0 * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: y[i:i + n] += x[:n] * g
def lp(x, fc):  # one-pole lowpass, FFT-domain (vectorised; the per-sample loop took >30 min for a 4-min score)
    a = np.exp(-2 * np.pi * fc / SR); n = len(x); m = 1 << (n + 64).bit_length()
    w = 2 * np.pi * np.fft.rfftfreq(m); H = (1 - a) / (1 - a * np.exp(-1j * w))
    return np.fft.irfft(np.fft.rfft(x, m) * H, m)[:n]
_KS = {}
def ks(f, dur, bright=0.5):  # Karplus-Strong pluck (oud-ish), vectorised per period + cached (3 variants per note)
    key = (round(f, 2), dur, bright, int(rng.integers(3)))
    if key in _KS: return _KS[key]
    n = int(dur * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p) * 0.8; c = 0.5 - bright * 0.3; out = []
    for _ in range(n // p + 1): out.append(buf.copy()); buf = 0.996 * ((1 - c) * buf + c * np.roll(buf, -1))
    y = np.concatenate(out)[:n] * np.exp(-np.arange(n) / SR * 1.2); _KS[key] = y; return y
def drum(low=True):
    x = np.arange(int(0.45 * SR)) / SR; f = (55 if low else 110) + 60 * np.exp(-x * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * (9 if low else 16)) + 0.25 * rng.standard_normal(len(x)) * np.exp(-x * 60)
def bell(f): x = np.arange(int(2.0 * SR)) / SR; return sum(a * np.sin(2 * np.pi * f * m * x) for m, a in ((1, 1), (2.76, 0.4), (5.4, 0.2))) * np.exp(-x * 2.5)
def pad(f, dur):
    x = np.arange(int(dur * SR)) / SR; s = sum(np.sign(np.sin(2 * np.pi * f * d * x)) * 0.3 + np.sin(2 * np.pi * f * d * x) for d in (0.995, 1.0, 1.006))
    return lp(s, 900) * np.sin(np.pi * x / dur) ** 1.5
L = {k: np.zeros(N) for k in ("drone", "perc", "mel", "pad")}
L["drone"] += (np.sin(2 * np.pi * hz(root - 24) * tt) + 0.6 * np.sin(2 * np.pi * hz(root - 17) * tt) + 0.3 * np.sin(2 * np.pi * hz(root - 12) * tt * 1.002)) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.07 * tt))
dg = np.zeros(N); motif = [0, 1, 2, 1, 0, 3, 4, 3, 2, 1, 0, -1]
for (t0, t1, mood) in spec["sections"]:
    a, b = int(t0 * SR), int(min(t1, D) * SR); dg[a:b] = {"heartbeat": 0.8, "tension": 1, "oud": 0.7, "dark": 1, "ritual": 0.6, "rise": 0.8, "modern": 0.4, "eerie": 1.0}[mood]
    t = t0; k = 0
    if mood == "heartbeat":
        while t < t1: add(L["perc"], drum(), t, 0.9); add(L["perc"], drum(), t + 0.22, 0.6); t += beat * (1.0 - 0.15 * (t - t0) / max(0.1, t1 - t0))
    if mood == "tension":
        while t < t1: add(L["perc"], drum(k % 4 == 0), t, 0.8 if k % 4 == 0 else 0.4); t += beat / 2; k += 1
    if mood in ("oud", "ritual", "dark"):
        step = beat if mood != "dark" else beat * 2
        while t < t1 - 0.2:
            deg = motif[k % len(motif)] if mood != "dark" else [0, -1, 0, 1][k % 4]; m = root + (SC[deg % 7] + 12 * (deg // 7)) - (12 if mood == "dark" else 0)
            if not (mood == "oud" and k % 6 == 5): add(L["mel"], ks(hz(m), 1.4, 0.4), t, 0.55)
            if mood == "oud" and k % 2 == 0: add(L["perc"], drum(k % 4 == 0), t, 0.35)
            if mood == "ritual" and k % 4 == 0: add(L["mel"], bell(hz(root + 24 + SC[k % 3 * 2])), t, 0.18)
            t += step; k += 1
    if mood == "rise":
        add(L["pad"], pad(hz(root - 12), t1 - t0) * np.linspace(0.2, 1.2, int((t1 - t0) * SR)), t0, 0.6)
        while t < t1: m = root + SC[(k * 3) % 7]; add(L["mel"], ks(hz(m + 12), 0.5, 0.7), t, 0.35); t += beat / 4; k += 1
    if mood == "modern":
        add(L["pad"], pad(hz(root - 12), t1 - t0), t0, 0.5)
        while t < t1: m = root + [0, 7, 12, 7, 3, 7, 12, 15][k % 8]; x = np.arange(int(0.2 * SR)) / SR; add(L["mel"], np.sign(np.sin(2 * np.pi * hz(m) * x)) * np.exp(-x * 18) * 0.5, t, 0.35); t += beat / 4; k += 1
    if mood == "eerie":
        x = np.arange(int((t1 - t0) * SR)) / SR; cl = sum(np.sin(2 * np.pi * hz(root - 12 + d) * x) for d in (0, 1, 6, 13)); add(L["pad"], cl * (x / (t1 - t0)) ** 2, t0, 0.5)
for h in spec.get("hits", []): add(L["perc"], drum(), h, 1.2); add(L["pad"], pad(hz(root - 24), 1.5) * 0.8, h, 0.6)
K = int(0.5 * SR); cs = np.cumsum(np.concatenate([np.zeros(K // 2 + 1), dg, np.full(K, dg[-1])])); L["drone"] *= (cs[K:K + N] - cs[:N]) / K  # moving average via cumsum (np.convolve was O(N*K): minutes per minute of audio)
mix = L["drone"] * 0.35 + L["perc"] * 0.5 + L["mel"] * 0.6 + L["pad"] * 0.45
if spec.get("stop"): s = int(spec["stop"] * SR); mix[s:] *= np.exp(-np.arange(N - s) / SR * 30)
mix[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR)); mix /= np.max(np.abs(mix)) + 1e-9; mix *= 0.7
st = np.stack([mix, np.roll(mix, int(0.012 * SR)) * 0.92 + mix * 0.08], 1)
w = wave.open(out, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close(); print("wrote", out)
