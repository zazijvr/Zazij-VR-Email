#!/usr/bin/env python3
"""Panáčci sekcí (public/vr_*.svg) podle briefu Zažij VR (~/Desktop/ZazijVR-grafika/Brief-panacek-pro-Claude.pdf).

Tělo je originální kresba VR-darek z firemní sady (bez dárku); v rukou drží předmět sekce
(obálka, vlaštovka, papír s tužkou, záložka s hvězdou, obálka s výstrahou, koš, kalendář).
Jedna barva, čára 0,9 % plátna (záře 1,9×, jádro 0,36×), kresba 66 % výšky, spodek v 83 %.
Barvy přes CSS proměnné --vr-m-line / --vr-m-core (motivy), Santova čepice .vr-m-hat jen ve vánočním motivu.
vr_mascot.svg (úvodní obrazovka) = vr_panacek_thanks beze změny kresby.

Spuštění: python3 scripts/gen-mascots.py [výstupní složka, výchozí public]
"""
import os, sys
import re
GRAF = os.path.expanduser("~/Desktop/ZazijVR-grafika/02-ilustrace/svg")
SRC = f"{GRAF}/VR-darek.svg"
s=open(SRC).read()
vb=[float(x) for x in re.search(r'viewBox="([^"]+)"',s).group(1).split()]
d=re.search(r'<path id="l0" d="([^"]+)"',s).group(1)
subs=['M'+x for x in d.split('M') if x.strip()]
W=1100/vb[2]
def px(x,y): return ((x-vb[0])*W,(y-vb[1])*W)
def sv(x,y): return (x/W+vb[0], y/W+vb[1])
keep=[]
DROP={63,64,65,66,67}|set(range(90,101))
for IDX,p in enumerate(subs):
    nums=[float(x) for x in re.findall(r'-?\d+\.?\d*',p)]
    pts=[px(nums[i],nums[i+1]) for i in range(0,len(nums)-1,2)]
    minx=min(a for a,b in pts); miny=min(b for a,b in pts)
    if minx>=579 and miny>=430: continue
    if IDX in DROP: continue
    keep.append(p)
BASE=''.join(keep)
import math
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
os.makedirs(OUT, exist_ok=True)

def P(x, y):  # z náhledových px (1100) do souřadnic SVG
    X, Y = sv(x, y); return f'{X:.1f} {Y:.1f}'

def rrect(x0, y0, x1, y1, r):
    return (f'M{P(x0+r,y0)}L{P(x1-r,y0)}Q{P(x1,y0)} {P(x1,y0+r)}L{P(x1,y1-r)}Q{P(x1,y1)} {P(x1-r,y1)}'
            f'L{P(x0+r,y1)}Q{P(x0,y1)} {P(x0,y1-r)}L{P(x0,y0+r)}Q{P(x0,y0)} {P(x0+r,y0)}Z')
def poly(pts, close=False):
    s = 'M' + 'L'.join(P(*p) for p in pts)
    return s + ('Z' if close else '')
def line(a, b): return poly([a, b])
def star(cx, cy, R, r, rot=-90):
    pts = []
    for i in range(10):
        a = math.radians(rot + i * 36); rr = R if i % 2 == 0 else r
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return poly(pts, True)
def circle(cx, cy, r):
    return f'M{P(cx-r,cy)}A{r/W:.1f} {r/W:.1f} 0 1 0 {P(cx+r,cy)}A{r/W:.1f} {r/W:.1f} 0 1 0 {P(cx-r,cy)}'
def dot(x, y): return f'M{P(x,y)}L{P(x+0.1,y)}'

L = 585  # levý okraj předmětu = konce rukou
envelope = rrect(L, 485, 850, 712, 14) + poly([(L+6, 493), (717, 610), (844, 493)])

props = {
 'inbox': [envelope],
 'drafts': [rrect(L, 455, 780, 712, 12) + poly([(620,520),(745,520)]) + poly([(620,570),(745,570)]) + poly([(620,620),(700,620)]),
            # tužka šikmo přes pravý okraj papíru
            poly([(842,450),(872,480),(748,668),(712,690),(718,650),(842,450)]) + line((818,478),(848,505)) + line((718,650),(748,668))],
 'sent': [envelope, poly([(905,395),(1035,335),(985,455),(960,420)], True) + line((1035,335),(960,420)) + line((960,420),(955,450)) + line((955,450),(985,455))
          + line((870,455),(900,440)) + line((830,470),(850,462))],
 'spam': None,  # níže (potřebuje masku)
 'trash': [rrect(L, 525, 815, 712, 14) + rrect(L-8, 492, 823, 525, 8) + rrect(665, 466, 735, 492, 6)
           + line((645,560),(645,680)) + line((700,560),(700,680)) + line((755,560),(755,680))],
 'important': [poly([(L,470),(800,470),(800,712),(692,650),(L,712)], True) + star(692, 575, 70, 30)],
 'calendar': [rrect(L, 475, 850, 712, 14) + line((L,530),(850,530))
              + line((645,445),(645,500)) + line((790,445),(790,500))
              + line((625,580),(810,580)) + line((625,630),(810,630)) + line((625,680),(810,680))
              + line((687,580),(687,680)) + line((748,580),(748,680))
              + poly([(763,655),(776,668),(796,640)])],
}
# Spam: obálka + výstražný trojúhelník, který obálku zakrývá
tri = poly([(800,430),(890,585),(710,585)], True)
props['spam'] = [envelope, tri + line((800,480),(800,535)) + dot(800,560)]
spam_mask_poly = [(800,405),(915,600),(685,600)]


# Santova čepice – jen ve vánočním motivu (CSS: :root[data-theme="xmas"] .vr-mascot .vr-m-hat)
def hat_svg(sw):
    cone = 'M' + P(330,228) + 'C' + P(350,120) + ' ' + P(520,70) + ' ' + P(650,115) + 'C' + P(700,135) + ' ' + P(720,175) + ' ' + P(715,215) + 'C' + P(680,175) + ' ' + P(630,165) + ' ' + P(598,215) + 'Z'
    band = 'M' + P(312,215) + 'C' + P(400,180) + ' ' + P(520,180) + ' ' + P(605,200) + 'Q' + P(625,206) + ' ' + P(618,226) + 'L' + P(612,240) + 'Q' + P(606,256) + ' ' + P(588,250) + 'C' + P(510,230) + ' ' + P(410,232) + ' ' + P(330,262) + 'Q' + P(310,268) + ' ' + P(304,250) + 'L' + P(300,238) + 'Q' + P(296,222) + ' ' + P(312,215) + 'Z'
    X, Y = sv(716, 222); r = 30 / W
    return (f'<g class="vr-m-hat" display="none" stroke="none">'
            f'<path d="{cone}" fill="#d62839"/><path d="{band}" fill="#ffffff"/>'
            f'<circle cx="{X:.1f}" cy="{Y:.1f}" r="{r:.1f}" fill="#ffffff"/></g>')

def bbox(ds):
    xs, ys = [], []
    for d in ds:
        n = [float(v) for v in re.findall(r'-?\d+\.?\d*', re.sub(r'A[^A-Za-z]*?(?=[A-Za-z]|$)', lambda m: m.group(0), d))]
        # z oblouků bereme jen body (poslední dvojice); pro jednoduchost všechny dvojice
        xs += n[0::2]; ys += n[1::2]
    return min(xs), min(ys), max(xs), max(ys)

def write(name, layers, mask=None, base=BASE):
    allds = [base] + [d for d in layers]
    # bbox jen z čar postavy a předmětů (oblouky kruhů obsahují poloměry – vynechat)
    x0, y0, x1, y1 = bbox([d for d in allds if 'A' not in d])
    h = y1 - y0; w = x1 - x0
    S = max(h / 0.66, w / 0.94)
    vx = (x0 + x1) / 2 - S / 2; vy = y1 - 0.83 * S
    sw = 0.009 * S; blur = 10.4 / 1000 * S
    pid = f'vr-{name}'
    defs = [f'<filter id="{pid}-g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="{blur:.1f}"/></filter>']
    paths = []
    for i, d in enumerate(allds):
        paths.append((f'{pid}-{i}', d, None))
    if mask:
        mpts = ' '.join(f'{sv(x,y)[0]:.1f},{sv(x,y)[1]:.1f}' for x, y in mask[1])
        defs.append(f'<mask id="{pid}-m" maskUnits="userSpaceOnUse" x="{vx:.0f}" y="{vy:.0f}" width="{S:.0f}" height="{S:.0f}">'
                    f'<rect x="{vx:.0f}" y="{vy:.0f}" width="{S:.0f}" height="{S:.0f}" fill="white"/><polygon points="{mpts}" fill="black"/></mask>')
        paths[mask[0]] = (paths[mask[0]][0], paths[mask[0]][1], f'{pid}-m')
    def layer(stroke, width, extra='', cls=''):
        out = []
        for pidx, d, m in paths:
            u = f'<path d="{d}"/>'
            out.append(f'<g mask="url(#{m})">{u}</g>' if m else u)
        return f'<g class="{cls}" style="stroke:{stroke}" stroke-width="{width:.2f}"{extra}>' + ''.join(out) + '</g>'
    body = (layer('var(--vr-m-line,#01daf6)', sw * 1.9, f' opacity=".55" filter="url(#{pid}-g)"', 'vr-m-glow')
            + layer('var(--vr-m-line,#01daf6)', sw, '', 'vr-m-line')
            + layer('var(--vr-m-core,#d2fdff)', sw * 0.36, ' opacity=".7"', 'vr-m-core'))
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vx:.1f} {vy:.1f} {S:.1f} {S:.1f}">'
           f'<defs>{"".join(defs)}</defs><g fill="none" stroke-linecap="round" stroke-linejoin="round">{body}</g>{hat_svg(sw)}</svg>\n')
    open(f'{OUT}/vr_{name}.svg', 'w').write(svg)
    return (vx, vy, S)

for name, layers in props.items():
    write(name, layers, mask=(1, spam_mask_poly) if name == 'spam' else None)

# Úvodní obrazovka: základní póza „palec nahoru“ (vr_panacek_thanks) beze změny kresby, jen s barvami motivu
t = open(f'{GRAF}/vr_panacek_thanks.svg').read()
t = t.replace('id="g"', 'id="vr-mascot-g"').replace('url(#g)', 'url(#vr-mascot-g)').replace('id="l0"', 'id="vr-mascot-l0"').replace('href="#l0"', 'href="#vr-mascot-l0"')
t = t.replace('stroke="#01daf6"', 'style="stroke:var(--vr-m-line,#01daf6)"').replace('stroke="#d2fdff"', 'style="stroke:var(--vr-m-core,#d2fdff)"')
open(f'{OUT}/vr_mascot.svg', 'w').write(t)
print('ok')
