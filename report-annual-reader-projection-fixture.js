'use strict';
// Keyless test-only normal compiler/restoreEvidence/wire.decode cases.
const assert=require('node:assert/strict');
const facts=require('./report-facts-node');
const guidance=require('./report-analysis-guidance');
const writer=require('./report-generation-request');
const wire=require('./report-wire');
const schema=require('./report-schema.json');
const bridge=require('./report-paid-annual-day-context');
const ordinary={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',birthDate:'1994-10-15',birthTime:'02:20',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
const examples=[
 ['94',ordinary],
 ['96',{...ordinary,birthDate:'1996-05-25',birthTime:'08:20',readerDecision:undefined}],
 ['one-no-repeat',{...ordinary,birthDate:'1994-10-05',birthTime:'02:20'}],
 ['one-repeat',{...ordinary,birthDate:'1994-10-05',birthTime:'14:20'}],
 ['two-repeat',require('./qa-authored-pressure-full-rehearsal').INPUT],
 ['primary',{...ordinary,birthDate:'1994-10-06'}],
 ['none',{...ordinary,birthDate:'1994-10-01'}],
];
const descriptions={비견:'스스로 맡을 자기 몫',겁재:'자원을 나누는 경쟁과 협력',식신:'결과물을 만드는 과정',상관:'기존 방법을 개선하는 제안',정재:'돈과 자원의 관리',편재:'외부 자원을 활용하는 조건',정관:'규칙과 맡은 역할',편관:'예상 밖의 요구와 압박',정인:'배우고 도움을 받는 과정',편인:'낯선 자료를 해석하고 이해하는 관점'};
function make(id,input){
 const packet=facts.build(input,2027),plan=guidance.preflight(packet);
 const prompt={stage:'body',facts:packet,requestedSections:['year_2027'],analysisGuidance:{...guidance.forRequest(['year_2027'],packet.person.mbti),editorialBlueprint:plan},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};
 const task=writer.compile(prompt).task.chapters.year_2027.topics;
 const proof=task.impact.sourceOwnedAnnualDayContext;
 const annual=task.change.sourceOwnedAnnualIntegratedScope;
 assert.equal(plan.year_2027.anchorTopic,'change');
 const fixed=bridge.canonicalReader(proof);
 const title=fixed?.title||'2027년의 전통적 풀이';
 const keyJudgment=fixed?.keyJudgment||'한 해의 전통적 분류이며 실제 사건을 확정할 수 없습니다.';
 const paragraph={label:'2027년 기본 해석',text:'2027년 겉글자는 '+descriptions[annual.annualGod]+'에 관한 전통적 뜻으로 읽습니다. 출생 때의 분류와 연도별 분류를 구별해야 하며 이 사실만으로 실제 금전과 직업의 사건을 확정하지 않습니다.',basis:{refs:['facts.annualTenGods'],interpretation:'연간 분류의 의미',condition:'기존 자료를 함께 비교하는 경우',limit:'실제 사건은 계산되지 않았습니다.'}};
 const impact=fixed&&{label:fixed.label,text:fixed.text,basis:{refs:[proof.sourceRef],interpretation:fixed.interpretation,condition:fixed.condition,limit:fixed.limit}};
 const response={chapters:{year_2027:{title,keyJudgment,mood:'cautious',paragraphs:{change:paragraph,impact:impact||null,new_triad:null,root_contrast:null}}},finalJudgment:null,cover:null};
 const slot=writer.schema(prompt,wire.schemaFor(prompt,schema)).properties.chapters.properties.year_2027.properties.paragraphs.properties.impact;
 if(fixed)assert.deepEqual((slot.anyOf?.find(x=>x.type==='object')||slot).properties.text.enum,[fixed.text]);
 const decoded=wire.decode(writer.restoreEvidence(response,prompt),prompt);
 const report={meta:{chart:packet.chart,targetYear:2027},sections:decoded.sections};
 if(fixed){
   const section=report.sections[0],i=section.bodyTopics.indexOf('impact');
   assert.equal(i,1);assert.equal(section.body[i],fixed.text);assert.equal(section.bodyLabels[i],fixed.label);
 }
 return {id,input,report,proof};
}
function build(){return examples.map(([id,input])=>make(id,input))}
if(require.main===module) console.log(JSON.stringify(build(),null,2));
module.exports={build,make};
