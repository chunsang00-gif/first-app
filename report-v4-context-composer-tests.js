'use strict';
const assert=require('node:assert/strict');
const {rehearse}=require('./qa-authored-money-full-rehearsal');
const {binding,compose,renderCandidate}=require('./report-v4-context-composer');
const fs=require('node:fs'),vm=require('node:vm');
function actualRenderer(){
 const win={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const target={innerHTML:'',closest(){return null},querySelectorAll(){return []},querySelector(q){
  if(q==='#detail-money')return {insertAdjacentHTML(pos,html){
   assert.equal(pos,'beforebegin');
   const i=this.owner.innerHTML.indexOf('<section class="section detail-section tone-money" id="detail-money"');
   assert(i>=0);this.owner.innerHTML=this.owner.innerHTML.slice(0,i)+html+this.owner.innerHTML.slice(i);
  },owner:target};
  return null;
 }};
 const context={window:win,document:{body:{classList:{add(){}}}},console:{warn(){}},requestAnimationFrame:f=>f(),setTimeout(){}};
 for(const file of ['report-paid-reader-question-domain.js','report-validator.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-renderer.js'])
  vm.runInNewContext(fs.readFileSync(file,'utf8'),context);
 return {renderer:win.REPORT_RENDERER,target};
}
(async()=>{
 const m=await rehearse();assert.equal(m.actualModelCalls,0);const report=m.result.report;
 const b=binding(report);assert(b);const input={binding:b,criterion:'essentials',savings:'meets',repayment:'misses',review:{date:'2027-03-15',trigger:'loan-fee'}};
 const before=JSON.stringify(report),a=compose(report,input);assert(a);assert.equal(a.saleApproved,false);assert.equal(a.additionalPaidTopicCount,0);
 const decision=a.sections.find(x=>x.id==='decision');assert.deepEqual(decision.bodyTopics,['approach','followthrough']);assert.equal(a.sections[2].id,'decision');
 assert.match(decision.body[0],/적금 유지.*충족.*대출 상환.*미충족/);
 assert.match(decision.keyJudgment,/적금 유지만/);
 assert.match(decision.body[1],/2027년 3월 15일/);
 const reverse=compose(report,{...input,savings:'misses',repayment:'meets'});assert.match(reverse.sections[2].keyJudgment,/대출 상환만/);
 assert.equal(reverse.sections[2].body[1],decision.body[1]);
 const unknown=compose(report,{...input,savings:'unknown'});assert.match(unknown.sections[2].keyJudgment,/비교를 마칠 수 없습니다/);
 const both=compose(report,{...input,repayment:'meets'});assert.match(both.sections[2].keyJudgment,/두 선택 모두/);
 for(const bad of [null,{}, {...input,extra:1},{...input,savings:'<img>'},{...input,review:{...input.review,date:'2027-02-29'}},{...input,binding:{...b,reportSha256:'0'.repeat(64)}},{...input,criterion:'unknown'}])assert.equal(compose(report,bad),null);
 const second=await rehearse('authored',true);assert.equal(second.actualModelCalls,0);
 assert.equal(compose(second.result.report,input),null);
 const reordered=compose(second.result.report,{...input,binding:binding(second.result.report)});assert.deepEqual(reordered.sections[2].body,decision.body);
 const {renderer,target}=actualRenderer();const r=renderCandidate(renderer,report,target,input);assert(r.gate.pass&&r.candidate);assert.match(target.innerHTML,/id="v4-detail-decision"/);assert.match(target.innerHTML,/data-share-exclude/);assert.match(target.innerHTML,/판매 승인 전/);
 assert.equal(JSON.stringify(report),before);
 console.log('PASS V4 normal canonical report + separate decision chapter 2 candidate topics, reversed facts, missing/tamper, reversed prompt and actual renderer; provider 0');
})().catch(e=>{console.error(e);process.exitCode=1});
