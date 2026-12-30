'use strict';
// Actual independent whole-report comparison. Baseline disables only the
// new nonbuyer-money and day-singleton ordinary writer qualifiers.
const assert=require('node:assert/strict'),M=require('./report-native-nonbuyer-money-reader'),R=require('./report-native-relationship-singleton-reader');
const old={money:M.qualify,relationship:R.qualify};
function baseline(on){M.qualify=on?()=>false:old.money;R.qualify=on?()=>false:old.relationship;}
const targets=[['money','spending'],['money','risk'],['relationship','closeness'],['relationship','coordination']];
function apply(a,b){
 const rows=[];
 for(const [id,topic] of targets){
  const x=a.sections.find(s=>s.id===id),y=b.sections.find(s=>s.id===id),i=x?.bodyTopics?.indexOf(topic)??-1;
  if(i<0)continue;
  assert.equal(i,y.bodyTopics.indexOf(topic));
  const ei=x.evidence.findIndex(e=>e.startsWith(topic+': ')),ej=y.evidence.findIndex(e=>e.startsWith(topic+': '));assert(ei>=0&&ej>=0);
  if(x.body[i]===y.body[i]&&x.bodyLabels[i]===y.bodyLabels[i]&&x.evidence[ei]===y.evidence[ej])continue;
  x.body[i]=y.body[i];x.bodyLabels[i]=y.bodyLabels[i];x.evidence[ei]=y.evidence[ej];rows.push(id+'.'+topic);
 }
 const x=a.sections.find(s=>s.id==='relationship'),y=b.sections.find(s=>s.id==='relationship');let header=false;
 if(x&&y&&(x.title!==y.title||x.keyJudgment!==y.keyJudgment)){x.title=y.title;x.keyJudgment=y.keyJudgment;header=true;}
 return {rows,header};
}
function compare(a,b,expected){
 assert.equal(a.result.status,'ready');assert.equal(b.result.status,'ready');
 const report=structuredClone(a.result.report),delta=apply(report,b.result.report);assert.deepEqual(delta,expected);assert.deepEqual(report,b.result.report);
 const cp=structuredClone(a.checkpoints);assert.equal(cp.length,b.checkpoints.length);for(let i=0;i<cp.length;i++)apply(cp[i],b.checkpoints[i]);assert.deepEqual(cp,b.checkpoints);
 assert.deepEqual(a.result.coverage,b.result.coverage);assert.deepEqual(a.result.qa,b.result.qa);
 assert.deepEqual(a.result.report.finalJudgment,b.result.report.finalJudgment);assert.equal(b.result.report.meta.deliveryContract.saleApproved,false);
 return delta;
}
const expected={
 'money-full':{rows:[],header:false},
 'money00-full':{rows:['relationship.closeness','relationship.coordination'],header:true},
 'money64-full':{rows:[],header:false},
 'money90-full':{rows:[],header:false},
 'money94entp-full':{rows:[],header:false},
 'pressure-full':{rows:[],header:false},
 'stress86-full':{rows:['money.spending','relationship.closeness'],header:true},
 'work62-full':{rows:['money.spending','money.risk','relationship.closeness'],header:true}
};
(async()=>{
 const rows=[];try{
  for(const [name,delta] of Object.entries(expected)){
   const m=require('./qa-authored-'+name+'-rehearsal'),variant=name==='money-full'?'all-dimensions':'authored';
   baseline(true);const a=await m.rehearse(variant);baseline(false);const b=await m.rehearse(variant);
   assert.equal(a.actualModelCalls+b.actualModelCalls+a.merchantCalls+b.merchantCalls,0);rows.push({name,...compare(a,b,delta)});
  }
  const m=require('./qa-authored-stress86-full-rehearsal');
  baseline(true);const a=await m.rehearse('authored',true);baseline(false);const b=await m.rehearse('authored',true);
  assert.equal(a.actualModelCalls+b.actualModelCalls+a.merchantCalls+b.merchantCalls,0);const reverse=compare(a,b,expected['stress86-full']);
  console.log(JSON.stringify({rows,reverse,actualProviderCalls:0,saleApproved:false}));
 }finally{baseline(false);}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
