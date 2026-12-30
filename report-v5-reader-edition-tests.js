'use strict';
const assert=require('node:assert/strict');
const facts=require('./report-facts-node'), v4=require('./report-v4-integrated-judgment'), classical=require('./qa-v4-classical-wealth-bridge');
const v5=require('./report-v5-reader-edition');
const p=(birthTime='08:20')=>facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime,gender:'male',mbti:'ISFP'},2027);
const raw=(packet,extra={})=>({binding:v4.binding(packet),observedApproach:'made-extra-output',observedEffect:'usable-capacity-increased',capacity:'available',permission:'unconfirmed',...extra});
const a=p(),b=p('18:20'),c=p('00:20'),r=raw(a);
const before=JSON.stringify([a,b,r]);
const x=v5.compose(a,r), y=v5.compose(b,raw(b)), z=v5.compose(a,raw(a,{observedApproach:'agreed-roles-times',observedEffect:'allocation-clearer',capacity:'unavailable',permission:'confirmed'}));
assert(x&&y&&z);
assert.equal(x.saleApproved,false);assert.equal(x.verifiedDelivery,false);assert.equal(x.additionalPaidTopicCount,0);
assert.equal(x.catalogue.length,12);assert.equal(x.catalogue.flatMap(x=>x.topics).length,35);
assert.equal(x.chapters.length,2);assert.equal(x.omittedChapters.length,10);
assert.notDeepEqual(x.chapters[0],y.chapters[0]);assert.deepEqual(x.chapters[0],z.chapters[0]);
assert.notDeepEqual(x.chapters[1],z.chapters[1]); 
assert.deepEqual(x.chapters[1].topics[1],y.chapters[1].topics[1]);
assert.deepEqual(x.proof,classical.compose(a).proof);
assert.deepEqual(x.chapters[1].topics.map(t=>t.paragraphs.join(" ")),v4.compose(a,r).chapters[1].topics.map(t=>t.body));
for(const [packet,input] of [[a,r],[b,raw(b)],[a,raw(a,{observedApproach:'unknown',capacity:'unknown',permission:'unknown'})]]){
 const h=v5.render(packet,input);assert(h&&h.includes('판매 승인 전'));assert(h.includes('<details>'));assert(h.includes('href="#chapter-'));assert(!/natal\.|reader_context\.|fortune\.activeDecade|<script/i.test(h));assert(!/\p{Script=Han}/u.test(h));
}
assert.equal(v5.compose(b,r),null);assert.equal(v5.compose(c,raw(c)),null);assert.equal(v5.compose(a,{...r,capacity:'<img>'}),null);assert.equal(v5.compose({...a,person:b.person,chart:b.chart},r),null);assert.equal(JSON.stringify([a,b,r]),before);
console.log('PASS V5 exact V4 reader edition, 12/35 catalogue not claimed as delivery, same-profile context contrast, no paid calls');
