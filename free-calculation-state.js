/* Reuse only a truly validated FREE calculation for the same visible input. */
(function(root){
 'use strict';
 const FIELDS=Object.freeze([
  'calendar','birthDate','birthTime','leapMonth','unknownBirthTime',
  'readerDecision','decisionContext','gender','birthplace','name','mbti'
 ]);
 const PLAN_FIELDS=Object.freeze(['project','targetDate','oneTimeCostWon','monthlyCostWon','months','budgetCapWon']);
 const PLAN_IDS=Object.freeze(PLAN_FIELDS.map(f=>'annualPlan-'+f));
 function planAPI(){return root?.REPORT_ANNUAL_PERSONAL_PLAN||(typeof module==='object'&&module.exports?require('./report-annual-personal-plan'):null);}
 function readAnnualPlan(doc){
  const nodes=PLAN_IDS.map(id=>doc?.getElementById?.(id));
  const values=nodes.map(node=>node?.value??'');
  if(!values.some(v=>v!=='' )&&!nodes.some(node=>node?.validity?.badInput))return undefined;
  // Preserve a partial/invalid entry as invalid rather than quietly removing it.
  return Object.fromEntries(PLAN_FIELDS.map((field,i)=>[field,i<2?values[i]:/^\d+$/.test(values[i])?Number(values[i]):values[i]]));
 }
 function key(input){
  if(!input||typeof input!=='object')return null;
  const legacy=FIELDS.map(field=>{
   const v=input[field];
   if(field==='leapMonth'||field==='unknownBirthTime')return v===true;
   if(field==='birthplace'||field==='name'||field==='readerDecision')
    return typeof v==='string'?v.trim():'';
   // This optional self-report DOES NOT alter natal math, but DOES alter
   // what a paid report is written about and the bound order fingerprint.
   // Treat a changed work or skill as a new input requiring a fresh free
   // /api/calculate receipt, even when birth date and time are unchanged.
   if(field==='decisionContext'){
    if(v===undefined||v===null)return null;
    if(!v||typeof v!=='object'||Array.isArray(v))return ['invalid',v];
    return [
     typeof v.currentWork==='string'?v.currentWork.trim():v.currentWork,
     typeof v.targetSkill==='string'?v.targetSkill.trim():v.targetSkill,
     Object.keys(v).filter(k=>k!=='currentWork'&&k!=='targetSkill').sort()
    ];
   }
   return typeof v==='string'?v:'';
  });
  if(input.birthCountry!==undefined)legacy.push(['birthCountry',input.birthCountry]);
  if('annualPersonalPlan' in input){
   try{
    const api=planAPI();if(!api)return null;
    const plan=api.fromInput(input);if(!plan)return null;
    legacy.push(['annualPersonalPlan',...PLAN_FIELDS.map(field=>plan[field])]);
   }catch{return null}
  }
  if('readerReflection' in input){
   try{const api=root?.REPORT_READER_REFLECTION_CONTEXT||(typeof module==='object'&&module.exports?require('./report-reader-reflection-context'):null);if(!api)return null;const context=api.fromInput(input);if(!context)return null;legacy.push(['readerReflection',context]);}catch{return null;}
  }
  return JSON.stringify(legacy);
 }
 function matchesReady(result,input){
  if(result?.status!=='ready'||!result.calculationInput||!input||key(input)===null)return false;
  // The server uses 12:00 only as a placeholder when the birth hour is
  // unknown; that is NOT an additional fact or user-entered clock time.
  const expected={...input,birthTime:input.unknownBirthTime?'12:00':input.birthTime};
  return sameInput(result.calculationInput,expected);
 }
 function sameInput(a,b){const first=key(a),second=key(b);return first!==null&&second!==null&&first===second;}
 const api=Object.freeze({key,matchesReady,sameInput,readAnnualPlan,FIELDS,PLAN_FIELDS,PLAN_IDS});
 if(root)root.FREE_CALCULATION_STATE=api;
 if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='object'?window:null);
