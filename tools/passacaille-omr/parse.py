import re, zlib, collections, json
data=open('passacaille.pdf','rb').read()
objs={}
for m in re.finditer(rb'(\d+) 0 obj(.*?)endobj', data, re.S):
    objs[int(m.group(1))]=m.group(2)
def stream(k):
    v=objs[k]; m=re.search(rb'stream\r?\n(.*?)\r?\nendstream', v, re.S)
    return zlib.decompress(m.group(1))
# pages
pages=[k for k,v in objs.items() if re.search(rb'/Type\s*/Page\b',v)]
def ref(v,key):
    m=re.search(rb'/'+key+rb'\s+(\d+) 0 R',v); return int(m.group(1)) if m else None
out=[]
for pk in sorted(pages):
    v=objs[pk]
    cont=ref(v,b'Contents'); res=ref(v,b'Resources')
    resobj=objs[res] if res else v
    fontdict=re.search(rb'/Font\s*(<<.*?>>|\d+ 0 R)',resobj,re.S).group(1)
    if fontdict.endswith(b'R'): fontdict=objs[int(fontdict.split()[0])]
    fmap={n.decode():int(o) for n,o in re.findall(rb'/(F[\d.]+)\s+(\d+) 0 R',fontdict)}
    fname={n:re.search(rb'/BaseFont\s*/([^\s/>]+)',objs[o]).group(1).decode().split('+')[-1] for n,o in fmap.items()}
    s=stream(cont).decode('latin1')
    out.append((pk,fname,s))
    print('page',pk,'fonts',fname,'len',len(s))
import pickle; pickle.dump(out,open('pages.pkl','wb'))
# glyph istatistikleri
for pk,fname,s in out[:1]:
    cnt=collections.Counter()
    for m in re.finditer(r'BT\s+([\d.\-]+) 0 0 ([\d.\-]+) ([\d.\-]+) ([\d.\-]+)\s+Tm\s+/(F[\d.]+) 1 Tf\s+\((.*?)\) Tj',s):
        cnt[(fname[m.group(5)], m.group(1), m.group(6))]+=1
    for k,c in sorted(cnt.items(), key=lambda x:-x[1])[:60]: print(c,k)
