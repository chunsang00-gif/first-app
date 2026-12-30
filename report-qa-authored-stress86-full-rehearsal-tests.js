'use strict';
// Exact local authored rehearsal; ordinary generation path and source-owned
// annual topics, not an actual provider manuscript or sale approval.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http'),{spawn}=require('node:child_process'),vm=require('node:vm');
const {INPUT,REVERSE_INPUT,rehearse}=require('./qa-authored-stress86-full-rehearsal');
const facts=require('./report-facts-node'),{usedPaths}=require('./report-source-ledger');
async function reopen(result){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'authored-stress86-reopen-')),id=crypto.randomUUID(),token='c'.repeat(64);
 const {digest}=require('./report-job-access');
 require('./report-job-store').create(dir).save(id,{status:'ready',result,createdAt:Date.now(),startedAt:Date.now(),accessHash:digest(token)});
 const probe=http.createServer();let child;
 try{
  await new Promise((resolve,reject)=>{probe.once('error',reject);probe.listen(0,'127.0.0.1',resolve)});
  const port=probe.address().port;await new Promise(r=>probe.close(r));
  child=spawn(process.execPath,['server.js'],{env:{PATH:process.env.PATH,HOME:os.tmpdir(),NODE_ENV:'test',
    RENDER:'false',PORT:String(port),REPORT_STORAGE_DIR:dir,REPORT_MODEL_URL:'http://127.0.0.1:1/never-use',REPORT_MODEL:'offline-mock-reopen'},stdio:'ignore'});
  const base='http://127.0.0.1:'+port;
  for(let i=0;i<80;i++){try{if((await fetch(base+'/api/health')).ok)break}catch{}if(i===79)throw Error('local owner server unavailable');await new Promise(r=>setTimeout(r,30))}
  const url=base+'/api/report-status?id='+id;
  assert.equal((await fetch(url,{headers:{'x-report-access-token':'d'.repeat(64)}})).status,403);
  const response=await fetch(url,{headers:{'x-report-access-token':token}});
  assert.equal(response.status,200);const reopened=await response.json();
  assert.deepEqual(reopened.report,result.report);assert.equal(reopened.customerSaleApproved,false);
  assert.equal(reopened.releaseVerdict,'not-approved');assert.equal(reopened.humanReviewRequired,true);
  return reopened.report;
 }finally{
  if(child){child.kill();if(child.exitCode===null&&child.signalCode===null)await new Promise(r=>child.once('exit',r));}
  fs.rmSync(dir,{recursive:true,force:true});
 }
}
(async()=>{
 const x=await rehearse(),r=x.result,packet=facts.build(INPUT,2027);
 assert.equal(r.status,'ready');assert.equal(r.qa.pass,true);
 require('./qa-native-domain-overlap-proof').assertCareerHeader(packet,x,'기존 지침과 새 작업 방법','정인|상관');
 assert.deepEqual(r.qa.warnings,[]);assert.equal(x.mockedProviderAttempts,7);
 assert.equal(x.checkpoints.length,6);assert.equal(x.actualModelCalls,0);assert.equal(x.merchantCalls,0);
 assert.equal(x.providerGenerated,false);assert.equal(x.saleApproved,false);
 assert.equal(r.qa.releaseGate.releaseVerdict,'not-approved');
 const contract=r.report.meta.deliveryContract;
 assert.equal(contract.actualChapterCount,8);assert.equal(contract.actualTopicCount,13);assert.equal(contract.evidenceEligibleTopicUpperBound,19);
 assert.deepEqual(r.report.finalJudgment,x.authoredSummary);
 assert.deepEqual(require('./report-paid-core-choice-application').alternatives(INPUT.readerDecision),{first:['휴식'],second:['계속']});
 assert.deepEqual(x.requests[0].chapters,['saju_core']);
 assert.equal(x.requests[0].buyerQuestionInWire,false);assert.deepEqual(x.requests[0].buyerQuestionChapters,[]);
 assert.deepEqual(x.requests[1].chapters,['mbti_contradiction','stress']);
 assert.deepEqual(x.requests[1].buyerQuestionChapters,['stress']);
 assert(x.requests.slice(2,-1).every(a=>!a.buyerQuestionInWire));
 assert(x.requests.some(a=>a.chapters.includes('stress')&&a.buyerQuestionInWire));
 assert.deepEqual(r.qa.buyerChoiceFinalReview.blockingCodes,[]);
 assert.equal(r.qa.buyerChoiceFinalReview.semanticApproval,'not-assessed');
 assert.deepEqual(r.report.sections.map(s=>s.id),['saju_core','mbti_contradiction','money','career','relationship','stress','year_2027','year_2027_career']);
 const core=r.report.sections.find(s=>s.id==='saju_core'),hour=core.body[core.bodyTopics.indexOf('temperament')];
 assert.deepEqual(usedPaths(core,'temperament'),['natal.hour.stem','natal.hour.hidden.丁']);
 assert(!/휴식|계속할지|스트레스/.test(hour));assert(hour.includes('운반에 필요한 도구'));
 const stress=r.report.sections.find(s=>s.id==='stress');
 assert.deepEqual({title:stress.title,keyJudgment:stress.keyJudgment},{title:'이미 맡은 일과 뒤늦은 부탁',keyJudgment:'이미 하기로 한 일에 새 부탁까지 포함되는 것은 아닙니다.'});
 assert.equal(r.report.finalJudgment.closingQuestion,'실제 스트레스의 원인과 건강 상태를 알지 못하므로 이 사주만으로 어느 쪽을 선택해야 할지 정할 수는 없습니다.');
 assert.deepEqual(stress.bodyTopics,['trigger','response']);
 assert.deepEqual(usedPaths(stress,'trigger'),['natal.year.stem','natal.hour.hidden.丁']);
 assert.deepEqual(usedPaths(stress,'response'),['natal.year.hidden.戊','natal.hour.hidden.己']);
 const triggerText=stress.body[0],responseText=stress.body[1];
 const wire=x.requests.find(a=>a.chapters.includes('stress'));
 for(const [i,key] of ['trigger','response'].entries()){
  assert.equal(wire.stressFlag,true);
  const proof=wire.stressLocks?.[key],prior=wire.priorStressLocks?.[key];
  assert.equal(proof.kind,'verified-native-stress-reader-v1');assert.equal(prior.kind,'verified-stress-conditional-reader-v1');
  const {kind:oldKind,text:oldText,...oldProof}=prior,{kind:newKind,text:newText,...newProof}=proof;
  assert.notEqual(newText,oldText);assert.deepEqual(newProof,oldProof);
  const h=require('./report-native-stress-reader'),q={stage:'body',facts:packet,requestedSections:['mbti_contradiction','stress'],[h.FLAG]:true};
  assert.deepEqual(h.build(q,key,wire.nativeStressTasks[key],wire.stressSource),proof);
  assert.equal(stress.body[i],proof.text);assert.equal(stress.bodyLabels[i],proof.label);
  assert.deepEqual(usedPaths(stress,key),proof.sourceRefs);
  assert(stress.evidence.some(e=>e.includes(proof.interpretation)&&e.includes(proof.condition)&&e.includes(proof.limit)));
  assert.equal(proof.independentPaidValueApproved,false);
 }
 assert(triggerText.includes('약속')&&triggerText.includes('저녁'));
 assert(responseText.includes('적어 두고')&&responseText.includes('물어보고'));
 assert(responseText.includes('잠시 휴식을 취할')&&responseText.includes('계속할'));
 assert.deepEqual(r.report.finalJudgment.body,['이번 풀이에서는 처음부터 맡기로 한 일과 새로 들어온 부탁을 구별합니다. 또 혼자 이해하는 일과 다른 사람의 설명을 듣는 일도 별개입니다. 잠시 휴식을 취할 경우 나중에 확인할 내용을 적어 두고 결론을 미룰 수 있습니다. 계속할 경우 지금 필요한 설명을 물어볼 수 있는지 확인해 보세요.']);
 for(const variant of ['one-sided','generic-both','closing-repair']){
  const bad=await rehearse(variant);
  assert.equal(bad.result.status,'rejected');
  assert(bad.result.qa.buyerChoiceFinalReview.blockingCodes.includes('paid-final-delivered-two-choice-contrast-not-explained'));
  assert.deepEqual(bad.result.report.finalJudgment,bad.authoredSummary);
 }
 const guaranteed=await rehearse('guaranteed-summary');
 assert.equal(guaranteed.result.status,'rejected');
 assert(guaranteed.result.qa.buyerChoiceFinalReview.blockingCodes.includes('paid-final-stress-guaranteed-outcome'));
 assert.deepEqual(guaranteed.result.report.finalJudgment,guaranteed.authoredSummary);
 const omitted=await rehearse('omit-response');
 assert.match(omitted.error,/NATIVE_STRESS_REQUIRED_ROWS/);
 assert.equal(omitted.mockedProviderAttempts,2);assert.equal(omitted.checkpoints.length,1);
 assert(omitted.requests.every(r=>r.stage==='body'));assert.equal(omitted.actualModelCalls,0);assert.equal(omitted.merchantCalls,0);
 const scope=require('./report-native-stress-reader'),priorQualify=scope.qualify;scope.qualify=()=>false;
 try{
  const legacyOmitted=await rehearse('omit-response');
  assert.match(legacyOmitted.error,/PAID_STRESS_RESPONSE_CONTRAST_REQUIRED/);
  assert.equal(legacyOmitted.mockedProviderAttempts,2);assert.equal(legacyOmitted.checkpoints.length,1);
  assert(legacyOmitted.requests.every(r=>r.stage==='body'));assert.equal(legacyOmitted.actualModelCalls,0);assert.equal(legacyOmitted.merchantCalls,0);
 }finally{scope.qualify=priorQualify;}
 const reverse=await rehearse('authored',true);
 assert.deepEqual(require('./report-paid-core-choice-application').alternatives(REVERSE_INPUT.readerDecision),{first:['계속'],second:['휴식']});
 assert.equal(reverse.result.status,'ready');assert.deepEqual(reverse.result.report.finalJudgment,reverse.authoredSummary);assert.deepEqual(reverse.result.report.finalJudgment.body,['이번 풀이에서는 처음부터 맡기로 한 일과 새로 들어온 부탁을 구별합니다. 또 혼자 이해하는 일과 다른 사람의 설명을 듣는 일도 별개입니다. 계속할 경우 지금 필요한 설명을 물어볼 수 있는지 확인해 보세요. 잠시 휴식을 취할 경우 나중에 확인할 내용을 적어 두고 결론을 미룰 수 있습니다.']);assert.equal(reverse.result.report.finalJudgment.closingQuestion,'실제 스트레스의 원인과 건강 상태를 알지 못하므로 이 사주만으로 어느 쪽을 선택해야 할지 정할 수는 없습니다.');
 assert.deepEqual(reverse.requests[0].chapters,['saju_core']);assert.equal(reverse.requests[0].buyerQuestionInWire,false);
 assert.deepEqual(reverse.requests[1].buyerQuestionChapters,['stress']);assert.equal(reverse.mockedProviderAttempts,7);
 const reversedStress=reverse.result.report.sections.find(s=>s.id==='stress'),rw=reverse.requests[1],h=require('./report-native-stress-reader'),reversePacket=facts.build(REVERSE_INPUT,2027);
 assert.equal(rw.stressFlag,true);assert.deepEqual(rw.priorStressLocks,wire.priorStressLocks);
 const expectedStress=structuredClone(stress),reverseProof=rw.stressLocks.response;
 assert.deepEqual(rw.stressLocks.trigger,wire.stressLocks.trigger);
 assert.deepEqual(h.build({stage:'body',facts:reversePacket,requestedSections:['mbti_contradiction','stress'],[h.FLAG]:true},'response',rw.nativeStressTasks.response,rw.stressSource),reverseProof);
 assert.notEqual(responseText,reverseProof.text);
 assert(responseText.indexOf('잠시 휴식을 취할 경우')<responseText.indexOf('계속할 경우'));
 assert(reverseProof.text.indexOf('계속할 경우')<reverseProof.text.indexOf('잠시 휴식을 취할 경우'));
 expectedStress.body[1]=reverseProof.text;assert.deepEqual(reversedStress,expectedStress);
 assert.equal(reverse.actualModelCalls,0);assert.equal(reverse.merchantCalls,0);await reopen(reverse.result);
 const view=require('./report-full-manuscript-human-review').inspect(r);
 assert.equal(view.chapterCount,8);assert.equal(view.topicCount,13);assert.equal(view.saleApproved,false);
 const report=await reopen(r);
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const document={body:{classList:{add(){}}},getElementById(){return null}};
 const target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const c={window,document,console,requestAnimationFrame:f=>f()};
 for(const file of ['report-validator.js','report-renderer.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,file),'utf8'),c);
 const gate=window.REPORT_RENDERER.render(report,target);assert(gate.pass,JSON.stringify(gate.errors));
 assert.equal(gate.scopeVerification,'verified-delivery-contract');
 for(const output of [target.innerHTML,window.REPORT_READER_EXPORT.build(report)]){
  assert(output.includes('8개 장 · 세부 풀이 13개'));for(const paragraph of [triggerText,responseText].flatMap(t=>t.split('\n\n')))assert(output.includes(paragraph));
 }
 console.log('PASS sixth normal authored full report: 8 chapters/13 delivered of 19; separate stress trigger and buyer response retained, owner 200/other 403, client/UI/export render, provider 0; sale HOLD');
})().catch(e=>{console.error(e);process.exitCode=1});
