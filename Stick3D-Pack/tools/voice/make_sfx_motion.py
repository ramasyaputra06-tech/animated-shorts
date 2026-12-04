#!/usr/bin/env python3
"""Motion-synced SFX set (synthesised, no downloads). usage: make_sfx_motion.py outdir
step_wood, ladder_step, rope_creak, wheel_creak, lantern_creak, knock_hollow, page_flip, sniff, hiss, splash, vanish, hop."""
import numpy as np, wave, sys, os
SR = 48000; out = sys.argv[1]; os.makedirs(out, exist_ok=True); rng = np.random.default_rng(21)
def t(d): return np.arange(int(SR * d)) / SR
def save(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.708; n = int(0.003 * SR); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    w = wave.open(f"{out}/{name}.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def creak(d, r0, r1, f0, f1):
    x = t(d); rate = np.linspace(r0, r1, len(x)) * (1 + 0.25 * np.sin(2 * np.pi * 3 * x)); ph = np.cumsum(rate) / SR; p = (np.diff(np.floor(ph), prepend=0) > 0).astype(float)
    k = np.arange(int(0.015 * SR)) / SR; y = np.convolve(p, np.sin(2 * np.pi * f0 * k) * np.exp(-k * 200), "same") + 0.6 * np.convolve(p, np.sin(2 * np.pi * f1 * k) * np.exp(-k * 300), "same")
    return bp(y, 150, 4000) * np.sin(np.pi * np.clip(x / d, 0, 1)) ** 0.6
# footstep on deck planks: low thud + wood knock + tiny scuff
x = t(0.22); save("step_wood", np.sin(2 * np.pi * (90 + 60 * np.exp(-x * 40)) * x) * np.exp(-x * 30) + 0.5 * np.sin(2 * np.pi * 420 * x) * np.exp(-x * 60) + 0.25 * bp(rng.standard_normal(len(x)), 1500, 6000) * np.exp(-x * 70))
# ladder rung step: hollower, higher knock
x = t(0.25); save("ladder_step", np.sin(2 * np.pi * 180 * x) * np.exp(-x * 25) + 0.7 * np.sin(2 * np.pi * 610 * x) * np.exp(-x * 40) + 0.2 * bp(rng.standard_normal(len(x)), 1000, 5000) * np.exp(-x * 90))
save("rope_creak", creak(0.45, 30, 70, 520, 1300) + 0.3 * bp(rng.standard_normal(int(0.45 * SR)), 2000, 7000) * np.exp(-t(0.45) * 8))
save("wheel_creak", creak(0.9, 25, 55, 260, 780))
save("lantern_creak", creak(0.35, 60, 30, 900, 2200) * 0.8 + 0.2 * np.sin(2 * np.pi * 2400 * t(0.35)) * np.exp(-t(0.35) * 20))
# hollow barrel knock: resonant body
x = t(0.5); save("knock_hollow", sum(a * np.sin(2 * np.pi * f * x) * np.exp(-x * d) for f, a, d in ((140, 1, 10), (233, 0.6, 14), (410, 0.4, 22), (690, 0.2, 35))) + 0.3 * bp(rng.standard_normal(len(x)), 800, 4000) * np.exp(-x * 80))
# page flip: short papery swish
x = t(0.16); save("page_flip", bp(rng.standard_normal(len(x)), 2500, 11000) * np.sin(np.pi * x / 0.16) ** 2 * (1 + 0.5 * np.sin(2 * np.pi * 60 * x)))
# sniff: two quick nasal breaths
y = np.zeros(int(0.5 * SR))
for s in (0.0, 0.2):
    x = t(0.14); i = int(s * SR); y[i:i + len(x)] += bp(rng.standard_normal(len(x)), 600, 5000) * np.sin(np.pi * x / 0.14) ** 1.5
save("sniff", y)
# gas hiss: rising airy noise
x = t(1.4); save("hiss", bp(rng.standard_normal(len(x)), 3000, 12000) * np.clip(x / 1.0, 0, 1) ** 2 * np.clip((1.4 - x) / 0.3, 0, 1))
# oar splash: dip + bubbly tail
x = t(0.7); n = rng.standard_normal(len(x)); save("splash", bp(n, 300, 6000) * np.exp(-x * 9) * (x < 0.7) + 0.4 * sum(np.sin(2 * np.pi * rng.uniform(600, 1400) * (x - d)) * np.exp(-np.clip(x - d, 0, None) * 50) * (x > d) for d in rng.uniform(0.05, 0.4, 6)))
# vanish: reversed shimmer swell (people disappearing)
x = t(1.6); sh = sum(np.sin(2 * np.pi * f * x + rng.uniform(0, 6)) for f in (880, 1320, 1760, 2640, 3520)) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * x)); air = bp(rng.standard_normal(len(x)), 1500, 9000)
v = (0.6 * sh + air) * np.exp(-(1.6 - x) * 3) ; v = v[::-1] * np.sin(np.pi * x / 1.6) ** 0.5; save("vanish", v)
# small hop / landing on planks
x = t(0.18); save("hop", np.sin(2 * np.pi * (120 + 80 * np.exp(-x * 50)) * x) * np.exp(-x * 35) + 0.3 * np.sin(2 * np.pi * 520 * x) * np.exp(-x * 70))
print("ok")
# camera whooshes (v9): soft airy pass, fast zip, deep swoop
def sweep(d, lo0, lo1, bw, shape=1.5):
    x = t(d); n = rng.standard_normal(len(x)); y = np.zeros_like(n); segs = 24; L = len(x) // segs
    for i in range(segs):
        u = i / segs; lo = lo0 + (lo1 - lo0) * u; y[i * L:(i + 1) * L] = bp(n[i * L:(i + 1) * L], lo, lo * bw)
    return y * np.sin(np.pi * np.clip(x / d, 0, 1)) ** shape
save("whoosh_soft", sweep(1.1, 250, 900, 3.0, 2.0))
save("whoosh_fast", sweep(0.38, 600, 2400, 2.5, 1.2))
save("whoosh_deep", sweep(0.9, 90, 400, 3.5, 1.6) + 0.3 * np.sin(2 * np.pi * np.cumsum(np.linspace(60, 110, int(0.9 * SR))) / SR) * np.sin(np.pi * t(0.9) / 0.9) ** 2)
print("cam whooshes ok")
# yamaguchi set: plane drone, deep blast, ear ring (tinnitus), steam chug, hanko stamp thud
x = t(4.5); save("plane", (sum(np.sin(2 * np.pi * f * x + np.sin(2 * np.pi * 0.7 * x) * 0.4) for f in (72, 74.5, 144, 149)) * 0.4 + 0.3 * bp(rng.standard_normal(len(x)), 120, 600)) * np.sin(np.pi * x / 4.5) ** 1.2)
x = t(4.0); n = rng.standard_normal(len(x)); save("blast", np.sin(2 * np.pi * np.cumsum(30 + 50 * np.exp(-x * 2)) / SR) * np.exp(-x * 0.9) + 0.8 * bp(n, 40, 400) * np.exp(-x * 0.7) + 0.4 * bp(n, 400, 3000) * np.exp(-x * 3.5))
x = t(2.6); save("ear_ring", np.sin(2 * np.pi * 3950 * x) * (np.clip(x / 0.05, 0, 1)) * np.exp(-x * 0.8) * 0.6)
y = np.zeros(int(3.2 * SR))
for i in range(12): s0 = int(i * 0.26 * SR); xx = t(0.2); y[s0:s0 + len(xx)] += bp(rng.standard_normal(len(xx)), 200, 2500) * np.exp(-xx * 18)
save("chug", y)
x = t(0.25); save("stampthud", np.sin(2 * np.pi * (110 + 80 * np.exp(-x * 40)) * x) * np.exp(-x * 25) + 0.3 * bp(rng.standard_normal(len(x)), 1500, 5000) * np.exp(-x * 60))
print("yamaguchi sfx ok")
