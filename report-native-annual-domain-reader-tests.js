'use strict';
// Independent actual ordinary compiler/schema/decoder tests. Reader copy only;
// never replace unmarked historical output or expand real paid coverage.
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual;
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),D=require('./report-response-decoder'),A=require('./report-paid-annual-reading'),H=require('./report-native-annual-reader'),N=require('./report-native-annual-domain-reader'),wire=require('./report-wire'),pre=require('./report-provider-preflight'),schema=require('./report-schema.json');
const FLAG='paidNativeAnnualDomainReader',GENERAL='paidNativeAnnualChangeReader',KEY='sourceOwnedNativeAnnualDomainReader',GENKEY='sourceOwnedNativeAnnualChangeReader',clone=structuredClone;
const cases={money:[['1982-10-17','08:20'],['1990-01-07','02:20'],['1990-10-07','02:20'],['1998-01-07','02:20']],
 career:[['1982-02-05','20:20'],['1982-04-25','20:20'],['1982-08-05','20:20'],['1982-10-25','20:20'],['1982-02-07','20:20']]};
function prompt(input,ids){
 const p=F.build(input,2027);
 return {stage:'body',facts:p,requestedSections:ids,...(ids.includes('year_2027')?{paidAnnualNatalRepeat:true}:{}),analysisGuidance:{...G.forRequest(ids,p.person.mbti),editorialBlueprint:G.preflight(p)}};
}
function compile(q){const c=W.compile(q),s=W.schema(q,wire.schemaFor(q,schema));assert.deepEqual(pre.inspect(q,c,s),[]);return {c,s};}
function raw(id,v,refs){return {chapters:{[id]:{title:v.title,keyJudgment:v.keyJudgment,mood:'reflective',paragraphs:{change:{label:v.label,text:v.text,basis:{refs:[...refs],interpretation:v.interpretation,condition:v.condition,limit:v.limit}},action:null}}},cover:null,finalJudgment:null};}
function bodyWithoutMeta(v){const {kind,sourceRefs,domain,chapter,topic,...reader}=v;return reader;}
let direct=0,negative=0,helperNeg=0,scopeNeg=0;const families=new Set();
for(const kst of [false,true])for(const domain of ['money','career'])for(const [birthDate,birthTime] of cases[domain]){
 const id='year_2027_'+domain,q=prompt({calendar:'solar',birthDate,birthTime,gender:'male',mbti:'ISFP',...(kst?{birthCountry:'KR',birthplace:'서울'}:{})},[id]),{c,s}=compile(q);
 const t=c.task.chapters[id].topics.change,proof=t.sourceOwnedAnnualReading,legacy=(domain==='money'?A.canonicalMoneyReader:A.canonicalCareerReader)(proof);
 assert(legacy&&N.qualify(q));const v=N.build(q.facts,t,c.source,id);
 assert(v&&v.kind==='verified-native-annual-domain-reader-v1');assert.deepEqual(v.sourceRefs,proof.sourceRefs);assert.equal(v.chapter,id);assert.equal(v.domain,domain);assert.equal(v.topic,'change');assert.deepEqual({...bodyWithoutMeta(v),text:legacy.text},legacy);
 assert.notEqual(v.text,legacy.text);assert.equal(v.text.split('\n\n').length,3);assert(v.text.endsWith(v.limit));assert.equal(v.text.includes('2027년에 처음 생긴 뜻은 아닙니다'),!!proof.repeatedNatalSourceIds);
 assert.doesNotMatch(v.text,/[甲乙丙丁戊己庚辛壬癸]|정재|편재|식신|상관|정인|편인|정관|편관/);
 families.add(domain+':'+proof.natalSource.tenGod+'>'+proof.annualSource.tenGod);
 const p={...q,[FLAG]:true},ns=compile(p),newTask=ns.c.task.chapters[id].topics.change;
 assert.deepEqual(newTask[KEY],v);
 const header=require('./report-native-annual-header').build(p,ns.c.task.chapters[id],ns.c.source,id);
 assert(header);assert.deepEqual(header,ns.c.task.chapters[id].sourceOwnedNativeAnnualHeader);assert.deepEqual(header.priorHeader,{title:legacy.title,keyJudgment:legacy.keyJudgment});
 const without=clone(ns.c);delete without.task.chapters[id].topics.change[KEY];delete without.task.chapters[id].sourceOwnedNativeAnnualHeader;assert.deepEqual(without,c);
 const s0=clone(ns.s);s0.properties.chapters.properties[id].properties.paragraphs.properties.change=s.properties.chapters.properties[id].properties.paragraphs.properties.change;
 for(const field of ['title','keyJudgment'])s0.properties.chapters.properties[id].properties[field]=s.properties.chapters.properties[id].properties[field];
 assert.deepEqual(s0,s);
 const oldRaw=raw(id,legacy,proof.sourceRefs),newRaw=raw(id,{...v,title:header.title,keyJudgment:header.keyJudgment},proof.sourceRefs),old=D.decode(oldRaw,q).sections[0],fresh=D.decode(newRaw,p).sections[0];
 assert.equal(fresh.body[0],v.text);assert.equal(fresh.title,header.title);assert.equal(fresh.keyJudgment,header.keyJudgment);assert.deepEqual({...fresh,body:old.body,keyJudgment:old.keyJudgment},old);
 assert.deepEqual(require('./report-source-ledger').usedPaths(fresh,'change'),proof.sourceRefs);
 assert.deepEqual(require('./report-annual-outcome-gate').check({sections:[fresh]}),[]);
 for(const edit of [r=>r.text=legacy.text,r=>r.label+='변조',r=>r.basis.interpretation+='변조',r=>r.basis.condition+='변조',r=>r.basis.limit+='변조',r=>r.basis.refs=[proof.sourceRefs[0]],r=>r.basis.refs.reverse(),r=>r.text+=' 실제 수익이 늘어납니다.']){
  const bad=clone(newRaw);edit(bad.chapters[id].paragraphs.change);assert.throws(()=>D.decode(bad,p));negative++;
 }
 assert.throws(()=>D.decode(newRaw,q));negative++;
 for(const change of [(pp,tt,ss)=>pp.chart.day='甲辰',(pp,tt,ss)=>tt.sourceOwnedAnnualReading.annualSource.tenGod=proof.natalSource.tenGod,(pp,tt,ss)=>tt.citableFacts.reverse(),(pp,tt,ss)=>tt.allowedSourceRefs.push('natal.day.stem'),(pp,tt,ss)=>ss[proof.sourceRefs[0]].tenGod=proof.natalSource.tenGod,(pp,tt,ss)=>ss[proof.sourceRefs[1]].position='연간',(pp,tt,ss)=>delete ss[proof.sourceRefs[1]]]){
  const pp=clone(q.facts),tt=clone(t),ss=clone(c.source);change(pp,tt,ss);if(eq(pp,q.facts)&&eq(tt,t)&&eq(ss,c.source))continue;assert.throws(()=>N.build(pp,tt,ss,id));helperNeg++;
 }
 for(const edit of [x=>x[FLAG]=false,x=>x[FLAG]=undefined,x=>x.requestedSections=['year_2027_relationship',id],x=>x.requestedSections=['year_2027',id],x=>x.stage='synthesis',x=>x.qaAnnualChangeReaderPreview='annual-change-reader-v2',x=>x.paidNativeEarningReader=true,x=>x.paidAnnualNatalRepeat=true,x=>x[GENERAL]=true]){
  const bad=clone(p);edit(bad);assert.throws(()=>W.compile(bad));scopeNeg++;
 }
 assert.throws(()=>W.compile(Object.create(p)));scopeNeg++;
 direct++;
}
assert.equal(direct,18);assert.equal(families.size,8);
// Exact combined batches, independently reconstructed from actual ordinary
// chart inputs, never opt the relationship domain into native copy.
let combined=0;
for(const name of ['money00','money94entp','money90']){
 const M=require('./qa-authored-'+name+'-full-rehearsal'),ids=name==='money90'?['year_2027_career','year_2027_relationship']:['year_2027','year_2027_money'];
 const q=prompt(M.INPUT,ids),legacy=compile(q),p={...q,[FLAG]:true};
 assert(N.qualify(q));
 if(name==='money90'){assert(!H.qualify(p));assert.throws(()=>W.compile({...p,[GENERAL]:true}));scopeNeg++;}
 else{assert(!H.qualify(q));assert(H.qualify(p));p[GENERAL]=true;}
 const next=compile(p),cmp=clone(next.c),ss=clone(next.s);
 const id=ids.find(k=>k==='year_2027_money'||k==='year_2027_career');assert(cmp.task.chapters[id].topics.change[KEY]);
 delete cmp.task.chapters[id].topics.change[KEY];ss.properties.chapters.properties[id].properties.paragraphs.properties.change=legacy.s.properties.chapters.properties[id].properties.paragraphs.properties.change;
 delete cmp.task.chapters[id].sourceOwnedNativeAnnualHeader;for(const field of ['title','keyJudgment'])ss.properties.chapters.properties[id].properties[field]=legacy.s.properties.chapters.properties[id].properties[field];
 if(name!=='money90'){
  assert(cmp.task.chapters.year_2027.topics.change[GENKEY]);delete cmp.task.chapters.year_2027.topics.change[GENKEY];
  if(cmp.task.chapters.year_2027.sourceOwnedNativeAnnualHeader){delete cmp.task.chapters.year_2027.sourceOwnedNativeAnnualHeader;for(const field of ['title','keyJudgment'])ss.properties.chapters.properties.year_2027.properties[field]=legacy.s.properties.chapters.properties.year_2027.properties[field];}
  ss.properties.chapters.properties.year_2027.properties.paragraphs.properties.change=legacy.s.properties.chapters.properties.year_2027.properties.paragraphs.properties.change;
 }else assert.deepEqual(next.c.task.chapters.year_2027_relationship,legacy.c.task.chapters.year_2027_relationship);
 assert.deepEqual(cmp,legacy.c);assert.deepEqual(ss,legacy.s);combined++;
}
console.log(JSON.stringify({status:'pass',direct,families:families.size,negative,helperNeg,scopeNeg,combined,actualModelCalls:0,saleApproved:false}));
// Independently compare actual normal server whole report before/after only
// this B qualification. Both paths still execute the real provider preflight,
// mock transport, decoder, batch QA, checkpoints and final QA. The intentional
// test-only qualifier override does not disable any validation or source gate.
async function whole(){
 assert.equal(process.env.NODE_ENV,'test');assert(!Object.keys(process.env).some(k=>/^(OPENAI|TOSS|REPORT_MODEL|RENDER)/.test(k)));
 const expectedChanges={money:[],money00:['year_2027','year_2027_money'],money64:[],money90:['year_2027_career'],money94entp:['year_2027','year_2027_money'],pressure:[],stress86:['year_2027_career'],work62:['year_2027_career']};
 let full=0,totalChanged=0;
 const qualify=N.qualify;
 for(const [name,want] of Object.entries(expectedChanges)){
  const M=require('./qa-authored-'+name+'-full-rehearsal'),stress=require('./report-native-stress-reader'),stressQualify=stress.qualify;
  let before,after;
  // The historical annual delta predates native stress prose. Combining the
  // new stress row with a deliberately old annual row creates a duplicate
  // same-source interpretation that the unchanged production gate rejects.
  // Keep both old comparison arms in their original private stress scope.
  if(name==='stress86')stress.qualify=()=>false;
  try{
   N.qualify=()=>false;try{before=await M.rehearse();}finally{N.qualify=qualify;}
   after=await M.rehearse();
  }finally{stress.qualify=stressQualify;}
  assert.equal(before.result.status,'ready');assert.equal(after.result.status,'ready');
  if(name==='stress86'){
   assert.equal(before.requests[1].stressFlag,undefined);assert.equal(after.requests[1].stressFlag,undefined);
   const D=require('./report-response-decoder'),W=require('./report-generation-request'),decode=D.decode,batches=[];let synthesis;
   D.decode=(raw,q)=>{const out=decode(raw,q);if(q.stage==='body'&&q.requestedSections.some(id=>id==='stress'||id==='year_2027_career'))batches.push({q:clone(q),sections:clone(out.sections)});if(q.stage==='synthesis')synthesis=clone(q);return out;};
   let current;try{current=await M.rehearse();}finally{D.decode=decode;}
   assert.equal(current.result.status,'ready');assert.equal(current.actualModelCalls+current.merchantCalls,0);assert.equal(current.saleApproved,false);
   assert.equal(current.requests[1].stressFlag,true);
   const s=batches.find(b=>b.q.requestedSections.includes('stress')),a=batches.find(b=>b.q.requestedSections.includes('year_2027_career'));
   assert.equal(s.q[stress.FLAG],true);stress.assertRows(s.q,W.compile(s.q),s.sections);
   assert.equal(a.q.paidNativeAnnualDomainReader,true);require('./report-native-annual-header').assertSection(a.q,W.compile(a.q),a.sections,'year_2027_career');
   const expected=clone(after.result.report),cp=clone(after.checkpoints),ss=expected.sections.find(s=>s.id==='stress'),cs=current.result.report.sections.find(s=>s.id==='stress');
   for(const topic of ['trigger','response']){
    const i=ss.bodyTopics.indexOf(topic),proof=W.compile(s.q).task.chapters.stress.topics[topic][stress.KEY];
    assert.notEqual(ss.body[i],cs.body[i]);assert.equal(cs.body[i],proof.text);ss.body[i]=proof.text;
    cp.flatMap(b=>b.sections).find(s=>s.id==='stress').body[i]=proof.text;
   }
   const compiled=W.compile(s.q),header=stress.effectiveHeader(s.q,compiled.task.chapters.stress,compiled.source),oldHeader={title:'기존 약속과 새 요청을 구별하는 기준',keyJudgment:'이미 맡은 책임과 새로 생긴 요구는 따로 살필 조건입니다.'};
   assert.deepEqual(header,{title:'이미 맡은 일과 뒤늦은 부탁',keyJudgment:'이미 하기로 한 일에 새 부탁까지 포함되는 것은 아닙니다.'});
   const saved=cp.flatMap(b=>b.sections).find(s=>s.id==='stress');
   for(const k of ['title','keyJudgment']){assert.equal(ss[k],oldHeader[k]);assert.equal(saved[k],oldHeader[k]);assert.equal(cs[k],header[k]);ss[k]=header[k];saved[k]=header[k];}
   const oldClosing='부담이 늘어난 때의 상황과 지금 맡아야 할 일을 구별해 보면 어느 선택을 검토할지에 필요한 실제 조건을 더 알 수 있습니다.',newClosing='실제 스트레스의 원인과 건강 상태를 알지 못하므로 이 사주만으로 어느 쪽을 선택해야 할지 정할 수는 없습니다.';
   assert.equal(expected.finalJudgment.closingQuestion,oldClosing);
   assert.equal(require('./report-native-work-stress-synthesis').build(synthesis).closingQuestion,newClosing);assert.equal(current.result.report.finalJudgment.closingQuestion,newClosing);
   const oldSummaryBody=['이번 풀이에서는 처음 맡은 책임과 뒤늦게 더해진 요구를 구별했습니다. 부담이 새 요청 때문에 늘었다면 그 일까지 맡기로 했는지 확인해 보세요. 무엇을 해야 할지 잘 몰라 부담스럽다면 아래 두 가지를 생각해 볼 수 있습니다. 잠시 휴식을 취할 경우에는 이해하지 못한 내용을 적어 두세요. 무리해서 결론을 내리기보다 나중에 다시 확인할 수 있는지도 생각해 보세요. 계속할 경우에는 안내를 준 사람에게 모르는 부분을 물어보세요. 받은 답을 원래 설명과 비교해도 이해되지 않는다면 그 부분을 남겨 두세요. 실제 건강 상태나 스트레스 원인을 알 수 없으므로 이 풀이만으로 쉬어야 할지 계속해야 할지 정할 수는 없습니다.'],newSummaryBody=['이번 풀이에서는 처음부터 맡기로 한 일과 새로 들어온 부탁을 구별합니다. 또 혼자 이해하는 일과 다른 사람의 설명을 듣는 일도 별개입니다. 잠시 휴식을 취할 경우 나중에 확인할 내용을 적어 두고 결론을 미룰 수 있습니다. 계속할 경우 지금 필요한 설명을 물어볼 수 있는지 확인해 보세요.'];
    assert.deepEqual(expected.finalJudgment.body,oldSummaryBody);
    assert.deepEqual(require('./report-native-work-stress-synthesis').build(synthesis).body,newSummaryBody);
    assert.deepEqual(current.result.report.finalJudgment.body,newSummaryBody);expected.finalJudgment.body=newSummaryBody;
    expected.finalJudgment.closingQuestion=newClosing;
   assert.deepEqual(expected,current.result.report);assert.deepEqual(cp,current.checkpoints);
   // The new annual body no longer repeats the old duty proposition,
   // even with the deliberately historical stress writer. Actual current
   // stress and annual copy therefore both have zero advisory.
   assert.deepEqual(after.result.qa.warnings,[]);
   assert.deepEqual(current.result.qa,after.result.qa);assert.deepEqual(after.result.coverage,current.result.coverage);
  }
  for(const r of [before,after]){assert.equal(r.actualModelCalls,0);assert.equal(r.merchantCalls,0);assert.equal(r.saleApproved,false);}
  assert.equal(before.mockedProviderAttempts,after.mockedProviderAttempts);
  const oldReport=clone(before.result.report),oldCp=clone(before.checkpoints),changed=[];
  for(const id of ['year_2027','year_2027_money','year_2027_career']){
   const a=oldReport.sections.find(s=>s.id===id),b=after.result.report.sections.find(s=>s.id===id);if(!a||!b)continue;
   const i=a.bodyTopics.indexOf('change');if(i<0||a.body[i]===b.body[i])continue;
   const prior=oldCp.flatMap(c=>c.sections).find(s=>s.id===id);assert(prior);
   assert.deepEqual(require('./report-source-ledger').usedPaths(a,'change'),require('./report-source-ledger').usedPaths(b,'change'));
   if(id!=='year_2027'){assert.deepEqual(a.bodyLabels,b.bodyLabels);assert.deepEqual(a.evidence,b.evidence);}
   for(const s of [a,prior])for(const k of ['body','bodyLabels','evidence'])s[k][i]=b[k][i];
   for(const s of [a,prior]){s.title=b.title;s.keyJudgment=b.keyJudgment;}
   changed.push(id);totalChanged++;
  }
  assert.deepEqual(changed,want,name+' unexpected changed annual domains');
  assert.deepEqual(oldReport,after.result.report);assert.deepEqual(oldCp,after.checkpoints);
  if(name==='money94entp'){
   // The better annual header removes exactly the old cross-chapter
   // logic-and-proof repetition advisory. All other QA fields remain exact.
   const beforeQa=clone(before.result.qa);
   assert.deepEqual(beforeQa.warnings,['cross-chapter motif review (logic-and-proof): saju_core / mbti_contradiction / career / year_2027_money']);
   assert.deepEqual(after.result.qa.warnings,[]);
   beforeQa.warnings=[];assert.deepEqual(beforeQa,after.result.qa);
  }else if(name==='stress86'){
   const beforeQa=clone(before.result.qa);
   assert.deepEqual(beforeQa.warnings,['cross-chapter motif review (responsibility-and-rules): saju_core / career / stress / year_2027_career']);
   assert.deepEqual(after.result.qa.warnings,[]);
   beforeQa.warnings=[];assert.deepEqual(beforeQa,after.result.qa);
  }else if(name==='work62'){
   // The reviewed current career/year prose removes this exact historical
   // logic-and-proof repetition; all other QA fields remain identical.
   const beforeQa=clone(before.result.qa);
   assert.deepEqual(beforeQa.warnings,['cross-chapter motif review (logic-and-proof): money / career / year_2027 / year_2027_career']);
   assert.deepEqual(after.result.qa.warnings,[]);
   beforeQa.warnings=[];assert.deepEqual(beforeQa,after.result.qa);
  }else assert.deepEqual(before.result.qa,after.result.qa);
  assert.deepEqual(before.result.coverage,after.result.coverage);
  assert.deepEqual(before.result.report.meta.deliveryContract,after.result.report.meta.deliveryContract);full++;
 }
 assert.equal(full,8);assert.equal(totalChanged,7);console.log(JSON.stringify({status:'pass',whole:full,totalChanged,allOtherFieldsExact:true,qaExactExceptRemovedEntpStressWorkAdvisories:true,coverageExact:true,checkpointsExactOutsideChangedRows:true,actualModelCalls:0,merchantCalls:0,saleApproved:false}));
}
whole().catch(e=>{console.error(e.stack);process.exitCode=1});
