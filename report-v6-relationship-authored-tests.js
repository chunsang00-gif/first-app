'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node'),decoder=require('./report-response-decoder');
const author=require('./report-v6-relationship-authored');
const p=(birthTime='08:20',extra={})=>facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime,gender:'male',mbti:'ISFP',...extra},2027);
const a=p(),b=p('18:20'),raw=author.reviewedResponse(a),before=JSON.stringify([a,raw]);
const g=require('./report-analysis-guidance'),{sectionGoals}=require('./report-prompt');
const prompt={stage:'body',facts:a,requestedSections:['relationship'],analysisGuidance:{...g.forRequest(['relationship'],a.person.mbti),editorialBlueprint:g.preflight(a)},rules:{sectionGoals}};
const normal=decoder.decode(raw,prompt).sections[0];
assert.deepEqual(normal.bodyTopics,['closeness','expression','conflict']);
const result=author.compose(a,raw);assert(result);
assert.deepEqual(result.topics.map(x=>x.id),['closeness','expression']);
assert.deepEqual(result.canonicalSection,normal);
assert.deepEqual(result.topics.map(x=>x.decodedEvidence),normal.evidence.slice(0,2));
assert.deepEqual(result.topics.map(x=>x.original),Object.values(raw.chapters.relationship.paragraphs).slice(0,2));
assert.deepEqual(result.lockedConflict.original,raw.chapters.relationship.paragraphs.conflict);
assert.equal(result.lockedConflict.decodedEvidence,normal.evidence[2]);
assert.equal(result.saleApproved,false);assert.equal(result.verifiedDelivery,false);assert.equal(result.additionalPaidTopicCount,0);
assert.deepEqual(result,author.compose(a));assert.deepEqual(result,author.compose(structuredClone(a),structuredClone(raw)));
assert.equal(author.compose(b,raw),null);assert.equal(author.compose(p('08:20',{mbti:'ENTJ'}),raw),null);
assert.equal(author.compose({...a,chart:b.chart},raw),null);
const mutations=[
 x=>x.chapters.relationship.paragraphs.closeness.text=x.chapters.relationship.paragraphs.closeness.text.replace('앞의 글자가 뒤의 글자를','뒤의 글자가 앞의 글자를'),
 x=>x.chapters.relationship.paragraphs.expression.text=x.chapters.relationship.paragraphs.expression.text.replace('서로 돕거나 제약하는 방향은 계산되지 않습니다','앞의 글자가 뒤의 글자에 힘을 보탭니다'),
 x=>x.chapters.relationship.paragraphs.closeness.basis.interpretation=x.chapters.relationship.paragraphs.closeness.basis.interpretation.replace('첫 번째 글자가 두 번째 글자를','두 번째 글자가 첫 번째 글자를'),
 x=>x.chapters.relationship.paragraphs.closeness.basis.refs.reverse(),
 x=>x.chapters.relationship.paragraphs.expression.basis.interpretation='앞의 글자가 뒤의 글자에 힘을 보탠다.',
 x=>x.chapters.relationship.paragraphs.expression.text+=' 실제로 모든 사람에게 인기가 많습니다.',
 x=>x.chapters.relationship.paragraphs.conflict.text+=' 실제로 다툼이 있었습니다.',
 x=>x.chapters.relationship.paragraphs.coordination=x.chapters.relationship.paragraphs.expression,
 x=>x.chapters.relationship.paragraphs.expression=null,
 x=>x.chapters.relationship.paragraphs.closeness=x.chapters.relationship.paragraphs.expression,
 x=>x.chapters.relationship.paragraphs.closeness.basis.condition+=' 임의 변경',
 x=>x.chapters.relationship.title+=' 임의 변경'
];
for(const [i,mutate] of mutations.entries()){const x=structuredClone(raw);mutate(x);assert.notDeepEqual(x,raw);if(i<2)assert.deepEqual(decoder.decode(x,prompt).sections[0].bodyTopics,normal.bodyTopics);assert.equal(author.compose(a,x),null);}
for(const t of result.topics){assert(!/\p{Script=Han}|natal\./u.test([t.title,...t.paragraphs,t.question,t.readerLimit].join(' ')));assert.equal(t.completedNormalSection,false);}
assert.equal(JSON.stringify([a,raw]),before);
console.log('PASS V6 relationship authored candidate, two reviewed topics + untouched canonical conflict; 3 exact positives, 12 raw + 3 profile negatives; normal decoder direction gaps reproduced');
