"""Series header bar for Segel Naga covers: lacquer red + gold, seal stamp, EPISODE plaque."""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
GOLD, GOLD_D, INK = (242, 196, 92), (168, 118, 40), (12, 10, 20)
HH = 128
def spaced(d, xy, txt, f, fill, sp, stroke=0, sf=None):
    x, y = xy
    for ch in txt:
        d.text((x, y), ch, font=f, fill=fill, stroke_width=stroke, stroke_fill=sf); x += f.getlength(ch) + sp
    return x
def width_spaced(txt, f, sp): return sum(f.getlength(c) + sp for c in txt) - sp
def gold_fill(size, top=(255, 226, 140), bot=(196, 138, 44)):
    g = Image.new("RGB", size)
    for y in range(size[1]):
        t = y / max(1, size[1] - 1); g.paste(tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)), (0, y, size[0], y + 1))
    return g
def draw_header(cv, ep):
    W = cv.width; cv = cv.convert("RGBA")
    bar = Image.new("RGBA", (W, HH + 30), (0, 0, 0, 0)); d = ImageDraw.Draw(bar)
    for y in range(HH):
        t = y / HH; d.line([(0, y), (W, y)], fill=(int(96 - 40 * t), int(14 - 6 * t), int(20 - 8 * t), 255))
    # subtle fret pattern
    for x in range(0, W, 48):
        d.rectangle([x + 8, 10, x + 40, 18], outline=(120, 30, 34, 255), width=2)
    d.line([(0, HH), (W, HH)], fill=GOLD, width=5); d.line([(0, HH + 9), (W, HH + 9)], fill=GOLD_D, width=2)
    sh = Image.new("RGBA", bar.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle([0, HH + 6, W, HH + 26], fill=(0, 0, 0, 120))
    cv.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)), (0, 0)); cv.alpha_composite(bar, (0, 0)); d = ImageDraw.Draw(cv)
    # seal stamp
    sx, sy, s = 36, 26, 76
    d.rounded_rectangle([sx, sy, sx + s, sy + s], 10, fill=(200, 36, 36), outline=GOLD, width=4)
    d.rounded_rectangle([sx + 9, sy + 9, sx + s - 9, sy + s - 9], 6, outline=(255, 228, 160), width=2)
    fs = ImageFont.truetype(SERIF, 44); l, t, r, b = fs.getbbox("龍" if False else "SN")
    d.text((sx + s / 2 - (r - l) / 2 - l, sy + s / 2 - (b - t) / 2 - t), "SN", font=fs, fill=(255, 228, 160))
    # title
    f = ImageFont.truetype(SERIF, 56); txt = "SEGEL NAGA"; tw = int(width_spaced(txt, f, 10)); l, t, r, b = f.getbbox("S")
    m = Image.new("L", (tw + 20, 90), 0); md = ImageDraw.Draw(m); spaced(md, (4, 10 - t), txt, f, 255, 10)
    g = gold_fill(m.size); tx, ty = sx + s + 30, HH // 2 - 31
    shd = Image.new("RGBA", m.size, (0, 0, 0, 0)); shd.putalpha(m.point(lambda v: int(v * 0.7)))
    cv.alpha_composite(shd.filter(ImageFilter.GaussianBlur(3)), (tx + 3, ty + 4)); cv.paste(g, (tx, ty), m)
    # plaque
    d = ImageDraw.Draw(cv); fl = ImageFont.truetype(SERIF, 30); fn = ImageFont.truetype(SERIF, 64)
    lab, num = "EPISODE", f"{int(ep):02d}"; lw = width_spaced(lab, fl, 5); nl, nt, nr, nb = fn.getbbox(num)
    pw, ph = int(lw + (nr - nl) + 78), 86; px, py = W - pw - 34, (HH - ph) // 2 + 2
    pl = gold_fill((pw, ph), (255, 230, 150), (205, 150, 58)).convert("RGBA")
    pm = Image.new("L", (pw, ph), 0); ImageDraw.Draw(pm).rounded_rectangle([0, 0, pw - 1, ph - 1], 16, fill=255)
    shp = Image.new("RGBA", (pw + 20, ph + 20), (0, 0, 0, 0)); ImageDraw.Draw(shp).rounded_rectangle([10, 10, pw + 9, ph + 9], 16, fill=(0, 0, 0, 150))
    cv.alpha_composite(shp.filter(ImageFilter.GaussianBlur(4)), (px - 6, py - 4))
    cv.paste(pl, (px, py), pm); d = ImageDraw.Draw(cv)
    d.rounded_rectangle([px, py, px + pw - 1, py + ph - 1], 16, outline=(120, 70, 20), width=3)
    d.rounded_rectangle([px + 7, py + 7, px + pw - 8, py + ph - 8], 11, outline=(150, 30, 30), width=2)
    ll, lt, lr, lb = fl.getbbox("E")
    spaced(d, (px + 26, py + ph / 2 - (lb + lt) / 2 + 4), lab, fl, (120, 22, 26), 5)
    d.text((px + 26 + lw + 22 - nl, py + ph / 2 - (nb + nt) / 2), num, font=fn, fill=(150, 24, 28))
    return cv

def draw_series_tag(cv, ep, cy=255):
    """Big, phone-readable pill 'SEGEL NAGA | EPS n' placed inside the grid-safe zone."""
    import sys; sys.path.insert(0, "/root/.claude/skills/stickman-3d-shorts/scripts")
    from hook import Hook
    hk = Hook("/home/user/animated-shorts/segel-naga/hook.json")
    cv = cv.convert("RGBA"); W = cv.width
    fa, fb = hk.font(60), hk.font(66)
    a, b = "SEGEL NAGA", f"EPS {int(ep)}"
    al, at, ar, ab = fa.getbbox(a, stroke_width=4); bl, bt, br, bb = fb.getbbox(b, stroke_width=4)
    ph = 104; aw, bw = ar - al + 64, br - bl + 56; pw = aw + bw; px, py = (W - pw) // 2, cy - ph // 2
    sh = Image.new("RGBA", cv.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([px + 6, py + 12, px + pw + 6, py + ph + 12], ph // 2, fill=(0, 0, 0, 170))
    cv = Image.alpha_composite(cv, sh.filter(ImageFilter.GaussianBlur(8))); d = ImageDraw.Draw(cv)
    d.rounded_rectangle([px, py, px + pw, py + ph], ph // 2, fill=(200, 34, 34), outline=(12, 10, 20), width=8)
    d.rounded_rectangle([px + aw, py, px + pw, py + ph], ph // 2, fill=(255, 206, 60), outline=(12, 10, 20), width=8)
    d.rectangle([px + aw, py + 4, px + aw + ph // 2, py + ph - 4], fill=(255, 206, 60))
    d.line([(px + aw, py + 4), (px + aw, py + ph - 4)], fill=(12, 10, 20), width=8)
    d.text((px + 32 - al, cy - (ab + at) // 2), a, font=fa, fill=(255, 255, 255), stroke_width=4, stroke_fill=(12, 10, 20))
    d.text((px + aw + 26 - bl, cy - (bb + bt) // 2), b, font=fb, fill=(150, 20, 24), stroke_width=0)
    return cv

def _hk():
    import sys; sys.path.insert(0, "/root/.claude/skills/stickman-3d-shorts/scripts")
    from hook import Hook
    return Hook("/home/user/animated-shorts/segel-naga/hook.json")

def draw_scroll_tag(cv, ep, cy=250):
    """Variant B: gold scroll plaque, 'SEGEL NAGA' + red episode medallion on its right end."""
    hk = _hk(); cv = cv.convert("RGBA"); W = cv.width; INKc = (12, 10, 20)
    f = ImageFont.truetype(SERIF, 70); txt = "SEGEL NAGA"; tw = int(width_spaced(txt, f, 8)); l, t, r, b = f.getbbox("S")
    ph, R = 110, 78; pw = tw + 90; px = (W - pw - R) // 2; py = cy - ph // 2
    sh = Image.new("RGBA", cv.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    sd.rounded_rectangle([px + 6, py + 12, px + pw + 6, py + ph + 12], 18, fill=(0, 0, 0, 170)); sd.ellipse([px + pw - 20, cy - R + 12, px + pw - 20 + 2 * R, cy + R + 12], fill=(0, 0, 0, 170))
    cv = Image.alpha_composite(cv, sh.filter(ImageFilter.GaussianBlur(8)))
    pl = gold_fill((pw, ph), (255, 232, 160), (200, 140, 50)).convert("RGBA"); m = Image.new("L", (pw, ph), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, pw - 1, ph - 1], 18, fill=255)
    cv.paste(pl, (px, py), m); d = ImageDraw.Draw(cv)
    d.rounded_rectangle([px, py, px + pw, py + ph], 18, outline=INKc, width=7); d.rounded_rectangle([px + 10, py + 10, px + pw - 10, py + ph - 10], 10, outline=(150, 30, 30), width=3)
    spaced(d, (px + 34, cy - (b + t) / 2), txt, f, (130, 18, 22), 8)
    cx = px + pw - 20 + R
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(205, 32, 32), outline=INKc, width=7); d.ellipse([cx - R + 12, cy - R + 12, cx + R - 12, cy + R - 12], outline=GOLD, width=5)
    fe, fn = hk.font(30), hk.font(74)
    for s_, ff, yy, col in [("EPS", fe, cy - 34, (255, 255, 255)), (str(int(ep)), fn, cy + 18, GOLD)]:
        a, b2, c, e = ff.getbbox(s_, stroke_width=4); d.text((cx - (c - a) / 2 - a, yy - (e + b2) / 2), s_, font=ff, fill=col, stroke_width=4, stroke_fill=INKc)
    return cv

def draw_stamp_tag(cv, ep, cy=250):
    """Variant C: black lacquer banner with gold double border and a tilted red seal stamp for the episode."""
    hk = _hk(); cv = cv.convert("RGBA"); W = cv.width; INKc = (12, 10, 20)
    f = hk.font(62); txt = "SEGEL NAGA"; l, t, r, b = f.getbbox(txt, stroke_width=3)
    ph, S = 104, 150; pw = r - l + 80; px = (W - pw - S + 40) // 2; py = cy - ph // 2
    sh = Image.new("RGBA", cv.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle([px + 6, py + 12, px + pw + 6, py + ph + 12], fill=(0, 0, 0, 170))
    cv = Image.alpha_composite(cv, sh.filter(ImageFilter.GaussianBlur(8))); d = ImageDraw.Draw(cv)
    d.rectangle([px, py, px + pw, py + ph], fill=(26, 18, 22), outline=GOLD, width=6); d.rectangle([px + 11, py + 11, px + pw - 11, py + ph - 11], outline=GOLD_D, width=2)
    for x in (px - 16, px + pw + 2):
        d.polygon([(x, py + 14), (x + 14, py + ph // 2), (x, py + ph - 14)] if x < px else [(x + 14, py + 14), (x, py + ph // 2), (x + 14, py + ph - 14)], fill=GOLD)
    d.text((px + 40 - l, cy - (b + t) // 2), txt, font=f, fill=GOLD, stroke_width=3, stroke_fill=INKc)
    st = Image.new("RGBA", (S + 40, S + 40), (0, 0, 0, 0)); sd = ImageDraw.Draw(st); o = 20
    sd.rounded_rectangle([o, o, o + S, o + S], 16, fill=(210, 34, 34), outline=INKc, width=7); sd.rounded_rectangle([o + 12, o + 12, o + S - 12, o + S - 12], 8, outline=(255, 226, 150), width=4)
    fe, fn = hk.font(34), hk.font(86); c0 = o + S / 2
    for s_, ff, yy in [("EPS", fe, o + 42), (str(int(ep)), fn, o + 100)]:
        a, b2, c, e = ff.getbbox(s_, stroke_width=4); sd.text((c0 - (c - a) / 2 - a, yy - (e + b2) / 2), s_, font=ff, fill=(255, 236, 180), stroke_width=4, stroke_fill=INKc)
    st = st.rotate(-8, resample=Image.BICUBIC, expand=True)
    shs = Image.new("RGBA", st.size, (0, 0, 0, 0)); shs.putalpha(st.getchannel("A").point(lambda v: int(v * 0.6)))
    sx, sy = px + pw - 10, cy - st.height // 2
    cv.alpha_composite(shs.filter(ImageFilter.GaussianBlur(6)), (sx + 6, sy + 10)); cv.alpha_composite(st, (sx, sy))
    return cv
