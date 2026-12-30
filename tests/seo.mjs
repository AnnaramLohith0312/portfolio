import assert from "node:assert/strict";
import { mkdir, writeFile, readdir } from "node:fs/promises";
import { chromium } from "playwright";
import { paths, pages, card } from "../src/content/search.ts";
import { profiles, projects } from "../src/content/published.ts";

const baseURL = "http://127.0.0.1:" + (process.env.PORT || "3060");
const origin = process.env.EXPECT_ORIGIN || "";
const output = process.env.SEO_OUTPUT;
if (output) await mkdir(output, {recursive:true});
const routes = ["/", "/work", ...projects.map(p=>"/work/"+p.slug), "/journey", "/journey/ai-hack-x-mrdu", "/contribute"];
assert.deepEqual(paths,routes);
assert.deepEqual((await readdir("public/share")).sort(),paths.map(p=>card(p).path.slice(7)).sort());
for (const field of ["title","description"]) assert.equal(new Set(paths.map(p=>pages[p][field])).size,paths.length);
const browser = await chromium.launch({channel:"chrome"});
try {
  const page = await browser.newPage({baseURL,javaScriptEnabled:false,viewport:{width:1280,height:800}});
  await page.route("**/*",r=>new URL(r.request().url()).origin===baseURL?r.continue():r.abort());
  const examples = {"/":"home","/work/voca":"case","/work":"archive","/work/draft":"404"};
  const meta = key=>page.locator('head meta[name="'+key+'"],head meta[property="'+key+'"]').evaluateAll(tags=>tags.map(t=>t.content).join(", "));
  const variants = ["/work?type=AI","/work?q=voca","/journey?role=organized","/journey?memory=mrdu-mic"];
  for (const path of [...routes,...variants,"/work/draft","/work/workcred","/missing"]) {
    const clean = path.split("?")[0];
    const item = pages[clean];
    const response = await page.goto(path);
    assert.equal(response.status(),item?200:404,path);
    const html = await response.text();
    assert.doesNotMatch(html,/\/Users\/|CONTACT_TO|RESEND_API_KEY|WhatsApp Audio/);
    const header = response.headers()["x-robots-tag"];
    if (!origin) assert.match(header,/noindex/);
    else assert(!header);
    const index = origin && item && path===clean;
    const robots = await meta("robots");
    assert(robots.includes("noindex")===!index && robots.length>0,path+" "+robots);
    const title = await page.title();
    const description = await meta("description");
    assert(description && await page.locator("main h1").count()===1);
    const canonical = await page.locator('head link[rel=canonical]').evaluateAll(tags=>tags.map(t=>t.getAttribute("href")).join());
    assert.equal(canonical,origin && item?origin+clean:"");
    assert.equal(await meta("og:url"),canonical);
    assert.equal(await page.locator('script[type="application/ld+json"]').count(),path==="/"?1:0);
    if (path==="/") {
      const person = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
      assert.deepEqual(person,{"@context":"https://schema.org","@type":"Person",name:"Lohith Annaram",
        homeLocation:{"@type":"City",name:"Hyderabad"},sameAs:profiles.map(p=>p.href),...(origin&&{url:origin+"/"})});
      const icon = await page.locator('link[rel=icon]').getAttribute("href");
      assert(icon.startsWith("/icon.svg"));
      assert.equal((await page.request.get(icon)).status(),200);
    }
    if (item) {
      assert.equal(title,item.title);
      assert.equal(description,item.description);
      const image = card(clean);
      for(const key of ["og","twitter"]) {
        assert.equal(await meta(key+":title"),title);
        assert.equal(await meta(key+":description"),description);
        assert.equal(await meta(key+":image"),origin?origin+image.path:"");
        assert.equal(await meta(key+":image:alt"),origin?image.alt:"");
      }
      assert.equal(await meta("twitter:card"),"summary_large_image");
      const png = await page.request.get(image.path);
      assert.equal(png.headers()["content-type"],"image/png");
      const bytes = await png.body();
      assert.equal(bytes.readUInt32BE(16),1200);
      assert.equal(bytes.readUInt32BE(20),630);
    } else {
      assert.match(title,/Page not found/);
      assert.equal(await meta("og:image"),"");
    }
    if(output && examples[path]) {
      const file = output+"/"+examples[path];
      await page.screenshot({path:file+".png"});
      await writeFile(file+".html.txt",html);
    }
    console.log(response.status(),path,robots,title);
  }
  const rules = await (await page.request.get("/robots.txt")).text();
  const map = await page.request.get("/sitemap.xml");
  assert.equal(map.status(),origin?200:404);
  if (origin) {
    assert(rules.includes("Sitemap: "+origin+"/sitemap.xml") && rules.includes("Allow: /"));
    const xml = await map.text();
    assert.deepEqual([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]),routes.map(p=>origin+p));
  } else assert.match(rules,/Disallow: \/\s*$/);
  assert.match((await page.request.get("/api/contact")).headers()["x-robots-tag"],/noindex/);
  console.log("Passed HTML, Person, cards, sitemap and crawler rules",origin||"preview");
} finally { await browser.close(); }
