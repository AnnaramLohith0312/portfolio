import test from "node:test";
import assert from "node:assert/strict";
import {configuration,createHandler} from "../src/features/contact/server.ts";

const env={CONTACT_ORIGIN:"https://site.example",CONTACT_TO:"owner@example.com",
  CONTACT_FROM:"portfolio@example.com",RESEND_API_KEY:"mock-only"};
const draft={name:"Test Visitor",reply:"visitor@example.com",topic:"website",message:"Could we discuss a landing page?"};
function request(changes={},headers={}) {
  return new Request(env.CONTACT_ORIGIN+"/api/contact",{method:"POST",
    headers:{"content-type":"application/json",origin:env.CONTACT_ORIGIN,...headers},
    body:JSON.stringify({...draft,...changes})});
}
const accepted=()=>Response.json({id:"mock-receipt"});
test("disabled with missing or invalid configuration",async()=>{
  for(const key of Object.keys(env)) assert.equal(configuration({...env,[key]:""}),undefined);
  for(const origin of ["*","http://site.example","https://site.example/path"])
    assert.equal(configuration({...env,CONTACT_ORIGIN:origin}),undefined);
  assert.equal(await createHandler(()=>assert.fail())(request(),{}),503);
});
test("invalid fields, excessive bytes, wrong media and origins never reach delivery",async()=>{
  let calls=0;
  const post=createHandler(()=>{calls++;return accepted()});
  for(const change of [{reply:"a@test"},{reply:"x@example.org\nbcc:test"},{topic:"constructor"},
    {name:"   "},{name:"a".repeat(81)},{message:" "},{message:"a".repeat(2001)},{extra:true},
    {message:"a".repeat(17000)}]) assert.equal(await post(request(change),env),400);
  assert.equal(await post(request({},{origin:"https://elsewhere.example"}),env),403);
  assert.equal(await post(request({},{"content-type":"text/plain"}),env),415);
  assert.equal(await post(request({},{"content-length":"20000"}),env),413);
  assert.equal(calls,0);
});
test("one provider acceptance, concurrent and repeat submissions suppressed",async()=>{
  let release;
  const wait=new Promise(resolve=>{release=resolve});
  const calls=[];
  const post=createHandler(async(url,options)=>{calls.push({url,options});await wait;return accepted()});
  const first=post(request(),env);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(await post(request(),env),409);
  release();
  assert.equal(await first,200);
  assert.equal(await post(request(),env),409);
  assert.equal(calls.length,1);
  const {url,options}=calls[0];
  assert.equal(url,"https://api.resend.com/emails");
  assert.equal(JSON.parse(options.body).reply_to,draft.reply);
  assert.equal(options.redirect,"error");
  assert.match(options.headers["Idempotency-Key"],/^[a-f0-9]{64}$/);
});
test("throttle sender and total attempts, then reopen",async()=>{
  let time=0;
  const post=createHandler(accepted,100,()=>time);
  assert.equal(await post(request(),env),200);
  assert.equal(await post(request({message:"more"}),env),429);
  for(let i=0;i<9;i++) assert.equal(await post(request({reply:i+"@example.com"}),env),200);
  assert.equal(await post(request({reply:"other@example.com"}),env),429);
  time=61000;
  assert.equal(await post(request({message:"more"}),env),200);
});
test("no success without acceptance and retry uses the same key",async()=>{
  const keys=[];
  let now=0;
  const post=createHandler((url,options)=>{
    keys.push(options.headers["Idempotency-Key"]);
    return keys.length===1?Response.json({},{status:503}):accepted();
  },100,()=>now);
  assert.equal(await post(request(),env),502);
  now+=60000;
  assert.equal(await post(request(),env),200);
  assert.equal(keys[0],keys[1]);
  assert.equal(await createHandler(()=>Response.json({}))(request(),env),502);
});
test("timeout aborts provider request",async()=>{
  const post=createHandler((url,{signal})=>new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>resolve(accepted()),200);
    signal.addEventListener("abort",()=>{clearTimeout(timer);reject(signal.reason)});
  }),10);
  assert.equal(await post(request(),env),504);
});

test("contact kill switch overrides a complete configuration", async()=>{
  const off={...env,CONTACT_DISABLED:"1"};
  assert.equal(configuration(off),undefined);
  assert.equal(await createHandler(()=>assert.fail("Unexpected request"))(request(),off),503);
});
