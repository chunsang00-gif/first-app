'use strict';
// Independent actual normal full reader verification. Exact ordinary header
// is sufficient for subtitle only after validated delivery and canonical
// browser source guard; old generic header path and all existing dimension
// projections are unchanged. No payment, provider or sale.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const H=require('./report-native-mbti-header-view'),C=require('./report-native-mbti-reader-copy'),D=require('./report-native-mbti-money-context-view');
const oldTitle='입력한 성격 유형과 출생 풀이',oldJudgment='직접 입력한 선호와 출생 풀이의 전통적인 뜻은 별개의 자료입니다.';
const select=r=>r.sections.find(s=>s.id==='mbti_contradiction');
const files=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
function runtime(){
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const f of files)vm.runInNewContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
 assert(window.REPORT_NATIVE_MBTI_READER_COPY&&window.REPORT_NATIVE_MBTI_HEADER_VIEW);
 function render(r){const raw=JSON.stringify(r);freeze(r);const gate=window.REPORT_RENDERER.render(r,target),html=window.REPORT_READER_EXPORT.build(r);assert(gate.pass&&gate.structuralPass&&!gate.customerSaleApproved);assert.equal(gate.scopeVerification,'verified-delivery-contract');assert.equal(JSON.stringify(r),raw);return {gate,live:target.innerHTML,html};}
 return {reader:window.REPORT_READER_EXPORT,render,guard:window.REPORT_NATIVE_MBTI_HEADER_VIEW};
}
(async()=>{
 assert.equal(process.env.NODE_ENV,'test');assert(!Object.keys(process.env).some(k=>/^(OPENAI|TOSS|REPORT_MODEL|RENDER)/.test(k)));
 const {reader,render,guard}=runtime(),results=[];let all=0,newRows=0,oldRows=0,neg=0;
 for(const name of ['money','money00','money64','money90','money94entp','pressure','stress86','work62']){
  const r0=await require('./qa-authored-'+name+'-full-rehearsal').rehearse(),r=r0.result.report,s=select(r),expected=!['pressure','stress86'].includes(name);
  assert.equal(r0.result.status,'ready');assert.equal(r0.actualModelCalls,0);assert.equal(r0.merchantCalls,0);assert.equal(r0.saleApproved,false);
  assert.equal(H.verified(s,r),expected);assert.equal(guard.verified(s,r),expected);
  const baseline=structuredClone(r),legacy=select(baseline);legacy.title=oldTitle;legacy.keyJudgment=oldJudgment;
  const previous=reader.mbtiReaderProjections(legacy,baseline),now=reader.mbtiReaderProjections(s,r);
  assert.equal(JSON.stringify(now),JSON.stringify(previous),name+' existing exact dimension projections changed');
  const raw=JSON.stringify(r),out=render(r);assert.equal(JSON.stringify(r),raw);
  const context=D.project(s,r);
  assert.equal(Boolean(context),['money','money94entp'].includes(name),name+' exact contextual eligibility');
  if(context){assert.equal(context.title,'함께 쓰는 돈이라면 누구와 상의할까');assert.equal(context.keyJudgment,'돈을 비교하는 관점과 함께 부담하기로 한 비용은 따로 살펴볼 수 있습니다.');}
  const header='<h3 class="report-chapter-subtitle">'+(context?.title||s.title)+'</h3>',subtitle=reader.verifiedChapterSubtitle(s,r,out.gate);
  assert.equal(subtitle,expected?header:'');for(const x of [out.live,out.html]){
   assert.equal(x.includes(header),expected);assert(x.includes('<h2>사주와 MBTI</h2>'));
   for(const b of now)assert(x.includes(reader.readerParagraphHtml(b.text,b.label,true)),name+' projection not actually rendered');
   if(context){
    assert(x.includes(context.keyJudgment));assert(x.includes(reader.readerParagraphHtml(context.projection.text,context.projection.label,true)));
    assert(!x.includes(s.body[0]));
   }
  }
  if(expected)assert.deepEqual(r.meta.deliveryContract.chapters.find(c=>c.id===s.id).allowedTopicIds,['agreement','information','judgment','energy','planning']);
  if(expected){
   const role=H.chartRole(r.meta.chart.day[0],r.meta.chart.month[0]);assert.deepEqual({title:s.title,keyJudgment:s.keyJudgment},C.headerFor(r.meta.mbti,role));
   for(const edit of [
    (p,x)=>x.title+='!',(p,x)=>x.keyJudgment+='!',(p,x)=>x.evidence[0]+='!',(p,x)=>x.body[0]+='!',(p,x)=>x.bodyLabels[0]+='!',
    (p,x)=>p.meta.chart.day=p.meta.chart.day[0]==='甲'?'乙丑':'甲子',(p,x)=>p.meta.mbti='INTJ',(p,x)=>p.meta.targetYear=2028,
    (p,x)=>p.meta.deliveryContract.chapters.find(c=>c.id===x.id).allowedTopicIds.push('difference'),
    (p,x)=>p.meta.deliveryContract.actualTopicCount++,(p,x)=>p.meta.deliveryContract.valueDisclosure.frameworkComparisonTopicIds.push('mbti_contradiction.difference')
   ]){const p=structuredClone(r),x=select(p);edit(p,x);assert.equal(reader.mbtiReaderProjections(x,p).length,0);assert.equal(reader.verifiedChapterSubtitle(x,p,out.gate),'');neg++;}
   for(const gate of [null,{pass:false,structuralPass:true,scopeVerification:'verified-delivery-contract'},{pass:true,structuralPass:false,scopeVerification:'verified-delivery-contract'},{pass:true,structuralPass:true,scopeVerification:'unverified'}]){assert.equal(reader.verifiedChapterSubtitle(s,r,gate),'');neg++;}
   newRows+=now.length;
  }else oldRows+=now.length;
  all+=now.length;results.push({name,nativeHeader:expected,projected:now.length});
 }
 assert.equal(all,16);assert.equal(newRows,14);assert.equal(oldRows,2);assert.equal(neg,90);
 console.log(JSON.stringify({status:'pass',actualWhole:results.length,rows:results,allExistingProjected:all,newNativeHeaderProjected:newRows,oldGenericProjected:oldRows,negativeControls:neg,rawImmutable:true,actualProviderCalls:0,merchantCalls:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
