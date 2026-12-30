"""Review QA: screenshots of the required states + child-bounds overflow check. Usage: qa.py WIDTH [prefix]"""
import asyncio, sys, json
from playwright.async_api import async_playwright
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1363
H = 936 if W >= 1024 else 844
OUT = '/tmp/qa'
ROUTES = ['index.html', 'investigation.html', 'campaign.html', 'book.html', 'resistance.html', 'rewear.html', 'about.html']
OVER = """() => { const vw = document.documentElement.clientWidth, bad = [];
 for (const el of document.querySelectorAll('main *, header *, footer *')) {
   const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
   if (el.closest('[aria-hidden=true], .hero__looks, .rwh__layers, .soc__ring, .arch__pile, .tr__track, .wipe, dialog, .menu, svg, .closer__fan, .ivh, .hero__bg')) continue;
   const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
   if (r.right > vw + 1 || r.left < -1) bad.push((el.className && el.className.baseVal === undefined ? el.className : el.tagName) + ' ' + Math.round(r.left) + '→' + Math.round(r.right)); }
 return [...new Set(bad)].slice(0, 12); }"""
async def main():
    res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': W, 'height': H})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        for lang in ('', 'vi/'):
            for r in ROUTES:
                u = f'http://localhost:8765/{lang}{r}'
                await pg.goto(u, wait_until='networkidle'); await pg.wait_for_timeout(600)
                await pg.evaluate("document.querySelectorAll('[data-rv]').forEach(e=>e.classList.add('in'))")
                o = await pg.evaluate(OVER)
                res[lang + r] = {'overflow': o}
                tag = f'{W}_{(lang or "en_").replace("/", "_")}{r[:-5]}'
                if r == 'index.html':
                    await pg.screenshot(path=f'{OUT}/{tag}_hero.png')
                    await pg.evaluate("document.querySelector('#opening').scrollIntoView()"); await pg.wait_for_timeout(300)
                    await pg.locator('#opening').screenshot(path=f'{OUT}/{tag}_rc_closed.png')
                    await pg.click('.rc__card'); await pg.wait_for_timeout(1600)
                    await pg.locator('#opening').screenshot(path=f'{OUT}/{tag}_rc_open.png')
                    res[lang + r]['rc_open_overflow'] = await pg.evaluate(OVER)
                    await pg.click('[data-uncrop]'); await pg.wait_for_timeout(900)
                    res[lang + r]['reset_visible'] = await pg.evaluate("!document.querySelector('[data-reset]').hidden")
                    await pg.locator('.ans').screenshot(path=f'{OUT}/{tag}_ans.png')
                if r == 'campaign.html':
                    await pg.screenshot(path=f'{OUT}/{tag}_top.png')
                if r == 'resistance.html':
                    await pg.locator('.acts').screenshot(path=f'{OUT}/{tag}_acts.png')
                    vals = {}
                    for n in ('1', '5', '25', '50'):
                        await pg.click(f'.cpw__pre [data-w="{n}"]'); await pg.wait_for_timeout(800)
                        vals[n] = await pg.evaluate("[document.querySelector('.cpw__out b').textContent, document.querySelectorAll('.cpw__grid svg.on, .cpw__grid svg.now').length, document.querySelector('.cpw__bar--n').style.width]")
                    await pg.locator('#cost-per-wear').screenshot(path=f'{OUT}/{tag}_cpw50.png')
                    for v in ('', '-3', '0', '2.5', '200'):
                        await pg.fill('input[name=wears]', v); await pg.wait_for_timeout(150)
                        vals['w=' + v] = await pg.evaluate("[document.querySelector('.cpw__out b').textContent, document.querySelector('.cpw__err').hidden ? '' : document.querySelector('.cpw__err').textContent, document.querySelectorAll('.cpw__grid svg.on, .cpw__grid svg.now').length]")
                    res[lang + r]['cpw'] = vals
                if r == 'rewear.html':
                    txt = 'Áo sơ mi trắng của mẹ, mặc từ năm 2019, đã vá khuỷu tay hai lần; giờ chuyển cho em gái để đi học mỗi ngày. Ổn định!'[:120]
                    for k in range(4): await pg.fill(f'textarea[data-k="{k}"]', txt)
                    await pg.locator('#story-tag').screenshot(path=f'{OUT}/{tag}_storytag.png')
                    res[lang + r]['tag_len'] = len(txt)
                if r == 'book.html':
                    await pg.locator('.phys').screenshot(path=f'{OUT}/{tag}_phys.png')
        res['errors'] = errs
        await b.close()
    json.dump(res, open(f'{OUT}/qa_{W}.json', 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(res, ensure_ascii=False, indent=1)[:6000])
asyncio.run(main())
