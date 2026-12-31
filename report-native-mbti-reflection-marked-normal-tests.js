'use strict';
// Fresh actual normal mock only. No archive/checkpoint resume, provider,
// merchant or old approval. Factory returns authored raw response.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),eq=require('node:util').isDeepStrictEqual,{generate,generateMarkedReflectionForOfflineQA}=require('./report-server-contract'),author=require('./qa-native-mbti-reflection-marked-author'),S=require('./report-mbti-reflection-source'),F=require('./report-facts-node');
const ctx={kind:'reader-reflection-v1',mbtiTraining:{commonTiming:'fixed',first:{procedure:'known',understanding:'own'},second:{procedure:'unclear',understanding:'help'}}};
const input={...author.INPUT,readerReflection:ctx};
async function run(){
 A.equal(process.env.NODE_ENV,'test');A(!Object.keys(process.env).some(k=>/^(?:RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID)(?:_|$)/.test(k)));
 let external=0;global.fetch=async()=>{external++;throw Error('NO_NETWORK')};
 await A.rejects(()=>generate(input,()=>A.fail('forbidden public marker callback')),/READER_REFLECTION_PREVIEW_ONLY/);
 const source=S.evidence(F.build(input,2027));A(source);
 async function scenario(marked){
 const source=S.evidence(F.build(marked,2027));A(source);const requests=[],accepted=[];
 const result=await generateMarkedReflectionForOfflineQA(marked,({wire,wireSchema,reflection,stage,ids})=>{
  if(requests.length===0){A.deepEqual(ids,['saju_core']);A(!JSON.stringify(wire).includes(input.readerDecision));A(!JSON.stringify(wire).includes('readerReflection'));}
  if(reflection){A.equal(accepted.length,4);A.deepEqual(ids,['mbti_contradiction']);A.deepEqual(reflection,S.row(source));}
  const raw=author.responseFor(wire,wireSchema,'authored');if(reflection)raw.chapters.mbti_contradiction.paragraphs.difference=structuredClone(reflection);
  requests.push({stage,ids,reflection:!!reflection});return raw;
 },()=>{},batch=>accepted.push(structuredClone(batch)));
 A.equal(result.status,'ready');A.deepEqual(result.qa.errors,[]);A.deepEqual(result.qa.warnings,[]);A.equal(result.report.meta.deliveryContract.actualChapterCount,7);A.equal(result.report.meta.deliveryContract.actualTopicCount,13);A.equal(result.report.meta.deliveryContract.saleApproved,false);
 A.equal(requests.length,6);A.equal(accepted.length,5);A.equal(requests.filter(x=>x.reflection).length,1);
  const receipt=result.report.meta.deliveryContract.reflectionAdmission;
 A(receipt);A.equal(receipt.kind,'marked-reflection-dev-structural-v2');A.equal(receipt.additionalStructuralTopicCount,1);A.deepEqual(receipt.context,marked.readerReflection.mbtiTraining);A.equal(receipt.priorDeliveredSectionDigests.length,4);A.deepEqual(receipt.priorBatchChapterIds,accepted.slice(0,-1).map(b=>b.ids));A.equal(receipt.independentPaidValueApproved,false);
 const window={},ctx=vm.createContext({window});vm.runInContext(fs.readFileSync('report-mbti-reflection-receipt-proof.js','utf8'),ctx);vm.runInContext(fs.readFileSync('report-validator.js','utf8'),ctx);
 A(window.REPORT_VALIDATOR.validate(result.report).pass);
 const helper=require('./report-mbti-reflection-receipt-proof'),coordinated=structuredClone(result.report),ca=coordinated.meta.deliveryContract.reflectionAdmission;
 coordinated.meta.chart.month='辛卯'; // wrong hidden source even with recomputed digests and otherwise internally consistent forged body
 const rehash=helper.binding(coordinated,ca.priorBatchChapterIds,ca.context);Object.assign(ca,rehash);A(!window.REPORT_VALIDATOR.validate(coordinated).pass);
 const coherent=structuredClone(result.report),c=coherent.meta.deliveryContract.reflectionAdmission;[c.context.first,c.context.second]=[c.context.second,c.context.first];const m=coherent.sections.find(s=>s.id==='mbti_contradiction'),k=m.bodyTopics.indexOf('difference'),r=helper.row(coherent.meta.mbti,c.context);m.body[k]=r.text;m.bodyLabels[k]=r.label;m.evidence[k]=helper.expectedEvidence(r);Object.assign(c,helper.binding(coherent,c.priorBatchChapterIds,c.context));
 A(window.REPORT_VALIDATOR.validate(coherent).pass,'structural consistency is not authentication');A.equal(c.authenticatedPaidReceipt,false);A.equal(c.saleApproved,false);

 // Actual normal reader + saved export using the candidate validator, not
 // a standalone preview. No report metadata mutation or invented topic.
 const win={addEventListener(){},CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>author.INPUT},REPORT_SHARE:{mount(){},mountFull(){}}},target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const readerVM=vm.createContext({window:win,document:{body:{classList:{add(){}}},getElementById(){return null}},console:{warn(){}},requestAnimationFrame:fn=>fn()});
 for(const f of Array.from(fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g),x=>x[1]).filter(f=>/^(?:report-native-|report-mbti-reflection-receipt-proof\.js$|report-paid-reader-question-domain\.js$|report-readable-export\.js$|report-validator\.js$|report-renderer\.js$)/.test(f)))vm.runInContext(fs.readFileSync(f,'utf8'),readerVM);
 const before=JSON.stringify(result.report),live=win.REPORT_RENDERER.render(result.report,target),saved=win.REPORT_READER_EXPORT.build(result.report);
 A(live.pass&&live.structuralPass);A.equal(JSON.stringify(result.report),before);
 const mbti=result.report.sections.find(s=>s.id==='mbti_contradiction'),ix=mbti.bodyTopics.indexOf('difference');
 for(const out of [target.innerHTML,saved])for(const paragraph of mbti.body[ix].split('\n\n'))A(out.includes(paragraph));
 A.equal((target.innerHTML.match(/id="topic-/g)||[]).length,13);A.equal((saved.match(/id="part-\d+-topic-/g)||[]).length,13);

 for(const edit of [x=>x.meta.deliveryContract.reflectionAdmission.saleApproved=true,x=>x.meta.deliveryContract.reflectionAdmission.context.first.procedure='forged',x=>x.meta.deliveryContract.reflectionAdmission.markerIdentity='0'.repeat(64),x=>x.meta.deliveryContract.reflectionAdmission.priorDeliveredSectionDigests=x.meta.deliveryContract.reflectionAdmission.priorDeliveredSectionDigests.map((_,i)=>String(i).repeat(64)),x=>x.meta.deliveryContract.reflectionAdmission.context.commonTiming='open',x=>x.meta.chart.month='辛卯',x=>x.meta.deliveryContract.reflectionAdmission.sourceRefs.reverse(),x=>delete x.meta.versions.reflectionAdmission,x=>delete x.meta.deliveryContract.reflectionAdmission,x=>x.meta.deliveryContract.reflectionAdmission.priorDeliveredSectionDigests.pop(),x=>x.meta.deliveryContract.reflectionAdmission.priorBatchChapterIds.reverse()]){const z=structuredClone(result.report);edit(z);A(!window.REPORT_VALIDATOR.validate(z).pass);}
 return result;
 }
 const first=await scenario(input),reverse=structuredClone(input);[reverse.readerReflection.mbtiTraining.first,reverse.readerReflection.mbtiTraining.second]=[reverse.readerReflection.mbtiTraining.second,reverse.readerReflection.mbtiTraining.first];
 const second=await scenario(reverse);
 const strip=x=>x.report.sections.map(s=>{if(s.id!=='mbti_contradiction')return s;const c=structuredClone(s),i=c.bodyTopics.indexOf('difference');for(const k of ['bodyTopics','body','bodyLabels','evidence'])c[k].splice(i,1);return c;});
 A.deepEqual(strip(first),strip(second),'other chapter/rows changed with recollection order');
 const row=r=>{const c=r.report.sections.find(s=>s.id==='mbti_contradiction');return c.body[c.bodyTopics.indexOf('difference')];};
 A.equal(row(first).split('\n\n')[0],row(second).split('\n\n')[0]);A.notEqual(row(first),row(second));
 A.notEqual(first.report.meta.deliveryContract.reflectionAdmission.markerIdentity,second.report.meta.deliveryContract.reflectionAdmission.markerIdentity);
 const unsupported={...input,birthDate:'2000-06-15'};A.equal(S.evidence(F.build(unsupported,2027)),null);
 await A.rejects(()=>generateMarkedReflectionForOfflineQA(unsupported,()=>A.fail('no source callback')));
 const H=require('./report-native-mbti-reflection-offline'),state=H.begin(input,Symbol('test-no-decode'));
 A.throws(()=>H.accept(state,{ids:['saju_core'],sections:[],completedSections:1}),/ACCEPTED_BODY_ORDER/);
 A.throws(()=>H.accept(state,{ids:['saju_core'],sections:[first.report.sections.find(s=>s.id==='saju_core')],completedSections:1}),/ACCEPTED_BODY_NOT_SAME_RUN_DECODE/);H.close(state);
 const foreignToken=Symbol('foreign-test'),foreignState=H.begin({...input,name:'다른이름'},foreignToken),foreignPrompt={stage:'body',requestedSections:['saju_core'],facts:state.plan.g1Packet};
 A.throws(()=>H.registerMockPrompt(foreignState,foreignToken,foreignPrompt),/REFLECTION_FOREIGN_PACKET/);
 A.throws(()=>H.decodeNormalMock(foreignState,foreignToken,foreignPrompt,{}),/REFLECTION_PRIVATE_REGISTERED_PROMPT_REQUIRED/);H.close(foreignState);
 let wrongSeen=false;
 await A.rejects(()=>generateMarkedReflectionForOfflineQA(input,({wire,wireSchema,reflection})=>{
  const raw=author.responseFor(wire,wireSchema,'authored');
  if(reflection){wrongSeen=true;raw.chapters.mbti_contradiction.paragraphs.difference={...structuredClone(reflection),text:reflection.text+' 추가 내용입니다.'};}
  return raw;
 }),/OFFLINE_REFLECTION_RESPONSE_DRIFT|response|schema|format/i);
 A(wrongSeen,'must reach the actual late raw decoder');
 A.throws(()=>require('./report-generation-request').compile({facts:F.build(input,2027),stage:'body',requestedSections:['mbti_contradiction'],[H.FLAG]:true}),/OFFLINE_REFLECTION_SCOPE/);
 A.throws(()=>require('./report-generation-request').compile({facts:F.build(input,2027),stage:'body',requestedSections:['mbti_contradiction']}),/OFFLINE_REFLECTION_SCOPE/);
 A.equal(external,0);console.log(JSON.stringify({actualFresh:2,bodyAcceptedEach:5,priorAcceptedBeforeMbti:4,callsEach:6,chapters:7,topics:13,qaErrors:0,qaWarnings:0,oppositeContextTraditionalExact:true,otherBodiesExact:true,normalLiveAndSaved:true,receiptMutations:22,foreignAcceptedBodyRejected:true,wrongLateRawRejected:true,external,provider:0,merchant:0,saleApproved:false}));
}
run().catch(e=>{console.error(e.stack);process.exitCode=1});
