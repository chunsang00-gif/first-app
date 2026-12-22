'use strict';
// Real paid writer and decoder; no model/merchant calls.
const assert=require('node:assert/strict');
const facts=require('./report-facts-node'),guidance=require('./report-analysis-guidance');
const writer=require('./report-generation-request'),wire=require('./report-wire');
const schema=require('./report-schema.json');
const input=require('./qa-authored-money-full-rehearsal').INPUT;
function setup(overrides){
 const packet=facts.build({...input,...overrides},2027);
 const prompt={stage:'body',facts:packet,requestedSections:['relationship'],
  analysisGuidance:{...guidance.forRequest(['relationship'],packet.person.mbti),editorialBlueprint:guidance.preflight(packet)},
  rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};
 const task=writer.compile(prompt).task.chapters.relationship.topics.closeness;
 const slot=writer.schema(prompt,wire.schemaFor(prompt,schema)).properties.chapters.properties.relationship.properties.paragraphs.properties.closeness;
 return {packet,prompt,task,p:(slot.anyOf?.find(x=>x.type==='object')||slot).properties};
}
const q=setup({});
const pair=q.task.sourceOwnedInterpretiveThesis.relationshipClosenessCondition;
const original={label:'공동 물품과 반환 약속',text:'태어난 날의 두 안쪽 글자는 서로 다른 질문을 다룹니다. 가령 함께 쓰는 물품을 외부에서 구할 경로와 서로 지킬 약속이 필요합니다. 물건을 빌려올 곳만 정했다면 누가 어느 날 반환할지 아직 정해지지 않았습니다. 반대로 반환 책임만 합의해도 물품을 어디서 마련할지는 남습니다. 실제 상대의 마음이나 관계 결과는 알 수 없습니다.',basis:{refs:pair.sourceRefs,interpretation:'두 출처의 전통적 의미를 구별합니다.',condition:pair.computedCondition,limit:'실제 사건을 예측하지 않습니다.'}};
const reply=p=>({chapters:{relationship:{title:'함께 쓰는 물건과 약속을 바꾸는 조건',keyJudgment:'물품을 마련하는 방법이 생겨도 반환 약속을 바꾸려면 다시 합의해야 합니다.',paragraphs:{closeness:p}}}});
assert.throws(()=>writer.restoreEvidence(reply(original),q.prompt),/closeness.*triad|closeness.*three/i,
 'RED: exact independent third relation is lost in old two-role reader');
const triad=q.task.sourceOwnedClosenessTriad;
assert(triad);assert.deepEqual(triad.sourceRefs,['natal.day.hidden.戊','natal.day.hidden.辛','natal.day.hidden.丁']);
assert.deepEqual(triad.directions.map(x=>x.elementalDirection),['resource','resource','control-on-day']);
assert(!triad.independentPaidValueApproved&&!triad.additionalPaidTopic);
assert.deepEqual(q.p.text.enum,[triad.text]);
assert.deepEqual(q.p.basis.properties.refs.items.enum,triad.sourceRefs);
assert(!q.p.text.description.includes('두 뜻을 뜻밖의 부탁을 받는'));
const make=t=>({label:t.label,text:t.text,basis:{refs:[...t.sourceRefs],interpretation:t.interpretation,condition:t.condition,limit:t.limit}});
const good=make(triad);
assert.doesNotThrow(()=>writer.restoreEvidence(reply(good),q.prompt));
for(const mutate of [
 p=>p.text=p.text.replace('변경 제안은 기존 약속을 제약','기존 약속은 변경 제안을 제약'),
 p=>p.text=p.text.replace('변경 제안이 물품 마련을','물품 마련이 변경 제안을'),
 p=>p.text+=' 상대가 반드시 동의합니다.',
 p=>p.text=original.text,
 p=>p.text=p.text.replace('상대와 다시 합의해야 합니다','그냥 바꾸면 됩니다'),
 p=>p.label='관계가 반드시 좋아지는 시점',
 p=>p.basis.interpretation='상대의 감정이 확인됩니다.',
 p=>p.basis.condition=original.basis.condition,
 p=>p.basis.limit='결혼을 보장합니다.',
 p=>p.basis.refs.pop(),
 p=>p.basis.refs[2]='natal.year.hidden.丁',
 p=>p.basis.refs[2]='natal.day.hidden.戊',
 p=>p.basis.refs.push('person.mbti')
]){
 const x=structuredClone(good);mutate(x);
 assert.throws(()=>writer.restoreEvidence(reply(x),q.prompt));
}
for(const overrides of [{birthTime:'14:20'},{birthTime:'20:20'},{birthDate:'1990-11-05',birthTime:'14:20'}]){
 const x=setup(overrides);assert.deepEqual(x.task.sourceOwnedClosenessTriad,triad);
 assert.doesNotThrow(()=>writer.restoreEvidence(reply(good),x.prompt));
}
for(const birthDate of ['1982-01-15','1982-11-15','1994-11-15']){
 const x=setup({birthDate,birthTime:'14:20'});
 assert.equal(x.task.sourceOwnedClosenessTriad,undefined);
 assert(!x.p.text.enum);
 assert(!x.p.text.description.includes('두 뜻을 뜻밖의 부탁을 받는'));
}
console.log('PASS strict relationship-closeness three-source reader: 4 same-day/other-hour positives, 3 unrelated profile controls, 13 negative mutations; no new topic or API calls');

for(const header of [
 {title:'반드시 가까워지는 인연'},
 {keyJudgment:'상대가 당신의 제안에 동의합니다.'},
 {keyJudgment:'기존 약속은 변경 제안을 제약하는 계산입니다.'}
]){
 const bad=reply(good);Object.assign(bad.chapters.relationship,header);
 assert.throws(()=>writer.restoreEvidence(bad,q.prompt),/closeness triad chapter header/);
}

const tampered=structuredClone(q.prompt);
tampered.facts.facts.tenGods.day.hiddenStems[0].tenGod='정재';
assert.throws(()=>writer.compile(tampered),/TRIAD_CALCULATION_DRIFT/);
const preflight=require('./report-provider-preflight');
const canonical=writer.compile(q.prompt);
const strict=writer.schema(q.prompt,wire.schemaFor(q.prompt,schema));
assert.doesNotThrow(()=>preflight.assert(q.prompt,canonical,strict));
const forged=structuredClone(canonical);
forged.task.chapters.relationship.topics.closeness.sourceOwnedClosenessTriad.directions[0].elementalDirection='control-on-day';
assert.throws(()=>preflight.assert(q.prompt,forged,strict),/preflight/);
console.log('PASS triad header, recomputation and preflight proof mutation gates');

const forgedSchema=structuredClone(strict);
forgedSchema.properties.chapters.properties.relationship.properties.keyJudgment.enum=['결혼합니다.'];
assert.throws(()=>preflight.assert(q.prompt,canonical,forgedSchema),/preflight/);
const forgedNoProof=structuredClone(canonical);
delete forgedNoProof.task.chapters.relationship.topics.closeness.sourceOwnedClosenessTriad;
assert.throws(()=>preflight.assert(q.prompt,forgedNoProof,strict),/preflight/);
