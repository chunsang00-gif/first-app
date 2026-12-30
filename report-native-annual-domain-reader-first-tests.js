'use strict';
// Scratch in-memory authoring change only. Existing actual normal server
// qualifier, compiler, schema, preflight, decoder, checkpoint and QA all run.
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,crypto=require('node:crypto');
const R=x=>require('./'+x),N=R('report-native-annual-domain-reader'),W=R('report-generation-request'),F=R('report-facts-node'),G=R('report-analysis-guidance'),A=R('report-paid-annual-reading'),D=R('report-response-decoder'),P=R('report-provider-preflight'),wire=R('report-wire'),schema=R('report-schema.json'),server=R('server');
const Q=R('report-native-annual-domain-reader-first'),original=Q.read,oldCall=server.callOpenAI,networkGuard=()=>{throw Error('NETWORK_DENIED')};
const ctrl=()=>global.fetch=networkGuard;const names=['money','money00','money64','money90','money94entp','stress86','work62','pressure'];
const targets={money94entp:'year_2027_money',stress86:'year_2027_career',work62:'year_2027_career'};
const cases={money:[['1982-10-17','08:20'],['1990-01-07','02:20'],['1990-10-07','02:20'],['1998-01-07','02:20']],career:[['1982-02-05','20:20'],['1982-04-25','20:20'],['1982-08-05','20:20'],['1982-10-25','20:20'],['1982-02-07','20:20']]};
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
let records=[],actualProviderCalls=0;
server.callOpenAI=async(q,...args)=>{
 const old=global.fetch;
 if(old===networkGuard){actualProviderCalls++;throw Error('OUTSIDE_OFFLINE_FIXTURE');}
 global.fetch=async(...a)=>{
  const res=await old(...a);
  if(q.stage!=='body'||!q.requestedSections.some(id=>id==='year_2027_money'||id==='year_2027_career'))return res;
  return {...res,json:async()=>{const v=await res.json(),spec=JSON.parse(a[1].body);records.push({q:structuredClone(q),raw:JSON.parse(v.output_text),transport:JSON.parse(spec.input[1].content),schema:spec.text.format.schema});return v;}};
 };
 try{return await oldCall(q,...args);}finally{global.fetch=old;}
};
function install(){Q.read=original;}
function prompt(input,id){const p=F.build(input,2027);return {stage:'body',facts:p,requestedSections:[id],analysisGuidance:{...G.forRequest([id],p.person.mbti),editorialBlueprint:G.preflight(p)}};}
function payload(q){const c=W.compile(q),s=W.schema(q,wire.schemaFor(q,schema));assert.deepEqual(P.inspect(q,c,s),[]);return {c,s};}
(async()=>{
 assert.equal(process.env.NODE_ENV,'test');assert(!Object.keys(process.env).some(k=>/^(OPENAI|TOSS|REPORT_MODEL|RENDER)/.test(k)));ctrl();Q.read=(_p,_t,_s,_id,old)=>old;
 const old=new Map(),next=new Map(),direct=[],rows=[];let negative=0,fallback=0,changed=0,resumes=0;
 try{
  for(const n of names){records=[];const m=R('qa-authored-'+n+'-full-rehearsal'),r=await m.rehearse();assert.equal(r.result.status,'ready');old.set(n,{r,records:structuredClone(records),input:m.INPUT});}
  for(const kst of [false,true])for(const domain of ['money','career'])for(const [birthDate,birthTime] of cases[domain]){
   const id='year_2027_'+domain,q=prompt({calendar:'solar',birthDate,birthTime,gender:'male',mbti:'ISFP',...(kst?{birthCountry:'KR',birthplace:'서울'}:{})},id);
   assert(N.qualify(q));const native={...q,paidNativeAnnualDomainReader:true};direct.push({id,q,native,old:payload(q),nativeOld:payload(native)});
  }
  install();
  for(const x of direct){
   assert.deepEqual(payload(x.q),x.old);fallback++;
   const now=payload(x.native),a=x.nativeOld.c.task.chapters[x.id].topics.change.sourceOwnedNativeAnnualDomainReader,b=now.c.task.chapters[x.id].topics.change.sourceOwnedNativeAnnualDomainReader;
   const t=now.c.task.chapters[x.id].topics.change,role=t.sourceOwnedAnnualReading.natalSource.tenGod+'|'+t.sourceOwnedAnnualReading.annualSource.tenGod,eligible=!!Q.reviewed[x.id+':'+role]&&!!t.sourceOwnedAnnualReading.repeatedNatalSourceIds?.length;
   if(eligible){assert.notEqual(a.text,b.text);assert.deepEqual({...b,text:a.text},a);changed++;}
   else{assert.deepEqual(a,b);assert.deepEqual(now,x.nativeOld);fallback++;}
   const pp=structuredClone(x.native.facts),tt=structuredClone(t),ss=structuredClone(now.c.source);tt.sourceOwnedAnnualReading.repeatedNatalSourceIds=['natal.day.stem'];assert.throws(()=>N.build(pp,tt,ss,x.id));negative++;
   const swapped=structuredClone(now.c.source);swapped[b.sourceRefs[1]].position='월간-변조';assert.throws(()=>N.build(x.native.facts,t,swapped,x.id));negative++;
  }
  for(const n of names){records=[];const m=R('qa-authored-'+n+'-full-rehearsal'),r=await m.rehearse();assert.equal(r.result.status,'ready');assert.equal(r.actualModelCalls,0);next.set(n,{r,records:structuredClone(records)});}
  for(const n of names){
   const a=old.get(n),b=next.get(n),r0=structuredClone(a.r.result.report),cp0=structuredClone(a.r.checkpoints),r=b.r.result.report;
   assert.equal(a.r.mockedProviderAttempts,b.r.mockedProviderAttempts);assert.deepEqual(a.r.result.coverage,b.r.result.coverage);assert.deepEqual(r0.meta.deliveryContract,r.meta.deliveryContract);
   const target=targets[n];
   if(target){
    const before=r0.sections.find(s=>s.id===target),after=r.sections.find(s=>s.id===target),i=before.bodyTopics.indexOf('change');
    assert(i>=0);assert.notEqual(before.body[i],after.body[i]);assert.deepEqual(before.evidence,after.evidence);assert.deepEqual(before.bodyLabels,after.bodyLabels);assert.equal(before.title,after.title);assert.equal(before.keyJudgment,after.keyJudgment);
    const oldText=before.body[i];before.body[i]=after.body[i];cp0.flatMap(x=>x.sections).find(s=>s.id===target).body[i]=after.body[i];
    const request=b.records.find(x=>x.q.requestedSections.includes(target));assert(request&&request.q.paidNativeAnnualDomainReader===true);
    const c=W.compile(request.q),s=W.schema(request.q,wire.schemaFor(request.q,schema)),t=c.task.chapters[target].topics.change,proof=t.sourceOwnedNativeAnnualDomainReader;
    assert.equal(proof.text,after.body[i]);assert.deepEqual(D.decode(request.raw,request.q).sections.find(s=>s.id===target),after);
    assert.deepEqual(R('report-source-ledger').usedPaths(after,'change'),proof.sourceRefs);
    for(const edit of [x=>x.text=oldText,x=>x.text+=' 올해 반드시 좋아집니다.',x=>x.label+=' 변경',x=>x.basis.refs.reverse(),x=>x.basis.interpretation+=' 변경',x=>x.basis.condition+=' 변경',x=>x.basis.limit+=' 변경']){
     const bad=structuredClone(request.raw);edit(bad.chapters[target].paragraphs.change);assert.throws(()=>D.decode(bad,request.q));negative++;
    }
    assert.deepEqual(P.inspect(request.q,c,s),[]);const bad=structuredClone(c);bad.task.chapters[target].topics.change.sourceOwnedNativeAnnualDomainReader.text=oldText;assert(P.inspect(request.q,bad,s).length);negative++;
    const wrongSchema=structuredClone(s);const field=wrongSchema.properties.chapters.properties[target].properties.paragraphs.properties.change;const obj=field.anyOf?.find(x=>x.type==='object')||field;obj.properties.text.enum=[oldText];assert(P.inspect(request.q,c,wrongSchema).length);negative++;
    rows.push({name:n,id:target,sourceRefs:proof.sourceRefs,old:oldText,new:after.body[i],unchangedEvidence:hash(after.evidence),sameReceipt:hash(r.meta.deliveryContract)});
   }
   assert.deepEqual(r0,r,n+' non-target report diff');assert.deepEqual(cp0,b.r.checkpoints,n+' non-target checkpoint diff');
   assert.deepEqual(a.r.result.qa,b.r.result.qa,n+' QA changed');
   let count=0;await assert.rejects(R('report-server-contract').generate(a.input,p=>{count++;assert.equal(p.stage,'synthesis');throw Error('EXPECTED_SYNTHESIS')},()=>{},()=>{},b.r.checkpoints,{paidWholeNatalContext:true,enforceBuyerRoute:n!=='pressure'}),/EXPECTED_SYNTHESIS/);assert.equal(count,1);resumes++;
  }
  assert.equal(rows.length,3);assert.equal(actualProviderCalls,0);
  console.log(JSON.stringify({status:'PASS',actualNormalReports:names.length,changedWholeRows:rows.length,directCases:direct.length,directChanged:changed,exactFallbacks:fallback,negative,resumes,actualProviderCalls,saleApproved:false,rows},null,2));
 }finally{Q.read=original;server.callOpenAI=oldCall;}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
