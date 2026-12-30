'use strict';
// Independent real packet/compiler/schema/decoder/restore: only three supported
// ordinary source signatures. No purchased/provider calls.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual;
const H=require('./report-native-relationship-singleton-reader'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),D=require('./report-response-decoder'),P=require('./report-provider-preflight'),wire=require('./report-wire'),schema=require('./report-schema.json');
const names=['money','money00','money64','money90','money94entp','pressure','stress86','work62'],ID='relationship';
const build=q=>{const c=W.compile(q),s=W.schema(q,wire.schemaFor(q,schema));A.deepEqual(P.inspect(q,c,s),[]);return {c,s};};
const make=p=>({stage:'body',facts:p,requestedSections:[ID],paidCompactDomainContext:true,analysisGuidance:{...G.forRequest([ID],p.person.mbti),editorialBlueprint:{relationship:G.preflight(p)[ID]}}});
function raw(c,omitCoord=false){
 const h=c.task.chapters[ID][H.KEY],paragraphs={closeness:null,expression:null,conflict:null,coordination:null};
 for(const [id,t] of Object.entries(h.rows))if(!(omitCoord&&id==='coordination'))paragraphs[id]={label:t.label,text:t.text,basis:{refs:[...t.sourceRefs],interpretation:t.interpretation,condition:t.condition,limit:t.limit}};
 return {chapters:{[ID]:{title:h.title,keyJudgment:h.keyJudgment,mood:'reflective',paragraphs}},cover:null,finalJudgment:null};
}
function noCandidate(p,chapter,source){let result;try{result=H.build(p,chapter,source);}catch{}return !result;}
let direct=0,neg=0,restoreNeg=0,nullable=0;
for(const name of names){
 const packet=F.build(require('./qa-authored-'+name+'-full-rehearsal').INPUT,2027),q=make(packet),old=build(q),expected=['money00','work62','stress86'].includes(name);
 A.equal(H.qualify(q),expected,name);
 if(!expected){A.throws(()=>W.compile({...q,[H.FLAG]:true}));neg++;continue;}
 const n={...q,[H.FLAG]:true},next=build(n),ch=next.c.task.chapters[ID],proof=H.build(n,ch,next.c.source);
 A.deepEqual(ch[H.KEY],proof);const normalized=structuredClone(next.c);delete normalized.task.chapters[ID][H.KEY];A.deepEqual(normalized,old.c);
 const a=raw(next.c),section=D.decode(a,n).sections[0];H.assertRows(n,next.c,[section]);A.equal(section.title,proof.title);
 if(name==='money00'){A.throws(()=>D.decode(a,q));neg++;}else{A.equal(D.decode(a,q).sections[0].title,proof.title);}
 for(const topic of Object.keys(proof.rows))for(const edit of [a=>a.label+='!',a=>a.text+='!',a=>a.basis.refs=['natal.hour.stem'],a=>a.basis.interpretation+='!',a=>a.basis.condition+='!',a=>a.basis.limit+='!']){
  const b=structuredClone(a);edit(b.chapters[ID].paragraphs[topic]);A.throws(()=>D.decode(b,n),name+' '+topic+' '+edit);neg++;
 }
 for(const edit of [x=>x.title+='!',x=>x.keyJudgment+='!']){const b=structuredClone(a);edit(b.chapters[ID]);A.throws(()=>D.decode(b,n),name+' '+edit);neg++;}
 for(const edit of [(p,t,s)=>p.facts.chart.day='甲子',(p,t,s)=>t.topics.closeness.sourceOwnedSingleReading.source.tenGod='비견',(p,t,s)=>t.topics.closeness.allowedSourceRefs.push('natal.hour.stem'),(p,t,s)=>s[proof.rows.closeness.sourceRefs[0]].tenGod='비견',(p,t,s)=>t.topics.expression.allowedSourceRefs.reverse(),(p,t,s)=>t.topics.conflict.mode='use-primary']){
  const args=structuredClone([n,ch,next.c.source]);edit(...args);if(eq(args,[n,ch,next.c.source]))continue;A(noCandidate(...args));neg++;
 }
 for(const edit of [s=>s.title+='!',s=>s.keyJudgment+='!',s=>s.body[0]+='!',s=>s.bodyLabels[0]+='!',s=>s.evidence[0]+='!']){
  const bad=structuredClone(section);edit(bad);A.throws(()=>H.assertRows(n,next.c,[bad]));restoreNeg++;
 }
 if(name==='money00'){
  const b=raw(next.c,true),v=D.decode(b,n).sections[0];A(!v.bodyTopics.includes('coordination'));H.assertRows(n,next.c,[v]);nullable++;
  v.evidence.push(section.evidence.find(x=>x.startsWith('coordination: ')));A.throws(()=>H.assertRows(n,next.c,[v]));restoreNeg++;
 }
 direct++;
}
A.equal(direct,3);A.equal(nullable,1);A.equal(restoreNeg,16);
console.log(JSON.stringify({status:'pass',qualified:direct,nonEligible:5,neg,restoreNeg,nullable,actualModelCalls:0}));
