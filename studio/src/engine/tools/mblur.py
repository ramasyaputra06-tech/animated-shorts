#!/usr/bin/env python3
"""ENGINE tool: motion blur in post, only where the picture moves fast (whips, travel moves, running), like a real shutter.
usage: python3 mblur.py <in.mp4> <out.mp4> [threshold px/frame @1080 width = 7] [max strength = 0.6]
For every frame the global motion is measured with optical flow (on a small copy). Above the threshold the frame is blended
with its neighbours along time (weights grow with the speed): fast pans smear instead of strobing; calm frames stay untouched.
Frame count and timing do not change (audio stays in sync)."""
import sys, subprocess, numpy as np, cv2
src, dst = sys.argv[1], sys.argv[2]
TH = float(sys.argv[3]) if len(sys.argv) > 3 else 7.0
MAXK = float(sys.argv[4]) if len(sys.argv) > 4 else 0.6
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS) or 30
w, h = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
sw = 270; sc = w / sw
# pass 1: speed per frame (streamed, small copies only)
sp, prev = [], None
while True:
    ok, f = cap.read()
    if not ok: break
    g = cv2.cvtColor(cv2.resize(f, (sw, int(h * sw / w))), cv2.COLOR_BGR2GRAY)
    if prev is None: sp.append(0.0)
    elif np.abs(g.astype(float) - prev).mean() > 14: sp.append(0.0)        # a hard cut: no blur across it
    else:
        fl = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
        sp.append(float(np.percentile(np.linalg.norm(fl, axis=2), 60)) * sc * (1080 / w))
    prev = g
n = len(sp)
# pass 2: blend with the neighbours where it is fast (3-frame window, streamed)
cap = cv2.VideoCapture(src)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', str(fps), '-i', '-',
                        '-i', src, '-map', '0:v', '-map', '1:a?', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'copy',
                        '-movflags', '+faststart', dst], stdin=subprocess.PIPE)
win = [None, None, None]; blurred = 0
def emit(k, p0, f, p1):
    global blurred
    s = max(sp[k], sp[k + 1] if k + 1 < n else 0)
    a = min(MAXK, max(0.0, (s - TH) / (TH * 2.5)) * MAXK)
    if a > 0.02 and p0 is not None and p1 is not None:
        A = p0 if sp[k] > 0 else f; B2 = p1 if sp[k + 1] > 0 else f
        f = (f.astype(np.float32) * (1 - a) + (A.astype(np.float32) + B2.astype(np.float32)) * (a / 2)).clip(0, 255).astype(np.uint8); blurred += 1
    enc.stdin.write(f.tobytes())
k = 0
while True:
    ok, f = cap.read()
    if not ok: break
    win = [win[1], win[2], f]
    if win[1] is not None: emit(k - 1, win[0], win[1], win[2])
    k += 1
emit(k - 1, win[1], win[2], None)
enc.stdin.close(); enc.wait()
print(f'{dst}: {n} frames, {blurred} blurred (speed > {TH} px/frame)')
