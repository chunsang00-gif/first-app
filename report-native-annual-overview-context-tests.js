'use strict';
// Exact ordinary annual overview copy (no additional paid topic). Current
// accepted checkpoints must use the canonical new text and same evidence;
// historical unmarked paths and other annual roles retain the old scope.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,W=require('./report-generation-request'),H=require('./report-native-annual-reader'),prior=require('./report-annual-change-reader-v2'),copy=require('./report-native-annual-overview-context'),draft=require('./report-native-annual-reader-copy.json'),{generate}=require('./report-server-contract');
const opts={paidWholeNatalContext:true,enforceBuyerRoute:true},ID='year_2027',KEY='sourceOwnedNativeAnnualChangeReader';
const oldText=p=>[draft[p.annualGod].opening+(p.exactNatalRepeatRefs.length?' 태어난 때의 풀이에도 같은 의미가 있어, 올해에만 나타나는 뜻은 아닙니다.':''),draft[p.annualGod].scene,(p.verifiedKstSeason?'사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다.':'사주에서 2027년은 입춘부터 이듬해 입춘 직전까지를 뜻합니다.')+' 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다.'].join('\n\n');
(async()=>{let actual=0,negative=0,resume=0,fallback=0,scope=0;
for(const name of ['money94entp','work62','stress86','isfp','money']){
 const special=name==='isfp',fixture=special?null:require('./qa-authored-'+name+'-full-rehearsal');
 const x=special?await require('./qa-normal-native-mbti-comparison-rehearsal').run(false,true,false,[]):await fixture.rehearse(),input=special?x.input:fixture.INPUT;
 A.equal(x.result.status,'ready');A.equal(x.actualModelCalls??x.network,0);
 let idx=0,saved=0,seen=0,canonical=null,old=null;
 await A.rejects(generate(input,p=>{
  if(p.stage==='synthesis')throw Error('EXPECTED_SYNTHESIS');
  const batch=x.checkpoints[idx++];A.deepEqual(p.requestedSections,batch.ids);
  if(p.requestedSections.includes(ID)){
   seen++;const c=W.compile(p),task=c.task.chapters[ID].topics.change,proof=task[KEY],base=prior.build(p.facts,task,c.source);
   A(proof);A.deepEqual(H.build(p.facts,task,c.source),proof);old=oldText(base);canonical=copy.copyFor(base);
   const s=batch.sections.find(y=>y.id===ID),i=s.bodyTopics.indexOf('change');
   A.equal(s.body[i],canonical||old);A.deepEqual(require('./report-source-ledger').usedPaths(s,'change'),proof.sourceRefs);
   A.deepEqual(proof.sourceRefs,base.sourceRefs);A.equal(proof.limit,base.limit);A.equal(proof.condition,base.condition);
   A.equal(proof.additionalPaidTopic,false);A.equal(proof.saleApproved,false);
   if(name==='money'){A.equal(canonical,null);fallback++}
   else {
    A(canonical);A.notEqual(canonical,old);A(!canonical.includes(draft[base.annualGod].scene));A(canonical.includes('올해 처음 생긴 뜻은 아닙니다.'));
    for(const mutate of [q=>q.exactNatalRepeatRefs=[],q=>q.exactNatalRepeatRefs.push('natal.day.stem'),q=>q.verifiedKstSeason=null,q=>q.additionalPaidTopic=true,q=>q.saleApproved=true,q=>q.noEventPrediction=false,q=>q.sourceRefs=['annual.stem'],q=>q.kind='other',q=>q.annualGod='비견']){const q=structuredClone(base);mutate(q);A.equal(copy.copyFor(q),null);scope++;}
    const expectedName=name==='money94entp'?'2027년에 다시 나온 주제: 일의 마무리':name==='stress86'?'2027년에 다시 나온 주제: 뜻밖의 부탁':null;if(expectedName){A.equal(s.title,expectedName);A.equal(s.keyJudgment,'태어난 때의 풀이에도 같은 의미가 나옵니다.');}
   }
  }
  return {sections:structuredClone(batch.sections)};
 },()=>{},()=>{saved++},[],opts),/EXPECTED_SYNTHESIS/);
 A.equal(seen,1);A.equal(idx,saved);actual++;
 let calls=0;await A.rejects(generate(input,p=>{calls++;A.equal(p.stage,'synthesis');throw Error('EXPECTED_SYNTHESIS')},()=>{},()=>{},x.checkpoints,opts),/EXPECTED_SYNTHESIS/);A.equal(calls,1);resume++;
 if(!canonical)continue;
 for(const mutate of [s=>s.body[0]=old,s=>s.body[0]+=' 다른 해석',s=>s.bodyLabels[0]+=' 다른 제목',s=>s.evidence[0]+=' 다른 근거']){
  const cp=structuredClone(x.checkpoints);mutate(cp.flatMap(b=>b.sections).find(s=>s.id===ID));calls=0;
  await A.rejects(generate(input,()=>{calls++;throw Error('UNEXPECTED_CALLBACK')},()=>{},()=>{},cp,opts),/NATIVE_ANNUAL|QA resume factual mismatch|invalid report structure|factually inconsistent report data/);A.equal(calls,0);negative++;
 }
}
console.log(JSON.stringify({actual,resume,negative,scope,fallback,actualProviderCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});
