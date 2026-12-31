'use strict';
const req=require('module').createRequire(process.cwd()+'/package.json');
const A=require('assert/strict'),W=req('./report-generation-request'),wire=req('./report-wire'),schema=req('./report-schema.json'),FS=require('fs');
const i=Object.freeze({"birthCountry":"KR","birthplace":"서울","calendar":"solar","gender":"female","mbti":"ISFP","name":"가상검증","birthDate":"1969-03-09","birthTime":"04:20","unknownBirthTime":false,"readerDecision":"적금을 유지할지 대출을 상환할지 고민입니다."});
const rows={saju_core:{
temperament:['비용이 달라지는 제안','태어난 시간의 겉글자가 안쪽 글자를 뒷받침합니다. 겉글자는 기존 방식과 다른 아이디어를 제안하는 문제를 뜻하고, 안쪽 글자는 반복해서 드는 비용을 관리하는 뜻입니다. 가령 새로운 납입 방식을 검토하면 같은 금액을 쓰더라도 매달 필요한 지출이 바뀌는지 별도로 확인할 수 있습니다. 이 해석에서 새 방법의 가능성과 지속 비용을 구별하는 질문은 실제 성격이나 돈의 결과를 확인한 뜻이 아닙니다.',['natal.hour.stem','natal.hour.hidden.丙'],'시간 겉글자 상관이 안쪽 정재를 생하는 방향','실제 지출 내역은 확인하지 않음','실제 성격이나 수익을 예측하지 않음'],
strength:['자원 활용과 결과물','태어난 달의 겉글자는 여러 곳에서 필요한 자원을 마련하고 활용하는 뜻입니다. 중심 안쪽 글자는 생각을 결과물로 만들어 표현하는 뜻입니다. 안쪽 글자가 겉글자를 뒷받침하는 관계입니다. 예를 들어 전시회에서 작품을 내놓으려면 필요한 재료가 무엇인지 구체적으로 정하고, 마련 가능한 물품을 구별해 볼 수 있습니다. 반대로 작품의 내용이 정해지지 않았다면 준비한 물품이 실제로 필요한지는 가늠하기 어렵습니다. 태어난 해와 달이 마주 보는 관계는 어느 쪽이 우세한지 판단한 결과가 아닙니다.',['natal.month.stem','natal.month.hidden.乙','facts.natalBranchRelations'],'월지 식신이 월간 편재를 생함','태어난 달의 전통 분류','실제 행동이나 성과를 뜻하지 않음']
},career:{teamwork:['약속한 담당과 긴급한 부탁','같은 업무에도 이미 맡기로 한 책임과 갑자기 생긴 부탁은 구별됩니다. 태어난 시간의 안쪽 글자는 정해진 역할을, 태어난 해의 겉글자는 압박과 요구에 대응하는 뜻을 갖습니다. 두 글자는 같은 오행에 속하지만 세부적인 풀이가 다릅니다. 가령 행사 안내를 담당하던 중 분실물 접수까지 부탁받았다고 해 보겠습니다. 안내를 맡기로 했다는 사실과 분실물을 처리할 권한이 있는지는 다른 문제입니다. 맡은 역할만 본다면 새로 생긴 부탁의 책임이 빠지고, 부탁만 본다면 기존에 약속한 일이 무엇이었는지 놓칩니다. 실제 동료 관계나 성과를 판단한 내용은 아닙니다.',['natal.hour.hidden.戊','natal.year.stem'],'시간 안쪽 정관과 해 겉글자 편관의 같은 오행 다른 분류','가상 역할과 부탁의 구분','실제 동료와 성과는 확인하지 않음']},relationship:{closeness:['함께 쓸 도구와 새 부탁','태어난 날의 안쪽 두 글자는 필요한 도움이나 물품을 외부에서 마련하는 일과 뜻밖의 부탁을 받아들일 책임의 범위를 함께 풀이합니다. 첫 번째 글자가 두 번째 글자를 뒷받침하는 방향입니다. 가령 모임에서 함께 쓸 빔 프로젝터를 빌릴 곳을 알아보았다고 가정해 봅시다. 모임에서 그 물건을 쓸 수는 있어도, 별도로 돌려 달라는 부탁까지 누가 맡을지 아직 정해진 것은 아닙니다. 도구를 준비하는 일과 추가 부탁을 맡는 일을 구별하면 한쪽만 확인했을 때 남는 질문을 볼 수 있습니다. 실제 상대방이나 관계의 성패는 이 풀이로 확인할 수 없습니다.',['natal.day.hidden.丁','natal.day.hidden.己'],'출생일 안쪽 편재가 편관을 생하는 방향','함께 쓰는 물품과 추가 부탁을 분리','실제 관계나 성패를 예측하지 않습니다.']}};
function fixed(x){return x?.enum?.length===1?structuredClone(x.enum[0]):undefined}
function response(c,s){let r={chapters:{},cover:null,finalJudgment:null};
if(c.stage==='synthesis'){let p=s.properties.cover.properties,f=s.properties.finalJudgment.properties;r.cover={headline:fixed(p.headline),description:fixed(p.description),keywords:['매달 드는 비용','새 방식','물품 준비'],highlights:[{sectionId:'money',title:'납입과 상환',description:'두 계약의 실제 조건을 비교합니다.'},{sectionId:'career',title:'새로운 방법',description:'방법과 실제 결과를 구별합니다.'},{sectionId:'relationship',title:'물품과 약속',description:'함께 사용할 도구와 뜻밖의 부탁을 살폈습니다.'}]};r.finalJudgment={headline:fixed(f.headline),body:fixed(f.body),closingQuestion:fixed(f.closingQuestion),afterClosingText:'',strengths:['금액이 같은 선택이라도 기간에 따른 비용이 다를 수 있다는 관점'],watchouts:['계약을 중간에 바꿀 때 별도로 발생하는 금액을 빠뜨리는 경우'],routines:[]};return r;}
for(const [id,h] of Object.entries(s.properties.chapters.properties)){
const p=h.properties,par={};
for(const [k,z] of Object.entries(p.paragraphs.properties)){if(z.type==='null'){par[k]=null;continue;}
let f=z.properties||z.anyOf?.find(x=>x.type==='object')?.properties,b=f.basis.properties,t=c.task.chapters[id].topics[k],v=rows[id]?.[k];let label=fixed(f.label)||v?.[0],text=fixed(f.text)||v?.[1];if(text&&t.calculatedOpening&&!text.startsWith(t.calculatedOpening.text))text=t.calculatedOpening.text+' '+text;let refs=v?.[2]||t.requiredBasisRefs;
if(!refs&&fixed(f.text))for(const val of Object.values(t)){if(val?.text===text&&val?.label===label&&Array.isArray(val.sourceRefs))refs=val.sourceRefs}
if(!refs&&fixed(f.text)&&b.refs.items.enum.length===1)refs=b.refs.items.enum;
if(!refs&&b.refs.minItems===b.refs.maxItems&&b.refs.minItems===b.refs.items.enum.length)refs=b.refs.items.enum;
if((!text||!label||!refs)&&z.anyOf?.some(q=>q.type==='null')){par[k]=null;continue;}if(!text||!label||!refs){console.log('MISSING',id,k,JSON.stringify({label,text,refs,source:t.citableFacts?.map(v=>[v.id,v.tenGod,v.traditionalMeaning]),allowed:b.refs.items.enum,taskKeys:Object.keys(t)}));throw Error('AUTHOR_BODY_REQUIRED')}
par[k]={label,text,basis:{refs,interpretation:fixed(b.interpretation)||v?.[3]||'두 전통 위치의 뜻을 구별합니다.',condition:fixed(b.condition)||v?.[4]||'제시한 가상 상황에서만 비교합니다.',limit:fixed(b.limit)||v?.[5]||'실제 행동이나 결과를 확인하지 않습니다.'}}
}
const header={money:['적금과 대출의 비용','두 계약의 이자와 납입·상환 뒤 남는 금액을 비교합니다.'],relationship:['함께 쓸 도구와 부탁','물품을 빌릴 곳과 새 부탁을 맡을 범위를 따로 살펴봅니다.'],year_2027:['2027년에 마련할 자원','올해 필요한 돈과 물품의 출처를 살피는 전통 풀이입니다.']};r.chapters[id]={title:fixed(p.title)||header[id]?.[0],keyJudgment:fixed(p.keyJudgment)||header[id]?.[1],mood:'reflective',paragraphs:par};}
return r;}

module.exports={i,response};
