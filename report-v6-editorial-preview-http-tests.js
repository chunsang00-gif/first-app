'use strict';
// Actual local HTTP boundary, no provider/merchant/network/production access.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const envKeys=[...new Set([...Object.keys(process.env).filter(k=>k==='RENDER'||k.startsWith('RENDER_')||k.startsWith('REPORT_')||k.startsWith('TOSS_')||k.startsWith('PREMIUM_')||k.startsWith('OPENAI_')),'NODE_ENV','RENDER','V6_EDITORIAL_PREVIEW_ENABLED','OPENAI_API_KEY','REPORT_MODEL','REPORT_MODEL_URL','REPORT_STORAGE_DIR','TOSS_CLIENT_KEY','TOSS_SECRET_KEY','TOSS_LOOKUP_SECRET_KEY','REPORT_QA_TOKEN','RENDER_SERVICE_ID','RENDER_GIT_COMMIT'])];
const oldEnv=Object.fromEntries(envKeys.map(k=>[k,process.env[k]]));
for(const k of envKeys)delete process.env[k];
process.env.NODE_ENV='test';
const storage=fs.mkdtempSync(path.join(os.tmpdir(),'v6-editorial-http-'));process.env.REPORT_STORAGE_DIR=storage;
let externalCalls=0;
const oldFetch=global.fetch;
global.fetch=async()=>{externalCalls++;throw Error('No external request allowed');};
const {handler}=require('./server'),facts=require('./report-facts-node'),tasks=require('./report-v6-domain-writer-task');
const storageBefore=fs.readdirSync(storage,{recursive:true}).sort();
const fixtures=require('./report-v6-domain-writer-drafts-revised.json');
const p=(birthDate,birthTime,gender,mbti,readerDecision)=>({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate,birthTime,gender,mbti,...(readerDecision?{readerDecision}:{})});
const a=p('1996-05-25','08:20','male','ISFP'),b=p('1986-08-15','14:20','male','ISFP','스트레스가 쌓여 잠시 휴식을 취할지 계속할지 고민입니다.');
function payload(input){
 const canonical=facts.build(input,2027),bundle=tasks.build(canonical);
 return {analysisInput:input,authors:Object.entries(fixtures[input.birthDate+' '+input.birthTime]).map(([id,authored])=>{
  const [chapter,topic]=id.split('.'),task=bundle.tasks.find(x=>x.chapter===chapter&&x.topic===topic);assert(task,id);
  return {chapter,topic,taskBinding:task.taskBinding,authored};
 })};
}
const server=http.createServer(handler);
let port;
function request(data,options={}){
 const raw=typeof data==='string'?data:JSON.stringify(data);
 return new Promise((resolve,reject)=>{
  const req=http.request({host:options.connectHost||'127.0.0.1',localAddress:options.localAddress,port,path:options.path||'/api/internal/v6-editorial-preview',method:options.method||'POST',headers:{'Content-Type':'application/json',...(options.chunked?{}:{'Content-Length':Buffer.byteLength(raw)}),...options.headers}},res=>{
   let text='';res.setEncoding('utf8');res.on('data',c=>text+=c);res.on('end',()=>{let parsed;try{parsed=JSON.parse(text)}catch{}resolve({status:res.statusCode,headers:res.headers,data:parsed,text});});
  });req.on('error',reject);if(options.chunked){req.write(raw.slice(0,40000));req.write(raw.slice(40000));req.end();}else req.end(raw);
 });
}
(async()=>{
 try{
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'0.0.0.0',ok));port=server.address().port;
  const pa=payload(a),pb=payload(b);
  assert.equal((await request(pa)).status,404,'default route absent');
  process.env.V6_EDITORIAL_PREVIEW_ENABLED='1';
  for(const key of ['production','staging']){process.env.NODE_ENV=key;assert.equal((await request(pa)).status,404,key);}
  process.env.NODE_ENV='test';process.env.RENDER='true';assert.equal((await request(pa)).status,404);delete process.env.RENDER;
  process.env.RENDER_SERVICE_ID='fake';assert.equal((await request(pa)).status,404);delete process.env.RENDER_SERVICE_ID;
  process.env.V6_EDITORIAL_PREVIEW_ENABLED='true';assert.equal((await request(pa)).status,404);process.env.V6_EDITORIAL_PREVIEW_ENABLED='1';
  // An actual TCP peer on another 127/8 address must not become authorized
  // simply by forging a loopback Host. Test even in restricted CI sandboxes.
  assert.equal((await request(pa,{localAddress:'127.0.0.2',headers:{host:'127.0.0.1:'+port}})).status,404);
  let nonloop;try{nonloop=Object.values(require('node:os').networkInterfaces()).flat().find(i=>!i.internal&&i.family==='IPv4')}catch{};
  if(nonloop){assert.equal((await request(pa,{connectHost:nonloop.address,headers:{host:'127.0.0.1:'+port,'x-forwarded-for':'127.0.0.1'}})).status,404);
   assert.equal((await request(pa,{connectHost:nonloop.address,headers:{host:'127.0.0.1:'+port}})).status,404);}
  else console.log('SKIP actual non-loopback socket control: no non-loopback IPv4 interface');
  for(const headers of [{host:'evil.example'},{forwarded:'for=127.0.0.1'},{'x-forwarded-for':'127.0.0.1'},{'x-real-ip':'127.0.0.1'},{origin:'https://evil.example'},{'sec-fetch-site':'cross-site'}])assert.equal((await request(pa,{headers})).status,404);
  assert.equal((await request(pa,{method:'GET'})).status,405);
  assert.equal((await request(pa,{headers:{'content-type':'text/plain'}})).status,415);
  assert.equal((await request('{')).status,400);
  assert.equal((await request('한'.repeat(100000))).status,413);assert.equal((await request('한'.repeat(100000),{chunked:true})).status,413);
  assert.equal((await request({analysisInput:a,authors:[],facts:{}})).status,400);
  assert.equal((await request({analysisInput:{...a,birthDate:'1996-02-31'},authors:[]})).status,422);
  assert.equal((await request({analysisInput:{...a,chart:{day:'甲子'}},authors:[]})).status,400);
  assert.equal((await request({...pa,analysisInput:{...a,unknownBirthTime:true}})).status,422);
  assert.equal((await request({...pa,analysisInput:{...a,birthCountry:'OTHER'}})).status,422);
  const results=[];
  const initial=require('./report-v6-editorial-out-of-profile-drafts.json').profiles;
  const revised=require('./report-v6-editorial-out-of-profile-drafts-revised.json').profiles;
  assert.equal(initial.length,3);assert.equal(revised.length,3);
  assert.deepEqual(revised.map(p=>[p.input,p.authors.map(x=>x.taskBinding)]),initial.map(p=>[p.input,p.authors.map(x=>x.taskBinding)]));
  const stored=[...initial,...revised].map(p=>({analysisInput:p.input,authors:p.authors}));
  // Preserve already authored task bindings exactly; server must recompute
  // its own canonical facts from each input and verify them.
  for(const p of [pa,pb,...stored]){
   const res=await request(p);assert.equal(res.status,200,res.text.slice(0,180));
   assert.equal(res.data.status,'editorial-preview');
   assert.equal(typeof res.data.html,'string');assert.equal(res.data.saleApproved,false);assert.equal(res.data.verifiedDelivery,false);
   assert.equal(res.data.completedNormalReport,false);assert.equal(res.data.additionalPaidTopicCount,0);
   assert.equal(res.data.counts.catalogChapters,12);assert.equal(res.data.counts.catalogTopics,35);assert.equal(res.data.counts.approvedTopics,0);
   assert.equal(res.data.counts.authoredTopics,p.authors.length);assert.equal(res.data.counts.pendingTopics,p.authors.length);assert.match(res.data.html,/검수|검토/);
   assert(!res.data.html.includes('<script'));
   assert.equal(res.headers['cache-control'],'no-store');
   results.push(res);
  }
  assert.notEqual(results[0].data.html,results[1].data.html);
  for(let i=0;i<3;i++)assert.notEqual(results[i+2].data.html,results[i+5].data.html);
  assert.equal((await request({...stored[0],authors:stored[1].authors})).status,422);
  assert.equal((await request({...stored[1],analysisInput:{...stored[1].analysisInput,readerDecision:'다른 이야기'}})).status,422);
  assert.match(results[1].data.html,/스트레스|부담/);
  assert.equal(pb.authors.filter(x=>x.chapter==='stress').length,2);
  assert.deepEqual(results[1].data.counts.authoredTopics,pb.authors.length);
  const bad=structuredClone(pa);bad.authors[0].taskBinding='forged';
  for(const flags of [{saleApproved:true},{completedNormalReport:true},{editorialStatus:'approved'}]){
   assert.equal((await request({...pa,...flags})).status,400);
   const forged=structuredClone(pa);Object.assign(forged.authors[0],flags);
   assert.equal((await request(forged)).status,422);
  }
  const swapped=structuredClone(pa);swapped.authors[0].topic='spending';
  assert.equal((await request(swapped)).status,422);
  const escaped=structuredClone(pa);escaped.authors[0].authored.title='<script>alert("x")</script>';
  const escapeResult=await request(escaped);assert.equal(escapeResult.status,200);
  assert(!escapeResult.data.html.includes('<script>'));assert(escapeResult.data.html.includes('&lt;script&gt;'));
  for(const x of results.map(x=>x.data))assert.deepEqual(Object.keys(x).sort(),['status','kind','counts','editorialStatus','saleApproved','verifiedDelivery','completedNormalReport','additionalPaidTopicCount','html'].sort());
  assert.equal((await request(bad)).status,422);
  assert.equal((await request({...pa,authors:pb.authors})).status,422);
  assert.equal((await request({...pa,authors:[...pa.authors,pa.authors[0]]})).status,422);
  const health=await request('',{method:'GET',path:'/api/health'});assert.equal(health.status,200);
  assert.equal(health.data.premiumSalesReady,false);
  const calc=await request(a,{path:'/api/calculate'});assert.equal(calc.status,200);
  assert.deepEqual(calc.data,JSON.parse(JSON.stringify(facts.build(a,2027))));
  const legacyReport=await request({analysisInput:facts.build(a,2027)},{path:'/api/report'});
  assert.equal(legacyReport.status,403);
  assert.equal((await request('',{method:'GET',path:'/api/internal/report-qa'})).status,404);
  assert.equal(externalCalls,0);assert.deepEqual(fs.readdirSync(storage,{recursive:true}).sort(),storageBefore);
  console.log('PASS real local V6 editorial HTTP route + default/production/Render/host/proxy/origin/method/size/schema/cross-profile controls; 5 distinct actual profiles, 8 draft renders (including preserved initial/revised bindings), no external/provider calls');
 }finally{server.close();fs.rmSync(storage,{recursive:true,force:true});global.fetch=oldFetch;for(const k of envKeys){if(oldEnv[k]===undefined)delete process.env[k];else process.env[k]=oldEnv[k];}}
})().catch(e=>{console.error(e);process.exitCode=1});
