'use strict';
// Keyless deterministic comparison with the pinned author's sect-1 algorithm.
const assert=require('node:assert/strict');
const {Solar}=require('lunar-javascript');
const calc=require('./report-kst-decade');
const civil=(date,time)=>Solar.fromYmdHms(...date.split('-').map(Number),...time.split(':').map(Number),0);
const cases=[
 ['1990-01-11','12:15','female',[8,0,0,0],'1998-01-11 12:15:00',null],
 ['1990-04-13','00:15','male',[7,8,20,0],'1998-01-02 00:15:00',null],
 ['1990-04-13','23:15','male',[7,5,0,0],'1997-09-13 23:15:00',null],
 ['1990-05-07','01:15','male',[10,1,0,0],'2000-06-07 01:15:00','甲申'],
 ['1994-09-05','01:15','female',[9,3,20,0],'2003-12-25 01:15:00','己巳'],
 ['1962-01-15','01:20','male',[2,11,20,0],'1965-01-04 01:20:00','甲午']
];
for(const [date,time,gender,start,dateTime,active] of cases){
 const result=calc.compute(civil(date,time),gender,1,2027);
 assert.deepEqual(Object.values(result.start),start,date);
 assert.equal(result.startLocal,dateTime);
 assert.equal(result.selection.active?.pillar||null,active,date);
 assert.equal(result.rows.length,11);
 assert.equal(result.selection.seasonStartLocal,'2027-02-04 10:46:18');
 assert.equal(result.selection.seasonEndLocalExclusive,'2028-02-04 16:31:13');
 for(let i=1;i<result.rows.length;i++)assert.equal(result.rows[i-1].endLocalExclusive,result.rows[i].startLocal);
}
// Original 1900–2100 civil date handling, no inferred longitude or DST.
let count=0;
for(const year of [1962,1982,1986,1989,1990,1994,1996,2000,2024])
 for(let month=1;month<=12;month++)
 for(const day of [1,15,28])
 for(const hour of [0,1,12,22,23])
 for(const gender of ['male','female']){
  const s=Solar.fromYmdHms(year,month,day,hour,15,0);
  const reference=s.getLunar().getEightChar().getYun(gender==='male'?1:0,1);
  const actual=calc.compute(s,gender,0,2027);
  assert.deepEqual(Object.values(actual.start),[reference.getStartYear(),reference.getStartMonth(),reference.getStartDay(),reference.getStartHour()]);
  assert.equal(actual.forward,reference.isForward());
  assert.equal(actual.startLocal,reference.getStartSolar().toYmdHms());
  assert.deepEqual(actual.rows.map(({startLocal,endLocalExclusive,...r})=>r),reference.getDaYun(12).slice(1).map(r=>({
   index:r.getIndex(),pillar:r.getGanZhi(),startAge:r.getStartAge(),endAge:r.getEndAge(),startYear:r.getStartYear(),endYear:r.getEndYear()
  })));
  count++;
 }
assert.equal(count,3240);
// Leap day, civil midnight and 23h convention match the pinned algorithm.
for(const [date,time] of [['2000-02-29','23:59'],['2024-12-31','00:00'],['1990-01-01','00:15'],['2024-01-31','22:59'],['2024-02-29','01:00']]){
 const s=civil(date,time),r=s.getLunar().getEightChar().getYun(1,1);
 assert.equal(calc.compute(s,'male',0,2027).startLocal,r.getStartSolar().toYmdHms());
}
const season={start:'2027-02-04 10:46:18',end:'2028-02-04 16:31:13'};
const covering={index:1,startLocal:'2026-01-01 00:00:00',endLocalExclusive:'2036-01-01 00:00:00'};
assert.equal(calc.select([covering],season).active,covering);
assert.equal(calc.select([{...covering,startLocal:'2027-02-04 10:46:00'}],season).active,null);
assert.equal(calc.select([{...covering,endLocalExclusive:'2028-02-04 16:31:00'}],season).active,null);
assert.equal(calc.select([covering,{...covering,index:2}],season).active,null);
assert.equal(calc.select([{...covering,startLocal:'2027-04-01 00:00:00'}],season).active,null);
console.log('PASS offline KST civil sect-1: 3240 baseline comparisons, six corrected fixtures, seasonal ambiguity and civil boundaries; no provider calls');

// Real production path may expose only a row covering the whole selected
// seasonal year. Forged self-consistent rows must fail exact recalculation.
const facts=require('./report-facts-node'),integrity=require('./report-calculation-integrity');
const base={calendar:'solar',birthDate:'1962-01-15',birthTime:'01:20',gender:'male',
 mbti:'ISFP',birthplace:'천안',birthCountry:'KR'};
const stable=facts.build(base);
assert.equal(stable.fortune.activeDecade?.pillar,'甲午');
assert.equal(stable.fortune.activeDecade.startLocal,'2025-01-04 01:20:00');
assert.equal(stable.fortune.activeDecade.endLocalExclusive,'2035-01-04 01:20:00');
assert.equal(stable.fortune.decades.length,1);
assert.equal(stable.fortune.source.selectionPolicy,calc.POLICY);
assert.deepEqual(integrity.verify(stable).errors,[]);
const forged=structuredClone(stable);
forged.fortune.decades[0].startLocal='2025-01-05 01:20:00';
forged.fortune.activeDecade.startLocal='2025-01-05 01:20:00';
assert(integrity.verify(forged).errors.includes('incorrect-kst-decade-calculation'));
const ambiguous=facts.build({...base,birthDate:'1990-01-11',birthTime:'12:15',gender:'female'});
assert.equal(ambiguous.fortune.activeDecade,null);
assert.equal(ambiguous.fortune.decades.length,0);
assert.equal(ambiguous.fortune.status,'unavailable_kst_season_transition_or_no_single_period');
assert.deepEqual(integrity.verify(ambiguous).errors,[]);
assert.equal(require('./report-paid-career-decade-reading').candidate(ambiguous),null);
const otherSeason=facts.build({...base,birthDate:'1990-01-11',birthTime:'12:15',gender:'female'},2026);
assert.equal(otherSeason.fortune.activeDecade?.pillar,'庚辰');
assert.deepEqual(integrity.verify(otherSeason).errors,[]);
console.log('PASS integrated exact-period KST facts and tamper rejection');
const careerInput={...base,birthDate:'1962-05-15'};
const careerPacket=facts.build(careerInput),career=require('./report-paid-career-decade-reading');
const proof=career.candidate(careerPacket);
assert.equal(proof.decadePillar,'辛亥');
assert.equal(proof.decadeStartLocal,'2019-11-15 01:20:00');
assert.equal(proof.decadeEndLocalExclusive,'2029-11-15 01:20:00');
assert.match(proof.computedCondition,/2019-11-15 01:20부터 2029-11-15 01:20 직전/);
assert.deepEqual(integrity.verify(careerPacket).errors,[]);
const alteredCareer=structuredClone(careerPacket);
alteredCareer.fortune.decades[0].startLocal='2027-09-01 00:00:00';
alteredCareer.fortune.activeDecade.startLocal='2027-09-01 00:00:00';
assert.throws(()=>career.candidate(alteredCareer),/FULL_SEASON_MISMATCH/);
assert(integrity.verify(alteredCareer).errors.includes('incorrect-kst-decade-calculation'));

// The exact locked basis must not authorize a contradictory reader-facing
// period. The actual restore path receives the compiled KST source.
const writer=require('./report-generation-request');
const plan=require('./report-analysis-guidance').preflight(careerPacket);
const careerPrompt={stage:'body',facts:careerPacket,requestedSections:['career'],
 analysisGuidance:{...require('./report-analysis-guidance').forRequest(['career'],careerPacket.person.mbti),editorialBlueprint:plan},
 rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};
const verifiedReader=career.canonicalCareerReader(proof);
const readerParagraph={label:verifiedReader.label,text:verifiedReader.text,
 basis:{refs:proof.sourceRefs.slice(),condition:proof.computedCondition,
  interpretation:verifiedReader.interpretation,limit:verifiedReader.limit}};
function headerFor(prompt){
 return career.canonicalCareerChapterHeader(prompt.facts,writer.compile(prompt).task.chapters.career);
}
function restore(p,prompt=careerPrompt,headers=headerFor(prompt),extraWorkstyle=''){
 const work=writer.compile(prompt).task.chapters.career.topics.workstyle.sourceOwnedInterpretiveThesis;
 const anchor={label:'작업 방식과 결과물의 조건',text:work.careerWorkstyleCondition.readerParagraph+extraWorkstyle,
  basis:{refs:[...new Set([...work.sourceRoles.map(x=>x.ref),...(work.exactStemBridge?.refs||[])])],
   interpretation:'실제 두 전통 분류의 다른 조건',condition:work.careerWorkstyleCondition.computedCondition,
   limit:'실제 업무 성적이나 취업 결과를 예언하지 않습니다.'}};
 return require('./report-response-decoder').decode({chapters:{career:{
  ...headers,evidence:[],mood:'reflective',
  paragraphs:{workstyle:anchor,teamwork:null,growth:null,change:p}}},cover:null,finalJudgment:null},prompt);
}
assert.doesNotThrow(()=>restore(structuredClone(readerParagraph)));
for(const wrong of [
 '2020-01-01 01:20부터 2029-11-15 01:20 직전까지 대운입니다.',
 '2019-11-15 02:20부터 2029-11-15 01:20 직전까지의 대운입니다.',
 '2021~2031년 대운입니다.',
 '2021년부터 2031년까지 대운입니다.',
 '2020년 1월 1일부터 2029년 11월 15일까지의 대운입니다.',
 '2029-11-15 01:20부터 2019-11-15 01:20 직전까지의 대운입니다.',
 '2019-11-15 01:20부터 2029-11-15 01:20까지의 대운입니다.',
 '2019-11-15부터 2029-11-15 직전까지 대운입니다.',
 '2019~2029년 대운입니다.',
 '2020년 1월부터 2029년 11월까지 대운입니다.',
 '대운은 2021년에 시작합니다.',
 '2020년에 들어온 대운입니다.',
 '대운이 2020년에 들어왔습니다.',
 '2020년이 대운의 첫해입니다.',
 '2020 년 1 월부터 2030 년 1 월까지의 대운입니다.',
 '2019-11-15 01:20부터 2029-11-15 01:20 직전까지의 대운이며 대운은 2021년에 시작됩니다.'
]){
 const bad=structuredClone(readerParagraph);bad.text+=' '+wrong;
 assert.throws(()=>restore(bad),/KST career decade reader period mismatch/);
}
for(const field of ['label','interpretation','limit']){
 const bad=structuredClone(readerParagraph);
 if(field==='label')bad.label='2021~2031년 대운';
 else bad.basis[field]+=' 2021~2031년 대운입니다.';
 assert.throws(()=>restore(bad),/KST career decade reader period mismatch/);
}
const explicit=structuredClone(readerParagraph);
explicit.text+=' 2019-11-15 01:20부터 2029-11-15 01:20 직전까지로 계산됩니다.';
assert(career.readerPeriodMatches(explicit,proof));
const example=structuredClone(readerParagraph);
example.text+=' 2027년을 포함하는 기간의 업무 기준을 살펴보고 2~3가지 역할의 차이를 비교할 수 있습니다. 가상의 2000~3000만원 수치는 실제 금액이 아닙니다.';
assert(career.readerPeriodMatches(example,proof));
console.log('PASS exact KST career reader period bounds, actual decoder and unrelated numeric controls');
// Valid citations cannot make an undefined comparison or prediction publishable.
for(const wrong of [
 '출생 사주와 현재 운은 같은 분야에서도 서로 다른 질문을 다룹니다. 이 계산만으로 실제 이직이나 승진을 알 수는 없습니다.',
 '다음 해에는 직장이 보장됩니다. 더 큰 자리를 얻을 시기입니다.',
 '출생 쪽은 낯선 과제의 원리를 이해하는 문제이며 현재 기간은 교육과 도움을 받는 문제입니다. 업무를 맡을 때 두 조건을 비교합니다.',
 '실제로 직장에서 인정받아 왔고 다음에는 더 좋은 일을 맡게 됩니다.'
]){
 const bad=structuredClone(readerParagraph);bad.text=wrong;
 assert.throws(()=>restore(bad),/KST career decade reader substance mismatch/);
}

// All four real directions have distinct, bound Korean text and exact source IDs.
const outputs=[];
for(const [birthDate,natal,decade] of [
 ['1962-01-21','편관','정관'],['1962-05-07','정관','편관'],
 ['1962-05-15','정인','편인'],['1962-07-15','편인','정인']
]){
 const packet=facts.build({...base,birthDate}),source=career.candidate(packet);
 assert.equal(source.natalSubtype,natal);assert.equal(source.decadeSubtype,decade);
 const guidance=require('./report-analysis-guidance');
 const prompt={...careerPrompt,facts:packet,analysisGuidance:{
  ...guidance.forRequest(['career'],packet.person.mbti),editorialBlueprint:guidance.preflight(packet)}};
 const earned=career.canonicalCareerReader(source);
 const p={label:earned.label,text:earned.text,basis:{refs:source.sourceRefs.slice(),
  condition:source.computedCondition,interpretation:earned.interpretation,limit:earned.limit}};
 const schema=writer.schema(prompt,require('./report-wire').schemaFor(prompt,require('./report-schema.json')));
 const slot=schema.properties.chapters.properties.career.properties.paragraphs.properties.change;
 const leaf=slot.anyOf?.find(x=>x.type==='object')||slot;
 assert.deepEqual(leaf.properties.label.enum,[earned.label]);
 assert.deepEqual(leaf.properties.text.enum,[earned.text]);
 assert.deepEqual(leaf.properties.basis.properties.interpretation.enum,[earned.interpretation]);
 assert.deepEqual(leaf.properties.basis.properties.limit.enum,[earned.limit]);
 const parsed=restore(structuredClone(p),prompt).sections[0];
 assert(parsed.bodyTopics.includes('change'));
 assert(parsed.body[parsed.bodyTopics.indexOf('change')].includes(source.decadeStartLocal.slice(0,16)));
 assert(!restore(null,prompt).sections[0].bodyTopics.includes('change'));
 for(const text of ['다음 해에는 직장이 보장됩니다. 더 큰 자리를 얻을 시기입니다.',
   '출생과 현재는 서로 다른 질문을 다룹니다.',p.text+' 실제 승진은 보장됩니다.']){
  const bad=structuredClone(p);bad.text=text;
  assert.throws(()=>restore(bad,prompt),/KST career decade reader substance mismatch/);
 }
 for(const field of ['label','interpretation','limit']){
  const bad=structuredClone(p);
  if(field==='label')bad.label='실제 승진을 약속하는 풀이';
  else bad.basis[field]='실제 승진은 보장됩니다.';
  assert.throws(()=>restore(bad,prompt),/KST career decade reader substance mismatch/);
 }
 const duplicate=structuredClone(p);duplicate.basis.refs.push(duplicate.basis.refs[0]);
 assert.throws(()=>restore(duplicate,prompt),/KST career decade reader substance mismatch/);
 const reversed=structuredClone(p);reversed.basis.refs.reverse();
 assert.doesNotThrow(()=>restore(reversed,prompt));
 const swapped=structuredClone(p);
 swapped.text=career.canonicalCareerReader({...source,natalSubtype:decade,decadeSubtype:natal}).text;
 assert.throws(()=>restore(swapped,prompt),/KST career decade reader substance mismatch/);
 outputs.push(earned.text);
}
assert.equal(new Set(outputs).size,4);
assert.equal(career.canonicalCareerReader({...proof,selectionPolicy:undefined}),null);
console.log('PASS actual decoder four KST career source directions, exact schema and omissions, no invented results or swapped meanings');

// The actual chapter metadata is returned to the customer, even when the
// optional period comparison is absent. Correct body citations cannot
// justify a guarantee in those fields.
for(const p of [readerParagraph,null]){
 for(const [field,wrong] of [['title','직장이 보장됩니다.'],['keyJudgment','내년에 승진합니다.']]){
  const headers={...headerFor(careerPrompt),[field]:wrong};
  assert.throws(()=>restore(structuredClone(p),careerPrompt,headers),
   /KST career chapter header source mismatch/);
 }
}

// Schema and actual decoder use the same mandatory-anchor metadata, even
// for a chart without a unique target-season decade. Legacy remains loose.
function promptFor(input){
 const packet=facts.build(input),guidance=require('./report-analysis-guidance');
 return {...careerPrompt,facts:packet,analysisGuidance:{
  ...guidance.forRequest(['career'],packet.person.mbti),editorialBlueprint:guidance.preflight(packet)}};
}
function strictChapter(prompt){
 return writer.schema(prompt,require('./report-wire').schemaFor(prompt,require('./report-schema.json')))
  .properties.chapters.properties.career.properties;
}
const headerTexts=new Set();
for(const date of ['1962-01-21','1962-05-07','1962-05-15','1962-07-15']){
 const prompt=promptFor({...base,birthDate:date});
 const source=career.candidate(prompt.facts),earned=career.canonicalCareerReader(source);
 const p={label:earned.label,text:earned.text,basis:{refs:source.sourceRefs.slice(),
  condition:source.computedCondition,interpretation:earned.interpretation,limit:earned.limit}};
 const header=headerFor(prompt),schema=strictChapter(prompt);
 assert.deepEqual(schema.title.enum,[header.title]);
 assert.deepEqual(schema.keyJudgment.enum,[header.keyJudgment]);
 headerTexts.add(header.keyJudgment);
 for(const optional of [p,null]){
  const actual=restore(structuredClone(optional),prompt).sections[0];
  assert.equal(actual.title,header.title);
  assert.equal(actual.keyJudgment,header.keyJudgment);
  assert.equal(actual.bodyTopics.includes('change'),optional!==null);
  for(const [field,wrong] of [['title','직장이 보장됩니다.'],['keyJudgment','내년에 승진합니다.'],
   ['keyJudgment','해당 10년 주기에 승진이 보장됩니다.']]){
   const headers={...header,[field]:wrong};
   assert.throws(()=>restore(structuredClone(optional),prompt,headers),
    /KST career chapter header source mismatch/);
  }
 }
}
assert(headerTexts.size>=2);
const transitionPrompt=promptFor({...base,birthDate:'1990-01-11',birthTime:'12:15',gender:'female'});
assert.equal(career.candidate(transitionPrompt.facts),null);
const transitionHeader=headerFor(transitionPrompt);
assert.deepEqual(strictChapter(transitionPrompt).keyJudgment.enum,[transitionHeader.keyJudgment]);
assert(!transitionHeader.keyJudgment.includes('10년'));
assert.equal(restore(null,transitionPrompt).sections[0].keyJudgment,transitionHeader.keyJudgment);
const fallback=promptFor({...base,birthDate:'1962-03-15',birthTime:'14:20'});
assert.equal(headerFor(fallback).keyJudgment,'직업에 대해 출생 정보에서 계산된 전통적인 해석과 그 한계를 구분합니다.');
assert.deepEqual(strictChapter(fallback).keyJudgment.enum,[headerFor(fallback).keyJudgment]);
const legacy=promptFor({calendar:'solar',birthDate:'1962-05-15',birthTime:'01:20',gender:'male',mbti:'ISFP'});
assert.equal(headerFor(legacy),null);
assert.equal(strictChapter(legacy).title.enum,undefined);
assert.equal(strictChapter(legacy).keyJudgment.enum,undefined);
console.log('PASS actual KST career chapter headers, 4 directions, optional present/null, transition, fallback, legacy scope');

// A real strict synthesis response used to allow a guarantee in the cover
// and final headlines despite completed evidence-limited body chapters.
function synthesisFixture(input,sections){
 const packet=facts.build(input);
 const prompt={stage:'synthesis',facts:packet,requestedSections:[],includeFinal:true,includeCover:true,
  completedReport:{meta:packet.person.readerDecision?{readerDecision:packet.person.readerDecision}:{},sections}};
 const value={chapters:{},cover:{headline:'출생 정보로 살펴본 사주 풀이',
  description:'출생 정보와 실제 생활의 조건을 구별합니다.',keywords:['조건','비교','풀이'],
  highlights:sections.slice(0,3).map(x=>({sectionId:x.id,title:'풀이의 범위',description:'실제 생활의 결과는 확인되지 않았습니다.'}))},
  finalJudgment:{headline:'완성된 풀이에서 살펴볼 기준',
   body:['실제 행동이 확인된 것은 아니므로 계산 결과를 선택 조건과 구별해 살펴봅니다.'],
   strengths:['서로 다른 판단 조건을 살펴보는 관점'],watchouts:['실제 결과는 별도 확인이 필요합니다.'],
   routines:[],closingQuestion:'출생 정보와 실제 선택의 조건을 비교합니다.',afterClosingText:''}};
 return {prompt,value};
}
const actualCareer=restore(readerParagraph,careerPrompt).sections[0];
const fakeSection=(id,text,topic)=>({id,title:'독립 검사용 장',keyJudgment:'검사용 가상 내용',
 body:[text],bodyTopics:[topic],bodyLabels:['가상 조건'],mood:'reflective',evidence:[]});
const completed=[fakeSection('saju_core','출생 정보와 실제 생활 조건을 분리합니다.','strength'),
 actualCareer,fakeSection('year_2027','연도의 계산 범위와 실제 사건은 구별합니다.','change')];
const synth=synthesisFixture(careerInput,completed);
const decodeSynthesis=require('./report-response-decoder').decode;
for(const [field,wrong] of [['cover','직장에 반드시 취업합니다.'],['finalJudgment','직장이 보장됩니다.']]){
 const bad=structuredClone(synth.value);bad[field].headline=wrong;
 assert.throws(()=>decodeSynthesis(bad,synth.prompt),/KST synthesis headline source mismatch/);
}

const headlineFor=require('./report-kst-synthesis-headlines').canonicalHeadlines;
function validateSynthesis(fixture,expected){
 assert.deepEqual(headlineFor(fixture.prompt),expected);
 const transport=writer.schema(fixture.prompt,require('./report-wire').schemaFor(fixture.prompt,require('./report-schema.json')));
 assert.deepEqual(transport.properties.cover.properties.headline.enum,[expected.coverHeadline]);
 assert.deepEqual(transport.properties.finalJudgment.properties.headline.enum,[expected.finalHeadline]);
 const value=structuredClone(fixture.value);
 value.cover.headline=expected.coverHeadline;
 value.finalJudgment.headline=expected.finalHeadline;
 const actual=decodeSynthesis(value,fixture.prompt);
 assert.equal(actual.cover.headline,expected.coverHeadline);
 assert.equal(actual.finalJudgment.headline,expected.finalHeadline);
 assert.deepEqual(actual.finalJudgment.body,value.finalJudgment.body);
 assert.deepEqual(actual.finalJudgment.strengths,value.finalJudgment.strengths);
 assert.deepEqual(actual.finalJudgment.watchouts,value.finalJudgment.watchouts);
 assert.deepEqual(actual.finalJudgment.routines,value.finalJudgment.routines);
 assert.equal(actual.finalJudgment.closingQuestion,value.finalJudgment.closingQuestion);
 assert.deepEqual(actual.cover.highlights,value.cover.highlights);
 for(const field of ['cover','finalJudgment']){
  for(const wrong of ['직장이 보장됩니다.','실제 제공되지 않은 장의 최종 해답','내년에 승진합니다.']){
   const bad=structuredClone(value);bad[field].headline=wrong;
   assert.throws(()=>decodeSynthesis(bad,fixture.prompt),/KST synthesis headline source mismatch/);
  }
 }
 return actual;
}
const neutral={coverHeadline:'출생 정보로 살펴본 사주 풀이',finalHeadline:'완성된 풀이에서 살펴볼 기준'};
validateSynthesis(synth,neutral);
// The MBTI cover can only name it when a real delivered section has text.
const mbti= fakeSection('mbti_contradiction','입력된 유형과 출생 계산 자료를 별도로 비교합니다.','comparison');
validateSynthesis(synthesisFixture(careerInput,[...completed,mbti]),{...neutral,coverHeadline:'사주와 MBTI를 함께 살펴본 풀이'});
validateSynthesis(synthesisFixture({...careerInput,mbti:'모름'},[...completed,mbti]),neutral);
validateSynthesis(synthesisFixture(careerInput,[...completed,{...mbti,body:[]}]),neutral);
const question='기존 일을 유지할지 새로운 기술을 배울지 고민 중입니다.';
const asked={...careerInput,readerDecision:question},askedPrompt=promptFor(asked);
const qSource=career.candidate(askedPrompt.facts),qReader=career.canonicalCareerReader(qSource);
const qParagraph={label:qReader.label,text:qReader.text,basis:{refs:qSource.sourceRefs.slice(),
 condition:qSource.computedCondition,interpretation:qReader.interpretation,limit:qReader.limit}};
const answer=' 기존 일을 유지할 때에는 이미 익힌 방법을 계속 활용할 수 있는 조건을 확인합니다. 새로운 기술을 배울 경우에는 익히는 시간과 준비할 도구를 따로 확보해야 하는지 설명합니다.';
const askedCareer=restore(qParagraph,askedPrompt,headerFor(askedPrompt),answer).sections[0];
const askedOmitted=restore(qParagraph,askedPrompt).sections[0];
const choiceFixture=synthesisFixture(asked,[completed[0],askedCareer,completed[2]]);
const choiceDomain=require('./report-paid-reader-question-domain');
assert.equal(choiceDomain.locateDelivered(choiceFixture.prompt.completedReport)?.related?.chapterId,'career');
choiceFixture.value.finalJudgment.body=[answer.trim()];
validateSynthesis(choiceFixture,{...neutral,finalHeadline:'업무에 관한 두 선택의 판단 조건'});
validateSynthesis(synthesisFixture(asked,[completed[0],askedOmitted,completed[2]]),neutral);
const superficial=synthesisFixture(asked,[...completed,fakeSection('decision','선택할 때 조건을 살펴봅니다.','choice')]);
validateSynthesis(superficial,neutral);
const legacySynthesis=synthesisFixture({calendar:'solar',birthDate:'1962-05-15',birthTime:'01:20',gender:'male',mbti:'ISFP'},completed);
assert.equal(headlineFor(legacySynthesis.prompt),null);
const legacyTransport=writer.schema(legacySynthesis.prompt,require('./report-wire').schemaFor(legacySynthesis.prompt,require('./report-schema.json')));
assert.equal(legacyTransport.properties.cover.properties.headline.enum,undefined);
assert.equal(legacyTransport.properties.finalJudgment.properties.headline.enum,undefined);
console.log('PASS KST synthesis headline schema/actual decoder, delivered MBTI, two choices, carried prior body, absent answer, legacy');
