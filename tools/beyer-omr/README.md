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

**Audiveris (nota tanıma, 5.11.0, AGPL)** — öğretmen eşlikleri gibi yoğun akorlar için.
Depoya konmadı; GitHub sürümünden (`Audiveris-5.11.0-windowsConsole-x86_64.msi`) `msiexec /a`
ile bir klasöre açılır. Sayfa sayfa çalıştırılır; "Var." satırları girintili olduğu için
her satırı ayrı bölüm sanmasın diye girinti anahtarı kapatılır (yoksa çıktılar birbirinin üstüne yazılır):

    Audiveris.exe -batch -export -option org.audiveris.omr.sheet.ProcessingSwitches.indentations=false       -output omr/p10 -sheets 10 -- beyer_op101_peters.pdf
    python mxl.py omr/p10/beyer_op101_peters.mxl     # ölçü ölçü özet; vuruşu tutmayan ölçüler göze batar

Audiveris çıktısı olduğu gibi alınmaz: her ölçü sayfayla karşılaştırılır (noktalar, sesler, oktavlar).

Aktarılan alıştırmalar `src/content/beyer/` altında kısa yazımla durur (bkz. `src/core/notation.js`);
`node verify-piano.mjs` her ölçünün tam olduğunu ve her basışın parmağını denetler.

Kitabın yapısı (içindekiler, s. 3): Birinci kademe s. 4–47 (No. 1–64), İkinci kademe
s. 48–76 (No. 65–109, kromatik gam I–VIII), Ek s. 77–88 (parmak alıştırmaları, 24 gam).
