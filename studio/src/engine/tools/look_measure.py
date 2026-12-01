#!/usr/bin/env python3
"""ENGINE tool: light / colour numbers of a set of frames (PNG dir or video), for the premium-light loop (08_PREMIUM_LIGHT.md).
usage: python3 look_measure.py <dir with *.png | video.mp4> [label]
  bright     mean luma 0-100                                   (kit reference 62)
  shadow %   pixels below 60 % of the frame's lit level (p90 luma), ink lines (<6 %) excluded   (kit reference 23 %)
  bottom/mid shadow % in the bottom third vs the middle third  (reference: bottom in shade, middle lit)
  veil       p5 luma 0-100: raised blacks = milky haze
  sunSat     mean saturation of the brightest 30 % of pixels (sunny areas keep their colour)
  white %    near-white (luma > 92 %, sat < 12 %) = burnt sun"""
import sys, glob, cv2, numpy as np
src = sys.argv[1]; label = sys.argv[2] if len(sys.argv) > 2 else src.split('/')[-1]
imgs = []
if src.endswith('.mp4'):
    cap = cv2.VideoCapture(src)
    while True:
        ok, f = cap.read()
        if not ok: break
        imgs.append(f)
else:
    imgs = [cv2.imread(p) for p in sorted(glob.glob(src + '/*.png'))]
R = {k: [] for k in ['bright', 'shadow', 'bottom', 'mid', 'veil', 'sunSat', 'white']}
for im in imgs:
    im = cv2.resize(im, (270, 480)); h = im.shape[0]
    cap_band = np.ones(im.shape[:2], bool); cap_band[int(h * 0.62):int(h * 0.75)] = False      # skip the caption band
    f = im.astype(np.float32) / 255; L = 0.2126 * f[..., 2] + 0.7152 * f[..., 1] + 0.0722 * f[..., 0]
    S = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 1].astype(np.float32) / 255
    m = cap_band & (L > 0.06); lit = np.percentile(L[m], 90)
    sh = (L < 0.6 * lit) & m
    R['bright'].append(L[cap_band].mean() * 100); R['shadow'].append(sh.sum() / m.sum() * 100)
    for k, (a, b) in {'bottom': (2 / 3, 1), 'mid': (1 / 3, 2 / 3)}.items():
        mm = m.copy(); mm[:int(h * a)] = False; mm[int(h * b):] = False; R[k].append((sh & mm).sum() / max(1, mm.sum()) * 100)
    R['veil'].append(np.percentile(L[cap_band], 5) * 100)
    top = L >= np.percentile(L[cap_band], 70); R['sunSat'].append(S[top & cap_band].mean() * 100)
    R['white'].append(((L > 0.92) & (S < 0.12) & cap_band).sum() / cap_band.sum() * 100)
print(f"{label:16s} n={len(imgs):3d}  " + '  '.join(f"{k} {np.mean(v):5.1f}" for k, v in R.items()))

# cast-shadow area: compare with the same frames rendered with EXP=noshadow (second argument = that dir)
if len(sys.argv) > 3:
    ns = sorted(glob.glob(sys.argv[3] + '/*.png')); A = []; Bt = []; Mi = []
    for im, p in zip(imgs, ns):
        a = cv2.resize(im, (270, 480)).astype(np.float32); b = cv2.resize(cv2.imread(p), (270, 480)).astype(np.float32)
        La, Lb = a.mean(axis=2), b.mean(axis=2); h = La.shape[0]
        cast = (La < 0.85 * Lb) & (Lb > 20); band = np.ones_like(cast); band[int(h * 0.62):int(h * 0.75)] = False
        A.append((cast & band).sum() / band.sum() * 100)
        Bt.append(cast[int(h * 0.75):].mean() * 100); Mi.append(cast[int(h / 3):int(h * 0.62)].mean() * 100)
    print(f"{'':16s} CAST-SHADOW area {np.mean(A):5.1f} %   bottom third {np.mean(Bt):5.1f} %   middle {np.mean(Mi):5.1f} %   (kit reference ~23 %)")
