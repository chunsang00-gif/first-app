'use strict';
// Exact independently reviewed synthetic 1996 fixture only. These are not
// real observations from any reader or a report eligible for delivery.
const {createHash}=require('node:crypto');
const v4=require('./report-v4-integrated-judgment'),annual=require('./report-v4-annual-action'),combined=require('./report-v6-combined-reader'),rel=require('./report-v6-relationship-authored'),mbti=require('./report-v6-mbti-authored');
const fixtureId='v6-1996-7x16-synthetic';
const fixtureInput={calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime:'08:20',gender:'male',mbti:'ISFP'};
const hash=s=>createHash('sha256').update(s).digest('hex');
const packetHash='365470e1c5436fe9fd135a225c1d233fc4b50bbe79e06dcf6bd678fe73a3ae2e';
const originalHash='4dc78da9ec6ed5e63529b4f231c7686c236144690ac67ff57f227fc791a8ce9d';
const banner='<aside id="synthetic-fixture-notice"><h2>가상 사례 · 실험용 원고</h2><p>아래 생년월일, 성격 유형, 업무 상황과 돈 관리에 관한 답변은 검수를 위해 설정한 가상 사례입니다. 실제 고객의 답변이나 경험이 아니며, 미래 사건을 확정하는 내용이 아닙니다. 완성된 유료 보고서도 아닙니다.</p></aside>';
function shape(input){
 return !!input&&Object.getPrototypeOf(input)===Object.prototype&&Object.keys(input).length===Object.keys(fixtureInput).length&&Object.keys(input).every(k=>Object.hasOwn(fixtureInput,k));
}
function exactInput(input){return shape(input)&&Object.keys(fixtureInput).every(k=>input[k]===fixtureInput[k]);}
function prepare(packet){
 try{
  if(hash(JSON.stringify(packet))!==packetHash)return null;
  const raw={binding:v4.binding(packet),observedApproach:'made-extra-output',observedEffect:'usable-capacity-increased',capacity:'available',permission:'unconfirmed'};
  const yearly={binding:annual.binding(packet),goal:'recurring-record',recurringObligationRecord:'complete',externalTermsRecord:'not-needed'};
  const rr=rel.reviewedResponse(packet),mr=mbti.sampleResponse(packet),d=combined.compose(packet,raw,yearly,rr,mr);
  if(!d||d.actualChapters!==7||d.actualTopics!==16||d.chapters.length!==7||d.chapters.reduce((n,c)=>n+c.topics.length,0)!==16||d.saleApproved!==false||d.verifiedDelivery!==false||d.independentPaidValueApproved!==false||d.additionalPaidTopicCount!==0||d.catalogue.length!==12)return null;
  const catalog=d.catalogue.flatMap(c=>c.topics);
  if(catalog.length!==35||catalog.filter(t=>t.status==='editorial-candidate').length!==16||catalog.filter(t=>t.status==='omitted-unverified').length!==19)return null;
  const originalHtml=combined.render(packet,raw,yearly,rr,mr);
  if(typeof originalHtml!=='string'||hash(originalHtml)!==originalHash||originalHtml.split('<main>').length!==2)return null;
  const revisedHtml=require('./report-v6-coherent-editorial-revision').revise(originalHtml);
  if(typeof revisedHtml!=='string'||hash(revisedHtml)!=='be6b1987731c365fed19e09f2c957f803ace4c3f583cdb28ed81c9e806de1b01'||revisedHtml.split('<main>').length!==2)return null;
  const html=revisedHtml.replace('<main>','<main>'+banner);
  return {kind:'v6-coherent-fixture',html,originalHtml,counts:{catalogChapters:12,catalogTopics:35,authoredChapters:7,authoredTopics:16,pendingTopics:16,notAuthoredTopics:19,approvedTopics:0,completedNormalTopics:0},editorialStatus:'awaiting-independent-semantic-language-review',saleApproved:false,verifiedDelivery:false,completedNormalReport:false,additionalPaidTopicCount:0};
 }catch{return null;}
}
module.exports={fixtureId,shape,exactInput,prepare};
