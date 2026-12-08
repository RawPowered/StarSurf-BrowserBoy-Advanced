# Validate a central gameplay region (outside the corner HUD) without Pillow.
import struct, zlib, sys
from pathlib import Path
p=Path(sys.argv[1]).read_bytes()
assert p[:8]==b'\x89PNG\r\n\x1a\n'
i=8; compressed=[]
while i<len(p):
    n=struct.unpack('>I',p[i:i+4])[0]; k=p[i+4:i+8]; d=p[i+8:i+8+n]; i+=12+n
    if k==b'IHDR':
        w,h,depth,kind,_,_,interlace=struct.unpack('>IIBBBBB',d)
    elif k==b'IDAT': compressed.append(d)
    elif k==b'IEND': break
assert depth==8 and kind in (2,6) and interlace==0
bpp=3 if kind==2 else 4; stride=w*bpp; raw=zlib.decompress(b''.join(compressed)); prev=bytearray(stride); varied=set(); bright=0; samples=0
def paeth(a,b,c):
    p=a+b-c; pa=abs(p-a); pb=abs(p-b); pc=abs(p-c)
    return a if pa<=pb and pa<=pc else b if pb<=pc else c
for y in range(h):
    offset=y*(stride+1); filt=raw[offset]; row=bytearray(raw[offset+1:offset+1+stride])
    for j in range(stride):
        a=row[j-bpp] if j>=bpp else 0; b=prev[j]; c=prev[j-bpp] if j>=bpp else 0
        if filt==1: row[j]=(row[j]+a)&255
        elif filt==2: row[j]=(row[j]+b)&255
        elif filt==3: row[j]=(row[j]+((a+b)//2))&255
        elif filt==4: row[j]=(row[j]+paeth(a,b,c))&255
        elif filt!=0: raise ValueError('unknown PNG filter')
    if int(h*.26)<=y<int(h*.78) and y%3==0:
        for x in range(int(w*.27),int(w*.73),3):
            r,g,b=row[x*bpp:x*bpp+3]; samples+=1; varied.add((r//8,g//8,b//8)); bright+=int(max(r,g,b)>70)
    prev=row
print(f'Central scene pixels: {len(varied)} quantized colors; {bright}/{samples} bright samples')
assert len(varied)>=75 and bright>=samples*.025, '3D scene capture is blank or insufficiently varied'
