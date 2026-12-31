'use strict';
// Actual normal mocked report, strict source proof, live + saved reader.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const expected={
 "year_2027_career": {
  "subtitle": "2027년에 다시 보는 정해진 업무",
  "keyJudgment": "정해진 일과 갑작스러운 부탁은 맡을 범위와 확인할 절차가 다릅니다.",
  "label": "정해진 역할과 예외적인 요청",
  "text": "출생 때의 사주 풀이에서는 예상하지 못한 요청에 대응하는 뜻을, 2027년 풀이에서는 이미 정해진 역할과 절차에 따르는 뜻을 살핍니다. 두 뜻은 태어난 때에도 함께 나옵니다. 올해 새로 생긴 주제는 아닙니다.\n\n가령 업무가 이미 정해져 있다면 맡은 범위와 따를 절차부터 확인할 수 있습니다. 원래 범위를 벗어난 부탁이라면 누구에게 승인받고 어디까지 맡을지 따로 확인하는 문제입니다.\n\n이 계산으로 실제 업무 변화나 승진, 이직, 학습 성과를 예측하지 않습니다."
 },
 "year_2027_relationship": {
  "subtitle": "2027년에도 나타나는 출생 때의 글자 배치",
  "keyJudgment": "같은 짝 관계가 반복된 것이므로 새 만남을 뜻하지는 않습니다.",
  "label": "말과 양의 짝 관계",
  "text": "태어난 날의 말과 2027년의 양은 전통 사주에서 서로 짝을 이루는 배치입니다. 태어난 시간에도 양이 있어 이 짝 관계는 출생 때에도 확인됩니다. 다른 글자 배치도 함께 있으므로 이 짝만으로 어느 관계가 더 중요하다고 판단하지는 않습니다.\n\n가령 두 사람이 만나기로 했어도 가능한 시간이 다르다면 서로 동의할 시간을 다시 의논해야 합니다. 이 예는 함께할 약속의 조건을 살펴보는 경우입니다.\n\n실제 만남이나 이별이 생길지, 상대와 잘 맞을지는 이 풀이로 알 수 없습니다."
 }
};
const modules=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-native-balanced-recap-view.js','report-native-answered-work-core-view.js','report-native-career-decade-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
function render(report,{baselineDir=null,disableAnnualFamily=false}={}){
 const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:report.meta.mbti})},REPORT_SHARE:{mount(){},mountFull(){}}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const ctx={window,document:{body:{classList:{add(){}}},getElementById(){return null}},console,requestAnimationFrame:f=>f()};
 for(const p of modules){
  let source=fs.readFileSync(path.join(baselineDir||__dirname,p),'utf8');
  if(disableAnnualFamily&&p==='report-readable-export.js'){
   // Internal baseline disables only this new projection; every older
   // reader, renderer, receipt and navigation path remains active.
   const marker='function annualRepeatFamilyProjection(section,report,gate){';
   A.equal(source.split(marker).length,2);
   source=source.replace(marker,marker+'return null;');
  }
  vm.runInNewContext(source,ctx,{filename:p});
 }
 const gate=window.REPORT_RENDERER.render(report,target),html=window.REPORT_READER_EXPORT.build(report);
 return {window,gate,live:target.innerHTML,saved:html};
}
const copy=v=>JSON.parse(JSON.stringify(v));
(async()=>{
 A.equal(process.env.NODE_ENV,'test');
 for(const key of ['OPENAI_API_KEY','REPORT_MODEL_URL','RENDER','TOSS_SECRET_KEY','REPORT_STORAGE_DIR'])A(!Object.hasOwn(process.env,key));
 // Loading or invoking the fixture with inherited durable-storage or
 // merchant/model settings must deny before the server creates anything.
 const {spawnSync}=require('node:child_process'),os=require('node:os');
 const guardRoot=fs.mkdtempSync(path.join(os.tmpdir(),'annual-fixture-guard-')),sentinel=path.join(guardRoot,'must-not-exist');
 try{
  for(const flag of [{REPORT_STORAGE_DIR:sentinel},{TOSS_SECRET_KEY:'synthetic-denied'},{REPORT_MODEL:'synthetic-denied'},{PREMIUM_SALES_APPROVED:'true'}]){
   const script="const h=require('./qa-money90-general-management-rehearsal');h.rehearse().then(()=>process.exitCode=5).catch(()=>process.exitCode=2)";
   const child=spawnSync(process.execPath,['-e',script],{cwd:__dirname,encoding:'utf8',timeout:5000,
    env:{PATH:process.env.PATH,HOME:guardRoot,NODE_ENV:'test',...flag}});
   A.equal(child.status,2);A(!fs.existsSync(sentinel));
  }
 }finally{fs.rmSync(guardRoot,{recursive:true,force:true});}
 for(const [profile,fixture,topicCount] of [
  ['money90','qa-money90-general-management-rehearsal',12],
  ['money90-q1','qa-authored-money90-full-rehearsal',13]
 ]){
 const trial=await require('./'+fixture).rehearse();
 A.equal(trial.result.report.meta.deliveryContract.actualTopicCount,topicCount);
 A.equal(trial.result.status,'ready');A.equal(trial.actualModelCalls,0);A.equal(trial.merchantCalls,0);A.equal(trial.mockedProviderAttempts,7);
 const r=trial.result.report,raw=JSON.stringify(r),out=render(r);A.equal(out.gate.pass,true);
 let negatives=0;
 for(const id of Object.keys(expected)){
  const s=r.sections.find(t=>t.id===id),p=expected[id],E=out.window.REPORT_READER_EXPORT;
  A.deepEqual(copy(E.annualRepeatFamilyProjection(s,r,out.gate)),{index:0,...p});
  A.equal(E.annualContinuationProjection(s,r,out.gate),null);
  for(const html of [out.live,out.saved])for(const text of [p.subtitle,p.keyJudgment,p.label,...p.text.split('\n\n')])A(html.includes(text),id+' missing reader text');
  const reject=mutate=>{const x=copy(r),t=x.sections.find(z=>z.id===id);mutate(x,t);A.equal(E.annualRepeatFamilyProjection(t,x,out.gate),null);negatives++};
  reject((x,t)=>t.title+=' 변조');reject((x,t)=>t.keyJudgment+=' 변조');reject((x,t)=>t.mood='calm');reject((x,t)=>t.body[0]+=' 변조');reject((x,t)=>t.bodyLabels[0]+=' 변조');reject((x,t)=>t.evidence[0]+=' 변조');
  reject(x=>x.meta.targetYear=2028);reject(x=>x.meta.deliveryContract.saleApproved=true);
  reject(x=>{const {hour,...own}=x.meta.chart;own.unrelated='x';x.meta.chart=Object.assign(Object.create({hour}),own);});
  reject(x=>x.meta.deliveryContract.valueDisclosure.independentPaidValueApproved=true);
  reject(x=>x.meta.deliveryContract.chapters.find(z=>z.id===id).anchorTopic='impact');
  reject(x=>x.meta.deliveryContract.chapters.find(z=>z.id===id).allowedTopicIds.push('impact'));
  reject(x=>x.meta.deliveryContract.chapters.find(z=>z.id===id).deliveredTopicIds.push('change'));
  reject(x=>x.meta.deliveryContract.actualTopicCount++);
  reject(x=>{const v=x.meta.deliveryContract.valueDisclosure;if(id.endsWith('career')){v.annualRoleAlreadyNatalTopicIds=v.annualRoleAlreadyNatalTopicIds.filter(k=>k!==id+'.change');v.annualRoleAlreadyNatalTopicCount--;}else{v.annualPairAlreadyNatalTopicIds=[];v.annualPairAlreadyNatalTopicCount=0;}});
  reject(x=>{const v=x.meta.deliveryContract.valueDisclosure;v.sameNatalPairAlreadyDeliveredTopicIds.push(id+'.change');v.sameNatalPairAlreadyDeliveredTopicCount++;v.sameNatalPairPriorTopics[id+'.change']=['career.workstyle']});
  A.equal(E.annualRepeatFamilyProjection(s,r,{...out.gate,scopeVerification:'unknown'}),null);negatives++;
  // Every impossible stem/branch pairing, even a pillar not displayed.
  const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
  for(const pos of ['year','month','day','hour'])for(const stem of stems){
   const branch=r.meta.chart[pos][1];if(stems.indexOf(stem)%2===branches.indexOf(branch)%2)continue;
   reject(x=>{x.meta.chart[pos]=stem+branch;});
  }
  if(id.endsWith('career')){
   reject(x=>x.meta.chart.day='壬午'); // annual role changes
   reject(x=>x.meta.chart.year='丙寅'); // earlier visible canonical source
   reject(x=>x.meta.chart.year='己酉'); // original natal source absent
   const alternate=copy(r);alternate.meta.chart.day='庚辰'; A.deepEqual(copy(E.annualRepeatFamilyProjection(alternate.sections.find(z=>z.id===id),alternate,out.gate)),{index:0,...p}); // other natal position still repeats 丁
   reject(x=>{x.meta.chart.day='庚辰';x.meta.chart.hour='癸酉'}); // no repeat
  }else{
   reject(x=>x.meta.chart.day='庚辰'); // no direct 午未 pair
   reject(x=>x.meta.chart.hour='癸酉'); // no repeated pair at hour
   reject(x=>x.meta.chart.year='己未'); // two repeat positions
   reject(x=>x.meta.chart.month='丙寅'); // no approved other day pair
  }
 }
 A.equal(JSON.stringify(r),raw);
 {
  const baseline=render(r,{disableAnnualFamily:true});
  if(process.env.ANNUAL_READER_BASELINE_DIR){
   const old=render(r,{baselineDir:process.env.ANNUAL_READER_BASELINE_DIR});
   A.equal(old.live,baseline.live);A.equal(old.saved,baseline.saved);
  }
  A.deepEqual(r.sections.slice(-2).map(s=>s.id),Object.keys(expected));
  const chapterNumber=r.sections.length-1;
  for(const [kind,oldHtml,newHtml] of [['live',baseline.live,out.live],['saved',baseline.saved,out.saved]]){
   const first=kind==='live'?'id="detail-year_2027_career"':'<article id="part-'+chapterNumber+'">';
   const next=kind==='live'?'id="detail-year_2027_relationship"':'<article id="part-'+(chapterNumber+1)+'">';
   const end=kind==='live'?'<section class="section final-card"':'<section class="final" id="final">';
   function parts(html){const a=html.indexOf(first),b=html.indexOf(next),c=html.indexOf(end,b);A(a>=0&&b>a&&c>b);return [html.slice(0,a),html.slice(a,b),html.slice(b,c),html.slice(c)]}
   const old=parts(oldHtml),fresh=parts(newHtml);A.equal(old[0],fresh[0]);A.equal(old[3],fresh[3]);
   for(const [i,id] of Object.keys(expected).entries()){
    const p=expected[id],s=r.sections.find(x=>x.id===id);
    for(const text of [s.keyJudgment,s.bodyLabels[0],...s.body[0].split('\n\n')])A(old[i+1].includes(text));
    for(const text of [p.subtitle,p.keyJudgment,p.label,...p.text.split('\n\n')])A(fresh[i+1].includes(text));
   }
  }
  if(process.env.ANNUAL_READER_ARTIFACT_DIR)for(const [name,html] of Object.entries({[profile+'-old-live']:baseline.live,[profile+'-old-saved']:baseline.saved,[profile+'-new-live']:out.live,[profile+'-new-saved']:out.saved}))fs.writeFileSync(path.join(process.env.ANNUAL_READER_ARTIFACT_DIR,name+'.html'),html);
 }
 console.log('PASS '+profile+' actual normal mock 8 chapters/'+topicCount+' topics, two annual repeat family views, '+negatives+' forged controls, default internal baseline exact outside two annual sections, unchanged stored raw, provider0/merchant0');
 }
})().catch(e=>{console.error(e.message);process.exitCode=1});
