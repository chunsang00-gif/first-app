'use strict';
const assert=require('node:assert/strict'), F=require('./report-facts-node'), G=require('./report-analysis-guidance'), W=require('./report-generation-request'), P=require('./report-provider-preflight'), H=require('./report-native-domain-readers'), wire=require('./report-wire'), decoder=require('./report-response-decoder'), schema=require('./report-schema.json');
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP'};
const clone=structuredClone;
function plain(p){const r=clone(p);for(const k of Object.keys(r))if(/^qa.*Preview$/.test(k))delete r[k];return r;}
const row=proof=>({label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}});
let reps=0,negatives=0;
for(const [id,spec] of Object.entries(H.specs)){
 const fixtures=require(id==='money'?'./report-money-earning-reader-v2-compiler-tests':'./report-career-workstyle-reader-v2-tests').representatives();
 for(const f of fixtures){
  const old=plain(f.prompt),p={...old,[spec.flag]:true};
  assert(H.qualify(old,id));const canonical=W.compile(old),c=W.compile(p);
  const task=c.task.chapters[id].topics[spec.topic],proof=task[spec.key];
  assert(proof);assert.deepEqual(proof,H.build(p.facts,task,c.source,id));
  assert.notEqual(proof.text.split('\n\n')[0],proof.interpretation,'reader opening must not repeat technical evidence');
  assert.doesNotMatch(proof.text,/아랫글자에 담긴 한 글자|첫 번째 관점이 두 번째|앞의 역할과 뒤의 역할|첫 번째 역할이 두 번째/);
  const sc=W.schema(p,wire.schemaFor(p,schema)),oldSC=W.schema(old,wire.schemaFor(old,schema));
  assert.deepEqual(P.inspect(p,c,sc),[]);
  const oldClone=clone(c),scClone=clone(sc);
  delete oldClone.task.chapters[id].topics[spec.topic][spec.key];
  scClone.properties.chapters.properties[id].properties.paragraphs.properties[spec.topic]=oldSC.properties.chapters.properties[id].properties.paragraphs.properties[spec.topic];
  // The verified native workstyle anchor may now also carry its exact
  // chapter header. Normalize only the explicitly re-derived marker/enums
  // to compare against the old unmarked reader; all other fields match.
  const header=c.task.chapters[id].sourceOwnedNativeChapterHeader;
  if(header){
   assert.equal(id,'career');assert.deepEqual(header,require('./report-native-career-header').build(p,c.task.chapters[id],c.source));
   assert.deepEqual(header.priorHeader,require('./report-paid-career-decade-reading').canonicalCareerChapterHeader(old.facts,canonical.task.chapters[id]));
   for(const field of ['title','keyJudgment']){
    assert.deepEqual(sc.properties.chapters.properties[id].properties[field].enum,[header[field]]);
    scClone.properties.chapters.properties[id].properties[field]=oldSC.properties.chapters.properties[id].properties[field];
   }
   delete oldClone.task.chapters[id].sourceOwnedNativeChapterHeader;
  }
  assert.deepEqual(oldClone,canonical);assert.deepEqual(scClone,oldSC);
  const raw=clone(f.response);raw.chapters[id].paragraphs[spec.topic]=row(proof);
  if(header){raw.chapters[id].title=header.title;raw.chapters[id].keyJudgment=header.keyJudgment;}
  const d=decoder.decode(raw,p).sections[0],i=d.bodyTopics.indexOf(spec.topic);
  assert.equal(d.bodyLabels[i],proof.label);assert.equal(d.body[i],proof.text);
  for(const edit of [r=>r.label+=' 변조',r=>r.text+=' 반드시 성공합니다.',r=>r.basis.refs.reverse(),r=>r.basis.refs.pop(),r=>r.basis.refs.push(r.basis.refs[0]),r=>r.basis.condition+=' 변조',r=>r.basis.interpretation+=' 변조',r=>r.basis.limit+=' 변조']){
   const bad=clone(raw);edit(bad.chapters[id].paragraphs[spec.topic]);assert.throws(()=>decoder.decode(bad,p));negatives++;
  }
  for(const edit of [p=>p[spec.flag]=undefined,p=>p[spec.flag]=false,p=>p[spec.flag]='true',p=>p.requestedSections=['career','money'],p=>p.stage='synthesis',p=>p.qaMoneyEarningReaderPreview='money-earning-reader-v2']){
   const bad=clone(p);edit(bad);assert.throws(()=>W.compile(bad));negatives++;
  }
  assert.throws(()=>W.compile(Object.create(p)));negatives++;
  const forged=clone(task);forged.sourceOwnedInterpretiveThesis.sourceRoles.reverse();assert.throws(()=>H.build(p.facts,forged,c.source,id));negatives++;
  reps++;
 }
}
let cohorts={money:0,career:0},unsupported={money:0,career:0};
let cohortStrict={money:0,career:0};
for(const y of [1964,1973,1982,1994,1996,2000])for(const m of [2,5,8,11])for(const d of [10,15,20,25])for(const h of ['02:20','08:20','14:20','20:20']){
 const input={...base,birthDate:[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-'),birthTime:h};
 const facts=F.build(input,2027),ids=['money','career'];
 const p={stage:'body',facts,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,facts.person.mbti),editorialBlueprint:G.preflight(facts)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};
 const c=W.compile(p);
 for(const [id,spec] of Object.entries(H.specs)){
  const task=c.task.chapters[id]?.topics[spec.topic],proof=task?.sourceOwnedInterpretiveThesis?H.build(facts,task,c.source,id):null;
  if(!proof){unsupported[id]++;continue;}
  const old=spec.helper.build(facts,task,c.source);
  assert.deepEqual(proof.sourceRefs,old.sourceRefs);assert.equal(proof.condition,old.condition);assert.equal(proof.limit,old.limit);
  assert.doesNotMatch(proof.text,/아랫글자에 담긴 한 글자|첫 번째 관점이 두 번째|앞의 역할과 뒤의 역할|첫 번째 역할이 두 번째/);
  assert.equal(require('./report-paid-domain-reader-substance').inspect({text:proof.text},id,spec.topic,task.sourceOwnedInterpretiveThesis),null);
  // Every eligible actual profile passes the native strict request, schema,
  // preflight and canonical decoder rather than only the isolated helper.
  const marked={...p,requestedSections:[id],[spec.flag]:true,
   analysisGuidance:{...G.forRequest([id],facts.person.mbti),editorialBlueprint:G.preflight(facts)}};
  const cc=W.compile(marked),strict=W.schema(marked,wire.schemaFor(marked,schema)),fixed=cc.task.chapters[id].topics[spec.topic][spec.key];
  assert.deepEqual(fixed,proof);assert.deepEqual(P.inspect(marked,cc,strict),[]);
  const f=strict.properties.chapters.properties[id].properties,paragraphs=Object.fromEntries(Object.keys(f.paragraphs.properties).map(k=>[k,null]));
  paragraphs[spec.topic]=row(fixed);
  const raw={chapters:{[id]:{title:f.title.enum?.[0]||'돈과 일의 조건',keyJudgment:f.keyJudgment.enum?.[0]||'일상에서 살펴볼 조건입니다.',mood:'reflective',paragraphs}},finalJudgment:null,cover:null};
  const snapshot=clone(raw),sec=decoder.decode(raw,marked).sections[0],i=sec.bodyTopics.indexOf(spec.topic);
  assert.equal(sec.body[i],proof.text);assert.deepEqual(require('./report-source-ledger').usedPaths(sec,spec.topic),proof.sourceRefs);assert.deepEqual(raw,snapshot);
  cohortStrict[id]++;cohorts[id]++;
 }
}
assert.deepEqual(cohorts,{money:274,career:273});assert.deepEqual(cohortStrict,cohorts);assert.deepEqual(unsupported,{money:110,career:111});
console.log(JSON.stringify({status:'pass',representatives:reps,negatives,cohort:384,cohorts,cohortStrict,unsupported,actualProviderCalls:0,saleApproved:false}));
