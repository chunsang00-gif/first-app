'use strict';
// Compile a complete, keyless NORMAL development manuscript from this run's
// decoded rows only. Requires the caller's live ledger verifier. No archival
// or private report input. No normal paid receipt or release authority.
const A=require('node:assert/strict'),C=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,O=require('./report-outline'),B=require('./report-fact-bindings'),Q=require('./report-quality-node');
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const headings={
 saju_core:['내 사주의 기본 풀이','함께 쓰는 자원과 갑작스러운 책임은 서로 다른 조건을 살핍니다.'],
 mbti_contradiction:['내 성격 유형을 읽는 법','무엇부터 읽고, 어떤 점을 중요하게 여기며, 생각과 일정을 어떻게 정리하는지 구별합니다.'],
 decision:['선택을 내리고 돌아보는 법','한 번 만든 결과와 반복할 여건, 그리고 처음 세운 기준을 따로 봅니다.'],
 money:['돈을 마련하고 지키는 조건','들어올 돈의 조건과 함께 쓰기로 한 몫, 따로 남길 금액은 서로 다릅니다.'],
 career:['일하는 방식과 함께 일할 때','배운 방법과 맡은 작업, 개인별로 평가할 내용을 나누어 살펴봅니다.'],
 relationship:['가까운 사람과 주고받는 말','도움의 범위와 부탁에 대한 표현, 공유할 내용은 각각 의논할 문제입니다.'],
 stress:['부담이 생기는 상황과 대응','새 요청이 기존 문구의 예외인지, 어느 조항을 설명할지 구별합니다.'],
 integrated_judgment:['이번 금전 고민의 두 조건','직접 적어 주신 두 금액을 같은 자금으로 맞출 수 있는지 계산합니다.'],
 year_2027:['2027년에 달라지는 사주 풀이','입춘 이후 새로 나타나는 분류와 이전부터 보이던 분류를 비교합니다.'],
 year_2027_money:['2027년 금전 풀이','수정 작업에 포함된 대가와 별도 지원 제도의 조건은 다른 문제입니다.'],
 year_2027_career:['2027년 일과 인수인계','앞으로 맡을 일과 기록을 남기는 방식, 원본을 찾을 위치를 함께 살핍니다.'],
 year_2027_relationship:['2027년 관계와 연락','함께할 활동의 참여 범위와 연락할 때 전하려는 내용을 구별합니다.']
};
function compile(packet,rows,verify,verifyWorkstyleProjection){A.equal(rows.length,35);A.equal(typeof verify,'function');A(verify(rows),'NORMAL_ASSEMBLY_CURRENT_LEDGER');const ids=Object.entries(O.topics).flatMap(([c,t])=>Object.keys(t).map(k=>c+'.'+k));A.deepEqual(rows.map(r=>r.topicId),ids);A.equal(new Set(rows.map(r=>r.row.text)).size,35);A(rows.every(r=>r.actualCurrentRunOwnerVerified&&r.row.topicId===r.topicId));const atoms=B.build(packet),refs=(r)=>r.row.basis.refs.map(id=>{const a=atoms.find(x=>x.id===id);return a?.position?id+' ('+a.position+' '+a.stem+' '+a.tenGod+')':id}).join('; ');const sections=Object.entries(O.topics).map(([id,t])=>{const rs=rows.filter(r=>r.topicId.startsWith(id+'.'));const [title,keyJudgment]=headings[id];return {id,title,keyJudgment,mood:'reflective',bodyTopics:Object.keys(t),bodyLabels:rs.map(r=>r.row.label),body:rs.map(r=>r.row.text),evidence:rs.map(r=>r.topicId.split('.')[1]+': '+(refs(r)||'직접 답한 입력 자료')+' / 해석: '+r.row.basis.interpretation+' / 조건: '+r.row.basis.condition+' / 한계: '+r.row.basis.limit)}});
 const cover={headline:'내가 살피는 조건과 2027년의 변화',description:'출생 정보와 입력한 성격 유형을 구별해 일, 돈, 가까운 관계를 살핍니다. 직접 답한 금전 계획도 따로 계산해 정리했습니다.',keywords:['출생 정보','성격 유형','금전 계획','2027년'],highlights:[{sectionId:'money',title:'돈을 쓰기 전의 조건',description:'평소 자원 풀이와 지금 고민하는 적금·대출의 조건을 나누어 설명합니다.'},{sectionId:'decision',title:'두 방법을 비교할 때',description:'결과를 한 번 확인하는 것과 다시 할 여건이 있는지를 따로 살핍니다.'},{sectionId:'year_2027',title:'올해의 계산 변화',description:'올해 처음 드러난 분류와 이전부터 보이던 글자를 대조합니다.'}]};
 const trade=rows.find(r=>r.topicId==='integrated_judgment.tradeoff').meta.arithmetic;A(trade);
 const asWon=x=>{const n=BigInt(x);return n%10000n===0n?(n/10000n).toLocaleString('en-US')+'만원':n.toLocaleString('en-US')+'원'};
 const available=BigInt(trade.available),retain=BigInt(trade.retain),repay=BigInt(trade.repay),gap=BigInt(trade.difference);
 A.equal(gap,available-retain-repay);
 const resultLine=gap<0n?'입력하신 '+asWon(available)+'으로는 남겨 둘 '+asWon(retain)+'과 갚을 '+asWon(repay)+'을 모두 마련하기에 '+asWon(-gap)+'이 모자랍니다.':gap===0n?'남겨 둘 돈과 갚을 돈을 합치면 입력하신 '+asWon(available)+'을 모두 사용하게 됩니다.':'입력하신 자금에서 두 금액을 모두 적용하고 '+asWon(gap)+'이 남습니다.';
 let fixedLine='';
 if(trade.fixedChoice==='retain')fixedLine=retain<=available?'남겨 둘 '+asWon(retain)+'을 바꾸지 않는다면 같은 자금에서 상환에 쓸 수 있는 돈은 최대 '+asWon(available-retain)+'입니다.':'남겨 둘 돈 자체가 입력한 자금보다 많아서 상환액만 줄여서는 맞출 수 없습니다.';
 else if(trade.fixedChoice==='repay')fixedLine=repay<=available?'상환액 '+asWon(repay)+'을 고정하면 남겨 둘 수 있는 돈은 최대 '+asWon(available-repay)+'입니다.':'상환하려는 돈 자체가 입력한 자금보다 많아 남겨 둘 금액만 줄여서는 맞출 수 없습니다.';
 else if(trade.fixedChoice==='both')fixedLine=gap<0n?'두 금액을 모두 고정하면 입력한 자금 안에서 동시에 맞출 수 없습니다.':'두 금액을 고정한 상태에서도 입력하신 자금 안에서 합계를 맞출 수 있습니다.';
 else if(trade.fixedChoice==='neither')fixedLine=gap<0n?'두 금액을 조정할 수 있다고 답하셨으므로 합계를 '+asWon(-gap)+' 이상 줄이는 범위에서 다시 배분할 수 있습니다.':'두 금액을 조정할 수 있다고 답하셨으므로 남길 돈과 갚을 돈의 비중은 다시 정할 여지가 있습니다.';
 else A.fail('NORMAL_FINAL_FIXED_CHOICE');
 const strengthsByChoice={retain:retain>available?'남겨 둘 금액을 고정해 그 돈부터 부족한지 가려 볼 수 있습니다.':'남겨 둘 금액을 고정했다고 답해 상환 쪽에서 조정할 범위가 분명해졌습니다.',repay:repay>available?'상환액을 고정해 그 돈부터 부족한지 가려 볼 수 있습니다.':'갚으려는 금액을 고정했다고 답해 남길 돈에서 조정할 범위가 분명해졌습니다.',both:'두 금액 모두 고정한다고 답해 자금이 충분한지 먼저 가려 볼 수 있습니다.',neither:'두 금액 모두 조정할 수 있다고 답해 다른 비중을 비교할 여지가 생겼습니다.'};
 const watchByChoice=gap<0n?(trade.fixedChoice==='both'?'두 금액을 그대로 지키려면 모자라는 '+asWon(-gap)+'을 어떻게 마련할지가 남습니다.':trade.fixedChoice==='retain'&&retain>available?'남길 돈부터 입력하신 자금을 넘으므로 상환액을 없애도 부족합니다.':trade.fixedChoice==='repay'&&repay>available?'갚을 돈부터 입력하신 자금을 넘으므로 남길 돈을 없애도 부족합니다.':'두 금액을 그대로 적용하면 '+asWon(-gap)+'이 부족하다는 점부터 살펴야 합니다.') : gap===0n?'두 금액을 합치면 남는 자금이 없어 다른 지출을 같은 돈으로 감당할 수 있는지 따로 살펴야 합니다.':'남는 '+asWon(gap)+'이 다른 생활비에도 필요한지 따로 살펴야 합니다.';
 const finalJudgment={headline:'적금 유지와 대출 상환을 가르는 조건',body:[resultLine+' '+fixedLine,'다만 적금 만기와 해지 시 받는 실제 이자, 대출 이율, 중도상환 수수료가 얼마나 되는지는 아직 입력하지 않으셨습니다. 이 금액에 다른 생활비가 포함되는지도 계산하지 않았습니다. 어느 쪽이 금전적으로 유리한지는 그런 조건을 비교해야 판단할 수 있습니다.'],strengths:[strengthsByChoice[trade.fixedChoice]],watchouts:[watchByChoice],routines:[],closingQuestion:'입력하신 금액으로 동시에 맞출 수 있는 범위부터 좁힌 뒤, 두 상품의 실제 이자와 수수료를 비교하면 적금 유지와 대출 상환의 차이를 더 구체적으로 판단할 수 있습니다.',afterClosingText:''};
 const synopsis=require('./report-normal-reader-synopsis-workstyle-v2').project(packet,rows,verifyWorkstyleProjection);A(synopsis,'NORMAL_CURRENT_WORKSTYLE_SYNOPSIS_HOLD');if(synopsis){Object.assign(cover,synopsis.cover);finalJudgment.body.push(synopsis.body);finalJudgment.strengths.push(...synopsis.strengths);finalJudgment.watchouts.push(...synopsis.watchouts);}
 const meta={calculationNote:'출생 시각과 국내 기준 시각을 사용해 계산했습니다. 2027년 풀이는 입춘을 기준으로 전통 해석을 정리한 내용이며 실제 사건을 예측하지 않습니다.',characterGender:packet.person.gender??packet.calculationInput.gender,name:packet.person.name,mbti:packet.person.mbti,readerDecision:packet.person.readerDecision,chart:packet.chart,profileBalance:packet.profileBalance,targetYear:2027,versions:{ruleset:'premium-v2',prompt:'normal-current-development-v15-workstyle',schema:O.version,deliveryContract:'full35-normal-keyless-development-v15-workstyle'},deliveryContract:{kind:'full35-normal-keyless-development-v15-workstyle',mode:'full35-v1',catalogVersion:O.version,actualChapterCount:12,actualTopicCount:35,developmentOnly:true,authenticatedPaidReceipt:false,independentPaidValueApproved:false,saleApproved:false,normalActivation:false,sourceCheckpointDigests:rows.map(r=>r.checkpointDigest)}};
 return {kind:'normal-full35-development-assembly-v15-workstyle',packetBinding:h(packet),rowBindings:rows.map(r=>r.checkpointDigest),report:{meta,sections,cover,finalJudgment}}}
function decode(packet,rows,verify,verifyWorkstyleProjection,task,raw){A(eq(task,compile(packet,rows,verify,verifyWorkstyleProjection))&&eq(raw,task.report),'NORMAL_REPORT_CANONICAL_DRIFT');const report=structuredClone(raw),qa=Q.validate(report,packet),fact=Q.verifyEvidenceAgainstFacts(report,packet);A(eq(report.sections.flatMap(s=>s.body),rows.map(r=>r.row.text)),'NORMAL_REPORT_BODY_DRIFT');return {report,qa,fact,reportDigest:h(report),assemblyDigest:h(task),strictNormalWholeDecode:true,actualNormalDraftCount:1,actualNormalDraftTopicCount:35,actualNormalDraftChapterCount:12,releaseGate:'HOLD_INDEPENDENT_EDITORIAL_AND_PAID_VALUE'};}
module.exports=Object.freeze({compile,decode});
