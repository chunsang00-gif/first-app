'use strict';
// Actual current full authored result, real browser validator and report API
// cache flow; no network/provider/payment calls. This is not authenticity
// verification or a paid-quality approval.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {rehearse,INPUT}=require('./qa-authored-money-full-rehearsal');
const {clientContract}=require('./report-delivery-scope');
const {topics}=require('./report-outline');
const qaSource=fs.readFileSync(require.resolve('./report-validator'),'utf8');
const apiSource=fs.readFileSync(require.resolve('./report-api-contract'),'utf8');
const clone=x=>JSON.parse(JSON.stringify(x));
function browser(values=new Map(),reply=null){
 const requests=[],warnings=[];
 const c={window:{},Date,console:{warn:(...x)=>warnings.push(x)},setTimeout:fn=>fn(),
  sessionStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)},
  fetch:async(url,options)=>{
   requests.push({url,options});
   assert(String(url).startsWith('/api/report-status?id='));
   assert.equal(options.method,undefined); // existing read-only GET
   assert.equal(options.headers['x-report-access-token'],'c'.repeat(64));
   return {ok:true,status:200,json:async()=>clone(reply)};
  }};
 vm.runInNewContext(qaSource,c);vm.runInNewContext(apiSource,c);
 return {qa:c.window.REPORT_VALIDATOR,api:c.window.REPORT_API,values,requests,warnings};
}
function legacyReport(version,counts,ids){
 const sample='자료를 확인하는 과정에서 필요한 조건이 어떤 범위에 해당하는지 살펴봅니다.';
 return {meta:{versions:{schema:version}},sections:ids.map((id,i)=>({
  id,title:'현재 자료 확인 '+i,keyJudgment:'서로 다른 판단 '+i,
  body:Array(counts[i]).fill(sample),bodyLabels:Array(counts[i]).fill('자료 확인'),
  bodyTopics:Array.from({length:counts[i]},(_,j)=>'old-topic-'+j),evidence:['기록한 자료']
 })),finalJudgment:{body:[sample],closingQuestion:'확인할 자료를 나누었습니다.'}};
}
(async()=>{
 const audit=await rehearse(),r=audit.result.report,c=r.meta.deliveryContract;
 assert.equal(audit.result.deliveryContractRequired,true);
 assert.equal(c.valueDisclosure.scope,'delivered');
 assert.equal(c.valueDisclosure.topicCount,c.actualTopicCount);
 assert.equal(c.valueDisclosure.knownPublicSourceOverlapTopicCount,4);
 assert.equal(c.valueDisclosure.selfReportedOnlyTopicCount,2);
 const {qa}=browser();
 assert.deepEqual(clone(qa.TOPICS),Object.fromEntries(Object.entries(topics).map(([k,v])=>[k,Object.keys(v)])));
 assert.equal(qa.validate(r).scopeVerification,'verified-delivery-contract');
 assert(qa.validate(r).pass);
 const args={report:r,packet:require('./report-facts-node').build(INPUT,2027),coverage:audit.result.coverage,qa:audit.result.qa};
 assert.deepEqual(clientContract(args),c);
 assert.throws(()=>clientContract({...args,qa:{...args.qa,pass:false}}));
 const badScope=clone(args);badScope.qa.releaseGate.deliveryScope.actualDeliveredTopics++;
 assert.throws(()=>clientContract(badScope));
 const badPlan=clone(args);badPlan.coverage.plannedIds.pop();
 assert.throws(()=>clientContract(badPlan));
 const mutations=[
  x=>x.sections[0]=null,x=>x.sections[0].body={},x=>x.finalJudgment.body={},
  x=>x.sections[0].body[0]=' ',x=>x.sections[0].bodyLabels[0]={},x=>x.sections[0].evidence[0]='',
  x=>x.sections[0].bodyTopics[0]='temperament-x',x=>x.sections[2].bodyTopics[1]='risk',
  x=>x.sections[0].bodyTopics[1]=x.sections[0].bodyTopics[0],
  x=>x.sections[0].bodyLabels.pop(),x=>x.sections[0].body.pop(),
  x=>{const s=x.sections[0];for(const k of ['body','bodyTopics','bodyLabels'])s[k].reverse();},
  x=>{const s=x.sections[0];for(const k of ['body','bodyTopics','bodyLabels'])s[k].pop();},
  x=>x.sections[0].id='unknown',x=>x.sections[1].id=x.sections[0].id,x=>x.sections.reverse(),
  x=>x.sections.splice(2,1),x=>x.sections.pop(),x=>x.sections.shift(),
  x=>x.meta.deliveryContract.plannedIds.reverse(),
  x=>x.meta.deliveryContract.chapters[0].id='money',
  x=>x.meta.deliveryContract.chapters[0].anchorTopic='temperament',
  x=>x.meta.deliveryContract.chapters[2].anchorTopic='risk',
  x=>x.meta.deliveryContract.chapters[2].allowedTopicIds.push('risk-x'),
  x=>x.meta.deliveryContract.chapters[2].allowedTopicIds.push('earning'),
  x=>x.meta.deliveryContract.chapters[0].allowedTopicIds.reverse(),
  x=>x.meta.deliveryContract.chapters[2].allowedTopicIds.pop(),
  x=>x.meta.deliveryContract.chapters[0].deliveredTopicIds.pop(),
  x=>x.meta.deliveryContract.chapters[0].deliveredTopicIds.reverse(),
  x=>x.meta.deliveryContract.actualTopicCount++,
  x=>x.meta.deliveryContract.actualChapterCount++,
  x=>x.meta.deliveryContract.evidenceEligibleTopicUpperBound++,
  x=>x.meta.deliveryContract.saleApproved=true,x=>x.meta.deliveryContract=null,
  x=>delete x.meta.deliveryContract,x=>delete x.meta.versions.deliveryContract,
  x=>x.meta.deliveryContract.kind='v2',x=>x.cover.highlights[1].sectionId=x.cover.highlights[0].sectionId,
  x=>x.cover.keywords=['one']
 ];
 for(const fn of mutations){
  const x=clone(r);fn(x);
  const result=qa.validate(x);
  assert.equal(result.pass,false,String(fn));assert.equal(result.structuralPass,false,String(fn));
  assert.equal(result.customerSaleApproved,false);
 }
 const legacy=clone(r);delete legacy.meta.deliveryContract;delete legacy.meta.versions.deliveryContract;
 assert(qa.validate(legacy).pass);assert.equal(qa.validate(legacy).scopeVerification,'legacy-scope-unverified');
 for(const [version,counts] of Object.entries({'concise-v1':[3,3,3,3,4,4,3,3,3,2,2,2],
  'concise-v2':[3,2,2,3,4,3,2,2,2,2,2,2],'concise-v3':[2,2,2,3,4,3,2,2,2,2,2,2],
  'concise-v4':[2,4,2,3,4,3,2,2,2,2,2,2]})){
  const old=legacyReport(version,counts,qa.IDS);
  assert(qa.validate(old).pass);assert.equal(qa.validate(old).scopeVerification,'legacy-fixed-layout');
  for(const change of [x=>x.sections.pop(),x=>x.sections[0].body.pop(),x=>x.sections[1].bodyTopics[1]=x.sections[1].bodyTopics[0]]){
   const b=clone(old);change(b);assert(!qa.validate(b).pass);
  }
 }
 const seed=()=>new Map([['reportJobId','existing'],['reportJobAccessToken','c'.repeat(64)]]);
 let b=browser(seed(),{status:'ready',report:r,deliveryContractRequired:true});
 let ready=await b.api.resume();assert.equal(ready.status,'ready');assert(ready.qa.pass);assert.equal(b.requests.length,1);
 assert.equal(JSON.parse(b.values.get('reportCompleted')).deliveryContractRequired,true);
 const again=browser(b.values);ready=await again.api.resume();assert(ready.qa.pass);assert.equal(again.requests.length,0);
 const tamper=clone(r);tamper.sections[2].bodyTopics[1]='risk';
 b=browser(seed(),{status:'ready',report:tamper,deliveryContractRequired:true});
 let invalid=await b.api.resume();assert.equal(invalid.code,'CLIENT_REPORT_SCOPE_INVALID');
 assert(!b.values.has('reportCompleted'));assert.deepEqual(JSON.parse(b.values.get('reportQualityDraft')).report,tamper);
 assert.equal((await b.api.resume()).status,'rejected');assert.equal(b.requests.length,1);
 b=browser(new Map([['reportCompleted',JSON.stringify({status:'ready',report:legacy,deliveryContractRequired:true})]]));
 invalid=await b.api.resume();assert.equal(invalid.code,'CLIENT_REPORT_SCOPE_INVALID');assert.equal(b.requests.length,0);
 b=browser(new Map([['reportCompleted','{broken-json']]));
 invalid=await b.api.resume();assert.equal(invalid.code,'CLIENT_REPORT_CACHE_INVALID');assert.equal(invalid.rawCache,'{broken-json');
 assert.equal(b.values.get('reportCompleted'),'{broken-json');assert.equal(b.requests.length,0);
 b=browser(new Map([...seed(),['reportCompleted','{broken-json']]),{status:'ready',report:r,deliveryContractRequired:true});
 assert((await b.api.resume()).qa.pass);assert.equal(b.requests.length,1);
 console.log('PASS server-origin scope + actual browser validator/cache: 39 malformed mutations, 4 fixed legacy controls, owner GET only, raw preservation, no generation or approval');
})().catch(e=>{console.error(e);process.exitCode=1});
