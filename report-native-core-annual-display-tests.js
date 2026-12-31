'use strict';
// Independent display-only regression. Actual keyless normal compiler and
// decoder, eight complete authored mock artifacts, no provider or sale.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),eq=require('node:util').isDeepStrictEqual;
const hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
const W=require('./report-generation-request'),D=require('./report-response-decoder'),F=require('./report-facts-node'),L=require('./report-source-ledger'),A=require('./report-paid-annual-day-context');
const fixture=require('./report-annual-reader-projection-fixture');
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
// Recorded core display from the preceding B/C presentation version.
// Preserve the independently reviewed exact display of seven other profiles
// (including the separately tested newer work62/stress86 views), while the actual normal
// raw report is compared to its own immutable checkpoint before/after rendering.
const baseline={
 // ISFP core exact reader view re-reviewed at 0830; previous view digest
 // 4d4e4b1c… preserved in independent comparison against prior renderer.
 money:'3c0537af05b2a9bf5467c05ccb5c18102a411dc08e9fef01b89161a3fdd451fb',
 money00:'c2b74bbe843e2d8df696e048ca7016af61c323a7139f32e4e4090b30062517ce',
 money64:'2359d241e07c875753863c64d206f2164a918b2bd4a8c754e7de64c9059e0f32',
 money90:'181b86051293cc3647751c9c73f86b342167a962f1957917467e6753347ec17d',
 money94entp:null,
 pressure:'f9ca2d91b5a8dd4cf56caa69b61b6046b353279b5159093eaba9a9afe3d08550',
 stress86:'132892ca773d734443e5b14c2845fc49b792b7c178cc66035347c3940a6b2ea5',
 work62:'21af295b1c26d47e3b55f313febcc3dc5102e8b52e7b896298812b8a486c1909',
};
function runtime(full){
 const window={CHARACTER_ASSETS:{badge:()=>'',hero:()=>'',detail:()=>''},LIVE_REPORT_UI:{input:()=>({mbti:'ISFP'})},REPORT_SHARE:{mount(){},mountFull(){}},addEventListener(){},REPORT_VALIDATOR:{validate:()=>({pass:true,errors:[],scopeVerification:'fixture-only'})}};
 const document={body:{classList:{add(){}}},getElementById(){return null}},ctx={window,document,console,Set,requestAnimationFrame:fn=>fn()};
 for(const file of ['report-paid-reader-question-domain.js','report-native-mbti-reader-copy.js','report-native-mbti-header-view.js','report-native-mbti-money-context-view.js','report-readable-export.js',...(full?['report-validator.js']:[]),'report-renderer.js'])vm.runInNewContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
 const reader=window.REPORT_READER_EXPORT,target={innerHTML:'',closest(){return null},querySelector(){return null},querySelectorAll(){return []}};
 function render(report){const before=JSON.stringify(report);freeze(report);const gate=window.REPORT_RENDERER.render(report,target);assert.equal(gate.pass,true,JSON.stringify(gate.errors));const html=reader.build(report);assert.equal(JSON.stringify(report),before);return [target.innerHTML,html];}
 return {reader,render,validate:report=>window.REPORT_VALIDATOR.validate(report)};
}
const actual=runtime(true),annual=runtime(false),reader=actual.reader;
const clone=structuredClone,core=r=>r.sections.find(s=>s.id==='saju_core'),year=r=>r.sections.find(s=>s.id==='year_2027');
function verifyCore(report,q,c,raw,decoded){
 assert.equal(report.meta.mbti,'ENTP');assert.equal(report.meta.targetYear,2027);
 assert.equal(q.paidWholeNatalContext,true);assert.equal(q.separateReaderQuestionFromCore,true);assert(!Object.keys(q).some(k=>/^qa.*Preview$/.test(k)&&q[k]));
 const p=F.build(q.facts.calculationInput,2027);assert(require('./report-calculation-integrity').verify(p).pass);for(const key of ['calculationInput','person','chart','targetYear','facts'])assert.deepEqual(q.facts[key],p[key]);assert.deepEqual(report.meta.chart,p.chart);assert.deepEqual(W.compile(q),c);
 const t=c.task.chapters.saju_core.topics,source=c.source,ext=require('./report-paid-core-hour-extension').build(p,source),pair=require('./report-paid-core-hour-pair-meaning').build(p,source,ext);
 assert.deepEqual(ext,t.temperament.sourceOwnedHourExtension);assert(ext.wholeNatalCategoryDistinct&&ext.repeatedExactStemNatalRefs.length===0&&!ext.premiumValueApproved);
 assert.deepEqual(pair,t.temperament.sourceOwnedHourPairMeaning);assert.deepEqual([pair.hourVisibleRole,pair.hourHiddenRole,pair.elementDirection],['편인','편재','control-on-day']);
 assert.deepEqual(pair.sourceRefs,['natal.hour.stem','natal.hour.hidden.己']);
 const plan=require('./report-paid-core-reader-value-plan').build(p,t.strength.evidenceFocus,[...W.allowedRefs(c,t.strength,'saju_core','strength')],source);
 assert.deepEqual([plan.twoSidedScope.visibleRole,plan.twoSidedScope.mainRole,plan.twoSidedScope.elementDirection],['비견','정인','resource']);
 assert.deepEqual(plan.refs,['natal.month.stem','natal.month.hidden.壬']);
 const month=require('./report-paid-core-day-clash-ownership').reader(plan);assert.deepEqual(month,raw.chapters.saju_core.paragraphs.strength);
 const rawCopy=clone(raw);assert.deepEqual(D.decode(raw,q),decoded);assert.deepEqual(raw,rawCopy);
 const s=core(report);assert.deepEqual(s,decoded.sections[0]);
 assert.deepEqual(L.usedPaths(s,'temperament'),pair.sourceRefs);assert.deepEqual(L.usedPaths(s,'strength'),plan.refs);
 const view=reader.coreReaderProjection(s,report);assert.notEqual(view,s);assert.deepEqual(view.evidence,s.evidence);assert.deepEqual(view.bodyTopics,s.bodyTopics);
 assert.equal(view.title,"방법을 아는 것과 해 볼 수 있는 것");
 assert.equal(view.keyJudgment,"필요한 자료나 도구가 없으면 낯선 내용을 이해하는 데 써 볼 수 있는 방법도 제한됩니다. 태어난 시간에 따른 사주 풀이에서는 이 점에 주목합니다.");
 assert.deepEqual(Array.from(view.bodyLabels),["오래된 사진을 파일로 정리하려면", "맡은 일에 도움이 되는 배움"]);
 assert.deepEqual(Array.from(view.body),["생각해 낸 방법이 많다고 모두 해 볼 수 있는 것은 아닙니다. 태어난 시간에 따른 전통 사주 풀이에서는 필요한 자료나 도구를 구할 수 있는 범위에 따라 낯선 내용을 이해하는 방법도 제한된다고 봅니다.\n\n예를 들어 필름으로만 남은 오래된 사진을 파일로 정리하고 싶다고 가정해 봅시다. 필름을 읽을 수 있는 스캐너가 없다면 스캐너를 빌리거나 사진을 파일로 바꿔 주는 곳을 찾아야 합니다. 정리 방법을 여러 가지 알아도 장비를 구하지 못하면 그중 일부는 써 볼 수 없습니다. 반대로 사진을 파일로 옮겼다고 찍은 날짜와 장소까지 저절로 알게 되는 것은 아닙니다.\n\n이럴 때 자료를 이해하려다 막혔다면 무엇이 문제였는지 나눠 생각해 볼 수 있습니다. 방법을 몰랐던 건지, 써 볼 자료나 도구가 없었던 건지 말이죠. 사진 이야기는 가정한 사례이며 실제로 사진을 보관한 경험이나 자료를 이해하는 능력을 알아낸 것은 아닙니다.", "혼자 맡은 일이라고 해서 모든 것을 혼자 알아내야 하는 것은 아닙니다. 태어난 달의 전통 사주 풀이에서는 필요한 설명을 듣고 배운 것이 각자 맡은 일을 하는 데 힘을 보탠다고 봅니다. 실제로 도움을 받았는지, 어떤 성과를 냈는지는 이 풀이로 알 수 없습니다."]);
 for(const term of ['필요한 자료나 도구를 구할 수 있는 범위','스캐너를 빌리거나','찍은 날짜와 장소까지 저절로','실제로 사진을 보관한 경험'])assert(view.body[0].includes(term));
 for(const term of ['혼자 맡은 일','설명을 듣고 배운 것','각자 맡은 일을 하는 데 힘을 보탠다','실제로 도움을 받았는지'])assert(view.body[1].includes(term));
 assert.doesNotMatch(view.body.join(' '),/[甲乙丙丁戊己庚辛壬癸]|편인|편재|정인|비견/);
 const newRaw=clone(raw);newRaw.chapters.saju_core.paragraphs.temperament.text=view.body[0];assert.throws(()=>D.decode(newRaw,q),/dropped the verified first-chapter comparison/);
 const [live,html]=actual.render(report),gate=actual.validate(report);
 for(const x of [live,html]){for(let i=0;i<2;i++)assert(x.includes(reader.readerParagraphHtml(view.body[i],view.bodyLabels[i],true)));assert(x.includes(view.keyJudgment));assert(x.includes('별도 유료 가치로 보지 않음'));assert(!x.includes(s.body[0]));assert(!x.includes(s.body[1]));}
 const repeat=reader.mbtiFreeMonthRepeatProjection(report.sections.find(x=>x.id==='mbti_contradiction'),report,gate),focus=repeat?.corePos===0&&repeat.target===1?' tabindex="-1"':'';
 assert(live.includes('<details class="copy-block free-month-recap" id="topic-saju_core-1"'+focus+'>'));assert(!live.includes('<details class="copy-block free-month-recap" id="topic-saju_core-1"'+focus+' open'));
 assert(html.includes('class="topic free-month-recap" id="part-1-topic-2"'+focus+'>'));
 assert.equal(reader.coreReaderProjection(s),s);
 const mutations=[
  r=>r.meta.chart.year='乙丑',r=>r.meta.chart.month='甲子',r=>r.meta.chart.day='甲子',r=>r.meta.chart.hour='甲辰',r=>r.meta.chart.extra='x',r=>delete r.meta.chart.hour,r=>r.meta.targetYear=2026,r=>r.meta.targetYear='2027',r=>r.meta.mbti='INTP',
  (r,x)=>x.title+='!',(r,x)=>x.keyJudgment+='!',(r,x)=>x.mood='serious',(r,x)=>x.id='money',
  (r,x)=>x.body[0]+='!',(r,x)=>x.body[1]+='!',(r,x)=>x.bodyLabels[0]+='!',(r,x)=>x.bodyLabels[1]+='!',
  (r,x)=>x.evidence[0]+='!',(r,x)=>x.evidence[1]+='!',(r,x)=>x.evidence.reverse(),(r,x)=>x.bodyTopics.reverse(),(r,x)=>x.body.reverse(),(r,x)=>x.bodyTopics.push('other'),(r,x)=>x.body.pop(),(r,x)=>{for(const k of ['bodyTopics','bodyLabels','body','evidence'])x[k].reverse()}
 ];
 for(const mutate of mutations){const r=clone(report),x=core(r);mutate(r,x);const snap=JSON.stringify(r);assert.equal(reader.coreReaderProjection(x,r),x);assert.equal(JSON.stringify(r),snap);}
 const independent=reader.coreReaderProjection(s,report);independent.body[0]='changed';independent.bodyLabels[1]='changed';assert.notEqual(reader.coreReaderProjection(s,report).body[0],'changed');assert.notEqual(reader.coreReaderProjection(s,report).bodyLabels[1],'changed');
 return mutations.length+1;
}
function verifyAnnual(report,input,expected){
 const s=year(report),p=F.build(input,2027),proof=A.build(p),fixed=A.canonicalReader(proof),projection=reader.annualDayReaderProjection(s,report);
 if(!expected){assert.equal(projection,null);return false;}
 assert.equal(proof.mode,'secondary-table-only');assert.equal(proof.primary.length,0);
 assert.deepEqual(report.meta.chart,p.chart);assert(projection&&fixed);const i=projection.index;assert.equal(s.bodyTopics[i],'impact');assert.equal(s.body[i],fixed.text);assert.equal(s.bodyLabels[i],fixed.label);
 assert.equal(s.evidence[i],'impact: '+proof.sourceRef+' / 해석: '+fixed.interpretation+' / 조건: '+fixed.condition+' / 한계: '+fixed.limit);
 const count=proof.secondary.length===1?'한 가지':'두 가지';assert(projection.text.includes('관계표의 세부 분류 '+count));assert(projection.text.includes('실제로 생길 일의 횟수가 아닙니다'));assert(projection.text.includes('실제 사람 사이에 어떤 변화가 생길지 판단할 수 없습니다'));
 assert.equal(projection.label,'태어난 날과 2027년의 글자 조합');const animal={戌:'개',子:'쥐'}[proof.dayBranch];assert(animal);assert(projection.text.includes('태어난 날을 표시하는 동물은 '+animal));assert(projection.text.includes('2027년을 표시하는 동물은 양'));
 const positions={year:'해',month:'달',hour:'시간'};
 const pairs=proof.otherDayRelations.filter(r=>r.origin==='natal'&&r.positions?.length===2&&r.positions.includes('day'));
 const repeat=Object.keys(positions).filter(pos=>{const matches=pairs.filter(r=>r.positions.includes(pos)&&r.branches?.[r.positions.indexOf(pos)]===proof.yearBranch&&r.branches?.[r.positions.indexOf('day')]===proof.dayBranch);return matches.length===proof.secondary.length&&proof.secondary.every(t=>matches.filter(r=>r.type===t).length===1);});
 assert.equal(projection.text.includes('처음 생기는 분류로 보지 않습니다'),repeat.length>0);
 if(repeat.length)assert(projection.text.includes(repeat.map(k=>positions[k]).join('·')+'을 표시하는 글자도 양'));
 assert.doesNotMatch(projection.text,/[甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥]/);
 return projection;
}
async function main(){
 assert.equal(process.env.NODE_ENV,'test');assert(!Object.keys(process.env).some(k=>/^(OPENAI|TOSS|REPORT_MODEL|RENDER)/.test(k)));
 let coreNeg=0,annualNeg=0,fullCore=0,fullAnnual=0,fullOthers=0;const full=[];
 for(const name of Object.keys(baseline)){
  const M=require('./qa-authored-'+name+'-full-rehearsal'),old=W.compile,dec=D.decode;let q,c,raw,d,run;
  if(name==='money94entp'){
   W.compile=function(p){const out=old(p);if(!q&&p.stage==='body'&&eq(p.requestedSections,['saju_core'])){q=clone(p);c=clone(out);}return out;};
   D.decode=function(r,p){const out=dec(r,p);if(!raw&&p.stage==='body'&&eq(p.requestedSections,['saju_core'])){raw=clone(r);d=clone(out);}return out;};
  }
  try{run=await M.rehearse();}finally{W.compile=old;D.decode=dec;}
  assert.equal(run.result.status,'ready');assert.equal(run.actualModelCalls,0);assert.equal(run.merchantCalls,0);assert.equal(run.saleApproved,false);
  const report=run.result.report,archived=JSON.stringify(report),s=core(report);const sectionsHash=hash(report.sections),receiptHash=hash(report.meta.deliveryContract);
  if(name==='money94entp'){coreNeg=verifyCore(report,q,c,raw,d);fullCore++;}
  else {if(name==='work62')assert.equal(hash(s),'5adb11a4cc71d3857ac10cbedeea97e0854ad261f845d42ade021a4bbacdffd6');if(name==='stress86')assert.equal(hash(s),'7b4ec75b1d58840ab60024a3c4e115b5c3fc40f5f66b889535ee4a4547319782');if(name==='money')assert.equal(hash(s),'67734e0010414b4fe260e4e287d3db9253cc3b3d30750e71e6082b94982035bd','ISFP raw source changed');assert.equal(hash(reader.coreReaderProjection(s,report)),baseline[name],name+' exact independently reviewed core view changed');fullOthers++;}
  const a=verifyAnnual(report,M.INPUT,['money','pressure'].includes(name));if(a)fullAnnual++;
  const ids=report.sections.flatMap(s=>s.bodyTopics.map(t=>s.id+'.'+t)),value=report.meta.deliveryContract.valueDisclosure,disclosure=reader.valueDisclosureText(value,'delivered',ids.length,new Set(ids));
  assert.notEqual(disclosure,'무료 풀이와 겹치는 근거 또는 입력하신 선호에 관한 설명이 포함될 수 있습니다.');
  const labels=['무료 풀이와 근거 일부가 겹치는 항목','입력하신 MBTI 선호만 설명한 항목','사주와 입력하신 MBTI를 비교한 항목','출생 풀이에 나온 역할을 2027년에도 적용한 항목','출생 풀이에 나온 관계를 2027년에도 적용한 항목','다른 장에서 다룬 두 전통 분류를 2027년 풀이에도 적용한 항목'],keys=['knownPublicSourceOverlap','selfReportedOnly','frameworkComparison','annualRoleAlreadyNatal','annualPairAlreadyNatal','sameNatalPairAlreadyDelivered'];
  for(const html of actual.render(report)){
   assert.equal(value.kind,'report-value-disclosure-v2');
   const details=html.match(/<details class="report-scope-details">([\s\S]*?)<\/details>/)?.[1];assert(details);
   assert(html.includes('전체 '+ids.length+'개 중 무료 풀이와 일부 근거가 겹치는 항목은 '+value.knownPublicSourceOverlapTopicCount+'개입니다.'));
   assert(html.includes('별도의 유료 풀이로서의 가치와 검수 승인은 아직 확인되지 않았습니다.'));
   for(const [i,key] of keys.entries())assert(details.includes('<li>'+labels[i]+' '+value[key+'TopicCount']+'개</li>'));
   assert(details.includes('한 항목이 여러 분류에 들어갈 수 있어 숫자를 더하면 전체 항목 수와 다를 수 있습니다.'));
   assert(html.includes('별도 유료 가치로 보지 않음'));assert(html.includes(report.sections.length+'개 장 · 세부 풀이 '+ids.length+'개'));if(a){assert(html.includes(reader.readerParagraphHtml(a.text,a.label,true)));assert(html.includes(year(report).body[0]));assert(!html.includes(year(report).body[a.index]));}}
  assert.equal(JSON.stringify(report),archived);assert.equal(hash(report.sections),sectionsHash);assert.equal(hash(report.meta.deliveryContract),receiptHash);full.push(name);
 }
 let annualPos=0;
 for(const x of fixture.build()){
  const report=x.report;report.finalJudgment={closingQuestion:'테스트 외곽 문구'};const s=year(report),before=JSON.stringify(report),expected=['94','96','one-no-repeat','one-repeat','two-repeat'].includes(x.id),a=verifyAnnual(report,x.input,expected);
  if(!a){annualNeg++;continue;}
  annualPos++;const i=a.index;
  for(const html of annual.render(report)){assert(html.includes(reader.readerParagraphHtml(a.text,a.label,true)));assert(html.includes(s.body[0]));assert(!html.includes(s.body[i]));}
  assert.equal(JSON.stringify(report),before);
  for(const mutate of [r=>r.meta.chart.day='甲辰',r=>r.meta.targetYear=2026,r=>year(r).body[i]+='!',r=>year(r).bodyLabels[i]+='!',r=>year(r).evidence[i]+='!',r=>year(r).keyJudgment+='!']){
   const copy=clone(report);mutate(copy);if(JSON.stringify(copy)===before)continue;assert.equal(reader.annualDayReaderProjection(year(copy),copy),null);annualNeg++;
  }
 }
 assert.equal(annualPos,5);assert.equal(annualNeg,32);assert.equal(coreNeg,26);assert.equal(fullCore,1);assert.equal(fullAnnual,2);assert.equal(fullOthers,7);
 console.log(JSON.stringify({status:'pass',wholeMocks:full.length,fullCore,otherCoreExactExpected:fullOthers,coreNeg,annualPos,annualNeg,fullAnnual,otherFullAnnualUnchanged:full.length-fullAnnual,rawArchiveAndReceiptImmutable:true,actualModelCalls:0,merchantCalls:0,saleApproved:false}));
}
main().catch(e=>{console.error(e.stack);process.exitCode=1});
