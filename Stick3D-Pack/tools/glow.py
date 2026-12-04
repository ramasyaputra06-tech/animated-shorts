# Cinematic finish (preview for stills; video uses the same values via GLOW_FF in ffmpeg):
# NOTE: format=gbrp first, else blend=screen runs on YUV chroma and the whole video turns pink/magenta.
# bright highlights -> soft bloom (sun glints glow), mild warm grade, light vignette.
import sys, numpy as np
from PIL import Image, ImageFilter
GLOW_FF = ("format=gbrp,split[a][b];[b]lutrgb=r='max(val-188\\,0)*3.2':g='max(val-188\\,0)*3.2':b='max(val-195\\,0)*3',gblur=sigma=16[g];"
           "[a][g]blend=all_mode=screen:all_opacity=0.75,eq=contrast=1.05:saturation=1.08,vignette=angle=0.42")
def glow(im):
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    hl = np.clip((a - 188) * 3.2, 0, 255); hl[..., 2] = np.clip((a[..., 2] - 195) * 3.0, 0, 255)
    r = max(4, int(im.width / 1080 * 16))
    b = np.asarray(Image.fromarray(hl.astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) * 0.75
    o = 255 - (255 - a) * (255 - b) / 255
    m = o.mean(axis=(0, 1)); o = (o - 128) * 1.05 + 128
    g = o.mean(axis=2, keepdims=True); o = g + (o - g) * 1.08
    h, w = o.shape[:2]; y, x = np.ogrid[:h, :w]; d = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2) / np.sqrt(2)
    o = o * (1 - 0.28 * np.clip(d - 0.35, 0, 1) ** 1.4 * 2.2)[..., None]
    return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8))
if __name__ == "__main__":
    for p in sys.argv[1:]: glow(Image.open(p)).save(p)
