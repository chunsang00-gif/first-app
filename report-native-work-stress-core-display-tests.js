'use strict';
// Two independently calculated, exact captured NORMAL
// reader rows projected at display time. No provider request, raw decoder,
// report storage, checkpoint or frozen G1 material changes.
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const req=require;
const W=req('./report-generation-request'),D=req('./report-response-decoder'),F=req('./report-facts-node'),P=req('./report-provider-preflight'),wire=req('./report-wire'),schema=req('./report-schema.json'),Q=req('./report-quality-node'),Server=req('./report-server-contract');
const ledger=req('./report-source-ledger'),E=req('./report-core-evidence-graph'),deferral=req('./report-paid-core-day-clash-ownership'),monthPlan=req('./report-paid-core-reader-value-plan');
const views={
 'work62-full':{
  title:'새 방법을 시도할 때 필요한 준비',
  keyJudgment:'태어난 달의 풀이는 뜻밖의 요구를 맡는 일, 태어난 해의 풀이는 필요한 자원을 구하는 일에 초점을 둡니다.',
  bodyLabels:['새 아이디어에 필요한 준비물','뜻밖의 요구와 각자가 맡을 일'],
  body:[
   ['전통 사주에서 태어난 시간을 풀이할 때는 기존 방법을 바꾸자는 제안이 필요한 물건이나 재료를 마련하는 데 도움을 주는 관계로 읽습니다.',
    '예를 들어 빗물이 들어오는 창문에 덮개를 달자는 아이디어를 냈다고 해 볼까요. 어떤 모양의 덮개를 달지 구체적으로 생각해 보면 필요한 재료의 크기와 종류도 보입니다. 무엇이 필요한지 알면 어디서 재료를 구할지 알아보기 쉬워집니다. 다만 필요한 재료를 모두 구할 수 있어도 그 덮개가 실제로 빗물을 막을지는 따로 살펴야 합니다.',
    '이 사례는 전통 풀이를 설명하기 위한 가정입니다. 실제로 그러한 작업을 했거나 필요한 물건을 마련했다는 뜻은 아닙니다.'].join('\n\n'),
   '태어난 달의 풀이에는 뜻밖의 요구에 대응하는 일과 각자 맡을 일을 정하는 뜻이 함께 나옵니다. 갑작스러운 요구를 얼마나 맡아야 하느냐에 따라 각자가 담당할 수 있는 일에도 제한이 생기는 관계로 풉니다. 실제 요청이나 업무 성과를 예측한 것은 아닙니다.'
  ]
 },
 'stress86-full':{
  title:'정해진 일과 갑작스러운 부탁',
  keyJudgment:'태어난 해와 달에는 정해진 역할과 규칙을 지키는 뜻이 공통으로 나옵니다.',
  bodyLabels:['갑자기 부탁받은 일에 필요한 준비','정해진 역할과 함께 쓸 몫'],
  body:[
   ['갑자기 부탁을 받았을 때 어디까지 맡을 수 있을지는 필요한 물품을 마련할 수 있느냐에 따라서도 달라집니다. 태어난 시간의 전통 사주 풀이에서는 밖에서 필요한 자원을 구하는 일이 예상 밖의 요구에 대응하는 일을 돕는 관계로 읽습니다.',
    '예를 들어 친구가 오늘 안에 짐을 옮겨 달라고 부탁했다고 가정해 볼까요. 차나 옮기는 데 필요한 도구를 빌릴 수 있다면 어떤 짐을 맡을 수 있을지 생각하기가 수월합니다. 하지만 필요한 도구를 구하지 못하면 맡을 일을 줄이거나 다른 방법을 찾아야 할 수 있습니다. 도구를 마련했다는 이유만으로 오늘 모든 짐을 옮길 수 있는 것은 아닙니다.',
    '이 이야기는 두 출생시간 글자의 의미를 보여 주기 위한 가정입니다. 실제 부탁이나 압박을 받았다는 뜻은 아닙니다.'].join('\n\n'),
   ['태어난 해를 나타내는 동물은 호랑이, 태어난 달을 나타내는 동물은 원숭이입니다. 전통 관계표에서 두 표시는 서로 마주 보는 조합으로 분류됩니다. 이 배치만으로 실제 갈등이 생기거나 어느 한쪽이 더 강하다고 보지는 않습니다.',
    '태어난 달의 풀이에서는 정해진 역할에 따라 함께 쓰는 자원을 어떻게 나눌 수 있는지에도 제한이 생기는 관계로 읽습니다. 맡기로 한 일과 같이 쓸 몫은 별개라는 뜻입니다.'].join('\n\n')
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
function runtime(){
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){}};
 const document={body:{classList:{add(){}}},getElementById(){return null}},ctx={window,document,console,requestAnimationFrame:fn=>fn()};
 for(const file of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js','report-validator.js','report-renderer.js'])vm.runInNewContext(fs.readFileSync(require('path').join(__dirname,file),'utf8'),ctx,{filename:file});
 const reader=window.REPORT_READER_EXPORT,target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
 function render(report){const snapshot=JSON.stringify(report);freeze(report);const gate=window.REPORT_RENDERER.render(report,target);assert.equal(gate.pass,true,JSON.stringify(gate.errors));assert.equal(gate.customerSaleApproved,false);const exp=reader.build(report);assert.equal(JSON.stringify(report),snapshot);return [target.innerHTML,exp];}
 return {reader,render};
}
async function full(name){
 const orig=D.decode;let cap;
 D.decode=function(raw,q){const out=orig(raw,q);if(q.stage==='body'&&eq(q.requestedSections,['saju_core']))cap={q:structuredClone(q),c:W.compile(q),raw:structuredClone(raw),d:structuredClone(out)};return out;};
 let run;try{run=await req('./qa-authored-'+name+'-rehearsal').rehearse(name==='money-full'?'all-dimensions':'authored');}finally{D.decode=orig;}
 assert.equal(run.result.status,'ready');assert.equal(run.actualModelCalls,0);assert.equal(run.merchantCalls,0);
 return {name,cap,run,report:run.result.report,input:run.fixture||req('./qa-authored-'+name+'-rehearsal').INPUT};
}
(async()=>{
 assert.equal(process.env.NODE_ENV,'test');assert(!Object.keys(process.env).some(k=>/^(OPENAI|TOSS|REPORT_MODEL|RENDER)/.test(k)));const runs=[];for(const name of Object.keys(views))runs.push(await full(name));
 const registry=runs.map(({name,cap,report})=>proof(name,cap.q,cap.c,cap.raw,cap.d,report)),{reader,render}=runtime();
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
  // New native stress headline removes the former raw responsibility
  // advisory. The display projection must no longer be credited for that
  // removal, and both raw and visible reports must remain free of warnings.
  assert.deepEqual(a.warnings,[]);assert.deepEqual(b.warnings,[]);
  if(!eq(a,b)||!eq(dupA,dupB)||!eq(adviceA,adviceB))projectionQualityDrift++;
  assert(b.errors.every(x=>a.errors.includes(x))&&b.warnings.every(x=>a.warnings.includes(x))&&dupB.every(x=>dupA.includes(x))&&adviceB.every(x=>adviceA.includes(x)),'new visible quality problems');
  for(const mutate of [x=>x.meta.chart.year=x.meta.chart.year==='甲子'?'乙丑':'甲子',x=>x.meta.chart.month='甲子',x=>x.meta.chart.day='甲子',x=>x.meta.chart.hour='甲子',x=>x.meta.chart.extra='x',x=>delete x.meta.chart.hour,x=>x.meta.targetYear=2026,x=>x.meta.targetYear='2027',x=>x.meta.mbti='INTJ',x=>x.meta.readerDecision='다른 질문',
    (x,z)=>z.title+='!',(x,z)=>z.keyJudgment+='!',(x,z)=>z.mood='invalid',(x,z)=>z.id='other',(x,z)=>z.body[0]+='!',(x,z)=>z.body[1]+='!',(x,z)=>z.bodyLabels[0]+='!',(x,z)=>z.bodyLabels[1]+='!',(x,z)=>z.evidence[0]+='!',(x,z)=>z.evidence[1]+='!',(x,z)=>z.evidence.reverse(),(x,z)=>z.bodyTopics.reverse(),(x,z)=>z.body.reverse(),(x,z)=>z.bodyTopics.push('other'),(x,z)=>z.body.pop(),(x,z)=>{for(const k of ['bodyTopics','bodyLabels','body','evidence'])z[k].reverse()}]){
   const q=structuredClone(report),z=q.sections.find(x=>x.id==='saju_core');mutate(q,z);assert.equal(reader.coreReaderProjection(z,q),z);negatives++;
  }
  assert.equal(reader.coreReaderProjection(s),s);negatives++;
  const schemaAfter=W.schema(r.cap.q,wire.schemaFor(r.cap.q,schema));assert.deepEqual(record.unchangedRequest,{prompt:hash(r.cap.q),compiled:hash(W.compile(r.cap.q)),schema:hash(schemaAfter)});

 }
 const previousCoreHashes={
  // ISFP view re-reviewed at 0830; independent prior renderer confirmed
  // old digest 4d4e4b1c…, raw immutable.
  'money-full':'3c0537af05b2a9bf5467c05ccb5c18102a411dc08e9fef01b89161a3fdd451fb',
  'money00-full':'c2b74bbe843e2d8df696e048ca7016af61c323a7139f32e4e4090b30062517ce',
  'money64-full':'2359d241e07c875753863c64d206f2164a918b2bd4a8c754e7de64c9059e0f32',
  'money90-full':'181b86051293cc3647751c9c73f86b342167a962f1957917467e6753347ec17d',
  // ENTP separately re-reviewed in 08:00; maintain exact latest independent view.
  'money94entp-full':'0b25dd6ff80cfa9842e098ca9d3148532d6a42a73229b108608cef3262d2bbe6',
  'pressure-full':'f9ca2d91b5a8dd4cf56caa69b61b6046b353279b5159093eaba9a9afe3d08550'
 };
 for(const [name,expected] of Object.entries(previousCoreHashes)){
  const r=await full(name),s=r.report.sections.find(x=>x.id==='saju_core');
  if(name==='money-full')assert.equal(hash(s),'67734e0010414b4fe260e4e287d3db9253cc3b3d30750e71e6082b94982035bd','ISFP raw source changed');
  assert.equal(hash(reader.coreReaderProjection(s,r.report)),expected,name+' historical core projection changed');unchanged++;
 }

 const out={status:'pass',actualProviderCalls:0,merchantCalls:0,rawUnchanged:true,normalDecoderReady:2,rawCandidateRejected:4,projectedProfiles:positives,projectedRows:4,negatives,otherProfilesUnchanged:unchanged,projectionQualityDrift,comparisons,registry,saleApproved:false};

 assert.equal(positives,2);assert.equal(unchanged,6);assert.equal(negatives,54);console.log(JSON.stringify({...out,registry:undefined}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
