'use strict';
// Marked offline STRUCTURAL comparison only. No signature/authentication,
// purchaser entitlement or verified observed behavior. Node and browser
// use identical deterministic row grammar, legal-pillar and receipt proof.
(function(root){
 const KIND='marked-reflection-dev-structural-v2',VERSION='mbti-training-reflection-v1-dev',
 REFS=Object.freeze(['natal.month.hidden.戊','natal.month.stem','person.mbti']);
 const own=(o,k)=>Object.hasOwn(o,k);
 const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>{const d=Object.getOwnPropertyDescriptor(o,k);return d?.enumerable&&own(d,'value');});
 const answer=x=>exact(x,['procedure','understanding'])&&['known','unclear'].includes(x.procedure)&&['own','help'].includes(x.understanding);
 function validContext(t){return exact(t,['commonTiming','first','second'])&&['fixed','open'].includes(t.commonTiming)&&answer(t.first)&&answer(t.second);}
 function validChart(chart){
  const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥',keys=['year','month','day','hour'],hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  if(!exact(chart,keys)||!keys.every(k=>typeof chart[k]==='string'&&chart[k].length===2&&stems.includes(chart[k][0])&&branches.includes(chart[k][1])&&stems.indexOf(chart[k][0])%2===branches.indexOf(chart[k][1])%2))return false;
  if(stems.indexOf(chart.month[0])!==((stems.indexOf(chart.year[0])%5)*2+2+(branches.indexOf(chart.month[1])-2+12)%12)%10||stems.indexOf(chart.hour[0])!==((stems.indexOf(chart.day[0])%5)*2+branches.indexOf(chart.hour[1]))%10)return false;
  const day=stems.indexOf(chart.day[0]),role=stem=>{const i=stems.indexOf(stem);return (i%2===day%2?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[(Math.floor(i/2)-Math.floor(day/2)+5)%5];};
  return chart.month[0]==='辛'&&hidden[chart.month[1]].includes('戊')&&hidden[chart.month[1]][0]!=='戊'&&chart.year[0]!=='戊'&&chart.hour[0]!=='戊'&&role('戊')==='정관'&&role('辛')==='편인';
 }
 // Deterministic canonical JSON and synchronous SHA256, tested against Node
 // crypto known vectors. A digest asserts consistency, never authenticity.
 function stable(x){
  if(Array.isArray(x))return '['+x.map(stable).join(',')+']';
  if(x&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join(',')+'}';
  const s=JSON.stringify(x);if(typeof s!=='string')throw Error('invalid digest data');return s;
 }
 function sha256(s){
  const bytes=unescape(encodeURIComponent(s)),w=[],H=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225],K=[];
  for(let n=2;K.length<64;n++){if(Array.from({length:Math.floor(Math.sqrt(n))-1},(_,i)=>i+2).some(i=>n%i===0))continue;K.push(Math.floor((Math.cbrt(n)%1)*4294967296)>>>0);}
  for(let i=0;i<bytes.length;i++)w[i>>2]=(w[i>>2]||0)|(bytes.charCodeAt(i)<<(24-(i%4)*8));
  w[bytes.length>>2]=(w[bytes.length>>2]||0)|(0x80<<(24-(bytes.length%4)*8));
  const last=(((bytes.length+8)>>6)+1)*16;w[last-2]=Math.floor(bytes.length/0x20000000);w[last-1]=(bytes.length*8)>>>0;
  const R=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let i=0;i<last;i+=16){const W=[];for(let j=0;j<64;j++){
   if(j<16)W[j]=w[i+j]||0;else{const a=W[j-15],b=W[j-2];W[j]=(W[j-16]+(R(a,7)^R(a,18)^(a>>>3))+W[j-7]+(R(b,17)^R(b,19)^(b>>>10)))|0;}
  }
  let [a,b,c,d,e,f,g,h]=H;
  for(let j=0;j<64;j++){const t1=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[j]+W[j])|0,t2=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))|0;[h,g,f,e,d,c,b,a]=[g,f,e,(d+t1)|0,c,b,a,(t1+t2)|0];}
  [a,b,c,d,e,f,g,h].forEach((x,k)=>H[k]=(H[k]+x)|0);
  }
  return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
 }
 const digest=x=>sha256(stable(x));
function row(type,t){
 if(!validContext(t)||typeof type!=='string'||!(/^[EI][SN][TF][JP]$/).test(type))return null;
 const phrase=(x)=>x.procedure==='known'?'지켜야 할 절차를 알고 있었고':'절차 중 모르는 부분이 있었고';
 const understood=x=>x.understanding==='own'?'자료의 뜻은 직접 이해했다고':'자료를 이해하려면 추가 설명이 필요했다고';
 const timing=t.commonTiming==='fixed'?'처음부터 일정을 정했다고':'일정을 정할 여지를 남겨 두었다고';
 const pref=type[3]==='P'?'선택할 여지를 남기는 쪽':'일정을 미리 정하는 쪽';
 const sameProcedure=t.first.procedure===t.second.procedure,sameUnderstanding=t.first.understanding===t.second.understanding;
 const conclusion=!sameProcedure&&!sameUnderstanding?'일정 선택은 같았지만, 절차를 알고 있던 정도와 자료를 이해한 방식은 달랐습니다.':sameProcedure&&sameUnderstanding?'일정 선택과 절차를 알고 있던 정도, 자료를 이해한 방식이 같았다고 답하셨습니다.':sameProcedure?'일정 선택과 절차를 알고 있던 정도는 같았고 자료를 이해한 방식은 달랐습니다.':'일정 선택과 자료를 이해한 방식은 같았고 절차를 알고 있던 정도는 달랐습니다.';
 return {label:'정해진 기준과 스스로 이해할 내용',
  text:'태어난 달의 전통 사주 풀이에서는 지켜야 할 역할과 규칙을 살피는 뜻이 낯선 내용을 스스로 이해하는 뜻을 뒷받침하는 관계로 놓입니다. 이 관계 때문에 두 내용을 함께 살펴봅니다. 예를 들어 교육을 받기 전 반드시 따라야 할 절차가 무엇인지 확인하는 일과, 자료를 읽고 그 절차의 이유까지 스스로 이해하는 일은 구별할 수 있습니다. 전통 풀이의 연결이 두 가지 능력이나 실제 학습 효과를 뜻하지는 않습니다.\n\n입력하신 '+type+'의 '+type[3]+'는 '+pref+'을 선호한다는 뜻입니다. 그런데 기억하신 두 교육에서는 모두 '+timing+' 답하셨습니다. 첫 교육에서는 '+phrase(t.first)+' '+understood(t.first)+' 하셨습니다. 두 번째 교육에서는 '+phrase(t.second)+' '+understood(t.second)+' 답했습니다.\n\n'+conclusion+' 사주나 MBTI가 이 경험의 원인이었는지, 실제 학습 능력이 어떤지는 확인할 수 없습니다.',
  basis:{refs:REFS.slice(),interpretation:'출생월 안쪽의 정해진 역할과 규칙을 살피는 뜻이 겉의 독립적인 이해와 배움을 살피는 뜻을 뒷받침하는 전통 관계입니다. 입력한 MBTI 선호는 별개입니다.',condition:'같은 일정 조건에서 두 교육의 절차 이해와 자료 이해를 사용자가 직접 답한 경우에만 비교합니다.',limit:'전통 계산과 본인 기억을 분리하며 성격, 능력, 실제 행동의 원인이나 결과를 확인하지 않습니다.'}};
}
 function expectedEvidence(r){return 'difference: natal.month.hidden.戊 (월지 戊 정관); natal.month.stem (월간 辛 편인); person.mbti / 해석: '+r.basis.interpretation+' / 조건: '+r.basis.condition+' / 한계: '+r.basis.limit;}
 function binding(report,groups,ctx){
  const byId=id=>report.sections.find(s=>s.id===id);
  const priorDeliveredSectionDigests=groups.map(ids=>digest({ids,sections:ids.map(byId)}));
  return {priorDeliveredSectionDigests,markerIdentity:digest({kind:KIND,sourceVersion:VERSION,chart:report.meta.chart,targetYear:report.meta.targetYear,mbti:report.meta.mbti,groups,context:ctx,sections:report.sections,priorDeliveredSectionDigests})};
 }
 function check(report,contract){
  try{
   const a=contract.reflectionAdmission,t=a?.context;
   if(report.meta.versions.reflectionAdmission!==KIND||!exact(a,['kind','sourceVersion','topicId','sourceRefs','markerIdentity','priorDeliveredSectionDigests','priorBatchChapterIds','context','additionalStructuralTopicCount','observedBehaviorVerified','independentPaidValueApproved','saleApproved','authenticatedPaidReceipt'])||a.kind!==KIND||a.sourceVersion!==VERSION||a.topicId!=='mbti_contradiction.difference'||stable(a.sourceRefs)!==stable(REFS)||a.additionalStructuralTopicCount!==1||a.observedBehaviorVerified!==false||a.independentPaidValueApproved!==false||a.saleApproved!==false||a.authenticatedPaidReceipt!==false||
    !validContext(t)||!validChart(report.meta.chart)||report.meta.targetYear!==2027)return false;
   const expectedGroups=[['saju_core'],['decision','stress'],['money','career'],['relationship','integrated_judgment'],['year_2027','year_2027_money'],['year_2027_career','year_2027_relationship']].map(g=>g.filter(id=>contract.plannedIds.includes(id))).filter(g=>g.length);
   if(stable(a.priorBatchChapterIds)!==stable(expectedGroups)||expectedGroups.length>5)return false;
   const s=report.sections.find(x=>x.id==='mbti_contradiction'),i=s?.bodyTopics?.indexOf('difference'),r=row(report.meta.mbti,t),planned=contract.chapters.find(x=>x.id==='mbti_contradiction');
   if(!r||i<0||!planned?.allowedTopicIds?.includes('difference')||!planned.deliveredTopicIds.includes('difference')||s.bodyLabels[i]!==r.label||s.body[i]!==r.text||s.evidence[i]!==expectedEvidence(r))return false;
   // No other retained paragraph may claim the hidden source.
   for(const ch of report.sections)for(let j=0;j<ch.bodyTopics.length;j++)if(!(ch.id==='mbti_contradiction'&&ch.bodyTopics[j]==='difference')&&ch.evidence[j]?.split(' / 해석: ')[0].includes(REFS[0]))return false;
   const b=binding(report,expectedGroups,t);return a.markerIdentity===b.markerIdentity&&stable(a.priorDeliveredSectionDigests)===stable(b.priorDeliveredSectionDigests);
  }catch{return false;}
 }
 const api=Object.freeze({KIND,VERSION,REFS,row,validChart,validContext,expectedEvidence,digest,sha256,binding,check});
 if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.REPORT_MBTI_REFLECTION_RECEIPT_PROOF=api;
})(typeof window==='object'?window:null);
