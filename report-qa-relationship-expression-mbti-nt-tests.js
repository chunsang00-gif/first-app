'use strict';
const assert=require('node:assert/strict'),f=require('./report-facts-node'),g=require('./report-analysis-guidance'),w=require('./report-generation-request'),wire=require('./report-wire'),pre=require('./report-provider-preflight'),schema=require('./report-schema.json');
const base=require('./qa-authored-money94entp-full-rehearsal').INPUT;
function setup(input,id){const packet=f.build(input,2027),prompt={stage:'body',...(id==='mbti_contradiction'?{paidNativeMbtiDimensions:true}:{}),facts:packet,requestedSections:[id],analysisGuidance:{...g.forRequest([id],packet.person.mbti),editorialBlueprint:g.preflight(packet)}};const compiled=w.compile(prompt),strict=w.schema(prompt,wire.schemaFor(prompt,schema));assert.deepEqual(pre.inspect(prompt,compiled,strict),[]);return {packet,prompt,compiled,strict};}
let negatives=0;
function prove(x,id,topic,key){
 const directive=x.compiled.task.chapters[id].topics[topic];assert(directive[key]);
 const proof=id==='mbti_contradiction'?require('./report-paid-mbti-information-judgment-reader').build(x.packet,directive,x.compiled.source,topic,true):directive[key];assert(proof);const values=x.strict.properties.chapters.properties[id].properties,slot=values.paragraphs.properties[topic],leaf=slot.anyOf?.find(o=>o.type==='object')||slot;
 assert.deepEqual(leaf.properties.text.enum,[proof.text]);assert.deepEqual(leaf.properties.basis.properties.refs.items.enum,proof.sourceRefs);
 const raw={chapters:{[id]:{title:values.title.enum[0],keyJudgment:values.keyJudgment.enum[0],paragraphs:{[topic]:{label:proof.label,text:proof.text,basis:{refs:[...proof.sourceRefs],interpretation:proof.interpretation,condition:proof.condition,limit:proof.limit}}}}}};
 assert.doesNotThrow(()=>w.restoreEvidence(raw,x.prompt));const reordered=structuredClone(raw);reordered.chapters[id].paragraphs[topic].basis.refs.reverse();assert.doesNotThrow(()=>w.restoreEvidence(reordered,x.prompt));
 for(const mutate of [p=>p.label='실제 능력이 보장됩니다',p=>p.text='상황을 살피고 필요한 조건을 확인합니다.',p=>p.text+=id==='relationship'?' 반드시 결혼합니다.':' 다른 사람보다 지능이 높습니다.',p=>p.text=id==='relationship'?'태어난 날의 안쪽 글자는 전하고 싶은 내용을 표현하고 해의 안쪽 글자는 규칙을 바꾸는 뜻입니다.':'N은 구체적인 사실을 먼저 확인하는 S 선호입니다.',p=>p.basis.interpretation='사주가 성격을 증명합니다.',p=>p.basis.condition='실제 결과가 보장됩니다.',p=>p.basis.limit='실제로 성공합니다.',p=>p.basis.refs.pop(),p=>p.basis.refs.push('natal.month.stem'),p=>p.basis.refs.push(p.basis.refs[0])]){const bad=structuredClone(raw);mutate(bad.chapters[id].paragraphs[topic]);assert.throws(()=>w.restoreEvidence(bad,x.prompt));negatives++;}
 for(const key of ['title','keyJudgment']){const bad=structuredClone(raw);bad.chapters[id][key]='반드시 성공합니다';assert.throws(()=>w.restoreEvidence(bad,x.prompt));negatives++;}
 const omit=structuredClone(raw);omit.chapters[id].paragraphs[topic]=null;assert.doesNotThrow(()=>w.restoreEvidence(omit,x.prompt));omit.chapters[id].title='결혼이 보장됩니다';assert.throws(()=>w.restoreEvidence(omit,x.prompt));negatives++;
 const forged=structuredClone(x.compiled);delete forged.task.chapters[id].topics[topic][key];assert(pre.inspect(x.prompt,forged,x.strict).length>0);
 const drift=structuredClone(x.strict),leaf2=drift.properties.chapters.properties[id].properties.paragraphs.properties[topic];(leaf2.anyOf?.find(o=>o.type==='object')||leaf2).properties.text.enum=['거짓 문장'];assert(pre.inspect(x.prompt,x.compiled,drift).length>0);
}
for(const place of [{birthCountry:'KR',birthplace:'서울'},{birthCountry:undefined,birthplace:''}])for(const birthTime of ['14:20','02:20'])prove(setup({...base,...place,birthTime},'relationship'),'relationship','expression','sourceOwnedExpressionReader');
for(const birthDate of ['1994-11-14','1994-11-16']){const x=setup({...base,birthDate},'relationship');assert(!x.compiled.task.chapters.relationship.topics.expression.sourceOwnedExpressionReader);}
const allTypes=[..."EI"].flatMap(e=>[..."SN"].flatMap(s=>[..."TF"].flatMap(t=>[..."JP"].map(p=>e+s+t+p))));
for(const mbti of allTypes){const x=setup({...base,mbti},'mbti_contradiction');for(const topic of ['information','judgment','energy','planning']){prove(x,'mbti_contradiction',topic,'sourceOwnedMbtiAppliedReader');const d=x.compiled.task.chapters.mbti_contradiction.topics[topic];const proof=require('./report-paid-mbti-information-judgment-reader').build(x.packet,d,x.compiled.source,topic,true);assert.equal(proof.selectedCode,mbti[{information:1,judgment:2,energy:0,planning:3}[topic]]);assert.equal(proof.natalEvidenceUsed,false);assert.equal(proof.independentPaidValueApproved,false);}
 assert(!x.compiled.task.chapters.mbti_contradiction.topics.difference.sourceOwnedMbtiAppliedReader);}
// Energy/planning are now fixed optional native readers; the actual decoder
// must refuse a directly attributed opposite code even when keywords match.
const checks={E:'사람들과 대화하며 생각을 정리하는 선호입니다.',I:'혼자 생각을 정리하는 시간을 살피는 선호입니다.',J:'일정을 미리 정하고 필요한 내용을 확인하는 선호입니다.',P:'정보가 달라지면 계획을 조정할 여지를 남기는 선호입니다.'};
const opposite={E:'I',I:'E',J:'P',P:'J'};
let lexical=0;
for(const mbti of allTypes){
 const x=setup({...base,mbti},'mbti_contradiction');const header=x.strict.properties.chapters.properties.mbti_contradiction.properties;
 for(const topic of ['energy','planning']){
  const code=mbti[topic==='energy'?0:3],wrong=opposite[code],task=x.compiled.task.chapters.mbti_contradiction.topics[topic];
  const p={label:'입력한 '+mbti+'의 '+code+' 선호',text:'입력한 '+mbti+'의 '+code+'는 '+checks[code]+' 가령 새 계획을 생각할 때 준비하는 조건을 살피며 실제 능력을 측정한 것은 아닙니다.',basis:{refs:['person.mbti'],interpretation:'직접 입력한 선호의 뜻입니다.',condition:task.sourceOwnedMbtiDimension.computedCondition,limit:'실제 행동은 측정하지 않습니다.'}};
  const wrap=value=>({chapters:{mbti_contradiction:{title:header.title.enum[0],keyJudgment:header.keyJudgment.enum[0],paragraphs:{[topic]:value}}}});
  assert.throws(()=>w.restoreEvidence(wrap(p),x.prompt),/MBTI applied reader mismatch/);
  const bad=structuredClone(p);bad.text=bad.text.replace(mbti+'의 '+code,mbti+'의 '+wrong);assert.throws(()=>w.restoreEvidence(wrap(bad),x.prompt),/explicit preference attribution mismatch/);lexical++;
  const wrongLabel=structuredClone(p);wrongLabel.label=wrongLabel.label.replace(mbti+'의 '+code,mbti+'의 '+wrong);assert.throws(()=>w.restoreEvidence(wrap(wrongLabel),x.prompt),/explicit preference attribution mismatch/);lexical++;
  const compare=structuredClone(p);compare.text+=' '+wrong+' 선호와 '+code+' 선호를 비교하는 예시이며 실제 능력을 단정하지 않습니다.';assert.throws(()=>w.restoreEvidence(wrap(compare),x.prompt),/MBTI applied reader mismatch/);
  const guard=require('./report-paid-mbti-information-judgment-reader');assert(guard.unsupportedOutcome([bad.text],mbti));assert(!guard.unsupportedOutcome([compare.text],mbti));assert.deepEqual(require('./report-paid-mbti-reader-substance').explicitAttributionErrors(compare.text,mbti,topic),[]);
 }
}
assert.equal(lexical,64);
// The reviewed native exact rows are only active on the dedicated ordinary
// MBTI body request; legacy archive and other chapters are unchanged.
{
 const x=setup({...base,mbti:'ISFP'},'mbti_contradiction');
 const legacy={...x.prompt};delete legacy.paidNativeMbtiDimensions;
 const original=w.compile(legacy);
 for(const topic of ['energy','planning'])assert(!original.task.chapters.mbti_contradiction.topics[topic].sourceOwnedMbtiAppliedReader);
 for(const bad of [{...x.prompt,paidNativeMbtiDimensions:false},{...x.prompt,paidNativeMbtiDimensions:null},{...x.prompt,stage:'synthesis'},{...x.prompt,requestedSections:['career']},{...x.prompt,requestedSections:['mbti_contradiction','career']},Object.assign(Object.create({paidNativeMbtiDimensions:true}),legacy)]){
  assert.throws(()=>w.compile(bad),/PAID_NATIVE_MBTI_DIMENSIONS_SCOPE_MISMATCH/);
  assert(pre.inspect(bad,x.compiled,x.strict).length);
 }
}

for(const mbti of ['모름']){const x=setup({...base,mbti},'mbti_contradiction');assert(!x.compiled.task.chapters.mbti_contradiction.topics.information.sourceOwnedMbtiAppliedReader);assert(!x.compiled.task.chapters.mbti_contradiction.topics.judgment.sourceOwnedMbtiAppliedReader);}
(async()=>{const run=await require('./qa-authored-money94entp-full-rehearsal').rehearse(),p=f.build(run.fixture,2027),final=require('./report-paid-final-choice-application');assert.equal(run.result.status,'ready');assert.deepEqual(final.inspect(run.result.report,p).errors,[]);
 for(const t of ['ENTP는 다른 사람보다 지능이 높습니다.','입력한 ENTP의 N은 구체적인 사실을 먼저 살피는 S 선호입니다.','ENTP는 감정을 먼저 고려하는 F 유형입니다.','사주가 입력한 MBTI를 증명합니다.','반드시 결혼에 성공합니다.','상대방이 반드시 당신을 좋아합니다.']){
  const bad=structuredClone(run.result.report);bad.finalJudgment.body.push(t);assert(final.inspect(bad,p).errors.some(e=>e.includes('unsupported-ability')||e.includes('guaranteed-relationship')));const cover=structuredClone(run.result.report);cover.cover.description=t;assert(final.inspect(cover,p).errors.length);}
 const safe=structuredClone(run.result.report);safe.finalJudgment.body.push('지능이 높다고 판단하지 않습니다.','사주가 입력한 MBTI를 증명하지 않습니다.','사주가 MBTI를 증명한다는 말은 사실이 아닙니다.','반드시 결혼한다고 단정할 수 없습니다.');assert.deepEqual(final.inspect(safe,p).errors,[]);
 console.log('PASS actual expression and all-16 MBTI readers '+negatives+' decoder mutations + '+lexical+' explicit opposite energy/planning body/label, ref/schema drift, final/cover guarantees, safe controls, no API');})().catch(e=>{console.error(e);process.exitCode=1});
