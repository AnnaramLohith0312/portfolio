import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { photos, clips, certificates } from "../src/content/wall.ts";
import { projects } from "../src/content/published.ts";

const wall = [...photos, ...clips, ...certificates];
test("archive and project slugs are distinct and evidence is complete", () => {
  const ids = [...wall.map(i=>i.id), ...projects.map(p=>p.slug), "student-forge", "sponsorship-lead"];
  assert.equal(new Set(ids).size,ids.length);
  for (const slug of ids) assert.match(slug,/^[a-z0-9]+(-[a-z0-9]+)*$/);
  for (const entry of wall) {
    assert(entry.date && entry.role && entry.title && entry.description && entry.alt);
  }
  for (const key of ["title","source"]) assert.equal(new Set(projects.map(p=>p[key])).size,projects.length);
});

test("only selected media, bounded sizes, silent clips and clean WebP headers", async () => {
  const dir = new URL("../public/media/",import.meta.url);
  const art = ["cinematica-expo","contact-green","contact-maroon","contact-thub","contact-talk","mrdu-lectern","mrdu-portrait","mrdu-class",...wall.map(i=>i.art),"ai-hack-group","dhanbad-campus","stepwell","yellow-checks",
    "night-4","night-9","lights","team-print","presentation","study-still","mini-lohith"];
  const videos = ["contact-talk","study", ...clips.map(i=>i.clip)];
  const files = ["dont-lohith-fun.wav","no-lohith-fun.wav","lohith-voice-fun.wav",...art.map(a=>a+".webp"), ...videos.map(v=>v+".mp4")];
  assert.deepEqual(await readdir(new URL("../public/",import.meta.url)),["media","share"]);
  assert.deepEqual((await readdir(dir)).filter(name=>name!==".gitkeep").sort(),files.sort());
  for (const name of files) {
    const data = await readFile(new URL(name,dir));
    assert(data.length > 0 && data.length <= 400*1024, name);
    if(name.endsWith(".wav")){
      assert.equal(data.toString("ascii",8,12),"WAVE");
      continue;
    }
    if(name.endsWith(".webp")){
      assert.equal(data.toString("ascii",8,12),"WEBP");
      for(let pos=12;pos<data.length;){
        assert(!["EXIF","XMP ","ICCP"].includes(data.toString("ascii",pos,pos+4)),name);
        const length = data.readUInt32LE(pos+4);
        pos+=8+length+(length%2);
      }
    } else {
      assert(data.includes("avc1"));
      assert(!/soun|com\.apple|©xyz|©nam|©ART|©day|\/Users\//.test(data.toString("latin1")), name);
    }
  }
});
