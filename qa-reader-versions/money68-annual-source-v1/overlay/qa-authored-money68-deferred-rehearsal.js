'use strict';
// Independent authored synthetic fixture: actual ordinary guarded path and
// actual server mock Responses transport/decoder, not a preview or sale.
const A=require('node:assert/strict'), W=require('./report-generation-request'),{generate}=require('./report-server-contract'),DECADE=require('./report-paid-career-decade-reading'),EQ=require('node:util').isDeepStrictEqual;
const INPUT=Object.freeze({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1968-09-25',birthTime:'08:20',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'});
function leaf(slot){return slot.anyOf?.find(z=>z.type==='object')?.properties||slot.properties}
function locked(prop){return Array.isArray(prop?.enum)&&prop.enum.length===1}
function pick(prop,fallback,label){if(locked(prop))return structuredClone(prop.enum[0]);A(fallback!==undefined,'AUTHOR_REQUIRED '+label);return structuredClone(fallback)}
function exactFixedRefs(task,f,b){
 const text=f.text?.enum?.[0],label=f.label?.enum?.[0],found=[];
 for(const v of Object.values(task)){if(!v||typeof v!=='object')continue;
  if(v.text===text&&v.label===label){const refs=v.sourceRefs||v.basis?.refs;if(Array.isArray(refs)&&refs.length)found.push(refs);}
 }
 if(found.length){A(found.every(x=>EQ(x,found[0])),'conflicting source-owned proofs');return found[0];}
 const list=b.refs.items.enum;
 if(Array.isArray(task.requiredBasisRefs)&&task.requiredBasisRefs.length)return task.requiredBasisRefs;
 if(Array.isArray(list)&&list.length&&b.refs.minItems===b.refs.maxItems&&b.refs.minItems===list.length)return list;
 if(Array.isArray(list)&&list.length<=2&&list.length)return list;
 throw Error('AUTHOR_FIXED_REFS_UNRESOLVED:'+JSON.stringify({label,keys:Object.keys(task),refs:list}));
}
function response(compiled,s,author){
 const result={chapters:{},cover:null,finalJudgment:null};
 if(compiled.stage==='body'){
  for(const [id,ch] of Object.entries(s.properties.chapters.properties)){
   const h=ch.properties,paragraphs={};
   for(const [topic,slot] of Object.entries(h.paragraphs.properties)){
    const f=leaf(slot),task=compiled.task.chapters[id].topics[topic],r=author.rows[id]?.[topic];
    if(!f||!f.basis){A(!r,id+'.'+topic+' not supported');paragraphs[topic]=null;continue}
    const b=f.basis.properties;
    if(task.sourceOwnedDecadeCareer?.selectionPolicy==='kst-civil-sect1-full-ipchun-v1'){
     if(slot.anyOf?.some(x=>x.type==='null')&&!author.include.includes(id+'.'+topic)){paragraphs[topic]=null;continue;}
     const proof=task.sourceOwnedDecadeCareer,reader=DECADE.canonicalCareerReader(proof);A(reader);A.equal(id,'career');A.equal(topic,'change');
     const canonical={label:reader.label,text:reader.text,basis:{refs:proof.sourceRefs,interpretation:reader.interpretation,condition:proof.computedCondition,limit:reader.limit}};
     A.deepEqual(proof.sourceRefs,['fortune.activeDecade','natal.hour.stem']);
     if(locked(f.label))A.equal(canonical.label,f.label.enum[0]);if(locked(f.text))A.equal(canonical.text,f.text.enum[0]);
     for(const k of ['interpretation','condition','limit'])if(locked(b[k]))A.equal(canonical.basis[k],b[k].enum[0]);
     paragraphs[topic]=canonical;continue;
    }
    const isFixed=locked(f.text)&&locked(f.label)&&locked(b.interpretation)&&locked(b.condition)&&locked(b.limit);
    const required=!slot.anyOf?.some(x=>x.type==='null'),selected=author.include.includes(id+'.'+topic);
    if(!r&&!selected&&!required){paragraphs[topic]=null;continue;}
    if(!r&&!isFixed){throw Error('AUTHOR_REQUIRED:'+id+'.'+topic+':'+JSON.stringify({keys:Object.keys(task),refs:b.refs.items.enum,thesis:task.sourceOwnedInterpretiveThesis}));}
    const refs=isFixed?exactFixedRefs(task,f,b):r.refs;
    A(Array.isArray(refs)&&refs.length);A(refs.every(x=>b.refs.items.enum.includes(x)),id+'.'+topic+' incorrect source refs');
    const label=pick(f.label,r?.label,id+'.'+topic+'.label'),text=pick(f.text,r?.text,id+'.'+topic+'.text');
    // Nonfixed authored source evidence comes from independent architect; fixed
    // basis must equal the actual current enum. No generic basis substitute.
    const basis={refs,interpretation:pick(b.interpretation,r?.interpretation,id+'.'+topic+'.interpretation'),condition:pick(b.condition,r?.condition,id+'.'+topic+'.condition'),limit:pick(b.limit,r?.limit,id+'.'+topic+'.limit')};
    paragraphs[topic]={label,text,basis};
   }
   const head=author.headers[id];
   result.chapters[id]={title:pick(h.title,head?.title,id+'.title'),keyJudgment:pick(h.keyJudgment,head?.keyJudgment,id+'.keyJudgment'),mood:'reflective',paragraphs};
  }
 }else{
  const c=s.properties.cover.properties,f=s.properties.finalJudgment.properties,cv=author.cover,fj=author.finalJudgment;
  result.cover=Object.fromEntries(['headline','description','keywords','highlights'].map(k=>[k,pick(c[k],cv[k],'cover.'+k)]));
  result.finalJudgment=Object.fromEntries(['headline','body','strengths','watchouts','routines','closingQuestion','afterClosingText'].map(k=>[k,pick(f[k],fj[k],'finalJudgment.'+k)]));
 }
 return result;
}
async function rehearse(author){
 // Require a strictly isolated offline environment BEFORE loading server.js.
 // That module constructs durable report/payment stores at import time.
 A.equal(process.env.NODE_ENV,'test');
 A(!Object.keys(process.env).some(k=>/^(?:RENDER|OPENAI|AZURE_OPENAI|ANTHROPIC|GOOGLE_API|GEMINI|AI_PROVIDER|LLM_PROVIDER|TOSS|REPORT|PREMIUM|PAID|V6_EDITORIAL_PREVIEW)(?:_|$)/.test(k)),'OFFLINE_DEFERRED_REHEARSAL_ENV_REQUIRED');
 A.deepEqual(author.input,INPUT);A.equal(author.independentEditorialReviewed,true);A.equal(author.saleApproved,false);
 const old=global.fetch;let calls=0,requests=[],checkpoints=[],active=null;process.env.OPENAI_API_KEY='offline-fake-key-not-a-credential';process.env.REPORT_MODEL='gpt-6-luna';
 try{
  global.fetch=async(u,o)=>{A.equal(u,'https://api.openai.com/v1/responses');A(active);const q=JSON.parse(o.body),p=JSON.parse(q.input[1].content),s=q.text.format.schema;calls++;A(calls<=8);A.equal(p.stage,active.compiled.stage);if(calls===1){A.deepEqual(active.prompt.requestedSections,['saju_core']);A(!String(o.body).includes(INPUT.readerDecision));A(!String(o.body).includes('적금을 유지할지'));A(!String(o.body).includes('대출을 상환할지'));}const raw=response(active.compiled,s,author);requests.push({prompt:structuredClone(active.prompt),wire:p,schema:s,raw});return {ok:true,json:async()=>({output_text:JSON.stringify(raw)})};};
  // Only after the environment check and the exact localhost-free mock
  // fetch interception is installed, load the real Responses adapter.
  const {callOpenAI}=require('./server');
  const result=await generate(INPUT,async prompt=>{const compiled=W.compile(prompt);if(prompt.stage==='body'&&prompt.requestedSections.join(',')==='saju_core'){A(!Object.hasOwn(prompt,'paidNativeSameMonthFreeRecap'));A(compiled.task.chapters.saju_core.topics.strength.sourceOwnedDeferredMonthReader);A(compiled.task.chapters.saju_core.topics.strength.sourceOwnedDayClashDeferral);}active={prompt,compiled};return callOpenAI(prompt)},()=>{},b=>checkpoints.push(structuredClone(b)),[],{paidWholeNatalContext:true,enforceBuyerRoute:true});
  return {input:INPUT,result,requests,checkpoints,calls,actualModelCalls:0,merchantCalls:0,providerGenerated:false,saleApproved:false};
 }finally{global.fetch=old;delete process.env.OPENAI_API_KEY;delete process.env.REPORT_MODEL;}
}
module.exports={INPUT,rehearse,response};
// Optional artifact only from explicit CLI --out absolute path; default
// module and CLI emit count-only status, never write an artifact on failure.
if(require.main===module){
 const fs=require('fs'),path=require('path'),args=process.argv.slice(2);
 A(args.length===0||(args.length===2&&args[0]==='--out'&&path.isAbsolute(args[1])),'ONLY_EXPLICIT_ABSOLUTE_OUTPUT_ALLOWED');
 const out=args[1]||null;
 if(out)A(!fs.existsSync(out),'OUTPUT_CANNOT_OVERWRITE');
 const author=require('./qa-authored-money68-deferred-manuscript.json');
 rehearse(author).then(x=>{if(out)fs.writeFileSync(out,JSON.stringify(x,null,2),{flag:'wx',mode:0o600});console.log(JSON.stringify({status:x.result.status,calls:x.calls,qa:x.result.qa?.errors?.length,warnings:x.result.qa?.warnings?.length,chapters:x.result.report?.meta.deliveryContract?.actualChapterCount,topics:x.result.report?.meta.deliveryContract?.actualTopicCount,actualModelCalls:x.actualModelCalls,saleApproved:false}))}).catch(e=>{console.error('Synthetic deferred rehearsal failed:',e.message);process.exitCode=1});
}
