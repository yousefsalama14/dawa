import asyncio, sys, json
from playwright.async_api import async_playwright
# usage: shoot.py <dir> <outprefix> [steps json]
D, OUT = sys.argv[1], sys.argv[2]
STEPS = json.loads(sys.argv[3]) if len(sys.argv) > 3 else [["shot","home"]]
async def main():
    import http.server, threading, functools
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=D)
    class Q(http.server.SimpleHTTPRequestHandler):
        def __init__(s,*a,**k): super().__init__(*a, directory=D, **k)
        def log_message(s,*a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), Q)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':390,'height':int(__import__('os').environ.get('VH','844'))}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='ar-EG')
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append('console:'+m.text) if m.type=='error' else None)
        await pg.goto('http://127.0.0.1:8765/index.html')
        await pg.wait_for_timeout(900)
        for st in STEPS:
            k = st[0]
            if k == 'shot': await pg.screenshot(path=f'{OUT}-{st[1]}.png'); 
            elif k == 'full': await pg.screenshot(path=f'{OUT}-{st[1]}.png', full_page=False)
            elif k == 'click': await pg.click(st[1]); await pg.wait_for_timeout(450)
            elif k == 'type': await pg.fill(st[1], st[2]); await pg.wait_for_timeout(300)
            elif k == 'scroll': await pg.evaluate(f"document.querySelector('{st[1]}').scrollTop={st[2]}"); await pg.wait_for_timeout(300)
            elif k == 'eval': print('eval:', await pg.evaluate(st[1]))
            elif k == 'wait': await pg.wait_for_timeout(st[1])
        print('errors:', errs)
        await b.close()
    srv.shutdown()
asyncio.run(main())
