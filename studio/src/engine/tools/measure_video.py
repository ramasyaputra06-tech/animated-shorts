#!/usr/bin/env python3
"""ENGINE tool: measure a video's motion, camera and light so ours can be compared with a reference, in numbers.
usage: python3 measure_video.py <video> [<video> ...]   -> one table row per video (+ JSON next to the first video name if --json)
Motion is measured with optical flow (Farneback) on a 270x480 copy:
  camera move  = median flow of the whole frame (the background moving)    -> % of frame width per second
  object move  = flow that differs from the camera move (characters, props, particles) -> share of pixels + speed
Light: mean luma, contrast, highlight/shadow share, saturation, warm share, background blur (sharpness of the edges vs the centre)."""
import sys, json, cv2, numpy as np
W, H = 270, 480
def measure(path):
    cap = cv2.VideoCapture(path); fps = cap.get(cv2.CAP_PROP_FPS) or 30
    prev = None; prevh = None; rows = []; cuts = [0]; dif = [0.0]; i = 0; pend = []
    lum = []; con = []; hi = []; sh = []; sat = []; warm = []; blur_ratio = []
    while True:
        ok, fr = cap.read()
        if not ok: break
        fr = cv2.resize(fr, (W, H), interpolation=cv2.INTER_AREA)
        g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
        hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV)
        small = cv2.resize(g, (45, 80)).astype(float)
        if prevh is not None: dif.append(float(np.abs(small - prevh).mean()))
        prevh = small
        if i % 3 == 0:   # light, every 3rd frame
            lum.append(g.mean() / 255); con.append(g.std() / 255); hi.append((g > 225).mean()); sh.append((g < 50).mean())
            sat.append(hsv[..., 1].mean() / 255)
            b, gg, r = [fr[..., k].astype(float) for k in range(3)]; warm.append(((r - b) > 25).mean())
            lap = cv2.Laplacian(g, cv2.CV_64F); c = lap[H // 4: 3 * H // 4, W // 4: 3 * W // 4].var()
            e = np.concatenate([lap[:H // 6].ravel(), lap[-H // 6:].ravel()]).var()
            blur_ratio.append(e / (c + 1e-6))
        if prev is not None:
            fl = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
            med = np.median(fl.reshape(-1, 2), axis=0); rel = np.linalg.norm(fl - med, axis=2)
            rows.append((i, float(np.hypot(*med)), float((rel > 0.6).mean()), float(np.percentile(rel, 95))))
        prev = g; i += 1
    n = i; dur = n / fps
    # a cut = a luma jump much bigger than the frames around it (works for hard cuts; whips/flashes count too)
    for k in range(1, n):
        loc = sorted(dif[max(1, k - 6):k] + dif[k + 1:k + 7]); base = loc[len(loc) // 2] if loc else 0
        if dif[k] > 14 and dif[k] > 4 * max(base, 1.5) and k - cuts[-1] > 6: cuts.append(k)
    cs = set(cuts); rows = [r for r in rows if r[0] not in cs]
    cam = np.array([r[1] for r in rows]); obj = np.array([r[2] for r in rows]); objsp = np.array([r[3] for r in rows])
    shots = np.diff(cuts + [n]) / fps
    # camera smoothness: frame-to-frame change of camera speed (jerk), inside shots
    jerk = np.abs(np.diff(cam)); jerk = jerk[jerk < np.percentile(jerk, 99)]
    return {
        'video': path.split('/')[-1][:28], 'sec': round(dur, 1),
        'shots': len(shots), 'avg shot s': round(float(shots.mean()), 2), 'cuts/min': round(len(shots) / dur * 60, 1),
        'cam move %W/s': round(float(np.median(cam)) / W * 100 * fps, 1),
        'cam still %': round(float((cam < 0.15).mean() * 100), 0),
        'cam jerk': round(float(jerk.mean()), 3),
        'obj moving px %': round(float(np.median(obj) * 100), 1),
        'obj speed p95': round(float(np.median(objsp)), 2),
        'frames no obj move %': round(float((obj < 0.01).mean() * 100), 0),
        'bright %': round(float(np.mean(lum) * 100), 0), 'contrast %': round(float(np.mean(con) * 100), 0),
        'highlight %': round(float(np.mean(hi) * 100), 1), 'shadow %': round(float(np.mean(sh) * 100), 1),
        'satur %': round(float(np.mean(sat) * 100), 0), 'warm %': round(float(np.mean(warm) * 100), 0),
        'bg blur (edge/centre sharp)': round(float(np.median(blur_ratio)), 2),
        '_cam_series': [round(x, 3) for x in cam.tolist()], '_obj_series': [round(x, 4) for x in obj.tolist()], '_cuts': cuts,
    }
if __name__ == '__main__':
    out = [measure(p) for p in sys.argv[1:] if not p.startswith('--')]
    keys = [k for k in out[0] if not k.startswith('_')]
    for k in keys: print(f'{k:28s}' + ''.join(f'{str(o[k]):>30s}' for o in out))
    if '--json' in sys.argv: json.dump(out, open(sys.argv[1] + '.measure.json', 'w'))
