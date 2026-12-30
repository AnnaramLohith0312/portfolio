import {chromium} from "playwright";
import axe from "axe-core";
import {writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const browser=await chromium.launch({channel:"chrome"});
const baseURL="http://127.0.0.1:"+(process.env.PORT||3060);
const rows=[];
try {
  for(const width of [320,1440]){
    const p=await browser.newPage({baseURL,viewport:{width,height:900},reducedMotion:"reduce"});
    p.setDefaultTimeout(6500);
    await p.addInitScript({content:axe.source});
    await p.route("**/api/contact",r=>r.fulfill({json:{enabled:true}}));
    for(const route of ["/","/work","/work?q=nomatchingexample","/work/cormetrics","/work/spotifyiq","/work/scamshield","/work/voca","/journey","/journey/ai-hack-x-mrdu","/contribute","/work/missing","/journey?memory=team-azure","/journey?memory=corizo-ai","/journey?memory=auditorium"]){
      await p.goto(route);
      await p.locator(".inquiry").waitFor({state:"attached"});
      if(route==="/"){
        await p.locator("#ask > summary").click();
        await p.locator(".answers summary").first().click();
        await p.locator(".services details").last().evaluate(el=>el.open=true);
      }
      if(route.includes("memory="))await p.locator("dialog[open]").waitFor();
      const audit=await p.evaluate(async()=>{
        const {violations,incomplete}=await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa","best-practice"]}});
        const summarize=rules=>rules.map(r=>({rule:r.id,nodes:r.nodes.map(n=>n.target.join(" ")),reason:r.nodes[0].failureSummary}));
        const headings=[...document.querySelectorAll("h1,h2,h3,h4")].filter(h=>h.checkVisibility()).map(h=>h.tagName+" "+h.textContent);
        const landmarks=["header","main","footer","h1"].map(s=>document.querySelectorAll(s).length);
        const small=[...document.querySelectorAll('a,button,summary,input,select,textarea')].filter(el=>{
          const r=el.getBoundingClientRect();
          return el.checkVisibility()&&r.width>0&&(r.height<24||r.width<24);
        }).map(el=>el.textContent.trim().slice(0,50));
        return {title:document.title,headings,landmarks,small,issues:summarize(violations),review:summarize(incomplete)};
      });
      const overflow=await p.evaluate(()=>{
        document.documentElement.style.fontSize="200%";
        const bad=[...document.querySelectorAll("h1,h2,h3,nav,.project,.pill,.bottom,dialog,.scene-layout,form,article,.controls,summary")].filter(el=>el.checkVisibility()&&el.scrollWidth>el.clientWidth+2);
        return {excess:document.documentElement.scrollWidth-innerWidth,boxes:bad.map(el=>el.tagName+"."+el.className)};
      });
      const row={width,route,...audit,overflow};
      rows.push(row);
      console.log(width,route,audit.issues.map(i=>i.rule).join(","),overflow.excess,overflow.boxes.join(","));
      if(process.env.AUDIT_LOG)writeFileSync(process.env.AUDIT_LOG,JSON.stringify({chrome:browser.version(),axe:axe.version,rows},null,2));
    }
    await p.close();
  }
  if(!process.env.BASELINE)for(const r of rows){
    assert.deepEqual(r.issues,[],r.route+" "+r.width);
    assert.deepEqual(r.landmarks,[1,1,1,1]);
    assert.equal(r.overflow.excess,0,r.route+" "+r.width);
    assert.deepEqual(r.overflow.boxes,[],r.route+" "+r.width);
  }
} finally {await browser.close()}
