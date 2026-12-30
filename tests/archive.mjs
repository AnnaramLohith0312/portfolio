import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({channel:"chrome"});
const baseURL = "http://127.0.0.1:" + (process.env.PORT || "3060");
try {
  for (const width of [390,1440,320,768]) {
    const page = await browser.newPage({baseURL, viewport:{width,height:930}, reducedMotion:"reduce"});
    page.setDefaultTimeout(5500);
    await page.goto("/journey#archive",{waitUntil:"networkidle"});
    const section = page.locator("#archive");
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.deepEqual(await section.locator("li").evaluateAll(rows=>rows.map(row=>row.id)),
      ["team-azure","corizo-ml","corizo-ai","sponsorship-lead"]);
    if (process.env.CAPTURE_DIR && [390,1440].includes(width))
      await page.screenshot({fullPage:true,clip:await section.evaluate(el=>({x:0,y:el.getBoundingClientRect().top+scrollY,width:innerWidth,height:el.offsetHeight})),path:process.env.CAPTURE_DIR+"/archive-"+width+".png"});
    const count=await page.locator("img").evaluateAll(async images=>{
      await Promise.all(images.map(img=>{img.loading="eager";return img.decode()}));
      return images.filter(img=>img.alt && img.srcset && img.sizes).length;
    });
    assert.equal(count,18); // 16 wall photos, clips and certificates plus the campus and contact prints.
    assert.equal(count,await page.locator("img").count());
    assert(!/\.portfolio|portfolio-kit|\/Users\/|WORKCRED|GharTak|placeholder|specimen/i.test(await page.locator("body").innerText()));
    await section.locator("#corizo-ml a").click();
    await page.locator("dialog[open] h3").filter({hasText:"Machine Learning"}).waitFor();
    await page.goBack();
    await page.locator("dialog[open]").waitFor({state:"detached"});
    assert(page.url().endsWith("#archive"));
    console.log(width, count,"responsive images, ML certificate and archive return passed");
    await page.close();
  }
} finally {await browser.close()}
