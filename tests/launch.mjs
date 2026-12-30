import assert from "node:assert/strict";
import { chromium } from "playwright";
import { profiles } from "../src/content/published.ts";

const baseURL = "http://127.0.0.1:" + (process.env.PORT || 3060);
const browser = await chromium.launch({channel:"chrome"});
try {
  const p = await browser.newPage({baseURL, viewport:{width:390,height:844},serviceWorkers:"block"});
  p.setDefaultTimeout(8500);
  const unexpected = [];
  const errors = [];
  let blockedPortrait = false;
  p.on("pageerror",e=>errors.push(e.name));
  await p.route("**/*", route=>{
    const request = route.request();
    if(new URL(request.url()).origin!==baseURL || request.method()!=="GET"){
      unexpected.push(request.resourceType());
      return route.abort();
    }
    if(decodeURIComponent(request.url()).includes("/media/dhanbad-portrait.webp")){
      blockedPortrait = true;
      return route.abort();
    }
    return route.continue();
  });
  await p.goto("/journey?role=visit&memory=iit-dhanbad#journey");
  await p.locator("dialog[open] .unavailable").filter({hasText:"Lohith standing"}).waitFor();
  assert(blockedPortrait);
  await p.keyboard.press("Escape");
  await p.locator("dialog[open]").waitFor({state:"hidden"});
  assert.equal(new URL(p.url()).search,"?role=visit");
  await p.goto("/#contact",{waitUntil:"networkidle"});
  const links = p.locator('footer nav[aria-label="Profiles"] a');
  assert.deepEqual(await links.evaluateAll(elements=>elements.map(el=>el.href)),profiles.map(item=>item.href));
  assert.equal(await p.locator("footer form").count(),0);
  assert(await p.locator("footer a.primary").isVisible());
  assert.deepEqual(unexpected,[]);
  assert.deepEqual(errors,[]);
  console.log("Portrait fallback, filtered return, three profile URLs and contact fallback passed");
} finally {await browser.close()}
