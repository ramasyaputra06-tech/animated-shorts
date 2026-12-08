import sys
sys.path.insert(0, "/root/.claude/skills/stickman-3d-shorts/scripts")
from hook import Hook, INK
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
SC="/tmp/claude-0/s/161922378883/scratchpad/cov/"; P="/home/user/animated-shorts/segel-naga/"
hk = Hook(P+"hook.json"); W,H=1080,1920; OY=330
src = ImageEnhance.Contrast(Image.open(SC+"f04920.jpg").convert("RGB")).enhance(1.08)
cv = ImageEnhance.Brightness(src.resize((int(W*1.25),int(H*1.25))).crop((135,240,135+W,240+H)).filter(ImageFilter.GaussianBlur(28))).enhance(0.55)
S=0.74; NX,NY=(W-int(W*S))//2,470
bg=src.resize((int(W*S),int(H*S))); fm=Image.new("L",bg.size,0); ImageDraw.Draw(fm).rounded_rectangle([0,0,bg.width,bg.height],60,fill=255); fm=fm.filter(ImageFilter.GaussianBlur(30))
cv.paste(bg,(NX,NY),fm)
# top fade + vignette + dark red bottom
ov = Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(ov)
for y in range(0,NY+120): d.line([(0,y),(W,y)],fill=(25,4,8,int(255*min(1,max(0,(NY+120-y)/300)))))
for y in range(1350,H): d.line([(0,y),(W,y)],fill=(20,3,6,int(235*min(1,(y-1350)/300))))
cv = Image.alpha_composite(cv.convert("RGBA"),ov)
vg = Image.new("L",(W,H),0); ImageDraw.Draw(vg).ellipse([-250,250,W+250,H+150],fill=255)
vg = vg.filter(ImageFilter.GaussianBlur(160)); dark=Image.new("RGBA",(W,H),(10,0,4,255))
cv = Image.composite(cv,dark,vg).convert("RGBA")
d = ImageDraw.Draw(cv)
pin=(NX+int(240*S),NY+int(455*S))
# glow on pin
gl=Image.new("RGBA",(W,H),(0,0,0,0)); ImageDraw.Draw(gl).ellipse([pin[0]-90,pin[1]-90,pin[0]+90,pin[1]+90],fill=(255,210,60,150))
cv=Image.alpha_composite(cv,gl.filter(ImageFilter.GaussianBlur(35))); d=ImageDraw.Draw(cv)
# lens with pin close-up
LC,LR=(270,1540),185
pz=Image.open(P+"frames_nocap/f04607.jpg").convert("RGB")
cx,cy,r=360,985,330
pz=pz.crop((cx-r,cy-r,cx+r,cy+r)).resize((2*LR,2*LR))
m=Image.new("L",(2*LR,2*LR),0); ImageDraw.Draw(m).ellipse([0,0,2*LR-1,2*LR-1],fill=255)
# connector line lens -> pin
def dashed(a,b,n=14):
    for i in range(n):
        if i%2: continue
        t0,t1=i/n,(i+1)/n
        d.line([(a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0),(a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1)],fill=(255,210,50),width=12)
K=(120,980); dashed((LC[0]-120,LC[1]-LR+40),K,8); dashed(K,(pin[0]-45,pin[1]+40),10)
d.ellipse([pin[0]-60,pin[1]-60,pin[0]+60,pin[1]+60],outline=(255,210,50),width=10)
sh=Image.new("RGBA",(W,H),(0,0,0,0)); ImageDraw.Draw(sh).ellipse([LC[0]-LR-6,LC[1]-LR+14,LC[0]+LR+6,LC[1]+LR+26],fill=(0,0,0,170))
cv=Image.alpha_composite(cv,sh.filter(ImageFilter.GaussianBlur(10))); d=ImageDraw.Draw(cv)
cv.paste(pz,(LC[0]-LR,LC[1]-LR),m)
d.ellipse([LC[0]-LR-14,LC[1]-LR-14,LC[0]+LR+14,LC[1]+LR+14],outline=INK,width=10)
d.ellipse([LC[0]-LR-8,LC[1]-LR-8,LC[0]+LR+8,LC[1]+LR+8],outline=(255,210,50),width=12)
# archer card
ar=Image.open(SC+"f00600.jpg").convert("RGB"); ar=ar.crop((170,300,950,1450)).resize((320,380))
AX,AY=650,1345
sh=Image.new("RGBA",(W,H),(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle([AX+6,AY+18,AX+320+18,AY+380+30],30,fill=(0,0,0,170))
cv=Image.alpha_composite(cv,sh.filter(ImageFilter.GaussianBlur(10))); d=ImageDraw.Draw(cv)
am=Image.new("L",ar.size,0); ImageDraw.Draw(am).rounded_rectangle([0,0,319,379],28,fill=255)
cv.paste(ar,(AX,AY),am)
d.rounded_rectangle([AX-8,AY-8,AX+328,AY+388],34,outline=INK,width=8)
d.rounded_rectangle([AX-3,AY-3,AX+323,AY+383],30,outline=(226,54,48),width=10)
f2=hk.font(46); l,t,r,bb=f2.getbbox("PANAH HITAM"); tw=r-l+60; tx=AX+160-tw//2; ty=AY+350
d.rounded_rectangle([tx,ty,tx+tw,ty+80],24,fill=(226,54,48),outline=INK,width=7); d.text((tx+30-l,ty+40-(bb+t)//2),"PANAH HITAM",font=f2,fill=(255,255,255),stroke_width=4,stroke_fill=INK)
# =? sign
q=hk.text_layer("=?",150,(255,255,255),14,rot=-6); cv.alpha_composite(q,(545-q.width//2,1540-q.height//2))
# EPS badge

# EPS 2 round badge (off: header carries the episode)
if False:
  BX,BY,BR=930,480,92
  sh=Image.new("RGBA",(W,H),(0,0,0,0)); ImageDraw.Draw(sh).ellipse([BX-BR+6,BY-BR+14,BX+BR+6,BY+BR+14],fill=(0,0,0,180))
  cv=Image.alpha_composite(cv,sh.filter(ImageFilter.GaussianBlur(8))); d=ImageDraw.Draw(cv)
  d.ellipse([BX-BR,BY-BR,BX+BR,BY+BR],fill=(214,40,40),outline=INK,width=9)
  d.ellipse([BX-BR+14,BY-BR+14,BX+BR-14,BY+BR-14],outline=(255,210,50),width=6)
  for txt,sz,yy,col in [("EPS",40,BY-38,(255,255,255)),("2",96,BY+22,(255,210,50))]:
      fb=hk.font(sz); l,t,r,b=fb.getbbox(txt,stroke_width=5)
      d.text((BX-(r-l)//2-l,yy-(b-t)//2-t),txt,font=fb,fill=col,stroke_width=5,stroke_fill=INK)
import os
BG=os.environ.get('BG')=='1'
# headline
for _ in [0]*(0 if BG else 1):
  for txt,sz,col,y,rot in [("NENEK YANG MENGHINA",104,(255,255,255),380,0),("PUNYA SIMBOL PEMANAH?!",108,(255,210,50),505,3)]:
      t=hk.text_layer(txt,sz,col,14,rot=rot,maxw=1010); cv.alpha_composite(t,((W-t.width)//2,y-t.height//2))
# question box (dropped from cover: phone grid covers the bottom with the view count)
sys.path.insert(0,'/home/user/animated-shorts/segel-naga/tools/cover'); from header import draw_series_tag
from header import draw_stamp_tag; cv=draw_stamp_tag(cv,2)
cv.convert('RGB').save(sys.argv[1],quality=95); sys.exit()
f=hk.font(64); lines=[("Siapa sebenarnya",(255,255,255)),("Nenek?",(255,210,50))]
bw,bh=640,180; bx,by=(W-bw)//2,1725
d=ImageDraw.Draw(cv); d.rounded_rectangle([bx,by,bx+bw,by+bh],32,fill=(20,14,26,235),outline=(255,210,50),width=6)
for i,(s,c) in enumerate(lines):
    l,t,r,bb=f.getbbox(s); d.text(((W-(r-l))//2-l,by+28+i*78-t),s,font=f,fill=c,stroke_width=3,stroke_fill=INK)
sys.path.insert(0,'/home/user/animated-shorts/segel-naga/tools/cover'); from header import draw_series_tag
cv=draw_series_tag(cv,2); cv.convert("RGB").save(sys.argv[1],quality=93)
