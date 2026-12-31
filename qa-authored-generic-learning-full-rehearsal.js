'use strict';
const A=require('node:assert/strict'),R=x=>require('./'+x),{generate}=R('report-server-contract'),{callOpenAI}=R('server');
async function rehearse(birthDate,birthTime,variant='',truthfulSingleton=false){
const INPUT=Object.freeze({calendar:'solar',birthDate,birthTime,birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:['reverse','reverse-generic'].includes(variant)?'새로운 기술을 배울지 기존 일을 유지할지 고민입니다.':'기존 일을 유지할지 새로운 기술을 배울지 고민입니다.',...(variant&&variant!=='reverse-generic'?{decisionContext:{currentWork:'출하 전 품질 검수',targetSkill:'지게차 실습'}}:{})});
const rows={};const reverse=false;
const caseKey=INPUT.birthDate+'-'+INPUT.birthTime.replace(':','');
const outputKey=caseKey+(variant?'-'+variant:'');
const configured=require('./qa-authored-generic-learning.json');Object.assign(rows,configured[caseKey]||{});
// Preserve the exact historical mock for archival display regression tests.
// The opt-in current fixture corrects the author's own diagnostic prose;
// it does not rewrite the stored report or change a runtime source/task.
if(truthfulSingleton){
 const row=rows.relationship?.closeness;
 const basis={
  'natal.day.hidden.乙':{interpretation:'태어난 날의 한 가지 전통 분류에서 낯선 설명을 스스로 이해하는 뜻을 읽습니다.',condition:'가상의 가족 대화에서 처음 듣는 모임 장소의 뜻을 확인하는 경우입니다.'},
  'natal.day.hidden.辛':{interpretation:'태어난 날의 한 가지 전통 분류에서 필요한 물건이나 도움을 밖에서 마련하는 뜻을 읽습니다.',condition:'가상의 공동 요리에서 재료나 도구를 마련하는 경우입니다.'}
 }[row?.refs?.[0]];
 A(basis&&row.refs.length===1,'unreviewed singleton fixture source');
 rows.relationship={...rows.relationship,closeness:{...row,...basis}};
}
const finalBody='기존 일을 유지한다면 설명을 받아 해결할 부분과 스스로 이해할 부분을 나누어 확인하세요. 새로운 기술을 배우는 경우에는 시범을 보고 처음 보는 연습 과제를 직접 풀어 이해한 내용이 맞는지 확인받을 기회가 있는지 알아보세요. 실제 업무와 학습 환경을 모르므로 어느 쪽이 더 나은지는 정할 수 없습니다.';
const titles={saju_core:'태어난 정보에서 살펴보는 뜻',mbti_contradiction:'입력한 선호와 출생 풀이',money:'돈을 마련하고 관리하는 조건',career:'일과 책임 범위',relationship:'함께할 일의 조건',year_2027:'2027년 풀이의 뜻',year_2027_career:'2027년 일의 풀이'};
const judgments={saju_core:'출생 풀이의 서로 다른 뜻을 구별합니다.',mbti_contradiction:'입력한 선호와 출생 풀이의 뜻은 다른 자료입니다.',money:'돈을 마련하는 조건과 계속 관리하는 조건은 별개입니다.',career:'실제 업무의 기준과 책임 범위는 따로 확인해야 합니다.',relationship:'함께할 일을 준비하는 조건을 구별합니다.',year_2027:'해당 연도의 계산으로 실제 사건을 단정하지 않습니다.',year_2027_career:'출생 풀이와 해당 연도의 다른 뜻을 구별합니다.'};
function leaf(slot){return slot.anyOf?.find(x=>x.type==='object')?.properties||slot.properties}
function response(p,s){
 const result={chapters:{},cover:null,finalJudgment:null};
 if(p.stage==='body'){
  for(const [id,ch] of Object.entries(s.properties.chapters.properties)){
   const f=ch.properties,task=p.task.chapters[id],paragraphs={};for(const [topic,slot] of Object.entries(f.paragraphs.properties)){
    const x=leaf(slot),r=rows[id]?.[topic],force=!slot.anyOf?.some(z=>z.type==='null');
    if(!x||!force&&!r){paragraphs[topic]=null;continue}
    const b=x.basis.properties;const refs=r?.refs??b.refs.items.enum;
    if(!x.label.enum&&!r||!x.text.enum&&!r||!Array.isArray(refs)||refs.length<1||(!r&&(!b.interpretation.enum||!b.condition.enum||!b.limit.enum))){throw Error('AUTHOR_MISSING:'+id+'.'+topic)}
    paragraphs[topic]={label:x.label.enum?.[0]||r.label,text:x.text.enum?.[0]||r.text,basis:{refs,interpretation:b.interpretation.enum?.[0]||r.interpretation||'두 출처의 전통적 의미를 구별합니다.',condition:b.condition.enum?.[0]||r.condition||'제시한 가상 상황에서만 비교합니다.',limit:b.limit.enum?.[0]||r.limit||'실제 사건을 예측하지 않습니다.'}}
   }
   result.chapters[id]={title:f.title.enum?.[0]||titles[id],keyJudgment:f.keyJudgment.enum?.[0]||judgments[id],mood:'reflective',paragraphs};
  }
 }else{
  const c=s.properties.cover.properties,f=s.properties.finalJudgment.properties;
  result.cover={headline:c.headline.enum?.[0]||'일과 배움에 관한 두 선택',description:c.description.enum?.[0]||'출생 때의 풀이와 2027년 풀이를 함께 살펴봤습니다.',keywords:['업무 범위','새로운 배움','책임'],highlights:[{sectionId:'career',title:'일의 범위와 새 배움',description:'지금 맡고 있는 일과 새로 배울 내용을 따로 살폈습니다.'},{sectionId:'money',title:'돈의 조건',description:'필요한 돈과 쓰는 조건을 비교했습니다.'},{sectionId:'relationship',title:'관계의 조건',description:'함께할 일의 조건을 살폈습니다.'}]};
  result.finalJudgment={headline:f.headline.enum?.[0]||'기존 일과 새 기술을 비교할 때',body:f.body.enum?.[0]||[finalBody],strengths:f.strengths.enum?.[0]||['실제로 맡은 업무의 기준과 새 요청의 범위를 구별하는 관점'],watchouts:f.watchouts.enum?.[0]||['새 기술을 배웠다고 실제 역할과 책임 범위가 바뀌었다고 보지 않습니다.'],routines:[],closingQuestion:f.closingQuestion.enum?.[0]||'실제 하는 업무와 배우려는 기술, 필요한 지원과 시간을 알아야 구체적으로 비교할 수 있습니다.',afterClosingText:''};
 }
 return result;
}
async function run(){
 A.equal(process.env.NODE_ENV,'test');for(const k of ['OPENAI_API_KEY','REPORT_MODEL','REPORT_MODEL_KEY','REPORT_MODEL_URL'])A(!Object.hasOwn(process.env,k));
 const old=global.fetch;let calls=0,requests=[],checkpoints=[];process.env.OPENAI_API_KEY='offline-fake-key-not-a-credential';process.env.REPORT_MODEL='gpt-6-luna';
 try{
 global.fetch=async(u,o)=>{A.equal(u,'https://api.openai.com/v1/responses');const q=JSON.parse(o.body),p=JSON.parse(q.input[1].content),s=q.text.format.schema;calls++;A(calls<=10);const raw=response(p,s);requests.push({p,s,raw});return{ok:true,json:async()=>({output_text:JSON.stringify(raw)})}};
 const result=await generate(INPUT,callOpenAI,()=>{},b=>checkpoints.push(structuredClone(b)),[],{paidWholeNatalContext:true,enforceBuyerRoute:true});return {input:INPUT,result,requests,checkpoints,calls,actualProviderCalls:0};
 }finally{global.fetch=old;delete process.env.OPENAI_API_KEY;delete process.env.REPORT_MODEL;}
}
return run();
}
module.exports={rehearse,rehearseWithTruthfulSingletonEvidence:(birthDate,birthTime,variant='')=>rehearse(birthDate,birthTime,variant,true)};
