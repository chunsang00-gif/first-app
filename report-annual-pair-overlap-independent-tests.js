'use strict';
// Independent exact delivered-provenance regression. Actual offline authored
// pipes (no provider, merchant or production). Customer labels are source
// reuse disclosures, never confirmation of new paid analysis.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const facts=require('./report-facts-node'),bindings=require('./report-fact-bindings');
const ledger=require('./report-source-ledger');
const sandbox={window:{}};
vm.runInNewContext(fs.readFileSync(require.resolve('./report-validator'),'utf8'),sandbox);
vm.runInNewContext(fs.readFileSync(require.resolve('./report-readable-export'),'utf8'),sandbox);
const browser=sandbox.window.REPORT_VALIDATOR,exporter=sandbox.window.REPORT_READER_EXPORT;
const cases=[
 ['money',12,null],['money64',12,null],['money90',13,null],['pressure',11,null],
 ['money00',12,['year_2027_money.change','money.spending','natal.month.hidden.丙','natal.hour.hidden.丁']],
 ['stress86',13,['year_2027_career.change','stress.trigger','natal.year.stem','natal.hour.hidden.丁']],
 ['work62',13,['year_2027_career.change','career.growth','natal.year.hidden.丙','natal.hour.hidden.丁']],
 ['money94entp',14,['year_2027_money.change','relationship.expression','natal.day.hidden.丙','natal.year.hidden.丁']]
];
const clone=structuredClone;
const find=(r,id)=>{const [chapter,t]=id.split('.');const section=r.sections.find(s=>s.id===chapter);assert(section,id);return {section,t,index:section.bodyTopics.indexOf(t)};};
const refs=(r,id)=>{const {section,t,index}=find(r,id);assert(index>=0,id);return ledger.usedPaths(section,t).sort();};
function mutateEvidence(r,id,change){const {section,t}=find(r,id);section.evidence=section.evidence.map(e=>e.startsWith(t+': ')?change(e):e);}
function omit(r,id){const {section,index}=find(r,id);section.bodyTopics.splice(index,1);section.body.splice(index,1);section.bodyLabels.splice(index,1);}
(async()=>{
 let mutations=0;const audit=[];
 for(const [name,count,expected] of cases){
  const mod=require('./qa-authored-'+name+'-full-rehearsal');const a=await mod.rehearse();
  assert.equal(a.actualModelCalls,0);assert.equal(a.merchantCalls,0);assert.equal(a.result.status,'ready',name);
  const packet=facts.build(mod.INPUT||a.fixture,2027);assert.equal(packet.status,'ready');
  const report=a.result.report;const d=report.meta.deliveryContract.valueDisclosure;
  assert.equal(d.topicCount,count,name);assert.equal(d.independentPaidValueApproved,false);
  // RED on actual delivered receipt; v1 never exposed the already-used pair.
  assert.equal(d.kind,'report-value-disclosure-v2',name+' delivered repeat disclosure');
  const map=expected?{[expected[0]]:[expected[1]]}:{};
  assert.deepEqual(d.sameNatalPairPriorTopics,map,name);
  assert.deepEqual(d.sameNatalPairAlreadyDeliveredTopicIds,Object.keys(map));
  assert.equal(d.sameNatalPairAlreadyDeliveredTopicCount,Object.keys(map).length);
  assert.deepEqual(require('./report-annual-pair-overlap').inspect({packet,report}),map,name);
  assert(browser.validate(report).structuralPass,name);
  const allIds=report.sections.flatMap(s=>s.bodyTopics.map(t=>s.id+'.'+t));
  assert(require('./report-value-disclosure').validate(d,{scope:'delivered',topicIds:allIds}));
  const old=clone(report);const legacy=old.meta.deliveryContract.valueDisclosure;legacy.kind='report-value-disclosure-v1';
  for(const key of ['sameNatalPairAlreadyDeliveredTopicIds','sameNatalPairAlreadyDeliveredTopicCount','sameNatalPairPriorTopics'])delete legacy[key];
  assert(browser.validate(old).structuralPass,'v1 compatibility');
  assert(require('./report-value-disclosure').validate(legacy,{scope:'delivered',topicIds:allIds}));
  const html=exporter.build(report),oldHtml=exporter.build(old);
  if(expected){
   const [annual,prior,common,repeat]=expected;
   assert.deepEqual(refs(report,annual),['annual.stem',common].sort());
   assert.deepEqual(refs(report,prior),[common,repeat].sort());
   const rows=Object.fromEntries(bindings.build(packet).map(row=>[row.id,row]));
   assert.equal(rows['annual.stem'].stem,rows[repeat].stem);assert.equal(rows['annual.stem'].tenGod,rows[repeat].tenGod);
   assert.notEqual(rows['annual.stem'].tenGod,rows[common].tenGod);
   assert.notEqual(repeat,common);
   const inspect=require('./report-annual-pair-overlap').inspect;
   for(const fn of [
    r=>omit(r,prior),r=>omit(r,annual),
    r=>mutateEvidence(r,annual,e=>e.replace('annual.stem','facts.annualTenGods')),
    r=>mutateEvidence(r,prior,e=>e.replace(repeat,'facts.tenGods')),
    r=>mutateEvidence(r,prior,e=>e.replace(repeat,common)),
    r=>mutateEvidence(r,annual,e=>e.replace(common,repeat)),
    r=>mutateEvidence(r,prior,e=>e.replace(' / 해석:', '; '+repeat+' / 해석:')),
    r=>{const {section,t}=find(r,prior);section.bodyTopics.push(t);section.body.push(section.body[0]);section.bodyLabels.push(section.bodyLabels[0]);},
    r=>{const {section,index}=find(r,prior);section.body[index]='';},
   ]){
    const bad=clone(report);fn(bad);assert(!inspect({packet,report:bad})[annual],name+' false retained pair');mutations++;
   }
   for(const fn of [
    v=>v.sameNatalPairPriorTopics[annual].push(prior),
    v=>v.sameNatalPairPriorTopics[annual]=[annual],
    v=>v.sameNatalPairPriorTopics[annual]=['money.not-real'],
    v=>v.sameNatalPairPriorTopics[annual]=['natal.hour.hidden.丁'],
    v=>v.sameNatalPairPriorTopics[annual]=[],
    v=>delete v.sameNatalPairPriorTopics[annual],
    v=>v.sameNatalPairAlreadyDeliveredTopicIds.push(annual),
    v=>v.sameNatalPairAlreadyDeliveredTopicCount++,
    v=>v.sameNatalPairPriorTopics['year_2027.change']=[prior],
   ]){
    const bad=clone(report);fn(bad.meta.deliveryContract.valueDisclosure);
    assert(!browser.validate(bad).structuralPass,name+' tampered receipt');
    assert(!require('./report-value-disclosure').validate(bad.meta.deliveryContract.valueDisclosure,{scope:'delivered',topicIds:allIds}));
    mutations++;
   }
   assert(html.includes('다른 장에서 다룬 두 전통 분류를 2027년 풀이에도 적용한 항목'),'v2 export explicit nonexclusive repeat');
   assert(html.includes('class="annual-repeat-note"'),'v2 export per-topic note');
   assert(!oldHtml.includes('class="annual-repeat-note"'),'legacy does not invent a repeat receipt');
   const body=find(report,annual).section.body[find(report,annual).index];
   // The actual normal native annual-domain lane has a newly reviewed
   // literal body. Rebuild it only for the actual delivered batch; retain
   // the exact previous interpretation and source-repetition requirement.
   const [chapter]=annual.split('.');
   const batch=a.requests.find(q=>q.stage==='body'&&q.chapters.includes(chapter)).chapters;
   const native=require('./qa-native-domain-overlap-proof').annualDomainProof(packet,chapter,batch);
   assert.equal(body,native.text,name+' exact canonical annual domain body');
   assert.deepEqual(native.sourceRefs,['annual.stem',common]);
   const annualReading=require('./report-paid-annual-reading'),oldProof=(chapter==='year_2027_money'?annualReading.verifiedMoneyReading:annualReading.verifiedCareerReading)(packet);
   assert(oldProof.repeatedNatalSourceIds.includes(repeat),name+' exact traditional repeated natal source');
   const oldBody=(chapter==='year_2027_money'?annualReading.canonicalMoneyReader:annualReading.canonicalCareerReader)(oldProof).text;
   assert(oldBody.includes('두 질문은 태어난 때에도 함께 나타나며, 2027년에는 그중 하나가 다시 나타납니다.'),name+' historical exact repeat explanation');
   const reviewed=require('./report-native-annual-domain-reader-first'),key=chapter+':'+oldProof.natalSource.tenGod+'|'+oldProof.annualSource.tenGod;
   const repeatSentence=Object.hasOwn(reviewed.reviewed,key)&&oldProof.repeatedNatalSourceIds.length?reviewed.repeated.trim():'태어난 때의 풀이에도 두 뜻이 함께 있어 2027년에 처음 생긴 뜻은 아닙니다.';
   assert(body.includes(repeatSentence),name+' exact native canonical repeat explanation');
   assert(!/새로운 종류의 (재물|직업|능력)|반드시|확실히 (성공|수입)/.test(body),name+' unsupported newly observed quality');
   assert.notEqual(html,oldHtml,'v2 export must expose new distinction');
   assert(!html.includes('natal.hour.hidden.丁'),'raw provenance leaked');
  }
  if(!expected)assert(!html.includes('class="annual-repeat-note"'),'no false visible delivered overlap '+name);
  audit.push({name,count,confirmedSamePair:map});
 }
 console.log('PASS independent exact delivered overlap four positive/four negative, '+mutations+' negative mutations and actual browser/export/legacy; no paid or merchant calls',JSON.stringify(audit));
})().catch(e=>{console.error(e);process.exitCode=1;});
