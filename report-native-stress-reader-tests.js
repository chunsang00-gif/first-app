'use strict';
// Exact native stress reader, no paid provider. Historic unmarked hash witnesses.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),req=require;
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const legacyHashes=[["f2219884a180a24b0e06aca1a6f4f71e91c55ae546bce8e7e76800bb25cf2355", "3c80ec46dc9f2eaf5b45544a08d535ce4287c5629eac0b8f9ba3f84a47eb6f10", "55e0477cff1e893f385c00d8951dec503c85c1cacaa1ebad94d924bde634f0ad"], ["5bfd59b530df26ebb1d046063719fba105252bdcaf3cc1f52eb1e6fd22528bb5", "c1b92c13675e47b7015bf623eda9e10e5c0dcdebab7ae7a24a6a3adff33baf19", "55e0477cff1e893f385c00d8951dec503c85c1cacaa1ebad94d924bde634f0ad"]];
const nativeHashes=["5cf9839ff32a8900caa990e926009b162a1ff7469220a68fa001ad4d73337bac", "a06302ceed6adba9b57df2bdff1fb3daca33c9ca944852b96c297a06d64810f3"];
const oldHeader={title:'기존 약속과 새 요청을 구별하는 기준',keyJudgment:'이미 맡은 책임과 새로 생긴 요구는 따로 살필 조건입니다.'};
const newHeader={title:'이미 맡은 일과 뒤늦은 부탁',keyJudgment:'이미 하기로 한 일에 새 부탁까지 포함되는 것은 아닙니다.'};
const oldClosing='부담이 늘어난 때의 상황과 지금 맡아야 할 일을 구별해 보면 어느 선택을 검토할지에 필요한 실제 조건을 더 알 수 있습니다.';
const newClosing='부담이 늘기 시작한 때에 무슨 일이 있었는지, 지금 맡고 있는 일은 무엇인지부터 나눠 생각해 보세요. 쉬는 것과 계속하는 것 중 어느 쪽을 검토할지 판단할 때 도움이 될 수 있습니다.';

function prompt(input){const F=req('./report-facts-node'),G=req('./report-analysis-guidance'),f=F.build(input,2027);return {stage:'body',facts:f,requestedSections:['stress'],analysisGuidance:{...G.forRequest(['stress'],f.person.mbti),editorialBlueprint:G.preflight(f)}};}
function compile(q){const W=req('./report-generation-request'),wire=req('./report-wire'),schema=req('./report-schema.json'),c=W.compile(q),s=W.schema(q,wire.schemaFor(q,schema));assert.deepEqual(req('./report-provider-preflight').inspect(q,c,s),[]);return {c,s};}
function rawFor(s,topics,key){const f=s.properties.chapters.properties.stress.properties,paragraphs=Object.fromEntries(Object.keys(f.paragraphs.properties).map(t=>[t,null]));for(const id of ['trigger','response']){const p=topics[id][key];paragraphs[id]={label:p.label,text:p.text,basis:{refs:[...p.sourceRefs],interpretation:p.interpretation,condition:p.condition,limit:p.limit}};}return {chapters:{stress:{title:f.title.enum[0],keyJudgment:f.keyJudgment.enum[0],mood:'reflective',paragraphs}},cover:null,finalJudgment:null};}
async function direct(){
 const h=req('./report-native-stress-reader'),W=req('./report-generation-request'),D=req('./report-response-decoder'),P=req('./report-provider-preflight'),f=req('./qa-authored-stress86-full-rehearsal'),result=[];
 for(const [reverse,input] of [[false,f.INPUT],[true,f.REVERSE_INPUT]]){
  const q=prompt(input),legacy=compile(q),legacyRaw=rawFor(legacy.s,legacy.c.task.chapters.stress.topics,'sourceOwnedStressConditionalReader');
  const hsh=[hash(legacy.c),hash(legacy.s),hash(D.decode(legacyRaw,q))];
  assert.deepEqual(hsh,legacyHashes[reverse?1:0]);
  assert(h.qualify(q));const p={...q,[h.FLAG]:true},c=compile(p),raw=rawFor(c.s,c.c.task.chapters.stress.topics,h.KEY),before=structuredClone(raw),d=D.decode(raw,p),sec=d.sections[0];
  assert.deepEqual(raw,before);h.assertRows(p,c.c,d.sections);const families=[];
  assert.equal(hash(c.c),nativeHashes[reverse?1:0],'native source task must remain byte-exact');
  assert.deepEqual(h.effectiveHeader(p,c.c.task.chapters.stress,c.c.source),newHeader);
  assert.deepEqual(h.effectiveHeader(q,legacy.c.task.chapters.stress,legacy.c.source),oldHeader);
  for(const topic of ['trigger','response']){
   const old=c.c.task.chapters.stress.topics[topic].sourceOwnedStressConditionalReader,fixed=c.c.task.chapters.stress.topics[topic][h.KEY];
   const {kind:a,text:b,...rest}=old,{kind:x,text:y,...next}=fixed;assert.deepEqual(rest,next);assert.notEqual(b,y);families.push([topic,b,y]);
   const i=sec.bodyTopics.indexOf(topic);assert.equal(sec.body[i],fixed.text);assert.deepEqual(req('./report-source-ledger').usedPaths(sec,topic),fixed.sourceRefs);
   if(topic==='response')assert.equal(fixed.text.indexOf('잠시 휴식을 취할 경우')<fixed.text.indexOf('계속할 경우'),!reverse);
  }
  let negatives=0;
  for(const field of ['title','keyJudgment']){
   const old=structuredClone(raw);old.chapters.stress[field]=oldHeader[field];assert.throws(()=>D.decode(old,p));negatives++;
   const oldSchema=structuredClone(c.s);oldSchema.properties.chapters.properties.stress.properties[field].enum=[oldHeader[field]];assert(P.inspect(p,c.c,oldSchema).length);negatives++;
   const oldSection=structuredClone(d.sections);oldSection[0][field]=oldHeader[field];assert.throws(()=>h.assertRows(p,c.c,oldSection));negatives++;
   const forged=structuredClone(legacyRaw);forged.chapters.stress[field]=newHeader[field];assert.throws(()=>D.decode(forged,q));negatives++;
  }
  for(const topic of ['trigger','response']){
   for(const edit of [r=>r.text+='반드시 회복합니다.',r=>r.text=c.c.task.chapters.stress.topics[topic].sourceOwnedStressConditionalReader.text,r=>r.basis.refs.reverse(),r=>r.basis.refs.push(r.basis.refs[0]),r=>r.basis.condition+='변조',r=>r.basis.limit+='변조',r=>r.basis.interpretation+='변조',r=>r.label+='변조']){
    const bad=structuredClone(raw);edit(bad.chapters.stress.paragraphs[topic]);assert.throws(()=>D.decode(bad,p));negatives++;
   }
   const mutated=structuredClone(c.c);delete mutated.task.chapters.stress.topics[topic][h.KEY];assert(P.inspect(p,mutated,c.s).length);negatives++;
   const forged=structuredClone(legacy.c);forged.task.chapters.stress.topics[topic][h.KEY]=c.c.task.chapters.stress.topics[topic][h.KEY];assert(P.inspect(q,forged,legacy.s).length);negatives++;
   const drift=structuredClone(c.c);drift.source[c.c.task.chapters.stress.topics[topic][h.KEY].sourceRefs[0]].tenGod='변조';assert(P.inspect(p,drift,c.s).length);negatives++;
   for(const edit of [leaf=>leaf.properties.text.enum=['변조'],leaf=>leaf.properties.basis.properties.refs.minItems=1,leaf=>leaf.properties.basis.properties.refs.items.enum.reverse()]){
    const s=structuredClone(c.s),slot=s.properties.chapters.properties.stress.properties.paragraphs.properties[topic];edit(slot.anyOf?.find(o=>o.type==='object')||slot);assert(P.inspect(p,c.c,s).length);negatives++;
   }
  }
  const reorder=structuredClone(legacyRaw);for(const r of Object.values(reorder.chapters.stress.paragraphs))r.basis.refs.reverse();assert.doesNotThrow(()=>W.restoreEvidence(reorder,q));
  for(const topic of ['trigger','response']){
   const omitted=structuredClone(raw);omitted.chapters.stress.paragraphs[topic]=null;
   assert.throws(()=>D.decode(omitted,p));negatives++;
  }
  const bad=structuredClone(d.sections);bad[0].body[0]+='!';assert.throws(()=>h.assertRows(p,c.c,bad));negatives++;
  for(const edit of [r=>r[h.FLAG]=false,r=>r[h.FLAG]=undefined,r=>r.requestedSections=['stress','money'],r=>r.qaPressureBuyerRoutePreview=true,r=>r.paidNativeMbtiComparisonReader=true,r=>r.stage='synthesis']){
   const bad=structuredClone(p);edit(bad);assert.throws(()=>W.compile(bad));negatives++;
  }
  assert.throws(()=>W.compile(Object.create(p)));negatives++;
  result.push({reverse,hsh,negatives,families});
 }
 for(const input of [{...f.INPUT,birthTime:'20:20'},{...f.INPUT,readerDecision:'오늘 일을 끝낼지 고민입니다.'},{...f.INPUT,birthDate:'1964-01-05',birthTime:'02:20'}]){
  const p=prompt(input);assert(!h.qualify(p));assert.throws(()=>W.compile({...p,[h.FLAG]:true}));
 }
 return result;
}
(async()=>{
 assert.equal(process.env.NODE_ENV,'test');
 const tests=await direct(),baseline={runs:[]};

 const runs=[],fixture=req('./qa-authored-stress86-full-rehearsal'),D=req('./report-response-decoder'),W=req('./report-generation-request'),orig=D.decode;
 for(const reverse of [false,true]){
  const h=req('./report-native-stress-reader'),qualify=h.qualify;
  // Capture the unmarked whole-report path without changing the legacy compiler.
  h.qualify=()=>false;
  let control;try{control=await fixture.rehearse('authored',reverse);}finally{h.qualify=qualify;}
  // Isolate the new stress reader from the existing native summary feature:
  // the helper must independently recognize the exact legacy body.
  assert.equal(control.result.status,'ready');
  baseline.runs.push({reverse,report:control.result.report,qa:control.result.qa,coverage:control.result.coverage,checkpoints:control.checkpoints});
  const capture=[];let synthesis;D.decode=function(raw,q){const out=orig(raw,q);if(q.stage==='body'&&q.requestedSections.includes('stress'))capture.push({native:q.paidNativeStressReader===true,proofs:structuredClone(W.compile(q).task.chapters.stress.topics)});if(q.stage==='synthesis')synthesis=structuredClone(q);return out;};
  let run;try{run=await fixture.rehearse('authored',reverse);}finally{D.decode=orig;}
  assert.equal(run.result.status,'ready');assert.equal(run.actualModelCalls,0);assert.equal(run.merchantCalls,0);

  const old=baseline.runs.find(r=>r.reverse===reverse),expected=structuredClone(old.report),cp=structuredClone(old.checkpoints),s=expected.sections.find(r=>r.id==='stress'),b=run.result.report.sections.find(r=>r.id==='stress'),saved=cp.flatMap(r=>r.sections).find(r=>r.id==='stress');
  assert.equal(capture.length,1);assert.equal(capture[0].native,true);
  for(const topic of ['trigger','response']){const i=s.bodyTopics.indexOf(topic);assert.notEqual(s.body[i],b.body[i]);assert.equal(b.body[i],capture[0].proofs[topic].sourceOwnedNativeStressReader.text);s.body[i]=b.body[i];saved.body[i]=b.body[i];}
  assert.deepEqual({title:s.title,keyJudgment:s.keyJudgment},oldHeader);
  Object.assign(s,newHeader);Object.assign(saved,newHeader);
  assert.equal(expected.finalJudgment.closingQuestion,oldClosing);
  expected.finalJudgment.closingQuestion=newClosing;
  assert.deepEqual(expected,run.result.report);assert.deepEqual(cp,run.checkpoints);assert.deepEqual(old.coverage,run.result.coverage);
  // The synthesis contract can match the exact complete current or legacy
  // delivered stress pair, never a mixed archived/current set or stale row.
  const sum=req('./report-native-work-stress-synthesis'),sp=sum.build(synthesis);assert(sp);
  const legacy=structuredClone(synthesis),ls=legacy.completedReport.sections.find(r=>r.id==='stress'),oldRows=old.report.sections.find(r=>r.id==='stress');
  const historical=structuredClone(synthesis);Object.assign(historical.completedReport.sections.find(r=>r.id==='stress'),oldHeader);
  assert.equal(sp.closingQuestion,newClosing);
  assert.deepEqual(sum.build(historical),{...sp,closingQuestion:oldClosing});
  for(const topic of ['trigger','response'])ls.body[ls.bodyTopics.indexOf(topic)]=oldRows.body[oldRows.bodyTopics.indexOf(topic)];
  assert.equal(sum.build(legacy),null,'old body pair cannot claim the new header');
  Object.assign(ls,oldHeader);
  assert.deepEqual(sum.build(legacy),{...sp,closingQuestion:oldClosing});
  const mixedHeader=structuredClone(synthesis);mixedHeader.completedReport.sections.find(r=>r.id==='stress').title=oldHeader.title;
  assert.equal(sum.build(mixedHeader),null);
  const mixed=structuredClone(synthesis),ms=mixed.completedReport.sections.find(r=>r.id==='stress');ms.body[0]=oldRows.body[0];assert.equal(sum.build(mixed),null);
  const stale=structuredClone(synthesis);stale.completedReport.sections.find(r=>r.id==='stress').evidence[0]+='변조';assert.equal(sum.build(stale),null);
  const quality={old:old.qa.warnings,new:run.result.qa.warnings};
  // The former responsibility-and-rules advisory disappeared at the
  // natural stress headline step. The current annual reader also removes
  // it in the historical stress-writer control; both now give no warnings.
  // The complete QA result must remain exact across this controlled pair.
  assert.deepEqual(quality.old,[]);
  assert.deepEqual(run.result.qa,old.qa);
  runs.push({reverse,changed:['stress.trigger','stress.response','stress.title','stress.keyJudgment','finalJudgment.closingQuestion'],allOtherFieldsExact:true,synthesisExact:true,legacySynthesisExact:true,historicalNativeSynthesisExact:true,mixedSynthesisRejected:true,tamperedSynthesisRejected:true,checkpointExactOutsideRows:true,quality});console.log(JSON.stringify(runs.at(-1)));
 }
 const out={tests,runs,actualProviderCalls:0,saleApproved:false,oldUnmarkedByteExact:tests.length,unsupported:3};console.log(JSON.stringify({...out,tests:tests.map(x=>({reverse:x.reverse,negatives:x.negatives}))}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
