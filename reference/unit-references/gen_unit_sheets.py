import json,os,math
OUT="unitsout"
man=json.load(open(f"{OUT}/units-manifest.json"))
PAPER="#f4f1ea"; INK="#2b2b2b"; THIN="#7a7a72"
SANS='font-family="Helvetica,Arial,sans-serif"'; MONO='font-family="DejaVu Sans Mono,monospace"'
import re
def paths_of(file):
    s=open(f"{OUT}/{file.replace('units/','')}").read()
    d=re.search(r'd="([^"]+)"',s).group(1)
    vb=re.search(r'viewBox="([^"]+)"',s).group(1).split()
    sw=re.search(r'stroke-width="([^"]+)"',s).group(1)
    return d,[float(x) for x in vb],sw

by={}
for m in man: by.setdefault(m['style'],[]).append(m)

for style,items in by.items():
    cols=8; cellW=360; cellH=460
    rows=math.ceil(len(items)/cols)
    W=cols*cellW+80; H=rows*cellH+180
    out=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">']
    out.append(f'<rect width="{W}" height="{H}" fill="{PAPER}"/>')
    out.append(f'<text x="40" y="70" {SANS} font-size="38" font-weight="700" fill="{INK}">HWDS Units — {style}</text>')
    out.append(f'<text x="40" y="106" {MONO} font-size="18" fill="{THIN}">{len(items)} units, real elevations from DXF. Label = W x H mm (actual).</text>')
    for i,m in enumerate(items):
        r=i//cols; c=i%cols
        ox=40+c*cellW; oy=150+r*cellH
        d,vb,sw=paths_of(m['file'])
        vw,vh=vb[2],vb[3]
        # fit into cellW-40 x cellH-90
        avail_w=cellW-50; avail_h=cellH-120
        sc=min(avail_w/vw, avail_h/vh)
        dx=ox+(cellW-vw*sc)/2; dy=oy+(avail_h-vh*sc)/2
        out.append(f'<g transform="translate({dx:.1f},{dy:.1f}) scale({sc:.4f})"><path d="{d}" fill="none" stroke="{INK}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/></g>')
        out.append(f'<text x="{ox+cellW/2:.0f}" y="{oy+cellH-70}" text-anchor="middle" {MONO} font-size="17" fill="{INK}">{m["width_mm"]}x{m["height_mm"]}</text>')
        out.append(f'<text x="{ox+cellW/2:.0f}" y="{oy+cellH-48}" text-anchor="middle" {MONO} font-size="14" fill="{THIN}">{m["category_guess"]}</text>')
    out.append('</svg>')
    open(f"{OUT}/contact-{style}.svg","w").write("\n".join(out))
    print("sheet:",style,rows,"rows")
