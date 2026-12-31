'use strict';
const A=require('node:assert/strict');
const authored={
 money:{title:'바꾼 방법과 계속 드는 비용',judgment:'더 나은 방법을 제안하는 것과 반복 비용은 따로 살핍니다.'},
 relationship:{closeness:['가까운 사이에서 매달 함께 쓰는 비용','태어난 날의 안쪽 두 글자는 원하는 내용을 표현하는 뜻과 반복해서 필요한 자원을 관리하는 뜻입니다. 첫 번째 뜻이 두 번째를 뒷받침하는 계산 방향입니다. 가령 가까운 두 사람이 함께 쓸 자료를 빌리는 서비스에 가입한다면 어떤 종류의 자료를 이용하고 싶은지 서로 말로 전하는 일과 매달 얼마를 부담할지 정하는 일은 다릅니다. 한 사람이 특정 자료를 원한다고 말해도 분담할 금액까지 정해진 것은 아닙니다. 실제로 공동 비용을 내고 있는지나 가까운 사이의 관계가 어떤지는 알 수 없습니다.',['natal.day.hidden.壬','natal.day.hidden.甲'],'태어난 날의 표현 의미가 지속 비용의 뜻을 뒷받침하는 방향을 전통적으로 비교합니다.','공동 자료 이용 기간과 비용 분담의 가상 사례입니다.']}
};
function response(q){
 if(q.q.requestedSections.includes('saju_core')){const t=q.compiled.task.chapters.saju_core.topics,h=q.schema.properties.chapters.properties.saju_core.properties;return {chapters:{saju_core:{title:h.title.enum[0],keyJudgment:h.keyJudgment.enum[0],mood:'reflective',paragraphs:{temperament:require('./report-paid-core-hour-pair-meaning').composeReaderParagraph(t.temperament.sourceOwnedHourPairMeaning,t.temperament.calculatedOpening),strength:t.strength.sourceOwnedDeferredMonthReader}}},cover:null,finalJudgment:null};}
 q.stage=q.q.stage;q.ids=q.q.requestedSections;
 if(q.stage==='synthesis'){
 const c=q.schema.properties.cover.properties,f=q.schema.properties.finalJudgment.properties;
 return {chapters:{},cover:{headline:c.headline.enum[0],description:'태어난 때의 전통 풀이와 입력한 선호에서 구별되는 질문을 모았습니다.',keywords:['새 방법','배움','공동 비용'],highlights:[{sectionId:'career',title:'두 방식의 배움',description:'익숙한 업무에서 모르는 부분과 새로운 기술에서 경험할 연습을 따로 봅니다.'},{sectionId:'money',title:'비용 변화',description:'바꾼 방법에 드는 반복 비용을 살핍니다.'},{sectionId:'relationship',title:'공동 자료',description:'한 사람이 이용을 그만둘 때의 남은 이용료를 살핍니다.'}]},finalJudgment:{headline:f.headline.enum[0],body:['기존 일을 유지하는 쪽은 일을 하면서 막히는 부분이 무엇인지 목록으로 남겨 두고 다음 교대 때 실제 설명을 받을 수 있는지 살펴볼 수 있습니다. 새 기술을 배우는 쪽은 혼자 작은 연습 결과를 만들어 본 뒤 이해하지 못한 부분에 대해 교육자에게 물어볼 기회가 있는지 살펴봅니다. 실제 근무 조건이나 교육 환경을 모르는 만큼 어느 쪽이 낫다고 단정할 수 없습니다.'],strengths:['새 방식으로 바꿀 때 이전 방식이 막아 주던 실수까지 살피는 관점'],watchouts:['함께 이용하던 자료를 그만 쓰는 경우에 남은 비용을 놓치는 관점'],routines:[],closingQuestion:'지금 있는 일에서 받을 설명과 새로운 연습 과정에서 확인받을 기회를 각각 살펴볼 수 있습니다.',afterClosingText:''}};
 }
 if(q.stage!=='body')throw Error('AUTHOR_STAGE');
 const out={chapters:{},cover:null,finalJudgment:null};
 for(const [id,c] of Object.entries(q.schema.properties.chapters.properties)){
 const h=c.properties,par={};
 for(const [topic,slot] of Object.entries(h.paragraphs.properties)){
 if(slot.type==='null'){par[topic]=null;continue}
 const f=slot.anyOf?.find(x=>x.type==='object')?.properties||slot.properties,b=f.basis.properties;
 const row=authored[id]?.[topic];
 if(!row&&!f.text.enum){if(slot.anyOf){par[topic]=null;continue}throw Error('AUTHOR_TOPIC:'+id+'.'+topic);}
 par[topic]={label:f.label.enum?.[0]||row[0],text:f.text.enum?.[0]||row[1],basis:{refs:q.compiled.task.chapters[id].topics[topic]?.sourceOwnedAnnualDayContext?.mode==='secondary-table-only'?[q.compiled.task.chapters[id].topics[topic].sourceOwnedAnnualDayContext.sourceRef]:row?.[2]||b.refs.items.enum,interpretation:b.interpretation.enum?.[0]||row[3],condition:b.condition.enum?.[0]||row[4],limit:b.limit.enum?.[0]||'실제 행동이나 결과를 확인한 내용은 아닙니다.'}};
 }
 out.chapters[id]={title:h.title.enum?.[0]||authored[id]?.title,keyJudgment:h.keyJudgment.enum?.[0]||authored[id]?.judgment,mood:'reflective',paragraphs:par}
 }
 return out;
}
const INPUT=Object.freeze({"calendar":"solar","birthDate":"1962-05-13","birthTime":"02:20","birthplace":"서울","birthCountry":"KR","unknownBirthTime":false,"leapMonth":false,"gender":"male","mbti":"ISFP","name":"가상검증","readerDecision":"기존 일을 유지할지 새로운 기술을 배울지 고민입니다."});
module.exports={response,authored,INPUT};
