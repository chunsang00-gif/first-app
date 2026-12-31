'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require.resolve('./index.html'),'utf8');
const ids=['comparisonAmountWon','accessibleCashWon','minimumReserveWon','termMonths','debtBalanceWon','debtAnnualBps','savingAnnualBps','savingTaxBps','earlyRepayFeeWon'];
const controls=['moneyDecisionToggle','moneyDecisionPanel','moneyDecisionMethod','moneyDecisionFields','moneyDecisionConfirm','moneyDecisionCalculate','moneyDecisionClear','moneyDecisionStatus','moneyDecisionResult',...ids.map(id=>'money-'+id)];
for(const id of controls)assert.ok(html.includes('id="'+id+'"'),id);
for(const id of ids){const tag=html.match(new RegExp('<input[^>]*id="money-'+id+'"[^>]*>'))?.[0];assert.ok(tag);assert.ok(!/\b(?:name|value)=/.test(tag),tag)}
const moduleSrc=fs.readFileSync(require.resolve('./report-money-decision-context.js'),'utf8');
const uiSrc=fs.readFileSync(require.resolve('./report-money-decision-context-ui.js'),'utf8');
function mock(id){return {id,value:'',checked:false,hidden:false,textContent:'',attrs:{},handlers:{},setAttribute(k,v){this.attrs[k]=String(v)},addEventListener(k,f){this.handlers[k]=f},emit(k){this.handlers[k]?.({target:this})}}}
const nodes=Object.fromEntries(controls.map(id=>[id,mock(id)]));
const document={getElementById:id=>nodes[id],addEventListener(){},querySelector(){return null}};
const sandbox={document,addEventListener(){}};sandbox.globalThis=sandbox;
vm.createContext(sandbox);vm.runInContext(moduleSrc,sandbox);vm.runInContext(uiSrc,sandbox);
const g=id=>nodes[id];
assert.equal(g('moneyDecisionPanel').hidden,true);
g('moneyDecisionToggle').emit('click');assert.equal(g('moneyDecisionPanel').hidden,false);
g('moneyDecisionMethod').value='fixed-simple';g('moneyDecisionMethod').emit('change');assert.equal(g('moneyDecisionFields').hidden,false);
const vals=['10000000','16000000','6000000','12','15000000','6.5','4','15.4','100000'];
ids.forEach((id,i)=>g('money-'+id).value=vals[i]);
g('moneyDecisionConfirm').checked=true;g('moneyDecisionCalculate').emit('click');
assert.equal(g('moneyDecisionResult').hidden,false);assert.match(g('moneyDecisionResult').textContent,/211,600원/);
g('money-debtAnnualBps').value='2';g('money-debtAnnualBps').emit('input');assert.equal(g('moneyDecisionResult').hidden,true);
g('moneyDecisionCalculate').emit('click');assert.match(g('moneyDecisionResult').textContent,/238,400원/);
g('money-debtAnnualBps').value='';g('money-debtAnnualBps').emit('input');g('moneyDecisionCalculate').emit('click');assert.equal(g('moneyDecisionResult').hidden,true);assert.equal(g('moneyDecisionResult').textContent,'');
g('moneyDecisionMethod').value='unsupported';g('moneyDecisionMethod').emit('change');assert.equal(g('moneyDecisionFields').hidden,true);assert.match(g('moneyDecisionStatus').textContent,/금융기관/);
g('moneyDecisionToggle').emit('click');assert.equal(g('moneyDecisionPanel').hidden,true);assert.equal(g('moneyDecisionConfirm').checked,false);for(const id of ids)assert.equal(g('money-'+id).value,'');
console.log('PASS actual money decision UI markup, browser UMD VM, explicit consent, A/B, stale invalid, close reset');
