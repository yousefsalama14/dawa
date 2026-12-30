import asyncio
from playwright.async_api import async_playwright
def html(size, pad):
    cap_w = size*(0.62-pad); cap_h = cap_w*0.42
    return f"""<html><body style="margin:0"><div style="width:{size}px;height:{size}px;position:relative;overflow:hidden;
background:radial-gradient(circle at 26% 22%,#FFD3E6 0%,transparent 50%),radial-gradient(circle at 80% 30%,#BFEAFF 0%,transparent 55%),radial-gradient(circle at 50% 92%,#C9F6DE 0%,transparent 55%),#E4DCFF">
<div style="position:absolute;left:50%;top:50%;width:{cap_w}px;height:{cap_h}px;transform:translate(-50%,-50%) rotate(-40deg);border-radius:{cap_h}px;overflow:hidden;box-shadow:0 {size*0.03}px {size*0.07}px rgba(75,71,168,.35);display:flex">
<div style="flex:1;background:#fff"></div><div style="flex:1;background:linear-gradient(180deg,#5E5ABF,#4B47A8)"></div></div></div></body></html>"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for name, size, pad in [('icon-512.png',512,0),('icon-192.png',192,0),('apple-touch-icon.png',180,0),('maskable-512.png',512,0.12)]:
            pg = await b.new_page(viewport={'width':size,'height':size})
            await pg.set_content(html(size,pad)); await pg.screenshot(path='src/'+name)
        await b.close()
asyncio.run(main())
