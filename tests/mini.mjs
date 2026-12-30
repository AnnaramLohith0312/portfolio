import {chromium} from "playwright";
import assert from "node:assert/strict";

const browser=await chromium.launch({channel:"chrome"});
try {
  for(const width of [1280,390,320]){
    const p=await browser.newPage({viewport:{width,height:800},deviceScaleFactor:2,hasTouch:true});
    p.setDefaultTimeout(2500);
    await p.goto("http://127.0.0.1:"+(process.env.PORT||3060)+"/#top",{waitUntil:"networkidle"});
    const logo=p.locator(".logo"), sprite=p.locator(".mini-lohith");
    const state=()=>sprite.evaluate(el=>getComputedStyle(el).animationName.split(",")[0]);
    const shot=async name=>{
      if(process.env.CAPTURE_DIR)await p.screenshot({path:process.env.CAPTURE_DIR+"/"+name+width+".png",clip:{x:0,y:0,width:width===320?320:230,height:98}});
    };
    await sprite.evaluate(el=>el.decode());
    assert.equal(await state(),"none");
    await shot("idle");
    const frames=new Set();
    for(let i=0;i<31;i++){
      await p.mouse.move(130+i*6,250);
      assert.equal(await state(),"mini-stride");
      frames.add(await sprite.evaluate(el=>getComputedStyle(el).objectPosition));
      if(i===0)await shot("walk");
      await p.waitForTimeout(18);
    }
    assert(frames.size >= 10);
    await p.waitForTimeout(330);
    assert.equal(await state(),"none");
    if(width===320)await logo.tap();
    else await logo.click({position:{x:16,y:20}});
    assert.equal(await state(),"mini-jump");
    await p.waitForTimeout(295);
    await shot("jump");
    await p.mouse.move(280,240,{steps:35});
    assert.equal(await state(),"mini-stride");
    await p.waitForTimeout(330);
    assert.equal(await state(),"none");
    await logo.press("Enter");
    assert.equal(await state(),"mini-jump");
    await p.emulateMedia({reducedMotion:"reduce"});
    await logo.click();
    await p.mouse.move(250,300);
    assert.equal(await state(),"none");
    assert.equal(new URL(p.url()).pathname,"/");
    console.log(width,"idle, alternating strides, stop, jump, resume, keyboard and reduced motion passed");
    await p.close();
  }
}finally{await browser.close()}
