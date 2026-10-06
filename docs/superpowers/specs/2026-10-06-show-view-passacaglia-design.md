# Şov Görünümü + Gerçek Piyano Sesi + Passacaglia — Tasarım

Tarih: 6 Ekim 2026 · Proje: Sanal Piyano (`c:\Users\mehmet.eren\virtual`)

## 1. Amaç

Mevcut görünüm beğenilmedi. Hedef, Kassia'nın "Passacaglia – Handel/Halvorsen (Piano Solo)"
videosundaki **görsel tarz ve his**:

- düşen neon nota blokları
- klavye üstünde ışık çizgisi
- kıvılcım parçacıkları
- aydınlanan tuşlar
- gerçek kuyruklu piyano sesi

Bu hisle Passacaglia çalınacak.

**Başarı ölçütü:** Şov görünümünde Passacaglia açılıp çalındığında, yan yana konunca videoyla
aynı türden bir deneyim olarak algılanmalı: karanlık sahne, neon bloklar, parıltı, gerçekçi
piyano tınısı, sesle görüntü arasında kayma yok.

**Kapsamda olmayanlar:**

- Videonun kendisini, Kassia'nın filigranını ya da Kassia'nın piyano düzenlemesini nota nota
  kopyalamak.
- Kassia'nın kullandığı enstrümanın sesini birebir taklit etmek. Bunun yerine aynı sınıfta
  gerçek bir kuyruklu piyano kaydı kullanılacak.

## 2. Kararlar (kullanıcı onaylı)

| Konu | Karar |
|---|---|
| Görünümler | **C**: ana görünüm "Şov" (videodaki gibi, karaktersiz); karakterli 3D ayrı sekmede kalır |
| Ses | **B**: Salamander Grand Piano V3, 4 vuruş katmanı, projeye indirilir (~12–20 MB) |
| Parça | **A**: tema + 3 varyasyon, ~1,5 dk (pro); ayrıca sadece tema (acemi) |
| Çizim | **1**: ayrı three.js sahnesi, üstten ortografik kamera, gerçek 3D klavye, bloom |

## 3. Görsel dil

**Sahne:**

- Zemin `#05040a`, çok hafif mor sis.
- Ortografik kamera tam yukarıdan bakar. Klavye ekranın alt %35'inde, üstü düşme alanıdır.
- Düşme alanında ince, dikey oktav çizgileri vardır.

**Renk belirteçleri:**

| Belirteç | Değer | Kullanım |
|---|---|---|
| `--note-right` | `#ff3fbf` | sağ el notaları |
| `--note-left` | `#a64dff` | sol el notaları |
| `--note-core` | beyaza yakın, %70 | blokların parlayan iç çekirdeği |
| `--glow-line` | `#b98cff` → beyaz | klavye üstündeki ışık çizgisi |
| `--ui-bg` | `#0d0a14` | arayüz zemini |
| `--ui-text` | `#f1eaff` | arayüz metni (kontrast > 12:1) |

**Nota blokları:**

- Yuvarlak köşeli. Uzunluk = basılı kalma süresi, genişlik = tuş genişliği; siyah tuş
  notalarında daha dar.
- Kendinden ışıklıdır, çevresi bloom ile parlar.
- Sol el blokları biraz daha köşelidir; böylece el ayrımı yalnızca renge dayanmaz.

**Çarpma anı:**

- Blok ışık çizgisine değince o noktada ışık patlaması olur ve kıvılcımlar saçılır.
- Kıvılcımlar notanın rengindedir, yukarı ve yanlara saçılıp söner.
- Tuş basılı kaldıkça az miktarda kıvılcım akmaya devam eder.
- Blok, basılı kalma süresince çizginin içinde "erir".

**Tuşlar:**

- Basılan tuş notanın rengiyle aydınlanır, ışık ön kenara doğru solar.
- Tuş fiziksel olarak da iner.

**Hareket:**

- Görünür düşüş penceresi 2,5 saniyedir ve çalar hızına bağlıdır.
- `prefers-reduced-motion` açıksa parçacıklar ve titreşim kapanır.

**Arayüz:**

- Yazı tipleri: Righteous (başlık) ve Poppins (metin).
- Tema tüm uygulamada karanlık mora geçer.
- Altta kontrol çubuğu: oynat/duraklat, ilerleme, hız, el filtresi (sağ/sol/iki el).
- Tam ekran desteklenir. İkonlar SVG'dir, emoji kullanılmaz.

## 4. Ses

**Kaynak:**

- Salamander Grand Piano V3 (Alexander Holm, Yamaha C5), lisans **CC-BY 3.0**.
- Atıf, uygulamanın "Hakkında" bölümüne ve README'ye yazılır.
- **İndirmeden önce** tam adres, dosya adı ve boyut kullanıcıya bildirilip onay alınır.

**Hazırlık betiği** (`tools/build-samples.mjs`, bir kez çalışır):

- 30 nota alınır: La0'dan Do8'e her 3 yarım tonda bir.
- Her nota için 4 katman (pp, mp, mf, ff); toplam 120 örnek.
- Baştaki sessizlik kırpılır, son yumuşakça söndürülür. Pes notalar ~8 s, tizler daha kısa.
- Format Opus (.ogg), stereo, ~96 kbps; gerekirse MP3 yedeği de üretilir.
- Çıktı: `public/samples/` ve `manifest.json`. Hedef boyut ~12–20 MB.

**Çalma motoru** (`src/audio.js`):

- Dışarıya açık arayüz aynı kalır: `play`, `playNotes`, `release`, `setSustain`, `now`.
- Her nota için en yakın örnek alınıp `playbackRate` ile perdesi kaydırılır (en fazla ±1,5
  yarım ton).
- Vuruş gücüne göre katman seçilir, iki katman arasında karışım yapılır.
- Tuş bırakılınca ses ~0,25 saniyede söner; sürdürme pedalı basılıysa çınlamaya devam eder.
- Hafif oda yankısı `ConvolverNode` ile verilir; yankı tepkisi kodla üretilir.
- Örnekler arka planda yüklenir ve ilerleme gösterilir. Yükleme bitmeden çalınırsa mevcut
  sentez sesine düşülür (`src/synth.js`).

## 5. Passacaglia

**Kaynak malzeme:**

- Handel HWV 432 Passacaille ve Halvorsen'in 1894 düzenlemesi, ikisi de kamu malı.
- Ölçü, tempo ve ezgi ayrıntıları IMSLP'deki kamu malı partisyonlardan kontrol edilir;
  hiçbir ayrıntı uydurulmaz.

**Armoni dizisi** (8 ölçü, ölçü başına bir akor):
Sol minör → Do minör → Fa → Si♭ → Mi♭ → Do minör → Re → Sol minör.

**Yapı** (4 tur × 8 ölçü, ~90 s):

1. **Tema:** sol elde inen bas oktavları, sağ elde ağır ezgi (pp–mp).
2. **Varyasyon 1:** sağ el sekizlik kırık akorlar, sol el bas notası ve akor (mp–mf).
3. **Varyasyon 2:** sağ elde on altılık pasajlar, sol elde ölçü başı oktavlar (mf).
4. **Varyasyon 3:** iki elde dolu akorlar ve oktavlar, geniş arpejler (f–ff); pedallı uzun bir
   Sol minör akoruyla biter.

Ek olarak acemi sürümü: sadece tema.

**Kod:**

- `src/songs/passacaglia.js` bir üreticidir: armoni dizisi ve desen tanımlarından nota
  adımları üretir.
- Şarkı biçimine iki isteğe bağlı alan eklenir: `v` (vuruş gücü, 0–1) ve `ped` (`'down'` ya da
  `'up'`). Eski şarkılar etkilenmez.

**Karakterli görünüm:** Eller 3. varyasyona yetişmiyorsa (doğrulama betiği ölçer), o görünümde
hız düşürülür ya da parça sadeleştirilir; bu durum kullanıcıya raporlanır.

## 6. Mimari

| Birim | Görevi |
|---|---|
| `src/timeline.js` | Şarkıyı zaman çizelgesine çevirir: `{t, dur, midi, hand, v}[]` notalar, pedal olayları ayrı. Tek doğruluk kaynağı. |
| `src/player.js` | Zamanlayıcı zaman çizelgesinden çalar; şarkı saatini (`songTime()`) dışarı açar. |
| `src/audio.js` | Sampler, katmanlar, pedal, yankı. |
| `src/synth.js` | Mevcut sentez; örnekler yüklenene kadar yedek. |
| `src/show/show-view.js` | Şov sahnesi: ortografik kamera, karartılmış fon, bloom (`UnrealBloomPass`). |
| `src/show/note-rain.js` | Düşen bloklar, tek `InstancedMesh`; konumlar şarkı saatinden hesaplanır. |
| `src/show/sparks.js` | Kıvılcımlar, tek `Points` + ~3000 parçacık havuzu. |
| `src/show/glow-line.js` | Işık çizgisi ve çarpma patlamaları. |
| `src/piano.js` | `press(midi, vel, color)`: tuş aydınlatma rengi dışarıdan verilebilir. |
| `index.html`, `style.css`, `main.js` | Sekmeler: **Şov** (varsayılan), **Karakter 3D**, **Dersler**; karanlık tema, kontrol çubuğu, tam ekran. |

**Veri akışı:**

1. `songs` → `timeline` → `player`.
2. Player `audio`'yu zamanında çalar ve şarkı saatini ilerletir.
3. `show-view` her karede saati okur; blokları yerleştirir, tuş, ışık ve kıvılcımları
   tetikler.
4. Karakterli görünüm aynı olayları `playStep` ile alır.

**Hata durumları:**

- Örnekler yüklenemezse sentez sesine düşülür ve arayüzde uyarı gösterilir.
- WebGL yoksa açıklayıcı bir mesaj gösterilir.
- Sekme arka plandan dönünce saat sıçrarsa bloklar atlanır; birikip aynı anda patlamaz.

## 7. Test

`verify-piano.mjs` genişler:

- zaman çizelgesi (süreler, pedal eşleşmesi)
- Passacaglia armoni testi (her nota o ölçünün akoruna ya da tanımlı geçiş notasına uyar)
- el aralığı en fazla 1 oktav
- toplam süre ~90 ± 15 s
- manifest bütünlüğü (30 × 4 örnek, perde ölçümü ±10 cent)
- blok konumlarının saate göre doğruluğu
- mevcut karakter kontrollerinin Passacaglia için de koşması

Görsel kontrol Chrome'da yapılır: şov görünümünden ve karakterli görünümden ekran görüntüleri.

## 8. Kapsam dışı

MIDI içe aktarma, kayıt alma, video dışa aktarma, çok oyunculu oynatma.
