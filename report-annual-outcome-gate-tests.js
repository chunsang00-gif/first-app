'use strict';
// No API calls: deterministic future-outcome claims must never pass factual QA,
// including claims in cover cards and synthesized conclusions.
const assert=require('node:assert/strict');
const gate=require('./report-annual-outcome-gate');
const quality=require('./report-quality-node');
const packet={
 facts:{tenGods:{},annualTenGods:{stemTenGod:'정관',hiddenStems:[]},targetYearRelations:[]}
};
const packetWithFinancialFact={
 facts:{tenGods:{},annualTenGods:{stemTenGod:'정재',hiddenStems:[]},targetYearRelations:[]}
};
const check=(id,text,facts=packet)=>quality.verifyEvidenceAgainstFacts({
 sections:[{id,keyJudgment:text,title:'연간 해석',body:[],evidence:[]}]
},facts).errors;
for(const [id,text] of [
 ['year_2027_money','2027년에는 연봉이 증가합니다.'],
 ['year_2027_money','2027년에는 월급이 오릅니다.'],
 ['year_2027_money','2027년에는 매출이 줄어듭니다.'],
 ['year_2027_career','2027년에는 반드시 승진합니다.'],
 ['year_2027_career','2027년에 취업하게 됩니다.'],
 ['year_2027_relationship','2027년에 결혼합니다.'],
 ['year_2027_relationship','2027년에는 이별하게 됩니다.'],
 ['year_2027','2027년에는 반드시 승진합니다.']
]){
 assert(check(id,text).some(e=>e.includes('2027')&&e.includes('outcome')),
  'should reject a real-world prediction: '+id+' '+text);
}
for(const [id,text] of [
 ['year_2027_money','2027년에는 연봉이 증가한다고 단정할 수 없습니다.'],
 ['year_2027_career','2027년 승진 여부를 확인할 수 없습니다.'],
 ['year_2027_relationship','2027년 결혼을 예측할 수 없습니다.'],
 ['year_2027','2027년의 십성 분류는 정관입니다.'],
 ['year_2027_career','2027년에는 승진 심사에 어떤 절차가 적용되는지 확인해야 합니다.']
]){
 assert(!check(id,text).some(e=>e.includes('deterministic 2027 real-world outcome')),
  'limits and non-outcome descriptions are not guaranteed predictions: '+text);
}
assert(check('year_2027_money','2027년에는 연봉이 증가합니다.',packetWithFinancialFact).length,
 'a calculated annual finance symbol cannot prove a rise in pay');
assert(check('year_2027_relationship',
 '2027년에 결혼합니다. 하지만 그런 결과를 보장할 수 없습니다.').some(e=>e.includes('deterministic')),
 'a later disclaimer must not excuse an earlier categorical promise');
assert(gate.check({sections:[],
 cover:{headline:'2027년에는 승진합니다.',description:'소개',highlights:[]},
 finalJudgment:{headline:'요약',body:['2027년에 결혼합니다.'],closingQuestion:'다음 계획을 세웁니다.'}
}).some(f=>f.section==='cover'));
assert(gate.check({sections:[],
 cover:{headline:'소개',description:'해석',highlights:[]},
 finalJudgment:{headline:'요약',body:['2027년에 결혼합니다.'],closingQuestion:'다음 계획을 세웁니다.'}
}).some(f=>f.section==='finalJudgment'));
assert(gate.check({
 sections:[{id:'year_2027',keyJudgment:'승진할 것입니다.'}]
}).some(f=>f.section==='year_2027'),
 'annual main chapter cannot use an implicit year to evade outcome QA');
assert(gate.check({
 sections:[],cover:{headline:'핵심 세 가지',description:'해석',
 highlights:[{sectionId:'year_2027_career',title:'승진합니다.',description:'직장에서 지위가 높아집니다.'}]}
}).some(f=>f.section==='cover'&&f.category==='career'),
 'an annual card cannot conceal the annual scope by omitting the calendar year');
assert(gate.check({
 sections:[],cover:{headline:'핵심 세 가지',description:'해석',
 highlights:[{sectionId:'career',title:'업무를 검토합니다.',description:'일할 때의 조건입니다.'}]}
}).length===0,'ordinary non-annual cover cards do not imply specific 2027 events');
assert(gate.check({sections:[{id:'career',keyJudgment:'저는 이미 승진했습니다.'}]}).length===0,
 'ordinary past-work passages outside annual prediction must not be classified');
assert(gate.check({sections:[{id:'year_2027_career',body:['승진한다고 단정할 수 없습니다.']}]}).length===0);
// Previously a disclaimer anywhere in the SAME sentence exempted a real
// guarantee. These are still categorical promises to the reader, not limits.
for(const [id,claim] of [
 ['year_2027_career','2027년에는 승진합니다, 다만 결과는 보장하지 않습니다.'],
 ['year_2027_money','2027년에는 연봉이 증가합니다, 하지만 실제 결과는 예측할 수 없습니다.'],
 ['year_2027_relationship','2027년에 결혼합니다만 결과를 보장하지 않습니다.'],
 ['year_2027_career','승진 여부를 예측할 수 없지만 2027년에는 승진합니다.']
]){
 assert(gate.check({sections:[{id,keyJudgment:claim}]}).some(x=>x.code==='deterministic-2027-outcome'),
  'qualifier must not excuse a real-world promise in the same sentence: '+claim);
 assert(check(id,claim).some(e=>e.includes('deterministic 2027 real-world outcome')),
  'the production evidence gate must also reject mixed disclaimer/promise: '+claim);
}
// A negated QUOTATION is not a promise; ordinary prediction limits are valid.
for(const [id,claim] of [
 ['year_2027_career','2027년에 ‘승진합니다’라고 말할 수 없습니다.'],
 ['year_2027_money','2027년에 ‘연봉이 증가합니다’라는 뜻은 아닙니다.'],
 ['year_2027_career','2027년 승진 여부는 예측할 수 없습니다.']
]){
 assert.equal(gate.check({sections:[{id,keyJudgment:claim}]}).length,0,
  'a directly negated quote or limit should remain permitted: '+claim);
}

console.log('PASS deterministic 2027 outcomes blocked in chapters and synthesis; ordinary limits allowed; no paid calls');

for(const text of [
 '2027년에는 결국 승진이 보장됩니다.',
 '2027년에는 소득이 두 배로 뜁니다.',
 '2027년에는 수입이 2배로 증가합니다.'
]){
 assert(check('year_2027',text).some(e=>e.includes('deterministic 2027 real-world outcome')),text);
 for(const field of ['trigger','action','reason']){
  const routine={trigger:'실적을 정리할 때',action:'검토 일정을 잡습니다.',reason:'기록을 확인합니다.',[field]:text};
  const report={sections:[],finalJudgment:{headline:'정리',routines:[routine]}};
  assert(gate.check(report).some(f=>f.section==='finalJudgment'&&f.field==='routines'),text+' '+field);
  assert(quality.verifyEvidenceAgainstFacts(report,packet).errors.some(e=>e.includes('deterministic 2027 real-world outcome')),text+' '+field);
 }
}
for(const text of [
 '2027년 승진이 보장된다는 뜻은 아닙니다.',
 '2027년에는 소득이 두 배로 뛸 경우를 가정해 비상금을 점검합니다.',
 '2027년에 소득이 두 배로 뛰는지 확인해 보세요.',
 '2027년에는 승진 가능성을 보장할 수 없습니다.',
 '2027년에 ‘승진이 보장됩니다’라고 말할 수 없습니다.'
])assert(!check('year_2027',text).some(e=>e.includes('deterministic 2027 real-world outcome')),text);

// The chapter label must not let a misplaced guaranteed outcome escape.
for(const [id,category,text] of [
 ['year_2027_money','career','2027년에는 반드시 승진이 보장됩니다.'],
 ['year_2027_money','relationship','2027년에는 결혼합니다.'],
 ['year_2027_relationship','money','2027년에는 소득이 두 배로 뜁니다.']
]){
 assert(check(id,text).some(e=>e.includes('deterministic 2027 real-world outcome')),
  'production gate must catch cross-category annual outcome: '+id+' '+text);
 const summary={sections:[],cover:{headline:'요약',description:'해석',
  highlights:[{sectionId:id,title:text.replace('2027년에는 ',''),description:'연간 해석'}]}};
 assert(gate.check(summary).some(f=>f.section==='cover'&&f.category===category),
  'annual card must retain full outcome checks even with a different topic and no year: '+category);
 assert(quality.verifyEvidenceAgainstFacts(summary,packet).errors.some(e=>e.includes('deterministic 2027 real-world outcome')),
  'production gate must check a cross-category annual card: '+category);
}
assert(!check('year_2027_money','승진 여부는 예측할 수 없고, 채용 공고의 소득 요건은 확인할 수 있습니다.')
 .some(e=>e.includes('deterministic 2027 real-world outcome')));

// A stand-alone, mathematically checkable example is not a buyer prediction.
const standaloneNumericExample='수치 예시로, 100만 원에서 200만 원으로 바뀌면 소득이 두 배로 뜁니다.';
assert(!check('year_2027_money',standaloneNumericExample).some(e=>e.includes('deterministic 2027 real-world outcome')),
 'a labeled standalone hypothetical with both amounts is not a real-world forecast');
for(const text of [
 '수치 예시로, 2027년에는 100만 원에서 200만 원으로 바뀌면 소득이 두 배로 뜁니다.',
 '수치 예시로, 고객의 소득은 100만 원에서 200만 원으로 바뀌면 소득이 두 배로 뜁니다.',
 '수치 예시로, 100만 원에서 150만 원으로 바뀌면 소득이 두 배로 뜁니다.',
 '수치 예시로, 100만 원에서 200만 원으로 바뀌며 소득이 두 배로 뜁니다.',
 '예시입니다. 2027년에는 소득이 두 배로 뜁니다.',
 standaloneNumericExample+' 2027년에는 결국 승진이 보장됩니다.',
 '수치 예시로, 100만 원에서 200만 원으로 바뀌면 소득이 두 배로 뜁니다만 실제로도 소득이 두 배로 뜁니다.'
])assert(check('year_2027_money',text).some(e=>e.includes('deterministic 2027 real-world outcome')),text);
