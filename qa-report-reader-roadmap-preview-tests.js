'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {rehearse}=require('./qa-authored-money-full-rehearsal');
const {renderReaderRoadmapPreview}=require('./qa-report-reader-roadmap-preview');
const sample={method:'fixed-simple-interest-static-debt-locked-savings',comparisonAmountWon:10000000,accessibleCashWon:16000000,minimumReserveWon:6000000,termMonths:12,debtBalanceWon:15000000,debtAnnualBps:650,savingAnnualBps:400,savingTaxBps:1540,earlyRepayFeeWon:100000};
const options={enableReaderRoadmapPreview:true,moneyDecisionContext:sample,review:{date:'2027-03-15',criterion:'minimum-repayment-advantage-won',thresholdWon:200000}};
function env() {
 const handlers={},blobs=[];
 const win={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const doc={body:{classList:{add(){}}},getElementById(){return null},createElement(){return {click(){}}}};
 // Minimal DOM contract only: use actual rendered chapter markup as the
 // source of truth, and insert exactly at the existing money section close.
 const target={innerHTML:'',closest(){return null},querySelector(q){
  if(q==='#detail-money'){
   const match=target.innerHTML.match(/<section[^>]*id="detail-money"[^>]*>[\s\S]*?<\/section>/);
   return !match?null:{insertAdjacentHTML(position,html){assert.equal(position,'beforeend');const i=match.index+match[0].length-10;assert.equal(target.innerHTML.slice(i,i+10),'</section>');target.innerHTML=target.innerHTML.slice(0,i)+html+target.innerHTML.slice(i);}};
  }
  if(q==='#saveReadableReport'||q==='#saveReportForReview')return {addEventListener(event,fn){assert.equal(event,'click');handlers[q]=fn;}};
  return null;
 },querySelectorAll(){return []}};
 const sandbox={window:win,document:doc,console:{warn(){}},requestAnimationFrame:f=>f(),Blob,URL:{createObjectURL(b){blobs.push(b);return 'blob:qa';},revokeObjectURL(){}},setTimeout(){}};
 for(const fn of ['report-paid-reader-question-domain.js','report-validator.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-renderer.js'])vm.runInNewContext(fs.readFileSync(fn,'utf8'),sandbox,{filename:fn});
 return {win,target,handlers,blobs};
}
function run(report,opt,mode='wrapper'){
 const e=env();
 const gate=mode==='direct'?e.win.REPORT_RENDERER.render(report,e.target):renderReaderRoadmapPreview(e.win.REPORT_RENDERER,report,e.target,opt);
 return {...e,gate,html:e.target.innerHTML};
}
(async()=>{
 const m=await rehearse();assert.equal(m.result.status,'ready');assert.equal(m.actualModelCalls,0);assert.equal(m.merchantCalls,0);
 const report=m.result.report,before=JSON.stringify(report);
 const direct=run(report,undefined,'direct');assert(direct.gate.pass);
 const defaultRun=run(report);assert.equal(defaultRun.html,direct.html);
 const active=run(report,options);assert(active.gate.pass);
 assert.match(active.html,/data-share-exclude[^>]*>[\s\S]*?2027년 3월 15일/);
 assert.match(active.html,/211,600원/);assert.match(active.html,/5,900,000원/);assert.match(active.html,/6,000,000원/);
 assert.match(active.html,/매달 넣는 적금은 계산 대상이 아닙니다/);assert.match(active.html,/200,000원/);assert.match(active.html,/11,600원 기준 초과/);assert.match(active.html,/직접/);assert.match(active.html,/다시/);
 const aside=active.html.match(/<aside[^>]*class="reader-roadmap-preview"[^>]*>[\s\S]*?<\/aside>/)[0];
 assert.equal(active.html.replace(aside,''),direct.html);
 const money=active.html.match(/<section[^>]*id="detail-money"[^>]*>[\s\S]*?<\/section>/)[0];
 assert(money.includes(aside));
 const reverse=run(report,{...options,moneyDecisionContext:{...sample,debtAnnualBps:200}});
 assert.match(reverse.html,/238,400원/);assert.notEqual(reverse.html,active.html);
 const below=run(report,{...options,moneyDecisionContext:{...sample,earlyRepayFeeWon:123200}});assert.match(below.html,/188,400원/);assert.match(below.html,/11,600원 부족/);
 const equal=run(report,{...options,review:{...options.review,thresholdWon:211600}});assert.match(equal.html,/기준과 같음/);
 const reserve=run(report,{...options,review:{date:'2027-12-31',criterion:'minimum-accessible-reserve-won',thresholdWon:6000000}});
 assert.match(reserve.html,/2027년 12월 31일/);assert.match(reserve.html,/6,000,000원/);assert.match(reserve.html,/5,900,000원/);assert.match(reserve.html,/6,000,000원 \(기준과 같음\)/);assert.match(reserve.html,/5,900,000원 \(100,000원 부족\)/);
 const saving=run(report,{...options,review:{date:'2027-02-28',criterion:'minimum-savings-advantage-won',thresholdWon:200000}});
 assert.match(saving.html,/200,000원/);assert.notEqual(saving.html,active.html);
 const malformed=[
  undefined,null,{}, {...options,enableReaderRoadmapPreview:1},{...options,enableReaderRoadmapPreview:'true'},
  {...options,enableReaderRoadmapPreview:false},{...options,comparison:{repaymentMinusSavingsWon:999}},
  {...options,moneyDecisionContext:{...sample,debtAnnualBps:NaN}},{...options,moneyDecisionContext:{...sample,comparison:{}}}
 ];
 for(const date of ['2027-02-29','2027-02-30','2027-04-31','2027-13-01','2027-00-01','2027-01-00','2027-1-01','2027-01-01T00:00:00Z','2026-12-31','2028-01-01','<img onerror=alert(1)>'])malformed.push({...options,review:{...options.review,date}});
 for(const thresholdWon of [-1,0.1,NaN,Infinity,1e12+1,'200000'])malformed.push({...options,review:{...options.review,thresholdWon}});
 for(const criterion of ['unknown','<script>alert(1)</script>','',null])malformed.push({...options,review:{...options.review,criterion}});
 malformed.push({...options,review:{...options.review,extra:1}},{...options,review:{date:'2027-03-15',criterion:options.review.criterion}});
 for(const o of malformed)assert.equal(run(report,o).html,direct.html,'malformed context must never add preview');
 const bad=structuredClone(report);bad.sections=[];
 assert.equal(run(bad,options).html,run(bad,undefined,'direct').html);
 assert(!run(bad,options).gate.pass);
 const noMoney=structuredClone(report);noMoney.sections=noMoney.sections.filter(x=>x.id!=='money');
 const absent=run(noMoney,options);assert(!absent.html.includes('reader-roadmap-preview'));
 assert.equal(JSON.stringify(report),before);
 // Actual storage button handlers receive the canonical original report only.
 for(const action of ['#saveReadableReport','#saveReportForReview']) {
  direct.handlers[action]();active.handlers[action]();
  const expected=await direct.blobs.pop().text(),actual=await active.blobs.pop().text();
  assert.equal(actual,expected);assert(!actual.includes('reader-roadmap-preview'));assert(!actual.includes('211,600원'));
 }
 // Actual share exporter removes this marked private preview on cloned capture.
 assert.match(aside,/data-share-exclude/);assert.match(fs.readFileSync('share-export.js','utf8'),/clone\.querySelectorAll\('\[data-share-exclude\]/);
 console.log(JSON.stringify({status:'pass',normalMockedProviderAttempts:m.mockedProviderAttempts,actualModelCalls:m.actualModelCalls,merchantCalls:m.merchantCalls,renderer:'actual normal rehearsal + validator/renderer VM DOM contract',malformed:malformed.length,comparisonCases:6,saveCallbacksUnchanged:2,canonicalReportUnchanged:true}));
})().catch(e=>{console.error(e);process.exitCode=1;});
