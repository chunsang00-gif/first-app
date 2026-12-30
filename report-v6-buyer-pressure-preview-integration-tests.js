'use strict';
// Real local developer-only HTTP route; direct buyer facts are not a paid topic.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const envKeys=[...new Set([...Object.keys(process.env).filter(k=>/^(?:RENDER(?:_|$)|REPORT_|TOSS_|PREMIUM_|OPENAI_)/.test(k)),'NODE_ENV','V6_EDITORIAL_PREVIEW_ENABLED','REPORT_STORAGE_DIR','RENDER'])];
const oldEnv=Object.fromEntries(envKeys.map(k=>[k,process.env[k]]));
for(const k of envKeys)delete process.env[k];
process.env.NODE_ENV='test';
const storage=fs.mkdtempSync(path.join(os.tmpdir(),'v6-pressure-context-'));process.env.REPORT_STORAGE_DIR=storage;
const oldFetch=global.fetch;let calls=0;global.fetch=async()=>{calls++;throw Error('No provider allowed')};
const {handler}=require('./server'),facts=require('./report-facts-node'),preview=require('./report-v6-editorial-preview');
const {QUESTION}=require('./report-paid-pressure-choice-conditions');
const input={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1982-01-15',birthTime:'14:20',gender:'male',mbti:'ISFP',readerDecision:QUESTION};
const base={analysisInput:input,authors:[]};
const A={committedWorkRemainingMinutes:240,requestedWorkMinutes:180,availableBeforeOriginalDeadlineMinutes:300,additionalAvailableIfRevisedMinutes:180,revisedDeadlineApproval:'confirmed',requestResponsibility:'unknown',refusalAgreement:'unknown',handover:'unknown'};
const B={...A,additionalAvailableIfRevisedMinutes:60,revisedDeadlineApproval:'declined',requestResponsibility:'outside',refusalAgreement:'confirmed',handover:'confirmed'};
const C={...A,committedWorkRemainingMinutes:null,additionalAvailableIfRevisedMinutes:null,revisedDeadlineApproval:'unknown'};
const D={...B,committedWorkRemainingMinutes:360};
const server=http.createServer(handler);let port;
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function request(data,{target='/api/internal/v6-editorial-preview',headers={},localAddress}={}){
 const raw=JSON.stringify(data);
 return new Promise((resolve,reject)=>{
  const req=http.request({host:'127.0.0.1',port,path:target,method:'POST',localAddress,headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(raw),...headers}},res=>{
   let text='';res.setEncoding('utf8');res.on('data',c=>text+=c);res.on('end',()=>{let body;try{body=JSON.parse(text)}catch{}resolve({status:res.statusCode,body,text});});
  });req.on('error',reject);req.end(raw);
 });
}
(async()=>{
 try{
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));port=server.address().port;
  const storageBefore=fs.readdirSync(storage,{recursive:true}).sort();
  assert.equal((await request({...base,buyerContext:A})).status,404);
  process.env.V6_EDITORIAL_PREVIEW_ENABLED='1';
  const packet=facts.build(input,2027);assert.equal(packet.status,'ready');
  const legacy=await request(base);assert.equal(legacy.status,200);assert.equal(legacy.body.html,preview.render(packet,[]));
  assert.equal(hash(legacy.text),'fa09dab4ac0c33d99cfd0a5cc8356691ef7cef9332c0b9478be7179866e5f6a5');
  assert.equal(hash(JSON.stringify(preview.compose(packet,[]))),'f1e89cf9dfc5cc9013c79af9da5a9da0811c03dbd2ea26fdad98d9372ce3b201');
  const a=await request({...base,buyerContext:A});assert.equal(a.status,200,a.text.slice(0,300));
  const b=await request({...base,buyerContext:B});
  const c=await request({...base,buyerContext:C});
  const d=await request({...base,buyerContext:D});
  function block(html){const match=html.match(/<section id="buyer-pressure-comparison">([\s\S]*?)<\/section>/);assert(match);return match[1]}
  for(const [context,r] of [[A,a],[B,b],[C,c],[D,d]]){
   assert.equal(r.status,200);
   assert.deepEqual(r.body.counts,legacy.body.counts);assert.deepEqual(Object.keys(r.body),Object.keys(legacy.body));
   assert.equal(r.body.saleApproved,false);assert.equal(r.body.additionalPaidTopicCount,0);assert.equal(r.body.verifiedDelivery,false);
   assert.equal(r.body.html,preview.render(packet,[],context));
   assert(r.body.html.indexOf('id="buyer-pressure-comparison"')<r.body.html.indexOf('id="catalog-status"'));
   assert.equal(r.body.html.replace(/<section id="buyer-pressure-comparison">[\s\S]*?<\/section>/,''),legacy.body.html);
   const comparison=block(r.body.html);
   assert.match(comparison,/사주와 별개/);
   for(const key of Object.keys(context))assert(!r.text.includes(key));
  }
  assert.notEqual(block(a.body.html),block(b.body.html));assert.notEqual(block(c.body.html),block(d.body.html));
  // Coexists with a canonical-profile-bound QA article; the article is
  // a deliberately labelled synthetic test, not an editorial approval.
  const registry=require('./report-v6-typed-writer-task');
  const task=registry.build(packet).tasks[0];assert(task);
  const article={chapter:task.chapter,topic:task.topic,taskBinding:task.taskBinding,authored:{
   title:'화면 검사용 예시',paragraphs:['이 문단은 화면을 점검하는 예시입니다.'],question:'화면이 잘 보이나요?',readerLimit:'실제 고객의 경험을 설명한 문장이 아닙니다.'}};
  const withArticle={...base,authors:[article]};
  const articleLegacy=await request(withArticle),articleContext=await request({...withArticle,buyerContext:A});
  assert.equal(articleLegacy.status,200);assert.equal(articleContext.status,200);
  assert.equal(articleContext.body.counts.authoredTopics,1);assert.deepEqual(articleContext.body.counts,articleLegacy.body.counts);
  assert.equal(articleContext.body.html.replace(/<section id="buyer-pressure-comparison">[\s\S]*?<\/section>/,''),articleLegacy.body.html);
  assert.equal(block(articleContext.body.html),block(a.body.html));
  const otherInput={...input,birthDate:'1986-08-15'};
  const other=await request({analysisInput:otherInput,authors:[],buyerContext:A});assert.equal(other.status,200);assert.equal(block(other.body.html),block(a.body.html));
  for(const bad of [null,[],{},'bad',{...A,extra:1},{...A,saleApproved:true},{...A,committedWorkRemainingMinutes:-1},{...A,committedWorkRemainingMinutes:10081},{...A,committedWorkRemainingMinutes:1.5},{...A,requestedWorkMinutes:'180'},{...A,handover:'<script>'},{...A,revisedDeadlineApproval:true},Object.fromEntries(Object.entries(A).filter(([k])=>k!=='refusalAgreement'))]){
   assert.equal((await request({...base,buyerContext:bad})).status,422,JSON.stringify(bad));
  }
  assert.equal((await request({...base,analysisInput:{...input,readerDecision:'다른 질문'},buyerContext:A})).status,422);
  assert.equal((await request({...base,buyerContext:A,extra:1})).status,400);
  assert.equal((await request({...base,analysisInput:{...input,chart:{fake:1}},buyerContext:A})).status,400);
  assert.equal((await request({...base,analysisInput:{...input,birthDate:'1982-02-31'},buyerContext:A})).status,422);
  assert.equal((await request({...base,buyerContext:A},{headers:{origin:'https://evil.example'}})).status,404);
  assert.equal((await request({...base,buyerContext:A},{localAddress:'127.0.0.2'})).status,404);
  process.env.NODE_ENV='production';assert.equal((await request({...base,buyerContext:A})).status,404);
  process.env.NODE_ENV='test';process.env.RENDER='true';assert.equal((await request({...base,buyerContext:A})).status,404);delete process.env.RENDER;
  const calc=await request(input,{target:'/api/calculate'});assert.equal(calc.status,200);assert.deepEqual(calc.body,JSON.parse(JSON.stringify(packet)));
  const mixed=await request({analysisInput:otherInput,authors:[article],buyerContext:A});assert.equal(mixed.status,422);
  const coverage=await request(input,{target:'/api/report-coverage'});assert.equal(coverage.status,200);assert.equal(coverage.body.estimate.canAttemptGeneration,false);
  const precharge=require('./report-paid-core-precharge-value').inspect(input);assert.equal(precharge.eligible,false);assert.equal(precharge.reason,'buyer-pressure-comparison-route-unavailable');
  const legacyReport=await request({analysisInput:packet},{target:'/api/report'});assert.equal(legacyReport.status,403);
  assert.equal(calls,0);assert.deepEqual(fs.readdirSync(storage,{recursive:true}).sort(),storageBefore);
  console.log('PASS real pressure context A/B/C/D comparison, exact legacy HTML/metadata, chart invariance, strict invalid/security controls, no provider/storage or entitlement');
 }finally{server.close();fs.rmSync(storage,{recursive:true,force:true});global.fetch=oldFetch;for(const k of envKeys){if(oldEnv[k]===undefined)delete process.env[k];else process.env[k]=oldEnv[k];}}
})().catch(e=>{console.error(e);process.exitCode=1});
