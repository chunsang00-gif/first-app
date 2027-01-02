'use strict';
// Pure current-packet source adapters. No marker, archive, file fixture,
// previous report, or private generation engine is used as authority.
const eq=require('node:util').isDeepStrictEqual;
function normalize(r){if(!r)return null;const b=r.basis??{refs:r.sourceRefs,interpretation:r.interpretation,condition:r.condition,limit:r.limit};if(!Array.isArray(b.refs)||![r.label,r.text,b.interpretation,b.condition,b.limit].every(x=>typeof x==='string'&&x.trim()))return null;return {label:r.label,text:r.text,basis:{refs:b.refs.slice(),interpretation:b.interpretation,condition:b.condition,limit:b.limit}}}
function row(p,id,typed){try{let r,m;
switch(id){
case 'mbti_contradiction.difference': {
 const q=require('./qa-mbti-current-reference-natural-v81').plan(p);if(!q)return null;const a=q.sourceProof;
 r={label:q.label,text:q.body,basis:{refs:['person.mbti'],interpretation:'현재 출생 정보의 흙과 쇠 위치에서 계산한 기본값 '+a.base+'에 현재 MBTI 입력에 따른 '+a.bonus+'을 더해 표시값 '+a.actual+'을 얻었습니다.',condition:'현재 출생 정보와 직접 입력한 성격 유형을 같은 앱의 계산 규칙으로 적용한 결과입니다.',limit:'실제 능력이나 이전 검사 결과, 성격의 변화를 측정한 값은 아닙니다.'}};break}
case 'money.risk': m=require('./qa-money-overlap-risk-local');r=m.sourceOnlyTextRow(p,{kind:m.SOURCE_ONLY_KIND});break;
case 'career.teamwork': m=require('./qa-career-teamwork-dependency-local');r=m.sourceOnlyRow(p,{kind:m.SOURCE_ONLY_KIND});break;
case 'career.growth': m=require('./qa-career-growth-assessment-local');r=m.sourceOnlyRow(p,{kind:m.SOURCE_ONLY_KIND});break;
case 'relationship.expression': m=require('./qa-relationship-expression-local');r=m.row(p,{kind:m.SOURCE_ONLY_KIND});break;
case 'relationship.conflict': m=require('./qa-relationship-group-place-local');r=m.sourceOnlyRow(p,{kind:m.SOURCE_ONLY_PLAIN_KIND});break;
case 'stress.trigger':case 'stress.response': m=require('./qa-secondary-stress-criterion-local');r=m.sourceOnlyRows(p,{kind:m.SOURCE_ONLY_KIND})?.[id.split('.')[1]];break;
case 'year_2027.impact':m=require('./qa-annual-impact-inventory-local');r=m.currentFlat(p);break;
case 'year_2027_money.change':m=require('./qa-annual-money-transaction-local');r=m.sourceOnlyFlat(p,{kind:m.SOURCE_ONLY_KIND});break;
case 'year_2027_career.action':m=require('./qa-annual-career-handover-local');r=m.sourceOnlyRow(p,{kind:m.SOURCE_ONLY_KIND});break;
case 'relationship.coordination':m=require('./qa-relationship-coordination-local');if(!typed)return null;r=m.currentRow(p,{...typed,kind:m.KIND});break;
case 'year_2027_money.action':m=require('./qa-annual-money-support-local');if(!typed)return null;r=m.runFlat(p,{...typed,kind:m.KIND});break;
case 'year_2027_relationship.change':m=require('./qa-annual-relationship-group-plan-local');if(!typed)return null;r=m.contextFlat(p,{...typed,kind:m.KIND});break;
case 'year_2027_relationship.action':m=require('./qa-annual-contact-purpose-source');if(!typed)return null;r=m.rowFrom(p,{scope:'private-plan-only',sourcePairPreviouslyOwned:false},{...typed,kind:m.KIND});break;
default:return null;}
return normalize(r)}catch{return null}}
module.exports=Object.freeze({row,normalize});
