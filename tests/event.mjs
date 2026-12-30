import assert from "node:assert/strict";
import {chromium} from "playwright";
import {eventFilms} from "../src/content/wall.ts";

const browser=await chromium.launch({channel:"chrome"});
const baseURL="http://127.0.0.1:"+(process.env.PORT||3060);
const story="/journey/ai-hack-x-mrdu";
try{
  for(const width of [320,390,768,1440]){
    const page=await browser.newPage({baseURL,viewport:{width,height:900},hasTouch:width===390});
    page.setDefaultTimeout(4500);
    const videos=[];
    page.on("request",r=>{if(r.url().endsWith(".mp4"))videos.push(r.url())});
    await page.goto(story,{waitUntil:"networkidle"});
    await page.locator('[href="#films"]').click();
    assert.equal(videos.length,0);
    const controls=page.locator(".film-choices button");
    assert.equal(await controls.count(),6);
    for(const [index,film] of eventFilms.entries()){
      const choice=controls.nth(index);
      if(width>=768) await choice.hover();
      else if(width===390) await choice.tap();
      else await choice.press("Enter");
      const video=page.locator("#event-player video");
      assert.equal(await video.getAttribute("src"),"/media/"+film.clip+".mp4");
      assert.equal(await page.locator("#film-description").innerText(),film.description);
      await video.evaluate(async v=>{
        if(!v.muted||!v.controls||!v.playsInline)throw Error("Missing inline playback controls");
        const img=new Image();img.src=v.poster;await img.decode();
      });
      await page.waitForFunction(()=>document.querySelector("#event-player video").currentTime>0);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await page.locator(".event-team").scrollIntoViewIfNeeded();
    await page.locator("main img").evaluateAll(images=>Promise.all(images.map(el=>el.decode())));
    if(process.env.CAPTURE_DIR&&[390,1440].includes(width)){
      await controls.nth(4).click();
      await page.waitForTimeout(250);
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.screenshot({fullPage:true,path:process.env.CAPTURE_DIR+"/event-"+width+".png"});
    }
    await page.close();
    console.log(width,"six posters, automatic playback and photos passed");
  }
  const fallback=await browser.newPage({baseURL,javaScriptEnabled:false});
  await fallback.goto(story);
  assert.equal(await fallback.locator("#films a").count(),6);
  await fallback.locator("#films a").last().click();
  await fallback.locator("dialog video").waitFor({timeout:5000});
  console.log("No-script film links passed");
}finally{await browser.close()}
