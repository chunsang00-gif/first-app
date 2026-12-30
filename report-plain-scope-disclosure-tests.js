'use strict';
// Actual ordinary report display-only scope verification; never calls a provider.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto');
const root=__dirname,read=f=>fs.readFileSync(path.join(root,f),'utf8');
const req=f=>require(path.join(root,f));
const copy=[
 ['작성 수는 기존 무료 설계와 비교한 새 유료 가치의 검증 결과가 아닙니다.','위 숫자는 전체 풀이 항목 수입니다. 무료 풀이와 일부 내용이 겹치므로 모두 새로운 유료 해석이라는 뜻은 아닙니다.'],
 ['무료 해석 근거와 겹침','무료 풀이와 근거 일부가 겹치는 항목'],
 ['직접 입력한 MBTI 선호만 설명','입력하신 MBTI 선호만 설명한 항목'],
 ['사주와 입력 MBTI 비교','사주와 입력하신 MBTI를 비교한 항목'],
 ['출생 계산에도 있는 역할을 2027년에도 사용','출생 풀이에 나온 역할을 2027년에도 적용한 항목'],
 ['출생 계산에도 있는 관계를 2027년에도 사용','출생 풀이에 나온 관계를 2027년에도 적용한 항목'],
 ['다른 본문과 같은 두 전통 분류를 2027년에도 사용','다른 장에서 다룬 두 전통 분류를 2027년 풀이에도 적용한 항목'],
 ['기본 풀이 초안의 근거와 겹침','기본 풀이 초안과 근거 일부가 겹치는 항목'],
 ['무료 풀이 및 직접 입력한 선호가 포함될 수 있습니다.','무료 풀이와 겹치는 근거 또는 입력하신 선호에 관한 설명이 포함될 수 있습니다.'],
 ['기본 풀이 초안과 겹치는 근거 및 직접 입력한 선호가 포함될 수 있습니다.','기본 풀이 초안과 겹치는 근거 또는 입력하신 선호에 관한 설명이 포함될 수 있습니다.'],
 ['같은 항목이 중복 분류될 수 있습니다. 새로운 유료 풀이의 수나 검수 승인을 뜻하지 않습니다.','한 항목이 여러 분류에 들어갈 수 있으므로 숫자를 합치면 실제 항목 수와 다를 수 있습니다. 이 숫자는 별도의 유료 해석 가치나 검수 승인이 확인되었다는 뜻이 아닙니다.']
];
function render(report){
 const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}}};
 const c=vm.createContext({window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()});
 for(const f of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-validator.js','report-renderer.js'])vm.runInContext(read(f),c);
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const before=JSON.stringify(report),gate=window.REPORT_RENDERER.render(report,target),offline=window.REPORT_READER_EXPORT.build(report);
 assert.equal(JSON.stringify(report),before);
 return {gate,online:target.innerHTML,offline,window,c};
}
const fields=['knownPublicSourceOverlap','selfReportedOnly','frameworkComparison','annualRoleAlreadyNatal','annualPairAlreadyNatal','sameNatalPairAlreadyDelivered'];
const labels=[...copy.slice(1,7).map(p=>p[1])];
function disclosure(html){const m=html.match(/<details class="report-scope-details">([\s\S]*?)<\/details>/);assert(m);return m[1];}
(async()=>{
 const {run}=req('qa-normal-domain-kst-rehearsal.js'),coverage=req('report-product-coverage');
 let reports=0,negative=0,candidateControls=0;
 for(const kst of [false,true])for(const reverse of [false,true])for(const baseline of [false,true]){
  const {result,network,input}=await run(reverse,kst,baseline);assert.equal(network,0);assert.equal(result.status,'ready');
  const report=result.report,d=report.meta.deliveryContract.valueDisclosure,ids=report.sections.flatMap(s=>s.bodyTopics.map(t=>s.id+'.'+t));
  const next=render(report);
  assert.equal(next.gate.pass,true);assert.equal(next.gate.customerSaleApproved,false);
  assert.equal(next.gate.scopeVerification,'verified-delivery-contract');
  // Only literal display copy changes; no other HTML/bodies/counts/receipts.
  for(const key of ['online','offline']){
   assert(next[key].includes('별도의 유료 풀이로서의 가치와 검수 승인은 아직 확인되지 않았습니다.'));assert(next[key].includes('전체 '+d.topicCount+'개 중 무료 풀이와 일부 근거가 겹치는 항목은 '+d.knownPublicSourceOverlapTopicCount+'개입니다.'));
   assert(!next[key].includes(copy[0][0]));
   const text=disclosure(next[key]);
   for(const [i,f] of fields.entries()){
    const n=d[f+'TopicCount']||0;
    assert(text.includes('<li>'+labels[i]+' '+n+'개</li>'),f);
   }
   assert(text.includes('한 항목이 여러 분류에 들어갈 수 있어 숫자를 더하면 전체 항목 수와 다를 수 있습니다.'));
   assert(text.includes('<summary>풀이 범위와 겹치는 항목 자세히 보기</summary>'));
  }
  const direct=vm.runInContext('window.REPORT_READER_EXPORT.valueDisclosureText('+JSON.stringify(d)+',"delivered",'+ids.length+',new Set('+JSON.stringify(ids)+'))',next.c);
  for(const [i,f] of fields.entries()){const n=d[f+'TopicCount']||0;if(n)assert(direct.includes(labels[i]+' '+n+'개'));else assert(!direct.includes(labels[i]));}assert(direct.includes('검수 승인이 확인되었다는 뜻이 아닙니다.'));
  const fallback=copy[8][1];
  for(const mutate of [v=>v.independentPaidValueApproved=true,v=>v.topicCount++,v=>v.knownPublicSourceOverlapTopicCount++,v=>v.selfReportedOnlyTopicIds.push('money.fake'),v=>v.scope='candidate']){
   const bad=structuredClone(d);mutate(bad);
   // run in actual VM realm for Set instanceof check
   const code=JSON.stringify(bad),keys=JSON.stringify(ids);
   const returned=vm.runInContext('window.REPORT_READER_EXPORT.valueDisclosureText('+code+',"delivered",'+ids.length+',new Set('+keys+'))',next.c);
   // Run in the same VM realm as the original validator, with a genuine Set.
   assert.equal(returned,fallback);
   assert.equal(next.window.REPORT_VALIDATOR.validateValueDisclosure(bad,'delivered',ids),false);
   negative++;
  }
  // Candidate-only sidecar is still drawn from the actual calculated plan,
  // never from fabricated delivered topics or purchase approval.
  const planned=coverage.calculate(input);assert.equal(planned.status,'ready');
  const allowed=planned.estimate.chapters.flatMap(ch=>ch.eligibleTopics.map(t=>ch.id+'.'+t.id));
  const candidate=planned.valueDisclosure;assert.equal(candidate.topicCount,allowed.length);
  const candidateText=vm.runInContext('window.REPORT_READER_EXPORT.valueDisclosureText('+JSON.stringify(candidate)+',"candidate",'+allowed.length+',new Set('+JSON.stringify(allowed)+'))',next.c);
  for(const [i,f] of fields.entries()){
   const n=candidate[f+'TopicCount']||0, label=i===0?copy[7][1]:labels[i];
   if(n)assert(candidateText.includes(label+' '+n+'개'),f);else assert(!candidateText.includes(label),f);
  }
  assert(candidateText.includes('검수 승인이 확인되었다는 뜻이 아닙니다.'));
  assert(!candidateText.includes('무료 풀이와 근거 일부가 겹치는 항목'));
  const bad=structuredClone(candidate);bad.independentPaidValueApproved=true;
  const returned=vm.runInContext('window.REPORT_READER_EXPORT.valueDisclosureText('+JSON.stringify(bad)+',"candidate",'+allowed.length+',new Set('+JSON.stringify(allowed)+'))',next.c);
  assert.equal(returned,copy[9][1]);candidateControls++;
  reports++;
 }
 console.log(JSON.stringify({reports,negative,candidateControls,actualModelCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});
