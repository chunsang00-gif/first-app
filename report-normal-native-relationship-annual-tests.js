'use strict';
// Eight actual keyless ordinary report pairs; isolate only new source authoring
// scopes, retaining current synthesis/recap and other normal native readers.
const assert=require('node:assert/strict');
const pair=require('./report-native-relationship-pair'),expression=require('./report-native-relationship-expression'),domain=require('./report-native-annual-domain-reader'),general=require('./report-native-annual-reader');
const targets=[['relationship','closeness'],['relationship','expression'],['year_2027','change'],['year_2027_money','change'],['year_2027_career','change']];
const original={pair:pair.qualify,expression:expression.qualify,domain:domain.qualify,general:general.qualify};
function baseline(on){
 pair.qualify=on?()=>false:original.pair;
 expression.qualify=on?()=>false:original.expression;
 domain.qualify=on?()=>false:original.domain;
 general.qualify=on?(p)=>p.requestedSections?.length===2?false:original.general(p):original.general;
}
function apply(before,after){
 const altered=[];
 for(const [id,topic] of targets){
  const a=before.sections.find(s=>s.id===id),b=after.sections.find(s=>s.id===id),i=a?.bodyTopics?.indexOf(topic)??-1;
  if(i<0||a.body[i]===b?.body[i])continue;
  assert.equal(i,b.bodyTopics.indexOf(topic));
  for(const field of ['body','bodyLabels'])a[field][i]=b[field][i];
  const ix=a.evidence.findIndex(e=>e.startsWith(topic+': ')),iy=b.evidence.findIndex(e=>e.startsWith(topic+': '));assert(ix>=0&&iy>=0);
  a.evidence[ix]=b.evidence[iy];altered.push(id+'.'+topic);
 }
 return altered;
}
function compare(a,b,name){
 assert.equal(a.result.status,'ready');assert.equal(b.result.status,'ready');
 assert.deepEqual(a.result.qa,b.result.qa);assert.deepEqual(a.result.coverage,b.result.coverage);
 const expected=structuredClone(a.result.report),changed=apply(expected,b.result.report);
 if(name==='money94entp-full'){
  // The independently verified ENTP strength/watchout recap depends on
  // the newly exact delivered day pair. It must be absent in the old
  // pair baseline. No other synthesis field or report content may change.
  const old=a.requests.find(q=>q.stage==='synthesis').nativeKstSynthesis;
  const current=b.requests.find(q=>q.stage==='synthesis').nativeKstSynthesis;
  assert(old&&current);assert.equal(old.recap,undefined);assert(current.recap);
  assert(changed.includes('relationship.closeness'));
  const packet=require('./report-facts-node').build(b.fixture,2027);
  const proofPrompt={stage:'synthesis',includeFinal:true,includeCover:true,requestedSections:[],facts:packet,
   completedReport:b.result.report,factBindings:require('./report-fact-bindings').build(packet)};
  const canonical=require('./report-native-buyer-recap').build(proofPrompt,current);
  assert.deepEqual(current.recap,canonical);
  assert.deepEqual(canonical.careerSourceRefs,['natal.month.hidden.壬','natal.year.hidden.丁']);
  assert.deepEqual(canonical.relationshipSourceRefs,['natal.day.hidden.戊','natal.day.hidden.庚']);
  assert.equal(canonical.additionalPaidTopic,false);assert.equal(canonical.independentPaidValueApproved,false);assert.equal(canonical.observedPersonality,false);assert.equal(canonical.saleApproved,false);
  const literal={strengths:['일의 순서를 배웠다면 실제로 완성된 결과가 배운 내용과 맞는지도 살피는 것이 도움이 됩니다.'],
   watchouts:['함께 쓰는 물건의 비용을 나누기로 했어도 사용 후 누가 정리할지는 따로 이야기해 두세요.']};
  for(const field of ['strengths','watchouts']){
   assert.deepEqual(canonical[field],literal[field]);assert.deepEqual(b.result.report.finalJudgment[field],literal[field]);
   assert.notDeepEqual(expected.finalJudgment[field],literal[field]);expected.finalJudgment[field]=structuredClone(literal[field]);
  }
 }else assert.deepEqual(a.result.report.finalJudgment,b.result.report.finalJudgment);
 assert.deepEqual(expected,b.result.report);
 const cps=structuredClone(a.checkpoints);for(let i=0;i<cps.length;i++)apply(cps[i],b.checkpoints[i]);assert.deepEqual(cps,b.checkpoints);
 assert.deepEqual(expected.finalJudgment,b.result.report.finalJudgment);assert.equal(b.result.report.meta.deliveryContract.saleApproved,false);
 return changed;
}
async function main(){
 const names=['money-full','money00-full','money64-full','money90-full','money94entp-full','pressure-full','stress86-full','work62-full'];
 const rows=[];
 try{
  for(const name of names){
   const m=require('./qa-authored-'+name+'-rehearsal'),v=name==='money-full'?'all-dimensions':'authored';
   baseline(true);const a=await m.rehearse(v);baseline(false);const b=await m.rehearse(v);
   assert.equal(a.actualModelCalls+b.actualModelCalls,0);assert.equal(a.merchantCalls+b.merchantCalls,0);
   const changed=compare(a,b,name);
   assert.deepEqual(changed,{
    'money-full':[], 'money00-full':['year_2027.change','year_2027_money.change'],
    'money64-full':['relationship.closeness'], 'money90-full':['year_2027_career.change'],
    'money94entp-full':['relationship.closeness','relationship.expression','year_2027.change','year_2027_money.change'],
    'pressure-full':[], 'stress86-full':['year_2027_career.change'], 'work62-full':['year_2027_career.change']
   }[name]);
   rows.push({name,changed,warnings:b.result.qa.warnings});
  }
  const controls=[];
  for(const kst of [false,true])for(const reverse of [false,true]){
   const h=require('./qa-normal-domain-kst-rehearsal');
   baseline(true);const a=await h.run(reverse,kst);baseline(false);const b=await h.run(reverse,kst);
   assert.equal(a.network+b.network,0);const changed=compare(a,b);assert.deepEqual(changed,[]);
   const resumed=await h.run(reverse,kst,false,b.checkpoints.slice(0,4));assert.deepEqual(resumed.result,b.result);assert.equal(resumed.network,0);
   controls.push({kst,reverse,changed});
  }
  console.log(JSON.stringify({rows,controls,actualModelCalls:0,saleApproved:false}));
 }finally{baseline(false);}
}
main().catch(e=>{console.error(e.stack);process.exitCode=1});
