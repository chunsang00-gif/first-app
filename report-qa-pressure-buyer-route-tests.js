'use strict';
// Keyless, synthetic provider answer, actual strict decoder and real compact
// request projection. Not a real generated report or customer sale approval.
const assert=require('node:assert/strict');
const contract=require('./report-server-contract');
const writer=require('./report-generation-request');
const wire=require('./report-wire');
const preflight=require('./report-provider-preflight');
const projector=require('./report-paid-core-v2-provider-projection');
const compact=require('./report-paid-core-compact-transport');
const decoder=require('./report-response-decoder');
const schema=require('./report-schema.json');
const precharge=require('./report-paid-core-precharge-value');
const QUESTION='업무 압박 때문에 마감 일정을 조정할지 업무 요청을 거절할지 고민입니다.';
const REVERSE='업무 압박 때문에 업무 요청을 거절할지 마감 일정을 조정할지 고민입니다.';
const INPUT={calendar:'solar',birthDate:'1982-01-15',birthTime:'14:20',gender:'male',mbti:'ISFP',readerDecision:QUESTION};
const TEXT='태어난 시간의 안쪽 글자가 겉글자를 제약합니다. 겉글자는 함께 맡을 몫을 나누는 문제, 안쪽 글자는 정해진 책임과 승인 기준을 묻는 전통적인 풀이입니다. 마감 일정을 조정할 때는 담당자가 승인할 수 있는 납기와 뒤에 이어지는 작업 일정을 확인합니다. 업무 요청을 거절할 때에는 자신의 책임 범위를 넘어선 작업인지와 대체 담당자가 있는지 확인합니다. 이것은 실제 직장 상황을 관찰한 결과는 아닙니다.';
async function capture(input){
 let normal;const stop=Error('OFFLINE_STOP');
 await assert.rejects(contract.generate(input,p=>{normal=p;throw stop},()=>{},()=>{},[],{paidWholeNatalContext:true}),e=>e===stop);
 assert.deepEqual(normal.requestedSections,['saju_core']);
 return normal;
}
function project(p){
 const compiled=writer.compile(p),strict=writer.schema(p,wire.schemaFor(p,schema));
 assert.deepEqual(preflight.inspect(p,compiled,strict),[]);
 return {compiled,view:compact.project(p,projector.project(p,compiled),strict)};
}
function raw(p,compiled,text=TEXT){
 const topics=compiled.task.chapters.saju_core.topics;
 const strength=require('./report-paid-core-reader-value-plan').composeReaderParagraph(topics.strength,compiled.source);
 const pair=topics.temperament.sourceOwnedHourPairMeaning;
 const thesis=require('./report-core-thesis').forPrompt(p);
 return {chapters:{saju_core:{title:thesis.title,keyJudgment:thesis.keyJudgment,mood:'reflective',
  paragraphs:{strength,temperament:{label:'일정과 책임 범위',text,
   basis:{refs:pair.sourceRefs.slice(),interpretation:pair.symbolicQuestion,condition:'마감 일정과 담당 책임을 서로 다른 조건으로 살핍니다.',limit:'실제 업무 성과는 확인할 수 없습니다.'}}}}},
  cover:null,finalJudgment:null};
}
(async()=>{
 const oldEnv=process.env.NODE_ENV;process.env.NODE_ENV='test';
 try{
 for(const location of [{birthCountry:'KR',birthplace:'천안'},{}]){
  const input={...INPUT,...location};
  assert.equal(precharge.inspect(input).reason,precharge.PRESSURE_ROUTE_UNAVAILABLE);
  const normal=await capture(input),p={...normal,qaPressureBuyerRoutePreview:true};
  const before=project(normal),after=project(p);
  const a=before.view.payload.task.chapters.saju_core,b=after.view.payload.task.chapters.saju_core;
  assert.equal(a.readerQuestion,undefined);assert.equal(b.readerQuestion,QUESTION);
  assert.deepEqual(a.monthMeaning,b.monthMeaning);assert.deepEqual(a.birthMonthReading,b.birthMonthReading);
  assert.deepEqual(a.hourRelation,b.hourRelation);assert.deepEqual(before.view.schema,after.view.schema);
  const valid=raw(p,after.compiled);
  const decoded=decoder.decode(valid,p).sections[0],base=decoder.decode(valid,normal).sections[0];
  assert.equal(decoded.body[decoded.bodyTopics.indexOf('temperament')],TEXT);
  const result={meta:{readerDecision:QUESTION},sections:[decoded]};
  assert.equal(require('./report-paid-final-choice-application').inspectPressureContrast(result,p.facts).delivered,true);
  assert.notEqual(base.body[base.bodyTopics.indexOf('temperament')],TEXT);
  assert.equal(decoded.body[decoded.bodyTopics.indexOf('strength')],base.body[base.bodyTopics.indexOf('strength')]);
  for(const text of [
   TEXT+' 업무 요청을 거절하면 업무 압박이 사라집니다.',
   TEXT.split('. ').filter(x=>!x.startsWith('업무 요청')).join('. '),
   '태어난 시간의 안쪽 글자가 겉글자를 제약합니다. 겉글자는 함께 맡을 몫을 나누는 문제, 안쪽 글자는 정해진 책임과 승인 기준을 묻는 전통적인 풀이입니다.',
   TEXT.replace('안쪽 글자가 겉글자를 제약','겉글자가 안쪽 글자를 제약'),
   TEXT.replace('자신의 책임 범위를 넘어선 작업인지와 대체 담당자가 있는지','담당자가 승인할 수 있는 납기와 뒤에 이어지는 작업 일정을'),
   TEXT.replace('담당자가 승인할 수 있는 납기와 뒤에 이어지는 작업 일정을','자신의 책임 범위를 넘어선 작업인지와 대체 담당자가 있는지').replace('업무 요청을 거절할 때에는 자신의 책임 범위를 넘어선 작업인지와 대체 담당자가 있는지','업무 요청을 거절할 때에는 담당자가 승인할 수 있는 납기와 뒤에 이어지는 작업 일정을'),
   TEXT.replace('담당자가 승인할 수 있는 납기와 뒤에 이어지는 작업 일정을','담당자의 승인과 납기, 기존 책임 범위와 대체 담당자를').replace('자신의 책임 범위를 넘어선 작업인지와 대체 담당자가 있는지','책임 범위와 대신 맡는 사람이 있는지, 승인받은 일정과 납기를')
  ])assert.throws(()=>decoder.decode(raw(p,after.compiled,text),p),undefined,text);
  const bad=raw(p,after.compiled);bad.chapters.saju_core.paragraphs.temperament.basis.refs=['natal.hour.stem','natal.hour.stem'];
  assert.throws(()=>decoder.decode(bad,p));
  const forged=structuredClone(p);forged.facts.chart.hour='辛未';
  assert.throws(()=>writer.compile(forged),/QA_PRESSURE_BUYER_ROUTE_SCOPE_UNVERIFIED/);
  const reverse={...input,readerDecision:REVERSE};
  assert.equal(precharge.inspect(reverse).reason,precharge.PRESSURE_ROUTE_UNAVAILABLE);
  const reversedPrompt=await capture(reverse);assert.throws(()=>writer.compile({...reversedPrompt,qaPressureBuyerRoutePreview:true}),/QA_PRESSURE_BUYER_ROUTE_SCOPE_UNVERIFIED/);
  let calls=0;const original=global.fetch;global.fetch=()=>{calls++;throw Error('NO_NETWORK')};
  try{await assert.rejects(require('./server').callOpenAI(p),/QA_PRESSURE_BUYER_ROUTE_NEVER_BILLABLE/);assert.equal(calls,0);}
  finally{global.fetch=original;}
  process.env.NODE_ENV='production';
  assert.throws(()=>writer.compile(p),/QA_PRESSURE_BUYER_ROUTE_SCOPE_UNVERIFIED/);
  process.env.NODE_ENV='test';
  const oldRender=process.env.RENDER;process.env.RENDER='true';
  assert.throws(()=>writer.compile(p),/QA_PRESSURE_BUYER_ROUTE_SCOPE_UNVERIFIED/);
  if(oldRender===undefined)delete process.env.RENDER;else process.env.RENDER=oldRender;
 }
 console.log('QA pressure buyer route: KR + legacy, exact mock body preserved; invalid scope/prose/refs rejected; provider blocked; checkout still HOLD');
 }finally{if(oldEnv===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=oldEnv;}
})().catch(e=>{console.error(e);process.exitCode=1});
