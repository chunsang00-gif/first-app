'use strict';
// Offline synthetic editorial drafts only, never wired to delivery or purchase.
const {createHash}=require('node:crypto');
const eq=require('node:util').isDeepStrictEqual;
const facts=require('./report-facts-node');
const annual=require('./report-paid-annual-reading');
const relation=require('./report-paid-annual-decade-day-context');
const guidance=require('./report-analysis-guidance');
const writer=require('./report-generation-request');
const wire=require('./report-wire');
const START='2027-02-04 10:46:18',END='2028-02-04 16:31:13',POLICY='kst-civil-sect1-full-ipchun-v1';
const CAREER=['annual.stem','natal.month.hidden.丙'],REL=['facts.targetYearBranchContext.annualContext.day','fortune.activeDecade'];
const ck=['binding','goal','dutyScopeRecord','responseBoundaryRecord'];
const rk=['binding','safety','consent','willingness','agreementStatus','changedRequestStatus'];
function strict(raw,keys){
 if(!raw||typeof raw!=='object'||![Object.prototype,null].includes(Object.getPrototypeOf(raw))||Reflect.ownKeys(raw).length!==keys.length)return null;
 const out={};for(const k of keys){const v=Object.getOwnPropertyDescriptor(raw,k);if(!v||!Object.hasOwn(v,'value')||!v.enumerable||typeof v.value!=='string')return null;out[k]=v.value;}return out;
}
function checked(p){
 try{
 const i=p?.calculationInput;
 if(!i||p.status!=='ready'||p.targetYear?.year!==2027||i.birthCountry!=='KR'||i.unknownBirthTime!==false||i.birthplace!=='서울'||i.calendar!=='solar'||i.gender!=='male'||i.mbti!=='ISFP'||i.birthTime!=='20:20')return null;
 const career=i.birthDate==='1982-02-07';if(!career&&i.birthDate!=='1994-09-05')return null;
 const q=facts.build(i,2027);if(!eq(q,p))return null;
 const {source,activeDecade:d,decades,status,activeDecadeStatus}=q.fortune;
 if(status!=='complete'||activeDecadeStatus!=='full-season-contained'||source?.selectionPolicy!==POLICY||source.targetSeasonStartLocal!==START||source.targetSeasonEndLocalExclusive!==END||!d||!Array.isArray(decades))return null;
 const eligible=decades.filter(x=>typeof x.startLocal==='string'&&typeof x.endLocalExclusive==='string'&&x.startLocal<x.endLocalExclusive&&x.startLocal<=START&&x.endLocalExclusive>=END);
 if(eligible.length!==1||!eq(d,eligible[0]))return null;
 const ch=career?'year_2027_career':'year_2027_relationship';
 const prompt={stage:'body',facts:q,requestedSections:[ch],analysisGuidance:{...guidance.forRequest([ch],q.person.mbti),editorialBlueprint:guidance.preflight(q)}};
 const t=writer.compile(prompt).task.chapters[ch].topics.change;
 let proof,fixed,refs;
 if(career){
  const change=annual.verifiedCareerReading(q);refs=CAREER;
  if(d.pillar!=='丙午'||d.stemTenGod!=='정관'||d.startLocal!=='2020-11-27 20:20:00'||d.endLocalExclusive!=='2030-11-27 20:20:00'||q.facts.annualTenGods.stemTenGod!=='편관'||!eq(change?.sourceRefs,refs)||change.natalSource.tenGod!=='정관'||change.annualSource.tenGod!=='편관'||!eq(t.sourceOwnedAnnualReading,change))return null;
  fixed=annual.canonicalCareerReader(change);
  proof={change,period:{sourceRefs:['fortune.activeDecade','annual.stem','facts.annualTenGods'],selectionPolicy:POLICY,seasonStart:START,seasonEndExclusive:END,startLocal:d.startLocal,endLocalExclusive:d.endLocalExclusive,decadePillar:d.pillar,decadeGod:d.stemTenGod,annualPillar:q.targetYear.pillar,annualGod:q.facts.annualTenGods.stemTenGod}};
 }else{
  const comparison=relation.candidate(q);refs=REL;
  const change=t.sourceOwnedAnnualRelationship;
  if(!comparison||!eq(comparison.sourceRefs,refs)||!eq(t.sourceOwnedAnnualDecadeComparison,comparison)||d.pillar!=='丙子'||d.startLocal!=='2025-06-25 20:20:00'||d.endLocalExclusive!=='2035-06-25 20:20:00'||change?.sourceRef!==refs[0])return null;
  fixed=annual.canonicalRelationshipReader(change,comparison);proof={change,comparison};
 }
 if(!fixed||!refs.every(id=>t.citableFacts.some(f=>f.id===id)))return null;
 const pars=writer.schema(prompt,wire.schemaFor(prompt,require('./report-schema.json'))).properties.chapters.properties[ch].properties.paragraphs.properties;
 const x=pars.change.properties;
 if(pars.action.type!=='null'||!eq(x.label.enum,[fixed.label])||!eq(x.text.enum,[fixed.text])||!['interpretation','condition','limit'].every(k=>eq(x.basis.properties[k].enum,[fixed[k]]))||!eq(x.basis.properties.refs.items.enum,refs))return null;
 const binding=createHash('sha256').update(JSON.stringify({packet:q,proof})).digest('hex');
 return {career,ch,proof,fixed,refs,binding};
 }catch{return null;}
}
function binding(packet){return checked(packet)?.binding??null;}
const rec=['complete','incomplete','unknown'];
const yn=['yes','no','unknown'];
function compose(packet,raw){
 let c,d;try{c=checked(packet);if(!c)return null;d=strict(raw,c.career?ck:rk);}catch{return null;}
 if(!d||d.binding!==c.binding)return null;
 const topics=[{id:'change',title:c.fixed.label,paragraphs:[c.fixed.text],basis:{traditional:[...c.refs],selfReport:[],actualOutcomePredicted:false}}];
 let title,conclusion,omittedAction=null;
 if(c.career){
  if(!['document-duty','document-exception'].includes(d.goal)||!rec.includes(d.dutyScopeRecord)||!rec.includes(d.responseBoundaryRecord))return null;
  title='일의 범위와 2027년에 챙길 준비';
  conclusion='오래 이어지는 역할의 주제와 2027년의 예외 요청을 구별하고, 직접 선택하신 준비를 확인합니다.';
  const duty={complete:'담당 업무와 권한의 범위는 문서로 정리된 상태입니다.',incomplete:'맡을 업무와 권한을 문서로 정리하는 일이 남아 있습니다.',unknown:'업무와 권한의 범위를 문서로 정리했는지는 알 수 없습니다.'}[d.dutyScopeRecord];
  const boundary={complete:'예외 요청에 필요한 승인 절차는 문서로 정리된 상태입니다.',incomplete:'예외 요청의 승인 담당자와 대응 한도를 문서로 정리하는 일이 남아 있습니다.',unknown:'예외 요청의 승인 담당자와 대응 한도를 정했는지는 알 수 없습니다.'}[d.responseBoundaryRecord];
  const isDuty=d.goal==='document-duty',status=isDuty?d.dutyScopeRecord:d.responseBoundaryRecord;
  const goal=isDuty?'2027년 목표로 맡은 업무와 권한의 문서화를 선택하셨습니다.':'2027년 목표로 예외 요청의 처리 범위를 문서화하는 일을 선택하셨습니다.';
  const progress={complete:'목표에 필요한 기록을 마친 것으로 보입니다. 실제 합의나 업무 성과와는 별개입니다.',incomplete:'그 목표를 위해 문서로 정리할 부분이 남아 있습니다.',unknown:'그 목표의 준비 상태를 판단할 정보는 부족합니다.'}[status];
  topics.push({id:'action',title:'2027년 목표와 준비 상태',paragraphs:['2020년 11월 27일 20시 20분부터 2030년 11월 27일 20시 20분 직전까지는 정해진 역할과 규칙을 살피는 풀이입니다. 2027년의 배치는 예상 밖의 업무 요청에 대응하는 문제와 구별됩니다. 실제 직무 변화가 일어난다는 뜻은 아닙니다.',goal+' 말씀하신 준비 상태를 기준으로 보면 다음과 같습니다. '+duty+' '+boundary+' '+progress],
    question:isDuty?'문서에 실제 담당자와 권한 범위, 언제부터 적용하는지까지 적혀 있나요?':'예외 요청이 들어올 때 승인 담당자와 본인이 결정할 수 있는 범위가 문서에 명시돼 있나요?',
    basis:{traditional:c.proof.period.sourceRefs,selfReport:ck.slice(1).map(k=>'reader_context.'+k),actualOutcomePredicted:false,actualCompletionVerified:false}});
 }else{
  if(!['safe','unsafe','unknown'].includes(d.safety)||!yn.includes(d.consent)||!yn.includes(d.willingness)||!['agreed','pending','unknown'].includes(d.agreementStatus)||!['accepted','pending','not-needed','unknown'].includes(d.changedRequestStatus))return null;
  title='함께 정한 약속과 달라진 조건';
  conclusion='한 해와 긴 기간의 풀이는 실제 관계의 변화나 상대 마음을 예측하지 않습니다.';
  if(d.safety!=='safe'||d.consent!=='yes'||d.willingness!=='yes'){
   omittedAction={reason:'safety-consent-willingness-not-confirmed',message:'안전과 서로의 동의, 본인의 의사가 모두 확인되지 않아 관계에 대한 행동 계획을 제시하지 않습니다.'};
  }else{
   const agreed={agreed:'만날 시간은 서로 합의한 상태입니다.',pending:'만날 시간은 아직 정해지지 않았습니다.',unknown:'만날 시간에 관한 합의 상태는 확인되지 않았습니다.'}[d.agreementStatus];
   const changed={accepted:'바뀐 요청도 서로 합의했습니다.',pending:'새 요청은 아직 합의하지 않은 상태입니다.', 'not-needed':'기존 약속을 바꿀 요청은 없었습니다.',unknown:'변경된 요청이 있었는지, 있었다면 합의했는지는 확인되지 않았습니다.'}[d.changedRequestStatus];
   topics.push({id:'action',title:'이미 합의한 내용과 새 요청',paragraphs:['말씀하신 상황을 기준으로 살펴보면, '+agreed+' '+changed,'안전과 대화에 대한 동의, 본인의 의사가 모두 있다고 밝히셨습니다. 그 답변을 토대로 합의 상태만 정리한 것이며, 상대의 의사를 직접 확인한 것은 아닙니다.'],
    question:'원래 정한 시간과 새로 제안된 조건 중 서로 동의한 부분은 어디까지인가요?',
    basis:{traditional:[],selfReport:rk.slice(1).map(k=>'reader_context.'+k),actualOutcomePredicted:false,actualCompletionVerified:false}});
  }
 }
 const chapter={id:c.ch,title,conclusion,topics,basis:['전통 풀이의 2027년 범위는 2027년 2월 4일 입춘부터 2028년 2월 4일 입춘 직전까지입니다.','풀이와 별개로 본인이 답한 준비 상태만 정리했습니다. 실제 기록이나 당사자의 합의를 확인하지 않았습니다.']};
 if(omittedAction)chapter.omittedAction=omittedAction;
 return {kind:c.career?'v5-annual-career-action-editorial-draft':'v5-annual-relationship-action-editorial-draft',binding:c.binding,proof:c.proof,chapter,saleApproved:false,verifiedDelivery:false,additionalPaidTopicCount:0,independentPaidValueApproved:false};
}
module.exports={binding,compose};
