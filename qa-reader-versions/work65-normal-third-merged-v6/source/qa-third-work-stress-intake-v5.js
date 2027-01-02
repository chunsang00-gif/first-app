'use strict';
// A separate explicitly confirmed everyday request, not career/learning,
// money, health, historical behavior or annual approval. No default choices.
const Old=require('./qa-third-work-intake-v4'),Family=require('./qa-normal-backup83-current-family'),F=require('./report-facts-node'),Third=require('./qa-third-current-family-v1'),eq=require('node:util').isDeepStrictEqual,h=Family.h;
const key='stressRequest',choice='confirm:stressRequest:v1',keys=['requestType','overlap','offeredScope','responseChoice'],scope='one-separate-noncareer-everyday-request',kind='prospective-work65-stress-request-v5';
const enums={requestType:['regular-promise','new-request'],overlap:['overlap','separate'],offeredScope:['whole','part','none'],responseChoice:['scope-only','scope-and-reason']};
const exact=(o,k)=>Family.plain(o)&&Object.keys(o).length===k.length&&k.every(z=>Object.hasOwn(o,z));
function context(g){try{
 if(!exact(g,['occurrenceId','scopeChoice','answers'])||!/^[0-9a-f]{32}$/.test(g.occurrenceId)||g.scopeChoice!==choice||!exact(g.answers,keys)||!keys.every(k=>enums[k].includes(g.answers[k])))return null;
 return Object.freeze({kind,scope,...Object.fromEntries(keys.map(k=>[k,g.answers[k]]))});
 }catch{return null}}
function build(input,raw){try{
 if(!Family.plain(input)||!Family.plain(raw))throw Error('INVALID_STRESS_INPUT');
 if(!Object.hasOwn(raw.groups??{},key))return Old.build(input,raw);
 if(!exact(raw,['kind','groups','sharedCareer'])||raw.kind!=='qa-occurrence-intake-v12-all-six'||raw.sharedCareer!==null||Object.keys(raw.groups).some(k=>![key,'workSchedule'].includes(k)))throw Error('INVALID_STRESS_SCOPE');
 const p=F.build(input,2027);if(!Third.valid(p)||!eq(p.chart,{year:'乙巳',month:'辛巳',day:'辛未',hour:'己丑'})||p.person.readerDecision!=='기존 일을 유지할지 새로운 기술을 배울지 고민입니다.')throw Error('WRONG_STRESS_PROFILE');
 const g=raw.groups[key],d=context(g);if(!d)throw Error('STRESS_SCOPE_UNCONFIRMED_OR_INCOMPLETE');
 const groups=Object.fromEntries(Object.entries(raw.groups).filter(([k])=>k!==key)),base=Old.build(input,{...raw,groups});if(!base.derivedContexts||base.automaticDefaultCount!==0||Object.values(base.occurrenceBindings).some(x=>x.occurrenceId===g.occurrenceId))throw Error('STRESS_BASE_OR_DUPLICATE_OCCURRENCE');
 return {...base,derivedContexts:{...base.derivedContexts,[key]:d},occurrenceBindings:{...base.occurrenceBindings,[key]:{key,occurrenceId:g.occurrenceId,scopeChoice:g.scopeChoice,answersBinding:h(g.answers),typedContextBinding:h(d)}},automaticDefaultCount:0,normalActivation:false,generationAuthorized:false,actualNormalReportCount:0};
 }catch{return {status:'HOLD_INVALID_EXPLICIT_STRESS_REQUEST'}}}
module.exports=Object.freeze({...Old,build,context,key,choice,keys,scope,kind,enums});
