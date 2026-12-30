import assert from "node:assert/strict";
import {chromium} from "playwright";

const browser=await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
const baseURL="http://127.0.0.1:"+(process.env.PORT||3060);
const errors=[];
try {
  for(const [width,mode] of [[1440,"normal"],[390,"blocked"],[320,"reduced"],[768,"noscript"]]){
    const page=await browser.newPage({baseURL,viewport:{width,height:width===1440?900:844},
      javaScriptEnabled:mode!=="noscript",hasTouch:width<700,reducedMotion:mode==="reduced"?"reduce":"no-preference"});
    page.setDefaultTimeout(5000);
    page.on("pageerror",e=>errors.push(e.message));
    if(mode==="blocked")await page.addInitScript(()=>{
      const original=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        return type.includes("webgl") ? null : original.call(this,type,...args);
      };
    });
    await page.goto("/work/spotifyiq",{waitUntil:"networkidle"});
    const scene=page.locator(".print-scene");
    await scene.scrollIntoViewIfNeeded();
    const print=scene.locator(".scene-paper:visible");
    assert.match(await print.innerText(),/Cluster/);
    assert.equal(await scene.locator("canvas").count(),0);
    assert.equal(await page.locator("canvas:not(.rope-layer canvas)").count(),0);
    assert.match(await scene.innerText(),/SpotifyIQ/i);
    if(["reduced","noscript"].includes(mode))assert.equal(await scene.getAttribute("data-depth"),null);
    else await page.locator('[data-depth="ready"]').waitFor();
    const inputs=scene.getByRole("radio");
    const capture=async state=>{
      if(process.env.CAPTURE_DIR && [1440,390].includes(width)){
        await page.evaluate(()=>document.querySelector(".print-scene").scrollIntoView({block:"center",behavior:"instant"}));
        await page.screenshot({path:process.env.CAPTURE_DIR+"/"+state+"-"+width+".png"});
      }
    };
    await capture("draft");
    if(mode==="normal"){
      // Only the test creates this detached context. The scene owns none.
      const lost=await page.evaluate(async()=>{
        const c=document.createElement("canvas");
        const gl=c.getContext("webgl");
        const ext=gl?.getExtension("WEBGL_lose_context");
        if(!ext)return false;
        const event=new Promise(resolve=>c.addEventListener("webglcontextlost",e=>{e.preventDefault();resolve(true)},{once:true}));
        ext.loseContext();
        window.restoreTestContext=()=>new Promise(resolve=>{
          c.addEventListener("webglcontextrestored",()=>resolve(!gl.isContextLost()),{once:true});
          ext.restoreContext();
        });
        return event;
      });
      assert(lost);
      await inputs.first().press("ArrowRight");
      assert(await inputs.last().isChecked());
      assert(await page.evaluate(()=>document.querySelector(".scene-stack").getAnimations().length>0));
      assert(await page.evaluate(()=>window.restoreTestContext()));
      console.log("detached WebGL context lost and restored");
    }else if(width<700)await inputs.last().tap();
    else await inputs.last().click();
    await page.waitForTimeout(500);
    assert.match(await print.innerText(),/Rank/);
    assert.equal(await scene.evaluate(el=>el.getAnimations({subtree:true}).length),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    await capture("submitted");
    await inputs.first().click();
    assert.match(await print.innerText(),/Cluster/);
    if(mode==="normal"){
      await page.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:"instant"}));
      await page.waitForFunction(()=>!document.querySelector(".print-scene").dataset.depth);
      await scene.scrollIntoViewIfNeeded();
      await page.locator('[data-depth="ready"]').waitFor();
      await page.emulateMedia({reducedMotion:"reduce"});
      await page.waitForFunction(()=>!document.querySelector(".print-scene").dataset.depth);
      await page.goto("/work/voca");
      assert.equal(await page.locator(".print-scene").count(),0);
    }
    console.log(width,mode,"passed");
    await page.close();
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
