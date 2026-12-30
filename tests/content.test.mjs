import test from "node:test";
import assert from "node:assert/strict";
import { projects, profiles } from "../src/content/published.ts";
import { allowedSlugs, getProject, validateProjects } from "../src/lib/projects.ts";

const voca = getProject("voca");
test("published projects match the exact route allowlist", () => {
  assert.deepEqual(allowedSlugs, ["cormetrics", "spotifyiq", "scamshield", "voca"]);
  assert.equal(getProject("voca"), voca);
  validateProjects(projects);
});
test("unknown, malformed and prototype keys miss", () => {
  for (const key of ["VOCA", "draft", "../voca", "%2F", "constructor", "__proto__", ""]) {
    assert.equal(getProject(key), undefined);
  }
});
test("reject extra, missing or duplicate records", () => {
  for (const list of [[], [voca, voca], [voca, {...voca, slug:"unlisted"}]]) {
    assert.throws(() => validateProjects(list));
  }
});
test("reject missing copy, oversized cards and unrelated evidence", () => {
  for (const change of [{title:" "}, {demo:"https://example.org/"}, {summary:"word ".repeat(25)}, {tests:"http://github.com/"}, {source:"https://github.com.example.org/"}]) {
    assert.throws(() => validateProjects([...projects.slice(0,-1), {...voca, ...change}]));
  }
});
test("public profiles use the intended domains", () => {
  assert.deepEqual(profiles.map(p => new URL(p.href).origin),
    ["https://www.linkedin.com", "https://github.com", "https://www.instagram.com"]);
});

test("photographic memories have public derivatives and descriptive text", async () => {
  const { memories } = await import("../src/content/memories.ts");
  const { stat } = await import("node:fs/promises");
  assert.equal(memories.length, 3);
  for (const item of memories) {
    assert(item.alt && item.caption && item.role);
    const image = new URL("../public/media/" + item.art + ".webp", import.meta.url);
    assert((await stat(image)).size > 0);
  }
});

test("public projects reject internal fields and query-bearing evidence links",()=>{
  for (const change of [{notes:"internal"},{source:voca.source+"?tracking=1"}]) {
    assert.throws(()=>validateProjects([...projects.slice(0,-1),{...voca,...change}]));
  }
});
