# screenshots of every page, desktop and mobile; logs console errors
import sys,asyncio,subprocess,os
from playwright.async_api import async_playwright
PAGES=sys.argv[1].split(',') if len(sys.argv)>1 else ['index','investigation','campaign','book','resistance','rewear','about']
W=[(1440,900,'d'),(390,844,'m')] if len(sys.argv)<3 else [tuple(int(x) if x.isdigit() else x for x in v.split('x')) for v in sys.argv[2].split(',')]
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8765','-d','dist'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    await asyncio.sleep(.8)
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w,h,t in W:
            pg=await b.new_page(viewport={'width':w,'height':h})
            errs=[]
            pg.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
            pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
            for n in PAGES:
                await pg.goto(f'http://localhost:8765/{n}.html',wait_until='networkidle')
                await pg.evaluate("document.fonts.ready")
                # scroll through to trigger reveals
                H=await pg.evaluate("document.body.scrollHeight")
                for y in range(0,H,600): await pg.evaluate(f"scrollTo(0,{y})"); await pg.wait_for_timeout(60)
                await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(1200)
                await pg.screenshot(path=f'/tmp/shot/{n}-{t}.png',full_page=True)
                print(n,t,H,[e for e in errs if 'typekit' not in e][:5]); errs.clear()
        await b.close()
    srv.kill()
os.makedirs('/tmp/shot',exist_ok=True); asyncio.run(main())
