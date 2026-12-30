import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

function buildOrigin(origin="", indexing="", environment="production", mode="production") {
  return execFileSync(process.execPath, ["--input-type=module","-e",
    'import config from "./next.config.ts"; process.stdout.write(config.env.SITE_RELEASE_ORIGIN)'],{
    env:{NODE_ENV:mode,PORTFOLIO_ORIGIN:origin,PORTFOLIO_INDEXING:indexing,VERCEL_ENV:environment},
    encoding:"utf8",stdio:"pipe",
  });
}

test("indexing needs an explicit production build and a bare HTTPS origin",()=>{
  const fixture="https://portfolio.example";
  assert.equal(buildOrigin(fixture),"");
  assert.equal(buildOrigin("","production"),"");
  assert.equal(buildOrigin(fixture,"production","preview"),"");
  assert.equal(buildOrigin(fixture,"production","production","development"),"");
  assert.equal(buildOrigin(fixture+"/","production"),fixture);
  for(const invalid of ["http://portfolio.example","https://localhost",fixture+"/work",fixture+"?draft","https://user@portfolio.example"]) {
    assert.throws(()=>buildOrigin(invalid,"production"),/bare public HTTPS domain/);
  }
});
