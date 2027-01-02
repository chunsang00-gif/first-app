'use strict';
const A=require('node:assert/strict'),Family=require('./qa-normal-backup83-current-family'),B=require('./report-fact-bindings'),Reader=require('./report-reader-policy'),Old=require('./qa-normal-distinct-source-rows-v4'),h=Family.h;
const defs=Object.freeze(require('./qa-normal-distinct-v5-source-registry.json'));
function row(p,id){if(!Object.hasOwn(defs,id))return Old.row(p,id);
 try{if(!Family.valid(p))return null;const d=defs[id],m=require('./'+d.module),r=d.call==='packet-only'?m.row(p):m.row(p,m.CTX);if(!r)return null;const refs=r.basis?.refs??r.basis?.sourceRefs??r.sourceRefs,interpretation=r.basis?.interpretation??r.interpretation,condition=r.basis?.condition??r.condition,limit=r.basis?.limit??r.limit;const {label,text}=r;
 if(!Array.isArray(refs)||!refs.length||new Set(refs).size!==refs.length||![label,text,interpretation,condition,limit].every(v=>typeof v==='string'&&v.trim())||Reader.errors([label,text]).length)return null;
 const atoms=B.build(p),proof=refs.map(ref=>{const v=atoms.find(a=>a.id===ref)??ref.split('.').reduce((a,k)=>a?.[k],p);A(v!==undefined);return {ref,digest:h(v)}});
 return {raw:{label,text,basis:{refs,interpretation,condition,limit}},proof,ownerIds:Object.keys(d.owners),sourceCandidateOnly:true,actualRunOwnershipVerified:false};
 }catch{return null}}
module.exports=Object.freeze({ids:Object.freeze([...Old.ids,...Object.keys(defs)]),defs,row});
