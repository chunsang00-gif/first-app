'use strict';
// Exact current complete money cover/final flow, actual keyless rehearsals.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const V=require('./report-native-money-question-flow-view'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),E=require('./report-native-domain-readers'),S=require('./report-native-buyer-spending'),L=require('./report-source-ledger'),N=require('./report-paid-native-buyer-synthesis');
const window={};vm.runInNewContext(fs.readFileSync('report-native-money-question-flow-view.js','utf8'),{window});const B=window.REPORT_NATIVE_MONEY_QUESTION_FLOW_VIEW;
const evidence=(topic,proof,source)=>topic+': '+proof.sourceRefs.map(ref=>{const x=source[ref];return ref+' ('+x.position+' '+x.stem+' '+x.tenGod+')';}).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
function verifySource(input,r,name){
 const p=F.build(input,2027),ids=['money'],q={stage:'body',facts:p,requestedSections:ids,paidCompactDomainContext:true,analysisGuidance:{...G.forRequest(ids,p.person.mbti),editorialBlueprint:{money:G.preflight(p).money}}},c=W.compile(q),task=c.task.chapters.money.topics,earning=E.build(p,task.earning,c.source,'money'),spending=S.build(p,task.spending,c.source),prior=S.buildPrior(p,task.spending,c.source);
 A(earning&&spending&&prior);A(require('./report-calculation-integrity').verify(p).pass);
 const roles=task.earning.sourceOwnedInterpretiveThesis.sourceRoles,relation=task.earning.sourceOwnedInterpretiveThesis.sourceElementRelation;
 A.deepEqual(roles.map(x=>x.tenGod),name==='moneyKst'?['상관','편재']:['식신','정재']);
 A.deepEqual(earning.sourceRefs,['natal.year.hidden.丁','natal.year.hidden.戊']);A.equal(relation.elementalDirection,'resource');A.equal(relation.realizedEffect,false);A.equal(relation.predictedIncomeOrBehavior,false);A.equal(relation.relativeStrength,'not-assessed');
 const m=r.sections.find(x=>x.id==='money');
 for(const [id,proof] of [['earning',earning],['spending',spending]]){const i=m.bodyTopics.indexOf(id);A.equal(m.body[i],proof.text);A.equal(m.bodyLabels[i],proof.label);A.equal(m.evidence[i],evidence(id,proof,c.source));A.deepEqual(L.usedPaths(m,id),proof.sourceRefs);}
 return {p,prior,spending};
}
(async()=>{
 const names=['money','money00','money64','money90','money94entp','pressure','stress86','work62','moneyKst'];
 let matched=0,neg=0,archive=0,archivalWhole=0;
 const cases=[];
 for(const name of names){
  const M=name==='moneyKst'?null:require('./qa-authored-'+name+'-full-rehearsal'),run=name==='moneyKst'?await require('./qa-normal-domain-kst-rehearsal').run(false,true,false,[]):await M.rehearse(),r=run.result.report,snap=JSON.stringify(r),v=V.project(r),yes=['moneyKst','money94entp'].includes(name);
  A.equal(run.result.status,'ready');if(name==='moneyKst')A.equal(run.network,0);else{A.equal(run.actualModelCalls,0);A.equal(run.merchantCalls,0);}
  A.equal(!!v,yes,name);A.equal(JSON.stringify(B.project(r)),JSON.stringify(v));
  if(yes){
   const input=name==='moneyKst'?run.input:M.INPUT,{p,prior,spending}=verifySource(input,r,name);
   A.equal(v.spending.chapterIndex,r.sections.findIndex(x=>x.id==='money'));A.equal(v.spending.topicIndex,1);A.deepEqual(v.originalFinalBody,r.finalJudgment.body);
   A.equal(v.comparisonNote,'적금은 만기 때 받을 세후 이자와 중도해지 때 받을 금액을 각각 확인하고, 대출은 같은 기간 줄어드는 이자에서 중도상환 수수료를 빼 보세요. 두 선택에 드는 돈의 크기와 시점이 다르면 이자만으로 비교하기 어렵습니다.');
   A(v.coverDescription.includes(name==='moneyKst'?'새 거래를 준비하고 계시다면':'이런 방식으로 수입을 얻고 계시다면'));
   A.equal(v.finalBody[0],name==='moneyKst'?'새 거래를 준비하고 계시다면, 첫 거래를 준비하는 데 필요한 돈과 적금이나 대출에 쓸 수 있는 돈을 구별해서 살펴보세요.':'이런 일을 하고 계시다면, 일을 계속하는 데 필요한 돈과 적금이나 대출에 쓸 수 있는 돈을 구별해서 살펴보세요.');matched++;cases.push(r);
   const money=r=>r.sections.find(x=>x.id==='money');
   const edits=[
    r=>r.meta.readerDecision='대출을 상환할지 적금을 유지할지 고민입니다.',r=>r.meta.mbti='INTP',r=>r.meta.chart.day='甲子',r=>r.meta.chart.hour='甲辰',r=>r.meta.targetYear=2026,r=>r.meta.calculationNote+='!',r=>r.meta.deliveryContract.saleApproved=true,
    r=>r.meta.deliveryContract.actualTopicCount--,r=>r.meta.deliveryContract.chapters.find(x=>x.id==='money').deliveredTopicIds.reverse(),r=>r.meta.deliveryContract.valueDisclosure.independentPaidValueApproved=true,
    r=>money(r).body[0]+='!',r=>money(r).bodyLabels[0]+='!',r=>money(r).evidence[0]+='!',r=>money(r).evidence[0]=money(r).evidence[0].replace('natal.year.hidden.丁','natal.hour.stem'),
    r=>money(r).evidence[0]=money(r).evidence[0].replace(name==='moneyKst'?'첫 번째 관점이 두 번째를 뒷받침하는 관계로 읽습니다.':'앞의 역할과 뒤의 역할이 연결된 양상으로 풀이합니다.','두 번째 역할이 첫 번째를 뒷받침하는 관계로 읽습니다.'),
    r=>money(r).body[1]+='!',r=>money(r).bodyLabels[1]+='!',r=>money(r).evidence[1]+='!',r=>money(r).bodyTopics.reverse(),
    r=>r.cover.description+='!',r=>r.finalJudgment.body[0]+='!',r=>r.finalJudgment.closingQuestion+='!',r=>r.finalJudgment.strengths[0]+='!',r=>r.sections.reverse(),
    r=>r.sections.push(structuredClone(money(r))),r=>delete r.meta.deliveryContract
   ];
   for(const edit of edits){const z=structuredClone(r);edit(z);A.notEqual(JSON.stringify(z),snap,name+' no-op '+edit);A.equal(V.project(z),null,name+' '+edit);A.equal(B.project(z),null);neg++;}
   // Historical spending copy is exact canonical, but this current-flow
   // module does not rewrite old archives or permit mixed old/new versions.
   // Exact 0830 archival rows captured from actual normal mock reports.
   // The remaining sections, complete receipt, cover, summary and meta were
   // independently verified identical. The old proof-only gate accepted
   // these, so a separate whole archive boundary is essential.
   const archivedWhole=structuredClone(r),historicalRows={
  "moneyKst": [
    {
      "id": "year_2027",
      "title": "2027년 풀이의 의미와 한계",
      "keyJudgment": "이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.",
      "evidence": [
        "change: facts.annualTenGods / 해석: 2027년의 전통 분류 상관: 기존 방식을 바꾸어 개선을 제안하는 일 (출생 시 같은 글자와 분류가 반복됨). / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다.",
        "impact: facts.targetYearBranchContext.annualContext.day / 해석: 태어난 날과 2027년의 두 글자에서 계산된 두 가지 부수 관계를 다른 관계 종류와 구별합니다. / 조건: 2027년 未와 출생일 戌의 직접 관계표에서 형·파 관계가 확인되었습니다. 충·육합의 독립적 관계를 뜻하지 않으며 실제 사람 사이의 사건은 계산하지 않습니다. / 한계: 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다."
      ],
      "mood": "reflective",
      "bodyTopics": [
        "change",
        "impact"
      ],
      "bodyLabels": [
        "익숙한 방식을 바꿔 보고 싶을 때",
        "태어난 날과 2027년의 글자"
      ],
      "body": [
        "전통 사주에서 보는 2027년의 한 가지 주제는 익숙한 방식을 그대로 쓸지, 더 나은 방법으로 바꿀지입니다. 태어난 때의 풀이에도 같은 의미가 있어, 올해에만 나타나는 뜻은 아닙니다.\n\n주말 모임에서 한 사람이 알아서 정하던 식당을 이번에는 투표로 정하자고 제안했다고 해 볼까요. 선택 과정이 빨라질 수도 있지만 참석자가 의견을 낼 시간이 충분한지 살펴볼 필요가 있습니다. 기존 방법을 바꾸면 나아질 점과 새로 생길 불편을 나눠 생각해 볼 수 있습니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다.",
        "태어난 날의 아래 글자는 개, 2027년의 아래 글자는 양을 나타냅니다. 전통 관계표에서 두 글자는 두 가지 부수 관계에 해당하지만, 직접 마주 보는 배치나 짝을 이루는 배치는 확인되지 않습니다. 태어난 날과 태어난 시간의 글자 사이에도 별도의 관계가 표시됩니다. 어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다."
      ]
    }
  ],
  "money94entp": [
    {
      "id": "relationship",
      "title": "가까운 관계에서 살펴볼 조건",
      "keyJudgment": "출생 때 계산된 관계와 가상의 대화 조건을 구별합니다.",
      "evidence": [
        "closeness: natal.day.hidden.戊 (일지 戊 정재); natal.day.hidden.庚 (일지 庚 정관) / 해석: 두 출처의 전통적 의미를 구별합니다. / 조건: 일지 지장간 戊(정재) / 일지 지장간 庚(정관)가 출생일의 서로 다른 숨은 글자에 확인된다. 첫 번째 글자의 오행이 두 번째 글자의 오행을 생합니다. 함께 쓰는 물품과 지킬 약속을 정하는 가상 상황에서 한쪽은 계속 관리할 공동 자원과 비용를, 다른 쪽은 서로 합의한 약속과 책임의 경계를 묻는다. 실제 성격·상대방 반응·관계의 성패는 확인되지 않았다. / 한계: 실제 사건을 예측하지 않습니다.",
        "expression: natal.year.hidden.丁 (연지 丁 식신); natal.day.hidden.丙 (일지 丙 상관) / 해석: 태어난 해의 안쪽 글자는 전하고 싶은 내용을 구체적으로 표현하는 뜻이고, 태어난 날의 안쪽 글자는 이미 정한 방식에서 달라졌으면 하는 점을 제안하는 뜻입니다. 전통 계산에서 두 글자의 성질은 같지만 두 질문이 같지는 않습니다. / 조건: 가령 친구와 다음에 만날 목적을 이야기한다고 해보죠. 이번 만남에서 무엇을 이야기하고 싶은지 전하는 것과 상대의 답을 듣기 전에 약속을 정하던 기존 대화 방식을 바꿔 달라고 요청하는 것은 다릅니다. 만남의 목적만 전하면 대화 방법을 바꾸자는 요청이 빠질 수 있고, 답을 기다려 달라는 말만 하면 이번에 어떤 이야기를 하고 싶은지 알 수 없습니다. / 한계: 이 계산으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 확인하지 않습니다."
      ],
      "mood": "reflective",
      "bodyTopics": [
        "closeness",
        "expression"
      ],
      "bodyLabels": [
        "함께 쓰는 비용과 서로 맡을 일",
        "전하고 싶은 내용과 대화 방식의 변경 요청"
      ],
      "body": [
        "전통 사주에서는 함께 쓰는 물건이나 비용을 꾸준히 관리하는 일이, 서로 정한 약속을 지키는 데 도움이 되는 관계로 풀이합니다.\n\n가까운 사람과 물건을 맡겨 둘 공간을 함께 쓰기로 했다면 매달 보관료를 어떻게 부담할지 먼저 정해 보세요. 그래야 함께 쓰기로 한 약속을 계속 지킬 여건이 생깁니다. 다만 비용을 나누기로 했다고 사용한 뒤 누가 정리할지까지 정해진 것은 아닙니다. 반대로 정리를 맡은 사람이 있더라도 반복되는 비용을 어떻게 나눌지는 별도로 이야기해야 합니다.\n\n이 이야기는 두 전통적 뜻을 쉽게 떠올리기 위한 가정입니다. 실제 관계나 상대의 마음을 알 수는 없습니다.",
        "전하고 싶은 내용을 구체적으로 말하는 일과 대화 방식 자체를 바꿔 달라고 요청하는 일은 다릅니다. 전통 사주에서는 이 두 가지를 같은 성질의 표현으로 분류하지만, 한쪽이 다른 쪽을 돕거나 막는 관계는 계산되지 않았습니다.\n\n예를 들어 친구에게 다음에 만나서 여행 계획을 이야기하자고 했다면 그건 만나서 나눌 이야기를 전한 겁니다. 그런데 친구가 늘 내 답을 듣기 전에 날짜를 정했다면 이번에는 내 일정도 듣고 날짜를 잡아 달라고 부탁할 수 있습니다. 여행 이야기만 꺼내면 날짜를 함께 정하고 싶다는 말이 빠질 수 있고, 일정부터 들어 달라는 말만 하면 무엇을 이야기하자는지 알 수 없습니다.\n\n이 사례만으로 실제 말투나 상대방의 감정, 관계가 좋아질지 여부를 알 수는 없습니다."
      ]
    },
    {
      "id": "year_2027",
      "title": "2027년 준비한 일을 마치는 조건",
      "keyJudgment": "준비한 일을 실제 결과로 마치는 방법을 살펴봅니다.",
      "evidence": [
        "change: facts.annualTenGods / 해석: 2027년의 전통 분류 식신: 배운 것을 써서 결과물을 완성하는 일 (출생 시 같은 글자와 분류가 반복됨). / 조건: 2027년 입춘부터 다음 해 입춘 직전까지의 기본 풀이입니다. / 한계: 새로운 역할이나 사건이 생긴다는 예측이 아닙니다."
      ],
      "mood": "reflective",
      "bodyTopics": [
        "change"
      ],
      "bodyLabels": [
        "준비를 끝내고 결과를 보여 주기"
      ],
      "body": [
        "2027년에는 전통 사주 풀이를 통해 배운 내용을 실제 결과로 완성하는 일에 주목할 수 있습니다. 태어난 때의 풀이에도 같은 의미가 있어, 올해에만 나타나는 뜻은 아닙니다.\n\n동네 축제에서 작은 전시를 준비한다고 가정해 봅시다. 작품을 만드는 방법을 알아도 전시 날짜까지 어떤 작품을 몇 점 걸어야 하는지 정하지 않았다면 완성된 결과를 보여 주기 어렵습니다.\n\n사주에서 2027년은 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지를 뜻합니다. 이 풀이만으로 실제 새로운 역할이나 사건이 생긴다고 판단하지는 않습니다."
      ]
    }
  ]
}[name];
   for(const priorRow of historicalRows)archivedWhole.sections[archivedWhole.sections.findIndex(s=>s.id===priorRow.id)]=priorRow;
   A.notDeepEqual(archivedWhole.sections,r.sections);A.deepEqual(archivedWhole.meta,r.meta);A.deepEqual(archivedWhole.cover,r.cover);A.deepEqual(archivedWhole.finalJudgment,r.finalJudgment);
   A.equal(V.project(archivedWhole),null);A.equal(B.project(archivedWhole),null);archivalWhole++;
   // Mutate an unrelated current chapter, preserving its own topic count.
   const changed=structuredClone(r);changed.sections.find(s=>s.id==='saju_core').body[0]+='!';A.equal(V.project(changed),null);A.equal(B.project(changed),null);neg++;
   const old=structuredClone(r);money(old).body[1]=prior.text;
   A.equal(V.project(old),null);A.equal(B.project(old),null);archive++;
  }
  A.equal(JSON.stringify(r),snap);
 }
 A.equal(matched,2);A.equal(neg,54);A.equal(archive,2);A.equal(archivalWhole,2);
 // Two charts with the same Q1 and source path strings but distinct roles.
 for(const [a,b] of [[cases[0],cases[1]],[cases[1],cases[0]]]){
  const z=structuredClone(a),i=z.sections.findIndex(x=>x.id==='money');z.sections[i]=structuredClone(b.sections.find(x=>x.id==='money'));A.equal(V.project(z),null);A.equal(B.project(z),null);neg++;
 }
 console.log(JSON.stringify({status:'pass',actualRehearsals:9,matched,neg,archive,archivalWhole,actualModelCalls:0,additionalPaidTopicCount:0}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
