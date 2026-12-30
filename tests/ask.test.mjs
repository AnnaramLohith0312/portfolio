import assert from "node:assert/strict";
import test from "node:test";
import { questions } from "../src/features/ask/questions.ts";
import { search } from "../src/features/ask/search.ts";
import { projects } from "../src/content/published.ts";
import { certificates, photos, wallURL } from "../src/content/wall.ts";

test("every prepared answer resolves to a published record",()=>{
  assert.equal(questions.length,9);
  const records = [...photos,...certificates];
  const facts = {
    "team-azure": ["Team Azure", "rainwater recycling"],
    "ai-hack-x-mrdu": ["Sponsorship Lead"],
    "venturex": ["Code Titans","VentureX"],
    "corizo-ai": ["CorMetrics","SpotifyIQ"],
    "corizo-ml": ["machine learning"],
  };
  for(const item of questions){
    assert(search(questions,item.question).includes(item));
    const project = projects.find(p=>item.href==="/work/"+p.slug);
    if(project) assert.equal(item.answer,project.summary);
    else {
      const record = records.find(r=>item.href===r.story || item.href===wallURL(r.category,r.id));
      assert(record);
      for(const fact of facts[record.id]){
        assert((record.description+" "+record.role).toLowerCase().includes(fact.toLowerCase()));
        assert(item.answer.toLowerCase().includes(fact.toLowerCase()));
      }
    }
  }
});
test("local search handles short terms and unsupported requests",()=>{
  assert.equal(search(questions,"  ").length,9);
  assert(search(questions,"SPOTIFY").some(q=>q.href==="/work/spotifyiq"));
  assert(search(questions,"first hackathon")[0].href.includes("team-azure"));
  for(const query of ["Is he available on Monday?","What has Lohith built for workers?",
    "VOCA salary","Can he guarantee a job?", "WORKCRED", "??"]){
    assert.deepEqual(search(questions,query),[]);
  }
});
