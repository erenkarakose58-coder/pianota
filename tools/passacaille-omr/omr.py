"""Vektör PDF'ten (Finale + Maestro/Engraver fontu) nota çıkarıcı.

Koordinatlar Finale'nin ölçekli uzayında (pt / 0.06). Kirişler ham pt olarak
çizildiği için 1/0.06 ile çarpılır.
"""
import re, pickle, json, sys
from collections import defaultdict
from glyphs import unesc

out = pickle.load(open('pages.pkl', 'rb'))
S = 1 / 0.06

SCALED = re.compile(r'q 0\.06 0 0 0\.06 0 0 cm(.*?)Q', re.S)
GLY = re.compile(r'BT\s+([\d.\-]+) 0 0 ([\d.\-]+) ([\d.\-]+) ([\d.\-]+)\s+Tm\s+/(F[\d.]+) 1 Tf\s+\(((?:\\.|[^\\)])*)\) Tj')
LINE = re.compile(r'([\d.\-]+) ([\d.\-]+) m\s+([\d.\-]+)\s+([\d.\-]+) l S')
POLY = re.compile(r'((?:[\d.\-]+ [\d.\-]+ [ml]\s+){3,6})f\b')


def parse_page(fname, s):
    s = re.sub(r'\s+', ' ', s)   # akışta satır kırılmaları sayıların arasına düşüyor
    glyphs, lines, polys = [], [], []
    # aktif çizgi kalınlığı: "<w> w" ifadeleri akışın her yerinde
    def width_at(pos):
        m = None
        for mm in re.finditer(r'([\d.]+) w\b', s[:pos]):
            m = mm
        return float(m.group(1)) if m else 1
    widths = [(mm.start(), float(mm.group(1))) for mm in re.finditer(r'([\d.]+) w\b', s)]
    def w_at(pos):
        w = 1
        for p, ww in widths:
            if p > pos:
                break
            w = ww
        return w
    for seg in SCALED.finditer(s):
        body = seg.group(1)
        for g in GLY.finditer(body):
            glyphs.append(dict(font=fname[g.group(5)], size=float(g.group(1)), x=float(g.group(3)), y=float(g.group(4)), t=unesc(g.group(6))))
        for l in LINE.finditer(body):
            x1, y1, x2, y2 = map(float, l.groups())
            lines.append(dict(x1=x1, y1=y1, x2=x2, y2=y2, w=w_at(seg.start())))
    raw = SCALED.sub(' ', s)
    for p in POLY.finditer(raw):
        nums = re.findall(r'([\d.\-]+) ([\d.\-]+) [ml]', p.group(1))
        pts = [(float(a) * S, float(b) * S) for a, b in nums]
        polys.append(pts)
    return glyphs, lines, polys


pages = [parse_page(f, s) for _, f, s in out]
if __name__ == '__main__' and sys.argv[1:] == ['stats']:
    for gi, (g, l, p) in enumerate(pages):
        hl = [x for x in l if abs(x['y1'] - x['y2']) < 0.5 and abs(x['x2'] - x['x1']) > 3000]
        ys = sorted(set(round(x['y1'], 1) for x in hl), reverse=True)
        vl = [x for x in l if abs(x['x1'] - x['x2']) < 0.5 and abs(x['y2'] - x['y1']) > 600]
        print('page', gi, 'glyphs', len(g), 'lines', len(l), 'polys', len(p))
        print('  staff line ys', ys)
        print('  long vertical (barline?) count', len(vl), sorted(set((round(x['x1']), x['w']) for x in vl))[:40])
        print('  widths', sorted(set(x['w'] for x in l)))
