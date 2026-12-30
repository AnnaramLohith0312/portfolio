import {preparePrints} from "./intro-fixture.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const baseURL = "http://127.0.0.1:" + (process.env.PORT || "3060");
const errors = [];
async function page(width=1440) {
  const p = await browser.newPage({baseURL, viewport:{width,height:900},hasTouch:true});
  p.setDefaultTimeout(5500);
  p.on("pageerror",e=>errors.push(e.message));
  return p;
}
const visible = p => p.locator(".intro-skip").waitFor();
async function stopped(p) {
  await p.locator(".intro-layer").waitFor({state:"hidden"});
  assert(await p.locator("video").evaluateAll(videos=>videos.every(v=>v.paused && !v.hasAttribute("src"))));
  assert(!await p.locator(".hero.presenting").count());
}
async function shot(p,name) {
  if(process.env.CAPTURE_DIR) await p.screenshot({path:process.env.CAPTURE_DIR+"/"+name+".png"});
}
try {
  await preparePrints(browser,baseURL,1440,900);
  await preparePrints(browser,baseURL,390,900);
  const p=await page();
  await p.goto("/");
  await visible(p);
  assert(await p.evaluate(()=>document.activeElement===document.body));
  await shot(p,"opening");
  assert.equal(await p.locator(".intro .hackathon-table").count(),0);
  await p.waitForFunction(()=>document.querySelector('[data-clip="study"]').currentTime>1.15);
  await shot(p,"build");
  await p.waitForFunction(()=>document.querySelector(".bridge").style.opacity==="1");
  assert.equal(await p.locator(".bridge").textContent(),"Hackathon");
  await shot(p,"hackathon");
  await p.waitForFunction(()=>document.querySelector(".poster-1").style.opacity==="1");
  await shot(p,"night");
  await p.waitForFunction(()=>document.querySelector('[data-clip="applause"]').currentTime>.72);
  await shot(p,"auditorium");
  await p.waitForFunction(()=>document.querySelector(".intro-track").style.opacity < .2);
  assert.deepEqual(await p.locator(".final-cover .intro-shot").evaluateAll(shots=>shots.map(s=>s.dataset.src)),["/media/cinematica-expo.webp","/media/cinematica-expo.webp"]);
  await shot(p,"cover");
  await p.waitForFunction(()=>parseFloat(getComputedStyle(document.querySelector("#name")).opacity)>.25);
  const distance=await p.evaluate(()=>{
    const center=s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
    const a=center(".intro-frame"), b=center(".front .art");
    return Math.hypot(a[0]-b[0],a[1]-b[1]);
  });
  assert(distance<2);
  await stopped(p);
  assert(await p.locator(".front .art").evaluate(el=>getComputedStyle(el).clipPath==="none" && el.clientWidth===el.firstElementChild.clientWidth));
  assert.match(decodeURIComponent(await p.locator(".front img").evaluate(el=>el.currentSrc)),/ai-hack-group\.webp/);
  await shot(p,"landing");
  console.log("first visit, footage, target center delta",distance);
  await p.goto("/");
  await p.getByText("Replay intro").waitFor();
  await stopped(p);
  for(const [name,action] of Object.entries({
    skip:()=>p.click(".intro-skip"), Escape:()=>p.keyboard.press("Escape"),
    keyboard:()=>p.keyboard.press("Tab"), resize:()=>p.setViewportSize({width:390,height:844}),
    touch:()=>p.touchscreen.tap(195,300),scroll:()=>p.mouse.wheel(0,180),
  })){
    await p.click(".intro-play");
    await visible(p);
    await action();
    await stopped(p);
    if(name==="keyboard")assert(await p.evaluate(()=>document.activeElement!==document.body));
    console.log("replay and cancel",name);
  }
  await p.emulateMedia({reducedMotion:"reduce"});
  await p.locator(".intro-play").waitFor({state:"hidden"});
  await stopped(p);
  await p.close();
  await Promise.all(["storage","missing","late","deep","reduced","video","saveData"].map(async mode=>{
    const q=await page(390);
    if(mode==="storage")await q.addInitScript(()=>Object.defineProperty(window,"localStorage",{get(){throw Error("blocked")}}));
    if(mode==="saveData")await q.addInitScript(()=>Object.defineProperty(navigator,"connection",{value:{saveData:true}}));
    if(mode==="reduced")await q.emulateMedia({reducedMotion:"reduce"});
    if(mode==="missing")await q.route("**/yellow-checks.webp",r=>r.abort());
    if(mode==="late")await q.route("**/yellow-checks.webp",async r=>{await new Promise(done=>setTimeout(done,800));await r.abort()});
    if(mode==="video")await q.route("**/*.mp4",r=>r.abort());
    await q.goto(mode==="deep"?"/#journey":"/",{waitUntil:"domcontentloaded"});
    if(mode==="video"){
      await visible(q);
      await q.waitForTimeout(3050);
      await shot(q,"hackathon-mobile");
      await q.waitForTimeout(1350);
      await shot(q,"night-mobile");
      await q.waitForTimeout(1750);
      assert(await q.locator(".poster-2").evaluate(el=>el.style.opacity==="1"));
      await shot(q,"still-mobile");
      await q.keyboard.press("Escape");
    } else await q.waitForTimeout(950);
    await stopped(q);
    if(mode==="storage"){await q.click(".intro-play");await visible(q);await q.keyboard.press("Escape");await stopped(q)}
    await q.close();
    console.log(mode,"ok");
  }));
  assert.deepEqual(errors,[]);
} finally {await browser.close()}
