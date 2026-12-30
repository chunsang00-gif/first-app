'use strict';
// Editorial-only 2027 annual money chapter. No purchase, delivery, provider,
// or normal report path changes. A user progress declaration is not verified.
const {createHash}=require('node:crypto');
const eq=require('node:util').isDeepStrictEqual;
const facts=require('./report-facts-node');
const bridge=require('./qa-v4-classical-wealth-bridge');
const annual=require('./report-paid-annual-reading');
const guidance=require('./report-analysis-guidance');
const writer=require('./report-generation-request');
const wire=require('./report-wire');
const CH='year_2027_money';
const START='2027-02-04 10:46:18',END='2028-02-04 16:31:13';
const POLICY='kst-civil-sect1-full-ipchun-v1';
const REFS=['annual.stem','natal.year.stem'];
const KEYS=['binding','goal','recurringObligationRecord','externalTermsRecord'];
const GOALS=new Set(['recurring-record','external-resource-terms']);
const RECORD=new Set(['complete','incomplete','unknown']);
const EXTERNAL=new Set([...RECORD,'not-needed']);
function strictInput(raw){
 if(!raw||typeof raw!=='object'||![Object.prototype,null].includes(Object.getPrototypeOf(raw))||Reflect.ownKeys(raw).length!==KEYS.length)return null;
 const out={};for(const key of KEYS){
  const d=Object.getOwnPropertyDescriptor(raw,key);
  if(!d||!Object.hasOwn(d,'value')||!d.enumerable)return null;
  out[key]=d.value;
 }
 return out;
}
function checked(p){
 try {
  const i=p?.calculationInput;
  if(!i||p.status!=='ready'||p.targetYear?.year!==2027||i.birthCountry!=='KR'||i.unknownBirthTime!==false||
    i.birthplace!=='서울'||i.birthDate!=='1996-05-25'||i.calendar!=='solar'||i.gender!=='male'||i.mbti!=='ISFP'||
    !['08:20','18:20'].includes(i.birthTime))return null;
  const q=facts.build(i,2027);
  if(!eq(q,p)||!bridge.candidate(q))return null;
  const {source,activeDecade:d,decades,status,activeDecadeStatus}=q.fortune;
  if(status!=='complete'||activeDecadeStatus!=='full-season-contained'||source?.selectionPolicy!==POLICY||
    source.targetSeasonStartLocal!==START||source.targetSeasonEndLocalExclusive!==END||!d||!Array.isArray(decades)||
    d.pillar!=='丙申'||d.stemTenGod!=='편재')return null;
  const eligible=decades.filter(x=>typeof x.startLocal==='string'&&typeof x.endLocalExclusive==='string'&&
   x.startLocal<x.endLocalExclusive&&x.startLocal<=START&&x.endLocalExclusive>=END);
  if(eligible.length!==1||!eq(eligible[0],d))return null;
  const change=annual.verifiedMoneyReading(q),fixed=annual.canonicalMoneyReader(change);
  if(!fixed||!eq(change.sourceRefs,REFS)||change.annualSource.tenGod!=='정재'||change.natalSource.tenGod!=='편재')return null;
  const ids=[CH],bp=guidance.preflight(q);
  const prompt={stage:'body',facts:q,requestedSections:ids,analysisGuidance:{...guidance.forRequest(ids,q.person.mbti),editorialBlueprint:bp}};
  const c=writer.compile(prompt),task=c.task.chapters[CH].topics.change;
  if(!eq(task.sourceOwnedAnnualReading,change)||!REFS.every(id=>task.citableFacts.some(f=>f.id===id)))return null;
  const schema=writer.schema(prompt,wire.schemaFor(prompt,require('./report-schema.json')));
  const pars=schema.properties.chapters.properties[CH].properties.paragraphs.properties;
  const x=pars.change.properties;
  if(pars.action.type!=='null'||!eq(x.label.enum,[fixed.label])||!eq(x.text.enum,[fixed.text])||
    !['interpretation','condition','limit'].every(k=>eq(x.basis.properties[k].enum,[fixed[k]]))||
    !REFS.every(id=>x.basis.properties.refs.items.enum.includes(id)))return null;
  const proof={change,period:{sourceRefs:['fortune.activeDecade','annual.stem','facts.annualTenGods'],
   selectionPolicy:POLICY,seasonStart:START,seasonEndExclusive:END,
   startLocal:d.startLocal,endLocalExclusive:d.endLocalExclusive,decadePillar:d.pillar,decadeGod:d.stemTenGod,
   annualPillar:q.targetYear.pillar,annualGod:q.facts.annualTenGods.stemTenGod}};
  const binding=createHash('sha256').update(JSON.stringify({packet:q,proof})).digest('hex');
  return {binding,proof,fixed};
 }catch{return null;}
}
function binding(packet){return checked(packet)?.binding??null;}
const date=s=>{const [y,m,d]=s.slice(0,10).split('-').map(Number);return y+'년 '+m+'월 '+d+'일';};
const dt=s=>{const [h,m]=s.slice(11,16).split(':').map(Number);return date(s)+' '+h+'시 '+m+'분';};
function compose(packet,raw){
 let c,d;try{c=checked(packet);d=strictInput(raw);}catch{return null;}
 if(!c||!d||d.binding!==c.binding||!GOALS.has(d.goal)||!RECORD.has(d.recurringObligationRecord)||!EXTERNAL.has(d.externalTermsRecord))return null;
 const plan=d.goal==='recurring-record';
 const rec={complete:'정기 납입 항목과 기한은 정리하신 상태입니다.',incomplete:'정기 납입 목록은 아직 정리 중입니다.',unknown:'정기 납입 목록을 정리하셨는지는 알 수 없습니다.'}[d.recurringObligationRecord];
 const ext={complete:'외부에서 가져올 돈이나 물품의 사용 조건은 문서로 확인하셨습니다.',incomplete:'외부에서 가져올 돈이나 물품은 사용 조건을 문서로 확인하는 일이 남았습니다.',unknown:'외부에서 가져올 돈이나 물품의 사용 조건을 문서로 확인하셨는지는 알 수 없습니다.', 'not-needed':'외부에서 돈이나 물품을 마련할 필요는 없다고 하셨습니다.'}[d.externalTermsRecord];
 const goal=plan?'2027년에 정하신 목표는 정기 납입 목록을 정리하는 것입니다.':'2027년에 정하신 목표는 외부에서 가져올 돈이나 물품의 사용 조건을 문서로 확인하는 것입니다.';
 const chosen=plan?d.recurringObligationRecord:d.externalTermsRecord;
 const progress=chosen==='complete'?' 말씀하신 내용만으로 보면 이 목표는 준비를 마친 셈입니다.':chosen==='incomplete'?' 이 목표를 위한 준비가 남아 있습니다.':chosen==='not-needed'?' 이 목표가 여전히 필요한지는 다시 확인할 부분입니다.':' 준비를 마쳤는지 판단하기에는 정보가 부족합니다.';
 const period=c.proof.period;
 const periodNarrative=dt(period.startLocal)+'부터 '+dt(period.endLocalExclusive)+' 직전까지 이어지는 긴 흐름은 필요한 것을 외부에서 마련해 활용하는 뜻으로 읽습니다. 반면 2027년의 주제는 반복해서 나가는 돈을 어떻게 관리할지에 가깝습니다.';
 const selfReportNarrative=goal+' 알려 주신 준비 상태를 보면 다음과 같습니다. '+rec+' '+ext+progress;
 const question=plan?'정기 납입 목록에 빠진 항목 없이 실제 약정 내역과 기한까지 확인하셨나요?':'외부에서 가져올 돈이나 물품이 필요한지, 필요하다면 비용과 사용 기한, 반환해야 하는 물품이 있는지 확인하셨나요?';
 const chapter={id:CH,title:'돈을 활용하는 방식과 2027년 챙길 일',conclusion:'장기적인 금전 흐름과 2027년의 주제를 살펴보고, 직접 정하신 계획의 준비 상태를 따로 확인합니다.',topics:[
  {id:'change',title:c.fixed.label,paragraphs:[c.fixed.text],basis:{traditional:[...REFS],selfReport:[],actualOutcomePredicted:false}},
  {id:'action',title:'2027년 목표와 준비 상태',paragraphs:[periodNarrative,selfReportNarrative],question,
   basis:{traditional:period.sourceRefs,selfReport:['reader_context.goal','reader_context.recurringObligationRecord','reader_context.externalTermsRecord'],actualOutcomePredicted:false,actualCompletionVerified:false}}
 ],basis:['전통 풀이의 2027년 비교 범위는 2027년 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지입니다.','출생 때의 외부 자원 활용이라는 주제는 긴 흐름에서도 나타납니다. 시기별 관점을 구별한 것이지 실제 소득이나 손실의 예측은 아닙니다.','2027년 목표와 준비 여부는 본인이 밝힌 내용입니다. 실제 계약이나 기록을 확인하지 않았고, 금융상품이나 거래를 추천하지 않습니다.']};
 return {kind:'v4-annual-money-action-editorial-draft',binding:c.binding,proof:c.proof,chapter,saleApproved:false,verifiedDelivery:false,additionalPaidTopicCount:0,independentPaidValueApproved:false};
}
module.exports={binding,compose};
