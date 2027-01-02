'use strict';
// Composite keyless diagnostic. Each lane's own validation still runs on its
// exact explicit subgroup; globally unique occurrences and identical common
// base are checked before combining derived values. No default or cross-scope.
const eq=require('node:util').isDeepStrictEqual,F=require('./report-facts-node'),Plain=require('./qa-normal-backup83-current-family').plain,h=require('./qa-normal-backup83-current-family').h,Base=require('./qa-third-work-intake-v4'),Family=require('./qa-third-current-family-v1');
const lanes=[['history',['decisionHistory'],'./qa-work65-history-intake-v5'],['money',['annualMoneyPlan'],'./qa-third-work-money-intake-v5'],['stress',['stressRequest'],'./qa-third-work-stress-intake-v5'],['relation',['relationHandoff','annualRelationPlan','annualRecordAction'],'./qa-third-work65-relation-intake-v5']];
const keys=Object.freeze(['workSchedule',...lanes.flatMap(x=>x[1])].sort()),exact=(x,ks)=>Plain(x)&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k));
function subset(groups,ks){return Object.fromEntries(Object.entries(groups).filter(([k])=>ks.includes(k)))}
function build(input,raw){try{
 if(!Plain(input)||!exact(raw,['kind','groups','sharedCareer'])||raw.kind!=='qa-occurrence-intake-v12-all-six'||raw.sharedCareer!==null||!Plain(raw.groups)||Object.keys(raw.groups).some(k=>!keys.includes(k)))throw Error('MERGED_SCOPE_SHAPE');
 const p=F.build(input,2027);if(!Family.valid(p)||!eq(p.chart,{year:'乙巳',month:'辛巳',day:'辛未',hour:'己丑'}))throw Error('MERGED_SCOPE_FAMILY');
 const ids=new Set();for(const g of Object.values(raw.groups)){if(!exact(g,['occurrenceId','scopeChoice','answers'])||typeof g.occurrenceId!=='string'||!/^[a-f0-9]{32}$/.test(g.occurrenceId)||ids.has(g.occurrenceId)||!Plain(g.answers))throw Error('MERGED_SCOPE_OCCURRENCE');ids.add(g.occurrenceId);}
 const b=Base.build(input,{...raw,groups:subset(raw.groups,['workSchedule'])});if(!b.derivedContexts||b.automaticDefaultCount!==0||!eq(Object.keys(b.derivedContexts).sort(),Object.keys(subset(raw.groups,['workSchedule'])).sort()))throw Error('MERGED_BASE_SCOPE');
 const derived={...b.derivedContexts},bindings={...b.occurrenceBindings};
 for(const [,own,mod] of lanes){
  const selected=subset(raw.groups,own);if(!Object.keys(selected).length)continue;
  const lane= require(mod).build(input,{...raw,groups:subset(raw.groups,['workSchedule',...own])});
  if(!lane.derivedContexts||lane.automaticDefaultCount!==0||!eq(subset(lane.derivedContexts,['workSchedule']),subset(b.derivedContexts,['workSchedule']))||!eq(subset(lane.occurrenceBindings,['workSchedule']),subset(b.occurrenceBindings,['workSchedule']))||!eq(Object.keys(subset(lane.derivedContexts,own)).sort(),Object.keys(selected).sort())||Object.keys(lane.derivedContexts).some(k=>!['workSchedule',...own].includes(k)))throw Error('MERGED_LANE_SCOPE_OR_UNKNOWN_'+mod);
  for(const [k,g] of Object.entries(selected)){
   const d=lane.derivedContexts[k],bind=lane.occurrenceBindings[k];if(!d||!bind||Object.hasOwn(derived,k)||Object.hasOwn(bindings,k)||bind.key!==k||bind.occurrenceId!==g.occurrenceId||bind.scopeChoice!==g.scopeChoice||bind.answersBinding!==h(g.answers)||bind.typedContextBinding!==h(d))throw Error('MERGED_LANE_BINDING');
   derived[k]=d;bindings[k]=bind;
  }
 }
 if(!eq(Object.keys(derived).sort(),Object.keys(raw.groups).sort()))throw Error('MERGED_NO_DEFAULTS');
 return {...b,derivedContexts:derived,occurrenceBindings:bindings,automaticDefaultCount:0,normalActivation:false,generationAuthorized:false,actualNormalReportCount:0};
 }catch{return {status:'HOLD_INVALID_MERGED_EXPLICIT_SCOPE',automaticDefaultCount:0,normalActivation:false,generationAuthorized:false,actualNormalReportCount:0}}}
module.exports=Object.freeze({...Base,build,keys,deriveRelation:require('./qa-third-work65-relation-intake-v5').deriveRelation});
