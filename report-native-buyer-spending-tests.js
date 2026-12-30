'use strict';
const assert=require('node:assert/strict'),F=require('./report-facts-node'),Guide=require('./report-analysis-guidance'),G=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json'),preflight=require('./report-provider-preflight'),decode=require('./report-response-decoder').decode;
const old=require('./qa-authored-money-full-rehearsal'),helper=require('./report-native-buyer-spending'),{Q1,Q2}=require('./report-money-spending-reader-v2');
function pFor(input,ids){const packet=F.build(input,2027);return {stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...Guide.forRequest(ids,packet.person.mbti),editorialBlueprint:Guide.preflight(packet)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};}
const slot=s=>s.properties.chapters.properties.money.properties.paragraphs.properties.spending,leaf=s=>(s.anyOf?.find(x=>x.type==='object')||s).properties;
const task=x=>x.task.chapters.money.topics.spending;
const responseFor=proof=>({label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}});
let positive=0,negative=0;
for(const q of [Q1,Q2])for(const ids of [['money'],['money','career']]){
 const legacy=pFor({...old.INPUT,readerDecision:q},ids);
 assert(helper.qualify(legacy));assert.equal(helper.enabled(legacy),false);
 const prompt={...legacy,paidNativeBuyerSpending:true},l=G.compile(legacy),c=G.compile(prompt),p=task(c).sourceOwnedBuyerSpendingReader;
 assert(p);assert.equal(p.kind,'verified-native-buyer-spending-v1');assert.match(p.text,/중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다\./);
 const originalProof=require('./report-money-spending-reader-v2').build(prompt.facts,task(c),c.source);
 assert.deepEqual(p.sourceRefs,originalProof.sourceRefs);assert.equal(p.interpretation,originalProof.interpretation);assert.equal(p.condition,originalProof.condition);assert.equal(p.limit,originalProof.limit);
 assert.doesNotMatch(p.text,/윗글자|아랫글자 속 한 글자|같은 곳의 또 다른 글자/);
 assert.match(p.text,/실제 적금 이율, 대출 이율과 수수료, 남길 비상금/);
 const strip=structuredClone(c);delete task(strip).sourceOwnedBuyerSpendingReader;assert.deepEqual(strip,l);
 const ls=G.schema(legacy,wire.schemaFor(legacy,schema)),strict=G.schema(prompt,wire.schemaFor(prompt,schema)),s=structuredClone(strict);
 s.properties.chapters.properties.money.properties.paragraphs.properties.spending=slot(ls);assert.deepEqual(s,ls);
 const o=slot(strict);assert(!o.anyOf?.some(x=>x.type==='null'));
 const fields=leaf(o),bs=fields.basis.properties;
 assert.deepEqual(fields.label.enum,[p.label]);assert.deepEqual(fields.text.enum,[p.text]);assert.deepEqual(bs.refs.items.enum,p.sourceRefs);
 for(const k of ['interpretation','condition','limit'])assert.deepEqual(bs[k].enum,[p[k]]);
 assert.deepEqual(preflight.inspect(prompt,c,strict),[]);assert.deepEqual(preflight.inspect(legacy,l,ls),[]);
 const raw=old.responseFor(c,strict,'all-dimensions');raw.chapters.money.paragraphs.spending=responseFor(p);
 const original=old.responseFor(l,ls,'all-dimensions');
 const prior=decode(original,legacy),newRow=decode(raw,prompt),before=structuredClone(prior),ss=before.sections[0],ns=newRow.sections[0],i=ss.bodyTopics.indexOf('spending'),ei=ss.evidence.findIndex(e=>e.startsWith('spending: '));
 for(const k of ['body','bodyLabels'])ss[k][i]=ns[k][i];ss.evidence[ei]=ns.evidence[ei];assert.deepEqual(before,newRow);assert.equal(ns.body[i],p.text);positive++;
 assert.throws(()=>decode(original,prompt));negative++;
 const inherited=Object.create(prompt);assert.throws(()=>G.compile(inherited));negative++;
 const hidden=structuredClone(prompt);Object.defineProperty(hidden,'qaUnrelatedPreview',{value:true});assert.throws(()=>G.compile(hidden));negative++;
 for(const edit of [r=>r.chapters.money.paragraphs.spending=null,r=>delete r.chapters.money.paragraphs.spending,r=>r.chapters.money.paragraphs.spending.text+='변조',r=>r.chapters.money.paragraphs.spending.label+='변조',r=>r.chapters.money.paragraphs.spending.basis.condition+='변조',r=>r.chapters.money.paragraphs.spending.basis.limit+='변조',r=>r.chapters.money.paragraphs.spending.basis.interpretation+='변조',r=>r.chapters.money.paragraphs.spending.basis.refs.reverse(),r=>r.chapters.money.paragraphs.spending.basis.refs.push(p.sourceRefs[0])]){
  const bad=structuredClone(raw);edit(bad);assert.throws(()=>decode(bad,prompt));negative++;
 }
 for(const edit of [x=>delete task(x).sourceOwnedBuyerSpendingReader,x=>task(x).sourceOwnedBuyerSpendingReader.text+='변조',x=>task(x).buyerCurrentQuestion=null,x=>task(x).sourceOwnedInterpretiveThesis=null,x=>x.source[p.sourceRefs[0]].stem='丙']){
  const bad=structuredClone(c);edit(bad);assert(preflight.inspect(prompt,bad,strict).length);negative++;
 }
 for(const edit of [x=>leaf(slot(x)).text.enum=['변조'],x=>leaf(slot(x)).label.enum=['변조'],x=>leaf(slot(x)).basis.properties.condition.enum=['변조'],x=>leaf(slot(x)).basis.properties.refs.items.enum.reverse(),x=>leaf(slot(x)).basis.properties.refs.minItems=1,x=>slot(x).anyOf.push({type:'null'})]){
  const bad=structuredClone(strict);edit(bad);assert(preflight.inspect(prompt,c,bad).length);negative++;
 }
 for(const edit of [p=>p.paidNativeBuyerSpending=false,p=>p.paidNativeBuyerSpending=undefined,p=>p.stage='synthesis',p=>p.requestedSections=['career'],p=>p.requestedSections=['career','money'],p=>p.requestedSections=['money','money'],p=>p.qaMoneySpendingReaderPreview='money-spending-reader-v2',p=>p.paidNativeBuyerSynthesis=true,p=>p.facts.calculationInput.birthDate='1994-10-16']){
  const bad=structuredClone(prompt);edit(bad);assert.throws(()=>G.compile(bad));assert(preflight.inspect(bad,c,strict).length);negative++;
 }
}
const other=pFor({...old.INPUT,readerDecision:'일을 옮겨야 할지 고민입니다.'},['money']);
assert(!helper.qualify(other));assert.throws(()=>G.compile({...other,paidNativeBuyerSpending:true}));negative++;
console.log(JSON.stringify({status:'pass',positive,negative,actualProviderCalls:0,saleApproved:false}));
