'use strict';
// Only a source-owned, limited calendar-table observation in the EXISTING
// year_2027.impact paragraph. Never invent a paid relationship chapter.
const relations=require('./report-branch-relations');
const BRANCHES='子丑寅卯辰巳午未申酉戌亥';
const ANIMALS=Object.freeze(Object.fromEntries([...BRANCHES].map((b,i)=>[b,['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'][i]])));
const POS=Object.freeze({year:'해',month:'달',hour:'시간'});
const MAIN=new Set(['충','육합']),MINOR=new Set(['형','파','해']);
function build(packet){
 const chart=packet?.chart,annual=packet?.targetYear?.pillar;
 const original=packet?.facts?.targetYearBranchContext?.annualContext?.day;
 if(packet?.targetYear?.year!==2027||!chart?.day||!annual||!original)
  return null;
 const day=chart.day[1],year=annual[1];
 if(!BRANCHES.includes(day)||!BRANCHES.includes(year)||
    day.length!==1||year.length!==1)throw Error('PAID_ANNUAL_DAY_INVALID_POSITION');
 const rebuilt=require('./report-branch-context').evaluate(chart,annual).annualContext.day;
 if(JSON.stringify(original)!==JSON.stringify(rebuilt))
  throw Error('PAID_ANNUAL_DAY_CONTEXT_NOT_RECALCULATED');
 const types=relations.pairRelations(day,year);
 if(JSON.stringify(types)!==JSON.stringify(original.directTypes))
  throw Error('PAID_ANNUAL_DAY_PAIR_NOT_RECALCULATED');
 const primary=types.filter(x=>MAIN.has(x));
 const secondary=types.filter(x=>MINOR.has(x));
 const mode=primary.length?'separate-chapter':
  secondary.length?'secondary-table-only':'no-direct-day-table';
 const sourceRef='facts.targetYearBranchContext.annualContext.day';
 const exactCondition='2027년 '+year+'와 출생일 '+day+
  '의 직접 관계표에서 '+(secondary.length?secondary.join('·'):'부수 관계가 없음')+
  ' 관계가 확인되었습니다. 충·육합의 독립적 관계를 뜻하지 않으며 실제 사람 사이의 사건은 계산하지 않습니다.';
 const question=mode==='separate-chapter'?
  '2027년과 출생일의 충·육합 관계는 별도의 관계 장에서만 상세히 다룬다. 기본 2027년 장에서 같은 근거를 다시 풀거나 실제 만남·이별을 예측하지 않는다.':
  mode==='secondary-table-only'?
  '2027년과 출생일의 정확한 '+secondary.join('·')+
  ' 관계표 후보를 연도 풀이의 한계로만 한 번 짧게 설명한다. 충·육합과 구별하며 전통적 우선순위·합화·관계 사건은 계산하지 않았으므로 실제 인간관계의 득실·변화를 주장하지 않는다.':
  '2027년과 출생일에서 계산된 직접 충·육합 또는 형·파·해 쌍이 없다는 것은 관계 운이 안전하거나 인간관계가 좋다는 뜻이 아니다. 빠진 관계 장을 추측으로 채우지 않는다.';
 return Object.freeze({
  kind:'verified-general-annual-day-context-scope-v1',
  chapter:'year_2027',topic:'impact',
  mode,sourceRef:mode==='secondary-table-only'?sourceRef:null,
  yearBranch:year,dayBranch:day,
  primary:Object.freeze(primary),secondary:Object.freeze(secondary),
  ...(mode==='secondary-table-only'?{
   otherDayRelations:original.otherRelationsTouchingDay.map(r=>({origin:r.origin,type:r.type,branches:r.branches,positions:[...r.positions]}))
  }:{}),
  computedCondition:mode==='secondary-table-only'?exactCondition:null,
  readerBoundary:question,
  relationStrengthAssessed:false,transformationAssessed:false,
  personalRelationshipOutcomeObserved:false,
  independentPaidRelationshipChapter:mode==='separate-chapter',
  additionalPaidTopic:false
 });
}
// Exact rendered observation, not a forecast or an independent paid topic.
function canonicalReader(proof){
 if(proof?.kind!=='verified-general-annual-day-context-scope-v1'||
    proof.chapter!=='year_2027'||proof.topic!=='impact'||proof.mode!=='secondary-table-only'||
    proof.sourceRef!=='facts.targetYearBranchContext.annualContext.day'||
    proof.yearBranch!=='未'||!ANIMALS[proof.dayBranch]||
    proof.relationStrengthAssessed!==false||proof.transformationAssessed!==false||
    proof.personalRelationshipOutcomeObserved!==false||proof.additionalPaidTopic!==false||
    proof.independentPaidRelationshipChapter!==false||
    !Array.isArray(proof.otherDayRelations)||
    JSON.stringify(relations.pairRelations(proof.dayBranch,proof.yearBranch))!==JSON.stringify(proof.secondary)||
    ![1,2].includes(proof.secondary?.length)||proof.primary?.length!==0)return null;
 const name=ANIMALS[proof.dayBranch];
 const count=proof.secondary.length===2?'두 가지':'한 가지';
 const intro='태어난 날의 아래 글자는 '+name+', 2027년의 아래 글자는 양을 나타냅니다. 전통 관계표에서 두 글자는 '+count+' 부수 관계에 해당하지만, 직접 마주 보는 배치나 짝을 이루는 배치는 확인되지 않습니다.';
 const natalPairs=proof.otherDayRelations.filter(r=>r.origin==='natal'&&r.positions?.length===2&&r.positions.includes('day'));
 const otherPositions=[...new Set(natalPairs.flatMap(r=>r.positions.filter(p=>p!=='day')))];
 const overlap=otherPositions.length===1&&POS[otherPositions[0]]?
   ' 태어난 날과 태어난 '+POS[otherPositions[0]]+'의 글자 사이에도 별도의 관계가 표시됩니다.':
   otherPositions.length>1?' 태어난 날과 태어난 '+otherPositions.map(p=>POS[p]).filter(Boolean).join('·')+'의 글자 사이에도 별도의 관계가 표시됩니다.':
   proof.otherDayRelations.length?' 태어난 날과 연결된 다른 배치도 관계표에 함께 표시됩니다.':'';
 // Match the entire exact day/annual pair at a different natal position,
 // including orientation and all types. A shared type on another pair or
 // a three-position group is not the same pair. build() has independently
 // recomputed these rows from the actual chart before they reach the reader.
 const repeatedPositions=Object.keys(POS).filter(position=>{
  const rows=natalPairs.filter(r=>r.positions.includes(position)&&
   typeof r.branches==='string'&&r.branches.length===2&&
   r.branches[r.positions.indexOf('day')]===proof.dayBranch&&
   r.branches[r.positions.indexOf(position)]===proof.yearBranch);
  return rows.length===proof.secondary.length&&
    proof.secondary.every(type=>rows.filter(r=>r.type===type).length===1);
 });
 const repeat=repeatedPositions.length?
   ' 태어난 '+repeatedPositions.map(p=>POS[p]).join('·')+'의 아래 글자도 양을 나타냅니다. 태어난 날과 '+
   (repeatedPositions.length===1?'그 '+POS[repeatedPositions[0]]:'각 위치')+
   ' 사이에 같은 '+count+' 분류가 이미 있어 2027년에 새로 생긴 관계 종류라고 보지 않습니다.':'';
 const limit='어느 관계가 더 강한지, 실제 갈등이나 만남·이별이 일어날지는 이 표만으로 판단하지 않습니다.';
 return {title:'2027년 풀이의 의미와 한계',keyJudgment:'이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.',label:'태어난 날과 2027년의 글자',text:intro+overlap+repeat+' '+limit,
  interpretation:'태어난 날과 2027년의 두 글자에서 계산된 '+count+' 부수 관계를 다른 관계 종류와 구별합니다.',
  condition:proof.computedCondition,limit};
}
// Optional source-qualified observations must not be promised as if they
// were necessarily present, and a headline must not contradict exact body.
const NEUTRAL_HEADER=Object.freeze({title:'2027년 풀이의 의미와 한계',keyJudgment:'이 해의 계산으로 전통적인 해석 범위를 확인하되 실제로 일어날 일을 단정하지 않습니다.'});
function canonicalHeader(topics){
 return canonicalReader(topics?.impact?.sourceOwnedAnnualDayContext)||
  (topics?.new_triad?.sourceOwnedAnnualTriad||topics?.root_contrast?.sourceOwnedAnnualRootContrast?NEUTRAL_HEADER:null);
}
module.exports={build,canonicalReader,canonicalHeader};
