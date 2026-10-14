"""Porte bulucu: koyu satır adaylarından eşit aralıklı 5'li çizgi grupları."""
import numpy as np


def find_staves(img, dpi):
    dark = img < 150
    W = img.shape[1]
    # her satırdaki en uzun kesintisiz koyu koşu: porte çizgisi uzun, yazı/nota başı kısa
    runs = np.zeros(len(dark))
    for y in range(len(dark)):
        row = dark[y]
        if row.sum() < W * 0.1: continue
        d = np.diff(np.concatenate(([0], row.view(np.int8), [0])))
        st = np.nonzero(d == 1)[0]; en = np.nonzero(d == -1)[0]
        runs[y] = (en - st).max()
    cand = []
    for y in np.nonzero(runs > W * 0.045)[0]:
        if cand and y - cand[-1][-1] <= 2: cand[-1].append(int(y))
        else: cand.append([int(y)])
    c = [float(np.mean(g)) for g in cand]
    lo, hi = dpi * 0.05, dpi * 0.1      # çizgi aralığı ~1.6–2.5 mm
    staves, used = [], set()
    for i in range(len(c)):
        if i in used: continue
        best = None
        for j in range(i + 1, min(i + 6, len(c))):
            gap = c[j] - c[i]
            if gap < lo: continue
            if gap > hi: break
            idx = [i]
            for k in range(1, 5):
                want = c[i] + k * gap
                m = min(range(len(c)), key=lambda q: abs(c[q] - want))
                if abs(c[m] - want) <= max(3, gap * 0.15) and m not in used: idx.append(m)
                else: break
            if len(idx) == 5:
                best = idx; break
        if best:
            staves.append([c[q] for q in best]); used.update(best)
    return staves
