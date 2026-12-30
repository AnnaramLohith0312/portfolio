import assert from "node:assert/strict";
import {chromium} from "playwright";
const browser=await chromium.launch({channel:"chrome"});
const dir=process.env.CAPTURE_DIR;
try {
 for(const width of [390,1280,320]){
  const phone=width<700;
  const page=await browser.newPage({baseURL:"http://127.0.0.1:3060",viewport:{width,height:width===320?568:820},hasTouch:phone});
  page.setDefaultTimeout(4000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   localStorage.setItem("lohith.intro.v1","1");
   window.played=[];
   const original=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const result=original.call(this);
    result.then(()=>{if(this instanceof Audio)window.played.push(this.src)},()=>{});
    return result;
   };
  });
  const actor=page.locator(".climber"),panel=page.locator("#rope-menu");
  const box=()=>actor.boundingBox();
  const snap=async name=>{if(dir)await page.screenshot({path:dir+"/"+name+width+".png"})};
  const waitVoice=name=>page.waitForFunction(name=>window.played.some(s=>s.endsWith(name+".wav")),name);
  await page.goto('/#top',{waitUntil:'networkidle'});
  await actor.waitFor();await snap('home');
  const start=await box();
  assert(start.x>=0&&start.x+start.width<width*.16);
  const x=await page.locator('.rope-layer path').evaluate(p=>p.getPointAtLength(0).x);
  const y=width===320?340:505;
  await page.mouse.move(x,y);await page.mouse.down();await waitVoice('dont-lohith-fun');
  await page.mouse.move(width*.83,y,{steps:8});await page.waitForTimeout(200);
  assert((await box()).x>start.x+20);await page.mouse.up();await page.waitForTimeout(1550);
  if(phone)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
  await waitVoice('no-lohith-fun');
  await page.waitForTimeout(1050);
  if(phone)await actor.tap();else await actor.click();
  await waitVoice('lohith-voice-fun');await panel.waitFor();
  await page.waitForTimeout(500);await snap('menu');
  assert((await box()).y>start.y+100);
  assert.equal(await panel.locator('a').count(),16);
  await page.locator('.rope-sound').click();
  await page.waitForTimeout(1750);
  assert(Math.abs((await box()).y-start.y)<4);
  await page.keyboard.press('Escape');await panel.waitFor({state:'hidden'});
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
  await page.waitForTimeout(950);await snap('bottom');
  assert((await box()).y>start.y+160);
  await actor.press('Enter');await panel.waitFor();
  await panel.locator('[href="/work"]').click();
  await page.waitForURL('**/work');await panel.waitFor({state:'hidden'});
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const route of ['/work','/work/voca','/journey','/journey/ai-hack-x-mrdu','/contribute']){
   await page.goto(route);await actor.waitFor();
   await actor.click();await panel.waitFor();
   assert.equal(await page.locator('.rope-sound').innerText(),'Sound off');
   await page.locator('.rope-close').click();await panel.waitFor({state:'hidden'});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  assert.deepEqual(errors,[]);console.log(width,"rope, controls, audio, fall, navigation and mute passed");await page.close();
 }
}finally{await browser.close()}
