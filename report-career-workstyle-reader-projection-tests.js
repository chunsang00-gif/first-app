'use strict';
// Normal mock decoder, actual live renderer and saved HTML. No real provider/merchant.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const expected= {
 "stress86": {
  "subtitle": "기존 지침을 바꾸기 전에",
  "keyJudgment": "바꾸기 전에 기존 지침이 막아 주던 실수를 확인해야 합니다.",
  "label": "지켜야 할 것과 바꿀 수 있는 것",
  "text": "전통 사주에서는 이미 배운 지침이나 조언이 새로운 방법을 판단하는 기준이 되는 관계로 풀이합니다.\n\n예를 들어 일을 빨리 끝내려고 확인 절차를 줄이려 한다면, 기존 확인 과정에서 어떤 오류를 막고 있었는지부터 알아보세요. 새 방법을 검토할 때는 같은 오류를 놓치지 않는지도 확인해야 합니다. 단순히 시간이 줄었다고 바꾼 방법이 더 나은 것은 아닙니다.\n\n이는 방법을 검토하는 기준일 뿐, 실제 업무 능력이나 성과, 취업·승진 여부를 뜻하지는 않습니다. 두 뜻 중 어느 쪽이 더 강한지도 알 수 없습니다."
 },
 "work62": {
  "subtitle": "새 방법을 검토할 때",
  "keyJudgment": "새 방법의 원리를 이해하는 것과 실제로 검증하는 것은 다릅니다.",
  "label": "왜 바꿀 만한지 확인하기",
  "text": "전통 사주에서는 낯선 방법의 원리를 이해하는 일이 새로운 방법을 제안하는 데 필요한 기준이 되는 관계로 풀이합니다.\n\n가령 늘 손으로 작성하던 기록을 다른 방식으로 처리하려 한다면, 새 방법으로 어떤 오류를 줄일 수 있는지 설명할 수 있어야 합니다. 같은 조건에서 시험해 보고 예상한 오류가 정말 줄어드는지도 확인할 수 있습니다. 반대로 결과가 좋아 보여도 무엇이 달라졌는지 알아야 다음에도 그 방법을 판단할 수 있겠지요.\n\n이는 방법을 검토하는 기준일 뿐, 실제 업무 능력이나 성과, 취업·승진 여부를 뜻하지는 않습니다. 두 뜻 중 어느 쪽이 더 강한지도 알 수 없습니다."
 }
};
const modules=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
function render(report,{baselineDir=null}={}){
 const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:report.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const p of modules)vm.runInNewContext(fs.readFileSync(path.join(baselineDir||__dirname,p),'utf8'),ctx,{filename:p});
 const gate=window.REPORT_RENDERER.render(report,target),html=window.REPORT_READER_EXPORT.build(report);
 return {window,gate,live:target.innerHTML,saved:html};
}
function section(r){return r.sections.find(s=>s.id==='career')}
function copy(v){return JSON.parse(JSON.stringify(v))}
(async()=>{
 A.equal(process.env.NODE_ENV,'test');
 for(const key of ['OPENAI_API_KEY','REPORT_MODEL_URL','RENDER','TOSS_SECRET_KEY','REPORT_STORAGE_DIR'])A(!Object.hasOwn(process.env,key));
 let negatives=0;
 for(const n of ['stress86','work62']){
  const result=await require('./qa-authored-'+n+'-full-rehearsal').rehearse();
  A.equal(result.result.status,'ready');A.equal(result.actualModelCalls,0);A.equal(result.merchantCalls,0);
  const r=result.result.report,raw=JSON.stringify(r),s=section(r),out=render(r);
  A.equal(out.gate.pass,true);A.deepEqual(copy(out.window.REPORT_READER_EXPORT.careerWorkstyleProjection(s,r,out.gate)),{index:0,...expected[n]});
  for(const html of [out.live,out.saved]){
   for(const text of [expected[n].subtitle,expected[n].keyJudgment,expected[n].label,...expected[n].text.split('\n\n')])A(html.includes(text));
   A(!html.includes(s.body[0].split('\n\n')[0]));
   if(n==='work62')for(const para of s.body[1].split('\n\n'))A(html.includes(para));
  }
  const e=out.window.REPORT_READER_EXPORT,project=(candidate,gate=out.gate)=>e.careerWorkstyleProjection(section(candidate),candidate,gate);
  const reject=(mutate)=>{const x=copy(r);mutate(x,section(x));A.equal(project(x),null);negatives++};
  reject((x,t)=>t.title+=' 변조');reject((x,t)=>t.keyJudgment+=' 변조');reject((x,t)=>t.mood='calm');
  reject((x,t)=>t.body[0]+=' 변조');reject((x,t)=>t.bodyLabels[0]+=' 변조');
  reject((x,t)=>t.evidence[0]+=' 변조');
  reject((x,t)=>{const [first,second,...rest]=t.evidence[0].split('; ');t.evidence[0]=second+'; '+first+'; '+rest.join('; ')});
  reject((x,t)=>x.meta.chart.day=n==='work62'?'己子':'庚卯');
  reject((x,t)=>x.meta.chart.year='甲子');reject((x,t)=>x.meta.deliveryContract.saleApproved=true);
  reject((x,t)=>x.meta.deliveryContract.chapters.find(z=>z.id==='career').anchorTopic='growth');
  reject((x,t)=>x.meta.deliveryContract.chapters.find(z=>z.id==='career').allowedTopicIds.reverse());
  reject((x,t)=>x.meta.deliveryContract.chapters.find(z=>z.id==='career').deliveredTopicIds.push('workstyle'));
  reject((x,t)=>x.meta.deliveryContract.actualTopicCount++);
  reject((x,t)=>x.meta.deliveryContract.valueDisclosure.independentPaidValueApproved=true);
  A.equal(project(r,{...out.gate,scopeVerification:'unknown'}),null);negatives++;
  // Every impossible sexagenary stem/branch parity permutation for each
  // unchanged branch must be denied, even if the role isn't selected.
  const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
  for(const pos of ['year','month','day','hour'])for(const stem of stems){
   const branch=r.meta.chart[pos][1];
   if(stems.indexOf(stem)%2===branches.indexOf(branch)%2)continue;
   reject(x=>{x.meta.chart[pos]=stem+branch;});
  }

  if(n==='work62'){reject((x,t)=>t.body[1]+=' 변조');reject((x,t)=>t.evidence[1]+=' 변조');}
  A.equal(JSON.stringify(r),raw);
  // Optional scratch proof compares complete output against exact old build,
  // with only four specified career substitutions. Never required in CI.
  if(process.env.CAREER_READER_BASELINE_DIR){
   const base=render(r,{baselineDir:process.env.CAREER_READER_BASELINE_DIR}),p=expected[n];
   const escape=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
   // Verify exact all non-career sections and full remainder outside career block.
   for(const [kind,oldHtml,newHtml] of [['live',base.live,out.live],['saved',base.saved,out.saved]]){
    const prefix=kind==='live'?'id="detail-career"':'id="part-'+(r.sections.indexOf(s)+1)+'"';
    const marker=kind==='live'?'id="detail-':'<article id="part-';
    const i=oldHtml.indexOf(prefix),j=newHtml.indexOf(prefix);A(i>=0&&j>=0);
    const a=oldHtml.indexOf(marker,i+prefix.length),b=newHtml.indexOf(marker,j+prefix.length);A(a>i&&b>j);
    // The changed header class starts after id, so pre/post bytes must be equal.
    A.equal(oldHtml.slice(0,i),newHtml.slice(0,j));A.equal(oldHtml.slice(a),newHtml.slice(b));
    const oldCareer=oldHtml.slice(i,a),newCareer=newHtml.slice(j,b);
    const replaced=[s.title,s.keyJudgment,s.bodyLabels[0],...s.body[0].split('\n\n')];
    const inserted=[p.subtitle,p.keyJudgment,p.label,...p.text.split('\n\n')];
    for(const text of replaced)A(oldCareer.includes(escape(text)));
    for(const text of inserted)A(newCareer.includes(escape(text)));
    if(n==='work62'){const oldGrowth=oldCareer.slice(oldCareer.indexOf(kind==='live'?'topic-career-1':'-topic-2"'));const newGrowth=newCareer.slice(newCareer.indexOf(kind==='live'?'topic-career-1':'-topic-2"'));A.equal(oldGrowth,newGrowth);}
   }
   if(process.env.CAREER_READER_ARTIFACT_DIR){
    fs.writeFileSync(path.join(process.env.CAREER_READER_ARTIFACT_DIR,n+'-new-live.html'),out.live);
    fs.writeFileSync(path.join(process.env.CAREER_READER_ARTIFACT_DIR,n+'-new-saved.html'),out.saved);
    fs.writeFileSync(path.join(process.env.CAREER_READER_ARTIFACT_DIR,n+'-old-live.html'),base.live);
    fs.writeFileSync(path.join(process.env.CAREER_READER_ARTIFACT_DIR,n+'-old-saved.html'),base.saved);
   }
  }
  console.log(n+' actual normal mock ready, '+result.mockedProviderAttempts+' mock attempts, provider0/merchant0, unchanged raw, both views verified');
 }
 console.log('PASS career workstyle source-owned projection, '+negatives+' forged negative controls');
})().catch(e=>{console.error(e.message);process.exitCode=1});
