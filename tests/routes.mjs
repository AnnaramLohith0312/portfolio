import assert from "node:assert/strict";
import { projects } from "../src/content/published.ts";

const origin = "http://127.0.0.1:" + (process.env.PORT || "3060");
const pages = new Map();
for (const [path, code, patterns] of [
  ["/", 200, ['href="/work/voca"', 'id="work"', "Sponsorship Lead", "Team Azure", 'id="journey"']],
  ["/work", 200, ["Find a project", "4 projects"]],
  ["/work?type=AI", 200, ["3 projects", "VOCA","CorMetrics","SpotifyIQ"]],
  ["/work?q=zzzero", 200, ["No matching projects"]],
  ...projects.map(p => ["/work/" + p.slug, 200, ['href="/#work"',p.source,p.tests,p.title + " · Lohith Annaram"]]),
  ["/journey",200,["Student Forge","Sustainovation",'id="archive"',"VentureX finalist","cosine similarity"]],
  ["/journey/ai-hack-x-mrdu",200,["Sponsorship Lead","October 2026"]],
  ["/contribute",200,["Read VOCA tests","LinkedIn"]],
  ["/work/workcred",404,[]], ["/work/ghartak",404,[]],
  ["/work/unknown",404,["Browse work"]],
  ["/.portfolio/STATUS.md",404,[]],
  ["/portfolio-kit/prompts/00.md",404,[]],
]) {
  const response = await fetch(origin + path);
  const markup = (await response.text()).replaceAll("<!-- -->", "").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  assert.equal(response.status, code, path);
  for (const pattern of patterns) assert(markup.includes(pattern), path + " missing " + pattern);
  if (code === 200) pages.set(path, markup);
  console.log(code, path);
}
let count = 0;
for (const [path, markup] of pages) {
  for (const [, href] of markup.matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
    const target = new URL(href, origin + path);
    if (target.protocol === "mailto:") assert.equal(href,"mailto:annaramlohith4@gmail.com");
    else if (target.origin === origin) {
      if (target.pathname === "/media/mrdu-class.webp") {
        const image = await fetch(target,{method:"HEAD"});
        assert.equal(image.status,200);
        assert.equal(image.headers.get("content-type"),"image/webp");
        count++;
        continue;
      }
      const destination = pages.get(target.pathname);
      assert(destination, href);
      if (target.hash) assert(destination.includes('id="' + target.hash.slice(1) + '"'), href);
    } else {
      assert(["https://cardiopredictionalgorithm.vercel.app","https://spotify-algorthm.vercel.app","https://github.com","https://www.linkedin.com","https://www.instagram.com"].includes(target.origin));
    }
    count++;
  }
}
console.log(count, "links checked");
