'use strict';
const assert=require('node:assert/strict'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),wire=require('./report-wire'),schema=require('./report-schema.json'),P=require('./report-provider-preflight'),decode=require('./report-response-decoder').decode,H=require('./report-native-annual-reader'),old=require('./report-annual-change-reader-v2'),D=require('./report-annual-outcome-gate'),fixtures=require('./report-annual-change-reader-v2-compiler-tests');
const ID='year_2027',KEY='sourceOwnedNativeAnnualChangeReader',FLAG='paidNativeAnnualChangeReader',clone=structuredClone;
const row=p=>({label:p.label,text:p.text,basis:{refs:[...p.sourceRefs],interpretation:p.interpretation,condition:p.condition,limit:p.limit}});
let positives=0,negative=0,roles=new Set();
for(const f of fixtures.representatives()){
 const q=clone(f.prompt);delete q.qaAnnualChangeReaderPreview;
 const legacy=W.compile(q),LS=W.schema(q,wire.schemaFor(q,schema));
 assert(H.qualify(q));const p={...q,[FLAG]:true},c=W.compile(p),s=W.schema(p,wire.schemaFor(p,schema)),proof=c.task.chapters[ID].topics.change[KEY];
 assert(proof);roles.add(proof.annualGod);assert.equal(proof.kind,'verified-native-annual-change-reader-v1');
 assert.deepEqual(P.inspect(p,c,s),[]);
 const hdr=require('./report-native-annual-header'),header=hdr.build(p,c.task.chapters[ID],c.source,ID),ctl=clone(c),cs=clone(s);
 assert.deepEqual(header,c.task.chapters[ID].sourceOwnedNativeAnnualHeader??null);
 delete ctl.task.chapters[ID].topics.change[KEY];if(header)delete ctl.task.chapters[ID].sourceOwnedNativeAnnualHeader;
 assert.deepEqual(ctl,legacy);cs.properties.chapters.properties[ID].properties.paragraphs.properties.change=LS.properties.chapters.properties[ID].properties.paragraphs.properties.change;
 if(header)for(const field of ['title','keyJudgment'])cs.properties.chapters.properties[ID].properties[field]=LS.properties.chapters.properties[ID].properties[field];
 assert.deepEqual(cs,LS);
 const raw=clone(f.response);raw.chapters[ID].paragraphs.change=row(proof);
 if(header){raw.chapters[ID].title=header.title;raw.chapters[ID].keyJudgment=header.keyJudgment;}
 const decoded=decode(raw,p),sec=decoded.sections[0],i=sec.bodyTopics.indexOf('change');
 assert.equal(sec.body[i],proof.text);assert.equal(sec.bodyLabels[i],proof.label);
 assert.deepEqual(require('./report-source-ledger').usedPaths(sec,'change'),proof.sourceRefs);
 positives++;
 for(const mutate of [r=>r.text+='변조',r=>r.label+='변조',r=>r.basis.refs=['natal.year.stem'],r=>r.basis.refs.push('facts.annualTenGods'),r=>r.basis.interpretation+='변조',r=>r.basis.condition+='변조',r=>r.basis.limit+='변조']){
  const bad=clone(raw);mutate(bad.chapters[ID].paragraphs.change);assert.throws(()=>decode(bad,p));negative++;
 }
 for(const mutate of [r=>r[FLAG]=false,r=>r[FLAG]=undefined,r=>r.requestedSections=['year_2027','career'],r=>r.paidAnnualNatalRepeat=false,r=>r.stage='synthesis',r=>r.qaAnnualChangeReaderPreview='annual-change-reader-v2',r=>r.paidNativeEarningReader=true]){
  const bad=clone(p);mutate(bad);assert.throws(()=>W.compile(bad));
 }
 assert.throws(()=>W.compile(Object.create(p)));
}
assert.equal(roles.size,10);
let fallbacks=0;
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP',readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'};
for(const [birthDate,birthTime] of [['1964-08-10','02:20'],['1973-05-15','02:20'],['1982-07-10','08:20'],['1982-07-15','08:20']]){
 const q=fixtures.promptFor({...base,birthDate,birthTime},false),c=W.compile(q);
 assert.equal(H.build(q.facts,c.task.chapters[ID].topics.change,c.source),null);assert(!H.qualify(q));assert.throws(()=>W.compile({...q,[FLAG]:true}));fallbacks++;
}
let eligible=0,omitted=0,repeats=0;
for(let y of [1964,1973,1982,1994,1996,2000])for(let m of [2,5,8,11])for(let d of [10,15,20,25])for(let time of ['02:20','08:20','14:20','20:20']){
 const q=fixtures.promptFor({...base,birthDate:`${y}-${('0'+m).slice(-2)}-${d}`,birthTime:time},false),c=W.compile(q),task=c.task.chapters[ID].topics.change,r=H.build(q.facts,task,c.source),oldProof=old.build(q.facts,task,c.source);
 if(!r){assert(!oldProof);omitted++;continue;}
 eligible++;if(r.exactNatalRepeatRefs.length)repeats++;
 assert.deepEqual(r.sourceRefs,oldProof.sourceRefs);assert.equal(r.condition,oldProof.condition);assert.equal(r.limit,oldProof.limit);
 assert.deepEqual(r.verifiedKstSeason,oldProof.verifiedKstSeason);
 assert.deepEqual(D.check({sections:[{id:ID,body:[r.label,r.text,r.limit]}]}),[]);
}
assert.equal(eligible,360);assert.equal(omitted,24);assert.equal(repeats,286);
console.log(JSON.stringify({status:'pass',positives,roles:roles.size,negative,fallbacks,cohort:384,eligible,omitted,repeats,actualProviderCalls:0,saleApproved:false}));
