'use strict';
// Independent synthetic 1994 case, through the existing local-only HTTP preview.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const envKeys=[...new Set([...Object.keys(process.env).filter(k=>/^(?:RENDER(?:_|$)|REPORT_|TOSS_|PREMIUM_|OPENAI_)/.test(k)),'NODE_ENV','V6_EDITORIAL_PREVIEW_ENABLED','REPORT_STORAGE_DIR','RENDER'])];
const oldEnv=Object.fromEntries(envKeys.map(k=>[k,process.env[k]]));for(const k of envKeys)delete process.env[k];
process.env.NODE_ENV='test';process.env.V6_EDITORIAL_PREVIEW_ENABLED='1';
const storage=fs.mkdtempSync(path.join(os.tmpdir(),'v6-second-http-'));process.env.REPORT_STORAGE_DIR=storage;
let providerCalls=0;const oldFetch=global.fetch;global.fetch=async()=>{providerCalls++;throw Error('No provider')};
const {handler}=require('./server'),facts=require('./report-facts-node'),fixture=require('./report-v6-second-profile-fixture');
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
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
(async()=>{
 try{
  const final=fixture.build(),original=fixture.build({revision:'original'});
  const {input,authors,packet,counts,html,composed}=final;
  assert.deepEqual(original.input,input);assert.deepEqual(original.authors.map(x=>x.taskBinding),authors.map(x=>x.taskBinding));
  assert.equal(authors.length,11);assert.equal(new Set(authors.map(x=>x.chapter+'.'+x.topic)).size,11);
  assert.equal(counts.catalogChapters,12);assert.equal(counts.catalogTopics,35);assert.equal(counts.authoredChapters,5);assert.equal(counts.authoredTopics,11);assert.equal(counts.pendingTopics,11);assert.equal(counts.notAuthoredTopics,24);assert.equal(counts.supportedTasks,11);assert.equal(counts.supportedUnwrittenTopics,0);assert.equal(counts.approvedTopics,0);assert.equal(counts.completedNormalTopics,0);
  assert.equal(Object.values(counts.statusCounts).reduce((a,b)=>a+b,0),35);
  for(const x of authors){
   const r=composed.chapters.flatMap(c=>c.rows).find(r=>r.chapter===x.chapter&&r.topic===x.topic);assert(r);assert.deepEqual(r.authored,x.authored);assert.equal(r.taskBinding,x.taskBinding);assert.equal(r.status,'authored-pending');assert.equal(r.editorialStatus,'awaiting-independent-semantic-language-review');
   assert.equal(r.sourceNotes.priorityAssessed,false);assert.equal(r.sourceNotes.realizedOutcome,false);
  }
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));port=server.address().port;
  const before=fs.readdirSync(storage,{recursive:true}).sort(),body={analysisInput:input,authors};
  const out=await request(body);assert.equal(out.status,200);assert.equal(out.headers['cache-control'],'no-store');assert.equal(out.body.html,html);assert.deepEqual(out.body.counts,counts);
  for(const k of ['saleApproved','verifiedDelivery','completedNormalReport'])assert.equal(out.body[k],false);assert.equal(out.body.additionalPaidTopicCount,0);
  const [visible,backlog]=html.split('<details id="catalog-status">');assert.equal((visible.match(/class="draft"/g)||[]).length,11);assert.equal((visible.match(/<section /g)||[]).length,5);assert.equal((backlog.match(/<article>/g)||[]).length,35);
  for(const row of authors)for(const value of [row.authored.title,...row.authored.paragraphs,row.authored.question,row.authored.readerLimit])assert(visible.includes(esc(value)),value);
  assert.doesNotMatch(JSON.stringify(out.body),/natal\.|fortune\.|facts\.|person\.mbti|sourceOwned|sourceRefs|sourceProofSha256|bodySha256|reader_context\.|\p{Script=Han}/iu);
  assert.match(visible,/적금/);assert.match(visible,/대출/);
  const golden={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime:'08:20',gender:'male',mbti:'ISFP'};
  const coherent={analysisInput:golden,reviewedFixture:'v6-1996-7x16-synthetic'};
  const prior=await request(coherent);assert.equal(prior.status,200);assert.equal(hash(prior.body.html),'1fce8e9269165e29064914f0121d158208040dd0f3bdce280885423f176dbae7');assert.equal(prior.body.counts.authoredTopics,16);
  const candidate=authors.find(a=>a.chapter==='mbti_contradiction');
  const negatives=[
    {...body,analysisInput:golden},{...body,analysisInput:{...input,birthTime:'08:20'}},
    {...body,analysisInput:{...input,mbti:'ISTJ'}},{...body,analysisInput:{...input,readerDecision:'다른 질문입니다.'}},
    {...body,authors:[...authors,candidate]}, {...body,authors:[{...candidate,taskBinding:'0'.repeat(64)}]},
    {...body,authors:[{...candidate,saleApproved:true}]}, {...body,authors:[{...candidate,authored:{...candidate.authored,approved:true}}]},
    {...body,authors:[{...candidate,authored:{...candidate.authored,paragraphs:['facts.annualTenGods']}}]},
    {...body,authors:[{...candidate,topic:'not-a-topic'}]}, {...body,reviewedFixture:'v6-1996-7x16-synthetic'}
  ];
  for(const bad of negatives){const r=await request(bad);assert([400,422].includes(r.status),r.status);}
  for(const headers of [{origin:'https://example.org'},{'x-forwarded-for':'127.0.0.1'},{host:'example.org'},{'sec-fetch-site':'cross-site'}])assert.equal((await request(body,{headers})).status,404);
  assert.equal((await request(body,{localAddress:'127.0.0.2'})).status,404);
  process.env.NODE_ENV='production';assert.equal((await request(body)).status,404);process.env.NODE_ENV='test';
  process.env.RENDER='true';assert.equal((await request(body)).status,404);delete process.env.RENDER;
  delete process.env.V6_EDITORIAL_PREVIEW_ENABLED;assert.equal((await request(body)).status,404);process.env.V6_EDITORIAL_PREVIEW_ENABLED='1';
  const calc=await request(input,{target:'/api/calculate'});assert.equal(calc.status,200);assert.deepEqual(calc.body,JSON.parse(JSON.stringify(packet)));
  assert.equal((await request({analysisInput:packet},{target:'/api/report'})).status,403);
  const again=await request(coherent);assert.equal(again.text,prior.text);
  assert.equal(providerCalls,0);assert.deepEqual(fs.readdirSync(storage,{recursive:true}).sort(),before);
  if(process.argv[2])fs.writeFileSync(process.argv[2],html);
  console.log(JSON.stringify({status:'pass',chapters:5,topics:11,omissions:24,written:11,approved:0,negativeCases:negatives.length+8,sha256:hash(html),bytes:Buffer.byteLength(html),providerCalls,storageChanged:false}));
 }finally{server.close();fs.rmSync(storage,{recursive:true,force:true});global.fetch=oldFetch;for(const k of envKeys){if(oldEnv[k]===undefined)delete process.env[k];else process.env[k]=oldEnv[k];}}
})().catch(e=>{console.error(e);process.exitCode=1});
