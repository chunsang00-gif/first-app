'use strict';
const req=require('module').createRequire(process.cwd()+'/package.json');
const A=require('assert/strict'),W=req('./report-generation-request'),wire=req('./report-wire'),schema=req('./report-schema.json'),FS=require('fs');
const i=Object.freeze({"birthCountry":"KR","birthplace":"서울","calendar":"solar","gender":"female","mbti":"ISFP","name":"가상검증","unknownBirthTime":false,"birthDate":"1983-08-22","birthTime":"04:20","readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다."});
const rows={saju_core:{
temperament:['함께 맡는 몫과 외부 자원','태어난 시간의 겉글자가 안쪽 글자를 제약합니다. 겉글자는 함께하는 사람들 사이에서 각자 맡을 몫을 나누는 뜻이고 안쪽 글자는 필요한 돈과 물품을 밖에서 마련하는 뜻입니다. 가령 물건을 만드는 일을 여러 사람이 나누어 맡았다고 가정해 보겠습니다. 필요한 도구를 사려고 해도 각자 책임질 범위와 이미 맡은 몫을 확인해야 어떤 도구를 구입할 돈이 필요한지 알 수 있습니다. 겉글자만 읽으면 맡을 일을 나누는 질문만 남지만, 안쪽의 뜻까지 보아야 물품을 마련할 조건도 구별됩니다. 실제 동료 관계나 재산을 확인한 내용은 아닙니다.',['natal.hour.stem','natal.hour.hidden.丙'],'시간 겉 비견이 시간 안쪽 편재를 극함','가상 공동 작업의 몫과 자원 준비','실제 성격이나 자산을 판단하지 않습니다.'],
strength:['낯선 방법을 스스로 이해하는 풀이','태어난 달과 시간의 아랫글자는 서로 맞서는 관계입니다. 태어난 달의 겉글자와 안쪽 중심 글자는 모두 낯선 자료를 스스로 이해하는 뜻입니다. 같은 뜻이 서로 다른 두 위치에 표시되어 있지만 그 작용이 더 강하다고 볼 수는 없습니다. 예를 들어 새로운 과제의 자료를 읽을 때 어떤 원리인지 스스로 알아보는 질문으로 생각해 볼 수 있습니다. 실제 갈등이나 학습 능력을 판단한 내용은 아닙니다.',['facts.natalBranchRelations','natal.month.stem','natal.month.hidden.庚'],'월간과 본기가 같은 편인 분류, 월지와 시지 충은 관계표','태어난 달의 두 위치 분류','실제 능력이나 갈등 발생을 단정하지 않음']
}};
function fixed(x){return x?.enum?.length===1?structuredClone(x.enum[0]):undefined}
function response(c,s){let r={chapters:{},cover:null,finalJudgment:null};
if(c.stage==='synthesis'){let p=s.properties.cover.properties,f=s.properties.finalJudgment.properties;r.cover={headline:fixed(p.headline),description:fixed(p.description),keywords:['매달 드는 비용','새 방식','물품 준비'],highlights:[{sectionId:'money',title:'납입과 상환',description:'두 계약의 실제 조건을 비교합니다.'},{sectionId:'career',title:'새로운 방법',description:'방법과 실제 결과를 구별합니다.'},{sectionId:'relationship',title:'물품과 약속',description:'함께 사용할 도구와 뜻밖의 부탁을 살폈습니다.'}]};r.finalJudgment={headline:fixed(f.headline),body:fixed(f.body),closingQuestion:fixed(f.closingQuestion),afterClosingText:'',strengths:['금액이 같은 선택이라도 기간에 따른 비용이 다를 수 있다는 관점'],watchouts:['계약을 중간에 바꿀 때 별도로 발생하는 금액을 빠뜨리는 경우'],routines:[]};return r;}
for(const [id,h] of Object.entries(s.properties.chapters.properties)){
const p=h.properties,par={};
for(const [k,z] of Object.entries(p.paragraphs.properties)){if(z.type==='null'){par[k]=null;continue;}
let f=z.properties||z.anyOf?.find(x=>x.type==='object')?.properties,b=f.basis.properties,t=c.task.chapters[id].topics[k],v=rows[id]?.[k];let label=fixed(f.label)||v?.[0],text=fixed(f.text)||v?.[1];if(text&&t.calculatedOpening&&!text.startsWith(t.calculatedOpening.text))text=t.calculatedOpening.text+' '+text;let refs=v?.[2]||t.requiredBasisRefs;
if(!refs&&fixed(f.text))for(const val of Object.values(t)){if(val?.text===text&&val?.label===label&&Array.isArray(val.sourceRefs))refs=val.sourceRefs}
if(!refs&&fixed(f.text)&&b.refs.items.enum.length<=2)refs=b.refs.items.enum;
if(!refs&&b.refs.minItems===b.refs.maxItems&&b.refs.minItems===b.refs.items.enum.length)refs=b.refs.items.enum;
if((!text||!label||!refs)&&z.anyOf?.some(q=>q.type==='null')){par[k]=null;continue;}if(!text||!label||!refs){console.log('MISSING',id,k,JSON.stringify({label,text,refs,source:t.citableFacts?.map(v=>[v.id,v.tenGod,v.traditionalMeaning]),allowed:b.refs.items.enum,taskKeys:Object.keys(t)}));throw Error('AUTHOR_BODY_REQUIRED')}
par[k]={label,text,basis:{refs,interpretation:fixed(b.interpretation)||v?.[3]||'두 전통 위치의 뜻을 구별합니다.',condition:fixed(b.condition)||v?.[4]||'제시한 가상 상황에서만 비교합니다.',limit:fixed(b.limit)||v?.[5]||'실제 행동이나 결과를 확인하지 않습니다.'}}
}
const header={money:['적금과 대출의 비용','두 계약의 이자와 납입·상환 뒤 남는 금액을 비교합니다.'],relationship:['함께 쓸 도구와 부탁','물품을 빌릴 곳과 새 부탁을 맡을 범위를 따로 살펴봅니다.'],year_2027:['2027년에 마련할 자원','올해 필요한 돈과 물품의 출처를 살피는 전통 풀이입니다.']};r.chapters[id]={title:fixed(p.title)||header[id]?.[0],keyJudgment:fixed(p.keyJudgment)||header[id]?.[1],mood:'reflective',paragraphs:par};}
return r;}

module.exports={i,response};
