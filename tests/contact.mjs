import { chromium } from "playwright";
import assert from "node:assert/strict";
import { profiles } from "../src/content/published.ts";

const browser=await chromium.launch({channel:"chrome"});
const baseURL="http://127.0.0.1:"+(process.env.PORT||3060);
const folder=process.env.CAPTURE_DIR;
try {
  const config=await fetch(baseURL+"/api/contact");
  assert.deepEqual(await config.json(),{enabled:false},"Run against the unconfigured preview");
  for(const width of [390,1440,320,768]){
    const page=await browser.newPage({baseURL,viewport:{width,height:920},reducedMotion:"reduce"});
    page.setDefaultTimeout(4500);
    const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow "+width);
    const capture=async name=>{
      if(folder && [390,1440].includes(width))await page.locator("footer").screenshot({style:".skip:not(:focus){visibility:hidden}",path:folder+"/"+name+width+".png"});
    };
    await page.goto("/#services",{waitUntil:"networkidle"});
    assert.equal(await page.locator("footer form").count(),0);
    for(const profile of profiles)assert(await page.locator('footer a[href="'+profile.href+'"]').count());
    await page.locator('[href="#contact-website"]').click();
    await page.locator(".topics [aria-pressed=true]").filter({hasText:"Website development"}).waitFor();
    await fit();
    await capture("fallback");
    await page.getByRole("button",{name:"Hiring",exact:true}).click();
    await page.locator('[href="#contact-website"]').click();
    await page.locator(".topics [aria-pressed=true]").filter({hasText:"Website development"}).waitFor();
    await page.locator("summary").filter({hasText:"AI integration"}).click();
    await page.locator('[href="#contact-ai"]').click();
    await page.locator(".topics [aria-pressed=true]").filter({hasText:"AI integration"}).waitFor();
    let sends=0;
    await page.route("**/api/contact",async route=>{
      if(route.request().method()==="GET")return route.fulfill({json:{enabled:true}});
      assert.equal(route.request().postDataJSON().topic,"collaboration");
      sends++;
      return route.fulfill({status:sends===1?504:200,json:{accepted:sends>1}});
    });
    await page.goto("/contribute",{waitUntil:"networkidle"});
    assert.equal(await page.locator('.guide a[href$="/issues"]').count(),4);
    await page.locator('[href="#contact-collaboration"]').click();
    await page.locator(".topics [aria-pressed=true]").filter({hasText:"Collaboration"}).waitFor();
    await fit();
    const form=page.locator(".inquiry");
    await form.locator("input[name=name]").fill("Test Visitor");
    await form.locator("input[name=reply]").fill("visitor@example.com");
    await form.locator("textarea").fill("A fictional collaboration example.");
    await form.locator("button").click();
    await form.getByRole("status").filter({hasText:"couldn’t confirm"}).waitFor();
    assert.equal(await form.locator("textarea").inputValue(),"A fictional collaboration example.");
    await capture("recovery");
    await fit();
    await form.locator("button").click();
    await form.getByRole("status").filter({hasText:"accepted"}).waitFor();
    assert.equal(await form.locator("textarea").inputValue(),"");
    assert.equal(sends,2);
    console.log(width,"fallback, services, collaboration, mock timeout, draft and acceptance passed");
    await page.close();
  }
  const plain=await browser.newPage({baseURL,javaScriptEnabled:false});
  await plain.goto("/#contact");
  assert(await plain.locator("footer .primary").isVisible());
  assert.equal(await plain.locator(".topics button:visible").count(),0);
  console.log("no-script contact passed");
} finally {await browser.close()}
