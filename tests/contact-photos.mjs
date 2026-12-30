import {chromium} from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({channel:"chrome"});
const dir=process.env.CAPTURE_DIR;
try{
  for(const width of [320,390,768,1280]){
    const page=await browser.newPage({viewport:{width,height:910},reducedMotion:"reduce"});
    await page.goto("http://127.0.0.1:"+(process.env.PORT||3060)+"/#top",{waitUntil:"networkidle"});
    await page.locator(".mini-lohith").evaluate(el=>el.decode());
    if(dir)await page.locator("header").screenshot({path:dir+"/header"+width+".png"});
    assert.equal(await page.locator("#journey h3").first().innerText(),"Sustainovation");
    await page.locator('header a[href="#contact"]').click();
    page.setDefaultTimeout(5000);
    const button=name=>page.getByRole("button",{name,exact:true});
    for(const [name,key] of [["Hiring","green"],["Website development","maroon"],["Collaboration","thub"],["AI integration","talk"]]){
      await button(name).click();
      if(key==="talk"){
        await page.waitForFunction(()=>document.querySelector(".contact-photo video")?.currentTime>0);
        assert(await page.locator(".contact-photo video").evaluate(v=>v.muted && v.playsInline && v.controls && !v.paused));
      }else{
        const src=await page.locator(".contact-photo img").evaluate(async el=>{await el.decode();return el.currentSrc});
        assert(decodeURIComponent(src).includes("contact-"+key+".webp"));
      }
      if(dir)await page.locator("footer").screenshot({style:".skip:not(:focus){visibility:hidden}",path:dir+"/"+key+width+".png"});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    const clip=await page.locator(".contact-photo video").elementHandle();
    await button("Hiring").click();
    assert(await clip.evaluate(v=>v.paused && !v.isConnected));
    await button("AI integration").press("Enter");
    await page.waitForFunction(()=>document.querySelector(".contact-photo video")?.currentTime>0);
    await button("AI integration").click();
    await page.waitForFunction(()=>document.querySelector(".contact-photo video")?.currentTime>0);
    console.log(width,"three photos, first-click playback, stop, keyboard, replay and overflow passed");
    await page.close();
  }
}finally{await browser.close()}
