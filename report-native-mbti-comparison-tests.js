'use strict';
const assert=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual;
const W=require('./report-generation-request'),F=require('./report-facts-node'),G=require('./report-analysis-guidance'),wire=require('./report-wire'),schema=require('./report-schema.json'),dec=require('./report-response-decoder'),preflight=require('./report-provider-preflight'),H=require('./report-native-mbti-comparison'),ID='mbti_contradiction',T='agreement',FLAG='paidNativeMbtiComparisonReader',KEY='sourceOwnedNativeMbtiComparisonReader';
function prompt(input){const facts=F.build(input,2027),plan=G.preflight(facts);return {stage:'body',facts,requestedSections:[ID],analysisGuidance:{...G.forRequest([ID],facts.person.mbti),editorialBlueprint:plan},rules:{sectionGoals:require('./report-prompt').sectionGoals},priorSections:[],paidNativeMbtiDimensions:true,paidCoreDepthV2:false};}
const base={calendar:'solar',birthCountry:'KR',birthplace:'서울',gender:'male',birthDate:'1994-10-15',birthTime:'02:20',mbti:'ISFP'};
const leaf=s=>(s.anyOf?.find(x=>x.type==='object')||s).properties;
function make(q){const legacy=W.compile(q),oldSchema=W.schema(q,wire.schemaFor(q,schema)); if(!H.qualify(q))return {q,legacy,oldSchema,proof:null};q={...q,[FLAG]:true};const p=W.compile(q),s=W.schema(q,wire.schemaFor(q,schema)),proof=p.task.chapters[ID].topics[T][KEY];assert(proof);assert.deepEqual(preflight.inspect(q,p,s),[]);const ctl=structuredClone(p),ctlSchema=structuredClone(s);delete ctl.task.chapters[ID].topics[T][KEY];assert.deepEqual(ctl,legacy);ctlSchema.properties.chapters.properties[ID].properties.paragraphs.properties[T]=oldSchema.properties.chapters.properties[ID].properties.paragraphs.properties[T];assert.deepEqual(ctlSchema,oldSchema);return {q,p,s,proof};}
function rawFor(c){const {p,s,proof}=c,slot=s.properties.chapters.properties[ID].properties,paragraphs=Object.fromEntries(Object.keys(slot.paragraphs.properties).map(t=>[t,null]));paragraphs[T]={label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}};
 for(const k of ['information','judgment','energy','planning']){const f=leaf(slot.paragraphs.properties[k]),b=f.basis.properties;if(!f.text.enum)continue;paragraphs[k]={label:f.label.enum[0],text:f.text.enum[0],basis:{refs:['person.mbti'],interpretation:b.interpretation.enum[0],condition:b.condition.enum[0],limit:b.limit.enum[0]}};}
 return {chapters:{[ID]:{title:slot.title.enum?.[0]||'사주와 MBTI',keyJudgment:slot.keyJudgment.enum?.[0]||'서로 다른 두 출발점입니다.',mood:'reflective',paragraphs}},finalJudgment:null,cover:null};}

function check(c,raw){const cloned=structuredClone(raw);const r=dec.decode(raw,c.q),row=r.sections[0],i=row.bodyTopics.indexOf(T);assert.equal(row.body[i],c.proof.text);assert.equal(row.bodyLabels[i],c.proof.label);assert.deepEqual(require('./report-source-ledger').usedPaths(row,T),c.proof.sourceRefs);assert.deepEqual(raw,cloned);}
const types=[];for(const e of 'EI')for(const s of 'SN')for(const t of 'TF')for(const j of 'JP')types.push(e+s+t+j);
const reps={};for(let year=1964;year<=2000&&Object.keys(reps).length<10;year+=3)for(let month=1;month<=12;month++){const input={...base,birthDate:year+'-'+String(month).padStart(2,'0')+'-15'},p=W.compile(prompt(input)),role=p.source['natal.month.stem'].tenGod;if(!reps[role])reps[role]=input;}
let pass=0,negative=0,fallback=0,sourceNeg=0;
for(const input of Object.values(reps))for(const mbti of types){
 const c=make(prompt({...input,mbti}));if(!c.proof){fallback++;assert.throws(()=>W.compile({...c.q,[FLAG]:true}));continue;}
 const raw=rawFor(c);check(c,raw);pass++;
 for(const edit of [r=>r.text+=' 변조',r=>r.label+=' 변조',r=>r.basis.refs.reverse(),r=>r.basis.interpretation+=' 변조',r=>r.basis.condition+=' 변조',r=>r.basis.limit+=' 변조',r=>r.basis.refs=['person.mbti','person.mbti']]){
  const bad=structuredClone(raw);edit(bad.chapters[ID].paragraphs[T]);assert.throws(()=>dec.decode(bad,c.q));negative++;
 }
 const task=c.p.task.chapters[ID].topics[T];
 for(const edit of [r=>r[0].person.mbti='모름',r=>r[0].calculationInput.mbti='모름',r=>r[1].mbtiFocus.preferences.reverse(),r=>r[1].citableFacts[1].tenGod='일간',r=>r[2]['natal.month.stem'].stem='X',r=>r[2]['person.mbti'].type='모름']){
  const bad=structuredClone([c.q.facts,task,c.p.source]);edit(bad);assert.equal(H.build(...bad),null);sourceNeg++;
 }
}
assert.equal(pass,160);assert.equal(fallback,0);
let explicitFallback=0;
for(let y=1964;y<=2000&&!explicitFallback;y+=3)for(let m=1;m<=12;m++){
 const q=prompt({...base,birthDate:y+'-'+String(m).padStart(2,'0')+'-15'}),c=W.compile(q);
 const hidden=require('./report-chart-contrast').build(q.facts)?.monthTenGodContext?.monthMainHidden;
 if(c.source['natal.month.stem'].tenGod==='정인'&&hidden?.tenGod==='정재'){
  assert(!H.qualify(q));assert.throws(()=>W.compile({...q,[FLAG]:true}));
  const original={label:'새 일을 맡기 전의 조건',text:'입력한 ISFP의 S와 F의 정보·판단 선호를 새 일을 제안받는 상황에서 살핍니다. 태어난 달의 두 전통적 분류는 배울 도움과 계속 드는 비용입니다. 실제 성격과 선택은 확인하지 않았습니다.',sourceRefs:['person.mbti','natal.month.stem',hidden.sourceId],interpretation:'입력한 선호와 태어난 달의 두 의미를 구별합니다.',condition:'새 일을 맡기 전에 실제 조건을 따로 살핍니다.',limit:'실제 선택을 확인할 수 없습니다.'};
  const s=W.schema(q,wire.schemaFor(q,schema)),raw=rawFor({p:c,s,proof:original}),legacy=dec.decode(raw,q),row=legacy.sections[0],i=row.bodyTopics.indexOf(T);
  assert.deepEqual(require('./report-source-ledger').usedPaths(row,T),original.sourceRefs);
  assert(row.body[i].includes('배울 지원과 감당할 비용은 따로 따져야 합니다.'));
  explicitFallback++;break;
 }
}
assert(explicitFallback);
for(const mut of [q=>q[FLAG]=false,q=>q[FLAG]=undefined,q=>q.paidNativeMbtiDimensions=false,q=>q.requestedSections=['mbti_contradiction','money'],q=>q.qaNatalDepthPreview=true,q=>q.stage='synthesis',q=>q.paidNativeAnnualChangeReader=true]){
 const q={...prompt(base),[FLAG]:true};mut(q);assert.throws(()=>W.compile(q));
}
assert.throws(()=>W.compile(Object.create({...prompt(base),[FLAG]:true})));
console.log(JSON.stringify({roles:Object.keys(reps),pass,negative,sourceNeg,fallback,explicitFallback,actualProviderCalls:0,saleApproved:false}));
