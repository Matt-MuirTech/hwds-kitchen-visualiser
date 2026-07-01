import ezdxf, os, json

SRC={
 "modern-shaker":"Moderen shaker units DXF.dxf",
 "modern-inset":"Modern Inset Units DXF.dxf",
 "inframe":"INFRAME UNITS ALL .dxf",
}
SRCDIR="/sessions/eloquent-jolly-feynman/mnt/Claude/Outputs/Kitchen Visualiser/UNIT DRAWINGS"
OUT="/sessions/eloquent-jolly-feynman/mnt/outputs/unitsout"
os.makedirs(OUT,exist_ok=True)

def load_lines(f):
    doc=ezdxf.readfile(os.path.join(SRCDIR,f)); msp=doc.modelspace()
    return [(e.dxf.start.x,e.dxf.start.y,e.dxf.end.x,e.dxf.end.y) for e in msp if e.dxftype()=='LINE']

def segment(L,gap=15):
    ivs=sorted([(min(a,c),max(a,c)) for a,b,c,d in L])
    merged=[]
    for a,b in ivs:
        if merged and a<=merged[-1][1]+gap: merged[-1][1]=max(merged[-1][1],b)
        else: merged.append([a,b])
    clusters=[[] for _ in merged]
    for ln in L:
        cx=(ln[0]+ln[2])/2
        for i,(a,b) in enumerate(merged):
            if a-gap<=cx<=b+gap: clusters[i].append(ln); break
    res=[]
    for c in clusters:
        if not c: continue
        xs=[p for ln in c for p in (ln[0],ln[2])]; ys=[p for ln in c for p in (ln[1],ln[3])]
        res.append(dict(lines=c,x0=min(xs),y0=min(ys),x1=max(xs),y1=max(ys)))
    return res

def guess(w,h):
    if w<300: return "filler / pull-out"
    if h>=1900: return "tall unit"
    if h>=820: return "base unit"
    if h>=735: return "base unit (door face)"
    if h>=600: return "wall unit"
    return "accessory / low unit"

def to_svg(seg,pad=40):
    x0,y0,x1,y1=seg['x0'],seg['y0'],seg['x1'],seg['y1']
    W=x1-x0; H=y1-y0
    vw=W+2*pad; vh=H+2*pad
    sw=max(2.5,max(W,H)/380)
    d=[]
    for a,b,c,e in seg['lines']:
        # normalize + flip Y
        ax=a-x0+pad; ay=(y1-b)+pad
        cx=c-x0+pad; cy=(y1-e)+pad
        d.append(f"M{ax:.1f} {ay:.1f}L{cx:.1f} {cy:.1f}")
    path="".join(d)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vw:.1f} {vh:.1f}" '
            f'width="{vw:.1f}" height="{vh:.1f}">'
            f'<path d="{path}" fill="none" stroke="#222" stroke-width="{sw:.1f}" '
            f'stroke-linecap="round" stroke-linejoin="round"/></svg>'), W, H

manifest=[]
for style,f in SRC.items():
    L=load_lines(f); segs=segment(L)
    sd=os.path.join(OUT,style); os.makedirs(sd,exist_ok=True)
    kept=0
    for i,seg in enumerate(segs):
        W=seg['x1']-seg['x0']; H=seg['y1']-seg['y0']
        if len(seg['lines'])<6 or W<40 or H<100:  # drop artifacts
            continue
        svg,Wr,Hr=to_svg(seg)
        name=f"{style}-{kept:02d}-{round(Wr)}x{round(Hr)}.svg"
        open(os.path.join(sd,name),"w").write(svg)
        manifest.append(dict(style=style,id=f"{style}-{kept:02d}",file=f"units/{style}/{name}",
                             width_mm=round(Wr),height_mm=round(Hr),category_guess=guess(Wr,Hr),
                             line_count=len(seg['lines'])))
        kept+=1
    print(f"{style}: kept {kept} units")

json.dump(manifest,open(os.path.join(OUT,"units-manifest.json"),"w"),indent=2)
print("total units:",len(manifest))
