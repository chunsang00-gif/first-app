'use strict';
// Strictly synthetic, local-only actual HTTP integration. No provider access.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const envKeys=[...new Set([...Object.keys(process.env).filter(k=>/^(?:RENDER(?:_|$)|REPORT_|TOSS_|PREMIUM_|OPENAI_)/.test(k)),'NODE_ENV','V6_EDITORIAL_PREVIEW_ENABLED','REPORT_STORAGE_DIR','RENDER'])];
const oldEnv=Object.fromEntries(envKeys.map(k=>[k,process.env[k]]));for(const k of envKeys)delete process.env[k];
process.env.NODE_ENV='test';process.env.V6_EDITORIAL_PREVIEW_ENABLED='1';
const storage=fs.mkdtempSync(path.join(os.tmpdir(),'v6-coherent-http-'));process.env.REPORT_STORAGE_DIR=storage;
let providerCalls=0;const oldFetch=global.fetch;global.fetch=async()=>{providerCalls++;throw Error('No provider')};
const {handler}=require('./server'),facts=require('./report-facts-node');
const input={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime:'08:20',gender:'male',mbti:'ISFP'};
const body={analysisInput:input,reviewedFixture:'v6-1996-7x16-synthetic'};
const base={analysisInput:input,authors:[]};
const server=http.createServer(handler);let port;
function request(data,{target='/api/internal/v6-editorial-preview',headers={},localAddress}={}){
 const raw=JSON.stringify(data);
 return new Promise((resolve,reject)=>{
  const req=http.request({host:'127.0.0.1',port,path:target,method:'POST',localAddress,headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(raw),...headers}},res=>{
   let text='';res.setEncoding('utf8');res.on('data',c=>text+=c);res.on('end',()=>{let b;try{b=JSON.parse(text)}catch{}resolve({status:res.statusCode,body:b,text,headers:res.headers});});
  });req.on('error',reject);req.end(raw);
 });
}
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
(async()=>{
 try{
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));port=server.address().port;
  const before=fs.readdirSync(storage,{recursive:true}).sort();
  const legacy=await request(base);assert.equal(legacy.status,200);
  assert.equal(hash(legacy.text),'4ede4d0100894a3bbcd1d4c92be48eec371fca6e9104b2d7edc9f6bfbcfeebcd');
  const response=await request(body);assert.equal(response.status,200);assert.equal(response.headers['cache-control'],'no-store');
  const b=response.body,coherent=require('./report-v6-coherent-fixture'),packet=facts.build(input,2027),pure=coherent.prepare(packet);
  assert.ok(pure);assert.equal(b.html,pure.html);assert.equal(hash(pure.originalHtml),'4dc78da9ec6ed5e63529b4f231c7686c236144690ac67ff57f227fc791a8ce9d');
  assert.equal(coherent.prepare({...packet,person:{...packet.person,mbti:'ISTJ'}}),null);
  const combined=require('./report-v6-combined-reader'),oldRender=combined.render,oldCompose=combined.compose;
  try{
   combined.render=(...args)=>oldRender(...args)+'<p>변조</p>';assert.equal(coherent.prepare(packet),null);
   combined.render=oldRender;
   for(const change of [{saleApproved:true},{verifiedDelivery:true},{independentPaidValueApproved:true},{actualTopics:17},{additionalPaidTopicCount:1}]){
    combined.compose=(...args)=>({...oldCompose(...args),...change});assert.equal(coherent.prepare(packet),null);
   }
  }finally{combined.render=oldRender;combined.compose=oldCompose;}

  assert.equal(b.kind,'v6-coherent-fixture');assert.equal(b.status,'editorial-preview');
  for(const k of ['saleApproved','verifiedDelivery','completedNormalReport'])assert.equal(b[k],false);
  assert.equal(b.additionalPaidTopicCount,0);
  assert.deepEqual(b.counts,{catalogChapters:12,catalogTopics:35,authoredChapters:7,authoredTopics:16,pendingTopics:16,notAuthoredTopics:19,approvedTopics:0,completedNormalTopics:0});
  assert.equal(hash(b.html),'1fce8e9269165e29064914f0121d158208040dd0f3bdce280885423f176dbae7');
  assert.equal(hash(b.html.replace(/<aside id="synthetic-fixture-notice">[\s\S]*?<\/aside>/,'')),'be6b1987731c365fed19e09f2c957f803ace4c3f583cdb28ed81c9e806de1b01');
  const revision=require('./report-v6-coherent-editorial-revision'),oldRevise=revision.revise;
  try{revision.revise=(html)=>oldRevise(html)+'<p>변조</p>';assert.equal(coherent.prepare(packet),null);}finally{revision.revise=oldRevise;}
  assert.match(b.html,/가상 사례 · 실험용 원고/);assert.equal((b.html.match(/<article>/g)||[]).length,16);
  assert.equal((b.html.match(/href="#reader-/g)||[]).length,7);
  assert.match(b.html,/19개 미작성 항목/);
  assert.doesNotMatch(b.html,/natal\.|person\.mbti|reader_context\.|fortune\.activeDecade|<script|\p{Script=Han}/iu);
  for(const bad of [{...body,authors:[]},{...body,buyerContext:{}},{...body,extra:1},{...body,reviewedFixture:'unknown'},{...body,reviewedFixture:null},{...body,analysisInput:{...input,chart:{}}},{...body,analysisInput:{...input,name:'someone'}},{...body,analysisInput:{...input,decisionContext:{}}}]){
   assert.equal((await request(bad)).status,400,JSON.stringify(bad));
  }
  for(const change of [{birthDate:'1996-05-26'},{birthTime:'18:20'},{mbti:'ISTJ'},{readerDecision:'새 질문'},{gender:'female'},{birthplace:'부산'},{birthplace:' 서울 '},{birthTime:'8:20'},{mbti:'isfp'},{calendar:'lunar'},{birthCountry:'US'},{unknownBirthTime:true}]){
   const altered={...body,analysisInput:{...input,...change}},r=await request(altered);assert([400,422].includes(r.status),JSON.stringify([altered,r.status]));
  }
  for(const headers of [{origin:'https://example.org'},{'x-forwarded-for':'127.0.0.1'},{host:'example.org'},{'sec-fetch-site':'cross-site'}])assert.equal((await request(body,{headers})).status,404);
  assert.equal((await request(body,{localAddress:'127.0.0.2'})).status,404);
  process.env.NODE_ENV='production';assert.equal((await request(body)).status,404);process.env.NODE_ENV='test';
  process.env.RENDER='true';assert.equal((await request(body)).status,404);delete process.env.RENDER;
  delete process.env.V6_EDITORIAL_PREVIEW_ENABLED;assert.equal((await request(body)).status,404);process.env.V6_EDITORIAL_PREVIEW_ENABLED='1';
  assert.equal((await request(base)).text,legacy.text);
  const calc=await request(input,{target:'/api/calculate'});assert.equal(calc.status,200);assert.deepEqual(calc.body,JSON.parse(JSON.stringify(packet)));
  assert.equal((await request({analysisInput:packet},{target:'/api/report'})).status,403);
  assert.equal(providerCalls,0);assert.deepEqual(fs.readdirSync(storage,{recursive:true}).sort(),before);
  if(process.argv[2])fs.writeFileSync(process.argv[2],b.html);
  console.log('PASS actual coherent fixture 7/16 HTTP, strict alternative/gates, legacy bytes, normal calculate/paid unchanged, provider/storage0');
 }finally{server.close();fs.rmSync(storage,{recursive:true,force:true});global.fetch=oldFetch;for(const k of envKeys){if(oldEnv[k]===undefined)delete process.env[k];else process.env[k]=oldEnv[k];}}
})().catch(e=>{console.error(e);process.exitCode=1});
