'use strict';
// New normal-writer display authoring overlay, after source candidate validation
// but before dedicated strict normal row compile/decode. Never used for adaptive,
// historical/private, purchased, or provider output. No source/evidence changes.
const eq=require('node:util').isDeepStrictEqual,isProxy=require('node:util').types.isProxy,C=require('node:crypto'),F=require('./report-facts-node'),I=require('./report-calculation-integrity'),B=require('./report-fact-bindings'),Edge=require('./report-paid-interpretive-bridge'),Reader=require('./report-reader-policy'),Career=require('./report-paid-career-decade-reading'),Source=require('./report-full35-normal-source-rows-v3'),Mbti=require('./qa-mbti-current-reference-natural-v81');
const ids=Object.freeze(['decision.approach','career.change','mbti_contradiction.difference']),h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const decisionRefs=['natal.month.hidden.丙','natal.hour.hidden.辛','natal.year.hidden.壬'];
const decisionText='매달 모임 안내문을 만드는 두 방법을 비교한다고 가정해 봅시다. 한 방법은 시험본이 글자 크기와 필수 내용 기준에 맞았지만 다음 달에도 같은 시간과 도구를 쓸 수 있을지는 모를 수 있습니다. 다른 방법은 매달 필요한 시간과 도구를 마련했지만 시험본이 기준에 맞을지는 아직 모를 수 있습니다. 결과를 한 번 확인한 것과 그 일을 다시 할 여건을 마련한 것은 다른 정보입니다.\n\n출생표에서는 배운 지침이 결과물을 만드는 방식에 제한을 두고, 결과물을 내놓는 뜻이 꾸준히 쓸 자원을 마련하는 뜻을 뒷받침하는 방향으로 풀이합니다. 앞의 직업·금전 풀이에서 쓴 두 관계를 연결한 질문입니다. 이 가상의 비교에서 어느 방법이 더 좋은지는 정하지 않습니다.';
const decisionBasis={refs:decisionRefs,interpretation:'태어난 달 안쪽의 학습 의미가 결과물의 의미에 제한을 두고, 결과물의 의미가 꾸준한 자원 관리의 의미를 뒷받침하는 전통 계산 방향을 비교했습니다. 앞의 두 풀이에서 쓰인 자료의 재사용입니다.',condition:'같은 안내문을 다른 두 방식으로 반복 제작하는 가상 상황에서 동일한 결과 기준 및 반복할 여건을 비교합니다.',limit:'실제 선택, 결과, 수익, 반복 가능 여부, 성과 또는 능력을 확인하지 않았습니다.'};
function plain(x,seen=new WeakSet(),depth=0){
 if(depth>30)return false;if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return true;
 if(!x||typeof x!=='object'||isProxy(x)||seen.has(x))return false;seen.add(x);let ok;
 if(Array.isArray(x)){const n=Object.getOwnPropertyDescriptor(x,'length');ok=Object.getPrototypeOf(x)===Array.prototype&&n&&n.value<=10000&&Reflect.ownKeys(x).length===n.value+1;for(let i=0;ok&&i<n.value;i++){const d=Object.getOwnPropertyDescriptor(x,String(i));ok=!!d&&d.enumerable&&Object.hasOwn(d,'value')&&plain(d.value,seen,depth+1)}}else ok=Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length<=10000&&Reflect.ownKeys(x).every(k=>{const d=Object.getOwnPropertyDescriptor(x,k);return typeof k==='string'&&d?.enumerable&&Object.hasOwn(d,'value')&&plain(d.value,seen,depth+1)});
 seen.delete(x);return !!ok;
}
function civil(s){
 const a=/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(s);if(!a)return null;
 return Number(a[1])+'년 '+Number(a[2])+'월 '+Number(a[3])+'일 '+Number(a[4])+'시 '+Number(a[5])+'분'+(a[6]==='00'?'':' '+Number(a[6])+'초');
}
function apply(packet,id,raw){try{
 if(!ids.includes(id)||!plain(packet)||!plain(raw)||!I.verify(packet).pass||!eq(packet,F.build(packet.calculationInput,2027))||Object.keys(raw).sort().join(',')!=='basis,label,text'||Object.keys(raw.basis).sort().join(',')!=='condition,interpretation,limit,refs')return null;
 let out;
 if(id==='decision.approach'){
  if(!eq(raw,{label:'한 번 확인한 결과와 반복할 여건',text:decisionText,basis:decisionBasis}))return null;
  const ledger=B.build(packet),bs=decisionRefs.map(ref=>ledger.find(x=>x.id===ref));
  if(!bs.every(Boolean)||!eq(bs.map(x=>x.tenGod),['정인','식신','정재'])||Edge.exactElementRelation(bs[0],bs[1])?.elementalDirection!=='control-on-day'||Edge.exactElementRelation(bs[1],bs[2])?.elementalDirection!=='resource')return null;
  out={...raw,text:raw.text.replace('앞의 직업·금전 풀이에서 쓴 두 관계를 연결한 질문입니다.','이 보고서의 직업·금전 풀이에 쓰인 두 관계를 한 가지 선택 문제에 연결했습니다.')};
 }else if(id==='career.change'){
  const proof=Career.candidate(packet),canonical=Career.canonicalCareerReader(proof),period=Career.canonicalReaderPeriod(proof);
  if(!canonical||!period||!eq(raw,{label:canonical.label,text:canonical.text,basis:{refs:[...proof.sourceRefs],interpretation:canonical.interpretation,condition:proof.computedCondition,limit:canonical.limit}}))return null;
  const start=civil(proof.decadeStartLocal),end=civil(proof.decadeEndLocalExclusive),old='해당 10년 주기('+period+')는 '+proof.targetYear+'년을 포함하는 기간으로, 사주에서 한 해의 시작으로 보는 입춘부터 다음 입춘 직전까지가 모두 들어갑니다.';
  if(!start||!end||raw.text.split(old).length!==2)return null;
  const replacement='이 10년의 풀이 기간은 '+start+'부터 '+end+' 직전까지입니다. '+proof.targetYear+'년 사주 풀이에 해당하는 입춘부터 다음 입춘 직전까지가 이 기간에 온전히 포함됩니다.';
  out={...raw,text:raw.text.replace(old,replacement)};
 }else{
  const baseline=Source.row(packet,id),q=Mbti.plan(packet),s=q?.sourceProof;if(!baseline||!s||!eq(raw,baseline)||!eq(raw.basis.refs,['person.mbti']))return null;
  const type=s.currentInput;if(type!==packet.person.mbti||s.actual!==s.base+s.bonus||![0,7].includes(s.bonus)||s.bonus!==((type[1]==='S'||type[3]==='J')?7:0))return null;
  const pref=type[3]==='P'?'일정을 유연하게 조정하는 쪽을':'일정을 미리 정리하는 쪽을',paras=raw.text.split('\n\n');if(paras.length!==3)return null;
  out={...raw,label:'계획 방식과 계산 참고값은 다릅니다',text:'입력하신 '+type+'에서 '+type[3]+'는 '+pref+' 선호한다는 뜻입니다. 앱의 참고값 '+s.actual+'은 이 선호나 계획 능력을 잰 심리검사 점수가 아니라 정해 둔 방식으로 계산한 숫자입니다.\n\n'+paras[1]+'\n\n'+paras[2]};
 }
 if(Reader.errors([out.label,out.text]).length||!eq(out.basis,raw.basis))return null;
 return {row:out,receipt:{kind:'normal-reader-authoring-overlay-v1',topicId:id,sourceCandidateDigest:h(raw),sourceEvidenceDigest:h(raw.basis),readerRowDigest:h(out),additionalPaidValueApproved:false,actualNormalReportApproved:false}};
 }catch{return null}}
module.exports=Object.freeze({ids,apply});
