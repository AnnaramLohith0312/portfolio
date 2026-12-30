import assert from "node:assert/strict";
import {chromium} from "playwright";
const browser=await chromium.launch({channel:"chrome"});
const baseURL="http://127.0.0.1:"+(process.env.PORT||3060);
const folder=process.env.CAPTURE_DIR;
try{
 const p=await browser.newPage({baseURL,isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
 p.setDefaultTimeout(5000);
 const cdp=await p.context().newCDPSession(p);
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const shot=async name=>{if(folder)await p.screenshot({path:folder+"/"+name+".png",scale:"css",animations:"disabled"})};
 await p.goto("/#top",{waitUntil:"networkidle"});
 for(const deviceScaleFactor of [1,2,3]){
   await cdp.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,mobile:true,deviceScaleFactor});
   await p.waitForFunction(d=>devicePixelRatio===d,deviceScaleFactor);
   await p.locator(".front img").evaluate(el=>el.decode());
   await fit();
 }
 await cdp.send("Emulation.setPageScaleFactor",{pageScaleFactor:2});
 await p.waitForFunction(()=>visualViewport.scale>=1.99);
 await cdp.send("Emulation.setPageScaleFactor",{pageScaleFactor:1});
 await cdp.send("Emulation.clearDeviceMetricsOverride");
 await p.setViewportSize({width:390,height:844});
 await cdp.send("Emulation.setSafeAreaInsetsOverride",{insets:{top:47,bottom:34,left:0,right:0}});
 await p.waitForFunction(()=>document.querySelector("header").getBoundingClientRect().top>=47);
 assert(await p.evaluate(()=>parseFloat(getComputedStyle(document.body).paddingBottom)>=34));
 await shot("safe-portrait");
 await p.setViewportSize({width:844,height:390});
 await cdp.send("Emulation.setSafeAreaInsetsOverride",{insets:{left:48,right:48,top:0,bottom:21}});
 await fit();
 assert(await p.locator("header").evaluate(el=>el.getBoundingClientRect().left>=48));
 await shot("safe-landscape");
 console.log("DPR 1/2/3, pinch 2x, portrait and landscape safe areas passed");
 await cdp.send("Emulation.setSafeAreaInsetsOverride",{insets:{top:0,left:0,right:0,bottom:0}});
 for(const [width,height] of [[320,568],[568,320],[390,844],[844,390],[768,1024],[1440,900]]){
   await p.setViewportSize({width,height});
   await p.goto("/#top",{waitUntil:"networkidle"});
   if(width===320 || width===390){
     for(const id of ["team","campus","stage"]){
       await p.locator(".controls button:last-child").tap();
       await p.locator(".front img").evaluate(el=>el.decode());
       await shot(id+"-"+width);
     }
   }
   if(width<=760){
     await p.locator(".mobile summary").tap();
     await p.locator('.mobile a[href="#work"]').tap();
     await p.waitForURL("**/#work");
     assert(!await p.locator(".mobile").evaluate(el=>el.open));
   }
   await p.goto("/journey?role=certificates&memory=venturex#journey");
   const dialog=p.locator("dialog[open]");
   await dialog.waitFor();
   await dialog.locator("img").evaluate(el=>el.decode());
   assert(await dialog.evaluate(el=>el.scrollWidth===el.clientWidth));
   assert(await dialog.locator(".certificate").evaluate(el=>el.scrollHeight<=el.clientHeight+1),"fit must show entire certificate");
   await shot("dialog-"+width);
   await p.getByText("Enlarge certificate").tap();
   assert(await dialog.locator(".certificate").evaluate(el=>el.scrollWidth>el.clientWidth));
   await p.getByText("Fit certificate").tap();
   await dialog.locator(".viewer-nav button").last().tap();
   await p.waitForURL(/memory=corizo-ai/);
   await dialog.locator(".viewer-bar a").tap();
   await dialog.waitFor({state:"hidden"});
   await fit();
   console.log(width,"dialog zoom, navigation and close passed");
 }
 await p.setViewportSize({width:390,height:844});
 await p.goto("/work",{waitUntil:"networkidle"});
 const q=p.locator("input[name=q]");
 await q.tap();
 await p.setViewportSize({width:390,height:380});
 await q.fill("VOCA");
 await q.scrollIntoViewIfNeeded();
 assert(await q.evaluate(el=>document.activeElement===el && el.getBoundingClientRect().bottom<=innerHeight));
 await q.press("Enter");
 await p.waitForURL(/q=VOCA/);
 await fit();
 await p.route("**/api/contact",route=>route.fulfill({json:{enabled:true}}));
 await p.setViewportSize({width:390,height:844});
 await p.goto("/#contact",{waitUntil:"networkidle"});
 const message=p.locator(".inquiry textarea");
 await message.tap();
 await message.fill("Viewport test only");
 await p.setViewportSize({width:390,height:380});
 await message.scrollIntoViewIfNeeded();
 assert(await message.evaluate(el=>document.activeElement===el && el.getBoundingClientRect().bottom<=innerHeight && el.value==="Viewport test only"));
 await fit();
 await shot("keyboard-height");
 await p.setViewportSize({width:320,height:568});
 await p.goto("/#top",{waitUntil:"networkidle"});
 await p.evaluate(()=>document.documentElement.style.fontSize="200%");
 await fit();
 console.log("contracted search viewport, Enter and 200% root text passed");
} finally {await browser.close()}
