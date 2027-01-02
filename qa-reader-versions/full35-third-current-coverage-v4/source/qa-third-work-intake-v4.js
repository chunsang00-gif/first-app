'use strict';
// Feature-off explicit synthetic work/learning schedule. No factual account,
// fallback defaults, implied consent, or conversion of money to time.
const Old=require('./qa-normal-distinct-intake-v3'),Family=require('./qa-normal-backup83-current-family'),F=require('./report-facts-node'),Third=require('./qa-third-current-family-v1'),eq=require('node:util').isDeepStrictEqual,h=Family.h;
const key='workSchedule',choice='confirm:workSchedule:v1',keys=['availableMinutes','prepareCurrentMinutes','practiceNewMinutes','fixedChoice'],scope='same-week-nonoverlap-extra-activity-minutes',kind='prospective-work-schedule-v4';
const exact=(o,k)=>Family.plain(o)&&Object.keys(o).length===k.length&&k.every(z=>Object.hasOwn(o,z));
function context(g){try{
 if(!exact(g,['occurrenceId','scopeChoice','answers'])||!(/^[0-9a-f]{32}$/).test(g.occurrenceId)||g.scopeChoice!==choice||!exact(g.answers,keys))return null;
 if(!keys.slice(0,3).every(k=>typeof g.answers[k]==='string'&&/^(?:0|[1-9][0-9]{0,4})$/.test(g.answers[k])&&BigInt(g.answers[k])<=10080n)||!['current','new','both','neither'].includes(g.answers.fixedChoice))return null;
 if(keys.slice(0,3).every(k=>g.answers[k]==='0'))return null;
 return Object.freeze({kind,scope,...Object.fromEntries(keys.map(k=>[k,g.answers[k]]))});
 }catch{return null}}
function build(input,raw){try{
 if(!Family.plain(input)||!Family.plain(raw))throw Error('BAD_WORK_SCOPE');
 if(!Object.hasOwn(raw.groups??{},key))return Old.build(input,raw);
 const p=F.build(input,2027);if(!Third.valid(p)||!eq(p.chart,{year:'乙巳',month:'辛巳',day:'辛未',hour:'己丑'})||Object.keys(raw.groups).some(k=>k!==key))throw Error('WORK_SCOPE_WRONG_PROFILE_OR_EXTRA_GROUP');
 const g=raw.groups[key],d=context(g);if(!d)throw Error('WORK_SCOPE_INCOMPLETE');
 const base=Old.build(input,{...raw,groups:{}});if(!base.derivedContexts||Object.keys(base.derivedContexts).length||base.automaticDefaultCount!==0)throw Error('WORK_SCOPE_BASE_HOLD');
 return {...base,derivedContexts:{[key]:d},occurrenceBindings:{...base.occurrenceBindings,[key]:{key,occurrenceId:g.occurrenceId,scopeChoice:g.scopeChoice,answersBinding:h(g.answers),typedContextBinding:h(d)}},automaticDefaultCount:0,normalActivation:false,generationAuthorized:false,actualNormalReportCount:0};
 }catch{return {status:'HOLD_INVALID_EXPLICIT_WORK_SCHEDULE'}}}
module.exports=Object.freeze({...Old,build,context,key,choice,keys,scope,kind});
