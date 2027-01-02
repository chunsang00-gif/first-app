'use strict';
const A=require('node:assert/strict'),Eq=require('node:util').isDeepStrictEqual,Family=require('./qa-normal-backup83-current-family'),B=require('./report-fact-bindings'),Reader=require('./report-reader-policy'),h=Family.h;
const sourceDefs=Object.freeze({
 'year_2027_money.action':['money-action-source-v4',['money.earning','year_2027.impact','year_2027_money.change']],
 'career.teamwork':['teamwork-source-v3',['money.risk','career.workstyle']],
 'decision.approach':['decision-source-local',['career.workstyle','money.earning','money.spending']],
 'money.risk':['risk-negative-source',['saju_core.strength']],
 'relationship.expression':['expression-source',['relationship.closeness','year_2027.impact']],
 'stress.trigger':['stress-trigger-source',['relationship.closeness','year_2027.impact','mbti_contradiction.difference','money.risk']],
 'year_2027.impact':['impact-source',['year_2027_money.change','year_2027_career.change']],
 'year_2027.new_triad':['annual-negative-source',['year_2027_relationship.change']],
 'year_2027.root_contrast':['annual-negative-source',['saju_core.strength']],
 'year_2027_career.change':['annual-career-source',['year_2027_money.change']]
});
function row(p,id){try{if(!Family.valid(p)||!Object.hasOwn(sourceDefs,id))return null;const m=require('./qa-normal-distinct-'+sourceDefs[id][0]);let r;
 if(id==='year_2027_money.action')r=m.row(p,{kind:m.KIND,hypotheticalOnly:true});
 else if(id==='career.teamwork')r=m.row(p,{kind:m.CTX});
 else if(id==='stress.trigger')r=m.rows(p,m.CTX)?.trigger;
 else if(id==='decision.approach')r=m.row(p,{kind:m.CTX});
 else if(id==='year_2027.new_triad'||id==='year_2027.root_contrast')r=m.rows(p)?.find(v=>v.topic===id);
 else r=m.row(p,m.CTX);
 if(!r)return null;let refs=r.basis?.refs??r.basis?.sourceRefs??r.sourceRefs,interpretation=r.basis?.interpretation??r.interpretation,condition=r.basis?.condition??r.condition,limit=r.basis?.limit??r.limit;let text=r.text;
 // Keep chapter chronology accurate; these are source-template rows, not old archived content.
 if(id==='year_2027.new_triad')text=text.replace('앞의 2027년 관계 풀이에서 다룬','뒤의 2027년 관계 풀이에서 살필');
 if(id==='year_2027.impact')text=text.replace('앞에서 매달 드는 돈과 필요한 비용을 살피는 뜻으로 읽은','뒤의 금전 풀이에서 매달 드는 돈과 필요한 비용을 살피는 뜻으로 읽을');
 const atoms=B.build(p),proof=refs.map(ref=>{const v=atoms.find(a=>a.id===ref)??ref.split('.').reduce((a,k)=>a?.[k],p);A(v!==undefined);return {ref,digest:h(v)}});
 if(new Set(refs).size!==refs.length||![r.label,text,interpretation,condition,limit].every(v=>typeof v==='string'&&v.trim())||Reader.errors([r.label,text]).length)return null;
 return {raw:{label:r.label,text,basis:{refs,interpretation,condition,limit}},proof,ownerIds:sourceDefs[id][1].slice(),sourceCandidateOnly:true,actualRunOwnershipVerified:false};
 }catch{return null}}
module.exports=Object.freeze({ids:Object.freeze(Object.keys(sourceDefs)),row});
