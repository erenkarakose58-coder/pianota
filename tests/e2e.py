# -*- coding: utf-8 -*-
"""Pianota uçtan uca denetimi — gerçek tarayıcıda (başsız Chromium) ana akışlar.

Çalıştır:  npm run dev   (başka bir uçbirimde; http://localhost:5173)
           python tests/e2e.py [adres]
Gerekli:   pip install playwright && playwright install chromium

Denetlenenler: açılış, sahnenin ekrana sığması (her boyutta), çalma denetimleri,
adres ↔ ekran (yenile / geri), kurs akışı (bant, yıldız, sıradaki, kursa dön),
Passacaglia hazırlığı, Dersler, Serbest Çal, Karakter 3D, telefon düzeni.
"""
import asyncio
import sys
from playwright.async_api import async_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:5173/'
SIZES = {'masaüstü': (1440, 900), 'dizüstü': (1366, 768), 'küçük pencere': (1024, 700),
         'tablet': (820, 1180), 'telefon': (390, 844), 'yatay telefon': (844, 390)}
ARGS = ['--use-gl=angle', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']

fails = []


def check(ok, name, detail=''):
    print(('  ✓ ' if ok else '  ✗ ') + name + (f' — {detail}' if detail else ''))
    if not ok:
        fails.append(name)


FIT = """() => {
  const bar = document.querySelector('.show-bar').getBoundingClientRect();
  const view = document.getElementById('stage-view').getBoundingClientRect();
  const de = document.documentElement;
  return { vh: innerHeight, barBottom: Math.round(bar.bottom), viewH: Math.round(view.height), viewW: Math.round(view.width),
           overflowX: de.scrollWidth - innerWidth };
}"""
PLAYING = "document.getElementById('show-play').classList.contains('playing')"
BANNER = "!document.getElementById('course-banner').classList.contains('hidden')"
ACTIVE_TAB = "document.querySelector('.tab.active')?.dataset.tab"
PROGRESS = "JSON.parse(localStorage.getItem('piyano-kurs-passacaglia-v1') || '{}')"


async def new_page(browser, size, errors, mobile=False):
    w, h = size
    ctx = await browser.new_context(viewport={'width': w, 'height': h}, has_touch=mobile, is_mobile=mobile)
    page = await ctx.new_page()
    page.on('pageerror', lambda e: errors.append('sayfa hatası: ' + str(e)))
    page.on('console', lambda m: errors.append('konsol: ' + m.text) if m.type == 'error' else None)
    page.on('response', lambda r: errors.append(f'HTTP {r.status} {r.url}') if r.status >= 400 else None)
    return page


async def goto(page, hash_=''):
    await page.goto(BASE + hash_, wait_until='domcontentloaded')
    await page.wait_for_selector('#show-song option', state='attached')
    await page.wait_for_timeout(500)


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, args=ARGS)
        errors = []

        # ── 1. Açılış ve çalma denetimleri ──
        print('\n── 1. Açılış ve çalma denetimleri ──')
        page = await new_page(browser, SIZES['masaüstü'], errors)
        await goto(page)
        check(await page.evaluate(ACTIVE_TAB) == 'show', 'açılışta Şov sekmesi açık')
        check(await page.input_value('#show-song') == 'passacaglia', 'varsayılan şarkı yüklü', await page.input_value('#show-song'))
        check('3:1' in await page.text_content('#show-time'), 'süre gösteriliyor', await page.text_content('#show-time'))
        await page.wait_for_selector('#show-container canvas')
        check(await page.locator('#sheet-panel svg').count() == 1, 'nota kâğıdı çizildi')

        await page.click('#show-play'); await page.wait_for_timeout(1800)
        check(await page.evaluate(PLAYING), 'Çal: çalıyor')
        check(not (await page.text_content('#show-time')).startswith('0:00'), 'süre ilerliyor', await page.text_content('#show-time'))
        await page.keyboard.press('Space'); await page.wait_for_timeout(200)
        check(not await page.evaluate(PLAYING), 'Boşluk: duraklattı')
        await page.click('#show-stop'); await page.wait_for_timeout(200)
        check((await page.text_content('#show-time')).startswith('0:00'), 'Durdur: başa sardı')
        await page.click('#show-fwd'); await page.wait_for_timeout(200)
        check((await page.text_content('#show-time')).startswith('0:02'), 'ölçü ileri: 1 ölçü', await page.text_content('#show-time'))
        await page.click('#show-stop')

        await page.click('.chip[data-speed="0.5"]')
        check(await page.text_content('#show-speed-value') == '0.50×', 'hız düğmesi: 0.50×')
        check(await page.input_value('#show-speed') == '0.5', 'hız sürgüsü eşitlendi')
        await page.keyboard.press('+')
        check(await page.text_content('#show-speed-value') == '0.55×', '+ tuşu: 0.55×')
        await page.click('.chip[data-speed="1"]')

        await page.click('#show-loop')
        check(await page.get_attribute('#show-loop', 'aria-pressed') == 'true', 'tekrar düğmesi açıldı')
        await page.click('#show-loop')

        await page.click('#show-range summary')
        await page.select_option('#measure-start', '5'); await page.select_option('#measure-end', '8'); await page.wait_for_timeout(150)
        check((await page.text_content('#show-time')).endswith('0:11'), 'ölçü aralığı 5–8: süre 0:11', await page.text_content('#show-time'))
        check('5–8' in await page.text_content('#measure-info'), 'aralık bilgisi yazıyor')
        await page.click('#range-all'); await page.wait_for_timeout(150)
        check((await page.text_content('#show-time')).endswith('3:14'), 'parçanın tamamı: süre 3:14', await page.text_content('#show-time'))

        await page.click('#show-sheet')
        check(not await page.is_visible('#sheet-panel'), 'nota kâğıdı gizlendi')
        await page.click('#show-sheet')
        check(await page.is_visible('#sheet-panel'), 'nota kâğıdı geri geldi')
        await page.click('#show-real')
        check(await page.get_attribute('#show-real', 'aria-pressed') == 'true', 'gerçekçi görünüm açıldı')
        await page.reload(); await page.wait_for_selector('#show-song option', state='attached'); await page.wait_for_timeout(400)
        check(await page.get_attribute('#show-real', 'aria-pressed') == 'true', 'gerçekçi görünüm yenilemede hatırlandı')
        await page.click('#show-real')

        # ── 2. Adres ↔ ekran ──
        print('\n── 2. Adres ↔ ekran ──')
        for tab, hash_, panel in [('course', '#kurs', 'course-panel'), ('free', '#serbest', 'free-panel'),
                                  ('lessons', '#dersler', 'lessons-panel'), ('three', '#3d', 'stage-panel'), ('show', '#sov', 'stage-panel')]:
            await page.click(f'.tab[data-tab="{tab}"]'); await page.wait_for_timeout(250)
            ok = page.url.endswith(hash_) and await page.is_visible('#' + panel) and await page.evaluate(ACTIVE_TAB) == tab
            check(ok, f'sekme {tab}: adres {hash_}, ekran açık')
        await page.click('.tab[data-tab="lessons"]'); await page.reload(); await page.wait_for_selector('.lib-row')
        check(await page.evaluate(ACTIVE_TAB) == 'lessons', 'yenileyince aynı sekme (Dersler)')
        await page.go_back(); await page.wait_for_timeout(300)
        check(await page.evaluate(ACTIVE_TAB) == 'show', 'geri tuşu: önceki sekme (Şov)')
        await goto(page, '?tab=three')
        check(await page.evaluate(ACTIVE_TAB) == 'three', 'eski adres ?tab=three çalışıyor')
        await goto(page, '#olmayan-sayfa')
        check(await page.evaluate(ACTIVE_TAB) == 'show', 'bilinmeyen adres Şov’a düşer')

        # ── 3. Kitap kursu (Beyer) ──
        print('\n── 3. Kitap kursu ──')
        await page.evaluate('localStorage.clear()')
        await goto(page, '#beyer')
        check(await page.locator('.lv-card').count() == 11, 'Beyer haritası: 11 bölüm')
        await page.locator('.lv-card').nth(1).click(); await page.wait_for_timeout(300)
        check(page.url.endswith('#beyer/2') and await page.locator('#course-list .ex-row').count() == 13, 'bölüm sayfası #beyer/2: 13 alıştırma')
        await page.go_back(); await page.wait_for_timeout(300)
        check(page.url.endswith('#beyer') and await page.locator('.lv-card').count() == 11, 'geri: bölüm haritası')
        await goto(page, '#beyer/1')
        await page.locator('#course-list .ex-row').first.click(); await page.wait_for_timeout(600)
        check(page.url.endswith('#sov') and await page.evaluate(BANNER), 'alıştırma Şov’da açıldı, bant görünüyor')
        check(await page.text_content('#cb-title') == 'Beyer · Sağ el 1', 'bant başlığı', await page.text_content('#cb-title'))
        check(await page.get_attribute('#show-loop', 'aria-pressed') == 'true', 'alıştırma döngüde')
        check(await page.text_content('#show-speed-value') == '0.75×', 'alıştırma hızı 0.75×')
        check(not await page.evaluate(PLAYING), 'alıştırma kendiliğinden çalmaz (önce el yerleştirilir)')
        await page.click('#show-play'); await page.wait_for_timeout(1200)
        await page.click('#cb-done'); await page.wait_for_timeout(200)
        check(await page.is_visible('#cb-rate') and not await page.evaluate(PLAYING), 'Tamamladım: çalma durdu, yıldız soruluyor')
        await page.click('#cb-rate [data-stars="3"]'); await page.wait_for_timeout(500)
        st = await page.evaluate(PROGRESS)
        check(st['done'].get('B1R-1') and st['stars'].get('B1R-1') == 3, 'ilerleme kaydedildi (B1R-1, 3 yıldız)')
        check(st['points'] == 15 + 75 + 15, 'puan: 15 alıştırma + 75 yıldız + 15 seri', str(st['points']))
        check(await page.text_content('#cb-title') == 'Beyer · Sağ el 2', 'sıradaki alıştırma açıldı', await page.text_content('#cb-title'))
        check('puan' in await page.text_content('#toast'), 'puan bildirimi çıktı')
        await page.click('#cb-course'); await page.wait_for_timeout(400)
        check(page.url.endswith('#beyer/1') and not await page.evaluate(PLAYING), 'Kursa dön: bölüm sayfası, çalma durdu')
        check(await page.locator('.ex-row.done').count() == 1, 'bitirilen alıştırma işaretli')
        check(await page.text_content('#course-pct') == '%1', 'kurs ilerlemesi %1', await page.text_content('#course-pct'))
        await goto(page, '#beyer')
        await page.click('#course-continue'); await page.wait_for_timeout(500)
        check(await page.text_content('#cb-title') == 'Beyer · Sağ el 2', 'Kaldığın yerden devam: sıradaki alıştırma')

        # kurs dışından şarkı seçilince bant kapanır (başka şarkıya puan yazılmasın)
        await page.click('.tab[data-tab="lessons"]'); await page.wait_for_selector('.lib-row')
        await page.locator('.lib-row').nth(2).click(); await page.wait_for_timeout(600)
        check(page.url.endswith('#sov') and await page.evaluate(PLAYING), 'Dersler: şarkı Şov’da açıldı ve çalıyor')
        check(not await page.evaluate(BANNER), 'kurs dışı şarkıda bant kapandı')
        check(await page.input_value('#show-song') == 'sevinc-sarkisi', 'seçici doğru şarkıyı gösteriyor')
        check(await page.text_content('#show-speed-value') == '1.00×', 'kurs dışı şarkı asıl hızında (1×) başlar', await page.text_content('#show-speed-value'))
        await page.click('#show-stop')

        # Parçalar
        await goto(page, '#parca/1')
        check(await page.text_content('.lvl-title') == 'Sarı Gelin' and await page.locator('#course-list .ex-row').count() == 8, 'Parçalar: Sarı Gelin, 8 adım')
        await page.locator('#course-list .ex-row').nth(6).click(); await page.wait_for_timeout(500)
        check('6/8' in await page.text_content('.sheet-sub'), 'nota kâğıdında ölçü 6/8')
        await page.click('#cb-course'); await page.wait_for_timeout(300)
        check(page.url.endswith('#parca/1'), 'Kursa dön: #parca/1')

        # ── 4. Passacaglia kursu ──
        print('\n── 4. Passacaglia kursu ──')
        await goto(page, '#passacaglia')
        check(await page.locator('.page').count() == 18, 'hazırlık + 16 bölüm + final')
        check(await page.locator('.toc-row:disabled').count() == 98, 'hazırlıktan önce seviyeler kilitli')
        await page.locator('.toc-row').first.click(); await page.wait_for_timeout(500)
        check(await page.evaluate(PLAYING), 'hazırlık adımı kendiliğinden çalıyor')
        for i in range(5):
            await page.click('#cb-next'); await page.wait_for_timeout(350)
        check(await page.text_content('#cb-title') == 'Tema · Sağ el — ezgi', 'hazırlık bitti: ilk seviye açıldı', await page.text_content('#cb-title'))
        pts = (await page.evaluate(PROGRESS))['points']
        await goto(page, '#passacaglia')
        await page.locator('.toc-row').first.click(); await page.wait_for_timeout(300)
        for i in range(5):
            await page.click('#cb-next'); await page.wait_for_timeout(250)
        check((await page.evaluate(PROGRESS))['points'] == pts, 'hazırlığı yinelemek yeniden puan vermez')
        await page.click('#cb-done'); await page.click('#cb-rate [data-stars="2"]'); await page.wait_for_timeout(400)
        check(await page.text_content('#cb-title') == 'Tema · Sağ el — tam', 'seviye bitti: sıradaki seviye', await page.text_content('#cb-title'))
        await page.click('#cb-course'); await page.wait_for_timeout(300)
        check(page.url.endswith('#passacaglia') and await page.locator('.toc-row .stars b').count() >= 2, 'Kursa dön: Passacaglia, yıldızlar görünüyor')

        # ── 5. Serbest Çal ve Karakter 3D ──
        print('\n── 5. Serbest Çal ve Karakter 3D ──')
        await goto(page, '#serbest')
        await page.locator('.key[data-midi="60"]').click()
        check(await page.text_content('#note-name') == 'Do4', 'tuşa basınca nota adı: Do4')
        await page.locator('.key[data-midi="43"]').click()
        check(await page.text_content('#note-name') == 'Sol2', 'pes nota: Sol2')
        await goto(page, '#3d')
        await page.wait_for_selector('#three-container canvas')
        check(await page.is_visible('.view-tabs') and not await page.is_visible('#show-container'), 'Karakter 3D: 3B görünüm ve kamera düğmeleri')
        await page.click('#show-play'); await page.wait_for_timeout(1000)
        check(await page.evaluate(PLAYING), 'Karakter 3D’de aynı denetimlerle çalıyor')
        await page.click('.tab[data-tab="show"]'); await page.wait_for_timeout(300)
        check(await page.evaluate(PLAYING) and await page.is_visible('#show-container'), 'Şov’a geçince parça sürüyor')
        await page.click('.tab[data-tab="course"]'); await page.wait_for_timeout(300)
        check(not await page.evaluate(PLAYING), 'sahneden çıkınca çalma duraklıyor')
        await page.close()

        # ── 6. Her boyutta sığma ──
        print('\n── 6. Sahne her ekran boyutuna sığıyor ──')
        for name, size in SIZES.items():
            mobile = name in ('telefon', 'yatay telefon')
            pg = await new_page(browser, size, errors, mobile)
            await goto(pg)
            fit = await pg.evaluate(FIT)
            check(fit['barBottom'] <= fit['vh'] and fit['overflowX'] <= 0 and fit['viewH'] >= 150,
                  f'{name} {size[0]}×{size[1]}: denetimler ekranda', f"görünüm {fit['viewW']}×{fit['viewH']}")
            await goto(pg, '#parca/1')
            await pg.locator('#course-list .ex-row').nth(4).click(); await pg.wait_for_timeout(500)
            fit = await pg.evaluate(FIT)
            check(fit['barBottom'] <= fit['vh'] and fit['overflowX'] <= 0 and fit['viewH'] >= 150,
                  f'{name}: kurs bandıyla da sığıyor', f"görünüm {fit['viewW']}×{fit['viewH']}")
            for h in ['#beyer', '#beyer/1', '#passacaglia', '#dersler', '#serbest', '#3d']:
                await goto(pg, h)
                over = await pg.evaluate('document.documentElement.scrollWidth - innerWidth')
                if over > 0:
                    check(False, f'{name}: {h} yatay taşma', f'{over}px')
            if name == 'telefon':
                box = await pg.locator('.tabs').bounding_box()
                check(box and abs(box['y'] + box['height'] - size[1]) < 2, 'telefon: menü ekranın altında')
                check(not await pg.is_visible('#sheet-panel'), 'telefon: nota kâğıdı kapalı başlar')
            await pg.close()

        print('\n── 7. Hata kaydı ──')
        seen = sorted(set(errors))
        check(not seen, 'konsol/ağ hatası yok', '; '.join(seen)[:300])
        await browser.close()

    print(f"\n{'✅ Tüm denetimler geçti' if not fails else f'❌ {len(fails)} denetim başarısız: ' + '; '.join(fails)}")
    sys.exit(1 if fails else 0)


asyncio.run(main())
