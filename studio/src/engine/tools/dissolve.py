#!/usr/bin/env python3
"""ENGINE tool: soft scene changes in post (reference: no hard cuts when place or time changes).
usage: python3 dissolve.py <in.mp4> <out.mp4> <cut seconds, comma separated> [frames=8] [offset seconds=0]
A 'freeze dissolve': the last frame of the outgoing shot fades out over the first N frames of the incoming shot. No frame is added
or removed, so the voice stays in sync. offset = the real time of the input's first frame (for previews cut from the middle)."""
import sys, subprocess, numpy as np, cv2
src, dst, cuts = sys.argv[1], sys.argv[2], [float(x) for x in sys.argv[3].split(',') if x]
N = int(sys.argv[4]) if len(sys.argv) > 4 else 8
off = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS) or 30
w, h = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
cf = sorted(round((c - off) * fps) for c in cuts)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', str(fps), '-i', '-',
                        '-i', src, '-map', '0:v', '-map', '1:a?', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'copy',
                        '-movflags', '+faststart', dst], stdin=subprocess.PIPE)
prev, hold, i, done = None, None, 0, 0
while True:
    ok, fr = cap.read()
    if not ok: break
    for c in cf:
        if i == c and prev is not None: hold = (prev.astype(np.float32), c)
    if hold is not None:
        k = i - hold[1]
        if k < N:
            a = 1 - (k + 1) / (N + 1); a = a * a * (3 - 2 * a)   # eased
            fr = (fr.astype(np.float32) * (1 - a) + hold[0] * a).clip(0, 255).astype(np.uint8); done += 1
        else: hold = None
    enc.stdin.write(fr.tobytes()); prev = fr if hold is None else prev; i += 1
enc.stdin.close(); enc.wait()
print(f'{dst}: {i} frames, {len(cf)} dissolves ({done} blended frames)')
