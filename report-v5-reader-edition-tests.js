'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node'), v4=require('./report-v4-integrated-judgment'), classical=require('./qa-v4-classical-wealth-bridge'), annual=require('./report-v4-annual-action');
const v5=require('./report-v5-reader-edition'), cat=require('./report-v5-source-owned-catalog'), career=require('./report-v5-career-authored');
const p=(birthTime='08:20')=>facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime,gender:'male',mbti:'ISFP'},2027);
const raw=(packet,extra={})=>({binding:v4.binding(packet),observedApproach:'made-extra-output',observedEffect:'usable-capacity-increased',capacity:'available',permission:'unconfirmed',...extra});
const yr=(packet,extra={})=>({binding:annual.binding(packet),goal:'recurring-record',recurringObligationRecord:'complete',externalTermsRecord:'not-needed',...extra});
const a=p(),b=p('18:20'),c=p('00:20'),r=raw(a),ar=yr(a),br=yr(b);
const before=JSON.stringify([a,b,r,ar,br]);
const x=v5.compose(a,r,ar),y=v5.compose(b,raw(b),br),z=v5.compose(a,raw(a,{observedApproach:'agreed-roles-times',observedEffect:'allocation-clearer',capacity:'unavailable',permission:'confirmed'}),ar);
assert(x&&y&&z);
assert.equal(x.saleApproved,false);assert.equal(x.verifiedDelivery,false);assert.equal(x.additionalPaidTopicCount,0);
assert.equal(x.catalogue.length,12);assert.equal(x.catalogue.flatMap(x=>x.topics).length,35);
assert.equal(x.actualChapters,7);assert.equal(x.actualTopics,12);assert.equal(y.actualChapters,5);assert.equal(y.actualTopics,9);
assert.equal(x.omittedChapters.length,5);
const by=(r,id)=>r.chapters.find(c=>c.id===id);
assert.notDeepEqual(by(x,'saju_core'),by(y,'saju_core'));assert.deepEqual(by(x,'saju_core'),by(z,'saju_core'));
assert.notDeepEqual(by(x,'integrated_judgment'),by(z,'integrated_judgment'));
assert.deepEqual(by(x,'integrated_judgment').topics[1],by(y,'integrated_judgment').topics[1]);
assert.deepEqual(x.proof,classical.compose(a).proof);
assert.deepEqual(by(x,'integrated_judgment').topics.map(t=>t.original),v4.compose(a,r).chapters[1].topics);
assert.deepEqual(x.sourceCatalog,cat.extract(a));
assert.deepEqual(x.careerEvidence,career.compose(a));
assert.equal(y.careerEvidence,null);assert.equal(by(y,'career'),undefined);
assert.deepEqual(by(x,'career').topics,x.careerEvidence.topics);
assert.deepEqual(by(x,'career').topics.map(t=>t.id),['workstyle','growth']);
assert.deepEqual(by(x,'career').topics.map(t=>t.original),Object.values(career.reviewedResponse(a).chapters.career.paragraphs).filter(Boolean));
assert.deepEqual(by(x,'career').topics,by(z,'career').topics);
assert.deepEqual(x.catalogue.find(c=>c.id==='career').topics.map(t=>t.status),['editorial-candidate','omitted-unverified','editorial-candidate','omitted-unverified']);
for(const row of x.sourceCatalog.topics){let topic=by(x,row.chapterId).topics.find(t=>t.id===row.topicId);assert.deepEqual(topic.original,row);assert(topic.presentationEdited)}
assert.equal(by(x,'year_2027_money').topics.length,2);assert.equal(by(x,'year_2027_money').topics[0].id,'change');
for(const [packet,input,yearInput] of [[a,r,ar],[b,raw(b),br],[a,raw(a,{observedApproach:'unknown',capacity:'unknown',permission:'unknown'}),yr(a,{recurringObligationRecord:'unknown'})]]){
 const h=v5.render(packet,input,yearInput);assert(h&&h.includes('판매 승인 전'));assert(h.includes('<details>'));assert(h.includes('href="#chapter-'));assert(!/natal\.|reader_context\.|fortune\.activeDecade|<script/i.test(h));assert(!/\p{Script=Han}/u.test(h));
 const asideMargin=h.match(/aside p\{margin-bottom:(\d+)px\}/);assert.ok(asideMargin&&Number(asideMargin[1])>=8,'question aside paragraph has insufficient bottom spacing');
 assert(h.indexOf('전체 목표 12장 35항목')>h.indexOf('이 원고에서 읽을 수 있는 내용'));assert.equal((h.match(/href="#chapter-/g)||[]).length,packet===a?7:5)
}
assert.equal(v5.compose(b,r,br),null);assert.equal(v5.compose(a,r,br),null);assert.equal(v5.compose(c,raw(c)),null);assert.equal(v5.compose(a,{...r,capacity:'<img>'}),null);assert.equal(v5.compose({...a,person:b.person,chart:b.chart},r),null);assert.equal(JSON.stringify([a,b,r,ar,br]),before);
console.log('PASS expanded V5 exact same-profile 7/12 & 5/9, source-matched editorial presentation, honest collapsed coverage, no paid calls');
