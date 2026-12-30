import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseURL = "http://127.0.0.1:"+(process.env.PORT||3060);
const browser = await chromium.launch({channel:"chrome"});
const folder=process.env.CAPTURE_DIR;
try {
  for(const width of [390,1440,320,768]){
    const page=await browser.newPage({baseURL,viewport:{width,height:920},reducedMotion:"reduce"});
    page.setDefaultTimeout(4500);
    await page.route("**/api/contact",route=>route.abort());
    await page.goto("/#ask",{waitUntil:"networkidle"});
    const panel=page.locator("#ask"), toggle=panel.locator(":scope > summary");
    const input=panel.getByRole("searchbox");
    const mail=page.locator('footer a[href="mailto:annaramlohith4@gmail.com"]');
    assert(await mail.isVisible());
    assert.equal(await panel.getAttribute("open"),null);
    const requests=[];
    page.on("request",r=>requests.push(r.url()));
    await page.context().setOffline(true);
    await toggle.press("Enter");
    await page.keyboard.press("Tab");
    assert(await input.evaluate(el=>el===document.activeElement));
    await input.fill("first hackathon");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await panel.getByText(/rainwater recycling/).waitFor();
    assert.equal(await panel.locator(".answers details").count(),1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(folder && [390,1440].includes(width)){
      await panel.evaluate(el=>el.scrollIntoView({block:"start"}));
      await page.screenshot({path:folder+"/ask-"+width+".png",animations:"disabled"});
    }
    await input.fill("Is he available on Monday?");
    await panel.locator('a[href="#contact"]').waitFor();
    assert.equal(await panel.locator(".answers details").count(),0);
    assert(page.url().endsWith("#ask"));
    await input.press("Escape");
    await page.waitForFunction(()=>document.activeElement===document.querySelector("#ask > summary"));
    await toggle.press("Space");
    assert.equal(await input.inputValue(),"");
    assert.equal(await panel.locator(".answers details").count(),9);
    assert.deepEqual(requests,[]);
    await page.context().setOffline(false);
    await input.fill("unpublished");
    await panel.locator('a[href="#contact"]').click();
    await page.waitForURL("**/#contact");
    console.log(width,"offline search, keyboard, reset, fallback and email passed");
    await page.close();
  }
  const page=await browser.newPage({baseURL,javaScriptEnabled:false});
  await page.goto("/#ask");
  await page.locator("#ask > summary").click();
  assert.equal(await page.locator(".answers summary:visible").count(),9);
  assert(await page.locator('a[href^="mailto:"]').isVisible());
  console.log("no-script questions and mail link passed");
} finally {await browser.close()}
