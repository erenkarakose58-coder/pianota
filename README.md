# Pianota

Learn piano from zero in the browser: falling notes, sheet music that follows the playback, finger numbers, 3D hands that press the keys, and step-by-step courses (Beyer Op. 101, Turkish folk songs, Handel's Passacaglia).

**Live demo:** https://erenkarakose58-coder.github.io/pianota/ (the interface is in Turkish; the first visit downloads about 75 MB of piano samples and the 3D character model)

![Show view: falling notes with finger numbers, sheet music and 3D hands](docs/screenshots/show-view.png)

- **Show view:** falling note bars labelled with finger numbers and note names, a light line on the keyboard, sheet music that follows the playback, and 3D hands that reach the keys.
- **Courses:** Beyer Op. 101 levels 1–6, folk songs, and Handel's Passacaglia (HWV 432) taught in 16 sections of six steps each. Points, streaks and progress stay in the browser.
- **Real piano sound:** a sampled grand piano with several velocity layers, played through Web Audio.
- **Scores from public-domain PDFs:** Python tools in `tools/` turn IMSLP scores into the app's note format: Audiveris optical music recognition for Beyer, and glyph positions read from the vector PDF for the Passacaglia.
- **Tech:** Vite, three.js and Web Audio in plain JavaScript; one shared player and a hash router. `npm test` plays every song and exercise with the 3D hands; end-to-end checks run in Playwright (Python).
- **How it was built:** I chose the repertoire, the course structure and the look; the code was written with Claude Code as a pair programmer.

![Character 3D view](docs/screenshots/character-3d.png)

![Beyer course page](docs/screenshots/beyer-course.png)

## Türkçe

Sıfırdan piyano öğrenme uygulaması: düşen notalar, nota kâğıdı, parmak numaraları,
tuşlara basan 3B eller ve adım adım kurslar (Beyer Op. 101, türküler, Händel Passacaglia).

Vite + three.js + WebAudio. Sunucu tarafı yok; ilerleme tarayıcıda saklanır.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu — http://localhost:5173 |
| `npm run build` | `dist/` içine üretim derlemesi |
| `npm test` | Import denetimi + `verify-piano.mjs`: piyano geometrisi, ses dosyaları, bütün şarkı ve alıştırmaların 3B ellerle çalınması (≈2 dk) |
| `npm run test:e2e` | Başsız tarayıcıda ana akışlar (`npm run dev` açıkken; Python + Playwright ister) |
| `npm run deploy` | Testler + `/pianota/` için derleme + `gh-pages` dalına yayın (GitHub Pages) |

## Ekranlar ve adresler

Ekranın tek kaynağı adresin `#` kısmıdır; yenile / geri / ileri çalışır.

| Adres | Ekran |
|---|---|
| `#sov` | Şov: düşen notalar, nota kâğıdı, eller |
| `#3d` | Karakter 3D: aynı sahne, üçüncü kişi kamerası |
| `#kurs` | Kurs — en son bakılan kurs sayfası |
| `#beyer`, `#beyer/3` | Kitap haritası, bölüm sayfası (`#parca`, `#parca/1` de aynı kalıp) |
| `#passacaglia` | Passacaglia kursu |
| `#serbest`, `#dersler` | Serbest Çal, Dersler |

## Kod yapısı

```
src/
  main.js       kuruluş: parçaları oluşturur ve birbirine bağlar
  core/         müzik modeli ve çalma motoru (DOM yok)
                tuning · keys · steps · notation · fingering · timeline · player · audio · prefs · emitter
  content/      içerik: şarkılar, kurslar, ilerleme kaydı
                songs · courses · book · beyer/ · pieces/ · passacaglia-course · progress
  scene/        three.js: piyano, karakter, eller (IK), Şov ve Karakter 3D görünümleri
  ui/           DOM bileşenleri: nota kâğıdı, porte, 2D klavye, ustalar
  app/          ekranlar ve akış
                session (tek çalar) · router · shell · stage · transport · library · free-play · course/
  styles/       tokens · base · shell · stage · transport · mentor · course · library · free
```

Bağımlılık yönü tektir: `app → ui/scene → content → core`. `core` hiçbir şeye bağlı değildir.

**Tek çalar.** Şarkıyı kim yüklerse yüklesin (Dersler, şarkı seçici, kurs) `app/session.js`
üzerinden geçer. Arayüz parçaları durumu kendileri tutmaz; oturumun olaylarını
(`song`, `playing`, `rest`, `note`, `speed`, `loop`, `range`) dinler.

**Adım biçimi.** Bir şarkı adımlardan oluşur: `{ r: [midi…], l: [midi…], d }` (bkz.
`core/steps.js`). Çalar, zaman çizelgesi, nota kâğıdı ve 3B görünüm adımı hep aynı
yerden yorumlar. Parmak numaraları tek kaynaktan gelir (`core/fingering.js`): ekranda
yazan numara ile 3B elin bastığı parmak aynıdır.

## İçerik eklemek

- **Dersler'e şarkı:** `src/content/songs.js` içindeki `SONGS` listesine.
- **Kitaba bölüm / alıştırma:** `src/content/beyer/` (ya da `pieces/`) altına kısa yazımla
  (`core/notation.js`: `c5q`, `c4+e4+g4h`, `|: … :|`), sonra o kitabın `course.js` dosyasına.
- **Yeni kitap:** `makeBook(...)` ile tanımla, `src/content/courses.js` listesine ekle —
  kurs seçici, adresler ve sayfalar kendiliğinden gelir.

Yalnız kamu malı ya da serbest lisanslı eserler eklenir (kaynaklar: `public/art/KAYNAKLAR.md`,
`tools/`). Telifli eserlerin notası eklenmez.

## Yayına çıkmadan önce

- `public/models/character.fbx` 54 MB: sıkıştırılmış GLB'ye çevrilmeli (hedef < 5 MB).
- Piyano kayıtları (`public/samples/`, 22 MB) açılışta indirilir: ilk çalmaya kadar ertelenebilir.
