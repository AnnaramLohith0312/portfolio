import {chromium} from "playwright";
import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
const browser=await chromium.launch({channel:"chrome"});
const baseURL="http://127.0.0.1:"+(process.env.PORT||3060);
const dir=process.env.CAPTURE_DIR;
const cases=[[320,568],[360,800],[390,844],[430,932],[768,1024],[1024,768],[1440,900],[1920,1080]];
const sizes=[...new Set(cases.flatMap(([w,h])=>[w+"x"+h,h+"x"+w]))];
const report=[];
const routes=["/","/work","/work/cormetrics","/work/spotifyiq","/work/voca","/work/scamshield","/journey","/journey/ai-hack-x-mrdu","/contribute"];
try {
  const page=await browser.newPage({baseURL,hasTouch:true});
  page.setDefaultTimeout(6000);
  await page.addInitScript(()=>localStorage.setItem("lohith.intro.v1","1"));
  for(const route of routes){
    await page.goto(route,{waitUntil:"load"});
    await page.waitForLoadState("networkidle");
    for(const size of sizes){
      const [width,height]=size.split("x").map(Number);
      await page.setViewportSize({width,height});
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.evaluate(()=>document.fonts.ready);
      const row=await page.evaluate(()=>{
        const box=s=>document.querySelector(s).getBoundingClientRect();
        const problems=[];
        if(document.documentElement.scrollWidth>innerWidth)problems.push("page overflow");
        const tooSmall=[];
        for(const el of document.querySelectorAll("header a,summary,button,.pill,.bottom a,.text-link,.project")){
          const b=el.getBoundingClientRect();
          if(!b.width||!b.height||!el.checkVisibility())continue;
          if(b.height<43.9||b.width<43.9)tooSmall.push([el.textContent.trim().slice(0,25),Math.round(b.width),Math.round(b.height)]);
        }
        for(const el of document.querySelectorAll("h1,h2,h3,.project strong,.guide,.bottom,.snapshot,.controls,.art,.band .wrap")){
          const b=el.getBoundingClientRect();
          if(b.left< -1||b.right>innerWidth+1||el.scrollWidth>el.clientWidth+2)
            problems.push(el.className||el.textContent.slice(0,20));
        }
        if(!document.querySelector(".hero"))return {problems,tooSmall};
        const surname=box(".copy em"),line=box(".copy svg"),seal=box(".seal"),controls=box(".controls");
        if(line.right>innerWidth||line.bottom>box(".copy p").top||line.width<surname.width*.98)problems.push("underline");
        if(seal.left<0||seal.top<surname.bottom&&seal.left<surname.right)problems.push("seal");
        if(Math.max(controls.bottom,box(".copy .actions").bottom)>innerHeight)problems.push("hero below fold");
        if(controls.height>50||box(".front").bottom>controls.top)problems.push("controls");
        return {problems,tooSmall,controlsBottom:Math.round(controls.bottom),nameRight:Math.round(surname.right),underlineRight:Math.round(line.right)};
      });
      if(route==="/"){
        await page.locator(".front img").evaluate(i=>i.decode());
        if(dir){
          await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0)});
          await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
          await page.screenshot({path:dir+"/home-"+size+".png",animations:"disabled"});
          if([320,390,768,1440].includes(width)){
            await page.locator(".memory").screenshot({path:dir+"/stack-"+width+".png"});
            await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0)});
          }
        }
        if(width<=760){
          const menu=page.locator(".mobile");
          await menu.locator("summary").tap();
          if(await menu.locator("nav").evaluate(el=>el.getBoundingClientRect().bottom>innerHeight))row.problems.push("menu below fold");
          await page.keyboard.press("Escape");
          assert(!await menu.evaluate(el=>el.open));
        }
      }
      if(route==="/work"){
        const overlap=await page.locator(".project").first().evaluate(el=>{
          const title=el.querySelector("strong"),old=title.innerHTML;
          title.textContent="ContextAwareRecommendationEngine for student careers";
          const result=title.scrollWidth>title.clientWidth+1||document.documentElement.scrollWidth>innerWidth;
          title.innerHTML=old;
          return result;
        });
        if(overlap)row.problems.push("long title");
      }
      report.push({route,size,...row});
    }
    console.log(route,"checked",sizes.length);
  }
  const issues=report.filter(row=>row.problems.length||row.tooSmall.length);
  if(dir)await writeFile(dir+"/matrix.json",JSON.stringify({chrome:browser.version(),report},null,2));
  console.log(report.length,"checks,",issues.length,"flagged");
  if(!process.env.BASELINE)assert.deepEqual(issues,[]);
}finally{await browser.close()}
