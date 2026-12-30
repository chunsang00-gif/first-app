'use strict';
// Independently verify the exact normal native header plus the previous
// body proof across all ten natal month roles and sixteen entered types.
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,crypto=require('node:crypto'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),P=require('./report-provider-preflight'),D=require('./report-response-decoder'),wire=require('./report-wire'),schema=require('./report-schema.json'),H=require('./report-native-mbti-header'),C=require('./report-native-mbti-comparison'),O=require('./report-native-mbti-difference-omission'),M=require('./report-paid-mbti-information-judgment-reader');
const ID='mbti_contradiction',KEY='sourceOwnedNativeMbtiComparisonReader',base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',birthDate:'1994-10-15',birthTime:'02:20',mbti:'ISFP'};
const types=[...'EI'].flatMap(e=>[...'SN'].flatMap(s=>[...'TF'].flatMap(t=>[...'JP'].map(j=>e+s+t+j))));
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function prompt(input){const facts=F.build(input,2027);return {stage:'body',facts,requestedSections:[ID],paidNativeMbtiDimensions:true,paidNativeMbtiDifferenceOmission:true,paidCoreDepthV2:false,analysisGuidance:{...G.forRequest([ID],facts.person.mbti),editorialBlueprint:O.ordinaryPlan(facts,G.preflight(facts))}};}
const reps={};for(let y=1964;y<=2000&&Object.keys(reps).length<10;y+=3)for(let m=1;m<=12;m++){
 const input={...base,birthDate:y+'-'+String(m).padStart(2,'0')+'-15'},q=prompt(input),c=W.compile(q),role=c.source['natal.month.stem'].tenGod;if(!reps[role])reps[role]=input;
}
assert.equal(Object.keys(reps).length,10);
function raw(c,s){
 const proof=c.task.chapters[ID].topics.agreement[KEY],slot=s.properties.chapters.properties[ID].properties,paragraphs=Object.fromEntries(Object.keys(slot.paragraphs.properties).map(t=>[t,null]));
 paragraphs.agreement={label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
 for(const k of ['information','judgment','energy','planning']){const f=(slot.paragraphs.properties[k].anyOf?.find(x=>x.type==='object')||slot.paragraphs.properties[k]).properties,b=f?.basis?.properties;if(!f?.text?.enum)continue;
  paragraphs[k]={label:f.label.enum[0],text:f.text.enum[0],basis:{refs:['person.mbti'],interpretation:b.interpretation.enum[0],condition:b.condition.enum[0],limit:b.limit.enum[0]}};
 }
 return {chapters:{[ID]:{title:slot.title.enum[0],keyJudgment:slot.keyJudgment.enum[0],mood:'reflective',paragraphs}},finalJudgment:null,cover:null};
}
let cases=0,negative=0,sourceNegative=0;const distinct=new Set(),oldDigests=[];
for(const input of Object.values(reps))for(const type of types){
 const q=prompt({...input,mbti:type});assert(C.qualify(q));q.paidNativeMbtiComparisonReader=true;
 const c=W.compile(q),s=W.schema(q,wire.schemaFor(q,schema)),ch=c.task.chapters[ID],proof=ch.topics.agreement[KEY],header=ch[H.marker],fields=s.properties.chapters.properties[ID].properties;
 assert(header);assert.deepEqual(header,H.build(q,ch,c.source));assert.deepEqual(header.priorHeader,M.header(ch.topics));assert.deepEqual(fields.title.enum,[header.title]);assert.deepEqual(fields.keyJudgment.enum,[header.keyJudgment]);assert.deepEqual(P.inspect(q,c,s),[]);
 oldDigests.push(sha(proof));const value=raw(c,s),snapshot=JSON.stringify(value),decoded=D.decode(value,q);assert.equal(JSON.stringify(value),snapshot);H.assertSection(q,c,decoded.sections);
 assert.equal(decoded.sections[0].title,header.title);assert.equal(decoded.sections[0].keyJudgment,header.keyJudgment);
 assert(!/[甲乙丙丁戊己庚辛壬癸]|비견|겁재|식신|상관|편재|정재|편관|정관|편인|정인/.test(header.title+header.keyJudgment));
 // Previous header is still required when the ordinary omission flag is
 // absent (isolated historical buyer route); original agreement body exact.
 const legacy=structuredClone(q);delete legacy.paidNativeMbtiDifferenceOmission;legacy.analysisGuidance.editorialBlueprint[ID]=G.preflight(legacy.facts)[ID];
 const lc=W.compile(legacy),ls=W.schema(legacy,wire.schemaFor(legacy,schema));
 assert.equal(lc.task.chapters[ID][H.marker],undefined);assert.deepEqual(lc.task.chapters[ID].topics.agreement[KEY],proof);assert.deepEqual(ls.properties.chapters.properties[ID].properties.title.enum,[header.priorHeader.title]);assert.deepEqual(ls.properties.chapters.properties[ID].properties.keyJudgment.enum,[header.priorHeader.keyJudgment]);
 for(const mutate of [x=>Object.assign(x,header.priorHeader),x=>x.title+='!',x=>x.keyJudgment+='!',x=>x.keyJudgment='당신은 언제나 좋은 결정을 내립니다.',x=>x.paragraphs.agreement.basis.refs.reverse()]){
  const bad=structuredClone(value);mutate(bad.chapters[ID]);assert.throws(()=>D.decode(bad,q));negative++;
 }
 for(const mutate of [(p,t,s)=>p.person.mbti='모름',(p,t,s)=>s['natal.month.stem'].tenGod='일간',(p,t,s)=>t.topics.agreement.mbtiFocus.preferences.reverse(),(p,t,s)=>t.topics.agreement[KEY].monthRole='일간']){
  const p=structuredClone(q),t=structuredClone(ch),source=structuredClone(c.source);mutate(p.facts,t,source);assert.throws(()=>H.build(p,t,source));sourceNegative++;
 }
 if(type==='ISFP'){
  for(const mutate of [x=>delete x.task.chapters[ID][H.marker],x=>x.task.chapters[ID][H.marker].title+='!',x=>x.task.chapters[ID][H.marker].priorHeader.keyJudgment+='!',x=>x.task.chapters[ID][H.marker].sourceRefs.reverse(),x=>x.source['person.mbti'].type='INTJ']){
   const bad=structuredClone(c);mutate(bad);assert(P.inspect(q,bad,s).length);negative++;
  }
  for(const key of ['title','keyJudgment']){const bad=structuredClone(s);bad.properties.chapters.properties[ID].properties[key].enum=[header.priorHeader[key]];assert(P.inspect(q,c,bad).length);negative++;}
  for(const mutate of [x=>x.title+='!',x=>x.body[0]+='!',x=>x.evidence[0]+='!',x=>x.bodyTopics.push('difference')]){const bad=structuredClone(decoded.sections);mutate(bad[0]);assert.throws(()=>H.assertSection(q,c,bad));negative++;}
 }
 distinct.add(JSON.stringify([header.title,header.keyJudgment]));cases++;
}
assert.equal(cases,160);assert.equal(sha(oldDigests),'80b6dc0418f9f339ed74711eef7b666d9b0f160ea54becbb474494f67d9a9c57');assert.equal(distinct.size,40);assert.equal(sourceNegative,640);assert.equal(negative,910);
console.log(JSON.stringify({cases,negative,sourceNegative,distinct:distinct.size,oldProofDigest:sha(oldDigests),actualProviderCalls:0,saleApproved:false}));
