'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const files=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1]).filter(f=>/^(?:report-native-|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(f));
const fallback='무료 풀이와 겹치는 근거 또는 입력하신 선호에 관한 설명이 포함될 수 있습니다.';
const numeric=/무료 풀이와 일부 근거가 겹치는 항목은 \d+개입니다\./;
const freeFold='기존 무료 설계의 출생월 설명 · 별도 유료 가치로 보지 않음';
function render(r){
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const c=vm.createContext({window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()});
 for(const f of files)vm.runInContext(read(f),c,{filename:f});
 const snap=JSON.stringify(r),gate=window.REPORT_RENDERER.render(r,target),saved=window.REPORT_READER_EXPORT.build(r);
 A.equal(JSON.stringify(r),snap);
 return {gate,live:target.innerHTML,saved,disclosure(ids,value,scope){Object.assign(c,{ids,value,scope});return vm.runInContext('window.REPORT_READER_EXPORT.valueDisclosureText(value,scope,ids.length,new Set(ids))',c);}};
}
function assertCurrent(r,view){
 const v=r.meta.deliveryContract.valueDisclosure;
 A(view.gate.pass&&view.gate.scopeVerification==='verified-delivery-contract');
 for(const html of [view.live,view.saved])A(html.includes('무료 풀이와 일부 근거가 겹치는 항목은 '+v.knownPublicSourceOverlapTopicCount+'개입니다.'));
}
(async()=>{
 const x=await require('./qa-authored-money90-full-rehearsal').rehearse();
 A.equal(x.result.status,'ready');A.equal(x.actualModelCalls,0);A.equal(x.merchantCalls,0);
 const r=x.result.report,original=render(r),v=r.meta.deliveryContract.valueDisclosure;
 A(v.knownPublicSourceOverlapTopicIds.includes('saju_core.strength'));assertCurrent(r,original);
 let negatives=0;
 for(const ids of [[],v.knownPublicSourceOverlapTopicIds.filter(t=>t!=='saju_core.strength')]){
  const b=structuredClone(r),bv=b.meta.deliveryContract.valueDisclosure;bv.knownPublicSourceOverlapTopicIds=ids;bv.knownPublicSourceOverlapTopicCount=ids.length;
  A.deepEqual(b.sections,r.sections);
  const after=render(b);A.deepEqual(JSON.parse(JSON.stringify(after.gate)),JSON.parse(JSON.stringify(original.gate)));
  for(const html of [after.live,after.saved]){
   A(!numeric.test(html),'misleading numeric overlap remained');A(html.includes(fallback),'missing generic fallback');A(!html.includes('class="report-scope-reader"'),'inconsistent detailed classification displayed');
   A(html.includes(freeFold),'existing free month fold not visible');
  } negatives++;
 }
 // Old v1 and absent metadata remain readable; no new verified numerics or forced contract migration.
 const legacy=structuredClone(r),lv=legacy.meta.deliveryContract.valueDisclosure;lv.kind='report-value-disclosure-v1';
 delete lv.sameNatalPairAlreadyDeliveredTopicIds;delete lv.sameNatalPairAlreadyDeliveredTopicCount;delete lv.sameNatalPairPriorTopics;
 const old=render(legacy);A(old.gate.pass);A(old.live.includes('무료 풀이와 근거 일부가 겹치는 항목 '+lv.knownPublicSourceOverlapTopicCount+'개'));A(!numeric.test(old.live));
 const absent=structuredClone(r);delete absent.meta.deliveryContract.valueDisclosure;const av=render(absent);A(av.gate.pass);A(av.live.includes(fallback));
 // Existing v1 candidate supports independently valid subset with no mandatory delivered strength.
 const cv={...lv,scope:'candidate'};
 const ids=r.sections.flatMap(s=>s.bodyTopics.map(t=>s.id+'.'+t));
 A.equal(old.disclosure(ids,cv,'candidate').includes('기본 풀이 초안과 근거 일부가 겹치는 항목'),true);
 console.log(JSON.stringify({actual:1,negative:negatives,legacy:2,candidate:1,rawImmutable:true,gateUnchanged:true,provider:0,merchant:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
