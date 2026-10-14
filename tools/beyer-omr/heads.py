"""Basit nota başı okuyucu (taranmış Beyer sayfaları için).
Porteleri bulur; çizgileri ve sapları morfolojiyle siler; kalan nota başlarının
yüksekliğinden perdeyi çıkarır (anahtar parametreyle: G ya da F).
Kullanım: python heads.py SAYFA [porte_no ...]  (anahtar: Gk / Fk ile porte başına, ör. 3F)
Çıktı: her porte için x sırasıyla  x:perde(dolu/boş)  — ritim ve parmaklar gözle okunur."""
import sys
import numpy as np
import pymupdf
from scipy import ndimage as ndi

DPI = 300
NAMES = 'CDEFGAB'

def staves_of(img):
    dark = img < 140
    W = img.shape[1]
    rf = dark.sum(1) / W
    ys = []
    for y in np.nonzero(rf > 0.40)[0]:
        if ys and y - ys[-1][-1] <= 2: ys[-1].append(y)
        else: ys.append([y])
    ys = [float(np.mean(g)) for g in ys]
    out, i = [], 0
    while i + 4 < len(ys):
        g = ys[i:i + 5]; d = np.diff(g)
        if d.max() < 1.6 * d.min() and d.mean() < DPI * 0.12: out.append(g); i += 5
        else: i += 1
    return out

def pitch(step, clef):
    # step 0 = alt çizgi: G anahtarı E4, F anahtarı G2
    base = (2, 4) if clef == 'G' else (4, 2)   # (harf indeksi, oktav)
    idx = base[0] + step
    return f'{NAMES[idx % 7]}{base[1] + idx // 7}'

def main():
    page = int(sys.argv[1])
    want = {}
    for a in sys.argv[2:]:
        k = int(a.rstrip('GF')); want[k] = 'F' if a.endswith('F') else 'G'
    d = pymupdf.open('beyer_op101_peters.pdf')
    pix = d[page - 1].get_pixmap(dpi=DPI, colorspace=pymupdf.csGRAY)
    img = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width)
    dark = img < 140
    for k, s in enumerate(staves_of(img)):
        if want and k not in want: continue
        clef = want.get(k, 'G')
        sp = (s[4] - s[0]) / 4
        top = int(s[0] - 3.5 * sp); bot = int(s[4] + 3.5 * sp)
        reg = dark[top:bot].copy()
        raw = reg.copy()
        # porte çizgilerini sil: çizgi satırında, hemen üstü ve altı boşsa piksel çizgiye aittir
        for ly in s:
            for y in range(int(ly - 2 - top), int(ly + 3 - top)):
                if 2 <= y < reg.shape[0] - 3:
                    keep = raw[y - 3] & raw[y + 3]
                    reg[y] &= keep
        # boş (beyaz/ikilik) başları doldur: yalnız küçük kapalı boşluklar
        holes = ndi.binary_fill_holes(reg) & ~reg
        hl, hn = ndi.label(holes)
        sizes = ndi.sum(holes, hl, range(1, hn + 1))
        small = np.isin(hl, [i + 1 for i, z in enumerate(sizes) if z < sp * sp * 0.8])
        filled = reg | small
        # ince çizgi/sapları sil: baş ~ sp yüksek, ~1.3sp geniş
        st = np.ones((max(3, int(sp * 0.55)), max(3, int(sp * 0.7))), bool)
        op = ndi.binary_opening(filled, structure=st)
        lab, n = ndi.label(op)
        heads = []
        for sl in ndi.find_objects(lab):
            h = sl[0].stop - sl[0].start; w = sl[1].stop - sl[1].start
            if not (0.6 * sp <= h <= 1.5 * sp and 0.9 * sp <= w <= 2.0 * sp): continue
            yc = (sl[0].start + sl[0].stop) / 2 + top
            xc = (sl[1].start + sl[1].stop) / 2
            ratio = raw[sl].mean()          # dolu baş ~0.8+, boş ~0.5
            step = round((s[4] - yc) / (sp / 2))
            heads.append((int(xc), pitch(step, clef), 'd' if ratio > 0.72 else 'b'))
        heads.sort()
        print(f'porte {k} ({clef}):', ' '.join(f'{x}:{p}{f}' for x, p, f in heads))

main()
