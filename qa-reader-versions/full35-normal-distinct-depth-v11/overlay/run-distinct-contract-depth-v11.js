'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),M=require('./report-full35-normal-distinct-contract-depth-v11'),old=require('./normal-distinct-synthetic-input-v9-three-scopes.json'),C=require('node:crypto');let ext=0;global.fetch=()=>{ext++;throw Error('NETWORK_DENIED')};
const owner=Symbol('server-owner'),other=Symbol('different-owner'),input=structuredClone(old.input);
(async()=>{
 const i=M.beginIntake(owner,input);A.equal(i.status,'HOLD_EXPLICIT_CONTEXT_REQUIRED');A.equal(i.groups.length,3);A.equal(i.automaticDefaultCount,0);A.equal(new Set(i.groups.map(g=>g.occurrenceId)).size,3);
 const groups=Object.fromEntries(i.groups.map(g=>[g.id,{occurrenceId:g.occurrenceId,scopeChoice:old.groups[g.id].scopeChoice,answers:structuredClone(old.groups[g.id].answers)}])),c={kind:M.INTAKE_KIND,intakeId:i.intakeId,groups};
 A.equal(M.prepareReview(other,i.intakeId,input,c).code,'INTAKE_OWNER_MISMATCH');
 const blank=structuredClone(c);delete blank.groups.datedHistory;A.equal(M.prepareReview(owner,i.intakeId,input,blank).code,'MISSING_OR_UNSUPPORTED_35');
 const forged=structuredClone(c);forged.groups.recordAction.occurrenceId='0'.repeat(32);A.equal(M.prepareReview(owner,i.intakeId,input,forged).code,'INVALID_EXPLICIT_CONTEXT');
 const r=M.prepareReview(owner,i.intakeId,input,c);A.equal(r.code,'CONDITIONAL_35_ONLY',JSON.stringify(r));A.equal(r.conditionalSourceReviewUpper,35);
 const q={reviewId:r.reviewId,reviewDigest:r.reviewDigest,input,context:c};A.equal(M.preReserve(other,q).code,'REVIEW_OWNER_OR_STALE_MISMATCH');
 A.equal(M.preReserve(owner,{...q,reviewDigest:'0'.repeat(64)}).code,'REVIEW_DIGEST_MISMATCH');
 const changed=structuredClone(q);changed.context.groups.integratedMoney.answers.availableWon='999999';A.equal(M.preReserve(owner,changed).code,'CONTEXT_CHANGED');
 const result=await M.generateKeylessNormal(owner,q);A.equal(result.verifiedDevelopmentRowCount,35,JSON.stringify(result));A.equal(result.actualNormalFull35Count,0);A.equal(result.reserveAllowed,false);A.equal(result.authenticatedPaidReceipt,false);
 const pre=M.preReserve(owner,q);A.equal(pre.code,'HOLD_LIVE_NORMAL_REPORT_REQUIRED');A.equal(pre.boundedDevelopmentRowCount,35);A.equal(pre.reserveAllowed,false);A.equal(pre.normalCurrentProofAvailable,false);A.equal(M.auditArtifact(owner,q,result.normalDevelopmentAssembly.report).code,'PRIVATE_ADAPTIVE_OR_UNKNOWN_RECEIPT_DENIED');
 A.equal(M.closeIntake(owner,i.intakeId),true);A.equal(M.preReserve(owner,q).code,'REVIEW_OWNER_OR_STALE_MISMATCH');A.equal(ext,0);
 fs.writeFileSync('../contract-actual-depth-v11.json',JSON.stringify({input,context:c,review:r,result,preReserve:pre,ext},null,2));A.deepEqual([result.normalDevelopmentAssembly.qa.errors,result.normalDevelopmentAssembly.qa.warnings],[[],[]]);A.deepEqual(result.normalDevelopmentAssembly.fact,{errors:[],warnings:[]});console.log('PASS distinct normal keyless contract 3 scopes / 35 current rows; 8 hostile guards, authority0, '+result.normalDevelopmentAssembly.reportDigest);
})().catch(e=>{console.error(e);process.exitCode=1})
