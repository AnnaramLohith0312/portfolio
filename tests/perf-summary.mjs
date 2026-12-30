import {readFileSync} from "node:fs";
import assert from "node:assert/strict";

const [before,after]=process.argv.slice(2).map(f=>JSON.parse(readFileSync(f,"utf8")));
const median=a=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)];
const results=[];
for(const device of ["desktop","phone"]){
  for(const mode of ["first","skip","repeat","disabled","case","case-disabled"]){
    const stats=[before,after].map(data=>{
      const runs=data.runs.filter(r=>r.device===device && r.mode===mode);
      assert(runs.length>=3 && runs.every(r=>r.lcp>0 && r.events.length>0),"Missing timing samples for "+device+" "+mode);
      const med=fn=>median(runs.map(fn));
      return [med(r=>r.count),med(r=>Math.round(r.bytes/1024)),med(r=>Math.round(r.images/1024)),
        med(r=>Math.round(r.media/1024)),med(r=>r.fcp),med(r=>r.lcp),med(r=>r.cls),
        med(r=>r.long.length),med(r=>Math.max(0,...r.events))];
    });
    const updated=stats[1];
    // These are local regression budgets for this fixture, not field scores.
    assert(updated[5] <= 2500,device+" "+mode+" median LCP above 2.5s");
    const budget = mode.startsWith("case") ? 260 : mode==="repeat" ? 64 :
      mode==="disabled" ? 310 : device==="phone" ? 400 : 1550;
    assert(updated[1] <= budget,device+" "+mode+" above "+budget+" KiB");
    results.push("| "+device+" "+mode+" | "+stats[0].map((v,i)=>v===stats[1][i]?v:v+" → "+stats[1][i]).join(" | ")+" |");
  }
}
console.log("| Profile | Requests | KiB | Images | Video | FCP | LCP | CLS | Long tasks | Interaction |");
console.log("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
console.log(results.join("\n"));
for(const data of [before,after]){
 console.log(data.build,data.home.js,data.home.css,data.home.html,data.case.js,data.case.css,data.case.html);
}
for(const route of ["home","case"])assert(after[route].js<=before[route].js+1024,"initial JS budget");
for(const r of after.runs){
 assert(r.cls<=.1 && r.idle===0 && r.webgl===0);
 if(r.mode.includes("disabled")||r.mode==="repeat")assert(!r.initial.some(x=>x.path.endsWith(".mp4")));
 assert(!r.initial.some(x=>x.type==="Font"));
}
