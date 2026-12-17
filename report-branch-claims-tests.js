'use strict';
const assert=require('node:assert/strict');
const rules=require('./report-branch-claims');
const quality=require('./report-quality-node');
const packet={facts:{annualTenGods:{stemTenGod:'정재',hiddenStems:[]},
 targetYearRelations:[],targetYearBranchRelations:{pairs:[
  {type:'육합',between:'day',branches:'午未',evidenceType:'pair-table',transformation:'not-assessed'}
 ]}}};
const draft=text=>({sections:[{id:'year_2027_relationship',title:'관계 계산',
 keyJudgment:text,body:[],evidence:[]}]});
for(const phrase of [
 '2027년에 육합의 합화가 확정됩니다.',
 '충이 육합을 무효화합니다.',
 '해가 더 강합니다.',
 '자오충이 우선합니다.',
 '삼형은 더 강합니다.',
 '파 관계가 더 강합니다.',
 '해서 고민해도 충이 우선합니다.',
 '이 명식에서는 삼합이 육합보다 더 강합니다.',
 '2027년 세운과 월지는 충 관계입니다.'
]){
 const errors=rules.check(draft(phrase),packet);
 assert(errors.length,'unsupported claim must be rejected: '+phrase);
 assert(quality.verifyEvidenceAgainstFacts(draft(phrase),packet).errors.some(x=>
  x.includes('branch transformation or precedence')||x.includes('invented annual')),
  'actual report quality verifier must also reject: '+phrase);
}
for(const phrase of [
 '해서 책임감이 더 강하다고 봅니다.',
 '충실한 준비를 우선합니다.',
 '일의 형태보다 실무를 우선합니다.',
 '파악한 내용을 우선합니다.',
 '육합이 합화하는지 판단할 수 없습니다.',
 '충이 육합을 무효화하는 것은 아닙니다.',
 '2027년 세운과 일지는 육합 관계입니다.',
 '삼합의 합화 성립 여부를 추가로 확인해야 합니다.'
]){
 assert.deepEqual(rules.check(draft(phrase),packet),[],
  'qualified or truly calculated relationship must not be rejected: '+phrase);
}
const fabricated=draft('2027년 세운과 일지는 충 관계입니다.');
assert(rules.check(fabricated,packet).some(x=>x.includes('invented annual 충 relation')));
assert(rules.check({sections:[],cover:{headline:'2027년 삼합이 육합보다 더 강합니다.',highlights:[]}},packet).length);
assert(rules.check({sections:[],finalJudgment:{headline:'정리',body:['합화가 확정됩니다.']}},packet).length);
const noData={facts:{annualTenGods:{stemTenGod:'정관'}}};
assert(rules.check(draft('충이 육합을 무효화합니다.'),noData).length,
 'winner hallucination must not be permitted even when branch input is absent');
const facts=require('./report-facts-node');
const birth={calendar:'solar',birthDate:'1990-02-15',birthTime:'00:20',
 gender:'male',mbti:'ISFP'};
const natal=facts.build(birth,2027);
const core=text=>({sections:[{id:'saju_core',body:[text]}]});
const wrong='태어난 날과 시간의 맞섬은 강약을 가릴 근거가 아니므로 전체적인 강약 판단으로 이어지지 않습니다.';
const right='태어난 해와 시간의 아랫글자는 서로 맞서는 관계입니다.';
const code='saju_core: invented natal clash between day and hour';
assert(rules.check(core(wrong),natal).includes(code));
assert(quality.verifyEvidenceAgainstFacts(core(wrong),natal).errors.includes(code));
assert.deepEqual(rules.check(core(right),natal),[]);
assert.deepEqual(rules.check(core('태어난 날과 시간의 아랫글자 사이에는 맞서는 관계가 없습니다.'),natal),[]);
assert(rules.check(core(right),facts.build({...birth,birthTime:'08:20'},2027))
 .includes('saju_core: invented natal clash between year and hour'));
const anotherHour=facts.build({...birth,birthTime:'08:20'},2027);
const hourRelation='2027년의 아랫글자와 태어난 시간의 아랫글자 사이에 해 관계가 있습니다.';
const annualCode='year_2027_relationship: invented annual 해 relation with hour';
assert.deepEqual(rules.check(draft(hourRelation),natal),[]);
assert(rules.check(draft(hourRelation),anotherHour).includes(annualCode));
assert(quality.verifyEvidenceAgainstFacts(draft(hourRelation),anotherHour).errors.includes(annualCode));
assert.deepEqual(rules.check(draft(hourRelation.replace('있습니다','없습니다')),anotherHour),[]);
const sameYear='2027년의 아랫글자와 태어난 해의 아랫글자는 육합 관계입니다.';
for(const casePacket of [natal,anotherHour])
 assert.deepEqual(rules.check(draft(sameYear),casePacket),[]);
console.log('PASS real QA rejects fabricated harmonies, false priority and nonexistent yearly branch relationships; no paid API');
