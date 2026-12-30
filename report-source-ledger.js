'use strict';
// Compact, deterministic provenance ledger across premium chapters.
// Only source paths that appeared in the model's verified, restored paragraph
// basis are counted. A planned but skipped topic cannot own evidence.
function allowedPaths(task){
 if(!task||task.mode==='state-limits')return [];
 if(Array.isArray(task.allowedSourceRefs))return task.allowedSourceRefs;
 return (task.mode==='use-primary'?[task.primaryEvidencePath]:
  task.mode==='use-verified-fallback'?task.verifiedFallbackPaths||[]:[]).filter(Boolean);
}
function usedPaths(section,topic){
 // The restored evidence can carry more than one verified citation record
 // for the same topic. Reading only .find() silently lost later sources and
 // let the next paid chapter re-sell the missed conclusion.
 const prefix=topic+': ';
 const refs=new Set();
 for(const raw of section?.evidence||[]){
  if(typeof raw!=='string'||!raw.startsWith(prefix)||
     !raw.includes(' / 해석: '))continue;
  const portion=raw.slice(prefix.length).split(' / 해석: ')[0];
  for(const segment of portion.split(/;\s*/)){
   const id=segment.trim().split(/[ (]/,1)[0];
   if(/^(?:natal\.(?:year|month|day|hour)\.(?:stem|hidden\.[^\s;]+)|annual\.(?:stem|hidden\.[^\s;]+)|facts\.[a-zA-Z][\w.]*(?:\.[\w]+)*|fortune\.activeDecade|person\.mbti)$/.test(id))
    refs.add(id);
  }
 }
 return [...refs];
}
// Prefer the actual reader-visible paragraph when available; summaries
// may omit the repeated claim that the next writer needs to avoid.
// For long paid paragraphs preserve the beginning, middle AND ending.
// Two-end excerpts could silently erase the central paid interpretation,
// allowing a later chapter to sell that same claim again.
function priorConclusion(section,index){
 const readerText=String(section?.body?.[index]||'').trim();
 const body=readerText||section?.topicConclusions?.[index]||section?.keyJudgment||'';
 const value=String(body).replace(/\s+/g,' ').trim();
 if(value.length<=240)return value;
 // Three disjoint windows fit within the original 240-character budget.
 // This is comparison-only quoted data, not a reader-facing paragraph.
 const head=value.slice(0,72).trimEnd();
 const middleStart=Math.floor((value.length-86)/2);
 const middle=value.slice(middleStart,middleStart+86).trim();
 const tail=value.slice(-72).trimStart();
 return [head,middle,tail].join(' … ');
}
function reusedBefore(nextIds,blueprint,priorSections,packet){
 // When a real fact packet exists, use exactly the provider's permitted
 // sources; a broad plan path may represent one or more positional natal rows.
 const generator=packet?.facts?require('./report-generation-request'):null;
 const relevantIds=[...new Set([...nextIds,...(priorSections||[]).map(s=>s.id)])];
 const compiled=generator?.compile({stage:'body',facts:packet,requestedSections:relevantIds,
  analysisGuidance:{editorialBlueprint:blueprint}})||null;
 const candidates=(id,topic,task)=>{
  const defined=compiled?.task?.chapters?.[id]?.topics?.[topic];
  return defined? [...generator.allowedRefs(compiled,defined,id,topic)] : allowedPaths(task);
 };
 const needed=new Set(nextIds.flatMap(id=>Object.entries(blueprint[id]?.topicTasks||{})
  .flatMap(([topic,task])=>candidates(id,topic,task))));
 const result=[];
 for(const section of priorSections||[]){
  const tasks=blueprint[section.id]?.topicTasks||{};
  for(const [topic,task] of Object.entries(tasks)){
   const index=section.bodyTopics?.indexOf(topic)??-1;
   if(index<0)continue;
   const permitted=new Set(candidates(section.id,topic,task));
   // Normal annual time-layer restoration owns two additional local refs.
   // They remain outside the model's allowedRefs; trace them for reuse only
   // if the accepted prior reader exactly matches the recomputed version.
   if(section.id==='year_2027'&&topic==='change'&&compiled&&packet?.facts){
    const defined=compiled.task?.chapters?.year_2027?.topics?.change;
    const fixed=require('./report-paid-annual-time-layer').forTask(packet,defined,compiled.source);
    if(fixed&&(section.body??section.topicConclusions)?.[index]===fixed.text&&section.bodyLabels?.[index]===fixed.label)
     fixed.proof.sourceRefs.forEach(ref=>permitted.add(ref));
   }
   const actual=usedPaths(section,topic);
   for(const path of actual){
    if(!permitted.has(path)||!needed.has(path))continue;
    result.push({path,chapter:section.id,topic,
     previousConclusion:priorConclusion(section,index)});
   }
  }
 }
 return result;
}
module.exports={allowedPaths,usedPaths,priorConclusion,reusedBefore};
