"""Add a round EPS badge to an existing cover: python3 add_eps_badge.py in.jpg out.jpg <num> <cx> <cy>"""
import sys
sys.path.insert(0, "/root/.claude/skills/stickman-3d-shorts/scripts")
from hook import Hook, INK
from PIL import Image, ImageDraw, ImageFilter
src, out, num, BX, BY = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
hk = Hook("/home/user/animated-shorts/segel-naga/hook.json"); BR = 92
cv = Image.open(src).convert("RGBA"); W, H = cv.size
sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse([BX-BR+6, BY-BR+14, BX+BR+6, BY+BR+14], fill=(0, 0, 0, 180))
cv = Image.alpha_composite(cv, sh.filter(ImageFilter.GaussianBlur(8))); d = ImageDraw.Draw(cv)
d.ellipse([BX-BR, BY-BR, BX+BR, BY+BR], fill=(214, 40, 40), outline=INK, width=9)
d.ellipse([BX-BR+14, BY-BR+14, BX+BR-14, BY+BR-14], outline=(255, 210, 50), width=6)
for txt, sz, yy, col in [("EPS", 40, BY-38, (255, 255, 255)), (num, 96, BY+22, (255, 210, 50))]:
    fb = hk.font(sz); l, t, r, b = fb.getbbox(txt, stroke_width=5)
    d.text((BX-(r-l)//2-l, yy-(b-t)//2-t), txt, font=fb, fill=col, stroke_width=5, stroke_fill=INK)
cv.convert("RGB").save(out, quality=93)
