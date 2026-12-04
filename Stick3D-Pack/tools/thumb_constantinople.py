import numpy as np, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
random.seed(11); W,H=1080,1920
FB="/usr/share/fonts/opentype/inter/Inter-Black.otf"; FX="/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
S="/tmp/claude-0/-home-user/71fd9501-576e-5ec1-aff3-ab8ef8652a0a/scratchpad/th/"
bg=Image.open(S+"f600.png").convert("RGB"); z=1.14; bg=bg.resize((int(W*z),int(H*z)),Image.LANCZOS); ox=int((bg.width-W)*0.30); oy=int((bg.height-H)*0.55); bg=bg.crop((ox,oy,ox+W,oy+H))
a=np.asarray(bg).astype(np.float32)/255; lum=a.mean(2,keepdims=True)
teal=np.array([0.02,0.14,0.30]); orange=np.array([1.0,0.52,0.15])
a=a*0.9+(teal*(1-lum)**2*0.35+orange*lum**1.5*0.22); a=np.clip((a-0.5)*1.18+0.52,0,1); bg=Image.fromarray((a*255).astype(np.uint8))
bg=ImageEnhance.Color(bg).enhance(1.25)
def glow(img,cx,cy,r,col,al):
    lay=Image.new("RGBA",(W,H),(0,0,0,0)); ImageDraw.Draw(lay).ellipse([cx-r,cy-r,cx+r,cy+r],fill=col+(al,)); lay=lay.filter(ImageFilter.GaussianBlur(r*0.45)); img.paste(lay,(0,0),lay)
lay=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
for k in range(110):
    x=random.uniform(0,W); y=random.uniform(H*0.35,H); r=random.uniform(1.5,5) if k%4 else random.uniform(4,8)
    d.ellipse([x-r,y-r,x+r,y+r],fill=(255,random.randint(120,200),random.randint(40,90),random.randint(120,230)))
g2=lay.filter(ImageFilter.GaussianBlur(5)); bg.paste(g2,(0,0),g2); bg.paste(lay,(0,0),lay)
a=np.asarray(bg).astype(np.float32); yy,xx=np.mgrid[0:H,0:W]; v=1-0.45*(((xx-W/2)/(W*0.75))**2+((yy-H*0.55)/(H*0.62))**2); v=np.clip(v,0.3,1)[...,None]
top=np.clip(1-yy/(H*0.36),0,1)[...,None]**1.5*0.72
a=a*v*(1-top); bg=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
def puppet(path,crop,s,px,py,rimc,flip=False):
    P=Image.open(path).convert("RGBA").crop(crop)
    if flip: P=P.transpose(Image.FLIP_LEFT_RIGHT)
    P=P.resize((int(P.width*s),int(P.height*s)),Image.LANCZOS)
    pad=60; Pp=Image.new("RGBA",(P.width+pad*2,P.height+pad*2),(0,0,0,0)); Pp.paste(P,(pad,pad),P); al=Pp.split()[3]
    stroke=al.filter(ImageFilter.MaxFilter(21)); rim=al.filter(ImageFilter.MaxFilter(41)).filter(ImageFilter.GaussianBlur(16))
    sh=Image.new("RGBA",Pp.size,(0,0,0,0)); sh.putalpha(stroke.point(lambda q:int(q*0.7))); sh=sh.filter(ImageFilter.GaussianBlur(22)); bg.paste(sh,(px+18,py+30),sh)
    rl=Image.new("RGBA",Pp.size,rimc+(0,)); rl.putalpha(rim.point(lambda q:int(q*0.95))); bg.paste(rl,(px,py),rl)
    st=Image.new("RGBA",Pp.size,(255,255,255,0)); st.putalpha(stroke); bg.paste(st,(px,py),st); bg.paste(Pp,(px,py),Pp); return Pp.size
def textlayer(txt,font,size):
    f=ImageFont.truetype(font,size); d=ImageDraw.Draw(bg); tw=d.textlength(txt,font=f); bb=f.getbbox(txt); return f,tw,bb
def premium_text(txt,size,y,fill="gold",stroke=14,glowc=(255,110,20),font=FX,tilt=0):
    f=ImageFont.truetype(font,size); tw=ImageDraw.Draw(bg).textlength(txt,font=f); bb=f.getbbox(txt); th=bb[3]
    L=Image.new("RGBA",(int(tw)+stroke*4+40,th+stroke*4+60),(0,0,0,0)); m=Image.new("L",L.size,0); ImageDraw.Draw(m).text((stroke*2+20,stroke*2+10),txt,font=f,fill=255)
    out=m.filter(ImageFilter.MaxFilter(stroke*2+1)); 
    g=Image.new("RGBA",L.size,glowc+(0,)); g.putalpha(out.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(26)).point(lambda q:int(q*0.85)))
    sh=Image.new("RGBA",L.size,(0,0,0,0)); sh.putalpha(out.filter(ImageFilter.GaussianBlur(8))); 
    blk=Image.new("RGBA",L.size,(10,6,4,255)); blk.putalpha(out)
    if fill=="gold":
        grad=np.zeros((L.size[1],L.size[0],4),np.uint8); ys=np.linspace(0,1,L.size[1])[:,None]
        top=np.array([255,246,190]); mid=np.array([255,196,40]); low=np.array([214,110,10])
        col=np.where(ys<0.5,top+(mid-top)*(ys/0.5),mid+(low-mid)*((ys-0.5)/0.5)); grad[...,:3]=col[:,None,:].repeat(L.size[0],1)[:,:,0,:] if col.ndim==3 else np.repeat(col[:,None,:],L.size[0],1); grad[...,3]=np.asarray(m)
        face=Image.fromarray(grad,"RGBA")
        hl=Image.new("RGBA",L.size,(255,255,255,0)); hm=Image.new("L",L.size,0); ImageDraw.Draw(hm).rectangle([0,0,L.size[0],int(stroke*2+10+th*0.42)],fill=110); hl.putalpha(ImageChops.multiply(hm,m)); 
    else:
        face=Image.new("RGBA",L.size,fill+(255,)); face.putalpha(m); hl=None
    comp=Image.new("RGBA",L.size,(0,0,0,0)); comp.alpha_composite(g); comp.alpha_composite(blk); comp.alpha_composite(face)
    if hl: comp.alpha_composite(hl)
    if tilt: comp=comp.rotate(tilt,resample=Image.BICUBIC,expand=True); sh=sh.rotate(tilt,resample=Image.BICUBIC,expand=True)
    x=(W-comp.size[0])//2; bg.paste(sh,(x+10,int(y*H)+16),sh); bg.paste(comp,(x,int(y*H)),comp)

def fit(txt,font,maxw,start):
    s=start
    while ImageDraw.Draw(bg).textlength(txt,font=ImageFont.truetype(font,s))>maxw: s-=4
    return s

# characters
gw,gh=puppet("/home/user/pack/tc/guard.png",(140,90,1110,1530),0.50,-40,H-int(1440*0.5)-60,(80,150,255))
d=ImageDraw.Draw(bg)
for (x0,y0,x1,y1) in [(110,1215,70,1140),(190,1190,190,1105),(270,1215,310,1140)]:
    d.line([(x0,y0),(x1,y1)],fill=(0,0,0),width=22); d.line([(x0,y0),(x1,y1)],fill=(255,225,60),width=12)
for (x,y) in [(395,1300),(110,1330)]:
    d.polygon([(x,y-30),(x-16,y+4),(x+16,y+4)],fill=(150,210,255),outline=(0,0,0)); d.ellipse([x-16,y-10,x+16,y+22],fill=(150,210,255),outline=(0,0,0),width=4)
puppet("/home/user/pack/tc/puppet.png",(218,163,1185,1527),0.70,W-int(967*0.70)-50,H-int(1364*0.70)-40,(255,150,50))
# arrow pointing at the ship
lay=Image.new("RGBA",(W,H),(0,0,0,0)); dl=ImageDraw.Draw(lay)
pts=[(560+ (300-560)*t + 220*math.sin(math.pi*t)*0.0, 780+(1010-780)*t - 160*math.sin(math.pi*t)) for t in np.linspace(0,1,40)]
for wdt,col in [(46,(0,0,0,255)),(30,(235,30,40,255))]:
    dl.line(pts,fill=col,width=wdt,joint="curve")
ex,ey=pts[-1]; px_,py_=pts[-4]; ang=math.atan2(ey-py_,ex-px_)
def tri(s): return [(ex+math.cos(ang)*s*1.1,ey+math.sin(ang)*s*1.1),(ex+math.cos(ang+2.3)*s,ey+math.sin(ang+2.3)*s),(ex+math.cos(ang-2.3)*s,ey+math.sin(ang-2.3)*s)]
dl.polygon(tri(70),fill=(0,0,0,255)); dl.polygon(tri(52),fill=(235,30,40,255))
sh=Image.new("RGBA",(W,H),(0,0,0,0)); sh.putalpha(lay.split()[3].filter(ImageFilter.GaussianBlur(10)).point(lambda q:int(q*0.6))); bg.paste(sh,(8,12),sh); bg.paste(lay,(0,0),lay)
# text
premium_text("HE DRAGGED",fit("HE DRAGGED",FB,700,130),0.025,fill=(255,255,255),stroke=11,glowc=(80,140,255),font=FB)
premium_text("70 WARSHIPS",fit("70 WARSHIPS",FX,1010,240),0.083,fill="gold",stroke=16,glowc=(255,120,10))
rib=Image.new("RGBA",(900,170),(0,0,0,0)); dr=ImageDraw.Draw(rib); dr.polygon([(30,20),(870,0),(890,140),(10,160)],fill=(205,24,34,255),outline=(0,0,0,255),width=9)
f=ImageFont.truetype(FX,110); tw=dr.textlength("OVER A HILL?!",font=f); dr.text(((900-tw)/2,14),"OVER A HILL?!",font=f,fill=(255,255,255),stroke_width=5,stroke_fill=(80,0,0))
rib=rib.rotate(-3,resample=Image.BICUBIC,expand=True); rs=Image.new("RGBA",rib.size,(0,0,0,0)); rs.putalpha(rib.split()[3].filter(ImageFilter.GaussianBlur(10)).point(lambda q:int(q*0.7)))
rx=(W-rib.size[0])//2; ry=int(H*0.205); bg.paste(rs,(rx+10,ry+16),rs); bg.paste(rib,(rx,ry),rib)
f1=ImageFont.truetype(FB,46); d=ImageDraw.Draw(bg); t1="IN ONE NIGHT  •  1453"; w=d.textlength(t1,font=f1)+70; cx=W/2; y0=int(H*0.315)
lay=Image.new("RGBA",(W,H),(0,0,0,0)); ImageDraw.Draw(lay).rounded_rectangle([cx-w/2,y0,cx+w/2,y0+84],radius=42,fill=(12,10,14,215),outline=(255,196,60,255),width=5); bg.paste(lay,(0,0),lay)
d=ImageDraw.Draw(bg); d.text((cx-d.textlength(t1,font=f1)/2,y0+14),t1,font=f1,fill=(255,214,90))
a=np.asarray(bg).astype(np.float32); a+=np.random.default_rng(3).normal(0,4,a.shape); bg=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
bg.save("/home/user/pack/Stick3D-Pack/99-exports/thumbnail-Constantinople-v2.jpg",quality=96); bg.resize((540,960),Image.LANCZOS).save(S+"thumb_s.png"); print("ok")
