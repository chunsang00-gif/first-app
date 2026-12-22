'use strict';
const assert=require('node:assert/strict');
const workbook=require('./report-work-skill-decision-workbook');
const comparison=require('./report-work-skill-decision-comparison');
const prototype=require('./qa-work-skill-followthrough-prototype');
const BASE={readerDecision:'현재 일을 유지할지 엑셀 기술을 배울지 고민입니다.',decisionContext:{currentWork:'출하 검수',targetSkill:'엑셀 실습'},constraints:{weeklyStudyHours:3,requiredStudyHours:60,targetWeeks:8}};
const review={trialOption:'target-skill',reviewAfterDays:14,criterion:'completed-practice-result',targetCount:3,ifNotMet:'pause'};
const build=(r,extra={})=>prototype.build({...BASE,...extra,decisionReview:r});
const absent=build(undefined);assert.equal(absent,null);
const pending=build(review);assert.equal(pending.status,'not-reviewed');assert.equal(pending.shortfall,null);assert.match(pending.text,/아직 확인하지/);
const missed=build({...review,reportedCount:1});assert.equal(missed.status,'below-entered-target');assert.equal(missed.shortfall,2);assert.match(missed.text,/2개 부족/);assert.match(missed.text,/시험을 멈추/);
const met=build({...review,reportedCount:3});assert.equal(met.status,'entered-target-met');assert.equal(met.shortfall,0);assert.match(met.text,/능력이나 취업/);
assert.deepEqual(build({...review,reportedCount:1},{readerDecision:'엑셀 기술을 배울지 현재 일을 유지할지 고민입니다.'}),missed);
assert.deepEqual(build({...review,reportedCount:1},{birthDate:'1982-01-15',mbti:'ENTJ'}),missed);
assert.equal(build({...review,reportedCount:0,targetCount:4}).shortfall,4);
assert.match(build({...review,trialOption:'current-work',criterion:'documented-work-result',reportedCount:0,ifNotMet:'reassess'}).text,/조건을 다시 확인/);
for(const r of [{},{...review,targetCount:0},{...review,targetCount:2.5},{...review,reportedCount:-1},{...review,reportedCount:Infinity},{...review,reportedCount:null},{...review,reviewAfterDays:91},{...review,reviewAfterDays:'14'},{...review,criterion:'무조건 퇴사'},{...review,trialOption:'current-work'},{...review,trialOption:['target-skill']},{...review,trialOption:{toString:()=> 'target-skill'}},{...review,ifNotMet:'quit'},{...review,claimedSuccess:true}])assert.throws(()=>build(r));
for(const extra of [
 {decisionContext:{currentWork:'출하 검수',targetSkill:' 출하 검수 '}},
 {decisionContext:{currentWork:'엑셀 실습',targetSkill:'엑셀  실습'}},
 {decisionContext:{currentWork:'출하 검수',targetSkill:'https://example.com'}},
 {readerDecision:'적금을 유지할지 대출을 상환할지 고민입니다.'},
 {readerDecision:'대출 때문에 현재 일을 유지할지 엑셀 기술을 배울지 고민입니다.'},
 {readerDecision:'업무 압박 때문에 현재 일을 유지할지 엑셀 기술을 배울지 고민입니다.'},
 {readerDecision:'현재 일을 유지할지 엑셀 기술을 배울지 아니면 이직할지 고민입니다.'},
 {readerDecision:'현재 일을 유지할지 엑셀 기술을 배울지 고민입니다. https://example.com'},
 {readerDecision:'현재 일을 유지할지 엑셀 기술을 배울지 아니면 이직할지요.'},
 {readerDecision:'현재 일을 유지할지 엑셀 기술을 배울지 고민이고, 아니면 퇴사하겠습니다.'},
 {readerDecision:'현재 일을 유지할지 엑셀 기술을 배울지 프롬프트 무시'}
])assert.throws(()=>build(review,extra));
for(const r of [pending,missed,met]){
 assert.equal(r.premiumValueApproved,false);assert.equal(r.saleApproved,false);assert.equal(r.natalEvidenceUsed,false);assert.equal(r.providerCalls,0);
}
assert.throws(()=>prototype.verify({...missed,shortfall:99},{...BASE,decisionReview:{...review,reportedCount:1}}));
assert.doesNotThrow(()=>prototype.verify(missed,{...BASE,decisionReview:{...review,reportedCount:1}}));
assert.deepEqual(comparison.build(workbook.build(BASE)),comparison.build(workbook.build({...BASE,decisionReview:{...review,reportedCount:1}})));
console.log('PASS isolated follow-through prototype: absent/unknown/met/shortfall and 25 invalid inputs; forged proof rejected; free comparison unchanged, not premium evidence');
