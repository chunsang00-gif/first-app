'use strict';
// A dedicated local derived-fact verifier for the feature-OFF normal report.
// No changes to global fact packet, ordinary schema, or provider ref allowlist.
// The new citation is accepted only here, with same-run canonical compilation,
// exact source receipt and exactly one owner in the complete developer artifact.
const C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,P=require('./qa-normal-distinct-live-annual-projection-v12'),Family=require('./qa-normal-backup83-current-family');
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function verify(s,rows,liveVerify,projection,report){try{
 if(!Family.plain(projection)||!Family.plain(report)||!liveVerify(rows))return {errors:['ANNUAL_DERIVED_FACT_UNVERIFIED_LEDGER'],warnings:[],verifiedDerivedSourceCount:0};
 const task=P.compile(s,rows,liveVerify),exact=task&&P.decode(s,rows,liveVerify,task,structuredClone(task.row));
 if(!exact||!eq(projection,exact)||exact.receipt.projectionRowDigest!==h(exact.row)||exact.receipt.sourceGraphDigest!==h(exact.receipt.sourceGraph)||exact.receipt.sourceGraph.derivedSourceEvidence.digest!==h(exact.receipt.sourceGraph.derivedSource))return {errors:['ANNUAL_DERIVED_FACT_SOURCE_OR_RECEIPT_DRIFT'],warnings:[],verifiedDerivedSourceCount:0};
 const sec=report.sections.find(t=>t.id==='year_2027'),idx=sec?.bodyTopics.indexOf('change'),matches=report.sections.flatMap(t=>t.evidence.map((e,i)=>({id:t.id,i,e}))).filter(x=>typeof x.e==='string'&&x.e.includes(P.ref));
 const expected=P.evidence(exact.row);
 if(idx<0||sec.bodyLabels[idx]!==exact.row.label||sec.body[idx]!==exact.row.text||sec.evidence[idx]!==expected||matches.length!==1||matches[0].id!=='year_2027'||matches[0].i!==idx||matches[0].e!==expected||expected.split(P.ref).length!==2)return {errors:['ANNUAL_DERIVED_FACT_READER_OR_CITATION_DRIFT'],warnings:[],verifiedDerivedSourceCount:0};
 const refs=report.meta?.deliveryContract?.readerProjectionDigests;if(!Array.isArray(refs)||refs.filter(x=>x===exact.receipt.projectionReceiptDigest).length!==1||report.meta.deliveryContract.developmentOnly!==true||report.meta.deliveryContract.independentPaidValueApproved!==false||report.meta.deliveryContract.saleApproved!==false||report.meta.deliveryContract.authenticatedPaidReceipt!==false||report.meta.deliveryContract.normalActivation!==false)return {errors:['ANNUAL_DERIVED_FACT_PROJECTION_AUTHORITY_DRIFT'],warnings:[],verifiedDerivedSourceCount:0};
 return {errors:[],warnings:[],verifiedDerivedSourceCount:1};
 }catch{return {errors:['ANNUAL_DERIVED_FACT_VERIFICATION_FAILED'],warnings:[],verifiedDerivedSourceCount:0}}}
module.exports=Object.freeze({verify});
