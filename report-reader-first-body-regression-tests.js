'use strict';
// Independent keyless prior-native comparison. Test helper reconstructs only
// historical visible text from unchanged source proof and unchanged scene.
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,crypto=require('node:crypto');
const H=require('./report-native-domain-readers'),S=require('./report-native-buyer-spending'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),W=require('./report-generation-request'),P=require('./report-provider-preflight'),wire=require('./report-wire'),D=require('./report-response-decoder'),schema=require('./report-schema.json'),{usedPaths}=require('./report-source-ledger');
const original={domain:H.build,spend:S.build},base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',mbti:'ISFP'};
function priorDomain(packet,task,source,id){
 const current=original.domain(packet,task,source,id);if(!current)return null;
 const underlying=H.specs[id].helper.build(packet,task,source);
 const chunks=underlying.text.split('\n\n');
 chunks[0]=current.interpretation;chunks[1]=current.text.split('\n\n')[1];
 if(id==='money')for(let i=2;i<chunks.length;i++)chunks[i]=chunks[i].replace(/두 근거는/g,'두 글자는').replace('이 풀이는 사주표 속 두 글자의 관계를 설명한 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 확인할 수 없습니다.','이 풀이는 사주표 속 두 글자만 살핀 것입니다. 실제 수입이나 재산이 얼마나 늘지, 거래가 성공할지, 어느 글자의 영향이 더 강하거나 중요한지는 알 수 없습니다.');
 return Object.freeze({...current,text:chunks.join('\n\n')});
}
function priorSpending(packet,task,source){
 const next=original.spend(packet,task,source);if(!next)return null;
 const proof=require('./report-money-spending-reader-v2').build(packet,task,source),anchor='상환에 쓸 돈을 마련한 뒤에도 생활에 필요한 현금이 남는지 살펴보는 것이 기준입니다.';
 const text=proof.text.replace(anchor,anchor+' 중도상환 수수료를 내야 한다면 실제 이자 절감액에서 그 비용을 빼고 비교해야 합니다.').replaceAll('살펴보는 것이 기준입니다.','살펴볼 필요가 있습니다.').replace('두 전통적 관점은 적금과 대출 중 한쪽을 골라 주는 기준이 아니라, 어느 선택에서든 정기적으로 들어갈 돈과 따로 마련할 돈을 구별해 보는 기준입니다.','두 전통적 관점만으로 적금과 대출 중 한쪽을 고를 수는 없습니다. 어느 선택에서든 정기적으로 들어갈 돈과 따로 마련할 돈을 구별해야 합니다.');
 return Object.freeze({...next,text});
}
function install(prior){H.build=prior?priorDomain:original.domain;S.build=prior?priorSpending:original.spend;}
function prompt(input,ids){const facts=F.build(input,2027);return {stage:'body',facts,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,facts.person.mbti),editorialBlueprint:G.preflight(facts)},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[]};}
const makeRow=p=>({label:p.label,text:p.text,basis:{refs:[...p.sourceRefs],interpretation:p.interpretation,condition:p.condition,limit:p.limit}});
const digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function compareProof(prior,current){
 const {text:a,...x}=prior,{text:b,...y}=current;
 assert.deepEqual(x,y);assert.notEqual(a,b);assert(!/[A-Za-z\p{Script=Han}]/u.test(b));
}
function actualStrict(p,id,topic,key,old){
 const c=W.compile(p),s=W.schema(p,wire.schemaFor(p,schema)),proof=c.task.chapters[id].topics[topic][key];compareProof(old,proof);
 assert.deepEqual(P.inspect(p,c,s),[]);
 const f=s.properties.chapters.properties[id].properties,paragraphs=Object.fromEntries(Object.keys(f.paragraphs.properties).map(k=>[k,null]));
 paragraphs[topic]=makeRow(proof);
 const raw={chapters:{[id]:{title:f.title.enum?.[0]||'돈과 일의 조건',keyJudgment:f.keyJudgment.enum?.[0]||'일상에서 살펴볼 조건입니다.',mood:'reflective',paragraphs}},finalJudgment:null,cover:null};
 const d=D.decode(raw,p).sections[0],i=d.bodyTopics.indexOf(topic);
 assert.equal(d.body[i],proof.text);assert.deepEqual(usedPaths(d,topic),proof.sourceRefs);
 return {c,s,raw,proof};
}
function strict(){
 let counts={money:0,career:0},unsupported={money:0,career:0},neg=0;const priorDigests=[];
 for(const y of [1964,1973,1982,1994,1996,2000])for(const m of [2,5,8,11])for(const d of [10,15,20,25])for(const h of ['02:20','08:20','14:20','20:20']){
  const q=prompt({...base,birthDate:[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-'),birthTime:h},['money','career']),c=W.compile(q);
  for(const [id,spec] of Object.entries(H.specs)){
   const t=c.task.chapters[id]?.topics[spec.topic],a=t?.sourceOwnedInterpretiveThesis?priorDomain(q.facts,t,c.source,id):null,b=t?.sourceOwnedInterpretiveThesis?original.domain(q.facts,t,c.source,id):null;
   if(!a){assert.equal(b,null);unsupported[id]++;continue;}
   compareProof(a,b);priorDigests.push(digest(a));const marked=prompt(q.facts.calculationInput,[id]);marked[spec.flag]=true;
   const x=actualStrict(marked,id,spec.topic,spec.key,a);assert.deepEqual(x.proof,b);
   for(const mutate of [r=>r.text=a.text,r=>r.basis.refs.reverse(),r=>r.basis.condition+=' 변조',r=>r.basis.limit+=' 변조']){
    const bad=structuredClone(x.raw);mutate(bad.chapters[id].paragraphs[spec.topic]);assert.throws(()=>D.decode(bad,marked));neg++;
   }
   const bad=structuredClone(x.c);bad.task.chapters[id].topics[spec.topic][spec.key].text=a.text;
   assert(P.inspect(marked,bad,x.s).length);neg++;
   counts[id]++;
  }
 }
 assert.deepEqual(counts,{money:274,career:273});assert.deepEqual(unsupported,{money:110,career:111});
 const priorDigest=digest(priorDigests);
 // Frozen hash computed independently from pre-change Git source and copy table.
 assert.equal(priorDigest,'4e40b4c1cb52e19a05dd1e4495637536a127e9cb74da63918f5047ae31d68cc2');
 return {counts,unsupported,neg,priorDigest};
}
const targets=[['money','earning'],['money','spending'],['career','workstyle']];
function replaceBody(prior,next){
 let changed=[];
 for(const [id,topic] of targets){
  const a=prior.sections.find(s=>s.id===id),b=next.sections.find(s=>s.id===id),i=a?.bodyTopics?.indexOf(topic)??-1;
  if(i>=0&&a.body[i]!==b?.body[i]){assert.equal(i,b.bodyTopics.indexOf(topic));a.body[i]=b.body[i];changed.push(id+'.'+topic);}
 }
 return changed;
}
function reportComparison(a,b){
 for(const x of [a,b])assert.equal(x.result.status,'ready');
 assert.deepEqual(a.result.coverage,b.result.coverage);assert.deepEqual(a.result.qa,b.result.qa);
 const old=structuredClone(a.result.report),changed=replaceBody(old,b.result.report);
 assert.deepEqual(old,b.result.report);
 assert.deepEqual(a.result.report.finalJudgment,b.result.report.finalJudgment);
 const cps=structuredClone(a.checkpoints);
 for(let i=0;i<cps.length;i++)replaceBody(cps[i],b.checkpoints[i]);
 assert.deepEqual(cps,b.checkpoints);
 return changed;
}
async function full(){
 let rows={};
 for(const name of ['money-full','money00-full','money64-full','money90-full','money94entp-full','pressure-full','stress86-full','work62-full']){
  const m=require('./qa-authored-'+name+'-rehearsal'),v=name==='money-full'?'all-dimensions':'authored';
  // Prior helper is local test-only, all other active authoring paths same.
  install(true);const a=await m.rehearse(v);install(false);const b=await m.rehearse(v);
  assert.equal(a.actualModelCalls+b.actualModelCalls,0);assert.equal(a.merchantCalls+b.merchantCalls,0);
  rows[name]=reportComparison(a,b);
  assert.deepEqual(rows[name],{
   'money-full':['money.earning','money.spending','career.workstyle'],
   'money00-full':['money.earning','money.spending'],
   'money64-full':['money.earning','career.workstyle'],
   'money90-full':[],
   'money94entp-full':['money.earning','money.spending','career.workstyle'],
   'pressure-full':[],
   'stress86-full':['money.earning','career.workstyle'],
   'work62-full':['money.earning','career.workstyle']
  }[name]);
 }
 const controls=[];
 for(const kst of [false,true])for(const reverse of [false,true]){
  const h=require('./qa-normal-domain-kst-rehearsal');
  install(true);const a=await h.run(reverse,kst);install(false);const b=await h.run(reverse,kst);
  assert.equal(a.network+b.network,0);
  const changed=reportComparison(a,b);assert.deepEqual(changed,targets.map(x=>x.join('.')));
  const idx=b.requests.findIndex(x=>x.q.requestedSections?.includes('money'));
  const prev=a.requests[idx],curr=b.requests[idx];
  for(const [id,topic,key] of [['money','earning',H.specs.money.key],['career','workstyle',H.specs.career.key],['money','spending','sourceOwnedBuyerSpendingReader']]){
   const p=prev.p.task.chapters[id].topics[topic][key],n=curr.p.task.chapters[id].topics[topic][key];compareProof(p,n);
   const raw=structuredClone(curr.raw);raw.chapters[id].paragraphs[topic].text=p.text;assert.throws(()=>D.decode(raw,curr.q));
   const cp=structuredClone(curr.p);cp.task.chapters[id].topics[topic][key].text=p.text;assert(P.inspect(curr.q,cp,curr.s).length);
  }
  // Actual whole reports retain recap exactly and persisted recovery matches.
  assert.deepEqual(a.result.report.finalJudgment.strengths,b.result.report.finalJudgment.strengths);
  assert.deepEqual(a.result.report.finalJudgment.watchouts,b.result.report.finalJudgment.watchouts);
  const restarted=await h.run(reverse,kst,false,b.checkpoints.slice(0,4));assert.deepEqual(restarted.result,b.result);assert.equal(restarted.network,0);
  controls.push({kst,reverse,changed});
 }
 return {rows,controls};
}
(async()=>{assert.equal(process.env.NODE_ENV,'test');
 try{if(!process.argv.includes('--whole'))console.log(JSON.stringify({strict:strict()}));if(!process.argv.includes('--strict'))console.log(JSON.stringify({whole:await full(),actualProviderCalls:0,saleApproved:false}));}
 finally{install(false);}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
