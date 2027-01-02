'use strict';
// Whole developer-only manuscript for the third natal family / alternate
// buyer question. Only the live current run can supply its row ledger.
// No normal or paid receipt minted here; no archived report/source input.
const A=require('node:assert/strict'),C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,O=require('./report-outline'),B=require('./report-fact-bindings'),Q=require('./report-quality-node'),Family=require('./qa-third-current-family-v1'),Time=require('./qa-third-work-schedule-current-v4'),Reader=require('./report-reader-policy');
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex'),ids=Object.freeze(Object.entries(O.topics).flatMap(([c,t])=>Object.keys(t).map(k=>c+'.'+k)));
const titles={
 saju_core:['내 사주의 기본 풀이','결과를 보여 주기 전에 확인할 것과 맡을 역할을 구별합니다.'],
 mbti_contradiction:['성격 유형과 내가 살피는 정보','확인한 정보와 아직 모르는 정보, 중요하게 여기는 가치와 계획을 바꿀 여지를 따로 봅니다.'],
 decision:['어떤 기준으로 선택할까','한 번 얻은 결과와 다시 할 수 있는 여건을 비교하고, 전에 정한 기준을 돌아봅니다.'],
 money:['돈을 마련하고 쓸 때','처음 필요한 돈과 결과를 완성하는 데 필요한 자원을 살핍니다.'],
 career:['일의 방식과 새로운 배움','배운 방법으로 한 일의 결과를 확인하는 것과 처음 보는 내용을 이해하는 것은 다른 과정입니다.'],
 relationship:['가까운 사람과 함께할 때','도움을 마련하는 일과 맡기로 한 일, 서로 전달해야 할 내용을 나눠 생각합니다.'],
 stress:['갑작스러운 부탁에 답할 때','부탁을 받은 상황과 지금 내가 답할 범위를 구별합니다.'],
 integrated_judgment:['기존 일과 새 기술, 이번 결정','추가로 쓸 수 있다고 답한 시간을 두 활동에 적용해 비교합니다.'],
 year_2027:['2027년에 살펴볼 변화','올해의 전통 풀이와 출생 때부터 있었던 위치를 나누어 봅니다.'],
 year_2027_money:['2027년 금전 풀이','올해에 보이는 돈에 관한 뜻과 직접 입력한 계획의 조건을 구별합니다.'],
 year_2027_career:['2027년 일의 조건','기존 업무에 더해 예상 밖의 요구를 받을 때 확인해야 할 내용을 살핍니다.'],
 year_2027_relationship:['2027년 관계와 약속','기존에 정한 약속과 새로 확인할 조건을 구별합니다.']
};
function compile(s,rows,verify){
 A.equal(rows.length,35,'WORK65_EXACT_35_REQUIRED');A(typeof verify==='function'&&verify(rows),'WORK65_LIVE_LEDGER_REQUIRED');A.deepEqual(rows.map(r=>r.topicId),ids,'WORK65_EXACT_CATALOG_REQUIRED');
 const p=s.packet;A(Family.valid(p)&&eq(p.chart,{year:'乙巳',month:'辛巳',day:'辛未',hour:'己丑'})&&p.person.readerDecision==='기존 일을 유지할지 새로운 기술을 배울지 고민입니다.','WORK65_PROFILE_REQUIRED');A.equal(new Set(rows.map(r=>r.row.text)).size,35,'WORK65_UNIQUE_35');
 const by=new Map(rows.map(r=>[r.topicId,r]));for(const r of rows){
  const {checkpointDigest,...record}=r;A.equal(h(record),checkpointDigest,'WORK65_ROW_CHECKPOINT_DRIFT');A.equal(h(r.row),r.rawDigest,'WORK65_ROW_RAW_DRIFT');A(r.actualCurrentRunOwnerVerified===true&&r.meta.actualCurrentRunOwnerVerified===true&&r.row.topicId===r.topicId,'WORK65_ROW_OWNER');
  const ps=s.plan.slots.find(x=>x.id===r.topicId),gs=s.graph.slots.find(x=>x.id===r.topicId);A(ps&&gs&&gs.selectedSourceKind!=='missing-held');A.equal(r.meta.acceptedGraphSlotDigest,h(gs));A.equal(r.meta.acceptedPlanSlotBinding,ps.binding??null);A.equal(r.meta.acceptedPlanSourceDigest,ps.source?h(ps.source):null);
  for(const o of r.meta.ownerObligations){const cp=by.get(o.topicId);A(cp&&o.actualCurrentRunOwnerVerified===true);A.equal(o.acceptedCheckpointDigest,cp.checkpointDigest);A.equal(o.bodyDigest,h(cp.row.text));A.equal(o.evidenceDigest,h(cp.row.basis));A.deepEqual(o.sourceRefs,cp.row.basis.refs);}
 }
 const atoms=B.build(p),atom=ref=>atoms.find(a=>a.id===ref)??ref.split('.').reduce((a,k)=>a?.[k],p),refs=r=>r.row.basis.refs.map(id=>{const a=atom(id);A(a!==undefined,'WORK65_CALCULATED_REF_UNKNOWN '+id);return a?.position?id+' ('+a.position+' '+a.stem+' '+a.tenGod+')':id}).join('; ');
 for(const r of rows){for(const ref of r.row.basis.refs){const e=r.meta.sourceEvidence.find(x=>x.ref===ref);A(e&&e.digest===h(atom(ref)),'WORK65_SOURCE_DIGEST_DRIFT '+ref)}A.deepEqual(r.row.basis.typedRefs,r.meta.typedEvidence.map(t=>t.path),'WORK65_TYPED_REFS_DRIFT');}
 const sections=Object.entries(O.topics).map(([id,t])=>{const rs=rows.filter(r=>r.topicId.startsWith(id+'.')),[title,keyJudgment]=titles[id];return {id,title,keyJudgment,mood:'reflective',bodyTopics:Object.keys(t),bodyLabels:rs.map(r=>r.row.label),body:rs.map(r=>r.row.text),evidence:rs.map(r=>r.topicId.split('.')[1]+': '+(refs(r)||'직접 답한 입력 자료')+' / 해석: '+r.row.basis.interpretation+' / 조건: '+r.row.basis.condition+' / 한계: '+r.row.basis.limit)}});
 const insight=by.get('integrated_judgment.insight'),tr=by.get('integrated_judgment.tradeoff'),calc=Time.arithmetic(s.derivedContexts.workSchedule);A(calc&&tr.meta.arithmetic,'WORK65_CURRENT_TIME_CALC_REQUIRED');A.deepEqual(tr.meta.arithmetic,{...calc,insightCheckpointDigest:insight.checkpointDigest});A(tr.meta.ownerObligations.some(o=>o.topicId===insight.topicId&&o.acceptedCheckpointDigest===insight.checkpointDigest));
 A.deepEqual(by.get('career.growth').row.basis.refs,['natal.year.hidden.戊','natal.day.hidden.己']);
 A.deepEqual(by.get('decision.approach').row.basis.refs,['natal.year.hidden.戊','natal.hour.hidden.癸','natal.year.stem']);
 A.deepEqual(by.get('career.workstyle').row.basis.refs,['natal.year.hidden.戊','natal.hour.hidden.癸']);
 const buyer=by.get('career.growth').row.text,decision=by.get('decision.approach').row.text;
 A(buyer.includes('기존 일을 유지한다면')&&buyer.includes('새로운 기술을 배운다면')&&buyer.includes('확인받을 수 있는지')&&by.get('decision.approach').row.label==='결과를 한 번 얻는 일과 다시 할 수 있는 여건'&&decision.includes('어느 방법을 선택하기 전에 시험 결과와 계속할 여건을 따로 비교할 수 있습니다.'),'WORK65_CURRENT_SYNOPSIS_OWNER_DRIFT');
 const fmt=x=>{const n=BigInt(x);return n>=60n?(n/60n)+'시간'+(n%60n?' '+(n%60n)+'분':''):n+'분'},av=BigInt(calc.available),pre=BigInt(calc.prepareCurrent),practice=BigInt(calc.practiceNew),gap=BigInt(calc.difference);
 A.equal(BigInt(calc.total),pre+practice);A.equal(gap,av-pre-practice);
 const resultLine=gap<0n?'입력하신 '+fmt(av)+'으로 현재 일 준비 '+fmt(pre)+'과 새 기술 연습 '+fmt(practice)+'을 함께 하려면 '+fmt(-gap)+'이 부족합니다.':gap===0n?'입력하신 '+fmt(av)+'을 두 활동에 모두 사용할 계획입니다.':'두 활동에 입력한 시간을 모두 적용하면 '+fmt(gap)+'이 남습니다.';
 let fixedLine,watch;
 if(calc.fixedChoice==='new'){fixedLine=practice>av?'새 기술 연습 시간 자체가 가용 시간을 초과해 기존 일 준비를 줄여도 맞추기 어렵습니다.':'새 기술 연습 '+fmt(practice)+'을 그대로 두면 기존 일 준비는 최대 '+fmt(av-practice)+'까지 가능합니다.';watch=gap<0n?'새 기술 연습 시간을 줄이지 않겠다고 답했으므로, 기존 일 준비를 줄일 여지가 있는지부터 살펴야 합니다.':'새 기술 연습 시간을 고정하면 다른 일에 필요한 시간을 그 나머지에서 따로 확보해야 합니다.';}
 else if(calc.fixedChoice==='current'){fixedLine=pre>av?'현재 일 준비 시간 자체가 가용 시간을 초과해 새 기술 연습을 줄여도 맞추기 어렵습니다.':'현재 일 준비 '+fmt(pre)+'을 그대로 두면 새 기술 연습은 최대 '+fmt(av-pre)+'까지 가능합니다.';watch=gap<0n?'현재 일 준비 시간을 줄이지 않겠다고 답했으므로, 새 기술 연습을 줄일 여지가 있는지부터 살펴야 합니다.':'기존 일 준비 시간을 고정하면 새 기술 연습에 쓸 시간을 그 나머지에서 확보해야 합니다.';}
 else if(calc.fixedChoice==='both'){fixedLine=gap<0n?'두 시간을 고정하면 같은 주에 입력하신 시간 안으로 맞추기 어렵습니다.':'두 시간을 고정해도 입력하신 가용 시간 안에는 들어갑니다.';watch=gap<0n?'두 활동 모두 줄이지 않겠다고 답했으므로 부족한 '+fmt(-gap)+'의 시간을 별도로 마련할 수 있는지도 확인해야 합니다.':'다른 일정이 포함되어 있는지도 따로 확인해야 합니다.';}
 else if(calc.fixedChoice==='neither'){fixedLine=gap<0n?'두 시간 모두 조정할 수 있다고 답했으므로 두 활동의 합계를 '+fmt(-gap)+' 이상 줄여야 합니다.':'두 시간을 조정할 수 있다고 답하셨으므로 비중을 비교해 다시 정할 여지가 있습니다.';watch='어느 활동을 줄일지는 계산으로 정해지지 않습니다.';}
 else A.fail('WORK65_FIXED_CHOICE');
 const cover={headline:'지금 하는 일과 새 기술을 비교하는 기준',description:'기존 일을 더 준비하는 데 쓸 시간과 새 기술을 연습하는 데 쓸 시간을 먼저 대조합니다. 실제로 배울 기회와 결과를 확인할 방법도 함께 살펴봅니다.',keywords:['현재 일','새 기술','시간 계획','2027년'],highlights:[{sectionId:'integrated_judgment',title:'이번 주에 쓸 시간',description:resultLine},{sectionId:'career',title:'도움을 받아 배우는 일과 스스로 확인하는 일',description:'설명을 들을 사람과 처음 보는 과제를 확인할 기회를 따로 살펴봅니다.'},{sectionId:'decision',title:'다시 해 볼 수 있는 여건',description:'한 번 결과를 얻는 것과 같은 조건에서 다시 해 볼 수 있는지는 구별합니다.'}]};
 const finalJudgment={headline:'기존 일을 유지할지, 새 기술을 배울지',body:[resultLine+' '+fixedLine,'기존 일을 유지한다면 지금 막히는 일이 설명이나 도움으로 해결할 수 있는 부분인지, 스스로 판단하고 확인해야 할 부분인지 나눠 보세요. 새 기술을 배운다면 실제로 연습할 시간을 확보할 수 있는지와 처음 보는 과제의 결과를 경험 있는 사람에게 확인받을 방법이 있는지가 비교 조건입니다.','이번 계산에서는 한 주의 추가 시간을 비교했습니다. 실제로 어느 직업이 더 나은지 판단하려면 수입, 교육 비용, 정규 근무 시간과 필요한 기간도 비교해야 합니다. 그 정보는 아직 이 계산에 들어 있지 않습니다.'],strengths:['직접 입력한 시간을 비교하면 두 활동이 같은 주에 함께 들어가는지부터 확인할 수 있습니다.','배운 내용을 다른 상황에서 다시 적용해 볼 수 있는 여건을 구별하면 무엇을 더 확인할지 분명해집니다.'],watchouts:[watch,'일을 한 번 마쳤거나 설명을 들었다고 해서 다음에도 같은 결과를 낼 수 있다는 뜻은 아닙니다.'],routines:[],closingQuestion:'어느 쪽이 더 적합한지 정하기 전에 이번 주에 실제로 확보할 수 있는 시간과 확인받을 기회부터 비교해 보세요.',afterClosingText:''};
 const meta={calculationNote:'출생 정보와 국내 기준 시각을 사용해 계산했습니다. 2027년은 입춘부터 다음 입춘 직전까지를 뜻하며 전통 풀이가 실제 사건을 예고하는 것은 아닙니다.',characterGender:p.person.gender??p.calculationInput.gender,name:p.person.name,mbti:p.person.mbti,readerDecision:p.person.readerDecision,chart:p.chart,profileBalance:p.profileBalance,targetYear:2027,versions:{ruleset:'premium-v2',prompt:'normal-third-work-current-development-v1',schema:O.version,deliveryContract:'full35-normal-third-work-keyless-development-v1'},deliveryContract:{kind:'full35-normal-third-work-keyless-development-v1',mode:'full35-v1',catalogVersion:O.version,actualChapterCount:12,actualTopicCount:35,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,normalActivation:false,sourceCheckpointDigests:rows.map(r=>r.checkpointDigest)}};
 const synopsisOwnerDigests=['integrated_judgment.insight','integrated_judgment.tradeoff','career.growth','decision.approach','career.workstyle'].map(id=>({id,checkpointDigest:by.get(id).checkpointDigest,bodyDigest:h(by.get(id).row.text)}));
 return{kind:'normal-third-work-full35-development-assembly-v1',packetBinding:h(p),rowBindings:rows.map(r=>r.checkpointDigest),synopsisOwnerDigests,report:{meta,sections,cover,finalJudgment}};
}
function decode(s,rows,verify,task,raw){A(eq(task,compile(s,rows,verify))&&eq(raw,task.report),'WORK65_WHOLE_STRICT_DRIFT');const report=structuredClone(raw),qa=Q.validate(report,s.packet),fact=Q.verifyEvidenceAgainstFacts(report,s.packet);A.deepEqual(report.sections.flatMap(s=>s.body),rows.map(r=>r.row.text),'WORK65_FULL_BODY_DRIFT');return{report,qa,fact,reportDigest:h(report),assemblyDigest:h(task),strictNormalWholeDecode:true,synopsisOwnerDigests:task.synopsisOwnerDigests,actualNormalDraftCount:1,actualNormalDraftTopicCount:35,actualNormalDraftChapterCount:12,releaseGate:'HOLD_INDEPENDENT_EDITORIAL_AND_PAID_VALUE'};}
module.exports=Object.freeze({compile,decode});
