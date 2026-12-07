"""Re-perfila el borde blanco de pegatina: separa el dibujo del borde blanco, quita restos
sueltos y vuelve a trazar el borde con el mismo grosor y bordes suavizados."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd

def art_mask(rgba, src_is_flat=False):
    a=rgba.astype(float); al=a[...,3]; rgb=a[...,:3]
    lum=rgb.mean(2); sat=rgb.max(2)-rgb.min(2)
    # "fondo o borde": transparente, o claro/gris poco saturado (borde blanco, sombra)
    bgish=(al<40)|((sat<45)&(lum>105))
    seed=np.zeros_like(bgish); seed[0,:]=seed[-1,:]=seed[:,0]=seed[:,-1]=True
    seed&=bgish
    if not seed.any(): seed=(al<40)
    ext=nd.binary_propagation(seed,mask=bgish)
    art=~ext & (al>100)
    return art

def clean(art):
    lab,n=nd.label(art)
    if n<=1: return art
    sizes=nd.sum(art,lab,range(1,n+1)); tot=sizes.sum()
    h,w=art.shape; keep=np.zeros(n+1,bool)
    edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    for i,s in enumerate(sizes,1):
        frac=s/tot
        keep[i]= not ((i in edge and frac<0.03) or frac<0.0015)
    return keep[lab]

def est_r(rgba, art):
    al=rgba[...,3]; d=nd.distance_transform_edt(~art)
    ring=(al>200)&~art
    v=d[ring]
    return float(np.percentile(v,90)) if v.size else None

def rebuild(rgba, art, r, pad):
    h,w=art.shape
    A=np.zeros((h+2*pad,w+2*pad),bool); A[pad:pad+h,pad:pad+w]=art
    R=np.zeros((h+2*pad,w+2*pad,4),np.uint8); R[pad:pad+h,pad:pad+w]=rgba
    # cierre para rellenar huecos pequeños como una pegatina troquelada
    st=nd.generate_binary_structure(2,1)
    dist=nd.distance_transform_edt(~A)
    body=dist<=r
    closed=nd.binary_closing(body,structure=st,iterations=int(r*0.8)+1)
    closed=nd.binary_fill_holes(closed)|body
    # respetar los huecos que ya eran transparentes en el original (p. ej. el interior de una O)
    tr=R[...,3]<40; ext=nd.binary_propagation(np.pad(np.zeros((h,w),bool),pad,constant_values=True)&tr,mask=tr)
    holes=tr&~ext&~A
    holes=nd.binary_opening(holes,iterations=1)
    closed&=~holes
    dout=nd.distance_transform_edt(closed)  # distancia al exterior desde dentro
    # alfa suave en el contorno exterior
    dext=nd.distance_transform_edt(~closed)
    alpha=np.clip(0.5+dout-0.0,0,1)*closed + np.clip(0.5-dext,0,1)*(~closed)
    out=np.zeros_like(R); out[...,:3]=255
    # dibujo: se compone sobre blanco (sus bordes ya venían sobre blanco)
    fa=R[...,3:4].astype(float)/255*A[...,None]
    out[...,:3]=(R[...,:3]*fa+255*(1-fa)).astype(np.uint8)
    out[...,3]=(np.clip(alpha,0,1)*255).astype(np.uint8)
    out[A,3]=255
    return out

def process(src, dst, target=None, r=None, scale=3):
    im=Image.open(src).convert('RGBA')
    big=im.resize((im.width*scale,im.height*scale),Image.LANCZOS)
    a=np.array(big)
    art=clean(art_mask(a))
    if r is None:
        r=est_r(a,art)
    else: r=r*scale
    pad=int(r)+6
    out=rebuild(a,art,r,pad)
    img=Image.fromarray(out,'RGBA'); img=img.crop(img.getbbox())
    tgt=target or max(im.size)
    img.thumbnail((tgt,tgt),Image.LANCZOS) if max(img.size)>tgt else None
    if max(img.size)!=tgt:
        s=tgt/max(img.size); img=img.resize((round(img.width*s),round(img.height*s)),Image.LANCZOS)
    img.save(dst,'WEBP',quality=92,method=6)
    return r/scale, img.size

if __name__=="__main__":
    src,dst=sys.argv[1],sys.argv[2]
    tgt=int(sys.argv[3]) if len(sys.argv)>3 and sys.argv[3]!='-' else None
    r=float(sys.argv[4]) if len(sys.argv)>4 else None
    print(dst,*process(src,dst,tgt,r))
