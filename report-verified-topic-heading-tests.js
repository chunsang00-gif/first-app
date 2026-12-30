'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const script=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-validator.js','report-renderer.js'].map(f=>fs.readFileSync(f,'utf8'));
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(report){
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const context={window,console:{warn(){}},document:{body:{classList:{add(){}}},getElementById(){return null}},requestAnimationFrame:f=>f()};
 for(const s of script)vm.runInNewContext(s,context);
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const before=JSON.stringify(report),gate=window.REPORT_RENDERER.render(report,target),offline=window.REPORT_READER_EXPORT.build(report);
 assert.equal(JSON.stringify(report),before,'display must not mutate report');
 return {gate,online:target.innerHTML,offline,exp:window.REPORT_READER_EXPORT};
}
function block(html,id){
 const start=html.indexOf('id="'+id+'"');assert(start>=0,id);
 const end=html.slice(start+1).search(/id="(?:topic-|part-\d+-topic-)/);
 return end<0?html.slice(start):html.slice(start,start+1+end);
}
(async()=>{
 assert.equal(process.env.NODE_ENV,'test');
 const full=(await require('./qa-legacy-native-reader-scope').historical(()=>require('./qa-career-teamwork-v2-full-rehearsal').rehearse({reverse:false,summaryVariant:'all-dimensions',resumeBatches:[]}))).result.report;
 const {gate,online,offline,exp}=render(full);
 assert.equal(gate.pass,true);assert.equal(gate.scopeVerification,'verified-delivery-contract');assert.equal(gate.customerSaleApproved,false);
 let headings=0,projected=0;
 for(const [si,s] of full.sections.entries()){
  const core=exp.coreReaderProjection(s,full),annual=exp.annualDayReaderProjection(s,full),mbti=exp.mbtiReaderProjections(s,full),moneyContext=exp.mbtiMoneyContextProjection(s,full,gate);
  for(const [i,t] of s.bodyTopics.entries()){
   const projection=annual?.index===i?annual:moneyContext?.projection?.index===i?moneyContext.projection:mbti.find(p=>p.index===i);
   const alreadyProjected=core!==s||!!projection;
   const label=projection?.label||(core!==s?core.bodyLabels[i]:s.bodyLabels[i]);
   for(const [html,id] of [[online,'topic-'+s.id+'-'+i],[offline,'part-'+(si+1)+'-topic-'+(i+1)]]){
    const part=block(html,id),heading='<h3 class="report-topic-heading">'+escape(label)+'</h3>';
    if(alreadyProjected){assert(!part.includes(heading),'duplicate projected title');assert(part.includes('<strong>'+escape(label)+'</strong>'));}
    else {assert(part.includes(heading),'missing separate reader title: '+s.id+'.'+t);assert(part.indexOf(heading)<part.indexOf('<p>'));assert.equal(part.split(heading).length-1,1);assert(part.includes('<p>'+escape(s.body[i])+'</p>'));}
   }
   if(alreadyProjected)projected++;else headings++;
  }
 }
 assert.equal(headings+projected,14);
 // Missing receipts cannot promote arbitrary legacy labels into headings.
 const legacy=structuredClone(full);delete legacy.meta.deliveryContract;delete legacy.meta.versions.deliveryContract;
 const legacyView=render(legacy);assert(!legacyView.online.includes('class="report-topic-heading"'));assert(!legacyView.offline.includes('class="report-topic-heading"'));
 // Wrong receipt count remains fail-closed on live page and cannot add headings in export.
 const invalid=structuredClone(full);invalid.meta.deliveryContract.actualTopicCount++;
 const invalidView=render(invalid);assert.equal(invalidView.gate.pass,false);assert(!invalidView.online.includes('class="report-topic-heading"'));assert(!invalidView.offline.includes('class="report-topic-heading"'));
 // The label is not interpreted as markup; if gate rejects, no new live heading.
 const hostile=structuredClone(full),money=hostile.sections.find(s=>s.id==='money');
 money.bodyLabels[0]='<img src=x onerror=alert(1)> 돈';
 const unsafe=render(hostile);
 for(const html of [unsafe.online,unsafe.offline])assert(!html.includes('<img src=x onerror=alert(1)>'));
 if(unsafe.gate.pass)assert(unsafe.online.includes(escape(money.bodyLabels[0]))&&unsafe.offline.includes(escape(money.bodyLabels[0])));
 console.log(JSON.stringify({headings,projected,unchangedRaw:true,negativeControls:3,actualModelCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e);process.exitCode=1});
