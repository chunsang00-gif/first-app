'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const files=['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-native-annual-continuation-view.js','report-native-money-question-flow-view.js','report-readable-export.js','report-validator.js','report-renderer.js'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(report,enabled){
 const window={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}}};
 const c=vm.createContext({window,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{...console,warn(){}},requestAnimationFrame:f=>f()});
 for(const f of files){let code=fs.readFileSync(path.join(__dirname,f),'utf8');if(!enabled&&f==='report-readable-export.js'){for(const marker of ['function annualContinuationProjection(section,report,gate){','function moneyQuestionFlowProjection(report,gate){']){assert.equal(code.split(marker).length,2);code=code.replace(marker,marker+"return null;");}}vm.runInContext(code,c);}
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const raw=JSON.stringify(report),gate=window.REPORT_RENDERER.render(report,target),offline=window.REPORT_READER_EXPORT.build(report);assert.equal(JSON.stringify(report),raw);
 return {gate,live:target.innerHTML,offline,reader:window.REPORT_READER_EXPORT};
}
const occurrences=(h,s)=>h.split(s).length-1;
// Exact archival rows from previously captured 0830 ordinary mock reports.
const archiveRows={"entp": [{"id": "relationship", "title": "가까운 관계에서 살펴볼 조건", "keyJudgment": "출생 때 계산된 관계와 가상의 대화 조건을 구별합니다.", "evidence": ["closeness: natal.day.hidden.戊 (일지 戊 정재); natal.day.hidden.庚 (일지 庚 정관) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 일지 지장간 戊(정재) / 일지 지장간 庚(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 계속 관리할 공동 자원과 비용를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. / 한계: 실제 사건을 예측하지 않습니다.", "expression: natal.year.hidden.丁 (연지 丁 식신); natal.day.hidden.丙 (일지 丙 상관) / 해석: 태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고, 태어난 날의 안쪽 글자는 이미 정한 방식에서 달라졌으면 하는 점을 제안하는 뜻입니다. 전통 계산에서 두 글자의 성질은 같지만 두 질문이 같지는 않습니다. / 조건: 가령 친구와 다음에 만날 목적을 이야기한다고 해보죠. 이번 만남에서 무엇을 이야기하고 싶은지 전하는 것과 상대의 답을 듣기 전에 약속을 정하던 기존 대화 방식을 바꿔 달라고 요청하는 것은 다릅니다. 만남의 목적만 전하면 대화 방법을 바꾸자는 요청이 빠질 수 있고, 답을 기다려 달라는 말만 하면 이번에 어떤 이야기를 하고 싶은지 알 수 없습니다. / 한계: 이 계산으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 확인하지 않습니다."], "mood": "reflective", "bodyTopics": ["closeness", "expression"], "bodyLabels": ["함께 쓰는 비용과 서로 맡을 일", "전하고 싶은 내용과 대화 방식의 변경 요청"], "body": ["전통 사주에서는 함께 쓰는 물건이나 비용을 꾸준히 관리하는 일이, 서로 정한 약속을 지키는 데 도움이 되는 관계로 풀이합니다.\n\n가까운 사람과 물건을 맡겨 둘 공간을 함께 쓰기로 했다면 매달 보관료를 어떻게 부담할지 먼저 정해 보세요. 그래야 함께 쓰기로 한 약속을 계속 지킬 여건이 생깁니다. 다만 비용을 나누기로 했다고 사용한 뒤 누가 정리할지까지 정해진 것은 아닙니다. 반대로 정리를 맡은 사람이 있더라도 반복되는 비용을 어떻게 나눌지는 별도로 이야기해야 합니다.\n\n이 이야기는 두 전통적 뜻을 쉽게 떠올리기 위한 가정입니다. 실제 관계나 상대의 마음을 알 수는 없습니다.", "전하고 싶은 내용을 구체적으로 말하는 일과 대화 방식 자체를 바꿔 달라고 요청하는 일은 다릅니다. 전통 사주에서는 이 두 가지를 같은 성질의 표현으로 분류하지만, 한쪽이 다른 쪽을 돕거나 막는 관계는 계산되지 않았습니다.\n\n예를 들어 친구에게 다음에 만나서 여행 계획을 이야기하자고 했다면 그건 만나서 나눌 이야기를 전한 겁니다. 그런데 친구가 늘 내 답을 듣기 전에 날짜를 정했다면 이번에는 내 일정도 듣고 날짜를 잡아 달라고 부탁할 수 있습니다. 여행 이야기만 꺼내면 날짜를 함께 정하고 싶다는 말이 빠질 수 있고, 일정부터 들어 달라는 말만 하면 무엇을 이야기하자는지 알 수 없습니다.\n\n이 사례만으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 알 수는 없습니다."]}, {"id": "year_2027", "title": "2027년 준비한 일을 마치는 조건", "keyJudgment": "준비한 일을 실제 결과로 마치는 방법을 살펴봅니다.", "evidence": ["change: facts.annualTenGods / 해석: 2027년의 전통 분류 식신: 배운 것을 써서 결과물을 완성하는 일 (출생 시 같은 글자와 분류가 반복됨). / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다."], "mood": "reflective", "bodyTopics": ["change"], "bodyLabels": ["준비를 끝내고 결과를 보여 주기"], "body": ["2027년에는 전통 사주 풀이를 통해 배운 내용을 실제 결과로 완성하는 일에 주목할 수 있습니다. 태어난 때의 풀이에도 같은 의미가 있어, 올해에만 나타나는 뜻은 아닙니다.\n\n동네 축제에서 작은 전시를 준비한다고 가정해 봅시다. 작품을 만드는 방법을 알아도 전시 날짜까지 어떤 작품을 몇 점 걸어야 하는지 정하지 않았다면 완성된 결과를 보여 주기 어렵습니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다."]}], "isfp": [{"id": "year_2027", "title": "2027년 풀이의 의미와 한계", "keyJudgment": "이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.", "evidence": ["change: facts.annualTenGods / 해석: 2027년의 전통 분류 상관: 기존 방식을 바꾸어 개선을 제안하는 일 (출생 시 같은 글자와 분류가 반복됨). / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다.", "impact: facts.targetYearBranchContext.annualContext.day / 해석: 태어난 날과 2027년의 두 글자에서 계산된 두 가지 부수 관계를 다른 관계 종류와 구별합니다. / 조건: 2027년 未와 출생일 戌의 직접 관계표에서 형·파 관계가 확인되었습니다. 충·육합의 독립적 관계를 뜻하지 않으며 실제 사람 사이의 사건은 계산하지 않습니다. / 한계: 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다."], "mood": "reflective", "bodyTopics": ["change", "impact"], "bodyLabels": ["익숙한 방식을 바꿔 보고 싶을 때", "태어난 날과 2027년의 글자"], "body": ["전통 사주에서 보는 2027년의 한 가지 주제는 익숙한 방식을 그대로 쓸지, 더 나은 방법으로 바꿀지입니다. 태어난 때의 풀이에도 같은 의미가 있어, 올해에만 나타나는 뜻은 아닙니다.\n\n주말 모임에서 한 사람이 알아서 정하던 식당을 이번에는 투표로 정하자고 제안했다고 해 볼까요. 선택 과정이 빨라질 수도 있지만 참석자가 의견을 낼 시간이 충분한지 살펴볼 필요가 있습니다. 기존 방법을 바꾸면 나아질 점과 새로 생길 불편을 나눠 생각해 볼 수 있습니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다.", "태어난 날의 아래 글자는 개, 2027년의 아래 글자는 양을 나타냅니다. 전통 관계표에서 두 글자는 두 가지 부수 관계에 해당하지만, 직접 마주 보는 배치나 짝을 이루는 배치는 확인되지 않습니다. 태어난 날과 태어난 시간의 글자 사이에도 별도의 관계가 표시됩니다. 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다."]}]};
const currentA=require('./report-native-annual-continuation-view'),currentB=require('./report-native-money-question-flow-view');
function exactCurrent(r,name){
 const a=render(r,false),b=render(r,true),aViews=r.sections.map(s=>currentA.project(s,r)).filter(Boolean),money=currentB.project(r);
 assert.equal(JSON.stringify(a.gate),JSON.stringify(b.gate));assert(b.gate.pass&&!b.gate.customerSaleApproved);
 assert.equal(aViews.length,name==='isfp'?0:1);assert.equal(Boolean(money),name==='entp'||name==='isfp');
 const count=r.sections.length+'개 장 · 세부 풀이 '+r.meta.deliveryContract.actualTopicCount+'개';
 for(const kind of ['live','offline']){
  let current=b[kind],before=a[kind];assert(current.includes(count));assert(current.includes('무료 풀이와 일부 근거가 겹치는 항목'));
  assert.equal(occurrences(current,'<details class="report-source-fold">'),aViews.length+(money?1:0));
  for(const v of aViews){
   const org=b.reader.readerParagraphHtml(v.originalText,v.originalLabel,true),visible=b.reader.readerParagraphHtml(v.text,v.label,true),href=kind==='offline'?'#part-'+(v.priorSectionIndex+1)+'-topic-'+(v.priorTopicIndex+1):'#topic-'+v.priorChapterId+'-'+v.priorTopicIndex;
   assert.equal(occurrences(current,org),1);assert.equal(occurrences(current,esc(v.readerEvidence)),1);assert(!current.includes(esc(v.originalEvidence)));assert.doesNotMatch(v.readerEvidence,/[A-Za-z\p{Script=Han}]/u);assert.equal(occurrences(current,visible),1);
   assert(current.includes('<a href="'+href+'">'+esc(v.linkText)+'</a>'));assert(current.includes('id="'+href.slice(1)+'"'));
   const html=b.reader.annualContinuationHtml(v,kind==='offline',b.reader.annualRepeatNote(r,r.sections.find(s=>currentA.project(s,r))?.id,'change'));
   assert(current.includes(html));const sec=r.sections.find(s=>currentA.project(s,r)),heading=b.reader.verifiedTopicHeadingHtml(sec,v.index,r,b.gate);
   const oldRepeat=b.reader.annualRepeatNote(r,sec.id,sec.bodyTopics[v.index]);
   const oldRaw=(oldRepeat?'<small class="'+(kind==='live'?'meta ':'')+'annual-repeat-note">'+esc(oldRepeat)+'</small>':'')+heading+'<p>'+esc(v.originalText)+'</p>';
   assert(before.includes(oldRaw));current=current.replace(html,oldRaw);
  }
  if(money){
   assert.equal(occurrences(current,esc(money.originalFinalBody[0])),1);assert.equal(occurrences(current,esc(money.comparisonNote)),1);assert(current.includes(esc(money.coverDescription)));
   const href=kind==='offline'?'#part-'+(money.spending.chapterIndex+1)+'-topic-'+(money.spending.topicIndex+1):'#topic-'+money.spending.sectionId+'-'+money.spending.topicIndex;
   assert(current.includes('<a href="'+href+'">'+esc(money.spending.label)+'</a>'));assert(current.includes('id="'+href.slice(1)+'"'));
   current=current.replace(esc(money.coverDescription),esc(r.cover.description)).replace(b.reader.moneyQuestionFlowHtml(money,kind==='offline'),money.originalFinalBody.map(t=>'<p>'+esc(t)+'</p>').join(''));
  }
  // Export print CSS only added for eligible proof, all other markup exact.
  if(kind==='offline'){const m=current.match(/\.report-source-fold\{margin:12px 0;[\s\S]*?@media print\{details\.report-source-fold::details-content\{[\s\S]*?\.report-source-fold summary\{min-height:0\}\}/);assert(m);current=current.replace(m[0],'');}
  assert.equal(current,before,name+' '+kind+' unrelated HTML changed');
 }
}
(async()=>{
 let actual=0,old=0,negative=0;
 for(const n of ['entp','isfp','work62','stress86']){
  const x=n==='isfp'?await require('./qa-normal-native-mbti-comparison-rehearsal').run(false,true,false,[]):await require('./qa-authored-'+(n==='entp'?'money94entp':n)+'-full-rehearsal').rehearse();assert.equal(x.result.status,'ready');assert.equal(x.actualModelCalls??x.network,0);assert.equal(x.merchantCalls??0,0);const r=x.result.report;exactCurrent(r,n);actual++;
  if(archiveRows[n]){
   const archived=structuredClone(r);for(const row of archiveRows[n])archived.sections[archived.sections.findIndex(s=>s.id===row.id)]=structuredClone(row);
   assert(!currentB.project(archived));assert(!archived.sections.some(s=>currentA.project(s,archived)));
   const oldA=render(archived,false),oldB=render(archived,true);assert.equal(oldA.live,oldB.live);assert.equal(oldA.offline,oldB.offline);assert.deepEqual(archived.meta,r.meta);old++;
  }

  for(const mutate of [x=>x.meta.deliveryContract.valueDisclosure.topicCount++,x=>x.meta.deliveryContract.saleApproved=true,x=>x.meta.chart.hour='甲子',x=>x.meta.readerDecision+='!']){
   const bad=structuredClone(r);mutate(bad);assert(!currentB.project(bad));assert(!bad.sections.some(s=>currentA.project(s,bad)));
   const a=render(bad,false),b=render(bad,true);assert.equal(a.live,b.live);assert.equal(a.offline,b.offline);negative++;
  }
 }
 for(const n of ['money','money00','money64','money90','pressure']){
  const x=await require('./qa-authored-'+n+'-full-rehearsal').rehearse();assert.equal(x.actualModelCalls,0);const r=x.result.report;assert(!currentB.project(r));assert(!r.sections.some(s=>currentA.project(s,r)));const a=render(r,false),b=render(r,true);assert.equal(a.live,b.live);assert.equal(a.offline,b.offline);old++;
 }
 console.log(JSON.stringify({actual,old,negative,rawImmutable:true,onlyVerifiedFlowHtmlChanged:true,provider:0,merchant:0,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
