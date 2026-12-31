'use strict';const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const win={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}}};
const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
const vmctx=vm.createContext({window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{warn(){}},requestAnimationFrame:fn=>fn()});
for(const f of Array.from(fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g),x=>x[1]).filter(f=>/^(?:report-native-|report-mbti-reflection-receipt-proof\.js$|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(f)))vm.runInContext(fs.readFileSync(f,'utf8'),vmctx);
const fixture=require('./qa-whole-reader-language-fixture.json');A(fixture.synthetic&&fixture.provider===0&&fixture.merchant===0);const rows=fixture.reports,d={first:{report:rows[0]},second:{report:rows[1]}},female=rows[2],money=rows[3];
const opener='주말 행사 준비를 함께하자는 제안을 받았다고 해 보겠습니다.';
for(const [i,r] of rows.entries()){
 const snapshot=JSON.stringify(r);const gate=win.REPORT_VALIDATOR.validate(r);A(gate.pass&&gate.structuralPass);
 const live=win.REPORT_RENDERER.render(r,target),saved=win.REPORT_READER_EXPORT.build(r);if(i===3){const hash=x=>crypto.createHash('sha256').update(x).digest('hex');A.equal(hash(target.innerHTML),fixture.archivePreviousLiveSha256);A.equal(hash(saved),fixture.archivePreviousSavedSha256);}
 A(live.pass&&live.structuralPass);A.equal(JSON.stringify(r),snapshot);
 for(const out of [target.innerHTML,saved]){
  if(i!==3)A(out.includes(opener),'Missing natural MBTI '+i);
  if(i!==3)A(!out.replace(/<details\b[^>]*>[\s\S]*?<\/details>/g,'').includes('지인이 주말 행사 준비를 같이하자고 했다고 해 볼까요.'),'Raw opener remains '+i);
  if(i===2){A(out.includes('새로 배운 내용을 충분히 이해하지 못한 채'));A(!out.includes('기준이 비기 쉽다'))}
  if(i<2){for(const p of r.sections.find(s=>s.id==='mbti_contradiction').body[1].split('\n\n'))A(out.includes(p));}
 }
}
console.log('actual reader 4x live+saved pass; raw immutable');
const section=(r,id)=>r.sections.find(s=>s.id===id),gate=r=>win.REPORT_VALIDATOR.validate(r);
const core=r=>win.REPORT_READER_EXPORT.nativeHourRoleFamilyProjection(section(r,'saju_core'),r,gate(r));
const mb=r=>win.REPORT_READER_EXPORT.mbtiReaderProjections(section(r,'mbti_contradiction'),r).filter(p=>p.index===0&&p.text.startsWith(opener));
A(core(female)?.text.includes('새로 배운 내용을 충분히 이해하지 못한 채'));
for(const op of [
 r=>section(r,'saju_core').body[0]+=' 틀린 내용',r=>section(r,'saju_core').bodyLabels[0]='변조',r=>section(r,'saju_core').evidence[0]=section(r,'saju_core').evidence[0].replace('natal.hour.hidden.癸','natal.day.hidden.癸'),
 r=>r.meta.chart.hour='己巳',r=>r.meta.chart.month='癸巳',r=>r.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds.push('saju_core.temperament'),r=>r.meta.readerDecision='전혀 다른 질문입니다.',r=>r.meta.deliveryContract.saleApproved=true
 ]){const x=structuredClone(female);op(x);A(!core(x)?.text?.includes('새로 배운 내용을 충분히 이해하지 못한 채'),op.toString());}
for(const src of [d.first.report,female])for(const op of [
 r=>section(r,'mbti_contradiction').body[0]+=' 변조',r=>section(r,'mbti_contradiction').title='변조',r=>section(r,'mbti_contradiction').bodyLabels[0]='변조',
 r=>section(r,'mbti_contradiction').evidence[0]=section(r,'mbti_contradiction').evidence[0].replace('person.mbti','person.name'),
 r=>r.meta.chart.month='癸巳',r=>r.meta.mbti='ENTP',r=>r.meta.readerDecision='전혀 다른 고민입니다.',r=>r.meta.deliveryContract.saleApproved=true
 ]){const x=structuredClone(src);op(x);A.equal(mb(x).length,0);}
for(const op of [r=>r.meta.deliveryContract.reflectionAdmission.markerIdentity='0'.repeat(64),r=>r.meta.deliveryContract.reflectionAdmission.context.commonTiming='open',r=>section(r,'mbti_contradiction').body[1]+=' 조작']){
 const x=structuredClone(d.first.report);op(x);A.equal(mb(x).length,0);}
A.equal(mb(money).length,0);
console.log('27 negative controls PASS; archived money90 retained');
const coherentSwap=(r,id,i,j)=>{const s=section(r,id);for(const key of ['bodyTopics','body','bodyLabels','evidence'])[s[key][i],s[key][j]]=[s[key][j],s[key][i]];const ch=r.meta.deliveryContract.chapters.find(c=>c.id===id);ch.deliveredTopicIds=s.bodyTopics.slice()};
for(const op of [
 r=>coherentSwap(r,'saju_core',0,1),
 r=>r.meta.chart.hour='乙未',
 r=>r.meta.chart.hour='丁酉',
 r=>r.meta.chart.year='甲辰',
 r=>r.meta.deliveryContract.valueDisclosure.sameNatalPairAlreadyDeliveredTopicIds.push('saju_core.temperament'),
 r=>delete r.meta.deliveryContract,
]){const x=structuredClone(female);op(x);A(!core(x)?.text?.includes('새로 배운 내용을 충분히 이해하지 못한 채'),op.toString());}
for(const op of [
 r=>coherentSwap(r,'mbti_contradiction',0,1),
 r=>{delete r.meta.versions.reflectionAdmission;delete r.meta.deliveryContract.reflectionAdmission},
 r=>delete r.meta.deliveryContract.reflectionAdmission,
 r=>delete r.meta.versions.reflectionAdmission,
 r=>r.meta.deliveryContract.reflectionAdmission.authenticatedPaidReceipt=true,
 r=>r.meta.deliveryContract.reflectionAdmission.independentPaidValueApproved=true,
 r=>r.meta.deliveryContract.valueDisclosure.frameworkComparisonTopicIds=[],
 r=>r.meta.chart.hour='丁巳',
]){const x=structuredClone(d.first.report);op(x);A.equal(mb(x).length,0);}
console.log('14 independent additional source/order/receipt controls PASS');
// Valid change of an unrelated legal month: hour pair unchanged and not
// made public; projection must still work, but month-dependent key judgment
// must not be inferred from prior native source.
const independent=structuredClone(female);independent.meta.chart.month='壬午';
A(core(independent)?.text.includes('새로 배운 내용을 충분히 이해하지 못한 채'));A.equal(core(independent).keyJudgment,undefined);
console.log('Valid unrelated legal month remains source-only; changed key judgment refused');
