import assert from "node:assert/strict";
import {chromium} from "playwright";
const browser=await chromium.launch({channel:"chrome"});
const baseURL="http://127.0.0.1:"+(process.env.PORT||3060);
try {
  const page=await browser.newPage({baseURL,viewport:{width:390,height:844},hasTouch:true});
  page.setDefaultTimeout(5500);
  const resources=[];
  page.on("request",r=>resources.push(decodeURIComponent(r.url())));
  await page.route("**/*.mp4",()=>{}); // Leave media pending until page teardown.
  await page.goto("/#top",{waitUntil:"networkidle"});
  assert.equal(await page.locator('img[fetchpriority="high"]').count(),1);
  assert.equal(await page.locator('.front img[fetchpriority="high"]').count(),1);
  assert.equal(await page.locator('#journey img[loading="lazy"]').count(),3);
  assert(!resources.some(s=>s.endsWith(".mp4") || s.includes("yellow-checks")));
  await page.locator(".intro-play").click();
  await page.locator(".intro-skip").waitFor();
  const video=page.locator('video[data-clip="study"]');
  await page.waitForFunction(()=>document.querySelector("video[data-clip=study]").style.opacity==="1");
  assert(await video.evaluate(v=>v.readyState===0 && v.poster.endsWith("study-still.webp")));
  await page.evaluate(async()=>{
    const poster=new Image();
    poster.src=document.querySelector("video[data-clip=study]").poster;
    await poster.decode();
  });
  assert(!resources.some(s=>s.endsWith("applause.mp4")));
  assert(!resources.some(s=>/\/media\/(ai-hack-stage|team-azure)\.webp$/.test(s)));
  await page.keyboard.press("Escape");
  await page.locator(".intro-layer").waitFor({state:"hidden"});
  assert(await page.locator("#name").evaluate(el=>getComputedStyle(el).opacity==="1"));
  assert(await video.evaluate(v=>v.paused && !v.hasAttribute("src")));
  console.log("Single high priority image, lazy gallery, stalled clip poster and immediate heading recovery passed");
} finally {await browser.close()}
