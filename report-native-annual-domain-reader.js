'use strict';
// Exact normal future annual money/career reader. Existing canonical source
// selection/title/basis/limits remain authoritative; only reader text changes.
// Historical writers/checkpoints cannot silently opt into this new copy.
const eq=require('node:util').isDeepStrictEqual;
const A=require('./report-paid-annual-reading'),copy=require('./report-native-annual-domain-reader-copy.json'),F=require('./report-facts-node'),B=require('./report-fact-bindings');
const readerFirst=require('./report-native-annual-domain-reader-first');
const FLAG='paidNativeAnnualDomainReader',GENERAL='paidNativeAnnualChangeReader';
const MONEY='year_2027_money',CAREER='year_2027_career';
const GROUPS=[[MONEY],[CAREER],['year_2027',MONEY],[CAREER,'year_2027_relationship']];
const OTHER=['paidNativeBuyerSpending','paidNativeBuyerSynthesis','paidNativeMbtiDimensions','paidNativeEarningReader','paidNativeWorkstyleReader'];
function selected(p){return p?.requestedSections?.includes(MONEY)?MONEY:CAREER;}
function scope(p){
 return p?.stage==='body'&&(Object.getPrototypeOf(p)===Object.prototype||Object.getPrototypeOf(p)===null)&&
 GROUPS.some(g=>eq(g,p.requestedSections))&&
 (eq(p.requestedSections,GROUPS[2])?Object.hasOwn(p,'paidAnnualNatalRepeat')&&p.paidAnnualNatalRepeat===true:!('paidAnnualNatalRepeat'in p))&&
 !Reflect.ownKeys(p).some(k=>typeof k==='string'&&/^qa.*Preview$/.test(k))&&
 !OTHER.some(k=>k in p)&&
 (!(GENERAL in p)||(Object.hasOwn(p,GENERAL)&&p[GENERAL]===true&&eq(p.requestedSections,GROUPS[2])))&&
 !('paidCoreDepthV2'in p&&p.paidCoreDepthV2!==false)&&
 !!p.facts?.calculationInput&&require('./report-calculation-integrity').verify(p.facts).pass;
}
function enabled(p){
 if(!p||!(FLAG in p))return false;
 if(!Object.hasOwn(p,FLAG)||p[FLAG]!==true||!scope(p))throw Error('NATIVE_ANNUAL_DOMAIN_READER_SCOPE_UNVERIFIED');
 return true;
}
function build(packet,task,source,chapterId){
 if(![MONEY,CAREER].includes(chapterId))throw Error('NATIVE_ANNUAL_DOMAIN_READER_CHAPTER_UNVERIFIED');
 if(!packet?.calculationInput||packet.status!=='ready'||!task||!source)throw Error('NATIVE_ANNUAL_DOMAIN_READER_PACKET_REQUIRED');
 const actual=F.build(packet.calculationInput,2027);
 if(actual.status!=='ready'||!['calculationInput','person','chart','targetYear','calculationPolicy','fortune','facts'].every(k=>eq(actual[k],packet[k]))||
    !require('./report-calculation-integrity').verify(packet).pass)throw Error('NATIVE_ANNUAL_DOMAIN_READER_CALCULATION_DRIFT');
 const domain=chapterId===MONEY?'money':'career';
 const expected=(domain==='money'?A.verifiedMoneyReading:A.verifiedCareerReading)(actual);
 if(!eq(expected,task.sourceOwnedAnnualReading??null))throw Error('NATIVE_ANNUAL_DOMAIN_READER_PROOF_DRIFT');
 if(!expected)return null;
 const plan=require('./report-analysis-guidance').preflight(actual)[chapterId].topicTasks.change;
 if(task.mode!=='use-primary'||task.mode!==plan.mode||task.sourcePath!==plan.primaryEvidencePath||
    !eq(task.allowedSourceRefs,plan.allowedSourceRefs)||!expected.sourceRefs.every(ref=>task.allowedSourceRefs.includes(ref))||
    !eq(task.requiredSourceKinds,plan.requiredSourceKinds)||!eq(task.fallbackPaths,plan.verifiedFallbackPaths))
  throw Error('NATIVE_ANNUAL_DOMAIN_READER_TASK_DRIFT');
 const ledger=Object.fromEntries(B.build(actual).map(x=>[x.id,x]));
 for(const ref of [...task.allowedSourceRefs,...(expected.repeatedNatalSourceIds||[])]){
  if(!Object.hasOwn(source,ref)||!eq(source[ref],ledger[ref]))throw Error('NATIVE_ANNUAL_DOMAIN_READER_SOURCE_DRIFT');
 }
 const fields=['id','position','layer','stem','tenGod','traditionalMeaning'];
 const actualCitable=task.allowedSourceRefs.map(ref=>Object.fromEntries(fields.map(k=>[k,ledger[ref][k]])));
 if(!eq(task.citableFacts,actualCitable))throw Error('NATIVE_ANNUAL_DOMAIN_READER_CITABLE_DRIFT');
 const old=(domain==='money'?A.canonicalMoneyReader:A.canonicalCareerReader)(expected);
 const row=copy[domain][expected.natalSource.tenGod+'|'+expected.annualSource.tenGod];
 if(!old||!row||row.length!==2||row.some(v=>typeof v!=='string'||!v.trim()))throw Error('NATIVE_ANNUAL_DOMAIN_READER_ROLE_DRIFT');
 const repeat=expected.repeatedNatalSourceIds?.length?' 태어난 때의 풀이에도 두 뜻이 함께 있어 2027년에 처음 생긴 뜻은 아닙니다.':'';
 const text=[row[0]+repeat,row[1],old.limit].join('\n\n');
 const proof=Object.freeze({...old,text,kind:'verified-native-annual-domain-reader-v1',sourceRefs:Object.freeze([...expected.sourceRefs]),domain,chapter:chapterId,topic:'change'});
 return readerFirst.read(packet,task,source,chapterId,proof);
}
function qualify(p){
 if(!p||FLAG in p||!scope(p))return false;
 const canonical=require('./report-generation-request').compile(p),id=selected(p);
 const task=canonical.task?.chapters?.[id]?.topics?.change;
 return !!(task?.sourceOwnedAnnualReading&&build(p.facts,task,canonical.source,id));
}
module.exports={enabled,qualify,build};
