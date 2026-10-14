import asyncio, sys, os
from playwright.async_api import async_playwright

IDX = sys.argv[1]
OUT = sys.argv[2]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        ctx = await b.new_context(accept_downloads=True, user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36')
        page = await ctx.new_page()
        await page.goto(f'https://imslp.org/wiki/Special:ImagefromIndex/{IDX}', wait_until='domcontentloaded')
        await page.wait_for_timeout(4000)
        print('url', page.url)
        links = await page.eval_on_selector_all('a', 'els => els.map(e => [e.textContent.trim(), e.href]).filter(x => /pdf|accept|disclaimer|download/i.test(x[0] + x[1]))')
        for l in links[:15]:
            print(l)
        acc = page.locator('a:has-text("I understand"), a:has-text("I accept")')
        if await acc.count():
            await acc.first.click()
            await page.wait_for_timeout(20000)   # abone olmayanlar için bekleme sayfası
            print('url2', page.url)
            links = await page.eval_on_selector_all('a', 'els => els.map(e => [e.textContent.trim(), e.href])')
            pdf = [l[1] for l in links if '.pdf' in l[1].lower()]
            print('pdf links', pdf[:3])
            if not pdf and '.pdf' in page.url.lower(): pdf = [page.url]
            if pdf:
                r = await ctx.request.get(pdf[0], timeout=180000)
                open(OUT, 'wb').write(await r.body())
                print('saved', OUT, os.path.getsize(OUT))
        else:
            # doğrudan pdf bağlantısı varsa
            pdf = [l[1] for l in links if l[1].lower().endswith('.pdf')]
            print('pdf links', pdf[:3])
            if pdf:
                r = await ctx.request.get(pdf[0])
                open(OUT, 'wb').write(await r.body())
                print('saved', OUT, os.path.getsize(OUT))
        await b.close()

asyncio.run(main())
