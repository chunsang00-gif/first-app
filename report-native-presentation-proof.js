'use strict';
// Optional server-origin DISPLAY proof. Disabled by default and not wired
// into generation, HTTP, browser, environment variables or storage. A future
// caller must pass an explicitly enabled signer with a separately provisioned
// trusted public key. Never used as purchase, accuracy or release authority.
const crypto=require('node:crypto'),eq=require('node:util').isDeepStrictEqual;
const W=require('./report-generation-request'),D=require('./report-delivery-scope'),L=require('./report-source-ledger'),S=require('./report-paid-native-buyer-synthesis');
const MARK='nativePresentationProof',KIND='server-verified-native-presentation-v1';
function canonical(x){
 if(x===null||typeof x==='boolean'||typeof x==='string')return JSON.stringify(x);
 if(typeof x==='number'&&Number.isFinite(x)&&!Object.is(x,-0))return JSON.stringify(x);
 if(!x||typeof x!=='object')throw Error('PRESENTATION_NON_JSON');
 if(Array.isArray(x)){
  if(Object.getPrototypeOf(x)!==Array.prototype||Reflect.ownKeys(x).length!==x.length+1)throw Error('PRESENTATION_ARRAY');
  return '['+Array.from({length:x.length},(_,i)=>{const d=Object.getOwnPropertyDescriptor(x,String(i));if(!d?.enumerable||!Object.hasOwn(d,'value'))throw Error('PRESENTATION_DESCRIPTOR');return canonical(d.value)}).join(',')+']';
 }
 if(Object.getPrototypeOf(x)!==Object.prototype||Reflect.ownKeys(x).some(k=>typeof k!=='string'||!Object.getOwnPropertyDescriptor(x,k)?.enumerable||!Object.hasOwn(Object.getOwnPropertyDescriptor(x,k),'value')))throw Error('PRESENTATION_OBJECT');
 return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(Object.getOwnPropertyDescriptor(x,k).value)).join(',')+'}';
}
const digest=x=>crypto.createHash('sha256').update(canonical(x)).digest('hex');
const data=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o||{},k);return d?.enumerable&&Object.hasOwn(d,'value')?d.value:undefined;};
function unsignedReport(r){
 canonical(r);const x={...r,meta:{...r.meta}};delete x.meta[MARK];return x;
}
function rowFor(s,topic){
 const i=s?.bodyTopics?.indexOf(topic)??-1,e=s?.evidence?.filter(x=>typeof x==='string'&&x.startsWith(topic+': '));
 if(i<0||s.bodyTopics.filter(t=>t===topic).length!==1||e?.length!==1)throw Error('PRESENTATION_ANCHOR');
 return {topic,index:i,label:s.bodyLabels[i],text:s.body[i],basis:e[0]};
}
function receiptScope(report,entry){
 const ch=report.meta.deliveryContract.chapters.find(x=>x.id===entry.id),s=report.sections.find(x=>x.id===entry.id);
 if(!ch||report.sections.filter(x=>x.id===entry.id).length!==1||ch.anchorTopic!==entry.anchor||
    !eq(ch.deliveredTopicIds,s.bodyTopics)||!ch.allowedTopicIds.includes(entry.anchor))throw Error('PRESENTATION_RECEIPT');
 if(!eq(L.usedPaths(s,entry.anchor),entry.sourceRefs))throw Error('PRESENTATION_REFS');
 return s;
}
function entriesFor(report,packet,bodyRequests,synthesis){
 const out=[],seen=new Set();
 const specs=[
  {marker:'sourceOwnedNativeChapterHeader',proofKind:'verified-native-career-anchor-header-v1',layout:'career-subtitle-v1',h:require('./report-native-career-header'),ids:['career']},
  {marker:'sourceOwnedNativeAnnualHeader',proofKind:'verified-native-annual-header-v1',layout:'annual-subtitle-v1',h:require('./report-native-annual-header'),ids:['year_2027','year_2027_money','year_2027_career']},
  {marker:'sourceOwnedNativeMbtiHeader',proofKind:'verified-native-mbti-anchor-header-v1',layout:'mbti-subtitle-v1',h:require('./report-native-mbti-header'),ids:['mbti_contradiction']}
 ];
 if(!Array.isArray(bodyRequests)||bodyRequests.flatMap(q=>q.requestedSections).length!==report.sections.length||
    !eq(bodyRequests.flatMap(q=>q.requestedSections).slice().sort(),report.sections.map(s=>s.id).sort()))throw Error('PRESENTATION_BATCH_SCOPE');
 for(const q of bodyRequests){
  if(q.stage!=='body'||!eq(q.facts,packet)||Reflect.ownKeys(q).some(k=>typeof k==='string'&&/^qa.*Preview$/.test(k)))throw Error('PRESENTATION_BODY_SOURCE');
  const c=W.compile(q);
  for(const x of specs)for(const id of x.ids){
   const ch=c.task.chapters[id],claimed=ch?.[x.marker];if(!claimed)continue;
   const proof=x.h.build(q,ch,c.source,id);
   if(!proof||!eq(proof,claimed)||proof.kind!==x.proofKind||proof.additionalPaidTopic!==false||seen.has(id))throw Error('PRESENTATION_HEADER_PROOF');
   x.h.assertSection(q,c,report.sections,id);
   const entry={layout:x.layout,id,anchor:proof.anchor,proofKind:proof.kind,sourceRefs:[...proof.sourceRefs]};
   const section=receiptScope(report,entry);out.push({...entry,sectionHash:digest(section),anchorHash:digest(rowFor(section,entry.anchor))});seen.add(id);
  }
 }
 if(synthesis?.paidNativeBuyerSynthesis===true){
  if(!eq(synthesis.facts,packet)||!eq(synthesis.completedReport.sections,report.sections))throw Error('PRESENTATION_SUMMARY_SOURCE');
  const proof=S.build(synthesis);
  if(!proof||proof.additionalPaidTopic!==false||proof.saleApproved!==false)throw Error('PRESENTATION_SUMMARY_PROOF');
  S.assertResponse(report,proof);
  const ids=proof.kind==='source-owned-native-work-stress-synthesis-v1'?[proof.domain]:['money',...(proof.recap?['career','relationship']:[])];
  const sourceRefs=[...new Set([...proof.sourceRefs,...(proof.earningRecap?.earningSourceRefs||[]),...(proof.recap?.careerSourceRefs||[]),...(proof.recap?.relationshipSourceRefs||[])])];
  out.push({layout:'native-summary-layout-v1',proofKind:proof.kind,sourceRefs,sourceSectionHashes:ids.map(id=>({id,hash:digest(report.sections.find(s=>s.id===id))})),summaryHash:digest({cover:report.cover,finalJudgment:report.finalJudgment})});
 }
 return out;
}
function issue(options){
 // Null with no explicit opt-in/valid injected private key. No secret
 // creation, lookup, config, network, or report mutation in this module.
 if(data(options,'enabled')!==true||data(options,'ordinary')!==true)return null;
 const signer=data(options,'signer'),key=data(signer,'privateKey'),keyId=data(signer,'keyId');
 if(!(key instanceof crypto.KeyObject)||key.type!=='private'||key.asymmetricKeyType!=='ec'||key.asymmetricKeyDetails?.namedCurve!=='prime256v1'||
    typeof keyId!=='string'||!/^[a-zA-Z0-9_-]{1,64}$/.test(keyId))return null;
 const report=data(options,'report'),packet=data(options,'packet'),coverage=data(options,'coverage'),qa=data(options,'qa'),bodyRequests=data(options,'bodyRequests'),synthesis=data(options,'synthesis');
 try{
  if(!report||Object.hasOwn(report.meta,MARK)||MARK in report.meta||!qa?.pass||qa.releaseGate?.technicalChecks!=='passed'||qa.releaseGate.releaseVerdict!=='not-approved')return null;
  canonical(report);
  const actual=require('./report-facts-node').build(packet.calculationInput,2027);
  if(!eq(actual,packet)||!require('./report-calculation-integrity').verify(packet).pass||!eq(D.clientContract({report,packet,coverage,qa}),report.meta.deliveryContract))return null;
  const entries=entriesFor(report,packet,bodyRequests,synthesis);if(!entries.length)return null;
  const payload={kind:KIND,keyId,reportHash:digest(unsignedReport(report)),receiptHash:digest(report.meta.deliveryContract),entries,presentationOnly:true,customerSaleApproved:false,independentPaidValueApproved:false};
  const signature=crypto.sign('sha256',Buffer.from(canonical(payload)),{key,dsaEncoding:'ieee-p1363'}).toString('base64url');
  return Object.freeze({payload,signature});
 }catch{return null;}
}
module.exports={MARK,KIND,canonical,digest,unsignedReport,issue};
