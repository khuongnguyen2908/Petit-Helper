# Chia logo huy hiệu (ảnh nền trắng) thành mẫu pixel cho lam-icon-trinh-sat.py.
# Chạy: python -I chia-logo-pixel.py <số ô ngang khiên, vd 27> <ngưỡng, vd 0.32> <ảnh logo.png>
# Ra: luoi3-<n>.txt (mẫu chữ, dán vào PATTERN) + so-sanh3-<n>.png (màu logo | màu đường petitmaker).
# Số đo khiên (SH_*) đo trên logo người dùng gửi 19/12 (1024×768); logo khác thì đo lại.
import sys, json
from PIL import Image, ImageDraw
from collections import deque, Counter, defaultdict
im=Image.open(sys.argv[3] if len(sys.argv)>3 else 'logo.png').convert('RGB'); Wi,Hi=im.size; px=im.load()
def cls(c):
    r,g,b=c
    if b-r>40: return 5
    v=(r+g+b)/3
    if v>=243: return 1
    if v>=215: return 2
    if v>=180: return 3
    return 4
C=[[cls(px[x,y]) for x in range(Wi)] for y in range(Hi)]
q=deque([(0,0)]); seen=bytearray(Wi*Hi); seen[0]=1
while q:
    x,y=q.popleft(); C[y][x]=0
    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
        a,b=x+dx,y+dy
        if 0<=a<Wi and 0<=b<Hi and not seen[b*Wi+a] and C[b][a]==1: seen[b*Wi+a]=1; q.append((a,b))
# connected components of blue / white = feathers
comp=[[-1]*Wi for _ in range(Hi)]; info=[]
for y in range(Hi):
    for x in range(Wi):
        if C[y][x] in (1,5) and comp[y][x]<0:
            k=len(info); col=C[y][x]; n=0; st=[(x,y)]; comp[y][x]=k
            while st:
                a,b=st.pop(); n+=1
                for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
                    u,v=a+dx,b+dy
                    if 0<=u<Wi and 0<=v<Hi and comp[v][u]<0 and C[v][u]==col: comp[v][u]=k; st.append((u,v))
            info.append((col,n))
print('feathers:', Counter(c for c,n in info if n>150))
SH_X0,SH_X1,SH_T,SH_SIDE,SH_PX,SH_PY=255,779,73,600,512,714
NCOL=int(sys.argv[1]) if len(sys.argv)>1 else 27      # cells across the shield
cs=(SH_X1-SH_X0+1)/NCOL
GX0=SH_X0-cs; GY0=SH_T-2*cs
GW=NCOL+2; GH=int((745-GY0)/cs)+1
def inshield(X,Y):
    if Y<SH_T or Y>SH_PY or X<SH_X0 or X>SH_X1: return False
    if Y<=SH_SIDE: return True
    half=(SH_X1-SH_X0)/2
    return abs(X-SH_PX) <= half*(SH_PY-Y)/(SH_PY-SH_SIDE)
cell_comp={}; 
for gy in range(GH):
    for gx in range(GW):
        cnt=Counter(); tot=0
        for y in range(int(GY0+gy*cs),int(GY0+(gy+1)*cs)):
            for x in range(int(GX0+gx*cs),int(GX0+(gx+1)*cs)):
                if 0<=x<Wi and 0<=y<Hi:
                    tot+=1
                    if comp[y][x]>=0 and info[comp[y][x]][1]>150: cnt[comp[y][x]]+=1
        if cnt:
            k,n=cnt.most_common(1)[0]
            TH=float(sys.argv[2]) if len(sys.argv)>2 else 0.42
            if n/tot>=TH: cell_comp[(gx,gy)]=(k,n/tot)
# separate touching feathers of the same colour: drop the weaker cell
changed=True
while changed:
    changed=False
    for (gx,gy),(k,f) in sorted(cell_comp.items(), key=lambda t:t[1][1]):
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            o=cell_comp.get((gx+dx,gy+dy))
            if o and o[0]!=k and info[o[0]][0]==info[k][0] and o[1]>=f:
                del cell_comp[(gx,gy)]; changed=True; break
        if changed: break
G=[]
for gy in range(GH):
    row=''
    for gx in range(GW):
        X=GX0+(gx+.5)*cs; Y=GY0+(gy+.5)*cs
        if (gx,gy) in cell_comp: row+='B' if info[cell_comp[(gx,gy)][0]][0]==5 else 'W'; continue
        near=any((gx+dx,gy+dy) in cell_comp for dx,dy in((1,0),(-1,0),(0,1),(0,-1)))
        ins=inshield(X,Y)
        if not ins: row+='O' if near else '.'; continue
        edge=any(not inshield(X+dx*cs,Y+dy*cs) for dx,dy in((1,0),(-1,0),(0,1),(0,-1)))
        cross=abs(X-SH_PX)<cs*0.5 or abs(Y-310)<cs*0.5
        row+='K' if (edge or cross or near) else 'S'
    G.append(row)
# trim empty rows
while G and set(G[0])=={'.'}: G.pop(0)
while G and set(G[-1])=={'.'}: G.pop()
print(len(G[0]),'x',len(G))
print('\n'.join(G))
open('luoi3-%d.txt'%NCOL,'w').write('\n'.join(G))
pal={'.':(120,170,100),'S':(165,165,154),'K':(106,105,111),'O':(106,105,111),'W':(204,200,192),'B':(139,164,192)}
pal2={'.':(255,255,255),'S':(233,233,233),'K':(170,170,170),'O':(140,140,140),'W':(255,255,255),'B':(61,93,168)}
ims=[]
for P in (pal2,pal):
    Sz=14;out=Image.new('RGB',(len(G[0])*Sz,len(G)*Sz));d=ImageDraw.Draw(out)
    for y,r in enumerate(G):
        for x,ch in enumerate(r): d.rectangle([x*Sz,y*Sz,x*Sz+Sz-1,y*Sz+Sz-1],fill=P[ch])
    ims.append(out)
c=Image.new('RGB',(ims[0].width*2+20,ims[0].height),'white');c.paste(ims[0],(0,0));c.paste(ims[1],(ims[0].width+20,0));c.save('so-sanh3-%d.png'%NCOL)
