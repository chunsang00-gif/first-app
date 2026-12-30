'use strict';
// Exact ordinary single-source relationship reader. Existing symbolic roles,
// permitted topics and traditional limits remain unchanged, not paid-value evidence.
const eq=require('node:util').isDeepStrictEqual,req=require;
const F=req('./report-facts-node'),G=req('./report-analysis-guidance'),B=req('./report-paid-interpretive-bridge'),bindings=req('./report-fact-bindings'),harmony=req('./report-paid-natal-day-harmony'),legacy=req('./report-paid-natal-day-clash');
const FLAG='paidNativeRelationshipSingletonReader',KEY='sourceOwnedNativeRelationshipSingletonReader',ID='relationship';
const variants={
 '편인':{ref:'natal.day.hidden.辛',header:'같은 뜻으로 이해하고 함께 준비하기',key:'상대의 말을 이해했다고 해서 맡을 일이 정해지는 것은 아닙니다.',label:'상대가 전한 낯선 말을 이해하기',body:[
  '가까운 사람이 전한 말에 익숙하지 않은 표현이 있다면, 내가 이해한 뜻과 상대가 전하려던 뜻은 다를 수 있습니다. 태어난 날의 전통 사주 풀이에서는 낯선 내용을 스스로 이해하고 다시 해석하는 데 주목합니다.',
  '예를 들어 가족이 오래된 사진을 모아 앨범을 만들자고 하고, 사진마다 쓰인 낯선 약어의 뜻을 서로 다르게 알고 있다고 해 봅시다. 뜻을 짐작해 바로 분류하기보다는 어떤 날짜나 장소를 가리키는지 물어볼 수 있습니다. 표현의 뜻을 확인했다면 그 사진을 어디에 넣을지 의논하기 쉬워집니다.',
  '이는 낯선 말을 이해하는 경우를 설명한 예입니다. 실제 상대의 마음을 알아낸 것은 아닙니다.'
 ].join('\n\n'),coordination:{label:'함께 만들 때 구체적으로 나눌 일',body:[
   '말의 뜻을 이해하는 것과 함께 맡을 일을 나누는 일은 별개의 문제입니다. 이 사주표에서는 태어난 날과 해의 글자 사이에 전통적인 짝 관계가 한 쌍 확인됩니다. 다른 자리와 겹치지 않아 이 한 쌍만 따로 풀이했습니다.',
   '앞의 사진 앨범을 예로 들면 한 사람은 사진의 이름과 날짜를 정리하고 다른 사람은 사진의 순서를 정할 수 있습니다. 어느 사진을 넘기고 어떤 순서로 정리할지 서로 알지 못하면 각자 열심히 준비해도 앨범을 함께 완성하기 어렵습니다. 약어의 뜻을 확인하는 것만으로 이런 역할 분담까지 정해지는 것은 아닙니다.',
   '이 짝 관계로 실제 상대와 얼마나 잘 맞는지, 결혼할지, 사주 글자의 성질이 바뀌는지는 알 수 없습니다.'
 ].join('\n\n')}},
 '편재':{ref:'natal.day.hidden.乙',header:'함께할 때 필요한 것을 마련하기',key:'필요한 물건을 구할 방법과 실제로 준비된 물건은 다릅니다.',label:'함께할 활동에 필요한 물품',body:[
   '가까운 사람과 함께할 일이 생겼을 때 무엇을 빌릴 수 있고 무엇을 각자 마련해야 하는지 살펴보는 풀이입니다. 태어난 날의 전통 사주 풀이에서는 필요한 물건이나 도움을 밖에서 마련하는 일에 주목합니다.',
   '예를 들어 친구와 같이 책을 읽기로 했는데 한 사람만 그 책을 가지고 있다고 해 봅시다. 도서관에 같은 책이 있다면 빌릴 수 있는 날짜를 알아볼 수 있고, 이미 가진 책을 같이 본다면 언제 서로 넘겨줄지도 정해야 합니다. 책을 구할 방법이 있다고 해서 둘 다 같은 날 읽을 수 있는 것은 아닙니다.',
   '이 이야기는 함께할 활동을 준비하는 예입니다. 실제로 얼마나 베푸는 사람인지, 상대가 어떤 마음인지 판단한 것은 아닙니다.'
 ].join('\n\n')},
 '정재':{ref:'natal.day.hidden.癸',header:'공동으로 부담하던 비용이 달라질 때',key:'한 사람이 이용을 그만둔다면 남은 비용을 누가 낼지도 새로 정해야 합니다.',label:'함께 내던 비용과 이용 조건의 변경',body:[
   '가족처럼 가까운 사이에도 같이 내기로 한 비용이 있을 수 있습니다. 태어난 날의 전통 사주 풀이에서는 정기적으로 관리해야 하는 비용과 수고에 주목합니다.',
   '예를 들어 가족끼리 매달 돈을 나눠 내며 자료를 구독하기로 했다고 해 봅시다. 그중 한 사람이 다음 달부터 이용하지 않기로 했다면 남은 사람은 구독을 계속할지, 남은 비용을 어떻게 나눌지 결정해야 합니다. 한 사람이 이용을 그만두기로 했다고 이미 결제한 기간의 비용이나 다음 결제의 부담이 저절로 바뀌지는 않습니다.',
   '이는 함께 내는 비용을 관리하는 가상의 예입니다. 실제 가족의 지출 방식이나 관계가 어떠한지는 알 수 없습니다.'
 ].join('\n\n')}
};
const expressionRefs=Object.freeze({'편인':['natal.year.hidden.乙','natal.hour.hidden.乙'],'편재':['natal.month.hidden.壬'],'정재':['natal.hour.hidden.辛']});
const expressionRole=Object.freeze({'편인':'식신','편재':'상관','정재':'상관'});
function scope(p){
 return p?.stage==='body'&&(Object.getPrototypeOf(p)===Object.prototype||Object.getPrototypeOf(p)===null)&&
  eq(p.requestedSections,[ID])&&Object.hasOwn(p,'paidCompactDomainContext')&&p.paidCompactDomainContext===true&&
  !Reflect.ownKeys(p).some(k=>typeof k==='string'&&(/^qa.*Preview$/.test(k)||(/^paidNative/.test(k)&&k!==FLAG)))&&
  !('paidCoreDepthV2'in p&&p.paidCoreDepthV2!==false)&&!!p.facts?.calculationInput&&
  req('./report-calculation-integrity').verify(p.facts).pass;
}
function enabled(p){
 if(!p||!(FLAG in p))return false;
 if(!Object.hasOwn(p,FLAG)||p[FLAG]!==true||!scope(p))throw Error('NATIVE_RELATIONSHIP_SINGLETON_SCOPE');
 return true;
}
function rowProof(row,sourceRefs,basis){
 return Object.freeze({kind:'verified-native-relationship-singleton-row-v1',sourceRefs:Object.freeze([...sourceRefs]),label:row.label,text:row.body,...basis,additionalPaidTopic:false,realRelationshipObserved:false,relationshipOutcomePredicted:false,traditionalPrioritySelected:false});
}
function build(prompt,chapter,source){
 if(!scope(prompt)||!chapter||chapter.anchor!=='closeness'||!source)return null;
 const packet=prompt.facts,actual=F.build(packet.calculationInput,packet.targetYear.year);
 if(actual.status!=='ready'||!['calculationInput','person','chart','targetYear','facts'].every(k=>eq(actual[k],packet[k])))throw Error('NATIVE_RELATIONSHIP_SINGLETON_CALCULATION');
 const topic=chapter.topics?.closeness,single=topic?.sourceOwnedSingleReading;
 if(!single||topic.sourceOwnedInterpretiveThesis||topic.sourceOwnedClosenessTriad||topic.sourceOwnedNativeRelationshipPairReader)return null;
 const role=single.source?.tenGod,row=Object.hasOwn(variants,role)?variants[role]:null;
 if(!row||single.source.ref!==row.ref)return null;
 const plan=G.preflight(actual).relationship?.topicTasks,ledger=bindings.build(actual);
 if(!plan||!eq(topic.allowedSourceRefs,[row.ref])||!eq(plan.closeness.allowedSourceRefs,[row.ref])||topic.mode!=='use-primary'||topic.mode!==plan.closeness.mode||
    single.kind!=='paid-single-source-reader-thesis-v1'||single.topic!==ID+'.closeness'||single.uniqueSubtypeCount!==1||
    single.claimedRealWorldOutcome!==false||single.traditionalPriorityAssessed!==false||single.missingCounterpartInferred!==false||
    !eq(single.sourcePlacements,[single.source])||!eq(single,B.buildSingle({chapterId:ID,topicId:'closeness',topic})))throw Error('NATIVE_RELATIONSHIP_SINGLETON_SINGLE_PROOF');
 const canonicalRef=ref=>ledger.find(r=>r.id===ref);
 const sameRef=(ref,citable)=>{const orig=canonicalRef(ref);return !!orig&&eq(source[ref],orig)&&['id','position','layer','stem','tenGod','traditionalMeaning'].every(k=>orig[k]===citable?.[k]);};
 const direct=topic.citableFacts?.filter(r=>r.id.startsWith('natal.'));
 if(direct?.length!==1||!sameRef(row.ref,direct[0])||!['position','layer','stem','tenGod','traditionalMeaning'].every(k=>single.source[k]===direct[0][k]))throw Error('NATIVE_RELATIONSHIP_SINGLETON_LEDGER');
 const expression=chapter.topics.expression,refs=expressionRefs[role],exRoles=expression?.citableFacts?.filter(r=>r.id.startsWith('natal.'));
 if(!eq(plan.expression.allowedSourceRefs,refs)||plan.expression.mode!=='use-primary')return null;
 if(expression.mode!==plan.expression.mode||!eq(expression.allowedSourceRefs,refs)||exRoles?.length!==refs.length||
    expression.sourceOwnedExpressionReader||expression.sourceOwnedNativeRelationshipExpressionReader||
    refs.some((ref,i)=>!sameRef(ref,exRoles[i])||exRoles[i].tenGod!==expressionRole[role])||
    !eq(expression.sourceOwnedSingleReading,B.buildSingle({chapterId:ID,topicId:'expression',topic:expression})))throw Error('NATIVE_RELATIONSHIP_SINGLETON_EXPRESSION_DRIFT');
 if(plan.conflict.mode!=='state-limits')return null;
 if(chapter.topics.conflict.mode!=='state-limits'||!eq(chapter.topics.conflict.allowedSourceRefs,[]))throw Error('NATIVE_RELATIONSHIP_SINGLETON_CONFLICT_DRIFT');
 const oneSourceBasis={
  편인:{interpretation:'태어난 날의 한 가지 전통 분류에서 낯선 말을 스스로 이해하고 다시 해석하는 뜻을 읽습니다.',condition:'가상의 사진 앨범 준비에서 낯선 표현의 뜻을 확인하는 경우입니다.'},
  편재:{interpretation:'태어난 날의 한 가지 전통 분류에서 필요한 물품이나 도움을 밖에서 마련하는 뜻을 읽습니다.',condition:'가상의 공동 독서 활동에서 책을 마련하는 방법을 알아보는 경우입니다.'},
  정재:{interpretation:'태어난 날의 한 가지 전통 분류에서 반복해서 드는 비용을 관리하는 뜻을 읽습니다.',condition:'가상의 가족 공동 구독에서 이용을 중단하는 사람의 비용 부담을 살피는 경우입니다.'}
 };
 const rows={closeness:rowProof(row,[row.ref],{...oneSourceBasis[role],limit:'실제 사건을 예측하지 않습니다.'})};
 const coord=chapter.topics.coordination;
 if(row.coordination){
  const old=harmony.candidate(actual);
  if(!old||old.pair!=='酉·辰'||old.otherPosition!=='year'||old.transformationConfirmed!==false||old.guaranteedHarmony!==false||old.relationshipOutcomeObserved!==false||old.chosenStrength!==false||
     plan.coordination.mode!=='use-primary'||!eq(plan.coordination.allowedSourceRefs,old.sourceRefs))return null;
  const fixed=harmony.canonicalReader(actual,old);
  if(!fixed||coord.mode!==plan.coordination.mode||!eq(coord.allowedSourceRefs,old.sourceRefs)||!eq(coord.sourceOwnedDayHarmony,old)||
     !eq(source[harmony.SOURCE],actual.facts.natalBranchRelations))throw Error('NATIVE_RELATIONSHIP_SINGLETON_HARMONY_DRIFT');
  rows.coordination=rowProof(row.coordination,old.sourceRefs,{interpretation:fixed.interpretation,condition:fixed.condition,limit:fixed.limit});
 }else{
  if(plan.coordination.mode!=='state-limits')return null;
  if(coord.mode!==plan.coordination.mode||!eq(coord.allowedSourceRefs,[])||coord.sourceOwnedDayHarmony)throw Error('NATIVE_RELATIONSHIP_SINGLETON_COORD_DRIFT');
 }
 return Object.freeze({kind:'verified-native-relationship-singleton-reader-v1',title:row.header,keyJudgment:row.key,rows:Object.freeze(rows),additionalPaidTopic:false,realRelationshipObserved:false,relationshipOutcomePredicted:false,traditionalPrioritySelected:false});
}
function qualify(p){
 if(!p||FLAG in p||!scope(p))return false;
 const c=req('./report-generation-request').compile(p),ch=c.task?.chapters?.[ID];
 return !!build(p,ch,c.source);
}
function effective(prompt,chapter,source){
 const on=enabled(prompt),marked=chapter&&KEY in chapter;
 if(!on){if(marked)throw Error('NATIVE_RELATIONSHIP_SINGLETON_MARKER_SCOPE');return legacy.canonicalHeader(chapter?.topics);}
 const fresh=build(prompt,chapter,source);
 if(!fresh||!marked||!Object.hasOwn(chapter,KEY)||!eq(fresh,chapter[KEY]))throw Error('NATIVE_RELATIONSHIP_SINGLETON_PROOF_DRIFT');
 return {title:fresh.title,keyJudgment:fresh.keyJudgment};
}
function assertRows(prompt,compiled,sections){
 if(!enabled(prompt))return;
 const chapter=compiled.task?.chapters?.[ID],head=effective(prompt,chapter,compiled.source),proof=chapter[KEY],s=sections.find(x=>x.id===ID);
 if(!s||s.title!==head.title||s.keyJudgment!==head.keyJudgment||!Array.isArray(s.bodyTopics)||!s.bodyTopics.includes('closeness'))throw Error('NATIVE_RELATIONSHIP_SINGLETON_HEADER_DRIFT');
 for(const [topic,row] of Object.entries(proof.rows)){
  const i=s.bodyTopics.indexOf(topic);if(i<0&&topic==='coordination'){if(s.evidence.some(e=>e.startsWith(topic+': '))||req('./report-source-ledger').usedPaths(s,topic).length)throw Error('NATIVE_RELATIONSHIP_SINGLETON_STALE_COORDINATION');continue;}
  if(i<0||s.bodyTopics.filter(x=>x===topic).length!==1||s.body[i]!==row.text||s.bodyLabels[i]!==row.label||
     !eq(req('./report-source-ledger').usedPaths(s,topic),row.sourceRefs))throw Error('NATIVE_RELATIONSHIP_SINGLETON_ROW_DRIFT');
  const refs=row.sourceRefs.map(ref=>{const a=compiled.source[ref];return ref+(a?.tenGod?' ('+a.position+' '+a.stem+' '+a.tenGod+')':'');});
  const expected=topic+': '+refs.join('; ')+' / 해석: '+row.interpretation+' / 조건: '+row.condition+' / 한계: '+row.limit;
  if(!eq(s.evidence.filter(e=>e.startsWith(topic+': ')),[expected]))throw Error('NATIVE_RELATIONSHIP_SINGLETON_BASIS_DRIFT');
 }
}
module.exports={FLAG,KEY,enabled,build,qualify,effective,assertRows};
