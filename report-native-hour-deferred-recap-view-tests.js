'use strict';
// Actual existing ordinary deferred normal mock, not generated or paid
// provider prose. Independent Korean editorial copy; raw is immutable.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const paths=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
const esc=x=>x.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const sec=r=>r.sections.find(s=>s.id==='saju_core');
const known={
 hour:{label:'이해한 내용과 감당할 비용',text:'전통 사주에서는 매달 감당할 비용이 처음 접하는 내용을 이해하고 적용할 때 고려해야 할 조건이 된다고 풀이합니다.\n\n예를 들어 매달 수업료를 내는 외국어 강좌를 알아본다면, 수업 방식이 필요한 배움과 맞는지 설명을 읽어 볼 수 있습니다. 그 비용을 원하는 기간 동안 계속 감당할 수 있는지도 확인해야 합니다. 반대로 수업료를 낼 수 있어도 필요한 내용을 배울 수 있는지는 별도로 확인해야 합니다.\n\n이는 어떤 조건을 검토할지 설명하는 예이지 실제 수업 참여나 지출, 학습 결과를 확인한 내용은 아닙니다.'},
 recap:{label:'출생월 풀이: 새로운 방법 제안',text:'태어난 달의 겉글자와 중심 안쪽 글자에서는 모두 익숙한 방식을 바꾸거나 새로운 방법을 제안하는 뜻을 읽습니다. 같은 뜻이 반복되더라도 실제로 변화를 잘 만들거나 더 강한 성격을 가졌다는 뜻은 아닙니다. 기존 무료 풀이의 복습입니다.'}
};
function render(r,projection=true){
 const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const n of paths){let js=fs.readFileSync(__dirname+'/'+n,'utf8');if(!projection&&n==='report-readable-export.js')js=js.replace('function nativeHourRoleFamilyProjection(section,report,gate){','function nativeHourRoleFamilyProjection(section,report,gate){return null;');vm.runInNewContext(js,ctx,{filename:n});}
 const before=sha(r),gate=window.REPORT_RENDERER.render(r,target);A(gate.pass);const R=window.REPORT_READER_EXPORT,html=R.build(r);A.equal(sha(r),before);
 return {html,live:target.innerHTML,gate,project:(p=r,g=gate)=>R.nativeHourRoleFamilyProjection?.(sec(p),p,g)||null};
}
(async()=>{
 A.equal(process.env.NODE_ENV,'test');
 const {rehearse}=require('./qa-authored-money68-deferred-rehearsal'),a=require('./qa-authored-money68-deferred-manuscript.json'),x=await rehearse(a),r=x.result.report;
 A.equal(x.result.status,'ready');A.equal(x.calls,7);A.equal(x.checkpoints.length,6);A.equal(x.actualModelCalls,0);A.equal(x.merchantCalls,0);A.equal(x.saleApproved,false);
 A.equal(sha(r),'3acf70062eeac237bb6a15e3ad663fbf2d2ab8286d32dfc943cfcd2a91144f76');A.equal(sha(x.checkpoints),'a7edbe4d356268ef46c48005ca88579014005e8f122f9b40e66921e28446ff51');
 A.equal(r.meta.deliveryContract.actualChapterCount,7);A.equal(r.meta.deliveryContract.actualTopicCount,11);
 const s=sec(r),before=render(r,false),after=render(r),p=after.project();
 A(p,'RED: actual new ordinary hour text lacks approved source-native reader projection');
 A.equal(p.index,0);A.equal(p.label,known.hour.label);A.equal(p.text,known.hour.text);A(p.freeRecap);A.equal(p.freeRecap.index,1);A.equal(p.freeRecap.label,known.recap.label);A.equal(p.freeRecap.text,known.recap.text);
 for(const [original,updated] of [[before.html,after.html],[before.live,after.live]]){
  let expected=original;
  for(const i of [0,1]){
   const v=i===0?p:p.freeRecap,from='<h3 class="report-topic-heading">'+esc(s.bodyLabels[i])+'</h3><p>'+esc(s.body[i])+'</p>',to='<p><strong>'+esc(v.label)+'</strong><br><br>'+v.text.split('\n\n').map(esc).join('<br><br>')+'</p>';
   A(expected.includes(from));expected=expected.replace(from,to);
  }
  A.equal(updated,expected,'only two reviewed topic bodies/labels change');
  A(updated.includes('기존 무료 설계의 출생월 설명 · 별도 유료 가치로 보지 않음'));
  A(updated.includes('7개 장 · 세부 풀이 11개'));
  A(!updated.includes(esc(s.body[0]))&&!updated.includes(esc(s.body[1])));
 }
 const mutate=[
  r=>r.meta.chart.hour='丁辰',r=>r.meta.chart.hour='戊辰',r=>r.meta.chart.hour='丙寅',r=>r.meta.chart.hour=null,r=>r.meta.chart.day='戊午',r=>r.meta.chart.year='戊子',r=>r.meta.chart.month='癸酉',r=>r.meta.chart.unexpected='甲子',r=>r.meta.chart=Object.assign(Object.create({year:r.meta.chart.year}),{month:r.meta.chart.month,day:r.meta.chart.day,hour:r.meta.chart.hour}),r=>r.meta.targetYear=2028,
  r=>r.meta.readerDecision='금전 관리에 신경 쓸 점이 궁금합니다.',r=>r.meta.readerDecision='대출을 상환할지 적금을 유지할지 고민입니다.',
  r=>sec(r).body[0]+=' 실제 지출이 많습니다.',r=>sec(r).bodyLabels[0]='다른 풀이',r=>sec(r).evidence[0]=sec(r).evidence[0].replace('natal.hour.hidden.癸','natal.year.hidden.癸'),r=>sec(r).evidence[0]=sec(r).evidence[0].replace('癸 정재','癸 편재'),r=>sec(r).evidence[0]=sec(r).evidence[0].replace('제약하는','뒷받침하는'),r=>sec(r).evidence[0]=sec(r).evidence[0].replace('가상 상황','실제 상황'),r=>sec(r).evidence[0]+='!',r=>sec(r).evidence[0]=sec(r).evidence[0].replace('natal.hour.stem (시간 丙 편인); natal.hour.hidden.癸 (시지 癸 정재)','natal.hour.hidden.癸 (시지 癸 정재); natal.hour.stem (시간 丙 편인)'),
  r=>sec(r).body[1]+=' 더 강합니다.',r=>sec(r).bodyLabels[1]='유료 출생월 풀이',r=>sec(r).evidence[1]=sec(r).evidence[1].replace('natal.month.hidden.辛','natal.month.hidden.癸'),r=>sec(r).evidence[1]=sec(r).evidence[1].replace('辛 상관','辛 식신'),r=>sec(r).evidence[1]=sec(r).evidence[1].replace('복습입니다','새 해석입니다'),r=>r.sections.find(s=>s.id==='money').evidence[0]=r.sections.find(s=>s.id==='money').evidence[0].replace('natal.year.hidden.庚','natal.year.hidden.癸'),
  // Independently reproduced forged/empty/duplicate sources in the other
  // delivered topics must not qualify this exact new deferred reader family.
  r=>{const t=r.sections.find(s=>s.id==='money');t.evidence[0]=t.evidence[0].replace('natal.year.hidden.庚 (연지 庚 식신)','facts.syntheticUnknown')},
  r=>{const t=r.sections.find(s=>s.id==='money');t.evidence[0]=t.evidence[0].replace('natal.year.hidden.壬 (연지 壬 편재)','natal.year.hidden.庚 (연지 庚 식신)')},
  r=>{const t=r.sections.find(s=>s.id==='career');t.evidence[0]=t.evidence[0].replace(/^workstyle: .*? \/ 해석: /,'workstyle:  / 해석: ')},
  r=>{const t=r.sections.find(s=>s.id==='year_2027_career');t.evidence[0]=t.evidence[0].replace('丁 정인','丁 편재')},
  r=>{const t=r.sections.find(s=>s.id==='year_2027_career');t.evidence[0]=t.evidence[0].replace('2027년 천간 丁 정인','2026년 천간 丙 편인')},
  r=>{const t=r.sections.find(s=>s.id==='year_2027_career');t.evidence[0]=t.evidence[0].replace('丁 정인','丙 편인')},
  r=>{const t=r.sections.find(s=>s.id==='mbti_contradiction');t.evidence[0]=t.evidence[0].replace('natal.month.stem (월간 辛 상관)','person.mbti')},
  r=>{const t=r.sections.find(s=>s.id==='money');t.evidence[0]=t.evidence[0].replace('natal.year.hidden.庚 (연지 庚 식신)','person.mbti')},
  r=>{const t=r.sections.find(s=>s.id==='money');t.evidence[0]=t.evidence[0].replace('natal.year.hidden.庚 (연지 庚 식신)','facts.annualTenGods')},
  r=>r.meta.deliveryContract.actualTopicCount++,r=>r.meta.deliveryContract.chapters[0].deliveredTopicIds.reverse(),r=>r.meta.deliveryContract.chapters.find(s=>s.id==='relationship').allowedTopicIds=r.meta.deliveryContract.chapters.find(s=>s.id==='relationship').allowedTopicIds.filter(t=>t!=='conflict'),r=>r.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds.push('saju_core.temperament'),r=>r.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds=r.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds.filter(t=>t!=='saju_core.strength'),r=>r.meta.deliveryContract.valueDisclosure.sameNatalPairAlreadyDeliveredTopicIds.push('saju_core.temperament'),r=>r.meta.deliveryContract.saleApproved=true
 ];
 let negatives=0;for(const m of mutate){const copy=structuredClone(r);m(copy);A.equal(after.project(copy),null,'forged source/receipt/context may not display revised topic '+negatives);negatives++;}
 for(const gate of [{...after.gate,pass:false},{...after.gate,scopeVerification:'unverified'},{...after.gate,structuralPass:false},{...after.gate,customerSaleApproved:true}]){A.equal(after.project(r,gate),null);negatives++;}
 A.equal(sha(r),'3acf70062eeac237bb6a15e3ad663fbf2d2ab8286d32dfc943cfcd2a91144f76');
 console.log(JSON.stringify({actual:1,changedTopics:2,negative:negatives,rawImmutable:true,actualProvider:0,merchant:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
