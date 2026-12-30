
import assert from "node:assert/strict";
import {chromium} from "playwright";
const browser=await chromium.launch({channel:"chrome"});
try {
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  p.setDefaultTimeout(8000);
  await p.goto("http://127.0.0.1:"+(process.env.PORT||3060)+"/journey?role=certificates#journey");
  await p.waitForLoadState("networkidle");
  for (const id of ["venturex","corizo-ai","corizo-ml"]) {
  await p.locator("#open-"+id).tap();
  await p.locator("dialog img").evaluate(img=>img.decode());
  await p.getByRole("button",{name:"Enlarge certificate"}).tap();
  assert(await p.locator(".certificate").evaluate(e=>e.scrollWidth>e.clientWidth && e.scrollHeight>e.clientHeight));
  await p.getByRole("button",{name:"Fit certificate"}).click();
  assert(await p.locator(".certificate").evaluate(e=>e.scrollWidth===e.clientWidth));
  await p.keyboard.press("Escape");
  await p.locator("dialog").waitFor({state:"hidden"});
  await p.waitForFunction(id=>document.activeElement.id==="open-"+id,id);
  }
  console.log("Three certificates zoom, fit, Escape and focus passed");
}finally{await browser.close()}
