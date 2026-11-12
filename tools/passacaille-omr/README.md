# Passacaille notalarını partisyondan çıkarma

`src/content/songs/handel-passacaille.data.js` bu betiklerle üretildi.

Kaynak: IMSLP #130582 — Handel, Suite 7 HWV 432, Passacaille; P. Gouin dizgisi
(Les Éditions Outremontaises 2006, CC BY-SA 4.0). Müzik kamu malıdır (1720).
PDF depoya konmadı; IMSLP'den indirilip bu klasöre `passacaille.pdf` adıyla konmalı.

Yöntem: PDF vektördür (Finale). Nota başları Engraver/Maestro fontunun karakterleri,
saplar/kirişler/porte ve ölçü çizgileri koordinatlı çizimlerdir. Perde = porte
çizgisine göre konum + sol minör armürü + ölçü içi arızalar; süre = baş tipi +
kiriş/bayrak sayısı + nokta. Zamanlama: dikey hizaya göre (aynı x = aynı an).

Sıra (Python 3, ek paket yok):

    python parse.py      # PDF akışlarını çöz → pages.pkl
    python extract.py 0  # notaları çıkar → raw.json
    python timing.py     # her ölçü 4 vuruş mu (rapor)
    python build.py      # → passacaille.json (sonra data.js'e dönüştürüldü)

Elle düzeltme (build.py): 48. ölçünün son sağ el notası (küçük bayraklı on altılık).
Bilinen: 35. ölçü iki satıra bölünmüştü (birleştirilir); 21–28 üçlemedir.
