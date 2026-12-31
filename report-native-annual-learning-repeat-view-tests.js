'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const EXPECT={
  "year_2027": {
    "keyJudgment": "2027년 풀이에서 다시 나오는 뜻은 도움을 받아 배우는 일입니다.",
    "label": "출생 풀이에서 다시 이어지는 배움",
    "text": "2027년의 전통 사주 풀이에서는 필요한 설명이나 도움을 받아 익히는 뜻이 다시 나옵니다. 태어난 때에도 같은 의미가 있어 2027년에 처음 생긴 주제는 아닙니다.\n\n이 풀이는 2027년 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 대상으로 합니다. 실제로 새로운 교육이나 역할이 생긴다는 예측은 아닙니다."
  },
  "year_2027_career": {
    "keyJudgment": "혼자 이해한 부분과 설명이 더 필요한 부분은 구별할 수 있습니다.",
    "label": "스스로 이해하는 일과 도움을 받아 배우는 일",
    "text": "출생 때의 사주에서는 처음 접하는 자료의 뜻을 스스로 이해하는 일을, 2027년 풀이에서는 필요한 설명이나 도움을 받아 익히는 일을 살핍니다. 같은 계열의 서로 다른 배움이며, 두 뜻은 태어난 때에도 함께 나옵니다.\n\n가령 익숙하지 않은 작업 안내를 받았다면 어떤 내용을 혼자 이해했는지, 어떤 부분에서 담당자에게 추가 설명을 구해야 하는지 나누어 볼 수 있습니다. 실제로 작업하기 전에는 필요한 지도와 허용된 작업 범위도 확인해야 합니다.\n\n이 풀이로 새로운 업무나 이직·승진, 학습 성과를 예측하지는 않습니다.",
    "subtitle": "2027년의 배움과 원리 이해"
  }
};
const modules=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
function render(report,baseline=false){
 const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:report.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const f of modules){
  let code=fs.readFileSync(path.join(__dirname,f),'utf8');
  if(baseline&&f==='report-readable-export.js'){
   // The later general allocation owns the same reviewed 1968 row. Disable
   // both learning projections to reconstruct its exact original display.
   for(const name of ['annualLearningRepeatProjection','annualLearningAllocationProjection']){const marker='function '+name+'(section,report,gate){';A.equal(code.split(marker).length,2);code=code.replace(marker,marker+'return null;');}
  }
  vm.runInNewContext(code,ctx);
 }
 const gate=window.REPORT_RENDERER.render(report,target);A(gate.pass);
 return {window,gate,live:target.innerHTML,saved:window.REPORT_READER_EXPORT.build(report)};
}
const copy=x=>JSON.parse(JSON.stringify(x));
(async()=>{
 const x=await require('./qa-authored-money68-deferred-rehearsal').rehearse(require('./qa-authored-money68-deferred-manuscript.json'));
 A.equal(x.result.status,'ready');A.equal(x.calls,7);A.equal(x.actualModelCalls,0);A.equal(x.merchantCalls,0);
 const report=x.result.report,raw=JSON.stringify(report),fresh=render(report);
 const project=(r,id,g=fresh.gate)=>fresh.window.REPORT_READER_EXPORT.annualRepeatFamilyProjection(r.sections.find(s=>s.id===id),r,g);
 let negatives=0;
 for(const [id,view] of Object.entries(EXPECT)){
  const sec=report.sections.find(s=>s.id===id);A.deepEqual(copy(project(report,id)),{index:0,...view});
  for(const out of [fresh.live,fresh.saved])for(const p of [view.label,view.keyJudgment,...view.text.split('\n\n'),...(view.subtitle?[view.subtitle]:[])])A(out.includes(p),'reader missing '+p);
  const reject=fn=>{const bad=copy(report);fn(bad,bad.sections.find(s=>s.id===id));A.equal(project(bad,id),null);negatives++;};
  for(const prop of ['title','keyJudgment'])reject((r,s)=>s[prop]+=' 변조');
  for(const prop of ['body','bodyLabels','evidence'])reject((r,s)=>s[prop][0]+=' 변조');
  reject(r=>r.meta.chart.day='己亥');
  reject(r=>r.meta.chart.year='戊酉');reject(r=>r.meta.chart.extra='甲子');
  reject(r=>r.meta.chart.hour='丙寅'); // valid pillar parity, invalid 戊-day hour stem
  reject(r=>r.meta.chart.month='己酉'); // valid pillar parity, invalid 戊-year month stem
  reject(r=>{const h=r.meta.chart.hour;delete r.meta.chart.hour;Object.setPrototypeOf(r.meta.chart,{hour:h});});
  reject(r=>r.meta.chart.day='戊辰'); // removes birth 丁 because hour 辰 has none
  reject(r=>r.meta.targetYear=2028);
  reject(r=>r.meta.deliveryContract.saleApproved=true);
  reject(r=>{const v=r.meta.deliveryContract.valueDisclosure;v.annualRoleAlreadyNatalTopicIds=v.annualRoleAlreadyNatalTopicIds.filter(k=>k!==id+'.change');v.annualRoleAlreadyNatalTopicCount--});
  reject(r=>{const v=r.meta.deliveryContract.valueDisclosure;v.annualPairAlreadyNatalTopicIds=[id+'.change'];v.annualPairAlreadyNatalTopicCount=1;});
  reject(r=>r.meta.deliveryContract.chapters.find(c=>c.id===id).allowedTopicIds.push('action'));
  if(id==='year_2027_career'){
   reject(r=>r.meta.chart.hour='甲辰');reject(r=>r.meta.chart.year='丙申');
  }
  A.equal(project(report,id,{...fresh.gate,scopeVerification:'unknown'}),null);negatives++;
 }
 const baseline=render(report,true);
 const count=report.sections.length;A.deepEqual(report.sections.slice(-2).map(s=>s.id),Object.keys(EXPECT));
 for(const [kind,oldHtml,newHtml] of [['live',baseline.live,fresh.live],['saved',baseline.saved,fresh.saved]]){
  const first=kind==='live'?'id="detail-year_2027"':'<article id="part-'+(count-1)+'">';
  const second=kind==='live'?'id="detail-year_2027_career"':'<article id="part-'+count+'">';
  const end=kind==='live'?'<section class="section final-card"':'<section class="final" id="final"';
  function split(h){const a=h.indexOf(first),b=h.indexOf(second),c=h.indexOf(end,b);A(a>=0&&b>a&&c>b);return [h.slice(0,a),h.slice(a,b),h.slice(b,c),h.slice(c)];}
  const old=split(oldHtml),now=split(newHtml);A.equal(old[0],now[0]);A.equal(old[3],now[3]);
  for(const [i,id] of Object.keys(EXPECT).entries()){
   const s=report.sections.find(z=>z.id===id),v=EXPECT[id];for(const t of [s.keyJudgment,s.bodyLabels[0],...s.body[0].split('\n\n')])A(old[i+1].includes(t));
   for(const t of [v.keyJudgment,v.label,...v.text.split('\n\n')])A(now[i+1].includes(t));
  }
 }
 A.equal(JSON.stringify(report),raw);console.log('PASS actual 1968 annual learning repeat: 2 sections, '+negatives+' forged controls, outside exact, raw immutable, provider0/merchant0, sale HOLD');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
