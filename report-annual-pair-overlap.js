'use strict';
// Delivered-only source identity comparison. The same two traditional
// classifications occurring at different positions are not new categories
// or proof of identical prose, events, or independently valuable paid content.
const {usedPaths}=require('./report-source-ledger');
const {build}=require('./report-fact-bindings');
const TARGETS=new Set(['year_2027_money.change','year_2027_career.change']);
const catalog=require('./report-outline').topics;
function exactPair(section,topic){
 const refs=usedPaths(section,topic);
 if(refs.length!==2)return [];
 // Reject duplicated/extra/unrecognised identifiers rather than letting
 // the ledger's deduplication hide them in a seemingly exact pair.
 const prefix=topic+': ';
 const rawRefs=section.evidence.filter(raw=>typeof raw==='string'&&raw.startsWith(prefix)&&raw.includes(' / 해석: '))
  .flatMap(raw=>raw.slice(prefix.length).split(' / 해석: ')[0].split(/;\s*/))
  .map(segment=>segment.trim().split(/[ (]/,1)[0]);
 return rawRefs.length===2&&new Set(rawRefs).size===2&&rawRefs.every(id=>refs.includes(id))?refs:[];
}
function inspect({packet,report}={}){
 if(packet?.status!=='ready'||packet?.targetYear?.year!==2027||!Array.isArray(report?.sections))return {};
 const rows=[];
 if(new Set(report.sections.map(s=>s?.id)).size!==report.sections.length)return {};
 for(const s of report.sections){
  if(!s||!catalog[s.id]||!Array.isArray(s.bodyTopics)||new Set(s.bodyTopics).size!==s.bodyTopics.length||
    !Array.isArray(s.body)||s.body.length!==s.bodyTopics.length||!Array.isArray(s.evidence))continue;
  s.bodyTopics.forEach((topic,i)=>{
   if(!Object.hasOwn(catalog[s.id],topic)||typeof s.body[i]!=='string'||!s.body[i].trim())return;
   const refs=exactPair(s,topic);
   if(refs.length===2)rows.push({id:s.id+'.'+topic,refs});
  });
 }
 if(new Set(rows.map(r=>r.id)).size!==rows.length)return {};
 const targets=rows.filter(r=>TARGETS.has(r.id)&&r.refs.includes('annual.stem'));
 if(!targets.length)return {};
 // Do not trust a candidate packet containing forged stem/category rows.
 try{if(!require('./report-calculation-integrity').verify(packet).pass)return {};}
 catch{return {};}
 const bindings=new Map(build(packet).map(r=>[r.id,r]));
 const annual=bindings.get('annual.stem');
 if(!annual?.stem||!annual.tenGod)return {};
 const natal=id=>id.startsWith('natal.')&&bindings.has(id);
 const sameRole=id=>{const b=bindings.get(id);return b?.stem===annual.stem&&b.tenGod===annual.tenGod;};
 const result={};
 for(const target of targets){
  const shared=target.refs.find(natal);
  if(!shared)continue;
  const matches=rows.filter(row=>!row.id.startsWith('year_2027.')&&!row.id.startsWith('year_2027_')&&
   row.refs.every(natal)&&row.refs.includes(shared)&&row.refs.some(id=>id!==shared&&sameRole(id)));
  if(matches.length)result[target.id]=matches.map(row=>row.id);
 }
 return result;
}
module.exports={inspect};
