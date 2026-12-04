import math, random
random.seed(7)
def curls(cx, cy, rx, ry, n, cols, w, size=(5,9), mask=None):
    out=[]
    for _ in range(n):
        a=random.uniform(0,2*math.pi); r=math.sqrt(random.random())
        x=cx+rx*r*math.cos(a); y=cy+ry*r*math.sin(a)
        if mask and not mask(x,y): continue
        s=random.uniform(*size); rot=random.uniform(0,360); c=random.choice(cols)
        out.append(f'<path d="M{-s:.1f} 0a{s:.1f} {s:.1f} 0 1 1 {s*0.9:.1f} {s*0.9:.1f}" transform="translate({x:.1f} {y:.1f}) rotate({rot:.0f})" stroke="{c}" stroke-width="{w}" fill="none" stroke-linecap="round"/>')
    return '\n'.join(out)
def fur(points, r, col):
    return ''.join(f'<circle cx="{x}" cy="{y}" r="{r+random.uniform(-2,3):.1f}" fill="{col}"/>' for x,y in points)
def along(p0,p1,n):
    return [(round(p0[0]+(p1[0]-p0[0])*i/(n-1),1), round(p0[1]+(p1[1]-p0[1])*i/(n-1),1)) for i in range(n)]

# hair silhouette: centred on head at (150,118)
hair_back = '<path d="M150 52c-44 0-70 30-72 66-2 28 -8 44 -12 62 -4 20 6 36 22 40 10 3 18-4 24-6l76 0c6 2 14 9 24 6 16-4 26-20 22-40-4-18-10-34-12-62-2-36-28-66-72-66z" fill="url(#pelo)"/>'
hair_front = '<path d="M150 56c-36 0-58 22-60 50 10-16 28-26 44-28-6 8-8 16-6 22 12-14 30-22 52-20 16 2 26 10 32 22 0-28-24-46-62-46z" fill="url(#pelo)"/>'
inside=lambda x,y: True
face=lambda x,y: ((x-150)/43)**2+((y-136)/54)**2<1 or (110<x<190 and 96<y<140 and ((x-150)/40)**2+((y-130)/48)**2<1.15)
hm=lambda x,y: (not face(x,y)) and y<222 and not (y>170 and 118<x<182) and not (166<x<216 and 156<y<236)
c1 = curls(150,140,70,82,330,["#efd3a0","#e8c588","#f3dcae"],2,(4,7),hm)
c2 = curls(150,140,70,82,220,["#9a7040","#8a6236","#a87d48"],1.7,(4,7),hm)
c3 = curls(150,76,46,18,45,["#efd3a0","#e8c588","#9a7040"],1.8,(3.5,6))

c4 = curls(92,192,22,30,60,["#efd3a0","#e8c588","#9a7040"],1.9,(4,6.5),hm)+curls(208,186,22,30,40,["#efd3a0","#e8c588","#9a7040"],1.9,(4,6.5),hm)
coat_l = along((92,206),(64,330),18)+along((64,330),(70,420),10)
coat_r = along((208,206),(238,330),18)+along((238,330),(232,420),10)
lap_l = along((124,212),(128,300),16)+along((128,300),(122,420),14)
lap_r = along((176,212),(172,300),16)+along((172,300),(178,420),14)

svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 420" role="img" aria-label="Ilustración de Laly con abrigo de mink y un perfume">
<defs>
<radialGradient id="fondo" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#f3d6db"/></radialGradient>
<linearGradient id="piel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7d7c3"/><stop offset="1" stop-color="#ecbfa3"/></linearGradient>
<linearGradient id="mink" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c99a6a"/><stop offset=".55" stop-color="#a9784b"/><stop offset="1" stop-color="#875a36"/></linearGradient>
<radialGradient id="pelo" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#e6c58c"/><stop offset=".7" stop-color="#c29659"/><stop offset="1" stop-color="#a77c45"/></radialGradient>
<linearGradient id="vestido" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2730"/><stop offset="1" stop-color="#16131a"/></linearGradient>
<linearGradient id="frascoL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8d1da"/><stop offset="1" stop-color="#e79aac"/></linearGradient>
</defs>
<rect width="300" height="420" rx="24" fill="url(#fondo)"/>
<g fill="#c9ad86"><path d="M44 70l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="M256 52l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M262 250l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>

{hair_back}
{c2}

<!-- vestido negro -->
<path d="M112 214c10 6 24 10 38 10s28-4 38-10l14 206h-104z" fill="url(#vestido)"/>
<!-- cuello y escote -->
<path d="M138 168h24v30c0 8-6 14-12 14s-12-6-12-14z" fill="url(#piel)"/>
<path d="M126 206c8 14 16 22 24 26 8-4 16-12 24-26-8-4-16-6-24-6s-16 2-24 6z" fill="url(#piel)"/>
<!-- collar de perlas -->
<g fill="#fdfaf3" stroke="#d8c9b0" stroke-width=".7">{''.join(f'<circle cx="{150+18*math.sin(t):.1f}" cy="{206+12*math.cos(t)-2:.1f}" r="2.6"/>' for t in [i*0.32-1.6 for i in range(11)])}</g>

<!-- abrigo de mink sobre los hombros -->
<path d="M150 204c-30 0-52 2-62 8-20 12-28 60-30 120l-4 88h70l2-150c-2-30 4-52 24-66z" fill="url(#mink)"/>
<path d="M150 204c30 0 52 2 62 8 20 12 28 60 30 120l4 88h-70l-2-150c2-30-4-52-24-66z" fill="url(#mink)"/>
<g fill="#b98a5a">{fur(coat_l,6,"#b2835a")}{fur(coat_r,6,"#b2835a")}</g>
<g>{fur(lap_l,8,"#b8895c")}{fur(lap_r,8,"#b8895c")}</g>
<g opacity=".6">{fur([(x-2,y-1) for x,y in lap_l[::2]],4,"#d2a978")}{fur([(x+2,y-1) for x,y in lap_r[::2]],4,"#d2a978")}</g>
<g stroke="#7a5233" stroke-width="1.6" fill="none" opacity=".35" stroke-linecap="round">
<path d="M84 260c4 14 4 30 0 44"/><path d="M98 300c4 16 4 36 0 52"/><path d="M216 260c-4 14-4 30 0 44"/><path d="M202 300c-4 16-4 36 0 52"/></g>

<!-- brazo y mano levantada con el perfume -->
<path d="M214 268c-10-20-20-38-34-48l-8 14c12 10 20 24 26 40z" fill="url(#mink)"/>
<g transform="translate(176 196) rotate(-12)">
  <rect x="9" y="-30" width="12" height="9" rx="2" fill="#1f1b1d"/><rect x="12" y="-22" width="6" height="5" fill="#c9ad86"/>
  <rect x="0" y="-18" width="30" height="34" rx="8" fill="url(#frascoL)"/><rect x="5" y="-13" width="4" height="22" rx="2" fill="#fff" opacity=".6"/>
  <path d="M-4 10c2-6 10-8 18-6 8 1 16 3 18 8 2 6-4 12-14 13-10 1-20-3-22-9z" fill="url(#piel)"/>
  <path d="M2 12c5-2 12-2 18 0" stroke="#d9a688" stroke-width="1.4" fill="none" stroke-linecap="round"/>
</g>
<g fill="#c89c6c">{fur(along((182,228),(206,264),7),6,"#b8895c")}</g>

<!-- cabeza ligeramente inclinada -->
<g transform="rotate(-5 150 128)">
<ellipse cx="150" cy="130" rx="36" ry="45" fill="url(#piel)"/>
<ellipse cx="114" cy="136" rx="5" ry="8" fill="#efc6aa"/><ellipse cx="186" cy="136" rx="5" ry="8" fill="#efc6aa"/>
<circle cx="114" cy="146" r="3.2" fill="#fdfaf3" stroke="#d8c9b0" stroke-width=".7"/><circle cx="186" cy="146" r="3.2" fill="#fdfaf3" stroke="#d8c9b0" stroke-width=".7"/>
<path d="M126 114c6-4 14-5 20-2" stroke="#8a6440" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<path d="M156 112c6-3 14-2 20 2" stroke="#8a6440" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<ellipse cx="136" cy="125" rx="9" ry="4.5" fill="#d9a07f" opacity=".55"/><ellipse cx="166" cy="125" rx="9" ry="4.5" fill="#d9a07f" opacity=".55"/>
<!-- ojos entrecerrados, coquetos -->
<path d="M128 128c4-4 12-4 16 0c-4 3-12 3-16 0z" fill="#fff"/><path d="M158 128c4-4 12-4 16 0c-4 3-12 3-16 0z" fill="#fff"/>
<circle cx="137.5" cy="128" r="3.3" fill="#4a2c1a"/><circle cx="167.5" cy="128" r="3.3" fill="#4a2c1a"/>
<circle cx="138.6" cy="127" r="1" fill="#fff"/><circle cx="168.6" cy="127" r="1" fill="#fff"/>
<path d="M126 127c5-6 14-6 19-1" stroke="#1f1b1d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<path d="M157 126c5-5 14-5 19 1" stroke="#1f1b1d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<path d="M126 127l-4-3M176 127l4-3" stroke="#1f1b1d" stroke-width="1.6" stroke-linecap="round"/>
<path d="M129 131c4 2 10 2 14 0M159 131c4 2 10 2 14 0" stroke="#3a6fc4" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M151 132c-1 8-3 12 0 14 2 1 4 0 5-1" stroke="#cf9476" stroke-width="1.7" fill="none" stroke-linecap="round"/>
<circle cx="128" cy="146" r="8" fill="#f0a39a" opacity=".3"/><circle cx="174" cy="146" r="8" fill="#f0a39a" opacity=".3"/>
<circle cx="140" cy="152" r="1.1" fill="#8a5a40"/>
<path d="M139 156c5-3 8-3 12-1 4-2 7-2 12 1-4 9-20 9-24 0z" fill="#d22a32"/>
<path d="M141 157c6 2 14 2 20 0" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".8"/>
{hair_front}
{c3}
</g>
{c1}
{c4}
</svg>'''
# c1 (light curls) over whole hair area would cover face: restrict by mask
open('/home/user/scripts/laly.svg','w').write(svg)
