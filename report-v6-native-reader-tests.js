'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const facts=require('./report-facts-node'),v4=require('./report-v4-integrated-judgment'),annual=require('./report-v4-annual-action'),v5=require('./report-v5-reader-edition'),v6=require('./report-v6-native-reader');
const p=(birthTime='08:20')=>facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime,gender:'male',mbti:'ISFP'},2027);
const raw=(packet,extra={})=>({binding:v4.binding(packet),observedApproach:'made-extra-output',observedEffect:'usable-capacity-increased',capacity:'available',permission:'unconfirmed',...extra});
const yr=(packet,extra={})=>({binding:annual.binding(packet),goal:'recurring-record',recurringObligationRecord:'complete',externalTermsRecord:'not-needed',...extra});
const a=p(),b=p('18:20'),r=raw(a),ar=yr(a),v=v5.compose(a,r,ar),before=JSON.stringify([a,r,ar]);
const d=v6.compose(a,r,ar);
assert(d);
assert.deepEqual(d.originalEdition,v);
assert.deepEqual(d.proof,v.proof);
assert.deepEqual(d.sourceCatalog,v.sourceCatalog);
assert.deepEqual(d.annualEvidence,v.annualEvidence);
assert.deepEqual(d.careerEvidence,v.careerEvidence);
assert.deepEqual(d.catalogue,v.catalogue);
assert.equal(d.actualChapters,7);assert.equal(d.actualTopics,12);
for(const k of ['verifiedDelivery','saleApproved','independentPaidValueApproved'])assert.equal(d[k],false);
assert.equal(d.additionalPaidTopicCount,0);
for(const [i,c] of d.chapters.entries()){
 assert.deepEqual(c.original,v.chapters[i]);
 assert(c.basis.length);
 for(const [j,t] of c.topics.entries()){
  assert.deepEqual(t.original,v.chapters[i].topics[j]);
  assert.notDeepEqual(t.paragraphs,v.chapters[i].topics[j].paragraphs);
 }
}
for(const invalid of [
 [b,raw(b),yr(b)],[a,r,yr(b)],[a,raw(a,{capacity:'unavailable'}),ar],[a,r,yr(a,{externalTermsRecord:'unknown'})],
 [a,raw(a,{unreviewedExtra:'test'}),ar],[{...a,unknown:'test'},r,ar],[a,{...r,binding:'test'},ar],[a,r,undefined],
 [{...a,person:{...a.person,mbti:'ISTJ'}},r,ar],[{...a,chart:{...a.chart,year:'test'}},r,ar]
]){assert.equal(v6.compose(...invalid),null);assert.equal(v6.render(...invalid),null)}
assert.equal(JSON.stringify([a,r,ar]),before);
const manuscript=require('./report-v6-native-manuscript.json');
const old=manuscript.chapters[0].topics[0].paragraphs[0];
try{manuscript.chapters[0].topics[0].paragraphs[0]='문장을 근거 없이 수정했습니다.';assert.equal(v6.compose(a,r,ar),null);assert.equal(v6.render(a,r,ar),null)}finally{manuscript.chapters[0].topics[0].paragraphs[0]=old}
assert.equal(v6.compose(a,r,ar).manuscriptDigest,'da8526bf995ed2a2c44152132392e477e6eb788f6be8fc792d1c1360d2726d63');
const html=v6.render(a,r,ar);assert(html);
assert.equal((html.match(/href="#reader-/g)||[]).length,7);
assert.equal((html.match(/<article>/g)||[]).length,12);
assert(html.includes('전체 목표 12장 35항목'));assert(html.includes('23개 미작성 항목'));
assert(html.includes('판매 승인 전'));assert(html.includes('font:17px/1.85'));
assert(!/natal\.|reader_context\.|fortune\.activeDecade|<script|\p{Script=Han}/iu.test(html));
assert(!html.includes('reviewedDigest'));
assert(html.indexOf('전체 목표 12장 35항목')>html.indexOf('이 원고에서 읽을 수 있는 내용'));
if(process.argv[2])fs.writeFileSync(process.argv[2],html);
console.log('PASS exact profile+context+proof binding, 7/12 honest coverage, original evidence preservation, 10 input and one manuscript tampering fail-closed cases, native draft render');
