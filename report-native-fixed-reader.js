'use strict';
// Internal, deterministic editorial adapter after the ordinary original
// body batch has passed every existing validation gate. Never a provider
// request option. Caller must validate a changed result again before use.
const eq=require('node:util').isDeepStrictEqual;
const writer=require('./report-generation-request');
const ledger=require('./report-source-ledger');
const teamwork=require('./report-career-teamwork-reader-v2');
const closeness=require('./report-relationship-closeness-reader-v2');
const careerHeader=require('./report-paid-career-decade-reading').canonicalCareerChapterHeader;
const targets=Object.freeze({
 career:{topic:'teamwork',oldKey:'sourceOwnedTeamworkHandover',build:teamwork.build,kind:'verified-career-teamwork-reader-v2'},
 relationship:{topic:'closeness',oldKey:'sourceOwnedClosenessTriad',build:closeness.build,kind:'verified-relationship-closeness-reader-v2'}
});
function fail(code){throw Error('NATIVE_FIXED_'+code);}
function adapt(request,result){
 if(request?.stage!=='body'||!Array.isArray(request.requestedSections)||!Array.isArray(result?.sections)||
    !eq(result.sections.map(s=>s?.id),request.requestedSections))fail('BATCH_SCOPE');
 if((Object.getPrototypeOf(request)!==Object.prototype&&Object.getPrototypeOf(request)!==null)||
    Reflect.ownKeys(request).some(k=>typeof k==='string'&&/^qa.*Preview$/.test(k)))fail('PREVIEW_SCOPE');
 if(!result.sections.some(s=>Object.hasOwn(targets,s.id)&&s.bodyTopics?.includes(targets[s.id].topic)))return {result,changed:[]};
 const compiled=writer.compile(request),source=compiled.source,packet=request.facts;
 const out=structuredClone(result),changed=[];
 for(const section of out.sections){
  if(!Object.hasOwn(targets,section.id))continue;
  const t=targets[section.id];
  const index=section.bodyTopics?.indexOf(t.topic)??-1;
  if(index<0)continue;
  const chapter=compiled.task.chapters[section.id],task=chapter?.topics?.[t.topic],old=task?.[t.oldKey];
  // No fixed prior proof means no promotion. Never replace arbitrary prose
  // even if the newer reader can build a supported source-only example.
  if(!old)continue;
  const proof=t.build(packet,task,source);
  if(!proof||proof.kind!==t.kind||!eq(old.sourceRefs,proof.sourceRefs))fail('PROOF');
  const refs=ledger.usedPaths(section,t.topic);
  if(!eq(refs,old.sourceRefs)||refs.length!==new Set(refs).size)fail('REFS');
  const matching=section.evidence.map((e,i)=>[e,i]).filter(([e])=>typeof e==='string'&&e.startsWith(t.topic+': '));
  if(matching.length!==1)fail('BASIS_COUNT');
  const [e,ei]=matching[0];
  const prefix=t.topic+': '+refs.map(ref=>{
   const row=source[ref];if(!row)fail('SOURCE');
   return row.position?ref+' ('+row.position+' '+row.stem+' '+row.tenGod+')':ref;
  }).join('; ');
  const basis=x=>prefix+' / 해석: '+x.interpretation+' / 조건: '+x.condition+' / 한계: '+x.limit;
  const h=section.id==='career'?careerHeader(packet,chapter):old;
  if(!h||section.title!==h.title||section.keyJudgment!==h.keyJudgment)fail('HEADER');
  // An already verified native row is not a fresh adaptation. This also
  // allows existing internally marked test rehearsals to exercise their
  // stricter decoder without counting a second change.
  if(section.body[index]===proof.text&&section.bodyLabels[index]===proof.label&&e===basis(proof))continue;
  if(section.body[index]!==old.text||section.bodyLabels[index]!==old.label||e!==basis(old))fail('ORIGINAL_ROW');
  section.body[index]=proof.text;
  section.bodyLabels[index]=proof.label;
  section.evidence[ei]=basis(proof);
  changed.push(section.id+'.'+t.topic);
 }
 return changed.length?{result:out,changed}:{result,changed};
}
module.exports={adapt};
