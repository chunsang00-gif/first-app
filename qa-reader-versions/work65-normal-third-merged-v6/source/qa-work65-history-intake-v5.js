'use strict';
const Old=require('./qa-third-work-intake-v4'),History=require('./qa-work65-history-source-v5'),F=require('./report-facts-node'),Plain=require('./qa-normal-backup83-current-family').plain,h=require('./qa-normal-backup83-current-family').h;
const key=History.KEY;
function build(input,raw){try{
 if(!Plain(input)||!Plain(raw)||!raw.groups||!Plain(raw.groups))throw Error('BAD_HISTORY_INPUT');
 if(!Object.hasOwn(raw.groups,key))return Old.build(input,raw);
 const packet=F.build(input,2027),g=raw.groups[key],c=History.context(g);if(!History.validPacket(packet)||!c||!History.derived(packet,c)||Object.keys(raw.groups).some(k=>![key,'workSchedule'].includes(k)))throw Error('BAD_HISTORY_SCOPE_OR_PROFILE');
 const other=Object.fromEntries(Object.entries(raw.groups).filter(([k])=>k!==key));if(Object.values(other).some(z=>z.occurrenceId===g.occurrenceId))throw Error('DUPLICATE_OCCURRENCE');
 const base=Old.build(input,{...raw,groups:other});if(!base.derivedContexts||base.automaticDefaultCount!==0||Object.keys(base.derivedContexts).some(k=>k!=='workSchedule'))throw Error('BAD_BASE_INTAKE');
 return {...base,derivedContexts:{...base.derivedContexts,[key]:c},occurrenceBindings:{...base.occurrenceBindings,[key]:{key,occurrenceId:g.occurrenceId,scopeChoice:g.scopeChoice,answersBinding:h(g.answers),typedContextBinding:h(c)}},automaticDefaultCount:0,normalActivation:false,generationAuthorized:false,actualNormalReportCount:0};
 }catch{return{status:'HOLD_INVALID_WORK65_EXPLICIT_HISTORY'}}}
module.exports=Object.freeze({...Old,build,historyKey:key,historyChoice:History.CHOICE,historyFields:History.fields,deriveHistory:History.context});
