'use strict';
// Real local HTTP and compose integration of independently authored,
// profile-bound pair and typed editorial tasks; no live services.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const envKeys=[...new Set([...Object.keys(process.env).filter(k=>/^(?:RENDER(?:_|$)|REPORT_|TOSS_|PREMIUM_|OPENAI_)/.test(k)),'NODE_ENV','V6_EDITORIAL_PREVIEW_ENABLED','REPORT_STORAGE_DIR'])];
const oldEnv=Object.fromEntries(envKeys.map(k=>[k,process.env[k]]));
for(const k of envKeys)delete process.env[k];
process.env.NODE_ENV='test';
process.env.V6_EDITORIAL_PREVIEW_ENABLED='1';
const storage=fs.mkdtempSync(path.join(os.tmpdir(),'v6-typed-preview-'));process.env.REPORT_STORAGE_DIR=storage;
const originalFetch=global.fetch;let providerCalls=0;
global.fetch=async()=>{providerCalls++;throw Error('No provider permitted')};
const facts=require('./report-facts-node');
const domain=require('./report-v6-domain-writer-task');
const registry=require('./report-v6-typed-writer-task');
const oldCatalog=require('./report-v5-source-owned-catalog');
const preview=require('./report-v6-editorial-preview');
const {handler}=require('./server');
const storageBefore=fs.readdirSync(storage,{recursive:true}).sort();
const server=http.createServer(handler);
let port;
function request(data){
 const raw=JSON.stringify(data);
 return new Promise((resolve,reject)=>{
  const req=http.request({host:'127.0.0.1',port,path:'/api/internal/v6-editorial-preview',method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(raw)}},res=>{
   let text='';res.setEncoding('utf8');res.on('data',c=>text+=c);res.on('end',()=>{let body;try{body=JSON.parse(text)}catch{}resolve({status:res.statusCode,body,text,headers:res.headers});});
  });req.on('error',reject);req.end(raw);
 });
}
(async()=>{
 try{
  // Fixture rows contain stored exact bindings, not rebindings from tests.
  const hashFile=f=>require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname,f))).digest('hex');
  const initialFile='report-v6-typed-multichapter-drafts.json',finalFile='report-v6-typed-multichapter-drafts-revised.json';
  assert.equal(hashFile(initialFile),'c5b3a7d24140ba780c544e52063102e7c34d62a884b895e60a3bd776b502e6ca');
  assert.equal(hashFile(finalFile),'9b82a4ae931315992849b2f41f25dd5f4b64cd17ce3df2495f4ac07688815fd5');
  const initial=require('./'+initialFile).profiles,authored=require('./'+finalFile).profiles;
  assert.deepEqual(initial.map(p=>p.input),authored.map(p=>p.input));
  assert(authored.length>=2);
  const cases=[];
  for(const {input,authors:typedAuthors} of authored){
   const packet=facts.build(input,2027),pair=domain.build(packet),merged=registry.build(packet);assert(pair&&merged);
   const archived=initial.find(p=>p.input.birthDate===input.birthDate&&p.input.birthTime===input.birthTime);
   assert(archived);assert.deepEqual(archived.input,input);
   for(const old of archived.authors){assert(!merged.tasks.some(t=>t.taskBinding===old.taskBinding));assert.equal(preview.compose(packet,[old]),null);}
   const stored=require('./report-v6-editorial-out-of-profile-drafts-revised.json').profiles.find(p=>p.input.birthDate===input.birthDate&&p.input.birthTime===input.birthTime);
   let pairAuthors;
   if(stored){assert.deepEqual(input,stored.input);pairAuthors=stored.authors;}
   else{
    // Earlier independently authored domain fixture stored prose keyed by the exact canonical synthetic input, not a binding.
    assert.deepEqual(input,{calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1982-01-15',birthTime:'14:20',gender:'male',mbti:'ENTJ'});
    const task=pair.tasks.find(t=>t.chapter==='money'&&t.topic==='earning');
    assert(task);const draft=require('./report-v6-domain-writer-drafts-revised.json')[input.birthDate+' '+input.birthTime]['money.earning'];
    assert(draft);pairAuthors=[{chapter:task.chapter,topic:task.topic,taskBinding:task.taskBinding,authored:draft}];
   }
   const authors=[...pairAuthors,...typedAuthors];
   assert(new Set(authors.map(a=>a.chapter)).size>=2);
   for(const t of pair.tasks)assert.deepEqual(merged.tasks.find(x=>x.chapter===t.chapter&&x.topic===t.topic),t);
   assert(merged.tasks.length>pair.tasks.length);
   const pairHashes=new Set(pair.tasks.map(t=>t.taskBinding));assert(authors.some(a=>pairHashes.has(a.taskBinding)));assert(authors.some(a=>!pairHashes.has(a.taskBinding)));
   const composed=preview.compose(packet,authors),html=preview.render(packet,authors);assert(composed&&html);
   const counts=composed.counts;
   assert.equal(counts.catalogChapters,12);assert.equal(counts.catalogTopics,35);
   assert.equal(counts.authoredChapters,new Set(authors.map(a=>a.chapter)).size);
   assert.equal(counts.authoredTopics,authors.length);assert.equal(counts.pendingTopics,authors.length);assert.equal(counts.notAuthoredTopics,35-authors.length);
   assert.equal(counts.supportedTasks,merged.tasks.length);
   assert.equal(counts.supportedUnwrittenTopics,counts.supportedTasks-counts.authoredTopics);
   assert.equal(counts.completedNormalTopics,0);assert.equal(counts.approvedTopics,0);
   assert.equal(Object.values(counts.statusCounts).reduce((a,n)=>a+n,0),35);
   assert.equal(composed.saleApproved,false);assert.equal(composed.verifiedDelivery,false);assert.equal(composed.completedNormalReport,false);assert.equal(composed.additionalPaidTopicCount,0);
   const rows=composed.chapters.flatMap(c=>c.rows);
   for(const a of authors){
    const row=rows.find(r=>r.chapter===a.chapter&&r.topic===a.topic);assert(row);
    assert.deepEqual(row.authored,a.authored);assert.equal(row.taskBinding,a.taskBinding);assert.equal(row.status,'authored-pending');
    assert.equal(row.editorialStatus,'awaiting-independent-semantic-language-review');
    assert(row.sourceNotes.sources.length);assert(row.sourceNotes.sources.every(s=>s.position&&s.meaning));assert(row.sourceNotes.relationship);
    assert.equal(row.sourceNotes.priorityAssessed,false);assert.equal(row.sourceNotes.realizedOutcome,false);
    if(row.chapter==='mbti_contradiction'){
     assert(row.sourceNotes.sources.every(s=>s.position==='직접 선택한 성격 유형'));
     assert.match(row.sourceNotes.relationship,/사주 계산에서 확인한 성향이 아닙니다/);
    }
   }
   for(const content of [html,JSON.stringify(composed)])assert(!/(?:natal\.|fortune\.|facts\.|person\.mbti|sourceOwned|sourceRefs|sourceProofSha256|bodySha256)/i.test(content));
   for(const old of oldCatalog.extract(packet).topics){
    assert(!JSON.stringify(composed).includes(JSON.stringify(old.text).slice(1,-1)),'Old locked body must remain internal: '+old.chapterId+'.'+old.topicId);
   }
   const [visible,collapsed]=html.split('<details id="catalog-status">');
   assert.equal((visible.match(/class="draft"/g)||[]).length,authors.length);
   assert.equal((visible.match(/<section /g)||[]).length,counts.authoredChapters);
   assert.equal((collapsed.match(/<article>/g)||[]).length,35);
   assert(html.includes('Content-Security-Policy'));
   const typed=authors.find(a=>!pairHashes.has(a.taskBinding));
   assert.equal(preview.compose(packet,[typed,typed]),null);
   for(const mutant of [{...typed,editorialStatus:'approved'},{...typed,taskBinding:'0'.repeat(64)},{...typed,authored:{...typed.authored,paragraphs:['facts.annualTenGods']}},{...typed,authored:{...typed.authored,approved:true}}]){
    assert.equal(preview.compose(packet,[mutant]),null);
   }
   cases.push({input,authors,packet,counts,html,typed});
  }
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));port=server.address().port;
  for(const row of cases){
   const result=await request({analysisInput:row.input,authors:row.authors});
   assert.equal(result.status,200);assert.equal(result.headers['cache-control'],'no-store');assert.equal(result.body.html,row.html);assert.deepEqual(result.body.counts,row.counts);
   assert.equal(result.body.saleApproved,false);assert.equal(result.body.verifiedDelivery,false);assert.equal(result.body.completedNormalReport,false);assert.equal(result.body.additionalPaidTopicCount,0);
   const other=cases.find(c=>c!==row);
   assert.equal((await request({analysisInput:row.input,authors:[other.typed]})).status,422);
   assert.equal((await request({analysisInput:row.input,authors:[{...row.typed,saleApproved:true}]})).status,422);
   console.log(row.input.birthDate+' '+row.input.birthTime,row.counts.authoredChapters,row.counts.authoredTopics,row.counts.supportedTasks);
  }
  assert.equal(providerCalls,0);assert.deepEqual(fs.readdirSync(storage,{recursive:true}).sort(),storageBefore);
  console.log('PASS exact typed multi-chapter authored preview integration, real HTTP, pending-only; pair bindings unchanged; invalid typed rows denied, no provider/storage');
 }finally{
  server.close();fs.rmSync(storage,{recursive:true,force:true});global.fetch=originalFetch;
  for(const k of envKeys){if(oldEnv[k]===undefined)delete process.env[k];else process.env[k]=oldEnv[k];}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
