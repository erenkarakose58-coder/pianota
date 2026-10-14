"""Sayfadaki porte sistemlerini bul, her birini (iki yarıya bölerek) kırp.
Kullanım: python staves.py SAYFA [dpi] [parça]
Çıktı: beyer/s{sayfa}_{k}_{j}.png ve porte çizgilerinin y'leri (stdout)."""
import sys
import pymupdf
from PIL import Image
import numpy as np

page = int(sys.argv[1]); dpi = int(sys.argv[2]) if len(sys.argv) > 2 else 260
parts = int(sys.argv[3]) if len(sys.argv) > 3 else 2
d = pymupdf.open('beyer_op101_peters.pdf')
pix = d[page - 1].get_pixmap(dpi=dpi, colorspace=pymupdf.csGRAY)
img = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width)
dark = img < 128
W = img.shape[1]
rowfrac = dark.sum(1) / W
lines = [y for y in range(len(rowfrac)) if rowfrac[y] > 0.45]
# ardışık pikselleri tek çizgide birleştir
merged = []
for y in lines:
    if merged and y - merged[-1][-1] <= 2: merged[-1].append(y)
    else: merged.append([y])
ys = [sum(g) / len(g) for g in merged]
# 5'li gruplar: aralıkları yakın olanlar bir porte
staves = []
i = 0
while i + 4 < len(ys):
    grp = ys[i:i + 5]
    gaps = np.diff(grp)
    if gaps.max() < 1.6 * gaps.min() and gaps.mean() < dpi * 0.12:
        staves.append(grp); i += 5
    else:
        i += 1
im = Image.frombytes('L', (pix.width, pix.height), pix.samples)
for k, s in enumerate(staves):
    sp = (s[4] - s[0]) / 4
    top = max(0, int(s[0] - 3.2 * sp)); bot = min(pix.height, int(s[4] + 4.6 * sp))
    for j in range(parts):
        x0 = int(W * j / parts) - (40 if j else 0); x1 = int(W * (j + 1) / parts) + 40
        im.crop((max(0, x0), top, min(W, x1), bot)).save(f'beyer/s{page}_{k}_{j}.png')
    print(k, 'çizgiler', [round(v - top) for v in s], 'aralık', round(sp, 1))
