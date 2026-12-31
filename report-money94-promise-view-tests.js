'use strict';const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const win={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
const ctx=vm.createContext({window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{warn(){}},requestAnimationFrame:f=>f()});
for(const f of Array.from(fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g),x=>x[1]).filter(f=>/^(?:report-native-|report-mbti-reflection-receipt-proof\.js$|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(f)))vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const r=require('./qa-money94-promise-actual.json'),before=JSON.stringify(r),g=win.REPORT_RENDERER.render(r,target),saved=win.REPORT_READER_EXPORT.build(r);
A(g.pass&&g.structuralPass);A.equal(JSON.stringify(r),before);
for(const h of [target.innerHTML,saved]){A(h.includes('반환 약속 자체를 바꾸고 싶다면 다시 합의해야 합니다.'),'Missing concise promise');A(h.includes('책을 다른 곳에서 구했더라도 기존 반납 날짜까지 저절로 바뀌지는 않습니다.'));A(!h.includes('반환일을 늦추거나 반환할 사람을 바꾸려면'));}
// Presentation-only: source topic must keep the original semantic heading
// and single paragraph (including its original blank-line spacing). Only
// the approved text inside that paragraph changes.
const rawRelationship=r.sections.find(s=>s.id==='relationship'),oldSentence='새 책을 구하면 함께 읽기로 한 계획은 이어 갈 수 있지만, 원래 빌린 책을 돌려주기로 한 날짜나 담당자가 저절로 달라지는 것은 아닙니다. 반환일을 늦추거나 반환할 사람을 바꾸려면 서로 다시 이야기를 나눠야 합니다.',newSentence='새 책을 구하면 함께 읽기로 한 계획은 이어 갈 수 있습니다. 다만 먼저 빌린 책을 일요일까지 돌려주기로 한 약속은 그대로입니다. 반환 약속 자체를 바꾸고 싶다면 다시 합의해야 합니다.';
const approved=rawRelationship.body[0].replace(oldSentence,newSentence),expectedTopic='<h3 class="report-topic-heading">'+rawRelationship.bodyLabels[0]+'</h3><p>'+approved+'</p>';
A.notEqual(approved,rawRelationship.body[0]);
for(const h of [target.innerHTML,saved])A(h.includes(expectedTopic),'promise reader heading+paragraph markup drift');
console.log('actual promise revised live/saved');
if(process.env.CAPTURE_READER==='1'){fs.writeFileSync('../new-live.html',target.innerHTML);fs.writeFileSync('../new-saved.html',saved);}
const gate=x=>win.REPORT_VALIDATOR.validate(x),sec=x=>x.sections.find(s=>s.id==='relationship'),project=x=>win.REPORT_READER_EXPORT.relationshipPromiseProjection(sec(x),x,gate(x));
A(project(r));A(win.REPORT_READER_EXPORT.promiseSummaryProjection(r,gate(r)));
for(const [idx,edit] of [
 x=>sec(x).body[0]+=' 변조',x=>sec(x).bodyLabels[0]='변조',x=>sec(x).title='변조',x=>sec(x).keyJudgment='변조',
 x=>sec(x).evidence[0]=sec(x).evidence[0].replace('natal.day.hidden.戊','natal.year.hidden.戊'),
 x=>sec(x).evidence[0]=sec(x).evidence[0].replace('戊를 돕는 방향','戊를 제약하는 방향'),
 x=>x.meta.chart.day='甲申',x=>x.meta.chart.day='乙亥',x=>x.meta.chart.month='乙亥',x=>x.meta.readerDecision='돈을 언제 벌까요?',
 x=>x.meta.deliveryContract.valueDisclosure.sameNatalPairAlreadyDeliveredTopicIds.push('relationship.closeness'),
 x=>x.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds.push('relationship.closeness'),
 x=>x.meta.deliveryContract.saleApproved=true].entries()){
 const y=structuredClone(r);edit(y);A.equal(project(y),null,"negative "+idx);A.equal(win.REPORT_READER_EXPORT.promiseSummaryProjection(y,gate(y)),null);
}
const other=structuredClone(r);other.finalJudgment.watchouts[0]='다른 요약';A.equal(win.REPORT_READER_EXPORT.promiseSummaryProjection(other,gate(other)),null);
const controls=require('./qa-whole-reader-language-fixture.json').reports;for(const x of controls)A.equal(project(x),null);
if(process.env.COMPARE_PREVIOUS==='1'){
 const w2={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}}};
 const c2=vm.createContext({window:w2,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{warn(){}},requestAnimationFrame:f=>f()});
 for(const f of Array.from(fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g),x=>x[1]).filter(f=>/^(?:report-native-|report-mbti-reflection-receipt-proof\.js$|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(f)))vm.runInContext(fs.readFileSync(f==='report-readable-export.js'?'../old-export.js':f==='report-renderer.js'?'../old-renderer.js':f,'utf8'),c2);
 for(const x of controls){const a=JSON.stringify(x);A(w2.REPORT_RENDERER.render(x,target).pass);const oldLive=target.innerHTML,oldSaved=w2.REPORT_READER_EXPORT.build(x);A(win.REPORT_RENDERER.render(x,target).pass);A.equal(target.innerHTML,oldLive);A.equal(win.REPORT_READER_EXPORT.build(x),oldSaved);A.equal(JSON.stringify(x),a);}
}
console.log('14 mutation controls + 4 prior archives pass (byte comparator optional)');
