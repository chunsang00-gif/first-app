'use strict';const A=require('assert/strict'),N=require('./report-full35-normal-contract-v12-core'),f=require('./normal-v6-synthetic-answers.json');let external=0;global.fetch=async()=>{external++;throw Error('EXTERNAL_DENIED')};
const owner=Symbol('root'),other=Symbol('other');function start(type){const input={...f.input,mbti:type},i=N.beginIntake(owner,input);const context={kind:N.INTAKE_KIND,intakeId:i.intakeId,groups:Object.fromEntries(i.groups.map(g=>[g.id,{occurrenceId:g.occurrenceId,scopeChoice:f.response.groups[g.id].scopeChoice,answers:{...f.response.groups[g.id].answers}}]))};const v=N.prepareReview(owner,i.intakeId,input,context);A.equal(v.code,'CONDITIONAL_35_ONLY');return {reviewId:v.reviewId,reviewDigest:v.reviewDigest,input,context};}
(async()=>{const a=start('INFP'),b=start('ISTJ'),cases=[];async function deny(name,o,q,want){const x=await N.generateKeylessNormal(o,q);A.equal(x.code,want,name);A.equal(x.actualNormalFull35Count,0);A.equal(x.reserveAllowed,false);A.equal(x.verifiedDevelopmentRowCount??0,0);cases.push([name,x.code]);}
await deny('wrong owner',other,a,'REVIEW_OWNER_OR_STALE_MISMATCH');
await deny('cross type input',owner,{...a,input:b.input},'INPUT_CHANGED');
await deny('cross type context',owner,{...a,context:b.context},'CONTEXT_CHANGED');
let altered=structuredClone(a);altered.context.groups.integratedMoney.answers.fixedChoice='repay';await deny('fixedChoice after review',owner,altered,'CONTEXT_CHANGED');
altered=structuredClone(a);altered.context.groups.integratedMoney.answers.availableWon='19000000';await deny('amount after review',owner,altered,'CONTEXT_CHANGED');
altered=structuredClone(a);altered.context.groups.integratedMoney.occurrenceId='other';await deny('wrong occurrence',owner,altered,'CONTEXT_CHANGED');
await deny('caller forged owner row',owner,{...a,planningCheckpointDigest:'abc'},'INVALID_PRE_RESERVE_REQUEST');
let traps=0;const proxy=new Proxy(a,{get(){traps++;throw Error('trap')},ownKeys(){traps++;throw Error('trap')}});await deny('proxy',owner,proxy,'INVALID_PRE_RESERVE_REQUEST');A.equal(traps,0);
A.equal(external,0);console.log(JSON.stringify({status:'PASS',cases,external,traps}));})().catch(e=>{console.error(e.stack);process.exitCode=1});
