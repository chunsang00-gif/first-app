'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const facts=require('./report-facts-node'),v4=require('./report-v4-integrated-judgment'),annual=require('./report-v4-annual-action'),v6=require('./report-v6-native-reader'),expanded=require('./report-v6-expanded-reader'),rel=require('./report-v6-relationship-authored');
const p=(birthTime='08:20')=>facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime,gender:'male',mbti:'ISFP'},2027);
const raw=packet=>({binding:v4.binding(packet),observedApproach:'made-extra-output',observedEffect:'usable-capacity-increased',capacity:'available',permission:'unconfirmed'});
const yr=packet=>({binding:annual.binding(packet),goal:'recurring-record',recurringObligationRecord:'complete',externalTermsRecord:'not-needed'});
const a=p(),b=p('18:20'),r=raw(a),ar=yr(a),before=JSON.stringify([a,r,ar]),original=v6.compose(a,r,ar),oldHtml=v6.render(a,r,ar),rr=rel.reviewedResponse(a);
const d=expanded.compose(a,r,ar,rr);assert(d);
assert.deepEqual(d.originalNativeEdition,original);
assert.equal(d.manuscriptDigest,original.manuscriptDigest);assert.equal(d.reviewedDigest,original.reviewedDigest);
for(const field of ['title','summary','proof','sourceCatalog','annualEvidence','careerEvidence','originalEdition','omittedChapters'])assert.deepEqual(d[field],original[field]);
assert.equal(d.actualChapters,7);assert.equal(d.actualTopics,14);assert.equal(d.additionalPaidTopicCount,0);
for(const k of ['saleApproved','verifiedDelivery','independentPaidValueApproved'])assert.equal(d[k],false);
const c=d.chapters.find(c=>c.id==='relationship'),old=original.chapters.find(c=>c.id==='relationship');
assert.deepEqual(c.topics.map(t=>t.id),['closeness','expression','conflict']);
assert.deepEqual(c.topics[2],old.topics[0]);assert.deepEqual(c.original,old.original);
assert.deepEqual(d.relationshipEvidence,rel.compose(a,rr));assert.deepEqual(c.topics.slice(0,2).map(t=>t.original),d.relationshipEvidence.topics);
assert.deepEqual(d.chapters.filter(c=>c.id!=='relationship'),original.chapters.filter(c=>c.id!=='relationship'));
const catalog=d.catalogue.flatMap(c=>c.topics),prev=original.catalogue.flatMap(c=>c.topics);
assert.equal(catalog.length,35);
assert.equal(catalog.filter(t=>t.status==='omitted-unverified').length,21);
assert.deepEqual(catalog.filter((t,i)=>t.status!==prev[i].status).map(t=>t.id),['closeness','expression']);
const cases=[[b,raw(b),yr(b),rr],[a,raw(b),ar,rr],[a,r,yr(b),rr],[a,{...r,capacity:'unavailable'},ar,rr],[a,r,{...ar,externalTermsRecord:'unknown'},rr],[{...a,unknown:true},r,ar,rr],[a,r,ar,null]];
for(const key of ['closeness','expression','conflict']){const x=structuredClone(rr);x.chapters.relationship.paragraphs[key].text+=' 문장을 바꿉니다.';cases.push([a,r,ar,x]);}
{const x=structuredClone(rr);x.chapters.relationship.paragraphs.coordination=x.chapters.relationship.paragraphs.conflict;cases.push([a,r,ar,x]);}
for(const args of cases){assert.equal(expanded.compose(...args),null);assert.equal(expanded.render(...args),null);}
assert.equal(JSON.stringify([a,r,ar]),before);
assert.deepEqual(v6.compose(a,r,ar),original);assert.equal(v6.render(a,r,ar),oldHtml);
const html=expanded.render(a,r,ar,rr);assert(html);
assert.equal((html.match(/href="#reader-/g)||[]).length,7);
assert.equal((html.match(/<article>/g)||[]).length,14);
assert(html.includes('7장 14개 검토 항목')&&html.includes('전체 목표 12장 35항목')&&html.includes('21개 미작성 항목'));
assert(html.includes('판매 승인 전')&&html.includes('font:17px/1.85'));
assert(!/natal\.|reader_context\.|fortune\.activeDecade|<script|\p{Script=Han}/iu.test(html));
assert(!html.includes('reviewedDigest'));
const i=d.chapters.indexOf(c);
for(let j=0;j<7;j++)if(j!==i){const start=oldHtml.indexOf('<section id="reader-'+j+'">'),end=oldHtml.indexOf('</section>',start)+10;assert(html.includes(oldHtml.slice(start,end)));}
assert.equal(oldHtml.slice(0,oldHtml.indexOf('</head>')),html.slice(0,html.indexOf('</head>')));
if(process.argv[2])fs.writeFileSync(process.argv[2],html);
console.log('PASS original 7/12 unchanged; 7/14 expanded, 35 catalogue/21 omissions, exact canonical conflict, 11 invalid/tampered cases fail closed, 6 unchanged rendered sections, no sale/delivery approval.');
