'use strict';
// Exact ordinary source-owned reader authoring; never edits archived reports.
const eq=require('node:util').isDeepStrictEqual;
const copies=require('./report-native-domain-reader-copy.json');
const specs={
 money:{topic:'earning',flag:'paidNativeEarningReader',key:'sourceOwnedNativeEarningReader',kind:'verified-native-earning-reader-v1',helper:require('./report-money-earning-reader-v2')},
 career:{topic:'workstyle',flag:'paidNativeWorkstyleReader',key:'sourceOwnedNativeWorkstyleReader',kind:'verified-native-workstyle-reader-v1',helper:require('./report-career-workstyle-reader-v2')}
};
function scope(p,id){
 return p?.stage==='body'&&(Object.getPrototypeOf(p)===Object.prototype||Object.getPrototypeOf(p)===null)&&
  (eq(p.requestedSections,[id])||eq(p.requestedSections,['money','career']))&&
  !Reflect.ownKeys(p).some(k=>typeof k==='string'&&/^qa.*Preview$/.test(k))&&
  !('paidNativeMbtiDimensions' in p)&&!('paidNativeBuyerSynthesis' in p)&&
  !('paidCoreDepthV2' in p&&p.paidCoreDepthV2!==false)&&
  !!p.facts?.calculationInput&&require('./report-calculation-integrity').verify(p.facts).pass;
}
function enabled(p,id){
 const flag=specs[id].flag;
 if(!p||!(flag in p))return false;
 if(!Object.hasOwn(p,flag)||p[flag]!==true||!scope(p,id))throw Error('NATIVE_DOMAIN_READER_SCOPE_UNVERIFIED:'+id);
 return true;
}
function build(packet,task,source,id){
 const spec=specs[id],proof=spec.helper.build(packet,task,source);if(!proof)return null;
 const roles=task.sourceOwnedInterpretiveThesis.sourceRoles.map(r=>r.tenGod).join('/');
 const variant=copies[id+'.'+spec.topic]?.[roles];if(!variant)throw Error('NATIVE_DOMAIN_READER_ROLE_DRIFT');
 const groups=proof.text.split('\n\n');if(groups[0]!==proof.interpretation)throw Error('NATIVE_DOMAIN_READER_PROSE_DRIFT');
 const labels={year:'태어난 해',month:'태어난 달',day:'태어난 날',hour:'태어난 시간'};
 const position=r=>{const [,pillar,layer]=r.ref.split('.');return labels[pillar]+(layer==='stem'?'의 윗글자':'의 아랫글자에 담긴 한 글자');};
 const [first,second]=task.sourceOwnedInterpretiveThesis.sourceRoles.map(position);
 const interpretation=variant.opening+' '+variant.source.replace('{first}',first).replace('{second}',first===second?'같은 곳의 다른 글자':second);
 // Keep exact positional attribution in the internal interpretation while
 // the reader starts with the role-specific, directional meaning.
 groups[0]=variant.readerFirst;groups[1]=variant.scene;
 if(!variant.readerFirst)throw Error('NATIVE_DOMAIN_READER_EDITORIAL_DRIFT');
 if(id==='career'&&roles==='정인/식신')groups[1]+=' 반대로 합계만 맞아 보여도 어떤 날짜나 항목의 영수증을 포함했는지는 별도로 살펴야 합니다.';
 if(id==='career'&&roles==='정인/상관')groups[1]='예를 들어 예약 전화 받는 일을 맡았는데 기존의 두 번 확인하는 절차를 한 번으로 줄이자고 했다고 해 봅시다. 그동안 두 번째 확인에서 인원이나 날짜 오류를 막았다면 새 방법에서도 같은 오류를 놓치지 않는지 살펴야 합니다. 기존 절차를 정확히 알고 있어도 새 방식이 더 낫다고 볼 수는 없습니다. 반대로 접수 속도만 빨라졌다고 해서 이전에 걸러 내던 오류가 사라진 것은 아니므로 두 방식을 같은 조건에서 비교해 볼 수 있습니다.';
 if(id==='career'&&roles==='편인/상관')groups[1]=groups[1].replace('시험 결과가 좋아 보여도','반대로 시험 결과가 좋아 보여도');
 // Retain the full original classical position/season/strength scope in
 // basis.limit. Reader prose explains only the supported directional meaning
 // and its limits, no new astrological priority or financial prediction.
 if(id==='money'){
  if(proof.classic)groups[2]='사주표에 있는 일부 글자의 관계만 살펴본 풀이입니다. 태어난 달의 전체 구성과 글자마다 미치는 영향은 여기서 판단하지 않았습니다.';
  groups[groups.length-1]='실제로 수입이나 재산이 늘지, 거래가 성공할지, 어느 쪽의 영향이 더 큰지는 이 풀이만으로 알 수 없습니다.';
 }else groups[groups.length-1]='실제 업무 능력이나 직장 성과, 입사·승진 여부를 판단하는 풀이는 아닙니다. 두 뜻 중 어느 쪽이 더 강한지도 정하지 않습니다.';
 return Object.freeze({...proof,kind:spec.kind,label:variant.label,interpretation,text:groups.join('\n\n')});
}
function qualify(p,id){
 const spec=specs[id];
 if(!p||spec.flag in p||!scope(p,id))return false;
 const canonical=require('./report-generation-request').compile(p);
 const task=canonical.task?.chapters?.[id]?.topics?.[spec.topic];
 return !!(task?.sourceOwnedInterpretiveThesis&&build(p.facts,task,canonical.source,id));
}
module.exports={specs,enabled,build,qualify};
