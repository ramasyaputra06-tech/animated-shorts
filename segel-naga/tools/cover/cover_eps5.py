import sys, os
sys.path.insert(0, "/root/.claude/skills/stickman-3d-shorts/scripts")
from hook import Hook, INK
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
SC = "/tmp/claude-0/s/161922378883/scratchpad/cov5/"; P = "/home/user/animated-shorts/segel-naga/"
hk = Hook(P + "hook.json"); W, H = 1080, 1920
src = ImageEnhance.Contrast(Image.open(SC + os.environ.get("MAIN","f04470.jpg")).convert("RGB")).enhance(1.08)
cv = ImageEnhance.Brightness(src.resize((int(W*1.25), int(H*1.25))).crop((135, 240, 135+W, 240+H)).filter(ImageFilter.GaussianBlur(28))).enhance(0.5)
S = 0.74; NX, NY = (W-int(W*S))//2, 470
bg = src.resize((int(W*S), int(H*S))); fm = Image.new("L", bg.size, 0); ImageDraw.Draw(fm).rounded_rectangle([0, 0, bg.width, bg.height], 60, fill=255); fm = fm.filter(ImageFilter.GaussianBlur(30))
cv.paste(bg, (NX, NY), fm)
ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
for y in range(0, NY+120): d.line([(0, y), (W, y)], fill=(25, 4, 8, int(255*min(1, max(0, (NY+120-y)/300)))))
for y in range(1350, H): d.line([(0, y), (W, y)], fill=(20, 3, 6, int(235*min(1, (y-1350)/300))))
cv = Image.alpha_composite(cv.convert("RGBA"), ov)
vg = Image.new("L", (W, H), 0); ImageDraw.Draw(vg).ellipse([-250, 250, W+250, H+150], fill=255)
vg = vg.filter(ImageFilter.GaussianBlur(160)); cv = Image.composite(cv, Image.new("RGBA", (W, H), (10, 0, 4, 255)), vg).convert("RGBA")
d = ImageDraw.Draw(cv)
def card(img, box, X, Y, w, h, col, label):
    global cv, d
    a = Image.open(SC + img).convert("RGB").crop(box).resize((w, h))
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([X+6, Y+18, X+w+18, Y+h+30], 30, fill=(0, 0, 0, 170))
    cv = Image.alpha_composite(cv, sh.filter(ImageFilter.GaussianBlur(10))); d = ImageDraw.Draw(cv)
    m = Image.new("L", a.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w-1, h-1], 28, fill=255); cv.paste(a, (X, Y), m)
    d.rounded_rectangle([X-8, Y-8, X+w+8, Y+h+8], 34, outline=INK, width=8); d.rounded_rectangle([X-3, Y-3, X+w+3, Y+h+3], 30, outline=col, width=10)
    f2 = hk.font(44); l, t, r, bb = f2.getbbox(label); tw = r-l+60; tx = X+w//2-tw//2; ty = Y+h-30
    d.rounded_rectangle([tx, ty, tx+tw, ty+78], 24, fill=col, outline=INK, width=7); d.text((tx+30-l, ty+39-(bb+t)//2), label, font=f2, fill=(255, 255, 255), stroke_width=4, stroke_fill=INK)
c1 = os.environ.get("C1", "f03600.jpg|60,520,760,1350|TEH RACUN?").split("|"); card(c1[0], tuple(map(int, c1[1].split(","))), 60, 1300, 330, 390, (226, 54, 48), c1[2])
card(*os.environ.get("C2","f03528.jpg|100,350,980,1400|DITANGKAP").split("|")[0:1], tuple(map(int, os.environ.get("C2","f03528.jpg|100,350,980,1400|DITANGKAP").split("|")[1].split(","))), 690, 1300, 330, 390, (70, 90, 120), os.environ.get("C2","f03528.jpg|100,350,980,1400|DITANGKAP").split("|")[2])
q = hk.text_layer("?!", 150, (255, 210, 50), 14, rot=-6); cv.alpha_composite(q, (540-q.width//2, 1520-q.height//2))
for txt, sz, col, y, rot in [("SEGELNYA RETAK…", 112, (255, 255, 255), 380, 0), ("TERNYATA PALSU!", 112, (255, 210, 50), 505, 3)]:
    t = hk.text_layer(txt, sz, col, 14, rot=rot, maxw=1010); cv.alpha_composite(t, ((W-t.width)//2, y-t.height//2))
sys.path.insert(0, P + "tools/cover"); from header import draw_stamp_tag; cv = draw_stamp_tag(cv, 5)
cv.convert("RGB").save(sys.argv[1], quality=95)
