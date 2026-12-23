'use strict';
// Offline audit of actual *retained mock* bodies, not a count of independent
// premium interpretations, not the 35 editorial criteria, not a live API.
const assert=require('node:assert/strict');
const outline=require('./report-outline').topics;
const facts=require('./report-facts-node'),guidance=require('./report-analysis-guidance');
const select=require('./report-chapter-selection').select;
const groups=require('./report-paid-batch-plan').chapterGroups;
const all=Object.entries(outline).flatMap(([c,ts])=>Object.keys(ts).map(t=>c+'.'+t));
const profileIds=['money','pressure','money64','money90','money00','stress86','work62','money94entp'];
const flags={
 freeOverlapProfiles:'knownPublicSourceOverlapTopicIds',
 selfReportedProfiles:'selfReportedOnlyTopicIds',
 frameworkComparisonProfiles:'frameworkComparisonTopicIds',
 annualRoleRepeatProfiles:'annualRoleAlreadyNatalTopicIds',
 annualBranchRepeatProfiles:'annualPairAlreadyNatalTopicIds',
 annualPriorPairRepeatProfiles:'sameNatalPairAlreadyDeliveredTopicIds'
};
async function audit(){
 if(process.env.NODE_ENV!=='test'||process.env.RENDER==='true')throw Error('OFFLINE_QA_ONLY');
 const rows=all.map(id=>({id,mockDeliveredProfiles:[],structuralEligibleProfiles:[],
  missingEvidenceModes:{},...Object.fromEntries(Object.keys(flags).map(k=>[k,[]])),independentPaidValueApproved:false}));
 const profiles=[];
 for(const id of profileIds){
  const mod=require('./qa-authored-'+id+'-full-rehearsal'),run=await mod.rehearse();
  assert.equal(run.actualModelCalls,0);assert.equal(run.merchantCalls,0);assert.equal(run.result.status,'ready');
  const input=mod.INPUT,packet=facts.build(input,2027),blueprint=guidance.preflight(packet);
  assert.equal(packet.status,'ready');
  const choice=select(groups,blueprint,{mode:'adaptive-v1',readerQuestion:packet.person.readerDecision,mbti:packet.person.mbti});
  const report=run.result.report,delivered=report.sections.flatMap(s=>s.bodyTopics.map(t=>s.id+'.'+t));
  assert(delivered.every(t=>all.includes(t)));assert.equal(new Set(delivered).size,delivered.length);
  const d=report.meta.deliveryContract.valueDisclosure;
  assert(require('./report-value-disclosure').validate(d,{scope:'delivered',topicIds:delivered}));
  const gate=require('./report-paid-core-precharge-value').inspect(input);
  profiles.push({id,deliveredChapters:report.sections.length,deliveredTopics:delivered.length,
   normalRouteAvailable:gate.eligible,isolatedQaOnly:run.normalRouteBlocked===true,
   actualProviderGenerated:false,independentPaidValueApproved:false});
  for(const row of rows){
   const [chapter,t]=row.id.split('.'),task=blueprint[chapter]?.topicTasks?.[t];
   assert(task);
   if(choice.plannedIds.includes(chapter)&&task.mode!=='state-limits')row.structuralEligibleProfiles.push(id);
   else row.missingEvidenceModes[id]=choice.omitted.find(x=>x.id===chapter)?.reason||task.mode;
   if(!delivered.includes(row.id))continue;
   row.mockDeliveredProfiles.push(id);
   for(const [field,flag] of Object.entries(flags))if(d[flag].includes(row.id))row[field].push(id);
  }
 }
 for(const row of rows){
  if(row.mockDeliveredProfiles.length){row.reason='mock-delivered-not-paid-approved';continue;}
  const [chapter,topic]=row.id.split('.');
  if(['decision','integrated_judgment'].includes(chapter)){
   assert.equal(row.structuralEligibleProfiles.length,0);
   assert(Object.values(row.missingEvidenceModes).every(x=>/buyer-choice|explicit-buyer-choice|pressure-choice/.test(x)));
   row.reason='duplicate-buyer-choice-policy';
  }else if(chapter.startsWith('year_2027_')&&topic==='action'){
   assert.equal(row.structuralEligibleProfiles.length,0);
   row.reason='annual-action-no-independent-evidence';
  }else if(row.id==='mbti_contradiction.difference'){
   assert(row.structuralEligibleProfiles.length>0);
   row.reason='candidate-without-independent-delivered-comparison';
  }else row.reason='not-yet-delivered-in-reviewed-mocks';
 }
 return {kind:'qa-35-delivery-evidence-audit-v1',catalogChapters:Object.keys(outline).length,catalogTopics:all.length,
  mockProfiles:profiles.length,normalMockProfiles:profiles.filter(p=>!p.isolatedQaOnly).length,isolatedQaOnlyProfiles:profiles.filter(p=>p.isolatedQaOnly).length,
  mockChapterUnion:new Set(rows.filter(r=>r.mockDeliveredProfiles.length).map(r=>r.id.split('.')[0])).size,mockParagraphs:profiles.reduce((n,p)=>n+p.deliveredTopics,0),mockTopicUnion:rows.filter(r=>r.mockDeliveredProfiles.length).length,
  profiles,rows,actualProviderManuscripts:0,actualPaidValueApprovedTopics:0,canPromise12x35:false,saleApproved:false};
}
if(require.main===module)audit().then(x=>console.log(JSON.stringify(x,null,2))).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={audit};
