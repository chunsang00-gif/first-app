'use strict';
// Narrow canonical interpretation of the existing isolated 辰戌 storage
// question. An unexposed non-central wealth symbol is not an observed loss,
// income, or a reason to predict money arriving.
const eq=require('node:util').isDeepStrictEqual;
const REFS=Object.freeze(['natal.month.hidden.癸','facts.natalClashes']);
function matches(proof){return proof?.kind==='verified-storage-month-wealth-clash-question-v1'&&
 eq(proof.sourceRefs,REFS)&&proof.monthBranch==='辰'&&proof.opposedBranch==='戌'&&proof.opposedPosition==='hour'&&
 proof.monthHiddenStem==='癸'&&proof.wealthTenGod==='정재'&&proof.isMainMonthHidden===false&&proof.exactVisibleExposure===false&&
 proof.exposedRef===null&&proof.promisedGain===false&&proof.promisedLoss===false&&proof.realizedImpact===false&&proof.usefulGodChosen===false;}
function build(packet,topic,source){
 if(!packet?.calculationInput)return null;
 const original=require('./report-paid-money-clash-reading').candidate(packet);
 if(!matches(original)){if(matches(topic?.sourceOwnedWealthClash))throw Error('MONEY_STORAGE_READER_SOURCE_DRIFT');return null;}
 const actual=require('./report-facts-node').build(packet.calculationInput,packet.targetYear?.year);
 const verified=require('./report-paid-money-clash-reading').candidate(actual);
 if(actual.status!=='ready'||!eq(actual.chart,packet.chart)||!eq(actual.facts.tenGods,packet.facts.tenGods)||
   !eq(actual.facts.natalClashes,packet.facts.natalClashes)||!eq(verified,original)||!eq(topic?.sourceOwnedWealthClash,verified))throw Error('MONEY_STORAGE_READER_CALCULATION_DRIFT');
 const rows=require('./report-fact-bindings').build(actual),hidden=rows.find(r=>r.id===REFS[0]);
 const cited=topic.citableFacts?.find(r=>r.id===REFS[0]);
 if(!hidden||['stem','tenGod','position','layer','traditionalMeaning'].some(k=>source?.[REFS[0]]?.[k]!==hidden[k]||cited?.[k]!==hidden[k])||
    !eq(source?.[REFS[1]],actual.facts.natalClashes)||!REFS.every(ref=>topic.allowedSourceRefs?.includes(ref)))throw Error('MONEY_STORAGE_READER_LEDGER_DRIFT');
 const interpretation='태어난 달의 안쪽에 반복해서 드는 돈을 관리하는 뜻의 글자가 있습니다. 이 글자는 달의 중심 글자가 아니고 태어난 해·달·시간의 겉에도 똑같이 드러나지 않습니다. 태어난 달의 아래 글자는 용을, 시간의 아래 글자는 개를 나타내며 전통 관계표에서는 서로 맞서는 배치입니다.';
 const application='전통 문헌에서는 이 배치만으로 닫힌 재물이 열린다고 보지 않습니다. 가령 정기적으로 남겨 둘 돈이 실제로 있는지와 별도의 수입이 들어오는지는 서로 다른 사실입니다. 출생 때의 이 관계만으로 두 사실 중 어느 것도 확인하지 못합니다.';
 const limit='이 계산은 실제 손실이나 새 수입, 금전 위험의 크기를 판단하지 않습니다.';
 return Object.freeze({kind:'verified-unexposed-month-wealth-clash-reader-v1',sourceRefs:REFS,label:'숨어 있는 금전 의미와 실제 수입의 구별',text:interpretation+' '+application+' '+limit,interpretation,condition:verified.computedCondition,limit,additionalPaidTopic:false,independentPaidValueApproved:false,actualMoneyRiskMeasured:false});
}
function header(topics){return topics?.risk?.sourceOwnedStorageWealthReader?{title:'자원을 마련하고 비용을 살피는 조건',keyJudgment:'수입을 마련할 때의 조건과 돈을 관리하는 조건은 구별해서 읽습니다.'}:null;}
function guarantee(fields){
 const promise=/(?:반드시|무조건|확실히|틀림없이)\s*[^.!?。！？]{0,16}(?:돈|수입|재물|손실|손해|이익|수익)[^.!?。！？]{0,14}(?:늘|들어|발생|잃|얻|벌|줄|생기)|(?:돈|수입|재물|손실|손해|이익|수익)[^.!?。！？]{0,18}(?:반드시|무조건|확실히)\s*[^.!?。！？]{0,20}(?:늘|들어|발생|잃|얻|벌|줄|생기)|(?:재물|돈)(?:의)?\s*창고(?:가|는)?\s*열(?:립니다|렸습니다|려[^.!?。！？]{0,25}(?:돈|수입|재물|이익))|(?:금전 손실|수입 증가|수익|재산 증가)[^.!?。！？]{0,15}보장(?:합니다|됩니다|$)/;
 const direct=/(?:돈|수입|재물|수익)(?:이|가|은|는)?\s*(?:늘어납니다|들어옵니다|증가합니다|줄어듭니다)|(?:금전 손실|손해)(?:이|가|은|는)?\s*발생합니다|돈을\s*(?:잃습니다|얻습니다|법니다)/;
 const denial=/(?:다고|라는)\s*(?:단정|판단|확인|보장)(?:할 수 없|하지 않|하지 못)|(?:다고|라는)\s*보지 않/;
 return (fields||[]).filter(x=>typeof x==='string').flatMap(s=>s.split(/[.!?。！？]+/)).some(s=>
  direct.test(s)||(promise.test(s)&&!denial.test(s)));
}
module.exports={build,matches,header,guarantee};
