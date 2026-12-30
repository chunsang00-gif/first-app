'use strict';
// Historical marked compiler rehearsals intentionally preserve their original
// pre-promotion baselines. New ordinary-generation tests never use this helper.
// No public server/transport option; scoped private test stub restored on error.
async function historical(fn){
 if(process.env.NODE_ENV!=='test'||Object.keys(process.env).some(k=>/^RENDER(?:_|$)|^(?:OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT_MODEL)(?:_|$)/.test(k)))throw Error('keyless environment required');
 const m=require('./report-native-fixed-reader'),previous=m.adapt;
 const spending=require('./report-native-buyer-spending'),priorSpending=spending.qualify;
 const summary=require('./report-paid-native-buyer-synthesis'),priorSummary=summary.qualify;
 const domains=require('./report-native-domain-readers'),priorDomains=domains.qualify;
 const annual=require('./report-native-annual-reader'),priorAnnual=annual.qualify;
 const comparison=require('./report-native-mbti-comparison'),priorComparison=comparison.qualify;
 const relationship=require('./report-native-relationship-pair'),priorRelationship=relationship.qualify;
 const expression=require('./report-native-relationship-expression'),priorExpression=expression.qualify;
 const annualDomain=require('./report-native-annual-domain-reader'),priorAnnualDomain=annualDomain.qualify;
 const nonbuyerMoney=require('./report-native-nonbuyer-money-reader'),priorNonbuyerMoney=nonbuyerMoney.qualify;
 const singletonRelationship=require('./report-native-relationship-singleton-reader'),priorSingletonRelationship=singletonRelationship.qualify;
 const growth=require('./report-native-career-growth-reader'),priorGrowth=growth.qualify;
 const stress=require('./report-native-stress-reader'),priorStress=stress.qualify;
 const mbtiOmission=require('./report-native-mbti-difference-omission'),priorOmission=mbtiOmission.ordinaryPlan;
 m.adapt=(_request,result)=>({result,changed:[]});
 // The historical preview intentionally measures its pre-promotion baseline;
 // its explicit preview scope must never be combined with ordinary authoring.
 spending.qualify=()=>false;
 summary.qualify=()=>false;
 domains.qualify=()=>false;
 annual.qualify=()=>false;
 comparison.qualify=()=>false;
 relationship.qualify=()=>false;
 expression.qualify=()=>false;
 annualDomain.qualify=()=>false;
 nonbuyerMoney.qualify=()=>false;
 singletonRelationship.qualify=()=>false;
 growth.qualify=()=>false;
 stress.qualify=()=>false;
 mbtiOmission.ordinaryPlan=(_packet,plan)=>plan;
 try{return await fn();}finally{m.adapt=previous;spending.qualify=priorSpending;summary.qualify=priorSummary;domains.qualify=priorDomains;annual.qualify=priorAnnual;comparison.qualify=priorComparison;relationship.qualify=priorRelationship;expression.qualify=priorExpression;annualDomain.qualify=priorAnnualDomain;stress.qualify=priorStress;growth.qualify=priorGrowth;nonbuyerMoney.qualify=priorNonbuyerMoney;singletonRelationship.qualify=priorSingletonRelationship;mbtiOmission.ordinaryPlan=priorOmission;}
}
module.exports={historical};
