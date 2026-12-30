'use strict';
// Editorial regression for two exact synthetic profiles, not a generic
// duplicate detector or new product eligibility rule. Decoder success does
// not confer independent paid value. This file has no network/paid I/O.
const assert=require('node:assert/strict');
const facts=require('./report-facts-node'),guide=require('./report-analysis-guidance');
const writer=require('./report-generation-request'),decoder=require('./report-response-decoder');
const {sectionGoals}=require('./report-prompt'),coverage=require('./report-product-coverage');
const expanded=require('./report-v6-expanded-reader'),v4=require('./report-v4-integrated-judgment'),annual=require('./report-v4-annual-action');
const {INPUT:prior94}=require('./qa-authored-money-full-rehearsal');
const a=facts.build({calendar:'solar',birthCountry:'KR',birthplace:'서울',birthDate:'1996-05-25',birthTime:'08:20',gender:'male',mbti:'ISFP'},2027);
const moneyPrompt=p=>({stage:'body',facts:p,requestedSections:['money'],analysisGuidance:{...guide.forRequest(['money'],p.person.mbti),editorialBlueprint:guide.preflight(p)},rules:{sectionGoals}});
const prompt=moneyPrompt(a),t=writer.compile(prompt).task.chapters.money.topics;
const raw={chapters:{money:{title:'돈을 마련하고 관리하는 일',keyJudgment:'직접 만든 결과와 필요한 것을 마련하는 조건을 함께 살펴봅니다.',mood:'reflective',paragraphs:{
earning:{label:'결과를 만드는 일과 필요한 것을 구하는 일',text:'태어난 시간의 글자는 결과를 직접 만들어 내는 뜻이고 태어난 해의 글자는 바깥에서 필요한 물품을 마련하는 뜻입니다. 전통적인 계산에서는 전자가 후자를 돕는 방향입니다. 태어난 달의 안쪽에도 해와 같은 글자가 있습니다. 사진을 인쇄해 전달하는 일을 가정해 보세요. 어떤 크기의 사진을 몇 장 완성할지 정했다 해도 용지와 잉크를 마련할 곳이 없다면 약속한 물량을 준비할 수 없습니다. 반대로 재료를 구할 곳이 있어도 어떤 사진을 몇 장 완성할지 정해야 합니다. 결과를 만드는 일과 바깥의 재료를 확보하는 일을 나누어 살피는 전통 풀이입니다. 실제 소득이나 성공을 예측하지 않습니다.',basis:{refs:['natal.hour.stem','natal.year.stem','natal.month.hidden.丙'],interpretation:'시간 甲 식신은 결과를 만드는 뜻이고 연간 및 월지 丙 편재는 외부 자원 확보를 읽으며 첫 글자가 두 번째 글자를 생하는 방향이다.',condition:t.earning.sourceOwnedInterpretiveThesis.earnedValueConditionalReading.computedCondition,limit:'실제로 어느 정도 수입을 얻거나 성공할지는 확인하지 않는다.'}},
spending:{label:'꾸준히 쓰는 돈과 새로 마련할 것',text:'태어난 날의 안쪽 글자는 꾸준히 나가는 돈을 관리하는 뜻이며 태어난 해의 글자는 외부에서 필요한 것을 마련하는 뜻입니다. 태어난 달의 안쪽에도 해와 같은 글자가 있습니다. 두 글자는 같은 성질이며 돕거나 제약하는 방향이 없습니다. 가정에서 매달 내는 통신비와 필요에 따라 새로 구입하는 기기는 별개의 비용입니다. 매달 납입할 금액을 정해도 새 기기를 살 돈이 있는지 확인해야 합니다. 반대로 기기를 마련하기로 해도 매월 내야 하는 통신비는 남습니다. 실제 지출 성향이나 자산은 알 수 없습니다.',basis:{refs:['natal.day.hidden.丁','natal.year.stem','natal.month.hidden.丙'],interpretation:'일지 丁 정재는 지속적으로 관리하는 자원, 연간과 월지 丙 편재는 외부 자원을 마련하는 뜻이며 같은 오행이라 생극 방향은 없다.',condition:'지속적으로 유지해야 할 비용과 외부에서 새로 마련할 자원을 따로 검토하는 가상 상황이다.',limit:'실제 소비 성향이나 자산은 확인하지 않았다.'}},risk:null
}}}};
const original=JSON.stringify([a,raw]),decoded=decoder.decode(raw,prompt).sections[0];
assert.deepEqual(decoded.bodyTopics,['earning','spending']);
assert.deepEqual(decoded.body,Object.values(raw.chapters.money.paragraphs).filter(Boolean).map(x=>x.text));
const edition=expanded.compose(a,{binding:v4.binding(a),observedApproach:'made-extra-output',observedEffect:'usable-capacity-increased',capacity:'available',permission:'unconfirmed'},{binding:annual.binding(a),goal:'recurring-record',recurringObligationRecord:'complete',externalTermsRecord:'not-needed'});
assert(edition);assert.equal(edition.actualChapters,7);assert.equal(edition.actualTopics,14);
const left=edition.proof.directions.find(x=>x.from==='natal.hour.stem'&&x.to==='natal.year.stem');
assert.equal(left.direction,'left-generates-right');
const available=p=>coverage.alreadyPublicDomainReadings(p,{includeSourceRefs:true});
function assertPair(task,refs,roles,direction){
 const th=task.sourceOwnedInterpretiveThesis;
 assert.deepEqual(th.sourceRoles.map(x=>x.ref),refs);
 assert.deepEqual(th.sourceRoles.map(x=>x.tenGod),roles);
 assert.equal(th.sourceElementRelation.elementalDirection,direction);
 assert.equal(th.sourceElementRelation.realizedEffect,false);
 assert.equal(th.sourceElementRelation.predictedIncomeOrBehavior,false);
 return th;
}
const e=assertPair(t.earning,['natal.hour.stem','natal.year.stem'],['식신','편재'],'resource');
assert.deepEqual(e.exactStemBridge.refs, ['natal.month.hidden.丙','natal.year.stem']);
assert(edition.proof.sourceRefs.includes('natal.month.hidden.丙'));
const priorE=available(a).find(x=>x.id==='money.earning');
assert.deepEqual(priorE.sourceRefs,e.sourceElementRelation.refs);
assert(priorE.text.includes('완성해서 전달할 결과물')&&priorE.text.includes('외부에서 필요한 자원을 확보'));
const s=assertPair(t.spending,['natal.day.hidden.丁','natal.year.stem'],['정재','편재'],'same-element');
assert.deepEqual(s.exactStemBridge.refs,['natal.month.hidden.丙','natal.year.stem']);
const annualChange=edition.chapters.find(c=>c.id==='year_2027_money').topics.find(t=>t.id==='change');
assert.match(annualChange.paragraphs.join(' '),/두 주제 모두 태어났을 때의 사주에서 읽을 수 있습니다/);
assert.match(annualChange.paragraphs.join(' '),/계속 나가는 비용/);
assert.match(annualChange.paragraphs.join(' '),/밖에서 필요한 것을 구해 쓰는/);
// Scope remains omitted despite decoder success: these are the exact
// repeated questions, not a blanket exclusion of the two money topic IDs.
assert(!edition.chapters.some(c=>c.id==='money'));
assert(edition.catalogue.find(c=>c.id==='money').topics.every(x=>x.status==='omitted-unverified'));
assert.equal(edition.saleApproved,false);assert.equal(edition.additionalPaidTopicCount,0);
const b=facts.build(prior94,2027),bt=writer.compile(moneyPrompt(b)).task.chapters.money.topics;
const be=assertPair(bt.earning,['natal.year.hidden.丁','natal.year.hidden.戊'],['상관','편재'],'resource');
const priorBE=available(b).find(x=>x.id==='money.earning');
assert.deepEqual(priorBE.sourceRefs,be.sourceElementRelation.refs);
assert(priorBE.text.includes('기존 절차를 바꿀 때')&&priorBE.text.includes('외부에서 필요한 자원을 확보'));
assertPair(bt.spending,['natal.hour.hidden.己','natal.year.hidden.戊'],['정재','편재'],'same-element');
assert.equal(JSON.stringify([a,raw]),original);
const swapped=structuredClone(raw);swapped.chapters.money.paragraphs.earning.basis.refs[0]='natal.year.hidden.丁';
assert.throws(()=>decoder.decode(swapped,prompt));
assert.throws(()=>decoder.decode(raw,moneyPrompt(b)));
console.log('PASS exact 1996 money earning/spending normal decoder 2 topics; candidate 7/14 unchanged, exact existing core and annual meaning overlaps; 1994 earning same design baseline/source, spending same-element only unapproved; two citation/profile negative controls');
