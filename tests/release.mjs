import {preparePrints} from "./intro-fixture.mjs";
import assert from "node:assert/strict";
import {test, after} from "node:test";
import {mkdir} from "node:fs/promises";
import {chromium, firefox, webkit} from "playwright";

const engine = process.env.ENGINE || "chromium";
const browser = await ({chromium, firefox, webkit})[engine].launch(
  engine==="chromium" ? {channel:"chrome"} : {});
after(()=>browser.close());
console.log(engine,browser.version());
const baseURL="http://127.0.0.1:"+(process.env.PORT||3060);
const repo="https://github.com/AnnaramLohith0312/voca-ai-platform";
const source=repo+"/blob/main/voca-path-finder/src/services/resultsService.ts";
const linkedin="https://www.linkedin.com/in/lohithannaram03/";
const output=process.env.CAPTURE_DIR;
if(output) await mkdir(output,{recursive:true});

function scenario(name, run, options={}) {
  test(name,async()=>{
    const p=await browser.newPage({baseURL,serviceWorkers:"block",...options});
    p.setDefaultTimeout(7000);
    const errors=[],posts=[],external=[];
    p.on("pageerror",e=>errors.push(e.message));
    await p.context().route("**/*",r=>{
      const request=r.request(),url=new URL(request.url());
      if(url.origin!==baseURL){
        external.push(request.url());
        return r.fulfill({contentType:"text/plain",body:"Mock destination"});
      }
      if(url.pathname==="/api/contact"){
        if(request.method()==="GET") return r.fulfill({json:{enabled:true}});
        posts.push(request.postDataJSON());
        return r.fulfill({status:502,json:{accepted:false}});
      }
      return r.continue();
    });
    async function follow(link,expected){
      assert.equal(await link.getAttribute("href"),expected);
      await link.click();
      await p.waitForURL(expected);
      assert.equal(external.shift(),expected.split("#")[0]);
    }
    try {
      await run(p,follow,posts);
      assert.deepEqual(errors,[]);
      assert.deepEqual(external,[]);
      assert.deepEqual(posts,[]);
    } finally { await p.close(); }
  });
}
scenario("Recruiter opens VOCA and its exact source",async(p,follow)=>{
  await p.goto("/#work");
  await p.locator("#voca").click();
  await p.waitForURL(baseURL+"/work/voca");
  await follow(p.locator("main .primary"),source);
});
scenario("Direct VOCA entry, archive, history and filtered result",async p=>{
  await p.goto("/work/voca");
  assert.equal(await p.locator(".intro-layer").count(),0);
  await p.locator('.desktop a[href="/work"]').click();
  await p.waitForURL(baseURL+"/work");
  await p.goBack();
  await p.locator(".study").waitFor();
  assert.equal(p.url(),baseURL+"/work/voca");
  const filtered="/work?q=voca&type=AI";
  await p.goto(filtered);
  assert.equal(await p.locator(".project").count(),1);
  await p.locator("#voca").click();
  await p.locator(".study > .text-link").click();
  await p.waitForURL(baseURL+filtered);
  assert.equal(await p.locator("select").inputValue(),"AI");
  assert.equal(await p.locator("[name=q]").inputValue(),"voca");
});
scenario("Client selects website, retains draft on provider failure and reaches LinkedIn",async(p,follow,posts)=>{
  await p.goto("/#services");
  const form=p.locator("footer .inquiry");
  await form.waitFor();
  await p.locator('#services a[href="#contact-website"]').click();
  await p.waitForURL(baseURL+"/#contact-website");
  await p.locator('.topics [aria-pressed=true]').filter({hasText:"Website development"}).waitFor();
  await form.locator("[name=name]").fill("Test Client");
  await form.locator("[name=reply]").fill("client@example.com");
  const draft="I need a website for a fictional bakery.";
  await form.locator("textarea").fill(draft);
  await form.locator("button").click();
  await form.getByRole("status").filter({hasText:"couldn’t confirm"}).waitFor();
  assert.equal(posts.shift().topic,"website");
  assert.equal(await form.locator("textarea").inputValue(),draft);
  await follow(p.locator("footer .primary"),linkedin);
});
scenario("Contributor opens VOCA setup from home",async(p,follow)=>{
  await p.goto("/#work");
  await p.locator('main a[href="/contribute"]').click();
  await p.waitForURL(baseURL+"/contribute");
  await follow(p.getByRole("link",{name:/Read setup for VOCA/}),repo+"#readme");
});
scenario("First visit, skip, replay, leave midway and reopen in same context",async p=>{
  await preparePrints(browser,baseURL,1280,720);
  await p.goto("/");
  await p.locator(".intro-skip").click();
  const replay=p.getByRole("button",{name:"Replay intro"});
  await replay.click();
  await p.waitForFunction(()=>document.querySelector(".poster-1").style.opacity==="1");
  await p.goto("/work/voca");
  await p.goto("/");
  await replay.waitFor();
  assert(await p.locator(".intro-layer").isHidden());
  assert(await p.locator(".intro-layer video").evaluateAll(v=>v.length===2&&v.every(el=>el.paused&&!el.hasAttribute("src"))));
});
scenario("Invalid slug recovers to VOCA without JavaScript",async(p,follow)=>{
  assert.equal((await p.goto("/work/not-published")).status(),404);
  await p.getByText("Browse work").click();
  await p.waitForURL(baseURL+"/#work");
  await p.locator("#voca").click();
  await follow(p.locator("main .primary"),source);
},{javaScriptEnabled:false});
scenario("Delayed scripts leave direct entry usable and never start a late intro",async p=>{
  const gate=Promise.withResolvers();
  let held=0;
  await p.route("**/*.js*",async r=>{held++;await gate.promise;await r.fallback()});
  try {
    await p.goto("/",{waitUntil:"commit"});
    await p.locator("#voca").waitFor();
    assert.equal(await p.locator("#voca").getAttribute("href"),"/work/voca");
    await p.waitForFunction(()=>performance.now()>900);
    assert(held>0);
  } finally {gate.resolve()}
  await p.locator(".intro-play").waitFor();
  assert(await p.locator(".intro-layer").isHidden());
  await p.locator("#voca").click();
  await p.waitForURL(baseURL+"/work/voca");
});
for(const [width,height] of [[390,844],[1440,900]]) scenario("Reduced motion and Phase 04 views "+width,async p=>{
  for(const [name,url] of [["home","/"],["voca","/work/voca"]]){
    await p.goto(url,{waitUntil:"networkidle"});
    assert(await p.locator(".intro-play").isHidden());
    assert(await p.locator(".intro-layer").isHidden());
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(name==="home")await p.locator(".front img").evaluate(i=>i.decode());
    if(output)await p.screenshot({path:output+"/"+name+"-"+width+".png",animations:"disabled"});
  }
},{viewport:{width,height},reducedMotion:"reduce"});
scenario("Gallery changes item, updates its URL and returns focus",async p=>{
  await p.goto("/journey#journey",{waitUntil:"networkidle"});
  await p.locator("#open-team-azure").click();
  await p.locator("dialog[open] h3").filter({hasText:"Sustainovation"}).waitFor();
  await p.keyboard.press("ArrowRight");
  await p.locator("dialog[open] h3").filter({hasText:"IIT Dhanbad"}).waitFor();
  assert.equal(new URL(p.url()).searchParams.get("memory"),"iit-dhanbad");
  await p.keyboard.press("Escape");
  await p.waitForFunction(()=>document.activeElement.id==="open-team-azure");
  assert(!new URL(p.url()).searchParams.has("memory"));
});
scenario("Failed clip restores a decoded still and an accessible notice",async p=>{
  await p.route("**/*.mp4",r=>r.abort());
  await p.goto("/journey?memory=applause",{waitUntil:"networkidle"});
  await p.locator("dialog video").evaluate(v=>v.load());
  await p.locator("dialog [role=status]").filter({hasText:"Clip unavailable"}).waitFor();
  await p.locator("dialog img").evaluate(i=>i.decode());
  assert(await p.locator("dialog img").getAttribute("alt"));
});
