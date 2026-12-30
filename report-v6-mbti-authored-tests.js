'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node'),g=require('./report-analysis-guidance'),decoder=require('./report-response-decoder'),{sectionGoals}=require('./report-prompt'),a=require('./report-v6-mbti-authored');
const p=(mbti='ISFP',extra={})=>facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime:'08:20',gender:'male',mbti,...extra},2027);
const base=p(),raw=a.sampleResponse(base),candidate=a.compose(base,raw),before=JSON.stringify([base,raw]);
assert(raw&&candidate);
assert.deepEqual(candidate.topics.map(t=>t.id),['energy','planning']);assert.equal(candidate.saleApproved,false);assert.equal(candidate.verifiedDelivery,false);assert.equal(candidate.additionalPaidTopicCount,0);
assert.deepEqual(a.compose(structuredClone(base),structuredClone(raw)),candidate);
const prompt={stage:'body',facts:base,requestedSections:['mbti_contradiction'],analysisGuidance:{...g.forRequest(['mbti_contradiction'],base.person.mbti),editorialBlueprint:g.preflight(base)},rules:{sectionGoals}};
const normal=decoder.decode(raw,prompt).sections[0];
assert.deepEqual(normal.bodyTopics,['agreement','information','judgment','energy','planning']);
for(const t of candidate.topics){
 assert.deepEqual(t.original,raw.chapters.mbti_contradiction.paragraphs[t.id]);assert.equal(t.decodedEvidence,normal.evidence[normal.bodyTopics.indexOf(t.id)]);
 assert.deepEqual(t.proof.sourceRefs,['person.mbti']);assert.equal(t.completedNormalSection,false);
 assert(!/\p{Script=Han}|natal\.|person\.mbti/u.test([t.title,...t.paragraphs,t.question,t.readerLimit].join(' ')));
}
for(const i of ['I','E'])for(const s of ['S','N'])for(const t of ['T','F'])for(const j of ['J','P']){
 const type=i+s+t+j,packet=p(type),task=a.build(packet);
 assert(task,type);assert.deepEqual(task.tasks.map(x=>x.proof.selectedCode),[i,j]);
 for(const x of task.tasks){assert.equal(x.proof.inputType,type);assert.deepEqual(x.normalAllowedRefs,['person.mbti']);assert.deepEqual(x.normalSchemaAllowedRefs,['person.mbti']);assert.equal(x.optional,true);for(const k of ['actualBehaviorObserved','relativeAbilityVerified','sajuAgreementVerified','customerApproved'])assert.equal(x.proof[k],false);}
 if(type!=='ISFP'){assert.equal(a.compose(packet,raw),null);assert.equal(a.sampleResponse(packet),null);}
}
for(const mbti of ['모름','',null])assert.equal(a.build(p(mbti)),null);
assert.equal(a.build({...base,chart:p('ISFP',{birthTime:'18:20'}).chart}),null);
assert(a.build(p('ISFP',{birthTime:'18:20'})));assert.equal(a.compose(p('ISFP',{birthTime:'18:20'}),raw),null);
const mutate=[
 [x=>x.energy.basis.condition+=' 바꿈',true],
 [x=>x.energy.basis.refs=['natal.month.stem'],true],
 [x=>x.energy.basis.refs.push('person.mbti'),true],
 [x=>x.energy.basis.condition=x.planning.basis.condition,true],
 [x=>x.energy.text='입력한 ISFP의 E 선호는 외부 활동을 좋아하는 선호입니다.',true],
 [x=>x.planning.text='입력한 ISFP의 J 선호는 계획이 정해지면 편하다는 뜻입니다.',true],
 [x=>x.energy.text+=' 실제로 사회성이 매우 뛰어납니다.',false],
 [x=>x.planning.text+=' 사주와 일치함이 확인되었습니다.',false],
 [x=>x.energy=null,false],
 [x=>x.planning=x.energy,false],
 [x=>x.agreement.text+=' 일치합니다.',false],
 [x=>x.difference=x.energy,false]
];
for(const [fn,reject] of mutate){const copy=structuredClone(raw);fn(copy.chapters.mbti_contradiction.paragraphs);assert.notDeepEqual(copy,raw);assert.equal(a.compose(base,copy),null);if(reject)assert.throws(()=>decoder.decode(copy,prompt));}
assert.equal(JSON.stringify([base,raw]),before);
console.log('PASS V6 self-reported MBTI energy/planning: 16 type bindings, unknown and altered packet rejected; exact sample 2 topics decoded; 12 raw tamper controls (6 direct normal decoder rejects); no chart agreement or result claimed');
