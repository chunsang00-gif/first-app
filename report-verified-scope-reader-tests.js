'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const base=__dirname,read=(file,patched)=>{let code=fs.readFileSync(path.join(base,file),'utf8');if(!patched&&file==='report-readable-export.js'){const mark='function verifiedScopeDisclosureHtml(report,gate,topicCount,allowedIds,printable=false){';assert.equal(code.split(mark).length,2);code=code.replace(mark,mark+"return '';");}return code;};
const req=f=>require(path.join(base,f)),fields=['knownPublicSourceOverlap','selfReportedOnly','frameworkComparison','annualRoleAlreadyNatal','annualPairAlreadyNatal','sameNatalPairAlreadyDelivered'];
const labels=['무료 풀이와 근거 일부가 겹치는 항목','입력하신 MBTI 선호만 설명한 항목','사주와 입력하신 MBTI를 비교한 항목','출생 풀이에 나온 역할을 2027년에도 적용한 항목','출생 풀이에 나온 관계를 2027년에도 적용한 항목','다른 장에서 다룬 두 전통 분류를 2027년 풀이에도 적용한 항목'];
function render(report,patched){
 const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}}};
 const c=vm.createContext({window,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{...console,warn(){}},requestAnimationFrame:f=>f()});
 for(const f of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-readable-export.js','report-validator.js','report-renderer.js'])vm.runInContext(read(f,patched),c);
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const before=JSON.stringify(report),gate=window.REPORT_RENDERER.render(report,target),offline=window.REPORT_READER_EXPORT.build(report);
 assert.equal(JSON.stringify(report),before);
 return {gate,online:target.innerHTML,offline};
}
const view=/<div class="report-scope-reader">[\s\S]*?<\/details>(?:<div class="report-scope-print" hidden>[\s\S]*?<\/div>)?<\/div>/;
const old=/<p class="(?:meta|subtle)">위 숫자는 전체 풀이 항목 수입니다\.[\s\S]*?<\/p><p class="(?:meta|subtle) report-value-disclosure">[^<]*<\/p>/;
const style=/\.report-scope-reader\{font-size:15px[\s\S]*?@media print\{\.report-scope-details\{display:none\}\.report-scope-print\[hidden\]\{display:block!important\}\}/;
(async()=>{
 let count=0,neg=0,oldCount=0;
 for(const kst of [false,true])for(const reverse of [false,true])for(const baseline of [false,true]){
  const r=await req('qa-normal-domain-kst-rehearsal.js').run(reverse,kst,baseline);assert.equal(r.network,0);assert.equal(r.result.status,'ready');const report=r.result.report,d=report.meta.deliveryContract.valueDisclosure;
  const a=render(report,false),b=render(report,true);assert.deepEqual(JSON.parse(JSON.stringify(a.gate)),JSON.parse(JSON.stringify(b.gate)));assert.equal(b.gate.customerSaleApproved,false);
  for(const k of ['online','offline']){
   const v=b[k].match(view)?.[0];assert(v);const closed=v.split('<details')[0];
   assert(closed.includes('전체 '+d.topicCount+'개 중 무료 풀이와 일부 근거가 겹치는 항목은 '+d.knownPublicSourceOverlapTopicCount+'개입니다.'));
   assert(closed.includes('별도의 유료 풀이로서의 가치와 검수 승인은 아직 확인되지 않았습니다.'));
   assert(v.includes('<details class="report-scope-details"><summary>풀이 범위와 겹치는 항목 자세히 보기</summary>'));
   assert(!v.includes('aria-hidden')&&!v.includes('tabindex')&&!v.includes('onclick'));
   for(const [i,f] of fields.entries())assert(v.includes('<li>'+labels[i]+' '+d[f+'TopicCount']+'개</li>'));
   assert(v.includes('한 항목이 여러 분류에 들어갈 수 있어 숫자를 더하면 전체 항목 수와 다를 수 있습니다.'));
   if(k==='offline')assert(v.includes('class="report-scope-print" hidden'));
   assert.equal(b[k].replace(view,'<DISCLOSURE>').replace(style,''),a[k].replace(old,'<DISCLOSURE>'));
  }
  const legacy=structuredClone(report),lv=legacy.meta.deliveryContract.valueDisclosure;
  lv.kind='report-value-disclosure-v1';delete lv.sameNatalPairAlreadyDeliveredTopicIds;delete lv.sameNatalPairAlreadyDeliveredTopicCount;delete lv.sameNatalPairPriorTopics;
  assert.equal(JSON.stringify(render(legacy,true)),JSON.stringify(render(legacy,false)));oldCount++;
  for(const mutate of [v=>v.independentPaidValueApproved=true,v=>v.topicCount++,v=>v.knownPublicSourceOverlapTopicCount++,v=>v.selfReportedOnlyTopicIds.push('money.fake'),v=>v.scope='candidate',v=>v.extra='<script>alert(1)</script>']){
   const bad=structuredClone(report);mutate(bad.meta.deliveryContract.valueDisclosure);
   assert.equal(JSON.stringify(render(bad,true)),JSON.stringify(render(bad,false)));neg++;
  }

  count++;
 }
 console.log(JSON.stringify({actual:count,negative:neg,legacy:oldCount,rawImmutable:true,allOtherHtmlExact:true,browserVerified:false,provider:0,merchant:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
