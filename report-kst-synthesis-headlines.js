'use strict';
// Headline scope is a deterministic label, not a new interpretation.
// The optional buyer concern can be advertised only if a recognizable
// two-way question was actually addressed in a delivered body paragraph.
function canonicalHeadlines(prompt){
 if(prompt?.stage!=='synthesis'||
    prompt.facts?.fortune?.source?.selectionPolicy!=='kst-civil-sect1-full-ipchun-v1')return null;
 const report=prompt.completedReport,sections=Array.isArray(report?.sections)?report.sections:[];
 const known=/^[EI][NS][TF][JP]$/.test(prompt.facts.person?.mbti||'');
 const mbti=known&&sections.some(s=>s?.id==='mbti_contradiction'&&
  Array.isArray(s.body)&&s.body.some(x=>typeof x==='string'&&x.trim()));
 let finalHeadline='완성된 풀이에서 살펴볼 기준';
 const question=prompt.facts.person?.readerDecision;
 if(typeof question==='string'&&question.trim()&&report?.meta?.readerDecision===question){
  const domain=require('./report-paid-reader-question-domain');
  const id=domain.chosenDomain(question),link=domain.locateDelivered(report),hit=link?.related||link?.coreAnswer;
  const text=hit&&sections[hit.chapterIndex]?.body?.[hit.topicIndex];
  const labels={money:'돈에 관한 두 선택의 판단 조건',career:'업무에 관한 두 선택의 판단 조건',
   relationship:'관계에서 두 선택을 살펴볼 조건',stress:'부담을 다루는 두 선택의 조건'};
  // This is a conservative existing-source check, never a buyer or
  // professional approval. No verbatim user text is embedded in a header.
  if(labels[id]&&hit&&domain.GROUPS[id]?.filter(g=>g.q.test(question)).length>=2&&
     require('./report-paid-core-choice-application').alternatives(question)&&
     domain.addressesDeliveredQuestion(question,id,text)&&
     require('./report-paid-core-two-choice-value').inspect(text,question).length===0)
   finalHeadline=labels[id];
 }
 // Exact mixed pressure question has a separate source-qualified
 // delivered HOUR proof. Do not generalize the ambiguous domain router.
 if(require('./report-paid-final-choice-application').inspectPressureContrast(report,prompt.facts)?.delivered)
  finalHeadline='업무에 관한 두 선택의 판단 조건';
 return Object.freeze({coverHeadline:mbti?'사주와 MBTI를 함께 살펴본 풀이':'출생 정보로 살펴본 사주 풀이',finalHeadline});
}
module.exports={canonicalHeadlines};
