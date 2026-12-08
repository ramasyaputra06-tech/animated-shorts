import sys; sys.path.insert(0, "/home/user/animated-shorts/segel-naga/tools/cover")
from header import draw_stamp_tag
from PIL import Image, ImageFilter, ImageEnhance
src = Image.open("/home/user/animated-shorts/segel-naga/docs/eps1/Cover-Hadiah-Kotak-Kayu.jpg").convert("RGB")
D, F = 215, 160
top = ImageEnhance.Brightness(src.crop((0, 0, 1080, 1920 - D)).resize((1080, 1920 - D)).filter(ImageFilter.GaussianBlur(24))).enhance(0.5)
cv = Image.new("RGB", src.size); cv.paste(top, (0, 0))
m = Image.new("L", (1080, 1920 - D), 255)
for y in range(F): m.paste(int(255 * y / (F - 1)), (0, y, 1080, y + 1))
cv.paste(src.crop((0, 0, 1080, 1920 - D)), (0, D), m)
draw_stamp_tag(cv, 1, cy=235).convert("RGB").save(sys.argv[1], quality=93)
