'use strict';
// QA-only calculation from explicit reader inputs. This is not saju evidence,
// payment, lending advice, affordability analysis, or a production admission.
const util=require('node:util');
const KIND='qa-same-fund-current-choice-v3';
const SCOPE='confirmed-same-fund-same-decision-nonoverlap';
const keys=['kind','scope','availableWon','retainWon','repayWon','fixedChoice'];
function read(raw){
 if(!raw||typeof raw!=='object'||util.types.isProxy(raw)||Object.getPrototypeOf(raw)!==Object.prototype)return null;
 const ds=Object.getOwnPropertyDescriptors(raw),own=Reflect.ownKeys(ds);
 if(own.length!==keys.length||!keys.every(k=>Object.hasOwn(ds,k)&&ds[k].enumerable&&Object.hasOwn(ds[k],'value')))return null;
 const v=Object.fromEntries(keys.map(k=>[k,ds[k].value]));
 if(v.kind!==KIND||v.scope!==SCOPE)return null;
 if(!['retain','repay','both','neither'].includes(v.fixedChoice))return null;
 for(const k of keys.slice(2,5))if(typeof v[k]!=='string'||! /^(?:0|[1-9][0-9]{0,11})$/.test(v[k]))return null;
 return v;
}
const won=n=>n.toString().replace(/\B(?=(\d{3})+(?!\d))/g,',')+'원';
function calculate(raw){
 const v=read(raw);if(!v)return {status:'HOLD',reason:'EXPLICIT_SAME_FUND_VALUES_REQUIRED',developmentOnly:true,paidValueApproved:false};
 const a=BigInt(v.availableWon),r=BigInt(v.retainWon),p=BigInt(v.repayWon),need=r+p,diff=a-need;
 const state=diff<0n?'shortfall':diff===0n?'exact':'remainder';
 // Only claims about the submitted values, never actual required payment or ability.
 const fixedText={retain:'남겨 둘 돈은 줄일 수 없고, 갚으려는 금액은 조정할 수 있다고 답하셨습니다.',repay:'갚으려는 돈은 줄일 수 없고, 남겨 둘 금액은 조정할 수 있다고 답하셨습니다.',both:'남겨 둘 돈과 갚으려는 돈을 둘 다 줄일 수 없다고 답하셨습니다.',neither:'남겨 둘 금액과 갚으려는 금액을 둘 다 조정할 수 있다고 답하셨습니다.'};
 const insight='이번 결정에서 사용할 수 있다고 입력한 돈은 '+won(a)+'입니다. 남겨 둘 돈 '+won(r)+'과 갚으려는 돈 '+won(p)+'은 서로 겹치지 않는 금액이라고 답하셨습니다. '+fixedText[v.fixedChoice]+' 어느 금액을 줄일 수 있다고 답했는지는 이번 결정의 조건이며, 성격 유형과는 별개의 정보입니다.';
 let tradeoff=state==='shortfall'?'두 조건을 그대로 함께 적용하면 '+won(-diff)+'이 부족합니다.':state==='exact'?'두 조건의 합이 사용할 수 있다고 입력한 금액과 정확히 같습니다.':'두 조건을 그대로 함께 적용하고 나면 '+won(diff)+'이 남습니다.';
 if(state==='shortfall'){
   if(v.fixedChoice==='retain'){
     if(r>a)tradeoff+=' 남겨 둘 돈만으로도 사용할 수 있다고 입력한 금액보다 '+won(r-a)+'이 많습니다. 갚는 금액만 바꾸어서는 두 조건을 맞출 수 없습니다.';
     else tradeoff+=' 남겨 둘 금액을 고정하면, 이 자금에서 갚는 데 사용할 수 있는 금액의 상한은 '+won(a-r)+'입니다.';
   }else if(v.fixedChoice==='repay'){
     if(p>a)tradeoff+=' 갚으려는 돈만으로도 사용할 수 있다고 입력한 금액보다 '+won(p-a)+'이 많습니다. 남겨 둘 금액만 바꾸어서는 두 조건을 맞출 수 없습니다.';
     else tradeoff+=' 갚으려는 금액을 고정하면, 남길 수 있는 금액의 상한은 '+won(a-p)+'입니다.';
   }else if(v.fixedChoice==='both')tradeoff+=' 두 금액을 모두 고정하면, 입력한 자금으로는 두 조건을 동시에 충족하지 못합니다.';
   else tradeoff+=' 입력한 자금 범위 안에서 두 금액을 합쳐 '+won(-diff)+' 이상 줄여야 합니다. 어느 쪽을 줄일지는 이 계산으로 정하지 않습니다.';
 }
 return {status:'READY_DEVELOPMENT_CALCULATION',kind:KIND,scope:SCOPE,usedExplicitFields:5,fixedChoice:v.fixedChoice,amounts:{available:a.toString(),retain:r.toString(),repay:p.toString(),total:need.toString(),difference:diff.toString()},state,insight,tradeoff,limit:'직접 입력한 금액만 단순 비교했습니다. 실제 대출 조건, 상환 의무, 이자, 수수료, 다른 지출 및 앞으로의 수입은 확인하지 않았습니다. 어느 쪽을 선택하라는 뜻도, 사주나 MBTI로 돈을 예측한 결과도 아닙니다.',developmentOnly:true,actualConditionsExternallyVerified:false,independentTraditionalSource:false,paidValueApproved:false,normalAdmission:false};
}
module.exports={KIND,SCOPE,calculate};
