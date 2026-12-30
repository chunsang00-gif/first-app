'use strict';
const assert=require('node:assert/strict'),R=x=>require('./'+x),h=R('report-native-nonbuyer-money-reader'),F=R('report-facts-node'),G=R('report-analysis-guidance'),W=R('report-generation-request'),P=R('report-provider-preflight'),D=R('report-response-decoder'),L=R('report-source-ledger');
const work=R('qa-authored-work62-full-rehearsal'),stress=R('qa-authored-stress86-full-rehearsal');
const row=x=>({label:x.label,text:x.text,basis:{refs:[...x.sourceRefs],interpretation:x.interpretation,condition:x.condition,limit:x.limit}});
const cpy=structuredClone;
function prompt(input,ids=['money']){const f=F.build(input,2027);return {stage:'body',facts:f,requestedSections:ids,paidCompactDomainContext:true,analysisGuidance:{...G.forRequest(ids,f.person.mbti),editorialBlueprint:Object.fromEntries(ids.map(id=>[id,G.preflight(f)[id]]))}};}
function compile(q){const c=W.compile(q),s=W.schema(q,R('report-wire').schemaFor(q,R('report-schema.json')));assert.deepEqual(P.inspect(q,c,s),[]);return {c,s};}
function raw(q,c,s){const f=s.properties.chapters.properties.money.properties,t=c.task.chapters.money.topics,paragraphs=Object.fromEntries(Object.keys(f.paragraphs.properties).map(k=>[k,null]));
 for(const k of ['earning','spending','risk']){const proof=t[k]?.[h.KEY[k]]??t[k]?.sourceOwnedNativeEarningReader;if(proof)paragraphs[k]=row(proof);}
 return {chapters:{money:{title:f.title.enum?.[0]||'돈을 마련하는 조건',keyJudgment:f.keyJudgment.enum?.[0]||'돈을 관리하는 조건을 구별합니다.',mood:'reflective',paragraphs}},cover:null,finalJudgment:null};
}
(async()=>{
 assert.equal(process.env.NODE_ENV,'test');
 let negatives=0,strictRows=0,omissions=0;
 for(const input of [work.INPUT,stress.INPUT,stress.REVERSE_INPUT]){
  const q=prompt(input);
  assert(h.qualify(q));const old={...q,paidNativeEarningReader:true},p={...old,[h.FLAG]:true},prior=compile(old),{c,s}=compile(p),tasks=c.task.chapters.money.topics;
  const normalized=cpy(c),ns=cpy(s);
  for(const [topic,key] of Object.entries(h.KEY)){
   const fixed=tasks[topic][key];assert.deepEqual(fixed??null,h.build(p,topic,tasks[topic],c.source));
   if(!fixed){assert.equal(topic,'risk');continue;}
   if(topic==='risk'){const {kind,text,...rest}=fixed,{kind:a,text:b,...oldRest}=tasks.risk.sourceOwnedStorageWealthReader;assert.deepEqual(rest,oldRest);assert.notEqual(text,b);}
   delete normalized.task.chapters.money.topics[topic][key];
   ns.properties.chapters.properties.money.properties.paragraphs.properties[topic]=prior.s.properties.chapters.properties.money.properties.paragraphs.properties[topic];
  }
  assert.deepEqual(normalized,prior.c);assert.deepEqual(ns,prior.s);
  const rr=raw(p,c,s),snapshot=cpy(rr),d=D.decode(rr,p),sec=d.sections[0];
  assert.deepEqual(rr,snapshot);h.assertRows(p,c,d.sections);
  for(const [topic,key] of Object.entries(h.KEY)){
   const fixed=tasks[topic][key];if(!fixed)continue;strictRows++;
   const i=sec.bodyTopics.indexOf(topic);assert.equal(sec.body[i],fixed.text);assert.equal(sec.bodyLabels[i],fixed.label);assert.deepEqual(L.usedPaths(sec,topic),fixed.sourceRefs);
   for(const edit of [r=>r.text+=' 반드시 돈이 들어옵니다.',r=>r.label+='변조',r=>r.basis.refs.reverse(),r=>r.basis.refs.pop(),r=>r.basis.refs.push(r.basis.refs[0]),r=>r.basis.interpretation+='변조',r=>r.basis.condition+='변조',r=>r.basis.limit+='변조']){
    const bad=cpy(rr);edit(bad.chapters.money.paragraphs[topic]);assert.throws(()=>D.decode(bad,p));negatives++;
   }
   for(const edit of [r=>delete r.task.chapters.money.topics[topic][key],r=>r.source[fixed.sourceRefs[0]].tenGod='변조']){
    const bad=cpy(c);edit(bad);assert(P.inspect(p,bad,s).length);negatives++;
   }
   const forged=cpy(prior.c);forged.task.chapters.money.topics[topic][key]=fixed;assert(P.inspect(old,forged,prior.s).length);negatives++;
   for(const edit of [r=>r.properties.text.enum=['변조'],r=>r.properties.basis.properties.refs.minItems=1,r=>r.properties.basis.properties.refs.items.enum.reverse()]){
    const bad=cpy(s),slot=bad.properties.chapters.properties.money.properties.paragraphs.properties[topic];edit(slot.anyOf?.find(x=>x.type==='object')||slot);assert(P.inspect(p,c,bad).length);negatives++;
   }
   const bad=cpy(rr);bad.chapters.money.paragraphs[topic]=null;const omitted=D.decode(bad,p);h.assertRows(p,c,omitted.sections);omissions++;
   const stale=cpy(omitted.sections);stale[0].evidence.push(sec.evidence.find(e=>e.startsWith(topic+': ')));assert.throws(()=>h.assertRows(p,c,stale));negatives++;
   const edited=cpy(d.sections);edited[0].body[i]+='변조';assert.throws(()=>h.assertRows(p,c,edited));negatives++;
  }
  for(const edit of [p=>p[h.FLAG]=false,p=>p[h.FLAG]=undefined,p=>p.paidNativeBuyerSpending=true,p=>p.qaMoneyEarningReaderPreview=true,p=>p.requestedSections=['career','money'],p=>p.stage='synthesis']){
   const bad=cpy(p);edit(bad);assert.throws(()=>W.compile(bad));negatives++;
  }
  assert.throws(()=>W.compile(Object.create(p)));negatives++;
 }
 const buyer=prompt(R('qa-authored-money90-full-rehearsal').INPUT);
 for(const bad of [buyer,prompt({...work.INPUT,birthTime:'02:20'}),prompt({...stress.INPUT,readerDecision:'오늘 무엇을 해야 할까요?'})]){
  assert(!h.qualify(bad));assert.throws(()=>W.compile({...bad,[h.FLAG]:true}));
 }
 const runs=[],original=D.decode;
 for(const fixture of [work,stress]){
  const qualify=h.qualify;h.qualify=()=>false;
  let prior;try{prior=await fixture.rehearse();}finally{h.qualify=qualify;}
  const captured=[];D.decode=(raw,q)=>{const out=original(raw,q);if(q.stage==='body'&&q.requestedSections.includes('money'))captured.push({flag:q[h.FLAG],topics:W.compile(q).task.chapters.money.topics});return out;};
  let actual;try{actual=await fixture.rehearse();}finally{D.decode=original;}
  assert.equal(actual.result.status,'ready');assert.equal(actual.actualModelCalls,0);assert.equal(actual.merchantCalls,0);assert.equal(captured.length,1);assert.equal(captured[0].flag,true);
  const expected=cpy(prior.result.report),cp=cpy(prior.checkpoints),before=expected.sections.find(s=>s.id==='money'),after=actual.result.report.sections.find(s=>s.id==='money'),saved=cp.flatMap(r=>r.sections).find(s=>s.id==='money'),changed=[];
  for(const [topic,key] of Object.entries(h.KEY)){
   const fixed=captured[0].topics[topic][key];if(!fixed)continue;
   const i=before.bodyTopics.indexOf(topic),e=before.evidence.findIndex(r=>r.startsWith(topic+': ')),ae=after.evidence.find(r=>r.startsWith(topic+': '));assert(i>=0&&e>=0&&ae);
   assert.notEqual(before.body[i],after.body[i]);assert.equal(after.body[i],fixed.text);assert.equal(after.bodyLabels[i],fixed.label);assert.deepEqual(L.usedPaths(after,topic),fixed.sourceRefs);
   for(const dest of [before,saved]){
    dest.body[i]=after.body[i];dest.bodyLabels[i]=after.bodyLabels[i];
    const ei=dest.evidence.findIndex(r=>r.startsWith(topic+': '));dest.evidence[ei]=ae;
    // Reader interpretations are also repeated in the machine-owned topic
    // conclusions: normalize only this exact row, not chapter headers.
    if(dest.topicConclusions&&after.topicConclusions){const ix=dest.topicConclusions.findIndex(r=>r.topicId===topic||r.topic===topic);if(ix>=0)dest.topicConclusions[ix]=cpy(after.topicConclusions[ix]);}
   }
   changed.push(topic);
  }
  assert.deepEqual(expected,actual.result.report);assert.deepEqual(cp,actual.checkpoints);assert.deepEqual(prior.result.qa,actual.result.qa);assert.deepEqual(prior.result.coverage,actual.result.coverage);
  runs.push({profile:fixture.INPUT.birthDate,changed,warnings:actual.result.qa.warnings,allOtherFieldsExact:true});
 }
 console.log(JSON.stringify({strictRows,negatives,omissions,unsupported:3,runs,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
