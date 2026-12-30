'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const facts=require('./report-facts-node'),v4=require('./report-v4-integrated-judgment'),annual=require('./report-v4-annual-action'),expanded=require('./report-v6-expanded-reader'),combined=require('./report-v6-combined-reader'),rel=require('./report-v6-relationship-authored'),mbti=require('./report-v6-mbti-authored');
const p=(birthTime='08:20',mbti='ISFP')=>facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime,gender:'male',mbti},2027);
const raw=packet=>({binding:v4.binding(packet),observedApproach:'made-extra-output',observedEffect:'usable-capacity-increased',capacity:'available',permission:'unconfirmed'});
const yr=packet=>({binding:annual.binding(packet),goal:'recurring-record',recurringObligationRecord:'complete',externalTermsRecord:'not-needed'});
const a=p(),b=p('18:20'),c=p('08:20','ISTJ'),r=raw(a),ar=yr(a),rr=rel.reviewedResponse(a),mr=mbti.sampleResponse(a),before=JSON.stringify([a,r,ar,rr,mr]),base=expanded.compose(a,r,ar,rr),oldHtml=expanded.render(a,r,ar,rr);
const d=combined.compose(a,r,ar,rr,mr);assert(d);
assert.deepEqual(d.originalExpandedEdition,base);
assert.deepEqual(d.originalNativeEdition,base.originalNativeEdition);
for(const field of ['title','summary','proof','sourceCatalog','annualEvidence','careerEvidence','relationshipEvidence','originalEdition','omittedChapters','reviewedDigest','manuscriptDigest'])assert.deepEqual(d[field],base[field]);
assert.equal(d.actualChapters,7);assert.equal(d.actualTopics,16);assert.equal(d.additionalPaidTopicCount,0);
for(const k of ['saleApproved','verifiedDelivery','independentPaidValueApproved'])assert.equal(d[k],false);
const id='mbti_contradiction',ch=d.chapters.find(c=>c.id===id),old=base.chapters.find(c=>c.id===id);
assert.deepEqual(ch.topics.map(t=>t.id),['information','judgment','energy','planning']);
assert.deepEqual(ch.topics.slice(0,2),old.topics);assert.deepEqual(ch.original,old.original);
assert.deepEqual(d.mbtiEvidence,mbti.compose(a,mr));assert.deepEqual(d.mbtiCanonicalResponse,mr);
assert.deepEqual(ch.topics.slice(2).map(t=>t.original),d.mbtiEvidence.topics);
assert.deepEqual(d.chapters.filter(c=>c.id!==id),base.chapters.filter(c=>c.id!==id));
const catalog=d.catalogue.flatMap(c=>c.topics),prev=base.catalogue.flatMap(c=>c.topics);
assert.equal(catalog.length,35);assert.equal(catalog.filter(t=>t.status==='omitted-unverified').length,19);
assert.deepEqual(catalog.filter((t,i)=>t.status!==prev[i].status).map(t=>t.id),['energy','planning']);
const cases=[[b,raw(b),yr(b),rr,mr],[c,raw(c),yr(c),rr,mr],[a,raw(b),ar,rr,mr],[a,r,yr(b),rr,mr],[a,{...r,capacity:'unavailable'},ar,rr,mr],[a,r,{...ar,externalTermsRecord:'unknown'},rr,mr],[a,r,ar,null,mr],[a,r,ar,rr,null]];
for(const key of ['agreement','information','judgment','energy','planning']){const x=structuredClone(mr);x.chapters[id].paragraphs[key].text+=' 문장을 바꿉니다.';cases.push([a,r,ar,rr,x]);}
{const x=structuredClone(mr);x.chapters[id].paragraphs.difference=x.chapters[id].paragraphs.energy;cases.push([a,r,ar,rr,x]);}
{const x=structuredClone(mr);x.chapters[id].paragraphs.energy.basis.refs=['natal.month.stem'];cases.push([a,r,ar,rr,x]);}
for(const args of cases){assert.equal(combined.compose(...args),null);assert.equal(combined.render(...args),null);}
// Frozen independently reviewed candidate and normal evidence rejects even a
// substituted module return which has otherwise valid golden response bytes.
const originalCompose=mbti.compose;
try{
 for(const mutate of [
  x=>x.topics[0].paragraphs.push('사주와 같은 성격입니다.'),
  x=>x.lockedExisting.information.proof.selectedCode='N',
  x=>x.canonicalSection.body[2]='다른 내용',
  x=>x.editorialStatus='awaiting-independent-review'
 ]){
  mbti.compose=(...args)=>{const x=structuredClone(originalCompose(...args));mutate(x);return x;};
  assert.equal(combined.compose(a,r,ar,rr,mr),null);
 }
}finally{mbti.compose=originalCompose;}
assert.equal(JSON.stringify([a,r,ar,rr,mr]),before);
assert.deepEqual(expanded.compose(a,r,ar,rr),base);assert.equal(expanded.render(a,r,ar,rr),oldHtml);
const html=combined.render(a,r,ar,rr,mr);assert(html);
assert.equal((html.match(/href="#reader-/g)||[]).length,7);assert.equal((html.match(/<article>/g)||[]).length,16);
assert(html.includes('7장 16개 검토 항목')&&html.includes('전체 목표 12장 35항목')&&html.includes('19개 미작성 항목'));
assert(html.includes('판매 승인 전')&&html.includes('font:17px/1.85'));
assert(!/natal\.|person\.mbti|reader_context\.|fortune\.activeDecade|<script|\p{Script=Han}/iu.test(html));assert(!html.includes('서로 다른 두 자료'));
const i=d.chapters.indexOf(ch);for(let j=0;j<7;j++)if(j!==i){const start=oldHtml.indexOf('<section id="reader-'+j+'">'),end=oldHtml.indexOf('</section>',start)+10;assert(html.includes(oldHtml.slice(start,end)));}
assert.equal(oldHtml.slice(0,oldHtml.indexOf('</head>')),html.slice(0,html.indexOf('</head>')));
if(process.argv[2])fs.writeFileSync(process.argv[2],html);
console.log('PASS original 7/14 and native 7/12 unchanged; combined 7/16, 35 catalogue/19 omissions, existing info/judgment locks retained, 15 invalid input/raw +4 candidate substitutions fail closed, 6 unchanged rendered sections, no sale/delivery approval.');
