# Beyer Op. 101 — nota aktarma araçları

Kaynak: F. Beyer, *Vorschule im Klavierspiel* Op. 101, Edition Peters No. 2721
(rev. A. Ruthardt, Leipzig ~1895). IMSLP #81208 — kamu malı. Taranmış PDF, 88 sayfa.
Bu baskıda 109 numara var (Beyer'in aslı 106; Ruthardt eklemeleri).

PDF depoya konmadı. İndirmek için (IMSLP uyarısını kabul eder):

    python imslp_dl.py 81208 beyer_op101_peters.pdf

Gerekenler: `pip install pymupdf numpy scipy pillow playwright`.

- `staves.py SAYFA [dpi] [parça]` — sayfadaki porteleri bulur, kırpar (`beyer/s<sayfa>_<k>_<j>.png`).
- `heads.py SAYFA [porte ...]` — nota başlarının perdesini porte çizgilerine göre ölçer
  (`3F` = 3. porte Fa anahtarı). Ritim, tekrar işaretleri ve parmaklar sayfadan gözle okunur.

Aktarılan alıştırmalar `src/beyer/` altında kısa yazımla durur (bkz. `src/beyer/notation.js`);
`node verify-piano.mjs` her ölçünün tam olduğunu ve her basışın parmağını denetler.

Kitabın yapısı (içindekiler, s. 3): Birinci kademe s. 4–47 (No. 1–64), İkinci kademe
s. 48–76 (No. 65–109, kromatik gam I–VIII), Ek s. 77–88 (parmak alıştırmaları, 24 gam).
