'use strict';
// Exact new header selection only. Prior canonical body, title/label proof,
// optional annual header and unmarked requests remain independently verified.
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual;
const F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),D=require('./report-response-decoder'),P=require('./report-provider-preflight'),wire=require('./report-wire'),schema=require('./report-schema.json'),H=require('./report-native-annual-header'),general=require('./report-native-annual-reader'),domain=require('./report-native-annual-domain-reader');
const GEN='year_2027',MONEY='year_2027_money',CAREER='year_2027_career',HEADER='sourceOwnedNativeAnnualHeader',GF='paidNativeAnnualChangeReader',DF='paidNativeAnnualDomainReader';
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP'};
function prompt(input,ids){const facts=F.build(input,2027);return {stage:'body',facts,requestedSections:ids,...(ids.includes(GEN)?{paidAnnualNatalRepeat:true}:{}),analysisGuidance:{...G.forRequest(ids,facts.person.mbti),editorialBlueprint:G.preflight(facts)},priorSections:[]};}
function compile(p){const c=W.compile(p),s=W.schema(p,wire.schemaFor(p,schema));assert.deepEqual(P.inspect(p,c,s),[]);return {c,s};}
function rawFor(p,c,s){const chapters={};for(const id of p.requestedSections){const ch=c.task.chapters[id],fields=s.properties.chapters.properties[id].properties,proof=ch.topics.change.sourceOwnedNativeAnnualChangeReader||ch.topics.change.sourceOwnedNativeAnnualDomainReader;assert(proof);const paragraphs=Object.fromEntries(Object.keys(fields.paragraphs.properties).map(topic=>[topic,null]));paragraphs.change={label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};chapters[id]={title:fields.title.enum?.[0]||'2027년 풀이',keyJudgment:fields.keyJudgment.enum?.[0]||'전통 풀이를 실제 사건과 구별합니다.',mood:'reflective',paragraphs};}return {chapters,cover:null,finalJudgment:null};}
let positives=0,mutations=0,preserved=0,combined=0;const families=new Set();
function verify(p,{c,s},id){
 const ch=c.task.chapters[id],header=H.build(p,ch,c.source,id),prior=H.priorHeader(ch,id),fields=s.properties.chapters.properties[id].properties;
 assert(header);assert.equal(header.kind,'verified-native-annual-header-v1');assert.deepEqual(header,ch[HEADER]);assert.deepEqual(header.priorHeader,prior);
 assert.equal(header.anchor,'change');assert.equal(header.actualOutcomeObserved,false);assert.equal(header.predictedOutcome,false);assert.equal(header.additionalPaidTopic,false);
 assert.deepEqual(H.effective(p,ch,c.source,id),{title:header.title,keyJudgment:header.keyJudgment});
 assert.deepEqual(fields.title.enum,[header.title]);assert.deepEqual(fields.keyJudgment.enum,[header.keyJudgment]);
 const body=ch.topics.change.sourceOwnedNativeAnnualChangeReader||ch.topics.change.sourceOwnedNativeAnnualDomainReader;
 assert.deepEqual(header.sourceRefs,body.sourceRefs);
 if(id!==GEN){assert.deepEqual(prior,{title:body.title,keyJudgment:body.keyJudgment});assert.equal(header.title,body.title);assert.notEqual(header.keyJudgment,body.keyJudgment);}else assert.equal(prior,null);
 const raw=rawFor(p,c,s),copy=structuredClone(raw),d=D.decode(raw,p),sec=d.sections.find(row=>row.id===id),i=sec.bodyTopics.indexOf('change');assert.deepEqual(raw,copy);assert.equal(sec.title,header.title);assert.equal(sec.keyJudgment,header.keyJudgment);
 assert.equal(sec.body[i],body.text);assert.equal(sec.bodyLabels[i],body.label);assert.deepEqual(require('./report-source-ledger').usedPaths(sec,'change'),body.sourceRefs);
 H.assertSection(p,c,d.sections,id);positives++;
 for(const edit of [r=>r.chapters[id].title+='변조',r=>r.chapters[id].keyJudgment+='변조',r=>r.chapters[id].keyJudgment=prior?.keyJudgment||'과거의 일반 제목입니다.',r=>delete r.chapters[id].keyJudgment,r=>delete r.chapters[id].title]){
  const bad=structuredClone(raw);edit(bad);assert.throws(()=>D.decode(bad,p));mutations++;
 }
 for(const edit of [r=>delete r.task.chapters[id][HEADER],r=>r.task.chapters[id][HEADER].keyJudgment+='변조',r=>r.task.chapters[id][HEADER].sourceRefs.push('natal.day.stem'),r=>r.task.chapters[id][HEADER].priorHeader={title:'변조',keyJudgment:'변조'},r=>r.task.chapters[id][HEADER].roleKey='변조']){
  const bad=structuredClone(c);edit(bad);assert(P.inspect(p,bad,s).length);mutations++;
 }
 for(const edit of [r=>r.properties.chapters.properties[id].properties.keyJudgment.enum=['변조'],r=>r.properties.chapters.properties[id].properties.title.enum=['변조']]){
  const bad=structuredClone(s);edit(bad);assert(P.inspect(p,c,bad).length);mutations++;
 }
 for(const edit of [r=>r.keyJudgment+='변조',r=>r.title+='변조',r=>r.bodyTopics=[]]){
  const bad=structuredClone(d.sections);edit(bad.find(x=>x.id===id));assert.throws(()=>H.assertSection(p,c,bad,id));mutations++;
 }
 return header;
}
// All 8 actual annual-general profiles: reviewed roles and no competing
// canonical optional header only; six exact old general headers stay put.
for(const name of ['money94entp','stress86','money','work62','money00','money90','money64','pressure']){
 const q=prompt(require('./qa-authored-'+name+'-full-rehearsal').INPUT,[GEN]),legacy=compile(q),p={...q,[GF]:true},marked=compile(p),ch=marked.c.task.chapters[GEN],want=name==='money94entp'||name==='stress86';
 assert(general.qualify(q));
 const prior=H.priorHeader(legacy.c.task.chapters[GEN],GEN),candidate=H.build(p,ch,marked.c.source,GEN);
 assert.equal(!!candidate,want,name);
 assert.equal(legacy.c.task.chapters[GEN][HEADER],undefined);
 assert.deepEqual(H.effective(q,legacy.c.task.chapters[GEN],legacy.c.source,GEN),prior);
 if(want){verify(p,marked,GEN);}else{
  assert.equal(ch[HEADER],undefined);assert.deepEqual(H.effective(p,ch,marked.c.source,GEN),prior);
  for(const field of ['title','keyJudgment'])assert.deepEqual(marked.s.properties.chapters.properties[GEN].properties[field],legacy.s.properties.chapters.properties[GEN].properties[field]);
  // Old competing optional canonical header may be a full reader object;
  // exactly its title/judgment (not a generic new header) are preserved.
  if(name==='money'||name==='work62')assert(prior);
  preserved++;
 }
 const c=structuredClone(marked.c),s=structuredClone(marked.s);delete c.task.chapters[GEN].topics.change.sourceOwnedNativeAnnualChangeReader;
 if(candidate){delete c.task.chapters[GEN][HEADER];for(const k of ['title','keyJudgment'])s.properties.chapters.properties[GEN].properties[k]=legacy.s.properties.chapters.properties[GEN].properties[k];}
 s.properties.chapters.properties[GEN].properties.paragraphs.properties.change=legacy.s.properties.chapters.properties[GEN].properties.paragraphs.properties.change;
 assert.deepEqual(c,legacy.c);assert.deepEqual(s,legacy.s);
}
const dates={money:[['1982-10-17','08:20'],['1990-01-07','02:20'],['1990-10-07','02:20'],['1998-01-07','02:20']],career:[['1982-02-05','20:20'],['1982-04-25','20:20'],['1982-08-05','20:20'],['1982-10-25','20:20']]};
for(const [name,list] of Object.entries(dates))for(const [birthDate,birthTime] of list){
 const id='year_2027_'+name,q=prompt({...base,birthDate,birthTime},[id]),legacy=compile(q),p={...q,[DF]:true},marked=compile(p);assert(domain.qualify(q));
 const header=verify(p,marked,id);families.add(id+':'+header.roleKey);
 const c=structuredClone(marked.c),s=structuredClone(marked.s);delete c.task.chapters[id].topics.change.sourceOwnedNativeAnnualDomainReader;delete c.task.chapters[id][HEADER];
 for(const k of ['title','keyJudgment'])s.properties.chapters.properties[id].properties[k]=legacy.s.properties.chapters.properties[id].properties[k];
 s.properties.chapters.properties[id].properties.paragraphs.properties.change=legacy.s.properties.chapters.properties[id].properties.paragraphs.properties.change;
 assert.deepEqual(c,legacy.c);assert.deepEqual(s,legacy.s);
}
assert.equal(families.size,8);
const q=prompt(require('./qa-authored-money94entp-full-rehearsal').INPUT,[GEN,MONEY]),p={...q,[DF]:true,[GF]:true};
assert(domain.qualify(q));const marked=compile(p);verify(p,marked,GEN);verify(p,marked,MONEY);combined++;
console.log(JSON.stringify({status:'pass',positives,mutations,preserved,domainFamilies:families.size,combined,actualProviderCalls:0,saleApproved:false}));
