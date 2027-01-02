'use strict';
// Isolated alternate annual money question. No default/fabricated amount, purchase or observed behaviour.
const Old=require('./qa-third-work-intake-v4'),Family=require('./qa-normal-backup83-current-family'),F=require('./report-facts-node'),Third=require('./qa-third-current-family-v1'),eq=require('node:util').isDeepStrictEqual,h=Family.h;
const key='annualMoneyPlan',choice='confirm:annualMoneyPlan:v1',keys=['availableWon','quoteWon','feeStatus','extraWon'],scope='one-contemplated-appliance-replacement-not-purchased',kind='prospective-work-annual-money-v5';
const exact=(o,k)=>Family.plain(o)&&Object.keys(o).length===k.length&&k.every(z=>Object.hasOwn(o,z));
const won=x=>typeof x==='string'&&/^(?:0|[1-9][0-9]{0,10})$/.test(x);
function context(g){try{
 if(!exact(g,['occurrenceId','scopeChoice','answers'])||!(/^[0-9a-f]{32}$/).test(g.occurrenceId)||g.scopeChoice!==choice||!exact(g.answers,keys))return null;
 const a=g.answers;if(!won(a.availableWon)||!won(a.quoteWon)||BigInt(a.quoteWon)<=0n)return null;
 if(a.feeStatus==='included') {if(a.extraWon!=='0')return null;}
 else if(a.feeStatus==='separate-known'){if(!won(a.extraWon)||BigInt(a.extraWon)<=0n)return null;}
 else if(a.feeStatus==='not-confirmed'){if(a.extraWon!=='not-provided')return null;}
 else return null;
 return Object.freeze({kind,scope,...Object.fromEntries(keys.map(k=>[k,a[k]]))});
 }catch{return null}}
function build(input,raw){try{
 if(!Family.plain(input)||!Family.plain(raw))throw Error('BAD_ANNUAL_MONEY_SCOPE');
 if(!Object.hasOwn(raw.groups??{},key))return Old.build(input,raw);
 const p=F.build(input,2027);if(!Third.valid(p)||!eq(p.chart,{year:'乙巳',month:'辛巳',day:'辛未',hour:'己丑'})||Object.keys(raw.groups).some(k=>![key,'workSchedule'].includes(k)))throw Error('MONEY_SCOPE_WRONG_PROFILE_OR_EXTRA_GROUP');
 const g=raw.groups[key],d=context(g);if(!d)throw Error('MONEY_SCOPE_INCOMPLETE');
 const groups=Object.fromEntries(Object.entries(raw.groups).filter(([k])=>k!==key)),base=Old.build(input,{...raw,groups});if(!base.derivedContexts||base.automaticDefaultCount!==0)throw Error('MONEY_SCOPE_BASE_HOLD');
 if(Object.values(base.occurrenceBindings??{}).some(x=>x.occurrenceId===g.occurrenceId))throw Error('DUPLICATE_OCCURRENCE');
 return {...base,derivedContexts:{...base.derivedContexts,[key]:d},occurrenceBindings:{...base.occurrenceBindings,[key]:{key,occurrenceId:g.occurrenceId,scopeChoice:g.scopeChoice,answersBinding:h(g.answers),typedContextBinding:h(d)}},automaticDefaultCount:0,normalActivation:false,generationAuthorized:false,actualNormalReportCount:0};
 }catch{return {status:'HOLD_INVALID_EXPLICIT_ANNUAL_MONEY_PLAN'}}}
module.exports=Object.freeze({...Old,build,moneyContext:context,moneyKey:key,moneyChoice:choice,moneyKeys:keys,moneyScope:scope,moneyKind:kind});
