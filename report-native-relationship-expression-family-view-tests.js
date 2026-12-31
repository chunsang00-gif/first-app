'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const paths=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
const esc=x=>x.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(x,input,patch){
 const r=x.result.report,target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}},window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:r.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}};

 const ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const n of paths){let script=fs.readFileSync(__dirname+'/'+n,'utf8');if(!patch&&n==='report-readable-export.js')script=script.replace('function relationshipExpressionFamilyProjection(section,report,gate){','function relationshipExpressionFamilyProjection(section,report,gate){return null;');vm.runInNewContext(script,ctx,{filename:n});}
 const snap=JSON.stringify(x),gate=window.REPORT_RENDERER.render(r,target);A(gate.pass);const html=window.REPORT_READER_EXPORT.build(r),section=r.sections.find(z=>z.id==='relationship');A.equal(JSON.stringify(x),snap);
 return {html,live:target.innerHTML,projection:window.REPORT_READER_EXPORT.relationshipExpressionFamilyProjection(section,r,gate),probe:(rr,g=gate)=>window.REPORT_READER_EXPORT.relationshipExpressionFamilyProjection(rr.sections.find(s=>s.id==='relationship'),rr,g),gate};
}
(async()=>{
 let actual=0,negative=0,unchanged=0;const texts=[];
 for(const name of ['money64','money94entp']){
  const M=require('./qa-authored-'+name+'-full-rehearsal'),x=name==='money64'?await M.rehearseExpressionFamily():await M.rehearse(),input=x.fixture??M.INPUT,r=x.result.report,section=r.sections.find(s=>s.id==='relationship'),now=render(x,input,true),v=now.projection;
  A.equal(x.result.status,'ready');A.equal(x.actualModelCalls,0);A.equal(x.merchantCalls,0);A(v);
  A.equal(r.meta.deliveryContract.actualTopicCount,name==='money64'?13:14);
  A(v.text.includes(name==='money64'?'다큐멘터리':'집 근처에서 식사'));texts.push(v.text);
  const old=render(x,input,false);A.equal(old.projection,null);A(now.projection);
  for(const [before,after] of [[old.html,now.html],[old.live,now.live]]){
   const previous='<h3 class="report-topic-heading">'+esc(section.bodyLabels[v.index])+'</h3><p>'+esc(section.body[v.index])+'</p>';
   const next='<p><strong>'+esc(v.label)+'</strong><br><br>'+v.text.split('\n\n').map(esc).join('<br><br>')+'</p>';
   A(before.includes(previous));A.equal(after,before.replace(previous,next));
  }
  if(process.argv.includes('--artifacts')){
   fs.writeFileSync('../relation-wire1940-'+name+'-before.html',old.html);fs.writeFileSync('../relation-wire1940-'+name+'-after.html',now.html);
   fs.writeFileSync('../relation-wire1940-'+name+'-before-live.html',old.live);fs.writeFileSync('../relation-wire1940-'+name+'-after-live.html',now.live);
  }
  for(const f of [
   z=>z.report.meta.chart.day='甲寅',z=>z.report.meta.chart.day='丙子',z=>z.report.meta.chart.year='甲子',
   z=>{z.report.meta.chart.month=name==='money64'?'戊辰':'癸未';z.report.meta.chart.hour=name==='money64'?'乙卯':'丁亥';},
   z=>z.report.meta.deliveryContract.saleApproved=true,z=>z.report.meta.deliveryContract.actualTopicCount++,
   z=>z.report.meta.deliveryContract.valueDisclosure.knownPublicSourceOverlapTopicIds.push('relationship.expression'),
   z=>z.report.meta.deliveryContract.chapters.find(s=>s.id==='relationship').deliveredTopicIds.reverse(),
   z=>z.report.sections.find(s=>s.id==='relationship').body[v.index]+=' 다른 문장',
   z=>z.report.sections.find(s=>s.id==='relationship').evidence[v.index]=z.report.sections.find(s=>s.id==='relationship').evidence[v.index].replace('식신','상관'),
   z=>{const s=z.report.sections.find(s=>s.id==='relationship'),e=s.evidence[v.index],refs=e.split(' / 해석: ')[0].slice('expression: '.length).split('; ');s.evidence[v.index]='expression: '+refs.reverse().join('; ')+' / 해석: '+e.split(' / 해석: ')[1];},
   z=>z.report.sections.find(s=>s.id==='relationship').bodyLabels[v.index]='다른 제목',
   z=>z.report.sections.find(s=>s.id==='relationship').body[0]+=' 변조',z=>z.report.sections.find(s=>s.id==='relationship').evidence[0]+=' 변조'
  ]){const bad=structuredClone(x.result);f(bad);A.equal(now.probe(bad.report),null,'mutation '+negative);negative++;}
  for(const badGate of [{...now.gate,pass:false},{...now.gate,structuralPass:false},{...now.gate,scopeVerification:'unverified'},{...now.gate,customerSaleApproved:true}]){A.equal(now.probe(r,badGate),null);negative++;}
  actual++;
 }
 A.notEqual(texts[0],texts[1]);
 for(const n of ['money64','money00','money90','work62']){
  const M=require('./qa-authored-'+n+'-full-rehearsal'),x=await M.rehearse();const a=render(x,x.fixture??M.INPUT,false),b=render(x,x.fixture??M.INPUT,true);A.equal(b.projection,null);A.equal(a.html,b.html);A.equal(a.live,b.live);unchanged++;
 }
 console.log(JSON.stringify({actual,negative,unchanged,provider:0,merchant:0,rawImmutable:true,runtimeWiring:true,paidTopicAdded:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
