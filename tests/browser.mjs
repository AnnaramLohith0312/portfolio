import { chromium } from "playwright";
import assert from "node:assert/strict";

const baseURL = "http://127.0.0.1:" + (process.env.PORT || "3060");
const browser = await chromium.launch({channel: "chrome"});
const errors = [];

try {
  for (const width of [390,1440,320,768]) {
    const page = await browser.newPage({baseURL, viewport:{width,height:width===1440?900:844},hasTouch:width<761});
    page.setDefaultTimeout(4500);
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", route => route.request().url().startsWith(baseURL) ? route.continue() : route.abort());
    const fit = async () => {
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,page.url());
      assert.equal(await page.locator("a button,button a,a a").count(),0);
    };
    async function capture(name) {
      if (!process.env.CAPTURE_DIR || ![390,1440].includes(width)) return;
      await page.screenshot({path:process.env.CAPTURE_DIR+"/"+name+"-"+width+".png",fullPage:true});
    }
    await page.goto("/", {waitUntil:"networkidle"});
    await fit();
    await page.locator(".intro-play").waitFor();
    if(await page.locator(".intro-skip").isVisible()) await page.keyboard.press("Escape");
    await page.locator(".intro-layer").waitFor({state:"hidden"});
    await capture("home");
    const output = page.locator(".controls output");
    const next = page.getByRole("button",{name:"Next memory"});
    assert.match(await output.innerText(),/03 \/ 03/i);
    await next.click();
    assert.match(await output.textContent(),/Participant/);
    await page.keyboard.press("ArrowLeft");
    assert.match(await output.textContent(),/Sponsorship Lead/);
    await next.press("Enter");
    await page.getByRole("button",{name:"Previous memory"}).click();
    assert.match(await output.textContent(),/Sponsorship Lead/);
    if (width < 761) {
      const stack=page.locator(".stack");
      await stack.dispatchEvent("touchstart",{touches:[{identifier:1,clientX:200,clientY:120}]});
      await stack.dispatchEvent("touchend",{changedTouches:[{identifier:1,clientX:60,clientY:120}]});
      assert.match(await output.textContent(),/Participant/);
      const menu=page.locator(".mobile");
      await menu.locator("summary").tap();
      await page.keyboard.press("Escape");
      assert(!await menu.evaluate(el=>el.open));
      await menu.locator("summary").tap();
      await page.locator(".logo").tap();
      assert(!await menu.evaluate(el=>el.open));
      await menu.locator("summary").tap();
      await menu.locator('a[href="#work"]').tap();
      await page.waitForURL("**/#work");
      assert(!await menu.evaluate(el=>el.open));
    }
    await page.locator("#voca").click();
    await page.waitForURL("**/work/voca");
    await fit();
    await capture("voca");
    await page.goto("/work/voca",{waitUntil:"networkidle"});
    assert.match(await page.title(),/VOCA/);
    assert.match(await page.locator("main .primary").getAttribute("href"),/voca-ai-platform/);
    await page.goto("/work");
    await page.locator("select").selectOption("Web");
    await page.locator("form button").click();
    await page.waitForURL(/type=Web/);
    assert.equal(await page.locator(".project").count(),1);
    await page.locator("#scamshield").scrollIntoViewIfNeeded();
    const scroll=await page.evaluate(()=>scrollY);
    await page.locator("#scamshield").click();
    await page.waitForURL("**/work/scamshield");
    await page.waitForLoadState("networkidle");
    await page.locator(".study > .text-link").click();
    await page.waitForURL(/type=Web/);
    await page.waitForLoadState("networkidle");
    assert.equal(await page.locator("select").inputValue(),"Web");
    assert(Math.abs(await page.evaluate(()=>scrollY)-scroll)<3,"restore scroll at "+width);
    for(const route of ["/journey","/journey/ai-hack-x-mrdu","/work/cormetrics","/work/spotifyiq","/contribute","/work?q=zzzero"]){
      await page.goto(route);
      await fit();
    }
    await page.getByText("Show all projects", {exact:false}).click();
    await page.waitForURL("**/work");
    assert.equal(await page.locator(".project").count(),4);
    console.log(width,"navigation, selection, filter return, layout passed");
    await page.close();
  }
  const plain=await browser.newPage({baseURL,javaScriptEnabled:false});
  await plain.goto("/");
  await plain.locator("#voca").click();
  assert.match(await plain.title(),/VOCA/);
  await plain.locator(".study > .text-link").click();
  await plain.waitForURL("**/#work");
  console.log("No-script VOCA round trip passed");
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
