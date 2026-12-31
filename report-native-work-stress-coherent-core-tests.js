'use strict';
// Parent scratch only: two independently calculated, exact captured NORMAL
// reader rows projected at display time. No provider request, raw decoder,
// report storage, checkpoint or frozen G1 material changes.
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const req=require('node:module').createRequire(require('node:path').resolve(__dirname,'package.json'));
const W=req('./report-generation-request'),D=req('./report-response-decoder'),F=req('./report-facts-node'),P=req('./report-provider-preflight'),wire=req('./report-wire'),schema=req('./report-schema.json'),Q=req('./report-quality-node'),Server=req('./report-server-contract');
const ledger=req('./report-source-ledger'),E=req('./report-core-evidence-graph'),deferral=req('./report-paid-core-day-clash-ownership'),monthPlan=req('./report-paid-core-reader-value-plan');
const views={
 'work62-full':{
  title:'새 방법을 생각할 때 필요한 것',
  keyJudgment:'방법을 바꾸자는 생각이 구체적이면 필요한 물건도 분명해집니다. 태어난 시간에 관한 사주에서는 이런 관계에 주목합니다.',
  bodyLabels:['아이디어를 구체화할 때','출생월 풀이: 뜻밖의 요구와 내가 맡을 일'],
  body:[
   ['새 방법을 떠올렸다고 필요한 재료가 저절로 마련되는 것은 아닙니다. 태어난 시간에 관한 사주에서는 다른 방법을 구상하는 일이 필요한 돈이나 물건을 마련하는 데 도움이 된다고 봅니다.',
    '예를 들어 빗물이 들어오는 창문에 덮개를 달기로 했다면, 어떤 모양으로 바꿀지 정하는 과정에서 필요한 재료의 종류와 크기도 구체적으로 정할 수 있습니다. 무엇을 구해야 할지 알면 준비할 물건을 찾아보기 쉬워집니다.',
    '이 풀이는 실제로 아이디어가 뛰어나다거나 필요한 물건을 구할 수 있다는 뜻이 아닙니다. 새 기술을 배우는 데 어떤 도움이 필요한지는 아래 일 풀이에서 별도로 살펴봅니다.'].join('\n\n'),
   '태어난 달에 관한 사주에서는 갑작스러운 요구를 얼마나 맡아야 하는지에 따라 각자가 할 수 있는 일의 범위도 달라진다고 봅니다. 기존 무료 풀이에 해당하며 실제 요청이나 직장 생활을 확인한 내용은 아닙니다.'
  ]
 },
 'stress86-full':{
  title:'필요한 물건을 구할 수 있는 길',
  keyJudgment:'당장 가진 물건이 없더라도 밖에서 필요한 것을 마련할 길이 있는지를 보는 풀이입니다.',
  bodyLabels:['가지고 있는 물건과 빌릴 수 있는 물건','출생월 풀이: 맡은 역할과 함께 쓰는 물건'],
  body:[
   ['태어난 시간에 관한 사주에서는 밖에서 필요한 물건을 마련하는 일이 뜻밖의 요구에 대응하는 데 도움이 된다고 풉니다. 주목하는 것은 이미 가지고 있는 것뿐 아니라 밖에서 구할 수 있는 것까지입니다.',
    '가령 짐을 옮기는 데 필요한 도구가 집에 없더라도 빌릴 곳이 있다면 가능한 운반 방법은 달라집니다. 반대로 빌릴 곳이 없다면 같은 방법을 그대로 쓸 수는 없습니다. 이미 가진 것과 밖에서 마련할 수 있는 것이 서로 다른 이유입니다.',
    '실제로 도구를 갖고 있거나 빌릴 수 있는지, 뜻밖의 부탁을 받았는지는 알 수 없습니다.'].join('\n\n'),
   ['태어난 달에 관한 사주에서는 어떤 역할을 맡았는지에 따라 함께 쓰는 물건이나 돈을 나눌 수 있는 범위도 달라진다고 봅니다. 맡은 역할이 있다고 모든 공동 자원을 자유롭게 쓸 수 있는 것은 아닙니다.',
    '태어난 해는 호랑이, 달은 원숭이로 표시됩니다. 전통 사주표에서 두 표시는 서로 마주 보는 조합이지만 실제 갈등이나 어느 한쪽이 더 강하다는 뜻은 아닙니다. 이 내용은 기존 무료 풀이의 복습입니다.'].join('\n\n')
  ]
 }
};
const expected={
 'work62-full':{hour:['편재','상관','resource'],hourRefs:['natal.hour.stem','natal.hour.hidden.辛'],month:['편관','비견','day-controls'],monthRefs:['natal.month.stem','natal.month.hidden.戊'],readerDomain:'skill',yearRole:'편재',monthRole:'편관'},
 'stress86-full':{hour:['편재','편관','output'],hourRefs:['natal.hour.stem','natal.hour.hidden.丁'],month:['정관','겁재','day-controls'],monthRefs:['natal.month.stem','natal.month.hidden.庚'],readerDomain:'pressure',yearRole:'정관',monthRole:'정관'}
};
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function proof(name,q,c,raw,decoded,report){
 const want=expected[name],view=views[name];
 assert.equal(q.stage,'body');assert.deepEqual(q.requestedSections,['saju_core']);assert(q.paidWholeNatalContext===true&&q.separateReaderQuestionFromCore===true&&q.paidCoreDepthV2===false);
 assert(!Reflect.ownKeys(q).some(k=>typeof k==='string'&&/^qa.*Preview$/.test(k)));
 const actual=F.build(q.facts.calculationInput,2027);for(const k of ['calculationInput','person','chart','targetYear','facts'])assert.deepEqual(actual[k],q.facts[k]);
 assert(req('./report-calculation-integrity').verify(actual).pass);
 const gate=req('./report-paid-core-precharge-value');assert(!gate.isBuyerRouteUnavailable(gate.inspect(actual.calculationInput).reason));
 assert.deepEqual(W.compile(q),c);const s=W.schema(q,wire.schemaFor(q,schema));assert.deepEqual(P.inspect(q,c,s),[]);
 const chapter=c.task.chapters.saju_core,t=chapter.topics,source=c.source,rows=req('./report-fact-bindings').build(actual);
 const graph=E.forPaidFirstChapter(actual);assert.deepEqual(chapter.wholeNatalContext,graph);
 const vis=graph.visibleRoles;assert.equal(vis.find(r=>r.position==='year').tenGod,want.yearRole);assert.equal(vis.find(r=>r.position==='month').tenGod,want.monthRole);
 const ext=req('./report-paid-core-hour-extension').build(actual,source);assert.deepEqual(ext,t.temperament.sourceOwnedHourExtension);
 assert.equal(ext.readerDomain,want.readerDomain);assert(ext.wholeNatalCategoryDistinct&&ext.repeatedExactStemNatalRefs.length===0&&!ext.premiumValueApproved&&!ext.realOutcomePredicted);
 const pair=req('./report-paid-core-hour-pair-meaning').build(actual,source,ext);assert.deepEqual(pair,t.temperament.sourceOwnedHourPairMeaning);
 assert.deepEqual([pair.hourVisibleRole,pair.hourHiddenRole,pair.elementDirection],want.hour);assert.deepEqual(pair.sourceRefs,want.hourRefs);
 assert.equal(req('./report-paid-core-hour-pair-meaning').composeReaderParagraph(pair,t.temperament.calculatedOpening),null);
 const plan=monthPlan.build(actual,t.strength.evidenceFocus,[...W.allowedRefs(c,t.strength,'saju_core','strength')],source);
 assert.deepEqual([plan.twoSidedScope.visibleRole,plan.twoSidedScope.mainRole,plan.twoSidedScope.elementDirection],want.month);assert.deepEqual(plan.refs,want.monthRefs);
 assert.deepEqual(req('./report-paid-core-free-recap-task').fromPlan(plan),t.strength.sourceOwnedCoreReaderValue);
 const opening=E.firstChapterOpening(actual);let monthRefs,branchProof=null,repeatNote=null;
 if(name==='work62-full'){
  assert.equal(t.strength.calculatedOpening,null);
  assert.deepEqual(deferral.candidate(q,source,opening),t.strength.sourceOwnedDayClashDeferral);assert.equal(t.strength.sourceOwnedDayClashDeferral.kind,'month-recap-storage-clash-ownership-v1');
  const recap=deferral.reader(plan);assert.deepEqual(recap,t.strength.sourceOwnedDeferredMonthReader);assert.deepEqual(raw.chapters.saju_core.paragraphs.strength,recap);monthRefs=plan.refs;
  // The HOUR pair is distinct from its public MONTH pair, but the same
  // hidden-hour role plus same visible subtype/stem at YEAR appears in money.
  // This is not evidence of independent incremental paid value.
  const money=report.sections.find(s=>s.id==='money'),refs=ledger.usedPaths(money,'earning');
  assert(refs.includes(pair.sourceRefs[1]));const yr=rows.find(r=>r.id===refs.find(ref=>ref==='natal.year.stem'));assert.equal(yr.stem,pair.hourVisibleStem);assert.equal(yr.tenGod,pair.hourVisibleRole);
  repeatNote={sameHiddenRef:pair.sourceRefs[1],otherVisibleRef:yr.id,sameVisibleStem:yr.stem,independentPaidValueNotEstablished:true};
 }else{
  assert.deepEqual(t.strength.calculatedOpening,opening);assert.equal(opening.text,'태어난 해와 달의 아랫글자는 서로 맞서는 관계입니다.');assert.deepEqual(opening.refs,['facts.natalBranchRelations']);
  assert.equal(t.strength.sourceOwnedDeferredMonthReader,undefined);assert.equal(monthPlan.composeReaderParagraph(t.strength,source),null);
  const branch=source['facts.natalBranchRelations'];assert.deepEqual(branch,actual.facts.natalBranchRelations);
  const pairRow=branch.pairs.find(r=>r.type==='충'&&eq(r.positions,['year','month']));assert(pairRow);assert.equal(pairRow.branches,'寅申');assert(req('./report-branch-relations').pairRelations('寅','申').includes('충'));assert.equal(pairRow.transformation,'not-assessed');
  branchProof=pairRow;monthRefs=[...plan.refs,...opening.refs];
 }
 for(const ref of [...pair.sourceRefs,...plan.refs])assert.deepEqual(source[ref],rows.find(r=>r.id===ref));
 const snap=structuredClone(raw),out=D.decode(raw,q);assert.deepEqual(out,decoded);assert.deepEqual(raw,snap);
 const sec=out.sections[0];assert.deepEqual(sec.bodyTopics,['temperament','strength']);
 assert.deepEqual(ledger.usedPaths(sec,'temperament'),pair.sourceRefs);assert.deepEqual(ledger.usedPaths(sec,'strength'),monthRefs);
 assert.deepEqual(req('./report-paid-core-hour-pair-reader-gate').inspectParagraph(sec.body[0],pair),[]);
 assert.deepEqual(report.sections.find(s=>s.id==='saju_core'),sec);
 // No replacement of mandatory raw opening or fixed free-month proof.
 for(const i of [0,1]){const bad=structuredClone(raw);bad.chapters.saju_core.paragraphs[sec.bodyTopics[i]].text=view.body[i];assert.throws(()=>D.decode(bad,q));}
 return {name,chart:actual.chart,targetYear:2027,mbti:actual.person.mbti,readerDecision:report.meta.readerDecision??null,section:sec,view,proof:{hour:pair,month:{roles:want.month,sourceRefs:monthRefs,planScope:plan.twoSidedScope,branchProof},repeatNote},unchangedRequest:{prompt:hash(q),compiled:hash(c),schema:hash(s)}};
}
function runtime(registry){
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const document={body:{classList:{add(){}}},getElementById(){return null}},ctx={window,document,console,requestAnimationFrame:fn=>fn()},base=__dirname+'/';
 for(const file of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-native-mbti-work-context-view.js','report-native-mbti-grouped-stress-view.js','report-readable-export.js','report-validator.js','report-renderer.js']){
  let code=fs.readFileSync(base+file,'utf8');
  vm.runInNewContext(code,ctx,{filename:file});
 }
 // Disable only the original forward exact-row projection in the historical
 // comparison VM. The independently verified reverse-work helper now uses
 // the same registry; it must not be replaced by this forward-only fixture.
 const priorWindow={};const source=fs.readFileSync(base+'report-readable-export.js','utf8'),marker='reviewedWorkStressCore.find(x=>report.meta.targetYear===x.targetYear',reverseMarker='const row=reviewedWorkStressCore.find(x=>x.readerDecision===';
 assert.equal(source.split(marker).length,2);assert.equal(source.split(reverseMarker).length,2);
 const priorSource=source.replace(marker,'reviewedWorkStressCore.filter(x=>!['+JSON.stringify(views['work62-full'].title)+','+JSON.stringify(views['stress86-full'].title)+'].includes(x.view.title)).find(x=>report.meta.targetYear===x.targetYear');
 assert.equal(priorSource.split(marker).length,1);assert.equal(priorSource.split(reverseMarker).length,2);
 vm.runInNewContext(priorSource,{window:priorWindow});
 const prior=priorWindow.REPORT_READER_EXPORT;
 const reader=window.REPORT_READER_EXPORT,target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 function render(report){const snapshot=JSON.stringify(report),gate=window.REPORT_RENDERER.render(report,target);assert.equal(gate.pass,true,JSON.stringify(gate.errors));const exp=reader.build(report);assert.equal(JSON.stringify(report),snapshot);return [target.innerHTML,exp];}
 return {reader,render,prior};
}
async function full(name){
 const orig=D.decode;let cap;
 D.decode=function(raw,q){const out=orig(raw,q);if(q.stage==='body'&&eq(q.requestedSections,['saju_core']))cap={q:structuredClone(q),c:W.compile(q),raw:structuredClone(raw),d:structuredClone(out)};return out;};
 let run;try{run=await req('./qa-authored-'+name+'-rehearsal').rehearse(name==='money-full'?'all-dimensions':'authored');}finally{D.decode=orig;}
 assert.equal(run.result.status,'ready');assert.equal(run.actualModelCalls,0);assert.equal(run.merchantCalls,0);
 return {name,cap,run,report:run.result.report,input:run.fixture||req('./qa-authored-'+name+'-rehearsal').INPUT};
}
(async()=>{
 assert.equal(process.env.NODE_ENV,'test');const runs=[];for(const name of Object.keys(views))runs.push(await full(name));
 const registry=runs.map(({name,cap,report})=>proof(name,cap.q,cap.c,cap.raw,cap.d,report)),{reader,render,prior}=runtime(registry);
 let negatives=0,positives=0,unchanged=0,projectionQualityDrift=0;const comparisons=[];
 for(const r of runs){
  const report=r.report,record=registry.find(x=>x.name===r.name),s=report.sections.find(x=>x.id==='saju_core'),snap=JSON.stringify(report),projected=reader.coreReaderProjection(s,report);
  assert.notEqual(projected,s);assert.deepEqual(Array.from(projected.body),record.view.body);assert.deepEqual(Array.from(projected.bodyLabels),record.view.bodyLabels);assert.deepEqual(projected.evidence,s.evidence);
  const [live,html]=render(report);for(const x of [live,html]){
   for(let i=0;i<2;i++)assert(x.includes(reader.readerParagraphHtml(record.view.body[i],record.view.bodyLabels[i],true)));
   assert(x.includes(record.view.keyJudgment));assert(x.includes('별도 유료 가치로 보지 않음'));assert(!x.includes(s.body[0]));assert(!x.includes(s.body[1]));
  }
  assert.equal(JSON.stringify(report),snap);positives++;
  const copy=structuredClone(report);copy.sections[copy.sections.findIndex(s=>s.id==='saju_core')]={...s,...record.view};
  const packet=F.build(r.input,2027),a=Q.validate(report,packet),b=Q.validate(copy,packet),dupA=Server.preSynthesisDuplicateErrors(report.sections),dupB=Server.preSynthesisDuplicateErrors(copy.sections),adviceA=Server.findRepeatedAdvice(report.sections),adviceB=Server.findRepeatedAdvice(copy.sections);
  const quality={name:r.name,oldWarnings:a.warnings,newWarnings:b.warnings,oldErrors:a.errors,newErrors:b.errors,oldDuplicate:dupA,newDuplicate:dupB,oldAdvice:adviceA,newAdvice:adviceB};
  comparisons.push(quality);console.log(JSON.stringify(quality));
  if(!eq(a,b)||!eq(dupA,dupB)||!eq(adviceA,adviceB))projectionQualityDrift++;
  assert(b.errors.every(x=>a.errors.includes(x))&&dupB.every(x=>dupA.includes(x))&&adviceB.every(x=>adviceA.includes(x)),'new visible quality problems');
  for(const mutate of [x=>x.meta.chart.year=x.meta.chart.year==='甲子'?'乙丑':'甲子',x=>x.meta.chart.month='甲子',x=>x.meta.chart.day='甲子',x=>x.meta.chart.hour='甲子',x=>x.meta.chart.extra='x',x=>delete x.meta.chart.hour,x=>x.meta.targetYear=2026,x=>x.meta.targetYear='2027',x=>x.meta.mbti='INTJ',x=>x.meta.readerDecision='다른 질문',
    (x,z)=>z.title+='!',(x,z)=>z.keyJudgment+='!',(x,z)=>z.mood='invalid',(x,z)=>z.id='other',(x,z)=>z.body[0]+='!',(x,z)=>z.body[1]+='!',(x,z)=>z.bodyLabels[0]+='!',(x,z)=>z.bodyLabels[1]+='!',(x,z)=>z.evidence[0]+='!',(x,z)=>z.evidence[1]+='!',(x,z)=>z.evidence.reverse(),(x,z)=>z.bodyTopics.reverse(),(x,z)=>z.body.reverse(),(x,z)=>z.bodyTopics.push('other'),(x,z)=>z.body.pop(),(x,z)=>{for(const k of ['bodyTopics','bodyLabels','body','evidence'])z[k].reverse()}]){
   const q=structuredClone(report),z=q.sections.find(x=>x.id==='saju_core');mutate(q,z);assert.equal(JSON.stringify(reader.coreReaderProjection(z,q)),JSON.stringify(prior.coreReaderProjection(z,q)));negatives++;
  }
  assert.equal(JSON.stringify(reader.coreReaderProjection(s)),JSON.stringify(prior.coreReaderProjection(s)));negatives++;
  const schemaAfter=W.schema(r.cap.q,wire.schemaFor(r.cap.q,schema));assert.deepEqual(record.unchangedRequest,{prompt:hash(r.cap.q),compiled:hash(W.compile(r.cap.q)),schema:hash(schemaAfter)});
 }
 for(const name of ['money-full','money64-full','money94entp-full','pressure-full','money90-full','money00-full']){
  const r=await full(name),s=r.report.sections.find(x=>x.id==='saju_core');
  assert.equal(JSON.stringify(reader.coreReaderProjection(s,r.report)),JSON.stringify(prior.coreReaderProjection(s,r.report)));unchanged++;
 }
 const sameDate=[];
 for(const r of runs)for(const birthTime of ['02:20','08:20','14:20','18:20','20:20']){
  const packet=F.build({...r.input,birthTime},2027);if(packet.status!=='ready')continue;
  const g=req('./report-analysis-guidance'),q={stage:'body',facts:packet,requestedSections:['saju_core'],paidWholeNatalContext:true,separateReaderQuestionFromCore:true,analysisGuidance:{...g.forRequest(['saju_core'],packet.person.mbti),editorialBlueprint:g.preflight(packet)}};
  const p=W.compile(q).task.chapters.saju_core.topics.temperament.sourceOwnedHourPairMeaning;
  sameDate.push({name:r.name,birthTime,hour:packet.chart.hour,pair:p?[p.hourVisibleRole,p.hourHiddenRole,p.elementDirection]:null});
 }
 const out={status:'pass',actualProviderCalls:0,merchantCalls:0,rawUnchanged:true,normalDecoderReady:2,rawCandidateRejected:4,projectedProfiles:positives,projectedRows:4,negatives,otherProfilesUnchanged:unchanged,projectionQualityDrift,comparisons,sameDate,registry,saleApproved:false};
 console.log(JSON.stringify({...out,registry:undefined}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
