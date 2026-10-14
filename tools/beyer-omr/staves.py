"""Sayfadaki porte sistemlerini bul, her birini (iki yarıya bölerek) kırp.
Kullanım: python staves.py SAYFA [dpi] [parça]
Çıktı: beyer/s{sayfa}_{k}_{j}.png ve porte çizgilerinin y'leri (stdout)."""
import sys
import pymupdf
from PIL import Image
import numpy as np

page = int(sys.argv[1]); dpi = int(sys.argv[2]) if len(sys.argv) > 2 else 260
parts = int(sys.argv[3]) if len(sys.argv) > 3 else 2
TM = float(sys.argv[4]) if len(sys.argv) > 4 else 3.2
BM = float(sys.argv[5]) if len(sys.argv) > 5 else 4.6
d = pymupdf.open('beyer_op101_peters.pdf')
pix = d[page - 1].get_pixmap(dpi=dpi, colorspace=pymupdf.csGRAY)
img = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width)
from staffutil import find_staves
W = img.shape[1]
staves = find_staves(img, dpi)
im = Image.frombytes('L', (pix.width, pix.height), pix.samples)
for k, s in enumerate(staves):
    sp = (s[4] - s[0]) / 4
    top = max(0, int(s[0] - TM * sp)); bot = min(pix.height, int(s[4] + BM * sp))
    for j in range(parts):
        x0 = int(W * j / parts) - (40 if j else 0); x1 = int(W * (j + 1) / parts) + 40
        im.crop((max(0, x0), top, min(W, x1), bot)).save(f'beyer/s{page}_{k}_{j}.png')
    print(k, 'çizgiler', [round(v - top) for v in s], 'aralık', round(sp, 1))
