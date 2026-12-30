'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node'),decoder=require('./report-response-decoder');
const career=require('./report-v5-career-authored');
const p=(birthTime='08:20',extra={})=>facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime,gender:'male',mbti:'ISFP',...extra},2027);
const a=p(),b=p('18:20'),raw=career.reviewedResponse(a),before=JSON.stringify([a,raw]);
const g=require('./report-analysis-guidance'),{sectionGoals}=require('./report-prompt');
const prompt={stage:'body',facts:a,requestedSections:['career'],analysisGuidance:{...g.forRequest(['career'],a.person.mbti),editorialBlueprint:g.preflight(a)},rules:{sectionGoals}};
const normal=decoder.decode(raw,prompt).sections[0];
assert.deepEqual(normal.bodyTopics,['workstyle','growth']);
const result=career.compose(a,raw);
assert(result);
assert.deepEqual(result.topics.map(x=>x.id),['workstyle','growth']);
assert.deepEqual(result.topics.map(x=>x.decodedEvidence),normal.evidence);
assert.deepEqual(result.topics.map(x=>x.original),Object.values(raw.chapters.career.paragraphs).filter(Boolean));
assert.equal(result.saleApproved,false);assert.equal(result.verifiedDelivery,false);assert.equal(result.additionalPaidTopicCount,0);
assert.deepEqual(result,career.compose(a));
assert.equal(career.compose(b,raw),null);assert.equal(career.compose(p('08:20',{mbti:'ENTJ'}),raw),null);
assert.equal(career.compose({...a,chart:b.chart},raw),null);
for(const [i,mutate] of [
 x=>x.chapters.career.paragraphs.workstyle.text=x.chapters.career.paragraphs.workstyle.text.replace('원리를 살피는 쪽이 결과를 만드는 쪽을','결과를 만드는 쪽이 원리를 살피는 쪽을'),
 x=>x.chapters.career.paragraphs.workstyle.basis.interpretation=x.chapters.career.paragraphs.workstyle.basis.interpretation.replace('첫 글자가 둘째 글자를','둘째 글자가 첫 글자를'),
 x=>x.chapters.career.paragraphs.workstyle.basis.refs.reverse(),
 x=>x.chapters.career.paragraphs.growth.basis.interpretation='지침이 독자적 이해보다 우세하다.',
 x=>x.chapters.career.paragraphs.growth.text+=' 실제로 승진합니다.',
 x=>x.chapters.career.paragraphs.teamwork=x.chapters.career.paragraphs.workstyle,
 x=>x.chapters.career.paragraphs.change=x.chapters.career.paragraphs.growth,
 x=>x.chapters.career.paragraphs.growth=null,
].entries()){const x=structuredClone(raw);mutate(x);assert.notDeepEqual(x,raw);if(i<2)assert.deepEqual(decoder.decode(x,prompt).sections[0].bodyTopics,normal.bodyTopics);assert.equal(career.compose(a,x),null);}
for(const t of result.topics){assert(!/\p{Script=Han}|natal\./u.test([t.title,...t.paragraphs,t.question,t.readerLimit].join(' ')))}
assert.equal(JSON.stringify([a,raw]),before);
console.log('PASS V5 career authored candidate, two exact canonical normal-decoder topics; tampered body/interpretation/source/scope rejected');
