import {chromium} from "playwright";
import {readFileSync,writeFileSync} from "node:fs";
import {gzipSync} from "node:zlib";
const origin="http://127.0.0.1:"+(process.env.PORT||3060);
const file=process.argv[2];
if(!file)throw Error("Supply private JSON output path");
const read=path=>readFileSync(".next/"+path);
async function bundle(route){
  const response=await fetch(origin+route);
  if(!response.ok)throw Error("Cannot measure "+route);
  const html=await response.text();
  const files=[...new Set(Array.from(html.toString().matchAll(/(?:src|href)="\/_next\/(static\/[^"]+?\.(?:css|js))"/g),m=>decodeURIComponent(m[1])))];
  const sum=ext=>files.filter(f=>f.endsWith(ext)&&!f.includes("polyfills-")).reduce((n,f)=>n+gzipSync(read(f)).length,0);
  return {html:gzipSync(html).length,js:sum(".js"),css:sum(".css"),files};
}
const browser=await chromium.launch({channel:"chrome"});
const output={chrome:browser.version(),build:read("BUILD_ID").toString(),home:await bundle("/"),case:await bundle("/work/spotifyiq"),runs:[]};
async function measure(device,mode,cycle,context){
  const mobile=device==="phone", study=mode.startsWith("case");
  const page=await context.newPage();
  page.setDefaultTimeout(15000);
  const cdp=await context.newCDPSession(page);
  await cdp.send("Network.enable");
  if(mobile){
    await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
    await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:90,downloadThroughput:500000,uploadThroughput:125000,connectionType:"cellular4g"});
  }
  const requests=new Map();
  cdp.on("Network.requestWillBeSent",e=>{
    if(e.request.url.startsWith(origin))requests.set(e.requestId,{path:decodeURIComponent(e.request.url.slice(origin.length)),type:e.type,bytes:0});
  });
  cdp.on("Network.loadingFinished",e=>{const r=requests.get(e.requestId);if(r)r.bytes=e.encodedDataLength});
  await page.addInitScript(()=>{
    const m=window.sample={lcp:0,cls:0,long:[],events:[],frames:0,webgl:0};
    let first=0,last=0,score=0;
    for(const type of ["largest-contentful-paint","layout-shift","longtask","event"]){
      new PerformanceObserver(list=>{
        for(const e of list.getEntries()){
          if(type==="largest-contentful-paint"){m.lcp=Math.round(e.startTime);m.element=e.element?.tagName+" "+e.element?.className}
          if(type==="longtask")m.long.push(Math.round(e.duration));
          if(type==="event"&&e.interactionId)m.events.push(e.duration);
          if(type==="layout-shift"&&!e.hadRecentInput){
            if(e.startTime-last>=1000||e.startTime-first>=5000){score=0;first=e.startTime}
            last=e.startTime;score+=e.value;m.cls=Math.max(m.cls,score);
          }
        }
      }).observe({type,buffered:true,durationThreshold:16});
    }
    const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>raf(t=>{m.frames++;fn(t)});
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      if(type.includes("webgl"))m.webgl++;
      return get.call(this,type,...args);
    };
  });
  await page.goto(origin+(study?"/work/spotifyiq":"/"),{waitUntil:"load"});
  if(mode==="skip"){await page.waitForFunction(()=>!document.querySelector(".intro-play").hidden);await page.waitForTimeout(150);await page.keyboard.press("Escape");}
  await page.waitForTimeout(mobile?3200:900);
  const playing=await page.locator(".intro-skip").isVisible();
  if(playing)await page.locator(".intro-skip").waitFor({state:"hidden"});
  const cutoff=await page.evaluate(()=>Math.round(performance.now()));
  const initial=[...requests.values()].map(r=>({...r}));
  const target=page.locator(study?".scene-controls input":".controls button").last();
  await target.scrollIntoViewIfNeeded();
  await page.waitForTimeout(220);
  await page.evaluate(()=>{window.sample.events=[]});
  await target.click();
  await page.waitForTimeout(500);
  const frames=await page.evaluate(()=>window.sample.frames);
  await page.waitForTimeout(350);
  const data=await page.evaluate(()=>({...window.sample,fcp:Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime),net:navigator.connection?.effectiveType,seen:localStorage.getItem("lohith.intro.v1")}));
  const bytes=type=>initial.filter(r=>!type||r.type===type).reduce((s,r)=>s+r.bytes,0);
  const row={cutoff,cycle,device,mode,playing,...data,idle:data.frames-frames,bytes:bytes(),js:bytes("Script"),images:bytes("Image"),media:bytes("Media"),count:initial.length,initial};
  output.runs.push(row);
  writeFileSync(file,JSON.stringify(output,null,2));
  console.log(device,mode,cycle,data.lcp,Math.round(row.bytes/1024),playing,data.seen);
  await page.close();
}
try{
 for(let cycle=1;cycle<=Number(process.env.RUNS||3);cycle++){
  for(const device of ["desktop","phone"]){
   const phone=device==="phone";
   for(const mode of ["first","skip","disabled","case","case-disabled"]){
    const context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:phone?2:1,hasTouch:phone,isMobile:phone,reducedMotion:mode.includes("disabled")?"reduce":"no-preference"});
    await measure(device,mode,cycle,context);
    if(mode==="first")await measure(device,"repeat",cycle,context);
    await context.close();
   }
  }
 }
}finally{await browser.close()}
