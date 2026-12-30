import { strict as assert } from "node:assert";
import { readFile, readdir, realpath } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { paths } from "../src/content/search.ts";

const dependencies=await realpath("node_modules");
const baseURL="http://127.0.0.1:"+(process.env.PORT||3060);
const askOff=process.env.ASK_LOHITH_DISABLED==="1";
const privateMarkers=/\/Users\/|\.portfolio\/|portfolio-kit\/|WhatsApp (?:Image|Audio|Video)|synthetic-qa-marker-19|(?:destination|sender)@example\.invalid|-----BEGIN [A-Z ]*PRIVATE KEY|\b(?:ghp_|re_|sk_live_)[a-zA-Z0-9_]{24,}/i;
const serverMarkers=/CONTACT_(?:FROM|TO|ORIGIN|DISABLED)|RESEND_API_KEY|api\.resend\.com|WORKCRED|GharTak|GigSahayak/i;
const check=(text,where,client)=>{
  assert(!privateMarkers.test(text),"Private marker in "+where);
  if(client)assert(!serverMarkers.test(text),"Unexpected client marker in "+where);
};
for(const root of ["src","public",".next/static",".next/server"]){
  let count=0;
  for(const item of await readdir(root,{recursive:true,withFileTypes:true})){
    assert(!item.isSymbolicLink(),"Review symlink in "+root);
    if(!item.isFile())continue;
    if(root===".next/static")assert(!item.name.endsWith(".map"));
    if(root===".next/server" && !/\.(?:js|html|rsc)$/.test(item.name))continue;
    const file=join(item.parentPath,item.name);
    const text=await readFile(file,"latin1");
    // Next records the absolute build root in private server module maps.
    // Never allow it in HTML, RSC, public files, or browser chunks.
    const serverJS=root===".next/server" && item.name.endsWith(".js");
    check(serverJS?text.replaceAll(dependencies+"/","").replaceAll(process.cwd()+"/",""):text,file,root==="public"||root===".next/static");
    count++;
  }
  console.log(root,count,"files checked");
}
const browser=await chromium.launch({channel:"chrome"});
try {
  const p=await browser.newPage({baseURL,reducedMotion:"reduce"});
  const outside=[],errors=[],nonces=new Set();
  p.on("pageerror",e=>errors.push(e.name));
  await p.route("**/*",r=>{
    if(new URL(r.request().url()).origin===baseURL)return r.continue();
    outside.push(r.request().resourceType());
    return r.abort();
  });
  await p.addInitScript(()=>{
    window.policyIssues=[];
    document.addEventListener("securitypolicyviolation",e=>window.policyIssues.push(e.effectiveDirective));
  });
  for(const path of [...paths,"/work/unknown","/missing","/"]){
    const r=await p.goto(path,{waitUntil:"networkidle"});
    const h=r.headers(), policy=h["content-security-policy"];
    assert.equal(r.status(),paths.includes(path)?200:404);
    assert.equal(h["x-content-type-options"],"nosniff");
    assert.equal(h["referrer-policy"],"same-origin");
    assert.equal(h["x-frame-options"],"DENY");
    assert(!h["x-powered-by"]&&!h["set-cookie"]);
    assert(h["cache-control"].includes("no-store"));
    assert(policy.includes("frame-ancestors 'none'")&&policy.includes("form-action 'self'"));
    const scripts=policy.split(";").find(d=>d.trim().startsWith("script-src "));
    const nonce=scripts.match(/'nonce-([^']+)'/)?.[1];
    assert(nonce && !nonces.has(nonce) && !scripts.includes("unsafe-"));
    nonces.add(nonce);
    check(await r.text(),path,true);
    assert.equal(await p.locator("#ask").count(),path==="/"&&!askOff?1:0);
    assert.equal(await p.locator('#rope-menu [href="/#ask"]').count(),askOff?0:1);
    assert.equal(await p.locator("footer form").count(),0);
    assert(await p.locator('footer a.primary[href^="https://www.linkedin.com/"]').isVisible());
    assert(await p.locator('footer a[href^="mailto:"]').isVisible());
    assert.equal(await p.locator('a[target="_blank"]:not([rel~="noopener"])').count(),0);
    assert.deepEqual(await p.evaluate(()=>window.policyIssues),[],path);
  }
  const api=await p.request.get("/api/contact");
  assert.deepEqual(await api.json(),{enabled:false});
  assert(api.headers()["cache-control"].includes("no-store"));
  assert.deepEqual(outside,[]);
  assert.deepEqual(errors,[]);
  console.log(nonces.size,"HTML responses, unique nonces, local requests only, no policy errors. Contact disabled. Ask",askOff?"off":"on");
}finally{await browser.close()}
