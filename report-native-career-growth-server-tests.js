'use strict';
// Independent fresh/restore controls on the actual normal paid report path.
const assert=require('node:assert/strict'),{generate}=require('./report-server-contract'),W=require('./report-generation-request'),helper=require('./report-native-career-growth-reader'),fixture=require('./qa-authored-work62-full-rehearsal');
const opts={paidWholeNatalContext:true,enforceBuyerRoute:true};
(async()=>{
 let calls=0,reads=0,negative=0,network=0;const poison=new Proxy({},{get(){reads++;throw Error('unexpected input')}});
 for(const opt of [{[helper.FLAG]:true},{[helper.FLAG]:false},{[helper.FLAG]:undefined},Object.create({[helper.FLAG]:true}),Object.defineProperty({},helper.FLAG,{get(){throw Error('unexpected getter')}})]){
  await assert.rejects(generate(poison,()=>{calls++},()=>{calls++},()=>{calls++},poison,opt),/NATIVE_CAREER_GROWTH_NOT_GENERATION_OPTION/);negative++;
 }
 assert.equal(reads,0);assert.equal(calls,0);
 const input=fixture.INPUT,legacyQualify=helper.qualify;
 // Mandatory buyer-route gate must refuse unsupported legacy generation before transport;
 // its exact archived text remains derivable as the original proof in the current request.
 helper.qualify=()=>false;
 try{
  const before=require('./report-paid-core-precharge-value').inspect(input);
  assert.equal(before.eligible,false);
  assert.equal(before.reason,'buyer-work-skill-comparison-route-unavailable');
  const blocked=await generate(input,()=>{calls++;throw Error('unexpected legacy callback')},()=>{},()=>{},[],opts);
  assert.equal(blocked.status,'blocked');assert.equal(calls,0);
 }finally{helper.qualify=legacyQualify;}
 const now=await fixture.rehearse();
 assert.equal(now.result.status,'ready');assert.equal(now.actualModelCalls,0);assert.equal(now.merchantCalls,0);
 const idx=now.checkpoints.findIndex(b=>b.sections.some(s=>s.id==='career'));assert(idx>=0);
 const careerRequest=now.requests.find(r=>r.priorGrowthLock),oldGrowth=careerRequest.priorGrowthLock;
 assert.equal(oldGrowth.kind,'verified-growth-work-and-skill-conditional-reader-v1');
 assert.deepEqual(oldGrowth.sourceRefs,careerRequest.growthLock.sourceRefs);
 assert.notEqual(oldGrowth.text,careerRequest.growthLock.text);
 const originalFetch=global.fetch;global.fetch=()=>{network++;throw Error('unexpected network')};
 try{
  let cursor=0,saved=0,marked=0;
  await assert.rejects(generate(input,p=>{if(p.stage==='synthesis')throw Error('EXPECTED_SYNTHESIS');const b=now.checkpoints[cursor++];assert.deepEqual(p.requestedSections,b.ids);if(p[helper.FLAG]){marked++;helper.assertRows(p,W.compile(p),b.sections);}return {sections:structuredClone(b.sections)};},()=>{},()=>{saved++},[],opts),/EXPECTED_SYNTHESIS/);
  assert.equal(cursor,saved);assert.equal(marked,1);
  cursor=0;await assert.rejects(generate(input,p=>{cursor++;assert.equal(p.stage,'synthesis');throw Error('EXPECTED_SYNTHESIS')},()=>{},()=>{},now.checkpoints,opts),/EXPECTED_SYNTHESIS/);assert.equal(cursor,1);
  const pattern=/NATIVE_CAREER_GROWTH_ROW_DRIFT|PAID_CAREER_GROWTH_RESPONSE_REQUIRED|QA resume factual mismatch|invalid report structure|factually inconsistent report data/;
  for(const mutate of [
   s=>s.body[s.bodyTopics.indexOf('growth')]=oldGrowth.text,
   s=>s.body[s.bodyTopics.indexOf('growth')]+=' 취업할 것입니다.',
   s=>s.bodyLabels[s.bodyTopics.indexOf('growth')]+='!',
   s=>s.evidence[s.evidence.findIndex(e=>e.startsWith('growth: '))]+='!',
   s=>s.evidence.push(s.evidence.find(e=>e.startsWith('growth: '))),
   s=>{const j=s.bodyTopics.indexOf('growth');for(const k of ['bodyTopics','body','bodyLabels'])s[k].splice(j,1);s.evidence=s.evidence.filter(e=>!e.startsWith('growth: '));},
   s=>{const j=s.evidence.findIndex(e=>e.startsWith('growth: ')),parts=s.evidence[j].split(' / 해석: '),refs=parts[0].slice('growth: '.length).split('; ');assert.equal(refs.length,2);s.evidence[j]='growth: '+refs.reverse().join('; ')+' / 해석: '+parts[1];}
  ]){
   let cp=structuredClone(now.checkpoints);mutate(cp[idx].sections.find(s=>s.id==='career'));cursor=0;
   await assert.rejects(generate(input,()=>{cursor++;throw Error('unexpected callback')},()=>{},()=>{},cp,opts),pattern);assert.equal(cursor,0);negative++;
   cursor=0;saved=0;await assert.rejects(generate(input,p=>{assert.equal(p.stage,'body');const b=cp[cursor++];return {sections:structuredClone(b.sections)}},()=>{},()=>{saved++},[],opts),pattern);assert.equal(saved,cursor-1);negative++;
  }
 }finally{global.fetch=originalFetch;}
 assert.equal(network,0);console.log(JSON.stringify({status:'PASS',actualOrdinaryReport:1,resume:1,negative,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
